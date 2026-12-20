/** Resting, equal-capacity 8S teaching model. OCV curves are illustrative, not cell specifications. */
export type BalanceChemistry = 'lfp' | 'nmc'
export type BalanceMethod = 'off' | 'passive' | 'active'
type Knot = readonly [number, number]
const curves: Record<BalanceChemistry, readonly Knot[]> = {
  lfp: [
    [0, 2.9],
    [0.1, 3.2],
    [0.2, 3.27],
    [0.8, 3.32],
    [0.95, 3.4],
    [1, 3.55],
  ],
  nmc: [
    [0, 3],
    [0.1, 3.4],
    [0.5, 3.7],
    [0.9, 4.05],
    [1, 4.2],
  ],
}
export interface BalanceState {
  chemistry: BalanceChemistry
  soc: number[]
  capacityAh: number
  elapsed: number
  heatWh: number
  transferredWh: number
  donor: number | null
  receiver: number | null
  bleeding: number[]
}
export const BALANCE_SETTINGS = {
  passiveA: 0.15,
  activeA: 1,
  efficiency: 0.9,
  tolerance: 0.001,
} as const
export interface BalanceOptions { passiveA: number; activeA: number; efficiency: number; tolerance: number }
const clamp = (x: number) => Math.max(0, Math.min(1, x))
export function ocv(chemistry: BalanceChemistry, soc: number): number {
  const s = clamp(soc),
    knots = curves[chemistry]
  for (let i = 1; i < knots.length; i++) {
    const [x0, y0] = knots[i - 1]!,
      [x1, y1] = knots[i]!
    if (s <= x1) return y0 + ((y1 - y0) * (s - x0)) / (x1 - x0)
  }
  return knots.at(-1)![1]
}
/** Integral of the illustrative OCV curve, referenced to SOC=0. */
export function cellEnergy(
  chemistry: BalanceChemistry,
  soc: number,
  capacityAh = 2.5,
): number {
  const s = clamp(soc),
    knots = curves[chemistry]
  let integral = 0
  for (let i = 1; i < knots.length; i++) {
    const [x0, y0] = knots[i - 1]!,
      [x1, y1] = knots[i]!
    const width = Math.max(0, Math.min(s, x1) - x0)
    integral += width * (y0 + ((y1 - y0) * width) / (2 * (x1 - x0)))
    if (s <= x1) break
  }
  return integral * capacityAh
}
function socAtEnergy(
  chemistry: BalanceChemistry,
  wh: number,
  capacity: number,
) {
  let low = 0,
    high = 1
  for (let i = 0; i < 45; i++) {
    const mid = (low + high) / 2
    if (cellEnergy(chemistry, mid, capacity) < wh) low = mid
    else high = mid
  }
  return (low + high) / 2
}
export function createBalanceState(
  chemistry: BalanceChemistry = 'lfp',
  even = false,
): BalanceState {
  return {
    chemistry,
    soc: even
      ? Array<number>(8).fill(0.7)
      : [0.82, 0.64, 0.75, 0.59, 0.79, 0.67, 0.73, 0.62],
    capacityAh: 2.5,
    elapsed: 0,
    heatWh: 0,
    transferredWh: 0,
    donor: null,
    receiver: null,
    bleeding: [],
  }
}
export const packEnergy = (s: BalanceState) =>
  s.soc.reduce((sum, x) => sum + cellEnergy(s.chemistry, x, s.capacityAh), 0)
export const socSpread = (s: BalanceState) =>
  Math.max(...s.soc) - Math.min(...s.soc)
export function stepBalance(
  state: BalanceState,
  method: BalanceMethod,
  seconds: number,
  options: Partial<BalanceOptions> = {},
): BalanceState {
  if (!Number.isFinite(seconds) || seconds < 0 || seconds > 3600)
    throw new RangeError('Time step must be 0..3600 seconds')
  const settings: BalanceOptions = { ...BALANCE_SETTINGS, ...options }
  if (!Object.values(settings).every(Number.isFinite) || settings.passiveA < 0 || settings.activeA < 0 || settings.efficiency <= 0 || settings.efficiency > 1 || settings.tolerance < 0) throw new RangeError('Invalid balancing parameters')
  const next: BalanceState = {
    ...state,
    soc: [...state.soc],
    bleeding: [],
    donor: null,
    receiver: null,
    elapsed: state.elapsed + seconds,
  }
  if (seconds === 0 || method === 'off') return next
  // Fixed small integration steps keep long teaching jumps stable and avoid crossing SOC targets.
  for (
    let remaining = seconds;
    remaining > 0;
    remaining -= Math.min(10, remaining)
  ) {
    const dt = Math.min(10, remaining),
      min = Math.min(...next.soc),
      max = Math.max(...next.soc)
    if (max - min <= settings.tolerance) break
    if (method === 'passive') {
      next.bleeding = []
      next.soc = next.soc.map((old, i) => {
        if (old - min <= settings.tolerance) return old
        const soc = Math.max(
          min,
          old - (settings.passiveA * dt) / (3600 * next.capacityAh),
        )
        next.heatWh +=
          cellEnergy(next.chemistry, old, next.capacityAh) -
          cellEnergy(next.chemistry, soc, next.capacityAh)
        next.bleeding.push(i)
        return soc
      })
    } else {
      const donor = next.soc.indexOf(max),
        receiver = next.soc.indexOf(min)
      const highWh = cellEnergy(next.chemistry, max, next.capacityAh),
        lowWh = cellEnergy(next.chemistry, min, next.capacityAh)
      // Identical capacity/OCV: equal SOC means equal stored energy.
      // Ehigh-q = Elow+eff*q, so q=(Ehigh-Elow)/(1+eff).
      const removed = Math.min(
        (highWh - lowWh) / (1 + settings.efficiency),
        (settings.activeA * ocv(next.chemistry, max) * dt) / 3600,
      )
      const delivered = removed * settings.efficiency
      next.soc[donor] = socAtEnergy(
        next.chemistry,
        highWh - removed,
        next.capacityAh,
      )
      next.soc[receiver] = socAtEnergy(
        next.chemistry,
        lowWh + delivered,
        next.capacityAh,
      )
      next.heatWh += removed - delivered
      next.transferredWh += delivered
      next.donor = donor
      next.receiver = receiver
    }
  }
  if (socSpread(next) <= settings.tolerance) {
    next.bleeding = []
    next.donor = null
    next.receiver = null
  }
  return next
}
