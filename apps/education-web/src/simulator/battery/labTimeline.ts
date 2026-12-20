import { advance, initial, read } from './labSimulation.ts'
import type { Mode } from './labSimulation.ts'
import type { Settings } from './labTopology.ts'

export type Level = 'pack' | 'cell' | 'layers' | 'micro'
export const ramp = (x: number, a: number, b: number) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export const moves = (progress: number) =>
  [
    ramp(progress, 0, 22),
    ramp(progress, 22, 40),
    ramp(progress, 40, 60),
    ramp(progress, 60, 85),
    ramp(progress, 85, 100),
  ] as const
export const chapters = [0, 6, 13, 20, 28, 38, 45]
// Continuous motion can be sampled independently of the electrical readout.
export function tourMotion(t: number) {
  return {
    progress: t >= 38 ? 30 : 40 * ramp(t, 0, 6) + 20 * ramp(t, 13, 14),
    extract: t < 16 ? ramp(t, 14, 16) : 0,
    open: ramp(t, 16, 18),
    fan: ramp(t, 20, 24),
  }
}
export function tourAt(t: number, c: Settings) {
  const level: Level =
    t < 16 || t >= 38 ? 'pack' : t < 20 ? 'cell' : t < 27 ? 'layers' : 'micro'
  const mode: Mode =
    t < 28 || t >= 38
      ? 'rest'
      : t < 32
        ? 'discharge'
        : t < 34
          ? 'rest'
          : 'charge'
  let state = initial(c)
  for (const [start, end, op] of [
    [28, 32, 'discharge'],
    [32, 34, 'rest'],
    [34, 38, 'charge'],
  ] as const) {
    state = advance(c, state, op, Math.max(0, Math.min(t, end) - start) * 120)
  }
  return {
    level,
    sample: read(c, state, mode),
    ...tourMotion(t),
    group: t >= 6 && t < 13 ? Math.floor(((t - 6) / 7) * c.s) : -1,
    layer: Math.min(4, Math.floor(Math.max(0, t - 21) / 1.15)),
    chapter: chapters.filter((at) => t >= at).length - 1,
  }
}
