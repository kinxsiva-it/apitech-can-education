import { test } from 'node:test'
import assert from 'node:assert/strict'
import { InstancedMesh } from 'three'
import {
  topology,
  sample,
  resolveCell,
  valid,
} from '../src/simulator/battery/labTopology.ts'
import {
  advance,
  read,
  initial,
  ratings,
  flux,
} from '../src/simulator/battery/labSimulation.ts'
import { moves, tourAt } from '../src/simulator/battery/labTimeline.ts'
import {
  packEnergy,
  createBalanceState,
  stepBalance,
} from '../src/simulator/battery/balancing.ts'
import {
  cellKit,
  packKit,
} from '../src/ui/ev-system-explorer-v2/battery-library/lab/parts.ts'
import {
  createAssembly,
  instancePart,
  pose,
} from '../src/ui/ev-system-explorer-v2/battery-library/lab/assembly.ts'
import type { Lab } from '../src/ui/ev-system-explorer-v2/battery-library/lab/useLab.ts'

const near = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) < 1e-8, a + ' != ' + b)
test('16 identical cells keep nominal energy in all three arrangements', () => {
  for (const [s, p, v, q] of [
    [8, 2, 25.6, 100],
    [16, 1, 51.2, 50],
    [4, 4, 12.8, 200],
  ] as const) {
    const r = ratings({ ...sample, s, p })
    assert.equal(r.count, 16)
    near(r.v, v)
    near(r.q, q)
    near(r.wh, 2560)
    near(r.wh / 1000, 2.56)
    assert.equal(r.required, p)
  }
  assert.equal(ratings({ ...sample, target: 2561 }).required, 3)
})
test('mΩ conversion, drop, power and exact integrated work at 15, 30, 60 FPS', () => {
  const c = sample,
    s = initial(c),
    r = read(c, s, 'discharge')
  near(r.cell, 10)
  near(r.rate, 0.2)
  near(ratings(c).r, 0.008)
  near(r.drop, 0.16)
  near(r.loss, 3.2)
  const expected = advance(c, s, 'discharge', 1800)
  for (const fps of [15, 30, 60]) {
    let state = s
    for (let n = 0; n < fps * 30; n++)
      state = advance(c, state, 'discharge', 60 / fps)
    near(state.time, 1800)
    near(state.soc[0]!, 0.7)
    near(state.heat, 1.6)
    near(state.work, expected.work)
  }
})
test('external current, particle direction, rest, energy reversal and weakest group limits', () => {
  const c = sample,
    s = initial(c)
  const dis = advance(c, s, 'discharge', 600)
  const rest = advance(c, dis, 'rest', 100)
  assert.deepEqual(dis.soc, rest.soc)
  const charge = advance(c, rest, 'charge', 600)
  near(charge.soc[0]!, 0.8)
  near(charge.work, -charge.heat)
  for (const m of ['discharge', 'rest', 'charge'] as const) {
    const d = read(c, s, m),
      f = flux(d.i, d.mean),
      sign = m === 'charge' ? -1 : m === 'rest' ? 0 : 1
    near(f.ions, sign)
    near(f.electrons, sign)
    near(f.current, -sign)
    near(f.negative + f.positive, 1)
    near(Math.sign(d.watts), sign)
  }
  for (const m of ['discharge', 'charge'] as const) {
    const state = initial(c)
    state.soc[1] = m === 'charge' ? 0.99 : 0.01
    const stopped = advance(c, state, m, 3600)
    const d = read(c, stopped, m)
    assert.equal(d.i, 0)
    assert.equal(d.limit, true)
    near(d.loss, 0)
    near(Math.abs(stopped.soc[0]! - 0.8), 0.01)
    assert.deepEqual(advance(c, stopped, m, 60).soc, stopped.soc)
  }
  assert.equal(read({ ...sample, amps: 0 }, s, 'charge').loss, 0)
})
test('rejects invalid topology, quantities, chemistry and simulation time', () => {
  for (const patch of [
    { s: 0 },
    { s: 3.2 },
    { p: 9 },
    { s: 16, p: 5 },
    { ah: NaN },
    { mohm: -1 },
    { amps: Infinity },
    { soc: 1.1 },
    { target: 0 },
  ]) {
    assert.equal(valid({ ...sample, ...patch }), false)
  }
  assert.equal(
    valid({ ...sample, chemistry: 'invalid' } as unknown as typeof sample),
    false,
  )
  assert.throws(() => advance(sample, initial(sample), 'charge', -1))
})
test('topology, terminals, busbar holes, instance picks and changing pack agree', () => {
  for (const [s, p] of [
    [1, 1],
    [1, 2],
    [2, 1],
    [8, 2],
    [16, 4],
    [1, 1],
  ] as const) {
    const t = topology(s, p),
      kit = packKit(t, 'lfp')
    const a = createAssembly(kit, true)
    const picks = new Set<string>()
    for (const mesh of a.root.children) {
      for (let i = 0; i < mesh.userData.ids.length; i++)
        picks.add(instancePart(mesh, i)!)
    }
    assert.deepEqual(picks, new Set(kit.parts.keys()))
    assert.equal(t.nodes.length, s + 1)
    assert.equal(t.cells.length, s * p)
    assert.equal([...picks].filter((id) => /^G\d\d-/.test(id)).length, s * p)
    for (const group of t.groups) {
      assert.equal(group.cells.length, p)
      for (const cell of group.cells) {
        assert.ok(picks.has(cell.id))
        assert.equal(cell.negative, group.g)
        assert.equal(cell.positive, group.g + 1)
        for (const positive of [true, false]) {
          const node = t.nodes[positive ? cell.positive : cell.negative]!
          const pin = node.terminals.find((pin) => pin.cell === cell.id)!
          assert.equal(pin.positive, positive)
          assert.equal(pin.x, cell.x + (positive ? 21 : -21))
          assert.equal(pin.z, cell.z)
          assert.ok(
            kit.pieces.some(
              (piece) =>
                piece.part.node === node.id &&
                piece.at[0] === pin.x &&
                piece.holes?.includes(pin.z),
            ),
          )
        }
      }
    }
    assert.ok(picks.has(resolveCell(t, 'G03-B').id))
    a.dispose()
  }
})
test('pack updates only upload changed transforms and colours, including after hiding the lid', () => {
  const t = topology(16, 4)
  const kit = packKit(t, 'lfp')
  const assembly = createAssembly(kit, false)
  const selected = t.cells[0]!
  const state = {
    t, selected, level: 'pack', group: 'G01', part: kit.parts.get(selected.id),
    spread: 0, extract: 0, inspecting: false, touring: true,
    tools: { axis: '', plane: 50, hidden: [], isolated: false },
  } as Lab
  const meshes = assembly.root.children.filter((mesh) => mesh instanceof InstancedMesh)
  const versions = () => meshes.map((mesh) => mesh.instanceMatrix.version)
  const colours = () => meshes.map((mesh) => mesh.instanceColor!.version)
  try {
    assembly.update(state)
    const start = versions()
    const initialColours = colours()
    assembly.update(state)
    assert.deepEqual(versions(), start)
    assert.deepEqual(colours(), initialColours)
    assembly.update({ ...state, spread: 10 })
    const moved = versions().filter((v, i) => v !== start[i]).length
    assert.ok(moved > 0 && moved < meshes.length)
    assert.deepEqual(colours(), initialColours)
    const lid = meshes.find((mesh) => instancePart(mesh) === 'LID')!
    assembly.update({ ...state, spread: 40, inspecting: true })
    assert.equal(lid.count, 0)
    const opened = versions()
    assembly.update({ ...state, spread: 40, inspecting: true, group: 'G02' })
    assert.deepEqual(versions(), opened)
    assert.notDeepEqual(colours(), initialColours)
    assembly.update(state)
    assert.ok(lid.count > 0)
    assert.equal(instancePart(lid), 'LID')
  } finally {
    assembly.dispose()
  }
})
test('absolute assembly poses and narrative time are reversible, independent of frame order', () => {
  const t = topology(8, 2),
    kit = packKit(t, 'lfp')
  const at = (spread: number) =>
    kit.pieces.map((p) =>
      pose(p, { t, spread, selected: t.cells[5], extract: 0 } as Lab),
    )
  const base = at(0),
    frame = tourAt(31, sample)
  assert.deepEqual(moves(100), [1, 1, 1, 1, 1])
  assert.notDeepEqual(base, at(80))
  assert.deepEqual(at(0), base)
  assert.ok(frame.sample.i > 0)
  assert.equal(tourAt(33, sample).sample.i, 0)
  assert.ok(tourAt(37, sample).sample.i < 0)
  near(tourAt(42, sample).sample.mean, 0.8)
  assert.deepEqual(frame, tourAt(31, sample))
  for (let i = 0; i < 8; i++)
    assert.equal(tourAt(6 + ((i + 0.5) * 7) / 8, sample).group, i)
})
test('alternating coatings always include a separator, balance conserves Wh', () => {
  const layers = cellKit('lfp', false).pieces.filter(
    (p) => p.part.layer !== undefined && p.at[1] === -3,
  )
  assert.deepEqual(
    layers.slice(0, 9).map((p) => p.part.layer),
    [0, 1, 2, 3, 4, 3, 2, 1, 0],
  )
  const b = {
    ...createBalanceState(),
    capacityAh: 100,
    soc: [0.803, 0.796, 0.808, 0.79, 0.805, 0.798, 0.801, 0.794],
  }
  for (const method of ['off', 'passive', 'active'] as const) {
    const next = stepBalance(b, method, 600)
    near(packEnergy(b), packEnergy(next) + next.heatWh)
    assert.equal(next.heatWh === 0, method === 'off')
    assert.ok(Math.max(...next.soc) > Math.min(...next.soc))
  }
})
