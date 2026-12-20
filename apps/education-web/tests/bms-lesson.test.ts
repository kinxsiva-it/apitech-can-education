import test from 'node:test'
import assert from 'node:assert/strict'
import { sample } from '../src/simulator/battery/labTopology.ts'
import { statusFrame, decodeStatus, hexPayload } from '../src/simulator/bms/bmsCan.ts'
import {
  batterySample,
  packSettings,
  applyBmsScenario,
  BMS_DEFAULTS,
  compareBmsBalancing,
  createBmsState,
  observeBms,
  stepBms,
  validBmsSettings,
} from '../src/simulator/bms/bmsLesson.ts'
import { createBmsStore } from '../src/simulator/bms/bmsStore.ts'
const near = (a: number, b: number, epsilon = 1e-8) =>
  assert.ok(Math.abs(a - b) < epsilon, `${a} vs ${b}`)
test('OV and UV debounce before tripping and block only the relevant direction', () => {
  for (const kind of ['ov', 'uv'] as const) {
    const start = applyBmsScenario(createBmsState(), kind),
      waiting = stepBms(start, 1)
    assert.equal(observeBms(waiting).activeCodes.length, 0)
    assert.ok(waiting.faults[kind === 'ov' ? 'OV' : 'UV'].pendingS > 0)
    const tripped = stepBms(waiting, 1)
    assert.equal(tripped.currentA, 0)
    assert.equal(observeBms(tripped).chargeAllowed, kind !== 'ov')
    assert.equal(observeBms(tripped).dischargeAllowed, kind !== 'uv')
    assert.ok(tripped.events.some((e) => e.action === 'trip'))
    assert.equal(start.faults.OV.active, false)
  }
})
test('hysteresis and recovery delay prevent immediate re-enable after a trip', () => {
  let s = stepBms(applyBmsScenario(createBmsState(), 'ov'), 2)
  s = { ...s, injection: { ...s.injection, voltageV: 3.55 } }
  s = stepBms(s, 3)
  assert.equal(s.faults.OV.active, true)
  s = applyBmsScenario(s, 'clear')
  s = stepBms(s, 0.5)
  assert.equal(s.faults.OV.active, true)
  s = stepBms(s, 0.5)
  assert.equal(s.faults.OV.active, false)
  assert.ok(s.currentA < 0)
})
test('hot sensor blocks charging at OTC and both directions above OTD', () => {
  let s = createBmsState()
  s.injection = {
    label: 'temperature test',
    cell: 3,
    temperatureC: 50,
    voltageV: null,
    requestedA: null,
  }
  s = stepBms(s, 2)
  assert.equal(observeBms(s).chargeAllowed, false)
  assert.equal(observeBms(s).dischargeAllowed, true)
  s = stepBms(applyBmsScenario(s, 'hot'), 2)
  assert.equal(observeBms(s).dischargeAllowed, false)
  assert.equal(s.currentA, 0)
})
test('overcurrent does not chatter when measured current falls to zero; demand must be reduced', () => {
  for (const kind of ['occ', 'ocd'] as const) {
    const s = stepBms(applyBmsScenario(createBmsState(), kind), 20)
    assert.equal(s.currentA, 0)
    assert.equal(s.faults[kind === 'occ' ? 'OCC' : 'OCD'].active, true)
    const recovered = stepBms(applyBmsScenario(s, 'clear'), 1)
    assert.equal(recovered.faults[kind === 'occ' ? 'OCC' : 'OCD'].active, false)
  }
})
test('charge/discharge integrates SOC and conserves stored, terminal and dissipated energy', () => {
  for (const mode of ['charge', 'discharge', 'idle'] as const) {
    const before = createBmsState({ ...BMS_DEFAULTS, mode }),
      after = stepBms(before, 60),
      m = observeBms(after)
    near(after.initialWh, m.energyWh + after.externalWh + after.ohmicWh + after.battery.heatWh)
    if (mode === 'discharge') {
      assert.ok(after.battery.soc[0]! < before.battery.soc[0]!)
      assert.ok(after.currentA > 0)
      assert.ok(after.cellTemps[0]! > 25)
    }
    if (mode === 'charge') {
      assert.ok(after.battery.soc[0]! > before.battery.soc[0]!)
      assert.ok(after.currentA < 0)
      assert.ok(after.externalWh < 0)
    }
    if (mode === 'idle') assert.equal(after.currentA, 0)
  }
})
test('voltage balancing reduces spread; passive heats and active raises the low cell with loss', () => {
  const pair = compareBmsBalancing({ ...BMS_DEFAULTS, mode: 'idle' }, 600)
  const initial = applyBmsScenario(createBmsState(), 'imbalance'),
    before = observeBms(initial)
  for (const result of [pair.passive, pair.active]) {
    const m = observeBms(result)
    assert.ok(m.deltaV < before.deltaV)
    assert.equal(result.currentA, 0)
    near(result.initialWh, m.energyWh + result.externalWh + result.ohmicWh + result.battery.heatWh)
  }
  near(Math.min(...pair.passive.battery.soc), Math.min(...initial.battery.soc))
  assert.ok(Math.min(...pair.active.battery.soc) > Math.min(...initial.battery.soc))
  assert.ok(pair.passive.battery.heatWh > pair.active.battery.heatWh)
  assert.ok(pair.active.battery.transferredWh > 0)
  const fault = stepBms(applyBmsScenario(initial, 'ov'), 2)
  assert.equal(fault.balancing, false)
})
test('time steps are deterministic, invalid settings are rejected, and history is bounded', () => {
  let small = createBmsState()
  for (let i = 0; i < 40; i++) small = stepBms(small, 0.25)
  const large = stepBms(createBmsState(), 10)
  near(small.battery.soc[0]!, large.battery.soc[0]!)
  near(small.boardTemp, large.boardTemp)
  for (let i = 0; i < 130; i++) small = stepBms(small, 0.25)
  assert.equal(small.history.length, 120)
  assert.equal(validBmsSettings({ ...BMS_DEFAULTS, ovRecoveryV: 4 }), false)
  assert.equal(validBmsSettings({ ...BMS_DEFAULTS, balanceStopV: 0.1 }), false)
  assert.throws(() => stepBms(small, Infinity), RangeError)
})
test('external store freezes when paused and subscriptions clean up', () => {
  const store = createBmsStore()
  let calls = 0
  const unsubscribe = store.subscribe(() => calls++)
  store.play(false)
  const before = store.getSnapshot()
  store.tick()
  assert.equal(store.getSnapshot(), before)
  store.advance(1)
  assert.equal(store.getSnapshot().simulation.elapsed, 1)
  store.speed(60)
  store.play(true)
  store.tick()
  assert.equal(store.getSnapshot().simulation.elapsed, 16)
  unsubscribe()
  const count = calls
  store.reset()
  assert.equal(calls, count)
  assert.throws(() => store.speed(999), RangeError)
})
test('sensor override validates finite ranges and settings changes are auditable without mutating SOC', () => {
  const store = createBmsStore(),
    soc = [...store.getSnapshot().simulation.battery.soc]
  const injection = {
    label: 'manual',
    cell: 7,
    voltageV: 4.1,
    temperatureC: null,
    requestedA: null,
  }
  store.inject(injection)
  assert.equal(observeBms(store.getSnapshot().simulation).voltages[7], 4.1)
  assert.deepEqual(store.getSnapshot().simulation.battery.soc, soc)
  assert.throws(() => store.inject({ ...injection, cell: 8 }), RangeError)
  assert.throws(() => store.inject({ ...injection, voltageV: NaN }), RangeError)
  store.configure({ ...store.getSnapshot().simulation.settings, requestedA: 6 })
  assert.equal(store.getSnapshot().simulation.events.at(-1)!.action, 'settings')
  store.scenario('imbalance')
  store.advance(10)
  assert.ok(store.getSnapshot().simulation.battery.bleeding.length > 0)
  store.configure({ ...store.getSnapshot().simulation.settings, balance: 'off' })
  assert.equal(store.getSnapshot().simulation.balancing, false)
  assert.deepEqual(store.getSnapshot().simulation.battery.bleeding, [])
})

