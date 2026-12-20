import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BALANCE_SETTINGS,
  createBalanceState,
  ocv,
  packEnergy,
  socSpread,
  stepBalance,
} from '../src/simulator/battery/balancing.ts'
import { BATTERY_TYPES } from '../src/ui/ev-system-explorer-v2/battery-library/batteryTypes.ts'
import { buildBattery } from '../src/ui/ev-system-explorer-v2/battery-library/batteryGeometry.ts'
import type { CellForm } from '../src/ui/ev-system-explorer-v2/battery-library/batteryTypes.ts'
import * as T from 'three'

test('off preserves charge, input is immutable and invalid time is rejected', () => {
  const start = createBalanceState(),
    snapshot = structuredClone(start)
  assert.deepEqual(stepBalance(start, 'off', 600).soc, start.soc)
  stepBalance(start, 'active', 600)
  assert.deepEqual(start, snapshot)
  for (const dt of [-1, NaN, Infinity, 3601])
    assert.throws(() => stepBalance(start, 'passive', dt), RangeError)
})
test('passive never charges a cell and accounts for all removed energy as heat', () => {
  for (const chemistry of ['lfp', 'nmc'] as const) {
    const start = createBalanceState(chemistry),
      next = stepBalance(start, 'passive', 3600)
    assert.ok(next.soc.every((s, i) => s <= start.soc[i]!))
    assert.equal(Math.min(...next.soc), Math.min(...start.soc))
    assert.ok(socSpread(next) < socSpread(start))
    assert.equal(next.transferredWh, 0)
    assert.ok(
      Math.abs(packEnergy(start) - packEnergy(next) - next.heatWh) < 1e-10,
    )
  }
})
test('active increases the lowest cell and conserves pack energy including conversion heat', () => {
  for (const chemistry of ['lfp', 'nmc'] as const) {
    const start = createBalanceState(chemistry),
      next = stepBalance(start, 'active', 600)
    assert.ok(Math.min(...next.soc) > Math.min(...start.soc))
    assert.ok(socSpread(next) < socSpread(start))
    assert.ok(next.heatWh > 0 && next.transferredWh > 0)
    assert.ok(
      Math.abs(packEnergy(start) - packEnergy(next) - next.heatWh) < 1e-8,
    )
    assert.ok(
      Math.abs(
        next.heatWh / next.transferredWh -
          (1 / BALANCE_SETTINGS.efficiency - 1),
      ) < 1e-10,
    )
  }
})
test('both methods converge without overshoot; active retains more pack energy', () => {
  const start = createBalanceState(),
    results = []
  for (const method of ['passive', 'active'] as const) {
    let current = start
    for (
      let i = 0;
      i < 30 && socSpread(current) > BALANCE_SETTINGS.tolerance;
      i++
    )
      current = stepBalance(current, method, 600)
    assert.ok(socSpread(current) <= BALANCE_SETTINGS.tolerance)
    assert.ok(current.soc.every((s) => s >= 0 && s <= 1))
    assert.ok(
      Math.abs(packEnergy(start) - packEnergy(current) - current.heatWh) < 1e-8,
    )
    assert.equal(current.donor, null)
    assert.equal(current.bleeding.length, 0)
    results.push(current)
  }
  assert.ok(packEnergy(results[1]!) > packEnergy(results[0]!))
})
test('already balanced cells stay unchanged and 600 seconds equals sixty 10-second steps', () => {
  for (const method of ['passive', 'active'] as const) {
    const even = createBalanceState('lfp', true)
    assert.deepEqual(stepBalance(even, method, 600).soc, even.soc)
    let small = createBalanceState()
    for (let i = 0; i < 60; i++) small = stepBalance(small, method, 10)
    const large = stepBalance(createBalanceState(), method, 600)
    assert.deepEqual(small.soc, large.soc)
    assert.equal(small.heatWh, large.heatWh)
  }
})
test('illustrative LFP mid-SOC curve is flatter than NMC, and both curves are monotonic', () => {
  assert.ok(
    ocv('lfp', 0.8) - ocv('lfp', 0.2) < ocv('nmc', 0.8) - ocv('nmc', 0.2),
  )
  for (const chemistry of ['lfp', 'nmc'] as const)
    for (let i = 1; i <= 100; i++)
      assert.ok(ocv(chemistry, i / 100) >= ocv(chemistry, (i - 1) / 100))
})
test('catalogue separates LTO anode classification from cathode chemistry', () => {
  assert.equal(BATTERY_TYPES.length, 9)
  assert.equal(new Set(BATTERY_TYPES.map((t) => t.id)).size, 9)
  assert.match(BATTERY_TYPES.find((t) => t.id === 'lto')!.family, /ขั้วลบ/)
  assert.notEqual(
    BATTERY_TYPES.find((t) => t.id === 'lfp')!.positive,
    BATTERY_TYPES.find((t) => t.id === 'nmc')!.positive,
  )
})
test('all authored forms and section modes have finite geometry, semantic picking and owned disposal', () => {
  for (const type of BATTERY_TYPES)
    for (const form of [
      type.form,
      ...(type.id === 'lfp' ? (['cylindrical', 'pouch'] as CellForm[]) : []),
    ])
      for (const view of ['assembled', 'cutaway', 'exploded'] as const) {
        const model = buildBattery(type, form, view),
          parts = new Set<string>()
        let disposed = 0
        model.root.traverse((object) => {
          if (!(object instanceof T.Mesh)) return
          parts.add(object.userData.part as string)
          for (const value of object.geometry.getAttribute('position').array)
            assert.ok(Number.isFinite(value))
          object.geometry.addEventListener('dispose', () => disposed++)
        })
        for (const part of [
          'shell',
          'positive',
          'negative',
          'separator',
          'terminal',
        ])
          assert.ok(parts.has(part))
        const box = new T.Box3().setFromObject(model.root)
        assert.ok(Number.isFinite(box.max.length()) && box.max.length() < 10)
        model.dispose()
        assert.ok(disposed > 0)
      }
})
