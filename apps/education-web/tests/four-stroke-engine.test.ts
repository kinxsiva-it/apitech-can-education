import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {
  advanceEngine,
  ckpHigh,
  coilCurrent,
  createEngineReadouts,
  DEFAULT_ENGINE,
  ENGINE,
  engineSample,
  inWindow,
  normalizeSettings,
  operatingPoint,
  pistonAt,
  valveLift,
  wrap,
} from '../src/simulator/engine/fourStroke.ts'
import {
  createTeachingEngine,
  MM,
} from '../src/ui/motion-mechanic/engineModel.ts'
import { SENSORS } from '../src/ui/motion-mechanic/sensors.ts'
import { workspaceSections } from '../src/ui/workspace/navigation.ts'

test('mechanics menu sits immediately after EV explorer without duplicating sections', () => {
  const index = workspaceSections.findIndex((item) => item.id === 'explorer')
  assert.equal(workspaceSections[index + 1]?.id, 'mechanic')
  assert.equal(
    new Set(workspaceSections.map((item) => item.id)).size,
    workspaceSections.length,
  )
})
test('slider-crank hits both dead centres, preserves the rod length and gives the configured compression ratio', () => {
  assert.equal(pistonAt(0).travelMm, 0)
  assert.equal(pistonAt(180).travelMm, 46)
  assert.ok(
    Math.abs(
      pistonAt(180).volumeCc / pistonAt(0).volumeCc - ENGINE.compressionRatio,
    ) < 1e-12,
  )
  assert.ok(pistonAt(0).sweptCc > 162 && pistonAt(0).sweptCc < 163)
  for (let a = 0; a < 720; a += 0.7) {
    const p = pistonAt(a)
    assert.ok(Math.abs(Math.hypot(p.crankX, p.pinY - p.crankY) - 95) < 1e-10)
    assert.ok(p.travelMm >= 0 && p.travelMm <= 46)
    assert.ok(Math.abs(p.travelMm - pistonAt(a + 360).travelMm) < 1e-10)
  }
})
test('all four strokes share a 720 degree clock and the cam runs at half crank speed', () => {
  for (const [angle, stroke] of [
    [90, 'intake'],
    [270, 'compression'],
    [410, 'power'],
    [630, 'exhaust'],
  ] as const) {
    const s = engineSample(angle, DEFAULT_ENGINE)
    assert.equal(s.stroke.id, stroke)
    assert.equal(s.camAngle, angle / 2)
  }
  assert.deepEqual(
    engineSample(720, DEFAULT_ENGINE),
    engineSample(0, DEFAULT_ENGINE),
  )
  assert.equal(wrap(-1), 719)
})
test('valve timing includes overlap and closes both valves around firing TDC', () => {
  const overlap = engineSample(0, DEFAULT_ENGINE)
  assert.ok(overlap.intakeLift > 0 && overlap.exhaustLift > 0)
  const firing = engineSample(342, DEFAULT_ENGINE)
  assert.equal(firing.intakeLift, 0)
  assert.equal(firing.exhaustLift, 0)
  assert.equal(
    valveLift(ENGINE.ivc, ENGINE.ivo, ENGINE.ivc, ENGINE.intakeLiftMm),
    0,
  )
  assert.equal(
    valveLift(ENGINE.evc, ENGINE.evo, ENGINE.evc, ENGINE.exhaustLiftMm),
    0,
  )
})
test('spark happens before compression TDC and coil dwell correctly converts milliseconds to crank degrees', () => {
  const s = { ...DEFAULT_ENGINE, rpm: 3000, dwellMs: 2.5, advanceDeg: 18 },
    op = operatingPoint(s)
  assert.equal(op.sparkDeg, 342)
  assert.equal(op.dwellDeg, 45)
  assert.equal(op.dwellStart, 297)
  assert.equal(engineSample(310, s).coilCharging, true)
  assert.equal(engineSample(342, s).coilCharging, false)
  assert.equal(engineSample(342, s).spark, true)
  assert.equal(engineSample(0, s).spark, false)
  assert.equal(operatingPoint({ ...s, rpm: 6000 }).dwellDeg, 90)
})
test('speed-density mass stays in mg and injector dead time does not deliver fuel', () => {
  const op = operatingPoint(DEFAULT_ENGINE)
  assert.ok(op.airMg > 60 && op.airMg < 150, `air mass was ${op.airMg} mg`)
  assert.ok(op.fuelMg > 4 && op.fuelMg < 11)
  assert.ok(Math.abs(op.fuelMg * 14.7 - op.airMg) < 1e-9)
  assert.ok(
    Math.abs(
      op.injectionDeg - op.flowDeg - ENGINE.deadTimeMs * op.degreesPerMs,
    ) < 1e-10,
  )
  const dead = engineSample(
    op.injectionStart + (ENGINE.deadTimeMs * op.degreesPerMs) / 2,
    DEFAULT_ENGINE,
  )
  assert.equal(dead.injectorCommand, true)
  assert.equal(dead.injectorFlow, false)
  assert.equal(
    engineSample(op.flowStart + op.flowDeg / 2, DEFAULT_ENGINE).injectorFlow,
    true,
  )
})