test('a shared pack uses per-cell inputs and group capacity, and the 8S1P exercise is optional', () => {
  const store = createBmsStore()
  const state = () => store.getSnapshot().simulation
  assert.deepEqual(packSettings(state().settings), sample)
  assert.equal(state().battery.capacityAh, 100)
  store.advance(60)
  near(batterySample(state()).mean, 0.8 - (20 * 60) / 360000)
  const pack = { ...sample, s: 4, p: 4 }
  store.configurePack(pack)
  assert.equal(state().frames.length, 0)
  assert.equal(state().battery.soc.length, 4)
  assert.equal(state().battery.capacityAh, 200)
  assert.equal(batterySample(state()).cell, 5)
  store.advance(30)
  const before = state()
  store.configurePack({ ...pack, amps: 16 })
  assert.equal(state().elapsed, 30)
  assert.deepEqual(state().battery.soc, before.battery.soc)
  assert.equal(batterySample(state()).cell, 4)
  store.exercise()
  assert.equal(state().settings.p, 1)
  assert.equal(state().battery.capacityAh, 2.5)
  assert.equal(state().settings.requestedA, 4)
  store.reset()
  assert.deepEqual(packSettings(state().settings), sample)
})

test('the Battery SOC example waits for a learner to select a BMS method and a compatible trigger', () => {
  const store = createBmsStore()
  const state = () => store.getSnapshot().simulation
  store.scenario('slight')
  assert.equal(state().settings.balance, 'off')
  assert.equal(state().currentA, 0)
  store.configure({ ...state().settings, balance: 'passive' })
  store.advance(1)
  assert.ok(observeBms(state()).deltaV < state().settings.balanceStartV)
  assert.equal(state().balancing, false)
  store.configure({ ...state().settings, balanceControl: 'principle' })
  store.advance(30)
  assert.equal(state().balancing, true)
  assert.ok(state().battery.heatWh > 0)
  assert.equal(state().battery.transferredWh, 0)
  assert.equal(batterySample(state()).i, 0)
})

