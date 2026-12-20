import test from 'node:test'
import * as T from 'three'
import { createMotorInstallations } from '../src/ui/ev-system-explorer-v2/motorInstallations.ts'
import assert from 'node:assert/strict'
import {
  advanceMotorLesson,
  lessonCurrents,
  MOTOR_DEFAULTS,
  MOTOR_POLE_PAIRS,
  motorLessonValues,
  createMotorParameterSets,
  motorThrottle,
  roundEven,
  validMotorParameters,
} from '../src/simulator/motor/motorLesson.ts'

const initial = () => ({ rpm: 0, angle: 0, time: 0, travel: 0 })
test('throttle applies numeric clamping and .NET ties-to-even with finite ordered limits', () => {
  assert.equal(motorThrottle(MOTOR_DEFAULTS), 50)
  assert.equal(motorThrottle({ ...MOTOR_DEFAULTS, throttleVoltage: 0 }), 0)
  assert.equal(motorThrottle({ ...MOTOR_DEFAULTS, throttleVoltage: 5 }), 100)
  assert.deepEqual([roundEven(50.5), roundEven(51.5), roundEven(-1.5)], [50, 52, -2])
  for (const patch of [
    { throttleMax: 0.8 },
    { throttleMin: NaN },
    { dcVoltage: Infinity },
    { reduction: 0 },
    { frequencyHz: 101 },
  ])
    assert.equal(validMotorParameters({ ...MOTOR_DEFAULTS, ...patch }), false)
})

test('motor installations contain their own battery/controller and no shared cross-system cable', () => {
  const owned = createMotorInstallations(),
    params = createMotorParameterSets()
  assert.notEqual(params.hub, params.mid)
  params.hub.frequencyHz = 60
  assert.equal(params.mid.frequencyHz, 40)
  const hubMotion = advanceMotorLesson(initial(), 0.1, 'drive', params.hub, true, 1)
  const midMotion = advanceMotorLesson(initial(), 0.1, 'drive', params.mid, true, 1)
  assert.ok(hubMotion.rpm > midMotion.rpm)
  for (const id of ['hub', 'mid'] as const) {
    const assembly = owned[id]
    assert.ok(assembly.root.getObjectByName(`${id}-battery`))
    assert.ok(assembly.root.getObjectByName(`${id}-controller`))
    assert.equal(
      assembly.root.getObjectByName(`${id === 'hub' ? 'mid' : 'hub'}-battery`),
      undefined,
    )
    assert.equal(assembly.paths.length, 5)
    assembly.root.updateMatrixWorld(true)
    const bounds = new T.Box3().setFromObject(assembly.root)
    assert.ok(id === 'hub' ? bounds.max.x < 0 : bounds.min.x > 0)
    for (const path of assembly.paths)
      for (let i = 0; i <= 100; i++) {
        const point = path.getPointAt(i / 100).add(assembly.root.position)
        assert.ok(id === 'hub' ? point.x < 0 : point.x > 0)
        assert.ok(Number.isFinite(point.length()))
      }
  }
  owned.dispose()
})
test('balanced sine currents sum to zero, are offset 120 degrees and six-step uses two phases', () => {
  for (const waveform of ['sine', 'six-step'] as const)
    for (let i = 0; i < 720; i++) {
      const a = (i / 720) * Math.PI * 2,
        values = lessonCurrents(a, 20, waveform)
      assert.ok(Math.abs(values.reduce((sum, v) => sum + v, 0)) < 1e-8)
      assert.ok(values.every((v) => Math.abs(v) <= 20 + 1e-9))
      if (waveform === 'six-step') assert.equal(values.filter((v) => v !== 0).length, 2)
    }
  assert.ok(Math.abs(lessonCurrents(0, 20, 'sine')[1] + 10 * Math.sqrt(3)) < 1e-9)
})
test('mechanical speed, electrical frequency, reduction and wheel speed keep their units distinct', () => {
  const state = { ...initial(), rpm: 600 },
    values = motorLessonValues(MOTOR_DEFAULTS, state, 'drive')
  assert.equal(MOTOR_POLE_PAIRS, 4)
  assert.equal(values.commandHz, 20)
  assert.equal(values.commandRpm, 300)
  assert.equal(values.actualHz, 40)
  assert.equal(values.midWheelRpm, 150)
  assert.ok(Math.abs(values.hubSpeedKmh / values.midSpeedKmh - 4) < 1e-12)
  assert.equal(
    motorLessonValues({ ...MOTOR_DEFAULTS, dcVoltage: 96 }, state, 'drive').commandRpm,
    values.commandRpm,
  )
})
test('inertia is frame independent, changing frequency preserves angle continuity and pause freezes state', () => {
  const run = (fps: number) => {
    let s = initial()
    for (let i = 0; i < fps * 4; i++)
      s = advanceMotorLesson(s, 1 / fps, 'drive', MOTOR_DEFAULTS, true, 0.25)
    return s
  }
  const a = run(30),
    b = run(120)
  assert.ok(Math.abs(a.rpm - b.rpm) < 1e-8 && Math.abs(a.angle - b.angle) < 1e-8)
  assert.equal(advanceMotorLesson(a, 0.1, 'drive', MOTOR_DEFAULTS, false, 1), a)
  const changed = advanceMotorLesson(
    a,
    0.01,
    'drive',
    { ...MOTOR_DEFAULTS, frequencyHz: 10 },
    true,
    1,
  )
  assert.ok(changed.angle >= a.angle && changed.angle - a.angle < 1)
})
test('charging deenergizes motor phases and regen slows without reversing rotation', () => {
  const start = { rpm: 300, angle: 3, time: 2, travel: 0.5 }
  const regen = advanceMotorLesson(start, 0.1, 'regen', MOTOR_DEFAULTS, true, 1)
  assert.ok(regen.rpm < start.rpm && regen.rpm > 0 && regen.angle > start.angle)
  const charge = advanceMotorLesson(start, 0.1, 'charge', MOTOR_DEFAULTS, true, 1)
  assert.equal(charge.angle, start.angle)
  assert.equal(charge.rpm, 0)
  assert.deepEqual(
    motorLessonValues(MOTOR_DEFAULTS, charge, 'charge').currents.map((v) => Math.abs(v)),
    [0, 0, 0],
  )
})

