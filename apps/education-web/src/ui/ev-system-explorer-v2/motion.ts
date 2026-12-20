// Teaching animation only. These values are not telemetry or an EV physics model.
export type DriveMode = 'drive' | 'regen' | 'charge'
export interface MotionState { rpm: number; angle: number; time: number; travel: number }
export const initialMotion = (): MotionState => ({ rpm: 0, angle: 0, time: 0, travel: 0 })

export function advanceMotion(state: MotionState, seconds: number, mode: DriveMode, throttle: number, playing: boolean, playback: number): MotionState {
  if (!playing || seconds <= 0) return state
  // Cap resumed/background frames. Integrate exponential inertia analytically:
  // changing throttle never recomputes the angle from elapsedTime * newSpeed.
  const dt = Math.min(seconds, 0.1) * Math.max(0.1, Math.min(1, playback))
  const target = mode === 'drive' ? Math.max(0, Math.min(100, throttle)) * 1.8 : 0
  const damping = mode === 'regen' ? 2.2 : target > state.rpm ? 1.1 : 0.45
  const decay = Math.exp(-damping * dt)
  const rpm = mode === 'charge' ? 0 : target + (state.rpm - target) * decay
  const rotation = mode === 'charge' ? 0 : (target * dt + (state.rpm - target) * (1 - decay) / damping) * Math.PI / 30
  return { rpm, angle: state.angle + rotation, time: state.time + dt, travel: state.travel + (mode === 'charge' ? dt * 0.24 : rotation * 0.1) }
}

export function relativePhases(angle: number, amplitude: number): [number, number, number] {
  return [0, 1, 2].map(i => Math.sin(angle * 4 - i * Math.PI * 2 / 3) * amplitude) as [number, number, number]
}