test('sensor OV changes telemetry and protection stops real pack charge until recovery', () => {
  const store = createBmsStore()
  const state = () => store.getSnapshot().simulation
  store.scenario('ov')
  assert.equal(batterySample(state()).i, -20)
  store.advance(2)
  const trip = state()
  assert.equal(batterySample(trip).i, 0)
  assert.equal(batterySample(trip).watts, 0)
  near(batterySample(trip).mean, 0.8 + (20 * 2) / 360000)
  assert.ok(observeBms(trip).packV > batterySample(trip).v)
  near(decodeStatus(trip.frames.at(-1)!).volts, observeBms(trip).packV, 0.05)
  store.advance(10)
  assert.deepEqual(state().battery.soc, trip.battery.soc)
  store.scenario('clear')
  store.advance(1)
  assert.equal(batterySample(state()).i, -20)
  near(observeBms(state()).packV, batterySample(state()).v)
})

test('BmsStatus is a standard 8-byte training frame, produced every 500 ms even when seeking', () => {
  const example = statusFrame(500, 48, 0.8)
  assert.equal(example.id, 0x280)
  assert.equal(example.extended, false)
  assert.equal(hexPayload(example), 'E0 01 50 00 00 00 00 00')
  assert.deepEqual(decodeStatus(example), { volts: 48, percent: 80 })
  assert.throws(() => decodeStatus({ ...example, data: new Uint8Array(2) }), RangeError)
  const store = createBmsStore()
  const stamps = () => store.getSnapshot().simulation.frames.map((f) => f.timestamp_ms)
  store.advance(0.49)
  assert.deepEqual(stamps(), [])
  store.advance(0.01)
  store.advance(1.25)
  assert.deepEqual(stamps(), [500, 1000, 1500])
  store.seek(0)
  assert.deepEqual(stamps(), [])
  store.advance(1)
  assert.deepEqual(stamps(), [500, 1000])
  store.advance(65)
  assert.equal(stamps().length, 120)
  assert.equal(stamps().at(-1), 66000)
})
