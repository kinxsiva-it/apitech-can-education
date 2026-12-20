import { useSyncExternalStore } from 'react'
import { relativePhases } from './motion'
import type { DriveMode } from './motion'
import type { TelemetryStore } from './telemetryStore'

export function MotionReadout({ store, playback }: { store: TelemetryStore; playback: number }) {
  const telemetry = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return <div className="ev2-telemetry"><div><span>รอบโมเดลจำลอง</span><strong>{telemetry.rpm.toFixed(0)}<small> RPM</small></strong></div><div><span>การเล่นแบบช้า</span><strong>×{playback.toFixed(playback < 0.1 ? 3 : 2)}</strong></div></div>
}

export function EnergyStatus({ store, mode }: { store: TelemetryStore; mode: DriveMode }) {
  const { rpm } = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return <small>{mode === 'regen' && rpm < 0.5 ? 'ล้อหยุดแล้ว — ไม่มีการคืนพลังงาน' : mode === 'drive' ? 'ขับเคลื่อน' : mode === 'regen' ? 'คืนพลังงาน' : 'ชาร์จแบตเตอรี่'}</small>
}

export function PhaseReadout({ store, mode }: { store: TelemetryStore; mode: DriveMode }) {
  const telemetry = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const amplitude = mode === 'charge' ? 0 : Math.min(1, telemetry.rpm / 100)
  const phases = relativePhases(telemetry.angle, amplitude)
  const colors = ['#e6ad68', '#73baa2', '#9696d4']
  return <section className="ev2-card ev2-phases"><div className="ev2-section-label"><span>THREE-PHASE FIELD</span><small>U / V / W</small></div>
    <svg viewBox="0 0 280 72" preserveAspectRatio="none" role="img" aria-label="คลื่นสามเฟสสัมพัทธ์เลื่อน 120 องศา"><path d="M0 36H280" stroke="#35454c" strokeDasharray="3 4" />
      {phases.map((_, phase) => <polyline key={phase} fill="none" stroke={colors[phase]} strokeWidth="1.6" vectorEffect="non-scaling-stroke" points={Array.from({ length: 61 }, (_, index) => `${index * 280 / 60},${36 - relativePhases(telemetry.angle + index / 60 * Math.PI / 2, amplitude)[phase]! * 26}`).join(' ')} />)}
    </svg>
    <div className="ev2-phase-values">{phases.map((value, index) => <span key={index}><i style={{ background: colors[index] }} />{['U', 'V', 'W'][index]}<strong>{value.toFixed(2)}</strong></span>)}</div>
    <p>ค่าคลื่นสัมพัทธ์สัมพันธ์กับมุมโรเตอร์ ไม่ใช่ค่ากระแสที่วัดได้</p>
  </section>
}