test('teaching motors retain the 9/12 slot topology, pole order and stationary pivots', () => {
  const kit = createMotorInstallations()
  try {
    for (const id of ['hub', 'mid'] as const) {
      const motor = kit[id].motor
      const hub = id === 'hub'
      motor.update(1.32, 'cutaway', 1 / 60, true, [12, -12, 0], 12)
      const magnets = motor.batches.find((b) => b.name === 'magnet N1')!
      const stator = motor.batches.find((b) => b.name === 'pole shoe 0')!
      assert.equal(motor.topology.statorCoils, hub ? 9 : 12)
      assert.equal(stator.count, motor.topology.statorCoils)
      assert.equal(magnets.count, 2 * MOTOR_POLE_PAIRS)
      assert.deepEqual(magnets.userData.names, [
        'magnet N1',
        'magnet S1',
        'magnet N2',
        'magnet S2',
        'magnet N3',
        'magnet S3',
        'magnet N4',
        'magnet S4',
      ])
      assert.equal(motor.partFor(magnets, 7), 'magnet')
      assert.equal(motor.partFor(stator, 1), 'stator-core')
      assert.equal(motor.rotor.rotation.z, 1.32)
      assert.equal(motor.stator.rotation.z, 0)
      assert.equal(motor.shaft.rotation.z, hub ? 0 : 1.32)
      assert.equal(motor.housing.rotation.z, hub ? 1.32 : 0)
      assert.equal(motor.rear.rotation.z, hub ? 1.32 : 0)
      assert.equal(motor.root.getObjectByName('phase field illustration')!.visible, true)
      motor.update(1.32, 'cutaway', 0, true, [0, 0, 0], 0)
      assert.equal(motor.root.getObjectByName('phase field illustration')!.visible, false)
      for (const b of motor.batches.filter((b) => b.name.startsWith('wound tooth'))) {
        assert.equal(motor.partFor(b, 0), 'stator-winding')
        const low = b.geometry
        motor.detail(true)
        assert.ok(b.geometry.index!.count > low.index!.count)
        motor.detail(false)
      }
    }
  } finally {
    kit.dispose()
  }
})