test('illustrative coil current rises through dwell, stores positive energy and drops when the driver opens', () => {
  assert.equal(coilCurrent(0), 0)
  assert.ok(
    coilCurrent(1) < coilCurrent(2.5) && coilCurrent(2.5) < coilCurrent(5),
  )
  assert.ok(coilCurrent(5) < ENGINE.coilVoltage / ENGINE.coilResistanceOhm)
  const op = operatingPoint(DEFAULT_ENGINE)
  assert.ok(op.coilEnergyMj > 0 && op.coilEnergyMj < 150)
  assert.equal(engineSample(op.sparkDeg, DEFAULT_ENGINE).coilCurrentA, 0)
  assert.ok(
    engineSample(op.dwellStart + op.dwellDeg / 2, DEFAULT_ENGINE).coilCurrentA >
      0,
  )
})
test('IAT changes air density, ECT enrichment changes lambda, and wideband AFR uses its stated gasoline basis', () => {
  const coldAir = operatingPoint({ ...DEFAULT_ENGINE, iatC: 0 }),
    hotAir = operatingPoint({ ...DEFAULT_ENGINE, iatC: 60 })
  assert.ok(coldAir.airMg > hotAir.airMg)
  const coldEngine = operatingPoint({ ...DEFAULT_ENGINE, ectC: 20 })
  assert.ok(coldEngine.fuelMg > operatingPoint(DEFAULT_ENGINE).fuelMg)
  assert.ok(coldEngine.lambda < 1)
  const lean = operatingPoint({ ...DEFAULT_ENGINE, lambdaTarget: 1.1 })
  assert.ok(Math.abs(lean.afr - 16.17) < 1e-9)
  assert.ok(
    operatingPoint({ ...DEFAULT_ENGINE, throttle: 90 }).mapKpa >
      operatingPoint({ ...DEFAULT_ENGINE, throttle: 10 }).mapKpa,
  )
})
test('closed-valve port injection and wraparound windows remain valid over the cycle boundary', () => {
  const settings = { ...DEFAULT_ENGINE, injectionEndDeg: 700 },
    op = operatingPoint(settings),
    s = engineSample(op.flowStart + op.flowDeg / 2, settings)
  assert.equal(s.injectorFlow, true)
  assert.equal(s.intakeLift, 0)
  assert.equal(inWindow(2, 710, 20), true)
  assert.equal(inWindow(705, 710, 20), false)
  for (const end of [0, 5, 120, 700, 719]) {
    const o = operatingPoint({ ...settings, injectionEndDeg: end })
    assert.ok(Math.abs(wrap(o.injectionStart + o.injectionDeg) - end) < 1e-8)
  }
})
test('36-2 CKP has 34 pulses per turn and cannot alone identify the CMP phase', () => {
  const rising = (period: number, f: (a: number) => boolean) => {
    let count = 0
    for (let i = 0; i < period; i++)
      if (f(i) && !f(wrap(i - 1, period))) count++
    return count
  }
  assert.equal(rising(360, ckpHigh), 34)
  assert.equal(
    rising(720, (a) => engineSample(a, DEFAULT_ENGINE).cmp),
    1,
  )
  for (let i = 0; i < 360; i++) assert.equal(ckpHigh(i), ckpHigh(i + 360))
  assert.notEqual(
    engineSample(700, DEFAULT_ENGINE).cmp,
    engineSample(340, DEFAULT_ENGINE).cmp,
  )
})
test('animation is independent of display frame rate, freezes when paused and clamps background gaps', () => {
  const run = (fps: number) => {
    let clock = { angle: 90, physicalSeconds: 0 }
    for (let i = 0; i < fps * 8; i++)
      clock = advanceEngine(clock, 1 / fps, 2400, true, 0.01)
    return clock
  }
  assert.ok(Math.abs(run(30).angle - run(120).angle) < 1e-8)
  const clock = { angle: 342, physicalSeconds: 1 }
  assert.equal(advanceEngine(clock, 1, 2400, false, 0.01), clock)
  assert.deepEqual(
    advanceEngine(clock, 12, 2400, true, 0.01),
    advanceEngine(clock, 0.1, 2400, true, 0.01),
  )
  assert.equal(
    normalizeSettings({ ...DEFAULT_ENGINE, rpm: NaN, advanceDeg: 100 }).rpm,
    600,
  )
})
test('3D piston, rod and cam match the analytical model; spring bases stay fixed while the valves open', () => {
  const model = createTeachingEngine()
  try {
    model.update(engineSample(342, DEFAULT_ENGINE), 0, true, 'tps')
    model.root.updateMatrixWorld(true)
    const springBase = model.valves[0]!.spring.localToWorld(
      new T.Vector3(0, 0.37, 0),
    )
    for (const angle of [0, 90, 180, 270, 342, 360, 498, 630, 719]) {
      const s = engineSample(angle, DEFAULT_ENGINE)
      model.update(s, angle / 100, true, 'tps')
      model.root.updateMatrixWorld(true)
      const top = model.rod.localToWorld(
        new T.Vector3(0, ENGINE.rodMm * MM, 0.05),
      )
      assert.ok(Math.abs(top.x) < 1e-9)
      assert.ok(Math.abs(top.y - model.piston.position.y) < 1e-9)
      assert.ok(
        Math.abs(model.cam.rotation.z - model.crank.rotation.z / 2) < 1e-12,
      )
      assert.ok(
        model.valves[0]!.spring.localToWorld(
          new T.Vector3(0, 0.37, 0),
        ).distanceTo(springBase) < 1e-10,
      )
    }
    assert.ok(model.stats.staticBatches < 130)
    const checked = new Set<T.BufferGeometry>()
    model.root.traverse((o) => {
      if (o instanceof T.Mesh && !checked.has(o.geometry)) {
        checked.add(o.geometry)
        const a = o.geometry.getAttribute('position')
        for (const n of a.array) assert.ok(Number.isFinite(n))
      }
    })
  } finally {
    model.dispose()
  }
})
test('all seven sensor bodies remain identifiable by instance raycast after batching', () => {
  const model = createTeachingEngine()
  try {
    model.update(engineSample(90, DEFAULT_ENGINE), 0, true, 'ckp')
    model.root.updateMatrixWorld(true)
    const found = new Set<string>()
    model.root.traverse((o) => {
      if (o instanceof T.InstancedMesh) {
        const ids = o.userData.sensors as (string | null)[] | undefined
        ids?.forEach((id, i) => {
          if (id) {
            found.add(id)
            assert.equal(model.sensorFor(o, i), id)
          }
        })
      }
    })
    assert.deepEqual([...found].sort(), SENSORS.map((s) => s.id).sort())
    const sensor = SENSORS.find((s) => s.id === 'ckp')!,
      ray = new T.Raycaster(
        new T.Vector3(...sensor.position).add(new T.Vector3(0, 0, 2)),
        new T.Vector3(0, 0, -1),
      )
    assert.ok(
      ray
        .intersectObject(model.root, true)
        .some((hit) => model.sensorFor(hit.object, hit.instanceId) === 'ckp'),
    )
  } finally {
    model.dispose()
  }
})
test('readout subscribers unsubscribe without retaining a mounted lesson', () => {
  const store = createEngineReadouts()
  let updates = 0
  const off = store.subscribe(() => updates++)
  store.publish(engineSample(410, DEFAULT_ENGINE))
  assert.equal(updates, 1)
  off()
  store.publish(engineSample(630, DEFAULT_ENGINE))
  assert.equal(updates, 1)
})

test('a seek hold blocks a stale playing frame until the user explicitly resumes', () => {
  const sought = { angle: 342, physicalSeconds: 1, held: true }
  assert.equal(advanceEngine(sought, 1 / 60, 2400, true, 0.01), sought)
  assert.equal(advanceEngine(sought, 1 / 30, 9000, true, 0.05).angle, 342)
  assert.ok(
    advanceEngine({ ...sought, held: false }, 1 / 60, 2400, true, 0.01).angle >
      342,
  )
})
