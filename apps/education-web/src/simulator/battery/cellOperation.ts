import { cellEnergy, ocv } from './balancing.ts'
import type { BalanceChemistry } from './balancing'
export type CellMode = 'discharge' | 'charge' | 'rest'
export interface CellSettings {
  chemistry: BalanceChemistry
  capacityAh: number
  cRate: number
  mode: CellMode
}
export interface CellState {
  soc: number
  elapsed: number
  transferredAh: number
  energyWh: number
}
export const initialCellState = (soc = 0.6): CellState => {
  if (!Number.isFinite(soc) || soc < 0 || soc > 1)
    throw new RangeError('SOC must be 0..1')
  return { soc, elapsed: 0, transferredAh: 0, energyWh: 0 }
}
export function cellReadout(settings: CellSettings, state: CellState) {
  const finished =
    settings.mode === 'charge'
      ? state.soc >= 1
      : settings.mode === 'discharge'
        ? state.soc <= 0
        : false
  const currentA =
    settings.mode === 'rest' || finished
      ? 0
      : settings.capacityAh * settings.cRate
  return {
    currentA,
    voltage: ocv(settings.chemistry, state.soc),
    powerW: currentA * ocv(settings.chemistry, state.soc),
    finished,
  }
}
export function stepCell(
  state: CellState,
  settings: CellSettings,
  seconds: number,
): CellState {
  if (
    ![seconds, settings.capacityAh, settings.cRate].every(Number.isFinite) ||
    seconds < 0 ||
    seconds > 3600 ||
    settings.capacityAh <= 0 ||
    settings.cRate < 0 ||
    settings.cRate > 5 ||
    !['charge', 'discharge', 'rest'].includes(settings.mode) ||
    !['lfp', 'nmc'].includes(settings.chemistry)
  )
    throw new RangeError('Invalid cell experiment inputs')
  const sign =
    settings.mode === 'discharge' ? -1 : settings.mode === 'charge' ? 1 : 0
  const soc = Math.max(
    0,
    Math.min(1, state.soc + (sign * settings.cRate * seconds) / 3600),
  )
  const transferredAh = Math.abs(soc - state.soc) * settings.capacityAh
  const energy = Math.abs(
    cellEnergy(settings.chemistry, soc, settings.capacityAh) -
      cellEnergy(settings.chemistry, state.soc, settings.capacityAh),
  )
  return {
    soc,
    elapsed: state.elapsed + seconds,
    transferredAh: state.transferredAh + transferredAh,
    energyWh: state.energyWh + energy,
  }
}