test('windings clear the iron, air gap and rotor at both levels of detail', () => {
  const kit = createMotorInstallations(true)
  try {
    for (const id of ['hub', 'mid'] as const) {
      const motor = kit[id].motor,
        hub = id === 'hub'
      const radialBounds = (name: string) => {
        const p = motor.batches
          .find((b) => b.name.startsWith(name))!
          .geometry.getAttribute('position')
        let low = Infinity,
          high = -Infinity
        for (let i = 0; i < p.count; i++) {
          const r = Math.hypot(p.getX(i), p.getY(i))
          low = Math.min(low, r)
          high = Math.max(high, r)
        }
        return { low, high }
      }
      const tooth = radialBounds('pole shoe'),
        magnet = radialBounds('magnet N1')
      assert.ok(hub ? tooth.high < magnet.low : tooth.low > magnet.high)
      for (const close of [false, true]) {
        motor.detail(close)
        const winding = radialBounds('wound tooth')
        assert.ok(
          hub
            ? winding.low > 0.489 && winding.high < 0.79
            : winding.low > 0.661 && winding.high < 0.909,
        )
        const p = motor.batches
          .find((b) => b.name.startsWith('wound tooth'))!
          .geometry.getAttribute('position')
        for (let i = 0; i < p.count; i++) {
          assert.ok(
            Math.abs(p.getY(i)) > (hub ? 0.072 : 0.065) ||
              Math.abs(p.getZ(i)) > (hub ? 0.294 : 0.486),
          )
        }
      }
    }
  } finally {
    kit.dispose()
  }
})

test('exploding and rebuilding from an intermediate pose preserves pivots, pickability and angle', () => {
  const kit = createMotorInstallations()
  try {
    for (const id of ['hub', 'mid'] as const) {
      const motor = kit[id].motor
      const snapshot = () => motor.root.children.map((o) => o.position.toArray())
      const initial = snapshot()
      const cover = motor.batches.find(
        (b) => b.name === 'machined cover' && b.parent === motor.front,
      )!
      for (const count of [18, 160]) {
        for (let n = 0; n < count; n++) motor.update(2.7, 'exploded', 1 / 60, false)
        assert.ok(motor.front.position.z > 0 && motor.rear.position.z < 0)
        assert.equal(motor.partFor(cover, 0), 'housing')
        for (let n = 0; n < 160; n++) motor.update(2.7, 'assembled', 1 / 60, false)
        assert.equal(motor.transitioning, false)
        assert.deepEqual(snapshot(), initial)
        assert.equal(motor.rotor.rotation.z, 2.7)
        motor.update(2.7, 'cutaway', 0, false)
        assert.equal(motor.partFor(cover, 0), null)
      }
    }
  } finally {
    kit.dispose()
  }
})

test('separate U/V/W conductor sweeps maintain clearance through both harness bends', () => {
  const kit = createMotorInstallations()
  try {
    for (const { paths } of [kit.hub, kit.mid]) {
      const wires = paths.slice(0, 3).map((curve) => curve.getPoints(360))
      for (const [a, b] of [
        [0, 1],
        [1, 2],
        [0, 2],
      ] as const) {
        let gap = Infinity
        for (const p of wires[a]!) for (const q of wires[b]!) gap = Math.min(gap, p.distanceTo(q))
        assert.ok(gap > 2 * 0.0053)
      }
    }
  } finally {
    kit.dispose()
  }
})
