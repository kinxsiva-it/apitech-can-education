import { sample, valid } from '../battery/labTopology.ts'
import type { Settings } from '../battery/labTopology.ts'
import { advance, read } from '../battery/labSimulation.ts'
import { statusMessage, statusFrame } from './bmsCan.ts'
import type { CanFrame } from '../types'
import { createBalanceState, ocv, packEnergy, stepBalance } from '../battery/balancing.ts'
import type { BalanceChemistry, BalanceMethod, BalanceState } from '../battery/balancing'

export type BmsMode = 'charge' | 'discharge' | 'idle'
export type Protection = 'OV' | 'UV' | 'OTC' | 'OTD' | 'OCC' | 'OCD'
export const PROTECTIONS: Protection[] = ['OV', 'UV', 'OTC', 'OTD', 'OCC', 'OCD']
export interface BmsSettings extends Omit<Settings, 'ah' | 'amps'> {
  balanceControl: 'automatic' | 'principle'
  chemistry: BalanceChemistry
  mode: BmsMode
  requestedA: number
  capacityAh: number
  ovV: number
  ovRecoveryV: number
  uvV: number
  uvRecoveryV: number
  chargeLimitA: number
  dischargeLimitA: number
  chargeOtC: number
  dischargeOtC: number
  tempRecoveryC: number
  delayS: number
  recoveryDelayS: number
  ambientC: number
  balance: BalanceMethod
  balanceStartV: number
  balanceStopV: number
  balanceMinV: number
  passiveA: number
  activeA: number
  efficiency: number
}
function packFields({ ah, amps, ...pack }: Settings) {
  return { ...pack, capacityAh: ah, requestedA: amps }
}
export function packSettings(p: BmsSettings): Settings {
  return {
    s: p.s,
    p: p.p,
    volts: p.volts,
    ah: p.capacityAh,
    mohm: p.mohm,
    amps: p.requestedA,
    chemistry: p.chemistry,
    soc: p.soc,
    target: p.target,
  }
}
export function settingsForPack(pack: Settings, previous: BmsSettings = BMS_DEFAULTS): BmsSettings {
  const defaults =
    pack.chemistry === 'nmc'
      ? { ovV: 4.2, ovRecoveryV: 4, uvV: 2.75, uvRecoveryV: 3, balanceMinV: 3.6 }
      : {
          ovV: BMS_DEFAULTS.ovV,
          ovRecoveryV: BMS_DEFAULTS.ovRecoveryV,
          uvV: BMS_DEFAULTS.uvV,
          uvRecoveryV: BMS_DEFAULTS.uvRecoveryV,
          balanceMinV: BMS_DEFAULTS.balanceMinV,
        }
  return {
    ...previous,
    ...(previous.chemistry === pack.chemistry ? {} : defaults),
    ...packFields(pack),
  }
}
export const BMS_DEFAULTS: BmsSettings = {
  ...packFields(sample),
  mode: 'discharge',
  balanceControl: 'automatic',
  ovV: 3.65,
  ovRecoveryV: 3.45,
  uvV: 2.8,
  uvRecoveryV: 3.05,
  chargeLimitA: 25,
  dischargeLimitA: 30,
  chargeOtC: 45,
  dischargeOtC: 60,
  tempRecoveryC: 40,
  delayS: 2,
  recoveryDelayS: 1,
  ambientC: 25,
  balance: 'off',
  balanceStartV: 0.025,
  balanceStopV: 0.01,
  balanceMinV: 3.25,
  passiveA: 0.15,
  activeA: 1,
  efficiency: 0.9,
}
export const BMS_LIMITS = {
  requestedA: [0, 500],
  capacityAh: [0.1, 10000],
  ovV: [2, 4.6],
  ovRecoveryV: [1.5, 4.5],
  uvV: [1.5, 3.4],
  uvRecoveryV: [1.6, 3.8],
  chargeLimitA: [0.5, 30],
  dischargeLimitA: [0.5, 30],
  chargeOtC: [30, 80],
  dischargeOtC: [35, 90],
  tempRecoveryC: [10, 70],
  delayS: [0.25, 10],
  recoveryDelayS: [0.25, 10],
  ambientC: [10, 40],
  balanceStartV: [0.005, 0.3],
  balanceStopV: [0.001, 0.2],
  balanceMinV: [2.5, 4.2],
  passiveA: [0.01, 0.5],
  activeA: [0.1, 3],
  efficiency: [0.5, 1],
} as const
export function validBmsSettings(p: BmsSettings) {
  return (
    valid(packSettings(p)) &&
    ['automatic', 'principle'].includes(p.balanceControl) &&
    Object.entries(BMS_LIMITS).every(([key, [min, max]]) => {
      const v = p[key as keyof typeof BMS_LIMITS]
      return Number.isFinite(v) && v >= min && v <= max
    }) &&
    ['lfp', 'nmc'].includes(p.chemistry) &&
    ['charge', 'discharge', 'idle'].includes(p.mode) &&
    ['off', 'passive', 'active'].includes(p.balance) &&
    p.uvV < p.uvRecoveryV &&
    p.uvRecoveryV < p.ovRecoveryV &&
    p.ovRecoveryV < p.ovV &&
    p.tempRecoveryC < Math.min(p.chargeOtC, p.dischargeOtC) &&
    p.balanceStopV < p.balanceStartV
  )
}
export interface FaultState {
  active: boolean
  pendingS: number
  recoveryS: number
}
export interface BmsInjection {
  label: string
  cell: number
  voltageV: number | null
  temperatureC: number | null
  requestedA: number | null
}
export interface BmsEvent {
  time: number
  code: string
  action: 'pending' | 'trip' | 'recover' | 'scenario' | 'settings'
  message: string
}
export interface BmsSample {
  time: number
  minV: number
  maxV: number
  currentA: number
  temperatureC: number
}
export interface BmsState {
  settings: BmsSettings
  battery: BalanceState
  cellTemps: number[]
  boardTemp: number
  faults: Record<Protection, FaultState>
  elapsed: number
  currentA: number
  balancing: boolean
  injection: BmsInjection
  initialWh: number
  externalWh: number
  ohmicWh: number
  events: BmsEvent[]
  history: BmsSample[]
  frames: CanFrame[]
}
const noInjection = (): BmsInjection => ({
  label: 'none',
  cell: 0,
  voltageV: null,
  temperatureC: null,
  requestedA: null,
})
const log = (s: BmsState, code: string, action: BmsEvent['action'], message: string) => {
  s.events = [...s.events, { time: s.elapsed, code, action, message }].slice(-80)
}
export function createBmsState(settings: BmsSettings = { ...BMS_DEFAULTS }): BmsState {
  if (!validBmsSettings(settings)) throw new RangeError('Invalid BMS lesson settings')
  const battery = {
    ...createBalanceState(settings.chemistry, true),
    capacityAh: settings.capacityAh * settings.p,
    soc: Array<number>(settings.s).fill(settings.soc),
  }
  return {
    frames: [],
    settings: { ...settings },
    battery,
    cellTemps: Array<number>(settings.s).fill(settings.ambientC),
    boardTemp: settings.ambientC,
    faults: Object.fromEntries(
      PROTECTIONS.map((code) => [code, { active: false, pendingS: 0, recoveryS: 0 }]),
    ) as Record<Protection, FaultState>,
    elapsed: 0,
    currentA: read(
      packSettings(settings),
      { soc: battery.soc, time: 0, work: 0, heat: 0 },
      settings.mode === 'idle' ? 'rest' : settings.mode,
    ).i,
    balancing: false,
    injection: noInjection(),
    initialWh: packEnergy(battery),
    externalWh: 0,
    ohmicWh: 0,
    events: [],
    history: [],
  }
}
export function batterySample(s: BmsState) {
  const c = packSettings(s.settings),
    mode = s.settings.mode === 'idle' ? 'rest' : s.settings.mode
  const state = { soc: s.battery.soc, time: s.elapsed, work: s.externalWh, heat: s.ohmicWh }
  return read({ ...c, amps: Math.abs(s.currentA) }, state, mode)
}
export function refreshCurrent(s: BmsState) {
  const m = observeBms(s),
    p = s.settings
  const mode =
    p.mode === 'charge' && m.chargeAllowed
      ? 'charge'
      : p.mode === 'discharge' && m.dischargeAllowed
        ? 'discharge'
        : 'rest'
  return {
    ...s,
    currentA: read(
      { ...packSettings(p), amps: m.requestedA },
      { soc: s.battery.soc, time: s.elapsed, work: 0, heat: 0 },
      mode,
    ).i,
  }
}
export function observeBms(s: BmsState) {
  const voltages = s.battery.soc.map((soc, i) =>
    s.injection.cell === i && s.injection.voltageV !== null
      ? s.injection.voltageV
      : ocv(s.settings.chemistry, soc) - (s.currentA * s.settings.mohm) / 1000 / s.settings.p,
  )
  const temperatures = s.cellTemps.map((t, i) =>
    s.injection.cell === i && s.injection.temperatureC !== null ? s.injection.temperatureC : t,
  )
  const minV = Math.min(...voltages),
    maxV = Math.max(...voltages),
    maxTempC = Math.max(...temperatures, s.boardTemp)
  const chargeAllowed = !s.faults.OV.active && !s.faults.OTC.active && !s.faults.OCC.active
  const dischargeAllowed = !s.faults.UV.active && !s.faults.OTD.active && !s.faults.OCD.active
  return {
    voltages,
    temperatures,
    minV,
    maxV,
    deltaV: maxV - minV,
    maxTempC,
    packV: voltages.reduce((sum, v) => sum + v, 0),
    chargeAllowed,
    dischargeAllowed,
    requestedA: s.injection.requestedA ?? s.settings.requestedA,
    activeCodes: PROTECTIONS.filter((code) => s.faults[code].active),
    pendingCodes: PROTECTIONS.filter((code) => s.faults[code].pendingS > 0),
    energyWh: packEnergy(s.battery),
    averageSoc: s.battery.soc.reduce((sum, v) => sum + v, 0) / s.settings.s,
  }
}
function tick(s: BmsState, dt: number) {
  s.elapsed += dt
  const p = s.settings,
    m = observeBms(s),
    request = m.requestedA
  // The switches change at the end of the debounce interval, not at its start.
  const current = s.currentA
  const trigger: Record<Protection, boolean> = {
    OV: m.maxV >= p.ovV,
    UV: m.minV <= p.uvV,
    OTC: m.maxTempC >= p.chargeOtC,
    OTD: m.maxTempC >= p.dischargeOtC,
    OCC: p.mode === 'charge' && request > p.chargeLimitA,
    OCD: p.mode === 'discharge' && request > p.dischargeLimitA,
  }
  const recover: Record<Protection, boolean> = {
    OV: m.maxV <= p.ovRecoveryV,
    UV: m.minV >= p.uvRecoveryV,
    OTC: m.maxTempC <= p.tempRecoveryC,
    OTD: m.maxTempC <= p.tempRecoveryC,
    OCC: p.mode !== 'charge' || request <= p.chargeLimitA * 0.8,
    OCD: p.mode !== 'discharge' || request <= p.dischargeLimitA * 0.8,
  }
  for (const code of PROTECTIONS) {
    const f = s.faults[code]
    if (f.active) {
      f.recoveryS = recover[code] ? f.recoveryS + dt : 0
      if (f.recoveryS + 1e-9 >= p.recoveryDelayS) {
        f.active = false
        f.recoveryS = 0
        log(s, code, 'recover', 'กลับเข้าเงื่อนไข recovery ครบเวลา')
      }
    } else if (trigger[code]) {
      if (f.pendingS === 0) log(s, code, 'pending', 'เกินเงื่อนไข เริ่มนับหน่วงเวลาก่อนตัด')
      f.pendingS += dt
      if (f.pendingS + 1e-9 >= p.delayS) {
        f.active = true
        f.pendingS = 0
        log(s, code, 'trip', `ตัด protection หลังหน่วง ${p.delayS} s`)
      }
    } else f.pendingS = 0
  }
  const pack = { ...packSettings(p), amps: Math.abs(current) }
  const next = advance(
    pack,
    { soc: s.battery.soc, time: s.elapsed - dt, work: s.externalWh, heat: s.ohmicWh },
    current < 0 ? 'charge' : current > 0 ? 'discharge' : 'rest',
    dt,
  )
  s.battery = {
    ...s.battery,
    soc: next.soc,
    elapsed: s.elapsed,
    bleeding: [],
    donor: null,
    receiver: null,
  }
  s.externalWh = next.work
  s.ohmicWh = next.heat
  s.currentA = refreshCurrent(s).currentA
  const measured = observeBms(s),
    inhibited =
      measured.activeCodes.length > 0 ||
      measured.pendingCodes.length > 0 ||
      (p.balance === 'passive' && p.mode === 'discharge')
  if (p.balance === 'off' || inhibited || p.s === 1) s.balancing = false
  else if (p.balanceControl === 'principle')
    s.balancing =
      p.mode === 'idle' && Math.max(...s.battery.soc) - Math.min(...s.battery.soc) > 0.001
  else if (measured.maxV < p.balanceMinV || measured.deltaV <= p.balanceStopV) s.balancing = false
  else if (measured.deltaV >= p.balanceStartV) s.balancing = true
  const heatBefore = s.battery.heatWh
  if (s.balancing)
    s.battery = stepBalance(s.battery, p.balance, dt, {
      passiveA: p.passiveA,
      activeA: p.activeA,
      efficiency: p.efficiency,
      tolerance: p.balanceControl === 'principle' ? 0.001 : 0.00001,
    })
  s.battery.elapsed = s.elapsed
  const balanceHeatW = ((s.battery.heatWh - heatBefore) * 3600) / dt
  const groupHeat = ((current / p.p) ** 2 * p.mohm) / 1000
  s.cellTemps = s.cellTemps.map(
    (t) =>
      p.ambientC +
      groupHeat / 0.2 +
      (t - p.ambientC - groupHeat / 0.2) * Math.exp((-0.2 * dt) / 80),
  )
  const boardW = current * current * 0.004 + balanceHeatW
  s.boardTemp =
    p.ambientC +
    boardW / 0.8 +
    (s.boardTemp - p.ambientC - boardW / 0.8) * Math.exp((-0.8 * dt) / 100)
}
export function stepBms(state: BmsState, seconds: number): BmsState {
  if (!Number.isFinite(seconds) || seconds < 0 || seconds > 600)
    throw new RangeError('BMS step must be 0..600 seconds')
  if (!validBmsSettings(state.settings)) throw new RangeError('Invalid BMS lesson settings')
  const next: BmsState = {
    ...state,
    battery: { ...state.battery, soc: [...state.battery.soc] },
    cellTemps: [...state.cellTemps],
    faults: Object.fromEntries(
      PROTECTIONS.map((code) => [code, { ...state.faults[code] }]),
    ) as Record<Protection, FaultState>,
    events: [...state.events],
    history: [...state.history],
  }
  const frames = [...state.frames]
  const end = state.elapsed + seconds
  let due =
    (Math.floor((state.elapsed * 1000 + 1e-6) / statusMessage.period_ms) + 1) *
    statusMessage.period_ms
  while (next.elapsed < end - 1e-10) {
    tick(next, Math.min(0.25, end - next.elapsed, due / 1000 - next.elapsed))
    if (next.elapsed * 1000 >= due - 1e-6) {
      const obs = observeBms(next)
      frames.push(statusFrame(due, obs.packV, obs.averageSoc))
      due += statusMessage.period_ms
    }
  }
  next.frames = frames.slice(-120)
  const m = observeBms(next)
  if (seconds > 0)
    next.history = [
      ...next.history,
      {
        time: next.elapsed,
        minV: m.minV,
        maxV: m.maxV,
        currentA: next.currentA,
        temperatureC: m.maxTempC,
      },
    ].slice(-120)
  return next
}
export type BmsScenario =
  | 'normal'
  | 'ov'
  | 'uv'
  | 'hot'
  | 'occ'
  | 'ocd'
  | 'imbalance'
  | 'slight'
  | 'clear'
