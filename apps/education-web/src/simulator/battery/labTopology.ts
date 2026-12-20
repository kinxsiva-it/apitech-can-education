import { CELL_PRESETS } from './packCalculator.ts'
import type { PackChemistry } from './packCalculator.ts'

export interface Settings {
  chemistry: PackChemistry
  s: number
  p: number
  volts: number
  ah: number
  mohm: number
  amps: number
  soc: number
  target: number
}
export const sample: Settings = {
  chemistry: 'lfp',
  s: 8,
  p: 2,
  volts: CELL_PRESETS.lfp.nominalV,
  ah: 50,
  mohm: 2,
  amps: 20,
  soc: 0.8,
  target: 2560,
}
export function valid(c: Settings) {
  return (
    (c.chemistry === 'lfp' || c.chemistry === 'nmc') &&
    Number.isInteger(c.s) &&
    c.s > 0 &&
    c.s <= 16 &&
    Number.isInteger(c.p) &&
    c.p > 0 &&
    c.p <= 8 &&
    c.s * c.p <= 64 &&
    [c.volts, c.ah, c.mohm, c.amps, c.soc, c.target].every(Number.isFinite) &&
    c.volts >= 0.1 &&
    c.volts <= 10 &&
    c.ah >= 0.1 &&
    c.ah <= 10000 &&
    c.mohm >= 0 &&
    c.mohm <= 100 &&
    c.amps >= 0 &&
    c.amps <= 500 &&
    c.soc >= 0 &&
    c.soc <= 1 &&
    c.target > 0 &&
    c.target <= 1e9
  )
}
export const gid = (index: number) => 'G' + String(index + 1).padStart(2, '0')
export function topology(s: number, p: number) {
  if (!valid({ ...sample, s, p })) throw RangeError('Unsupported topology')
  const groups = Array.from({ length: s }, (_, g) => ({
    id: gid(g),
    g,
    negative: g,
    positive: g + 1,
    cells: Array.from({ length: p }, (_, j) => ({
      id: gid(g) + '-' + String.fromCharCode(65 + j),
      g,
      j,
      negative: g,
      positive: g + 1,
      x: (g - (s - 1) / 2) * 70,
      z: (j - (p - 1) / 2) * 106,
    })),
  }))
  const cells = groups.flatMap((group) => group.cells)
  const nodes = Array.from({ length: s + 1 }, (_, id) => ({
    id,
    terminals: cells.flatMap((cell) =>
      cell.negative === id || cell.positive === id
        ? [
            {
              cell: cell.id,
              x: cell.x + (cell.negative === id ? -21 : 21),
              z: cell.z,
              positive: cell.positive === id,
            },
          ]
        : [],
    ),
  }))
  return { groups, cells, nodes, width: s * 70, depth: p * 106 }
}
export type Topology = ReturnType<typeof topology>
export function resolveCell(t: Topology, id: string) {
  return (
    t.cells.find((c) => c.id === id) ??
    t.cells.find((c) => c.id === 'G03-B') ??
    t.cells[0]!
  )
}
