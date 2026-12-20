export type PackChemistry = 'lfp' | 'nmc'
/** Values transcribed from customer PDF p46; examples, not universal cell limits. */
export const CELL_PRESETS = {
  lfp: {
    label: 'LFP',
    nominalV: 3.2,
    fullV: 3.65,
    slideLowV: 2,
    cathode: 'LiFePO₄',
    color: '#65cdb0',
  },
  nmc: {
    label: 'NMC',
    nominalV: 3.7,
    fullV: 4.2,
    slideLowV: 2.75,
    cathode: 'Li(NiMnCo)O₂',
    color: '#74b7ec',
  },
} as const
export interface PackInputs {
  chemistry: PackChemistry
  nominalV: number
  fullV: number
  cellAh: number
  cellContinuousC: number
  series: number
  parallel: number
  loadW: number
  usablePercent: number
  bmsRatedA: number
  currentMarginPercent: number
}
export const PACK_DEFAULTS: PackInputs = {
  chemistry: 'lfp',
  nominalV: 3.2,
  fullV: 3.65,
  cellAh: 4.8,
  cellContinuousC: 2,
  series: 23,
  parallel: 9,
  loadW: 3000,
  usablePercent: 80,
  bmsRatedA: 60,
  currentMarginPercent: 30,
}
export const PACK_LIMITS = {
  nominalV: [1, 5],
  fullV: [1, 5],
  cellAh: [0.1, 400],
  cellContinuousC: [0.1, 20],
  series: [1, 48],
  parallel: [1, 24],
  loadW: [1, 30000],
  usablePercent: [1, 100],
  bmsRatedA: [0.1, 2000],
  currentMarginPercent: [0, 100],
} as const
export function validPackInputs(p: PackInputs) {
  return (
    (p.chemistry === 'lfp' || p.chemistry === 'nmc') &&
    Object.entries(PACK_LIMITS).every(([key, [min, max]]) => {
      const value = p[key as keyof typeof PACK_LIMITS]
      return Number.isFinite(value) && value >= min && value <= max
    }) &&
    Number.isInteger(p.series) &&
    Number.isInteger(p.parallel) &&
    p.fullV >= p.nominalV
  )
}
export function calculatePack(p: PackInputs) {
  if (!validPackInputs(p))
    throw new RangeError('Invalid battery pack teaching inputs')
  const voltage = p.series * p.nominalV,
    fullVoltage = p.series * p.fullV,
    capacityAh = p.parallel * p.cellAh
  const energyWh = voltage * capacityAh,
    currentA = p.loadW / voltage,
    cellCurrentA = currentA / p.parallel
  const continuousA = p.cellAh * p.cellContinuousC * p.parallel,
    bmsReferenceA = currentA * (1 + p.currentMarginPercent / 100)
  return {
    voltage,
    fullVoltage,
    capacityAh,
    energyWh,
    totalCells: p.series * p.parallel,
    currentA,
    cellCurrentA,
    effectiveC: cellCurrentA / p.cellAh,
    continuousA,
    bmsReferenceA,
    minutes: ((energyWh * p.usablePercent) / 100 / p.loadW) * 60,
    withinCellReference: currentA <= continuousA,
    withinBmsReference: p.bmsRatedA >= bmsReferenceA,
  }
}
/** Selects the smallest integers meeting nominal-voltage and Ah targets; not hardware compatibility. */
export function planPack(
  targetV: number,
  targetAh: number,
  nominalV: number,
  cellAh: number,
) {
  if (
    ![targetV, targetAh, nominalV, cellAh].every(
      (v) => Number.isFinite(v) && v > 0,
    )
  )
    throw new RangeError(
      'Targets and cell values must be positive finite numbers',
    )
  const series = Math.ceil(targetV / nominalV - 1e-10),
    parallel = Math.ceil(targetAh / cellAh - 1e-10)
  if (series < 1 || series > 48 || parallel < 1 || parallel > 24)
    throw new RangeError('Plan exceeds the teaching range of 48S / 24P')
  return {
    series,
    parallel,
    voltage: series * nominalV,
    capacityAh: parallel * cellAh,
  }
}
