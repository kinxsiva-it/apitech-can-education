// Deterministic teaching model. No React, Three.js, network or ECU calibration.
export type Stroke = 'intake' | 'compression' | 'power' | 'exhaust'
export interface EngineSettings {
  rpm: number
  throttle: number
  iatC: number
  ectC: number
  lambdaTarget: number
  advanceDeg: number
  dwellMs: number
  injectionEndDeg: number
}
export const DEFAULT_ENGINE: EngineSettings = {
  rpm: 2400,
  throttle: 32,
  iatC: 30,
  ectC: 85,
  lambdaTarget: 1,
  advanceDeg: 18,
  dwellMs: 2.5,
  injectionEndDeg: 120,
}
export const ENGINE = {
  boreMm: 67,
  strokeMm: 46,
  rodMm: 95,
  compressionRatio: 10.5,
  injectorCcMin: 180,
  fuelDensityGcc: 0.745,
  deadTimeMs: 0.8,
  stoich: 14.7,
  ivo: 712,
  ivc: 218,
  evo: 498,
  evc: 6,
  intakeLiftMm: 8.1,
  exhaustLiftMm: 7.6,
  ckpSensorDeg: 95,
  coilVoltage: 13.8,
  coilResistanceOhm: 1.2,
  coilInductanceH: 0.004,
} as const
export const STROKES: {
  id: Stroke
  name: string
  english: string
  color: string
  angle: number
  explanation: string
}[] = [
  {
    id: 'intake',
    name: 'ดูด',
    english: 'INTAKE',
    color: '#6ad9ee',
    angle: 90,
    explanation: 'ลูกสูบลง วาล์วไอดีเปิด อากาศไหลผ่านลิ้นเร่งและผสมกับน้ำมันที่ฉีดในพอร์ต',
  },
  {
    id: 'compression',
    name: 'อัด',
    english: 'COMPRESSION',
    color: '#f1c56b',
    angle: 270,
    explanation:
      'หลังวาล์วไอดีปิด ลูกสูบขึ้นอัดส่วนผสม ECU ชาร์จคอยล์และตัดกระแสก่อนศูนย์ตายบน',
  },
  {
    id: 'power',
    name: 'กำลัง',
    english: 'POWER',
    color: '#ff885b',
    angle: 410,
    explanation:
      'การเผาไหม้เริ่มจากประกายไฟก่อน TDC และขยายตัวดันลูกสูบลง ส่งแรงผ่านก้านสูบไปยังข้อเหวี่ยง',
  },
  {
    id: 'exhaust',
    name: 'คาย',
    english: 'EXHAUST',
    color: '#bba2fb',
    angle: 630,
    explanation: 'วาล์วไอเสียเปิด ลูกสูบขึ้นไล่ก๊าซผ่าน O₂ ช่วงปลายจังหวะมีวาล์วเปิดซ้อนกับไอดี',
  },
]
export const clamp = (n: number, low: number, high: number) =>
  Math.min(high, Math.max(low, Number.isFinite(n) ? n : low))
export const wrap = (angle: number, period = 720) =>
  ((angle % period) + period) % period
