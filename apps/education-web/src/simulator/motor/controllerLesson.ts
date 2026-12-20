/** Imposed current / averaged voltage teaching references, not a PWM/RL/FOC solver. */
export type ControllerKind = 'square' | 'sine'
export interface ControllerSettings {
  dcVoltage: number
  frequencyHz: number
  phaseRmsA: number
  throttlePercent: number
  modulation: number
  phaseResistance: number
  polePairs?: number
  reverse?: boolean
  power?: boolean
}
export const CONTROLLER_DEFAULTS: ControllerSettings = {
  dcVoltage: 72,
  frequencyHz: 20,
  phaseRmsA: 10,
  throttlePercent: 100,
  modulation: 0.75,
  phaseResistance: 0.1,
}
export const CONTROLLER_LIMITS = {
  dcVoltage: [12, 120],
  frequencyHz: [0, 100],
  phaseRmsA: [0, 100],
  throttlePercent: [0, 100],
  modulation: [0, 1],
  phaseResistance: [0.01, 2],
} as const
export const CONTROLLER_POLE_PAIRS = 4
export const CONTROLLER_VISUAL_SCALE = 0.02
export const COMMUTATION: readonly (readonly [number, number, number])[] = [
  [1, -1, 0],
  [1, 0, -1],
  [0, 1, -1],
  [-1, 1, 0],
  [-1, 0, 1],
  [0, -1, 1],
]
export const HALL_SEQUENCE = ['001', '101', '100', '110', '010', '011'] as const
export function validControllerSettings(p: ControllerSettings) {
  const pairs = p.polePairs ?? CONTROLLER_POLE_PAIRS
  return (
    Number.isInteger(pairs) &&
    pairs >= 1 &&
    pairs <= 10 &&
    Object.entries(CONTROLLER_LIMITS).every(([key, [min, max]]) => {
      const v = p[key as keyof typeof CONTROLLER_LIMITS]
      return Number.isFinite(v) && v >= min && v <= max
    })
  )
}
export const wrapControllerAngle = (a: number) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
export function controllerSample(kind: ControllerKind, angle: number, p: ControllerSettings) {
  if (!validControllerSettings(p) || !Number.isFinite(angle))
    throw new RangeError('Invalid controller reference')
  const a = wrapControllerAngle(angle),
    sector = Math.floor((wrapControllerAngle(a + Math.PI / 6) + 1e-10) / (Math.PI / 3)) % 6
  const direction = p.reverse ? -1 : 1
  const enabled =
    p.power !== false &&
    p.phaseRmsA > 0 &&
    p.throttlePercent > 0 &&
    p.frequencyHz > 0 &&
    p.modulation > 0
  const command = enabled ? p.throttlePercent / 100 : 0,
    rms = p.phaseRmsA * command,
    modulation = p.modulation * command
  const emf = [0, 1, 2].map((i) => Math.sin(a + Math.PI / 3 - (i * 2 * Math.PI) / 3))
  const signs = COMMUTATION[sector]!.map((v) => v * direction)
  const peakA = rms * (kind === 'square' ? Math.sqrt(3 / 2) : Math.SQRT2)
  const currents = emf.map((v, i) => peakA * (kind === 'square' ? signs[i]! : v * direction))
  const duties = emf.map((v, i): number | null =>
    !enabled
      ? null
      : kind === 'sine'
        ? 0.5 + 0.5 * modulation * v * direction
        : signs[i] === 0
          ? null
          : signs[i] === 1
            ? modulation
            : 0,
  )
  const poles = duties.map((d) => (d === null ? null : d * p.dcVoltage))
  return {
    angle: a,
    sector,
    hall: HALL_SEQUENCE[sector]!,
    enabled,
    currents,
    peakA,
    rms,
    duties,
    poles,
    electricalHz: p.frequencyHz * command,
    rpm: (direction * p.frequencyHz * command * 60) / (p.polePairs ?? CONTROLLER_POLE_PAIRS),
    copperW: 3 * rms * rms * p.phaseResistance,
    torqueProxy: currents.reduce((sum, current, i) => sum + current * emf[i]! * direction, 0),
  }
}
export function controllerComparison(p: ControllerSettings) {
  if (!validControllerSettings(p)) throw new RangeError('Invalid controller settings')
  const result = (kind: ControllerKind) => {
    const samples = Array.from({ length: 720 }, (_, i) =>
      controllerSample(kind, ((i + 0.5) / 720) * 2 * Math.PI, p),
    )
    const mean = samples.reduce((sum, s) => sum + s.torqueProxy, 0) / samples.length
    const torques = samples.map((s) => s.torqueProxy),
      rms = Math.sqrt(samples.reduce((sum, s) => sum + s.currents[0]! ** 2, 0) / samples.length)
    return {
      mean,
      rms,
      peakA: samples[0]!.peakA,
      copperW: 3 * rms * rms * p.phaseResistance,
      ripplePercent: mean > 1e-9 ? ((Math.max(...torques) - Math.min(...torques)) / mean) * 100 : 0,
    }
  }
  return { square: result('square'), sine: result('sine') }
}
export function createControllerStore(initial = CONTROLLER_DEFAULTS, interval = 0.2) {
  if (!Number.isFinite(interval) || interval <= 0) throw new RangeError('Invalid update interval')
  if (!validControllerSettings(initial)) throw new RangeError('Invalid controller settings')
  const defaults = { ...initial }
  const start = () => ({
    settings: { ...defaults },
    angle: 0,
    rotation: 0,
    running: true,
    slow: false,
    inspection: '',
  })
  let frame = start(),
    snapshot = frame,
    accumulated = 0
  // Keep the mechanical position continuous when the electrical angle crosses 360°.
  const move = (delta: number) => {
    const rotation = frame.rotation + delta / (frame.settings.polePairs ?? CONTROLLER_POLE_PAIRS)
    frame = { ...frame, rotation, angle: wrapControllerAngle(frame.angle + delta) }
  }
  const listeners = new Set<() => void>(),
    publish = () => {
      snapshot = frame
      listeners.forEach((l) => l())
    }
  return {
    getSnapshot: () => snapshot,
    getFrame: () => frame,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    configure(settings: ControllerSettings) {
      if (!validControllerSettings(settings)) throw new RangeError('Invalid controller settings')
      if (frame.settings.polePairs !== settings.polePairs)
        frame = { ...frame, rotation: frame.angle / (settings.polePairs ?? CONTROLLER_POLE_PAIRS) }
      frame = { ...frame, settings: { ...settings } }
      publish()
    },
    play(running: boolean) {
      frame = { ...frame, running }
      publish()
    },
    inspect(inspection: string) {
      frame = { ...frame, inspection }
      publish()
    },
    slow(slow: boolean) {
      frame = { ...frame, slow }
      publish()
    },
    stepSector(step: 1 | -1 = 1) {
      frame = { ...frame, running: false }
      if (controllerSample('square', frame.angle, frame.settings).enabled)
        move(((frame.settings.reverse ? -1 : 1) * step * Math.PI) / 3)
      publish()
    },
    reset() {
      frame = start()
      accumulated = 0
      publish()
    },
    advance(seconds: number) {
      if (!Number.isFinite(seconds) || seconds < 0 || seconds > 0.1)
        throw new RangeError('Controller frame must be 0..0.1 seconds')
      if (!frame.running || seconds === 0) return
      const hz = controllerSample('sine', frame.angle, frame.settings).electricalHz
      if (hz === 0) return
      move(
        seconds *
          2 *
          Math.PI *
          hz *
          CONTROLLER_VISUAL_SCALE *
          (frame.slow ? 0.2 : 1) *
          (frame.settings.reverse ? -1 : 1),
      )
      accumulated += seconds
      if (accumulated >= interval) {
        accumulated %= interval
        publish()
      }
    },
  }
}
export type ControllerStore = ReturnType<typeof createControllerStore>
