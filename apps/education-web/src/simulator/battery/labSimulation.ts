import { cellEnergy, ocv } from './balancing.ts'
import { valid } from './labTopology.ts'
import type { Settings } from './labTopology.ts'

export type Mode = 'discharge' | 'charge' | 'rest'
export function ratings(c: Settings) {
  if (!valid(c)) throw RangeError('Invalid pack inputs')
  const v = c.s * c.volts,
    q = c.p * c.ah,
    r = ((c.s / c.p) * c.mohm) / 1000
  return {
    v,
    q,
    r,
    wh: v * q,
    count: c.s * c.p,
    required: Math.ceil(c.target / (v * c.ah)),
  }
}
export function initial(c: Settings) {
  return { soc: Array<number>(c.s).fill(c.soc), time: 0, work: 0, heat: 0 }
}
export type State = ReturnType<typeof initial>
export function read(c: Settings, state: State, mode: Mode) {
  const { r, q } = ratings(c)
  const lo = Math.min(...state.soc),
    hi = Math.max(...state.soc)
  const limit = mode === 'charge' ? hi >= 1 : mode === 'discharge' && lo <= 0
  const i = limit || c.amps===0 || mode === 'rest' ? 0 : mode === 'charge' ? -c.amps : c.amps
  const open = state.soc.reduce((sum, s) => sum + ocv(c.chemistry, s), 0)
  const v = open - i * r,
    cell = i / c.p
  return {
    ...state,
    mode,
    limit,
    i,
    cell,
    rate: Math.abs(i) / q,
    open,
    v,
    drop: i * r,
    watts: v * i,
    loss: i * i * r,
    mean: state.soc.reduce((a, b) => a + b, 0) / c.s,
  }
}
// Constant-current interval, integrate the piecewise-linear OCV curve exactly at every knot.
export function advance(
  c: Settings,
  state: State,
  mode: Mode,
  seconds: number,
): State {
  if (
    !Number.isFinite(seconds) ||
    seconds < 0 ||
    state.soc.length !== c.s ||
    state.soc.some((n) => !Number.isFinite(n) || n < 0 || n > 1)
  )
    throw RangeError('Invalid step')
  const { i, loss } = read(c, state, mode),
    { q } = ratings(c)
  if (!i) return { ...state, time: state.time + seconds }
  const untilLimit =
    (Math.min(...state.soc.map((n) => (i > 0 ? n : 1 - n))) * 3600 * q) /
    Math.abs(i)
  const dt = Math.min(seconds, untilLimit)
  const soc = state.soc.map((n) => {
    const next = n - (i * dt) / (3600 * q)
    return next < 1e-12 ? 0 : next > 1 - 1e-12 ? 1 : next
  })
  const heat = (loss * dt) / 3600
  const energy = state.soc.reduce(
    (sum, n, g) =>
      sum + cellEnergy(c.chemistry, n, q) - cellEnergy(c.chemistry, soc[g]!, q),
    0,
  )
  return {
    soc,
    time: state.time + seconds,
    work: state.work + energy - heat,
    heat: state.heat + heat,
  }
}
export type Sample = ReturnType<typeof read>
export function flux(i: number, soc: number) {
  const direction = Math.sign(i)
  return {
    ions: direction,
    electrons: direction,
    current: -direction,
    negative: 0.08 + 0.84 * soc,
    positive: 0.92 - 0.84 * soc,
  }
}