export function inWindow(angle: number, start: number, duration: number) {
  return duration > 0 && wrap(angle - start) < Math.min(duration, 720)
}
export function normalizeSettings(value: EngineSettings): EngineSettings {
  return {
    rpm: clamp(value.rpm, 600, 9000),
    throttle: clamp(value.throttle, 0, 100),
    iatC: clamp(value.iatC, -10, 60),
    ectC: clamp(value.ectC, 0, 110),
    lambdaTarget: clamp(value.lambdaTarget, 0.75, 1.25),
    advanceDeg: clamp(value.advanceDeg, 0, 40),
    dwellMs: clamp(value.dwellMs, 1, 5),
    injectionEndDeg: wrap(value.injectionEndDeg),
  }
}
export function valveLift(
  angle: number,
  open: number,
  close: number,
  maximum: number,
) {
  const duration = wrap(close - open),
    elapsed = wrap(angle - open)
  return elapsed < duration
    ? Math.sin((Math.PI * elapsed) / duration) ** 2 * maximum
    : 0
}
export function pistonAt(angle: number) {
  const r = ENGINE.strokeMm / 2,
    l = ENGINE.rodMm,
    theta = (wrap(angle, 360) * Math.PI) / 180
  const crankX = r * Math.sin(theta),
    crankY = r * Math.cos(theta)
  const pinY = crankY + Math.sqrt(l * l - crankX * crankX)
  const travelMm = r + l - pinY,
    sweptCc = ((Math.PI / 4) * ENGINE.boreMm ** 2 * ENGINE.strokeMm) / 1000
  return {
    crankX,
    crankY,
    pinY,
    travelMm,
    volumeCc:
      sweptCc / (ENGINE.compressionRatio - 1) +
      (sweptCc * travelMm) / ENGINE.strokeMm,
    sweptCc,
  }
}
export function operatingPoint(input: EngineSettings) {
  const s = normalizeSettings(input),
    degreesPerMs = s.rpm * 0.006,
    cycleMs = 120000 / s.rpm
  const mapKpa = 28 + s.throttle * 0.68 // illustrative speed-density load curve
  const ve = 0.78 + 0.1 * Math.sin((Math.PI * (s.rpm - 600)) / 8400)
  const airMg =
    ((mapKpa * 1000) / (287.05 * (s.iatC + 273.15))) * pistonAt(0).sweptCc * ve // kg/m³ × cm³ -> mg
  const enrichment = 1 + Math.max(0, 80 - s.ectC) / 160
  const requestedFuelMg =
    (airMg / (ENGINE.stoich * s.lambdaTarget)) * enrichment
  const injectorMgMs = (ENGINE.injectorCcMin * ENGINE.fuelDensityGcc) / 60
  const requestedPulseMs = requestedFuelMg / injectorMgMs + ENGINE.deadTimeMs
  const pulseMs = Math.min(requestedPulseMs, cycleMs * 0.85)
  const fuelMs = Math.max(0, pulseMs - ENGINE.deadTimeMs),
    fuelMg = fuelMs * injectorMgMs
  const lambda = airMg / Math.max(0.001, fuelMg) / ENGINE.stoich
  const sparkDeg = 360 - s.advanceDeg,
    dwellDeg = Math.min(s.dwellMs * degreesPerMs, 700)
  const injectionDeg = pulseMs * degreesPerMs,
    injectionStart = wrap(s.injectionEndDeg - injectionDeg)
  return {
    mapKpa,
    ve,
    airMg,
    fuelMg,
    pulseMs,
    fuelMs,
    lambda,
    afr: lambda * ENGINE.stoich,
    enrichment,
    duty: (pulseMs / cycleMs) * 100,
    limited: requestedPulseMs > pulseMs,
    degreesPerMs,
    cycleMs,
    injectionStart,
    injectionEnd: s.injectionEndDeg,
    injectionDeg,
    flowStart: wrap(injectionStart + ENGINE.deadTimeMs * degreesPerMs),
    flowDeg: fuelMs * degreesPerMs,
    sparkDeg,
    dwellStart: wrap(sparkDeg - dwellDeg),
    dwellDeg,
    coilPeakA: coilCurrent(s.dwellMs),
    coilEnergyMj:
      0.5 * ENGINE.coilInductanceH * coilCurrent(s.dwellMs) ** 2 * 1000,
    tpsV: 0.5 + (4 * s.throttle) / 100,
    ckpHz: (s.rpm / 60) * 34,
  }
}
export type OperatingPoint = ReturnType<typeof operatingPoint>
// Illustrative unsaturated primary R-L circuit, without ECU current limiting.
export function coilCurrent(milliseconds: number) {
  return (
    (ENGINE.coilVoltage / ENGINE.coilResistanceOhm) *
    (1 -
      Math.exp(
        ((-Math.max(0, milliseconds) / 1000) * ENGINE.coilResistanceOhm) /
          ENGINE.coilInductanceH,
      ))
  )
}
export function ckpHigh(angle: number) {
  const observed = wrap(angle + ENGINE.ckpSensorDeg, 360)
  return Math.floor(observed / 10) < 34 && observed % 10 < 5
}
export function engineSample(angle: number, input: EngineSettings) {
  const settings = normalizeSettings(input),
    op = operatingPoint(settings),
    cycle = wrap(angle)
  const piston = pistonAt(cycle),
    stroke = STROKES[Math.min(3, Math.floor(cycle / 180))]!
  const intakeLift = valveLift(
    cycle,
    ENGINE.ivo,
    ENGINE.ivc,
    ENGINE.intakeLiftMm,
  )
  const exhaustLift = valveLift(
    cycle,
    ENGINE.evo,
    ENGINE.evc,
    ENGINE.exhaustLiftMm,
  )
  const sinceSpark = wrap(cycle - op.sparkDeg)
  const combustion =
    sinceSpark < 105 ? Math.sin((Math.PI * sinceSpark) / 105) ** 0.6 : 0
  const coilCharging = inWindow(cycle, op.dwellStart, op.dwellDeg)
  return {
    settings,
    op,
    cycle,
    crankAngle: wrap(cycle, 360),
    camAngle: cycle / 2,
    stroke,
    piston,
    intakeLift,
    exhaustLift,
    injectorCommand: inWindow(cycle, op.injectionStart, op.injectionDeg),
    injectorFlow: inWindow(cycle, op.flowStart, op.flowDeg),
    coilCharging,
    coilProgress: coilCharging ? wrap(cycle - op.dwellStart) / op.dwellDeg : 0,
    coilCurrentA: coilCharging
      ? coilCurrent(wrap(cycle - op.dwellStart) / op.degreesPerMs)
      : 0,
    spark: sinceSpark < 3,
    combustion,
    ckp: ckpHigh(cycle),
    cmp: cycle >= 690 && cycle < 710,
  }
}
export type EngineSample = ReturnType<typeof engineSample>
export interface EngineClock {
  angle: number
  physicalSeconds: number
  held?: boolean
}
export function advanceEngine(
  clock: EngineClock,
  delta: number,
  rpm: number,
  playing: boolean,
  playback: number,
): EngineClock {
  // Immediate transport hold also protects a seek from one final RAF while
  // React is still committing its playing=false update.
  if (!playing || clock.held) return clock
  const seconds = clamp(delta, 0, 0.1) * clamp(playback, 0.0025, 1)
  return {
    ...clock,
    angle: wrap(clock.angle + clamp(rpm, 600, 9000) * 6 * seconds),
    physicalSeconds: clock.physicalSeconds + seconds,
  }
}
export function createEngineReadouts() {
  let snapshot = engineSample(90, DEFAULT_ENGINE)
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    publish(next: EngineSample) {
      snapshot = next
      listeners.forEach((listener) => listener())
    },
  }
}
export type EngineReadouts = ReturnType<typeof createEngineReadouts>
