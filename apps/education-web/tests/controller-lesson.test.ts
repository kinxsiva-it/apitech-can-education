import test from 'node:test'
import { startFieldLab, fieldValues } from '../src/simulator/motor/magneticLesson.ts'
import { MOTOR_DEFAULTS } from '../src/simulator/motor/motorLesson.ts'
import assert from 'node:assert/strict'
import { COMMUTATION, CONTROLLER_DEFAULTS as P, HALL_SEQUENCE, controllerComparison, controllerSample, createControllerStore, validControllerSettings } from '../src/simulator/motor/controllerLesson.ts'
const near = (a: number, b: number, tolerance = 1e-8) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`)
test('six-step has one source, one sink and one floating phase in each of six unique Hall sectors', () => {
  assert.equal(new Set(HALL_SEQUENCE).size, 6)
  for (let sector = 0; sector < 6; sector++) {
    const s = controllerSample('square', sector * Math.PI / 3, P)
    assert.equal(s.sector, sector); assert.equal(s.hall, HALL_SEQUENCE[sector])
    assert.equal(s.duties.filter(d => d === null).length, 1)
    assert.equal(s.currents.filter(i => i > 0).length, 1); assert.equal(s.currents.filter(i => i < 0).length, 1)
    near(s.currents.reduce((a, b) => a + b, 0), 0)
    assert.deepEqual(s.currents.map(i => Math.sign(i)), [...COMMUTATION[sector]!])
  }
})
test('sinusoidal phases are balanced and duty cycles are within DC rails', () => {
  for (let i = 0; i < 120; i++) {
    const s = controllerSample('sine', i / 120 * Math.PI * 2, P)
    near(s.currents.reduce((a, b) => a + b, 0), 0)
    assert.ok(s.duties.every(d => d !== null && d >= 0 && d <= 1))
    assert.ok(s.poles.every(v => v !== null && v >= 0 && v <= P.dcVoltage))
  }
})
test('both references have equal RMS and copper loss, with different peaks and ideal sine-EMF torque ripple', () => {
  const pair = controllerComparison(P)
  near(pair.square.rms, P.phaseRmsA); near(pair.sine.rms, P.phaseRmsA)
  near(pair.square.copperW, 30); near(pair.sine.copperW, 30)
  near(pair.square.peakA, 10 * Math.sqrt(3 / 2)); near(pair.sine.peakA, 10 * Math.SQRT2)
  assert.ok(pair.square.ripplePercent > 10); assert.ok(pair.sine.ripplePercent < 1e-8)
})
test('voltage affects averaged pole voltage; throttle scales current and speed; zero commands inhibit output', () => {
  const a = controllerSample('sine', .4, P), b = controllerSample('sine', .4, { ...P, dcVoltage: 36 })
  near(a.poles[0]!, b.poles[0]! * 2); near(a.currents[0]!, b.currents[0]!)
  const half = controllerSample('sine', .4, { ...P, throttlePercent: 50 })
  near(half.rpm, 150); near(half.rms, 5); near(half.copperW, 7.5)
  for (const off of [{ throttlePercent: 0 }, { frequencyHz: 0 }, { modulation: 0 }]) {
    const s = controllerSample('square', .2, { ...P, ...off })
    assert.equal(s.enabled, false); assert.ok(s.currents.every(i => i === 0)); assert.ok(s.duties.every(d => d === null))
  }
})
test('angle wrap and bounds protect deterministic calculations at sector boundaries', () => {
  assert.equal(controllerSample('square', Math.PI / 6 - .00001, P).sector, 0)
  assert.equal(controllerSample('square', Math.PI / 6 + .00001, P).sector, 1)
  const a = controllerSample('sine', -.4, P), b = controllerSample('sine', Math.PI * 2 - .4, P)
  a.currents.forEach((i, n) => near(i, b.currents[n]!))
  assert.equal(validControllerSettings({ ...P, phaseRmsA: NaN }), false)
  assert.throws(() => controllerSample('sine', Infinity, P), RangeError)
})
test('scene clock pauses, steps by electrical sector and publishes slower than rendering', () => {
  const store = createControllerStore(); let calls = 0
  const unsubscribe = store.subscribe(() => calls++)
  store.advance(.05); assert.ok(store.getFrame().angle > 0); assert.equal(calls, 0)
  for (let i = 0; i < 3; i++) store.advance(.05)
  assert.equal(calls, 1)
  store.play(false); const before = store.getFrame().angle; store.advance(.1); near(store.getFrame().angle, before)
  store.stepSector(); near(store.getSnapshot().angle, before + Math.PI / 3)
  unsubscribe(); const count = calls; store.reset(); assert.equal(calls, count)
  assert.throws(() => store.advance(1), RangeError)
  assert.throws(() => store.configure({ ...P, dcVoltage: 0 }), RangeError)
})

test('field lab uses the same phase commands, follows Hall sectors and preserves shaft turns across 360°', () => {
  for (const pairs of [1, 2, 3, 4, 5, 6, 8, 10]) {
    const lab = startFieldLab('hub', { ...MOTOR_DEFAULTS, waveform: 'six-step' }, false)
    const { store } = lab
    store.configure({ ...store.getFrame().settings, polePairs: pairs })
    for (let i = 0; i < 6 * pairs; i++) {
      const f = store.getFrame(), value = fieldValues(lab, f)
      near(value.rpm, 1200 / pairs)
      near(value.wheelRpm, value.rpm)
      assert.equal(value.hall, HALL_SEQUENCE[i % 6])
      assert.deepEqual(value.currents, controllerSample('square', f.angle, f.settings).currents)
      near(f.rotation, i * Math.PI / 3 / pairs)
      assert.ok(value.torque > 0)
      store.stepSector()
    }
    near(store.getFrame().rotation, Math.PI * 2)
    store.stepSector(-1)
    near(store.getFrame().rotation, Math.PI * 2 - Math.PI / 3 / pairs)
  }
  assert.equal(validControllerSettings({ ...P, polePairs: 1.5 }), false)
  assert.equal(validControllerSettings({ ...P, polePairs: 11 }), false)
})

test('reversal changes coil polarity, torque, switch sequence and direction of the wheel', () => {
  const lab = startFieldLab('mid', MOTOR_DEFAULTS, true)
  const store = lab.store
  const sample = () => fieldValues(lab, store.getFrame())
  const forward = sample()
  near(forward.wheelRpm, 75)
  near(forward.peakA, 15)
  store.configure({ ...store.getFrame().settings, reverse: true })
  near(sample().coilA, -forward.coilA)
  near(sample().torque, -forward.torque)
  near(sample().speed, -forward.speed)
  sample().currents.forEach((a, i) => near(a, -forward.currents[i]!))
  store.stepSector()
  assert.equal(sample().sector, 5)
  near(sample().wheelAngle, -Math.PI / 48)
  store.play(true)
  store.slow(true)
  const angle = store.getFrame().rotation
  store.advance(.1)
  near(store.getFrame().rotation - angle, -.1 * 20 * Math.PI * 2 * .02 * .2 / 4)
  const before = store.getFrame().rotation
  store.configure({ ...store.getFrame().settings, power: false })
  store.advance(.1)
  store.stepSector()
  near(store.getFrame().rotation, before)
  near(sample().coilA, 0)
  near(sample().magnitude, 0)
  near(sample().torque, 0)
  near(sample().wheelRpm, 0)
  assert.ok(sample().duties.every(v => v === null))
  store.reset()
  near(sample().wheelRpm, 75)
})

test('changing frequency and phase current controls different quantities', () => {
  const lab = startFieldLab('hub', MOTOR_DEFAULTS, false)
  const { store } = lab
  const sample = () => fieldValues(lab, store.getFrame())
  const initial = sample()
  const p = store.getFrame().settings
  store.configure({ ...p, phaseRmsA: p.phaseRmsA * 2 })
  near(sample().magnitude, 2 * initial.magnitude)
  near(sample().torque, 2 * initial.torque)
  near(sample().rpm, initial.rpm)
  store.configure({ ...p, frequencyHz: p.frequencyHz * 2 })
  near(sample().rpm, initial.rpm * 2)
  near(sample().torque, initial.torque)
  store.configure({ ...p, phaseRmsA: 0 })
  near(sample().rpm, 0)
})
