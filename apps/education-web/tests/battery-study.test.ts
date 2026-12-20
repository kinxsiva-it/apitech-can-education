import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculatePack,
  CELL_PRESETS,
  PACK_DEFAULTS,
  planPack,
  validPackInputs,
} from '../src/simulator/battery/packCalculator.ts'
import {
  cellReadout,
  initialCellState,
  stepCell,
} from '../src/simulator/battery/cellOperation.ts'
const near = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`)
test('slide target distinguishes nominal voltage, capacity, count, power and time', () => {
  const plan = planPack(72, 41, 3.2, 4.8)
  assert.equal(plan.series, 23)
  assert.equal(plan.parallel, 9)
  const r = calculatePack({ ...PACK_DEFAULTS, ...plan, nominalV: 3.2 })
  near(r.voltage, 73.6)
  near(r.fullVoltage, 83.95)
  near(r.capacityAh, 43.2)
  near(r.energyWh, 3179.52)
  assert.equal(r.totalCells, 207)
  near(r.currentA, 3000 / 73.6)
  near(r.cellCurrentA, 3000 / 73.6 / 9)
  near(r.minutes, ((3179.52 * 0.8) / 3000) * 60)
})
test('series increases voltage, parallel increases Ah and current capacity; energy remains additive', () => {
  const one = calculatePack({ ...PACK_DEFAULTS, series: 1, parallel: 1 }),
    series = calculatePack({ ...PACK_DEFAULTS, series: 3, parallel: 1 }),
    parallel = calculatePack({ ...PACK_DEFAULTS, series: 1, parallel: 3 })
  near(series.voltage, one.voltage * 3)
  near(series.capacityAh, one.capacityAh)
  near(parallel.voltage, one.voltage)
  near(parallel.capacityAh, one.capacityAh * 3)
  near(parallel.continuousA, one.continuousA * 3)
  near(series.energyWh, parallel.energyWh)
  const example = calculatePack({
    ...PACK_DEFAULTS,
    series: 2,
    parallel: 2,
    nominalV: 3.6,
    fullV: 4.2,
    cellAh: 3.4,
  })
  near(example.voltage, 7.2)
  near(example.capacityAh, 6.8)
  near(example.energyWh, 48.96)
})
test('planning enforces finite positive targets, bounded counts and integer S/P without partial cells', () => {
  assert.equal(planPack(9.6, 14.4, 3.2, 4.8).series, 3)
  assert.equal(planPack(9.6, 14.4, 3.2, 4.8).parallel, 3)
  for (const patch of [
    { series: 1.5 },
    { parallel: 0 },
    { nominalV: NaN },
    { cellAh: 0 },
    { loadW: Infinity },
    { nominalV: 4, fullV: 3.5 },
  ]) {
    assert.equal(validPackInputs({ ...PACK_DEFAULTS, ...patch }), false)
    assert.throws(
      () => calculatePack({ ...PACK_DEFAULTS, ...patch }),
      RangeError,
    )
  }
  assert.throws(() => planPack(1000, 41, 3.2, 4.8), RangeError)
  assert.throws(() => planPack(0, 41, 3.2, 4.8), RangeError)
})
test('chemistry presets reproduce slide nominal/full values; electrical limits change with real inputs', () => {
  assert.equal(CELL_PRESETS.lfp.nominalV, 3.2)
  assert.equal(CELL_PRESETS.nmc.nominalV, 3.7)
  assert.equal(CELL_PRESETS.lfp.fullV, 3.65)
  assert.equal(CELL_PRESETS.nmc.fullV, 4.2)
  const r = calculatePack({
    ...PACK_DEFAULTS,
    cellContinuousC: 0.1,
    bmsRatedA: 1,
  })
  assert.equal(r.withinCellReference, false)
  assert.equal(r.withinBmsReference, false)
  near(
    calculatePack({ ...PACK_DEFAULTS, loadW: 1500 }).minutes,
    calculatePack(PACK_DEFAULTS).minutes * 2,
  )
})
test('one C transfers one capacity per hour, charge reverses SOC, and rest/zero C do not transfer', () => {
  const settings = {
    chemistry: 'lfp' as const,
    capacityAh: 4.8,
    cRate: 1,
    mode: 'discharge' as const,
  }
  const initial = initialCellState(),
    discharge = stepCell(initial, settings, 600)
  near(discharge.soc, 0.6 - 1 / 6)
  near(discharge.transferredAh, 0.8)
  assert.ok(discharge.energyWh > 0)
  near(cellReadout(settings, initial).currentA, 4.8)
  near(
    stepCell(discharge, { ...settings, mode: 'charge' }, 600).soc,
    initial.soc,
  )
  near(stepCell(initial, { ...settings, mode: 'rest' }, 600).soc, initial.soc)
  near(stepCell(initial, { ...settings, cRate: 0 }, 600).energyWh, 0)
})
test('cell SOC is bounded, stops flux at endpoints, and is deterministic across step sizes', () => {
  const s = {
    chemistry: 'nmc' as const,
    capacityAh: 4.8,
    cRate: 1,
    mode: 'discharge' as const,
  }
  const end = stepCell(initialCellState(), s, 3600)
  assert.equal(end.soc, 0)
  near(end.transferredAh, 2.88)
  assert.equal(cellReadout(s, end).currentA, 0)
  const full = stepCell(initialCellState(), { ...s, mode: 'charge' }, 3600)
  assert.equal(full.soc, 1)
  assert.equal(cellReadout({ ...s, mode: 'charge' }, full).currentA, 0)
  let short = initialCellState()
  for (let i = 0; i < 60; i++) short = stepCell(short, s, 10)
  const long = stepCell(initialCellState(), s, 600)
  near(short.soc, long.soc)
  near(short.energyWh, long.energyWh)
  assert.throws(
    () => stepCell(initialCellState(), { ...s, capacityAh: 0 }, 1),
    RangeError,
  )
})
