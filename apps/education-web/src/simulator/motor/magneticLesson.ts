import {
  CONTROLLER_DEFAULTS,
  CONTROLLER_LIMITS,
  controllerSample,
  createControllerStore,
} from './controllerLesson.ts'
import type { ControllerKind, ControllerStore } from './controllerLesson.ts'
import { motorThrottle } from './motorLesson.ts'
import type { MotorInstallation, MotorParameters } from './motorLesson.ts'

export type FieldPage = 'permanent' | 'coil' | 'field' | 'wheel'
export type FieldLab = {
  store: ControllerStore
  installation: MotorInstallation
  page: FieldPage
  kind: ControllerKind
  initialKind: ControllerKind
  reduction: number
  diameter: number
}

export function startFieldLab(id: MotorInstallation, p: MotorParameters, playing: boolean): FieldLab {
  const kind = p.waveform === 'sine' ? 'sine' : 'square'
  const rms = p.phasePeakA / (kind === 'sine' ? Math.SQRT2 : Math.sqrt(1.5))
  const store = createControllerStore(
    {
      ...CONTROLLER_DEFAULTS,
      dcVoltage: p.dcVoltage,
      frequencyHz: p.frequencyHz,
      throttlePercent: motorThrottle(p),
      phaseRmsA: Math.min(CONTROLLER_LIMITS.phaseRmsA[1], rms),
      polePairs: 4,
      reverse: false,
      power: true,
    },
    1 / 24,
  )
  store.play(playing)
  return {
    store,
    installation: id,
    kind,
    initialKind: kind,
    page: 'field',
    reduction: id === 'mid' ? p.reduction : 1,
    diameter: p.wheelDiameterM,
  }
}

type Frame = ReturnType<ControllerStore['getFrame']>
export function fieldValues(lab: FieldLab, frame: Frame) {
  const { settings, angle, rotation } = frame
  const pairs = settings.polePairs ?? 4
  const sample = controllerSample(lab.kind, angle, settings)
  const [u, v, w] = sample.currents as [number, number, number]
  // Three winding axes spaced 120 electrical degrees apart.
  const x = (2 * u - v - w) / 3
  const y = (v - w) / Math.sqrt(3)
  const magnitude = Math.hypot(x, y)
  const axis = Math.atan2(y, x)
  // Each facing S pole follows the attracting stator N, with quadrature for sine.
  const rotor = rotation - (2 * Math.PI) / 3 / pairs
  const torque = magnitude * Math.sin(axis - rotor * pairs)
  const rpm = sample.rpm / lab.reduction
  const coilA = settings.power === false ? 0 : settings.phaseRmsA * (settings.reverse ? -1 : 1)
  return {
    ...sample,
    pairs,
    axis,
    magnitude,
    rotor,
    torque,
    coilA,
    wheelAngle: rotation / lab.reduction,
    wheelRpm: rpm,
    speed: (Math.PI * lab.diameter * rpm * 60) / 1000,
  }
}
