export type MotorDriveMode = 'drive' | 'regen' | 'charge'
export interface MotorMotion {
  rpm: number
  angle: number
  time: number
  travel: number
}

export type MotorWaveform = 'sine' | 'six-step'
export type MotorInstallation = 'hub' | 'mid'
export type MotorParameterSets = Record<MotorInstallation, MotorParameters>
export const createMotorParameterSets = (): MotorParameterSets => ({
  hub: { ...MOTOR_DEFAULTS },
  mid: { ...MOTOR_DEFAULTS },
})
export interface MotorParameters {
  dcVoltage: number
  throttleVoltage: number
  throttleMin: number
  throttleMax: number
  frequencyHz: number
  phasePeakA: number
  reduction: number
  wheelDiameterM: number
  waveform: MotorWaveform
}
export const MOTOR_POLE_PAIRS = 4 // Both procedural examples have eight magnetic poles.
export const MOTOR_DISPLAY_TIME_SCALE = 0.1
export const MOTOR_DEFAULTS: MotorParameters = {
  dcVoltage: 72,
  throttleVoltage: 2.8,
  throttleMin: 0.8,
  throttleMax: 4.8,
  frequencyHz: 40,
  phasePeakA: 30,
  reduction: 4,
  wheelDiameterM: 0.55,
  waveform: 'sine',
}
export const MOTOR_LIMITS = {
  dcVoltage: [12, 120],
  throttleVoltage: [0, 5],
  throttleMin: [0, 5],
  throttleMax: [0, 5],
  frequencyHz: [0, 100],
  phasePeakA: [0, 150],
  reduction: [1, 12],
  wheelDiameterM: [0.3, 0.8],
} as const
export function validMotorParameters(p: MotorParameters): boolean {
  return (
    Object.entries(MOTOR_LIMITS).every(([key, [min, max]]) => {
      const value = p[key as keyof typeof MOTOR_LIMITS]
      return Number.isFinite(value) && value >= min && value <= max
    }) &&
    p.throttleMax > p.throttleMin &&
    (p.waveform === 'sine' || p.waveform === 'six-step')
  )
}
/** Explicit ties-to-even policy, matching the recovered .NET display formula. */
export function roundEven(value: number): number {
  const lower = Math.floor(value),
    fraction = value - lower
  return fraction < 0.5
    ? lower
    : fraction > 0.5
      ? lower + 1
      : lower % 2 === 0
        ? lower
        : lower + 1
}
export function motorThrottle(p: MotorParameters): number {
  if (!validMotorParameters(p))
    throw new RangeError('Invalid motor lesson parameters')
  return Math.max(
    0,
    Math.min(
      100,
      roundEven(
        ((p.throttleVoltage - p.throttleMin) * 100) /
          (p.throttleMax - p.throttleMin),
      ),
    ),
  )
}
export function phaseWave(angle: number, waveform: MotorWaveform): number {
  if (waveform === 'sine') return Math.sin(angle)
  const a = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  // Ideal 120° conduction / 60° floating reference, not PWM or a measured current.
  const sector = Math.floor((a + 1e-10) / (Math.PI / 6)) % 12
  return sector >= 1 && sector < 5 ? 1 : sector >= 7 && sector < 11 ? -1 : 0
}
export function lessonCurrents(
  angle: number,
  peak: number,
  waveform: MotorWaveform,
): [number, number, number] {
  return [0, 1, 2].map(
    (i) => phaseWave(angle - (i * Math.PI * 2) / 3, waveform) * peak,
  ) as [number, number, number]
}
export function motorLessonValues(
  p: MotorParameters,
  motion: MotorMotion,
  mode: MotorDriveMode,
) {
  const throttle = motorThrottle(p),
    commandHz = mode === 'drive' ? (p.frequencyHz * throttle) / 100 : 0
  const peakA =
    mode === 'charge'
      ? 0
      : mode === 'regen'
        ? p.phasePeakA *
          Math.min(
            1,
            motion.rpm / Math.max(1, (60 * p.frequencyHz) / MOTOR_POLE_PAIRS),
          ) *
          0.45
        : (p.phasePeakA * throttle) / 100
  const electricalAngle = motion.angle * MOTOR_POLE_PAIRS
  const currents = lessonCurrents(electricalAngle, peakA, p.waveform)
  const wheelSpeed = (rpm: number) =>
    (rpm * Math.PI * p.wheelDiameterM * 60) / 1000
  return {
    throttle,
    commandHz,
    commandRpm: (commandHz * 60) / MOTOR_POLE_PAIRS,
    electricalAngle,
    peakA,
    currents,
    actualHz: (motion.rpm * MOTOR_POLE_PAIRS) / 60,
    hubWheelRpm: motion.rpm,
    midWheelRpm: motion.rpm / p.reduction,
    hubSpeedKmh: wheelSpeed(motion.rpm),
    midSpeedKmh: wheelSpeed(motion.rpm / p.reduction),
  }
}
/** Imposed speed/current teaching references, with visual inertia; not a motor/FOC solver. */
export function advanceMotorLesson(
  state: MotorMotion,
  seconds: number,
  mode: MotorDriveMode,
  p: MotorParameters,
  playing: boolean,
  playback: number,
): MotorMotion {
  if (!playing || !Number.isFinite(seconds) || seconds <= 0) return state
  const dt =
    Math.min(seconds, 0.1) *
    Math.max(0.1, Math.min(1, playback)) *
    MOTOR_DISPLAY_TIME_SCALE
  const target = motorLessonValues(p, state, mode).commandRpm,
    damping = mode === 'regen' ? 18 : 8
  const decay = Math.exp(-damping * dt)
  const rpm = mode === 'charge' ? 0 : target + (state.rpm - target) * decay
  const rotation =
    mode === 'charge'
      ? 0
      : ((target * dt + ((state.rpm - target) * (1 - decay)) / damping) *
          Math.PI) /
        30
  return {
    rpm,
    angle: state.angle + rotation,
    time: state.time + dt,
    travel: state.travel + rotation * 0.1,
  }
}