export function applyBmsScenario(state: BmsState, scenario: BmsScenario): BmsState {
  const s: BmsState = {
    ...state,
    settings: { ...state.settings },
    injection: noInjection(),
    events: [...state.events],
  }
  if (scenario === 'normal')
    return createBmsState({ ...s.settings, mode: 'discharge', balance: 'off' })
  if (scenario === 'ov') {
    s.settings.mode = 'charge'
    s.injection = {
      ...s.injection,
      label: 'OV sensor override',
      cell: Math.min(2, s.settings.s - 1),
      voltageV: s.settings.ovV + 0.15,
    }
  }
  if (scenario === 'uv') {
    s.settings.mode = 'discharge'
    s.injection = {
      ...s.injection,
      label: 'UV sensor override',
      cell: Math.min(4, s.settings.s - 1),
      voltageV: s.settings.uvV - 0.15,
    }
  }
  if (scenario === 'hot')
    s.injection = {
      ...s.injection,
      label: 'Temperature sensor override',
      cell: Math.min(3, s.settings.s - 1),
      temperatureC: s.settings.dischargeOtC + 5,
    }
  if (scenario === 'occ' || scenario === 'ocd') {
    s.settings.mode = scenario === 'occ' ? 'charge' : 'discharge'
    s.injection = {
      ...s.injection,
      label: 'Current demand override',
      requestedA: (scenario === 'occ' ? s.settings.chargeLimitA : s.settings.dischargeLimitA) + 3,
    }
  }
  if (scenario === 'imbalance' || scenario === 'slight') {
    const fresh = createBmsState({
      ...s.settings,
      mode: 'idle',
      balance:
        scenario === 'imbalance' && s.settings.balance === 'off' ? 'passive' : s.settings.balance,
    })
    const profile =
      scenario === 'slight'
        ? [0.803, 0.796, 0.808, 0.79, 0.805, 0.798, 0.801, 0.794]
        : [0.88, 0.64, 0.66, 0.86, 0.75, 0.68, 0.81, 0.66]
    fresh.battery.soc = Array.from({ length: s.settings.s }, (_, i) => profile[i % profile.length]!)
    fresh.initialWh = packEnergy(fresh.battery)
    log(fresh, scenario, 'scenario', 'เริ่มโจทย์ SOC ไม่เท่ากัน ไม่มีโหลด')
    return fresh
  }
  log(
    s,
    scenario,
    'scenario',
    scenario === 'clear' ? 'ยกเลิกค่าฉีดทดสอบ รอเงื่อนไข recovery' : s.injection.label,
  )
  return refreshCurrent(s)
}
export function compareBmsBalancing(settings: BmsSettings, seconds = 600) {
  const initial = applyBmsScenario(createBmsState(settings), 'imbalance')
  return {
    passive: stepBms(
      { ...initial, settings: { ...initial.settings, balance: 'passive' } },
      seconds,
    ),
    active: stepBms({ ...initial, settings: { ...initial.settings, balance: 'active' } }, seconds),
  }
}
