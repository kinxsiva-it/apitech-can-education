import { usePackSnapshot } from './usePackSession'
import type { BmsStore } from '../../../simulator/bms/bmsStore'
const pages = [
  ['overview', 'ภาพรวม BMS'],
  ['board', 'โครงสร้างบอร์ด'],
  ['monitoring', 'การตรวจวัด'],
  ['control', 'ควบคุมชาร์จ / จ่าย'],
  ['balance', 'การบาลานซ์'],
  ['protection', 'ระบบป้องกัน'],
  ['fault', 'จำลองเหตุขัดข้อง'],
  ['can', 'CAN Communication'],
] as const
export type BmsPage = (typeof pages)[number][0]
export function BmsTabs({ page, onChange }: { page: BmsPage; onChange: (p: BmsPage) => void }) {
  return (
    <nav className="bms-tabs" aria-label="หัวข้อ BMS">
      {pages.map(([key, name], i) => (
        <button key={key} aria-pressed={key === page} onClick={() => onChange(key)}>
          <small>0{i}</small>
          {name}
        </button>
      ))}
    </nav>
  )
}
export function BmsHeader({ page, store }: { page: BmsPage; store: BmsStore }) {
  const { simulation: s, selected } = usePackSnapshot(store)
  const { s: series, p, chemistry } = s.settings
  return (
    <div className="ev2-stage-top">
      <span className="ev2-model-label">
        BMS / {pages.find(([key]) => key === page)?.[1]}
        <small>
          {chemistry.toUpperCase()} · {series}S{p}P · {series * p} CELLS · {series + 1} SENSE TAPS
        </small>
      </span>
      <span className="ev2-live">
        <i />
        {selected} · {s.currentA.toFixed(2)} A
      </span>
    </div>
  )
}
