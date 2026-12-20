import { useState, useSyncExternalStore } from 'react'
import { gid } from '../../../simulator/battery/labTopology'
import { speeds } from '../../../simulator/bms/bmsStore'
import type { BmsPage } from './BmsNavigation'
import { BmsMonitor } from './BmsMonitor'
export { BmsRuntime } from './BmsRuntime'
import {
  batterySample,
  BMS_LIMITS,
  PROTECTIONS,
  compareBmsBalancing,
  observeBms,
} from '../../../simulator/bms/bmsLesson'
import type { BmsSettings, BmsState, Protection } from '../../../simulator/bms/bmsLesson'
import type { BmsStore } from '../../../simulator/bms/bmsStore'
import './bms.css'

const useBms = (store: BmsStore) =>
  useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
const f = (v: number, digits = 2) => v.toFixed(digits)
const names: Record<Protection, string> = {
  OV: 'แรงดันเซลล์สูงเกิน',
  UV: 'แรงดันเซลล์ต่ำเกิน',
  OTC: 'ร้อนเกินขณะชาร์จ',
  OTD: 'ร้อนเกินขณะจ่ายไฟ',
  OCC: 'กระแสชาร์จเกิน',
  OCD: 'กระแสจ่ายไฟเกิน',
}

type NumericKey = keyof typeof BMS_LIMITS
function NumberField({
  id,
  label,
  settings,
  onChange,
}: {
  id: NumericKey
  label: string
  settings: BmsSettings
  onChange(settings: BmsSettings): boolean
}) {
  const [draft, setDraft] = useState<string | null>(null),
    [error, setError] = useState(false)
  const value = draft ?? String(settings[id]),
    [min, max] = BMS_LIMITS[id]
  return (
    <label className="bms-field">
      <span>{label}</span>
      <input
        aria-label={label}
        type="number"
        min={min}
        max={max}
        step="any"
        value={value}
        aria-invalid={error}
        onChange={(e) => {
          setDraft(e.target.value)
          setError(false)
        }}
        onBlur={() => {
          if (draft === null) return
          if (!draft.trim() || !onChange({ ...settings, [id]: Number(draft) })) setError(true)
          else {
            setDraft(null)
            setError(false)
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') {
            setDraft(null)
            setError(false)
          }
        }}
      />
      {error && (
        <small role="alert">
          ตรวจช่วง {min}–{max} และลำดับ Trip/Recovery (Esc เพื่อคืนค่า)
        </small>
      )}
    </label>
  )
}
const basicFields: [NumericKey, string][] = [
  ['requestedA', 'กระแสที่ร้องขอ (A)'],
  ['capacityAh', 'ความจุต่อเซลล์ (Ah)'],
]
const protectionFields: [NumericKey, string][] = [
  ['ovV', 'OV ตัดชาร์จ (V/กลุ่ม)'],
  ['ovRecoveryV', 'OV คืนชาร์จ (V/กลุ่ม)'],
  ['uvV', 'UV ตัดจ่ายไฟ (V/กลุ่ม)'],
  ['uvRecoveryV', 'UV คืนจ่ายไฟ (V/กลุ่ม)'],
  ['chargeLimitA', 'กระแสชาร์จสูงสุด (A)'],
  ['dischargeLimitA', 'กระแสจ่ายไฟสูงสุด (A)'],
  ['chargeOtC', 'OTC ตัดชาร์จ (°C)'],
  ['dischargeOtC', 'OTD ตัดจ่ายไฟ (°C)'],
  ['tempRecoveryC', 'อุณหภูมิคืนการทำงาน (°C)'],
  ['delayS', 'หน่วงก่อนตัด (s)'],
  ['recoveryDelayS', 'หน่วงก่อนคืน (s)'],
  ['ambientC', 'อุณหภูมิแวดล้อม (°C)'],
]
const balanceFields: [NumericKey, string][] = [
  ['balanceStartV', 'ΔV เริ่มบาลานซ์ (V)'],
  ['balanceStopV', 'ΔV หยุดบาลานซ์ (V)'],
  ['balanceMinV', 'แรงดันขั้นต่ำของกลุ่มสูงสุด (V)'],
  ['passiveA', 'กระแสระบาย Passive (A/กลุ่ม)'],
  ['activeA', 'กระแสส่ง Active (A)'],
  ['efficiency', 'ประสิทธิภาพ Active (0–1)'],
]
export function BmsControls({
  store,
  page = 'overview',
  onPage,
  onBattery,
}: {
  store: BmsStore
  page?: BmsPage
  onPage?: (p: BmsPage) => void
  onBattery?: () => void
}) {
  const { simulation: s, running, speed } = useBms(store),
    p = s.settings
  const configure = (next: BmsSettings) => {
    try {
      store.configure(next)
      return true
    } catch {
      return false
    }
  }
  const fields = (items: [NumericKey, string][]) =>
    items.map(([id, label]) => (
      <NumberField
        key={`${p.chemistry}-${p.capacityAh}-${id}`}
        id={id}
        label={label}
        settings={p}
        onChange={configure}
      />
    ))
  return (
    <section className="ev2-card bms-controls" aria-label="ควบคุม BMS">
      <div className="ev2-section-label">
        <span>
          BMS · {p.s}S{p.p}P
        </span>
        <small>{f(s.elapsed, 1)} s</small>
      </div>
      <h3>
        {
          {
            overview: 'แพ็กที่ใช้ร่วมกัน',
            board: 'ส่วนประกอบบอร์ด',
            monitoring: 'ตรวจวัดรายกลุ่ม',
            control: 'ควบคุมทิศทางกระแส',
            balance: 'บาลานซ์แรงดัน',
            protection: 'การป้องกันและคืนสถานะ',
            fault: 'ทดสอบเหตุขัดข้อง',
            can: 'ข้อมูลบนบัสจำลอง',
          }[page]
        }
      </h3>
      <p className="bms-muted">
        {p.chemistry.toUpperCase()} · {p.s * p.p} เซลล์ · {+(p.volts * p.s).toFixed(3)} V นอมินัล ·{' '}
        {+(p.capacityAh * p.p).toFixed(3)} Ah · ค่าเพื่อการศึกษา
      </p>
      {page === 'overview' && (
        <>
          <label className="bms-field">
            <span>เคมีของเซลล์ (เริ่มรอบใหม่)</span>
            <select
              aria-label="เคมี BMS"
              value={p.chemistry}
              onChange={(e) => store.chemistry(e.target.value as 'lfp' | 'nmc')}
            >
              <option value="lfp">LFP</option>
              <option value="nmc">NMC</option>
            </select>
          </label>
          <div className="bms-fields">{fields(basicFields)}</div>
          <p className="bms-muted">
            ปรับ S/P ใน Battery Lab การเปลี่ยนโครงสร้างหรือเคมีเริ่มรอบใหม่ทั้งสองหน้า
          </p>
          <div className="bms-buttons">
            <button onClick={() => store.exercise()}>โจทย์เดิม 8S1P</button>
            <button onClick={() => store.reset()}>คืนค่า 8S2P</button>
          </div>
        </>
      )}
      {page === 'board' && <BoardGuide store={store} />}
      {['overview', 'control', 'protection', 'fault', 'balance'].includes(page) && (
        <>
          <div className="bms-buttons">
            {(['charge', 'discharge', 'idle'] as const).map((mode, i) => (
              <button
                key={mode}
                aria-pressed={p.mode === mode}
                onClick={() => configure({ ...p, mode })}
              >
                {['Charge', 'Discharge', 'พัก / Idle'][i]}
              </button>
            ))}
          </div>
          {page !== 'overview' && fields([basicFields[0]!])}
        </>
      )}
      {s.injection.requestedA !== null && (
        <p className="bms-injection">
          ขณะทดสอบกระแสเกิน ใช้คำขอ {f(s.injection.requestedA)} A แทนช่องกระแสด้านบน กด
          “ยกเลิกค่าฉีดทดสอบ” เพื่อกลับมาใช้ค่าที่กรอก
        </p>
      )}
      {page !== 'can' && (
        <>
          <div className="bms-buttons">
            <button
              aria-label="เล่นหรือหยุด BMS"
              aria-pressed={running}
              onClick={() => store.play(!running)}
            >
              {running ? 'Ⅱ หยุด' : '▶ เล่น'}
            </button>
            <button
              onClick={() => {
                store.play(false)
                store.advance(1)
              }}
            >
              เดิน 1 s
            </button>
            <button
              onClick={() => {
                store.play(false)
                store.advance(10)
              }}
            >
              เดิน 10 s
            </button>
            <button onClick={() => store.configure(p, true)}>เริ่มรอบใหม่</button>
          </div>
          <label className="bms-field">
            <span>อัตราเวลาจำลอง BMS</span>
            <select
              aria-label="อัตราเวลา BMS"
              value={speed}
              onChange={(e) => store.speed(Number(e.target.value))}
            >
              {speeds.map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {page === 'can' && (
        <p className="bms-muted">
          ดูเฟรมดิบและค่าที่ถอดรหัสใต้โมเดล หรือเปิดเมนู CAN MONITOR เพื่อดูข้อมูลจากแพ็กนี้ต่อ
        </p>
      )}
      {page === 'control' && (
        <p>
          เปรียบเทียบกระแสที่ร้องขอกับกระแสที่ไหลจริงในแบบจำลอง ลองจำลอง OV ในแท็บ 06 แล้วดูผลกับ
          CHG และ DSG
        </p>
      )}
      {page === 'monitoring' && (
        <p>
          จุดวัด N0–N{p.s} อ่านแรงดันร่วมของแต่ละกลุ่มขนาน SOC
          และอุณหภูมิรายกลุ่มเป็นค่าภายในแบบจำลอง
        </p>
      )}
      {page === 'fault' && (
        <>
          <h4>จำลองสัญญาณ</h4>
          <div className="bms-buttons bms-scenarios">
            {(['ov', 'uv', 'hot', 'occ', 'ocd'] as const).map((id, i) => (
              <button key={id} onClick={() => store.scenario(id)}>
                {
                  [
                    'OV · ' + gid(Math.min(2, p.s - 1)),
                    'UV · ' + gid(Math.min(4, p.s - 1)),
                    'ร้อน · ' + gid(Math.min(3, p.s - 1)),
                    'กระแสชาร์จเกิน',
                    'กระแสจ่ายไฟเกิน',
                  ][i]
                }
              </button>
            ))}
          </div>
          <p className="bms-muted">
            OV / UV / ร้อน คือการแทนค่าที่เซนเซอร์อ่าน ไม่ใช่การเปลี่ยน SOC หรือทำลายเซลล์
            ยกเลิกแล้วต้องผ่าน Recovery + เวลาหน่วงก่อนคืนการทำงาน
          </p>
          <SensorOverrides key={p.s} store={store} groups={p.s} />
        </>
      )}
      {s.injection.label !== 'none' && (
        <>
          <p className="bms-injection" role="status">
            {s.injection.label === 'none'
              ? 'ไม่มีค่าฉีดทดสอบ'
              : `ฉีดสัญญาณ: ${s.injection.label} · ${gid(s.injection.cell)}${s.injection.voltageV !== null ? ` / ${f(s.injection.voltageV)} V` : ''}${s.injection.temperatureC !== null ? ` / ${f(s.injection.temperatureC, 0)} °C` : ''}${s.injection.requestedA !== null ? ` / ${f(s.injection.requestedA)} A ที่ร้องขอ` : ''}`}
          </p>
          <div className="bms-buttons">
            <button onClick={() => store.scenario('clear')}>ยกเลิกค่าฉีดทดสอบ</button>
          </div>
        </>
      )}
      {page === 'protection' && (
        <>
          <details open>
            <summary>ตั้งค่า Protection / Recovery</summary>
            <div className="bms-fields">{fields(protectionFields)}</div>
            <p className="bms-muted">
              ต้อง UV trip &lt; UV recovery &lt; OV recovery &lt; OV trip
              และอุณหภูมิคืนต้องต่ำกว่าจุดตัดทั้งสองทิศทาง กระแสเกินคืนเมื่อคำขอเหลือ ≤80%
              ของขีดจำกัด หรือเปลี่ยนทิศทาง
            </p>
          </details>
          <div className="bms-buttons">
            <button onClick={() => onPage?.('fault')}>ไปจำลองเหตุขัดข้อง →</button>
          </div>
        </>
      )}
      {page === 'balance' && (
        <>
          <div className="bms-buttons">
            <button disabled={p.s < 2} onClick={() => store.scenario('slight')}>
              SOC ต่างกันเล็กน้อย
            </button>
            <button disabled={p.s < 2} onClick={() => store.scenario('imbalance')}>
              SOC ไม่เท่ากัน
            </button>
          </div>
          <label className="bms-field">
            <span>วิธีตัดสินใจ</span>
            <select
              value={p.balanceControl}
              onChange={(e) =>
                configure({ ...p, balanceControl: e.target.value as BmsSettings['balanceControl'] })
              }
            >
              <option value="automatic">อัตโนมัติ · เกณฑ์ ΔV</option>
              <option value="principle">ศึกษาหลักการ · SOC ขณะพัก</option>
            </select>
          </label>
          <h4>Voltage balancing</h4>
          <div className="bms-buttons">
            {(['off', 'passive', 'active'] as const).map((balance, i) => (
              <button
                key={balance}
                aria-pressed={p.balance === balance}
                onClick={() => configure({ ...p, balance })}
              >
                {['ปิด', 'Passive', 'Active'][i]}
              </button>
            ))}
          </div>
          <p role="status" className="bms-injection">
            {balanceReason(s)}
          </p>
          <div className="bms-buttons">
            <button
              onClick={() => {
                store.play(false)
                store.advance(600)
              }}
            >
              เดินเวลา 10 นาที
            </button>
          </div>
          <p className="bms-muted">
            กด “SOC ไม่เท่ากัน” → เลือกวิธี → เล่น โหมดนี้เริ่มแบบพัก ไม่มีโหลด Passive ถูกพักขณะ
            Discharge และทั้งสองวิธีถูกพักเมื่อมี Protection หรือกำลังรอนับเวลาตัด
          </p>
          <details>
            <summary>ตั้งค่าการบาลานซ์</summary>
            <div className="bms-fields">{fields(balanceFields)}</div>
            <p className="bms-muted">
              ΔV หยุดต้องน้อยกว่า ΔV เริ่ม ค่า Active = พลังงานส่งออกจากเซลล์สูง × ประสิทธิภาพ
              ไม่ใช่เพิ่มพลังงานฟรี
            </p>
          </details>
        </>
      )}
      {onBattery && (
        <div className="bms-buttons">
          <button onClick={onBattery}>กลับไปดูแพ็กใน Battery Lab →</button>
        </div>
      )}
    </section>
  )
}
function balanceReason(s: BmsState) {
  const p = s.settings,
    m = observeBms(s)
  if (p.s === 1) return 'มีเพียงกลุ่มเดียว ไม่มีคู่ให้บาลานซ์'
  if (p.balance === 'off') return 'ปิดการบาลานซ์'
  if (m.activeCodes.length || m.pendingCodes.length) return 'ระงับระหว่างตรวจเหตุขัดข้อง'
  if (p.balance === 'passive' && p.mode === 'discharge') return 'ระงับ Passive ขณะคายประจุ'
  if (s.balancing) return 'กำลังบาลานซ์ · ' + p.balance
  if (p.balanceControl === 'principle')
    return 'พักวงจรแล้วเปรียบเทียบ SOC ที่ต่างกันมากกว่า 0.1 จุดเปอร์เซ็นต์'
  return (
    'ΔV ' +
    f(m.deltaV * 1000, 2) +
    ' mV · เริ่มที่ ' +
    f(p.balanceStartV * 1000, 1) +
    ' mV เมื่อกลุ่มสูงสุดถึง ' +
    p.balanceMinV +
    ' V · หยุดที่ ' +
    f(p.balanceStopV * 1000, 1) +
    ' mV'
  )
}
const guide = [
  ['AFE', 'อ่านแรงดันระหว่างจุดวัดที่ติดกัน'],
  ['MCU', 'ประมวลผลข้อมูลและเงื่อนไขการป้องกัน'],
  ['CHG', 'อนุญาตกระแสชาร์จ'],
  ['DSG', 'อนุญาตกระแสจ่ายไฟ'],
  ['SHUNT', 'ตรวจวัดกระแสรวมของแพ็ก'],
  ['NTC', 'ตรวจอุณหภูมิที่ตำแหน่งติดตั้ง'],
  ['ACTIVE', 'วงจรสาธิตการถ่ายพลังงาน'],
  ['R01', 'ตัวต้านทานระบายพลังงานกลุ่มแรก'],
] as const
function BoardGuide({ store }: { store: BmsStore }) {
  const { inspection } = useBms(store)
  return (
    <div className="bms-buttons">
      {guide.map(([id]) => (
        <button key={id} aria-pressed={id === inspection} onClick={() => store.inspect(id)}>
          {id}
        </button>
      ))}
    </div>
  )
}
function SensorOverrides({ store, groups }: { store: BmsStore; groups: number }) {
  const [cell, setCell] = useState(Math.min(2, groups - 1)),
    [voltage, setVoltage] = useState(''),
    [temperature, setTemperature] = useState(''),
    [error, setError] = useState('')
  return (
    <details>
      <summary>กำหนดค่าเซนเซอร์เอง</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!voltage.trim() && !temperature.trim()) {
            setError('กรอกแรงดันหรืออุณหภูมิอย่างน้อยหนึ่งค่า')
            return
          }
          try {
            store.inject({
              label: 'Manual sensor override',
              cell,
              voltageV: voltage.trim() ? Number(voltage) : null,
              temperatureC: temperature.trim() ? Number(temperature) : null,
              requestedA: null,
            })
            setError('')
          } catch {
            setError('แรงดันต้องอยู่ในช่วง 1–4.8 V และอุณหภูมิ 0–100 °C')
          }
        }}
      >
        <label className="bms-field">
          <span>เลือกกลุ่มทดสอบ</span>
          <select
            aria-label="เซลล์ทดสอบ BMS"
            value={cell}
            onChange={(e) => setCell(Number(e.target.value))}
          >
            {Array.from({ length: groups }, (_, i) => (
              <option key={i} value={i}>
                {gid(i)}
              </option>
            ))}
          </select>
        </label>
        <div className="bms-fields">
          <label className="bms-field">
            <span>แรงดันฉีดทดสอบ (V)</span>
            <input
              aria-label="แรงดันฉีดทดสอบ (V)"
              type="number"
              min="1"
              max="4.8"
              step="any"
              value={voltage}
              onChange={(e) => setVoltage(e.target.value)}
            />
          </label>
          <label className="bms-field">
            <span>อุณหภูมิฉีดทดสอบ (°C)</span>
            <input
              aria-label="อุณหภูมิฉีดทดสอบ (°C)"
              type="number"
              min="0"
              max="100"
              step="any"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
            />
          </label>
        </div>
        <div className="bms-buttons">
          <button type="submit">ใช้ค่าเซนเซอร์</button>
        </div>
        {error && <p role="alert">{error}</p>}
        <p className="bms-muted">
          ช่องว่างใช้ค่าจำลองตามปกติ การกดใช้จะแทนค่าฉีดครั้งก่อน
          ทดสอบได้ทีละเซลล์โดยไม่แก้พลังงานที่เก็บจริง
        </p>
      </form>
    </details>
  )
}

function Trend({
  s,
  field,
  title,
  unit,
}: {
  s: BmsState
  field: 'voltage' | 'current' | 'temperature'
  title: string
  unit: string
}) {
  const data = s.history,
    values = data.map((v) =>
      field === 'voltage' ? v.maxV : field === 'current' ? v.currentA : v.temperatureC,
    )
  const all = field === 'voltage' ? [...values, ...data.map((v) => v.minV)] : values
  const lo = Math.min(...all, field === 'current' ? 0 : Infinity),
    hi = Math.max(...all),
    span = Math.max(0.01, hi - lo)
  const points = (low = false) =>
    data
      .map(
        (v, i) =>
          `${12 + ((v.time - data[0]!.time) / Math.max(0.001, data.at(-1)!.time - data[0]!.time)) * 276},${83 - (((low ? v.minV : values[i]!) - lo) / span) * 63}`,
      )
      .join(' ')
  return (
    <figure className="bms-trend">
      <figcaption>
        {title}{' '}
        <strong>
          {data.length ? f(values.at(-1)!) : '—'} {unit}
        </strong>
      </figcaption>
      <svg viewBox="0 0 300 100" role="img" aria-label={title}>
        <path d="M12 15V85H288" stroke="#3c535c" fill="none" />
        {data.length > 1 && (
          <>
            <polyline points={points()} fill="none" stroke="#80dec8" strokeWidth="2" />
            {field === 'voltage' && (
              <polyline points={points(true)} fill="none" stroke="#eda85a" strokeWidth="2" />
            )}
          </>
        )}
        <text x="14" y="12">
          {Number.isFinite(hi) ? f(hi) : '—'}
        </text>
        <text x="14" y="98">
          {Number.isFinite(lo) ? f(lo) : '—'}
        </text>
        <text x="210" y="98">
          {data.length ? `${f(data[0]!.time, 0)}–${f(data.at(-1)!.time, 0)} s` : 'รอข้อมูล'}
        </text>
      </svg>
    </figure>
  )
}
export function BmsReadouts({ store, page = 'overview' }: { store: BmsStore; page?: BmsPage }) {
  const { simulation: s, running, inspection } = useBms(store),
    m = observeBms(s),
    p = s.settings
  const criteria: Record<Protection, string> = {
    OV: `สูงสุด ≥${p.ovV} V → คืน ≤${p.ovRecoveryV} V`,
    UV: `ต่ำสุด ≤${p.uvV} V → คืน ≥${p.uvRecoveryV} V`,
    OTC: `≥${p.chargeOtC} °C → คืน ≤${p.tempRecoveryC} °C`,
    OTD: `≥${p.dischargeOtC} °C → คืน ≤${p.tempRecoveryC} °C`,
    OCC: `Charge >${p.chargeLimitA} A → คืน ≤${f(p.chargeLimitA * 0.8)} A / เปลี่ยนโหมด`,
    OCD: `Discharge >${p.dischargeLimitA} A → คืน ≤${f(p.dischargeLimitA * 0.8)} A / เปลี่ยนโหมด`,
  }
  return (
    <section className="bms-readouts" aria-label="ข้อมูล BMS แบบสด">
      {s.injection.voltageV !== null && (
        <p className="bms-injection">
          ค่าทดสอบแทนแรงดันที่เซนเซอร์กลุ่ม {gid(s.injection.cell)} · แพ็กจริงในแบบจำลอง{' '}
          {f(batterySample(s).v)} V · BMS อ่าน {f(m.packV)} V
        </p>
      )}
      {page === 'can' && <BmsMonitor store={store} />}
      {page === 'board' && (
        <>
          <div className="bms-legend">
            <span>ทอง · กระแสหลัก (ทิศกระแสสมมติ)</span>
            <span>ฟ้า · สายวัดแรงดัน N0–N{p.s}</span>
            <span>ส้ม · ตัวต้านทานระบาย</span>
            <span>เขียว · Active transfer</span>
          </div>
          <div className="bms-inspection">
            <strong>{inspection || 'เลือกชิ้นส่วน'}</strong>
            <p>
              {guide.find(([id]) => id === inspection)?.[1] ??
                (inspection.startsWith('R')
                  ? 'ตัวต้านทานระบายพลังงานของกลุ่ม'
                  : inspection.startsWith('G')
                    ? 'เซลล์ในกลุ่มขนานเดียวกันใช้แรงดันร่วมกัน'
                    : 'เลือกบนบอร์ดหรือจากรายการด้านข้าง')}
            </p>
          </div>
        </>
      )}
      <div className="bms-metrics">
        {[
          ['แรงดันที่ BMS อ่าน', `${f(m.packV)} V`],
          ['กระแสจริง', `${f(s.currentA)} A`],
          ['กำลังที่วัด', `${f(m.packV * s.currentA, 1)} W`],
          ['SOC เฉลี่ย', `${f(m.averageSoc * 100, 1)}%`],
          ['อุณหภูมิสูงสุด', `${f(m.maxTempC, 1)} °C`],
          ['ความต่างกลุ่ม', `${f(m.deltaV * 1000, 1)} mV`],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="bms-gates">
        <strong data-enabled={m.chargeAllowed}>
          CHG · {m.chargeAllowed ? 'อนุญาตชาร์จ' : 'ตัดชาร์จ'}
        </strong>
        <strong data-enabled={m.dischargeAllowed}>
          DSG · {m.dischargeAllowed ? 'อนุญาตจ่ายไฟ' : 'ตัดจ่ายไฟ'}
        </strong>
        <span>
          {running ? 'กำลังเล่น' : 'หยุดเวลา'} · {f(s.elapsed, 1)} s · PCB {f(s.boardTemp, 1)} °C
        </span>
      </div>
      <p className="bms-muted">
        เครื่องหมายกระแส: + จ่ายออกจากแบตเตอรี่ / − ไหลเข้าแบตเตอรี่ แสงกระแสหยุดเมื่อ BMS
        ตัดหรือกดหยุด กำลังจากเซนเซอร์อาจคลาดจากพลังงานจริงเมื่อฉีดค่าแรงดันทดสอบ
      </p>
      {page === 'balance' && <GroupChart store={store} />}
      {['monitoring', 'fault', 'balance'].includes(page) && (
        <>
          <div className="bms-table-wrap">
            <table>
              <caption>
                {p.s}S{p.p}P · จุดวัด {p.s + 1} จุด N0–N{p.s} · SOC และอุณหภูมิกลุ่มเป็นค่าจำลอง
              </caption>
              <thead>
                <tr>
                  <th>กลุ่ม</th>
                  <th>แรงดัน (V)</th>
                  <th>SOC</th>
                  <th>อุณหภูมิ</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {m.voltages.map((v, i) => (
                  <tr
                    key={i}
                    data-fault={
                      v >= p.ovV ||
                      v <= p.uvV ||
                      m.temperatures[i]! >= Math.min(p.chargeOtC, p.dischargeOtC)
                    }
                  >
                    <th>
                      <button onClick={() => store.select(gid(i) + '-A')}>{gid(i)}</button>
                    </th>
                    <td>{f(v, 3)}</td>
                    <td>
                      <meter min="0" max="1" value={s.battery.soc[i]} />{' '}
                      {f(s.battery.soc[i]! * 100, 1)}%
                    </td>
                    <td>{f(m.temperatures[i]!, 1)} °C</td>
                    <td>
                      {s.battery.bleeding.includes(i)
                        ? 'ระบาย → R'
                        : s.battery.donor === i
                          ? 'ส่งพลังงาน →'
                          : s.battery.receiver === i
                            ? '← รับพลังงาน'
                            : 'ตรวจวัด'}
                      {s.injection.cell === i &&
                      (s.injection.voltageV !== null || s.injection.temperatureC !== null)
                        ? ' · ค่าฉีดทดสอบ'
                        : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {['protection', 'fault'].includes(page) && (
        <>
          <h3>Protection monitor</h3>
          <div className="bms-protections">
            {PROTECTIONS.map((code) => {
              const fault = s.faults[code]
              return (
                <article key={code} data-trip={fault.active}>
                  <header>
                    <strong>
                      {code} · {names[code]}
                    </strong>
                    <span>{fault.active ? 'TRIP' : fault.pendingS ? 'PENDING' : 'ปกติ'}</span>
                  </header>
                  <p>{criteria[code]}</p>
                  <progress
                    max={fault.active ? p.recoveryDelayS : p.delayS}
                    value={fault.active ? fault.recoveryS : fault.pendingS}
                  />
                  <small>
                    {fault.active
                      ? `รอคืน ${f(fault.recoveryS, 2)} / ${p.recoveryDelayS} s`
                      : `หน่วงตัด ${f(fault.pendingS, 2)} / ${p.delayS} s`}
                  </small>
                </article>
              )
            })}
          </div>
        </>
      )}
      {['control', 'monitoring'].includes(page) && (
        <>
          <div className="bms-trends">
            <Trend s={s} field="voltage" title="แรงดันสูงสุด / ต่ำสุดต่อกลุ่ม" unit="V" />
            <Trend s={s} field="current" title="กระแสแพ็ก (+ออก / −เข้า)" unit="A" />
            <Trend s={s} field="temperature" title="อุณหภูมิสูงสุด" unit="°C" />
          </div>
          <p className="bms-muted">
            กราฟเก็บ 120 ตัวอย่างล่าสุด แต่ละกราฟใช้หน่วยและช่วงแกนของตัวเอง เส้นแรงดันเขียว =
            สูงสุด / ส้ม = ต่ำสุด
          </p>
        </>
      )}
      {['protection', 'fault'].includes(page) && (
        <>
          <details className="bms-events" open>
            <summary>บันทึกเหตุการณ์ ({s.events.length}/80)</summary>
            <ol>
              {s.events.length ? (
                [...s.events].reverse().map((event, i) => (
                  <li key={i}>
                    <time>{f(event.time, 2)} s</time>
                    <b>
                      {event.code} · {event.action}
                    </b>
                    <span>{event.message}</span>
                  </li>
                ))
              ) : (
                <li>ยังไม่มีเหตุการณ์ ลอง OV / UV เพื่อดู Pending → Trip → Recovery</li>
              )}
            </ol>
          </details>
        </>
      )}
      {['control', 'balance', 'overview'].includes(page) && (
        <>
          <details>
            <summary>สูตรและสมดุลพลังงาน</summary>
            <div className="bms-equations">
              <p>Vpack = ΣVgroup · ΔV = Vmax − Vmin · P = Vpack × I</p>
              <p>ΔSOC = −I × Δt ÷ (3600 × P × Ah) · Vterminal = ΣOCV(SOC) − I × Rpack</p>
              <p>Passive: ΔEheat = Ibleed × Vcell × Δt/3600 · Active: Eรับ = Eส่ง × η</p>
              <p>
                พลังงานเริ่มต้น {f(s.initialWh, 4)} Wh = คงเหลือ {f(m.energyWh, 4)} + ส่งออกสุทธิ{' '}
                {f(s.externalWh, 4)} + สูญเสียความต้านทาน {f(s.ohmicWh, 4)} + สูญเสียบาลานซ์{' '}
                {f(s.battery.heatWh, 4)} Wh
              </p>
              <p>
                ส่งออกสุทธิติดลบ = รับพลังงานจากการชาร์จ ความร้อนจำลองแบบ lumped thermal Rcell ={' '}
                {p.mohm} mΩ, ความร้อนบอร์ดสมมติจาก 4 mΩ แยกจากสมดุลพลังงานที่ขั้วแพ็ก
                ไม่ใช่ข้อมูลเซลล์เฉพาะรุ่น
              </p>
            </div>
          </details>
        </>
      )}
    </section>
  )
}
function GroupChart({ store }: { store: BmsStore }) {
  const { simulation: s, selected } = useBms(store),
    b = s.battery,
    m = observeBms(s)
  return (
    <section className="bl">
      <h3>แรงดันกลุ่ม · ΔV {f(m.deltaV * 1000, 3)} mV</h3>
      <div className="bl-bars">
        {m.voltages.map((v, i) => (
          <button
            key={i}
            onClick={() => store.select(gid(i) + '-A')}
            aria-pressed={selected.startsWith(gid(i) + '-')}
          >
            {f(v, 4)} V
            <span style={{ height: 18 + ((v - m.minV) / Math.max(0.0001, m.deltaV)) * 55 }} />
            <b>
              {gid(i)} {b.bleeding.includes(i) || b.donor === i ? '↓' : b.receiver === i ? '↑' : ''}
            </b>
            {f(b.soc[i]! * 100)}%
          </button>
        ))}
      </div>
      <p>
        สเกลขยายจากค่าต่ำสุด · สูญเสีย {f(b.heatWh, 4)} Wh · ถ่ายโอน {f(b.transferredWh, 4)} Wh ·
        SOC ต่ำสุด {f(Math.min(...b.soc) * 100)}% สูงสุด {f(Math.max(...b.soc) * 100)}%
      </p>
    </section>
  )
}
export function BmsBalanceLesson({ store }: { store: BmsStore }) {
  const { simulation: s } = useBms(store)
  const [result, setResult] = useState<ReturnType<typeof compareBmsBalancing> | null>(null)
  return (
    <section className="ev2-card bms-lesson">
      <div className="ev2-section-label">
        <span>UNDERSTAND / COMPARE</span>
      </div>
      <h3>สองวิธีบาลานซ์ต่างกันอย่างไร</h3>
      <div className="bms-comparison">
        <article>
          <h4>Passive · ระบายส่วนเกิน</h4>
          <p>
            ต่อทางระบายผ่านตัวต้านทานให้เซลล์สูง พลังงานส่วนต่างกลายเป็นความร้อน
            เซลล์ต่ำไม่ได้รับพลังงานจากเซลล์สูง วงจรง่าย แต่ต้องคุมอุณหภูมิ
          </p>
        </article>
        <article>
          <h4>Active · ส่งสูงไปต่ำ</h4>
          <p>
            วงจรแปลงพลังงานส่งจากเซลล์สูงไปเซลล์ต่ำ ช่วยเก็บพลังงานไว้ในแพ็กมากกว่า
            แต่มีความสูญเสียและวงจรซับซ้อน ฉากนี้สื่อแนวคิด ไม่ระบุ topology ของฮาร์ดแวร์
          </p>
        </article>
      </div>
      <button
        className="bms-compare-button"
        onClick={() => setResult(compareBmsBalancing(s.settings, 600))}
      >
        คำนวณเทียบ 10 นาที จาก SOC เริ่มต้นเดียวกัน
      </button>
      {result && (
        <div className="bms-comparison" aria-live="polite">
          {Object.entries(result).map(([method, state]) => {
            const m = observeBms(state)
            return (
              <article key={method}>
                <h4>
                  {method === 'passive' ? 'Passive' : 'Active'} ·{' '}
                  {state.settings.chemistry.toUpperCase()}
                </h4>
                <p>
                  ΔV {f(m.deltaV * 1000, 2)} mV · SOC ต่ำสุด{' '}
                  {f(Math.min(...state.battery.soc) * 100, 2)}%
                </p>
                <p>
                  คงเหลือ {f(m.energyWh, 3)} Wh
                  <br />
                  ความร้อน {f(state.battery.heatWh, 4)} Wh
                  <br />
                  พลังงานรับจากการถ่ายโอน {f(state.battery.transferredWh, 4)} Wh
                </p>
                <small>
                  Protection: {m.activeCodes.join(', ') || 'ไม่มี'} · ครบ {f(state.elapsed, 0)} s
                </small>
              </article>
            )
          })}
        </div>
      )}
      <p className="bms-muted">
        ผลเปรียบเทียบเป็นภาพคำนวณ ณ เวลากด ใช้เคมี Ah และค่าป้องกัน/บาลานซ์ปัจจุบัน ใช้ชุด SOC
        จากโจทย์ “SOC ไม่เท่ากัน” แบบไม่มีโหลดทั้งสองวิธี แยกจากการจำลองที่กำลังดูอยู่ หาก
        Protection ทำงานจะพักบาลานซ์ ต้องกดคำนวณใหม่หลังแก้พารามิเตอร์
      </p>
      <h4>ข้อควรอธิบายให้ผู้เรียน</h4>
      <ul>
        <li>
          BMS วัดแรงดันรายกลุ่ม กระแส และอุณหภูมิ ก่อนตัดสินใจสั่ง CHG/DSG
          จึงไม่ควรดูแค่แรงดันรวมแพ็ก
        </li>
        <li>
          OV ตัดชาร์จ แต่ยังอนุญาตจ่ายไฟเพื่อลดแรงดัน ส่วน UV ตัดจ่ายไฟแต่ยังอนุญาตชาร์จ
          ทั้งนี้ขึ้นกับ fault อื่นด้วย
        </li>
        <li>Hysteresis แยกจุดตัดกับจุดคืน และมีเวลาหน่วง ช่วยไม่ให้สลับตัดต่อถี่ใกล้ขีดจำกัด</li>
        <li>
          LFP มีช่วงแรงดันค่อนข้างราบ ΔV ต่ำจึงไม่ได้ยืนยันว่า SOC เท่ากัน
          การบาลานซ์ไม่ซ่อมเซลล์เสื่อมหรือความจุต่างกัน
        </li>
      </ul>
      <details>
        <summary>แหล่งข้อมูลและขอบเขตแบบจำลอง</summary>
        <p>
          อ้างอิงสไลด์ API EV Rev.02_2025 หน้า 46, 58–60, 63–65 และชุด Reverse Engineering
          APIBMSTool (OV/UV, OCC/OCD, OTC/OTD, delay/recovery) สูตร OCV/ความร้อน การเปิดบาลานซ์
          และค่าหน่วงเริ่มต้นเป็นสมมติฐานการสอน ไม่ใช่ firmware ที่ยืนยันกับบอร์ดจริง
        </p>
        <p>
          <a
            href="/assets/references/ev/API%20EV%20Rev.02_2025.pdf#page=58"
            target="_blank"
            rel="noreferrer"
          >
            เปิดสไลด์ BMS หน้า 58 ↗
          </a>{' '}
          ·{' '}
          <a href="https://www.ti.com/product/BQ76952" target="_blank" rel="noreferrer">
            แนวคิดการป้องกัน TI ↗
          </a>
        </p>
      </details>
    </section>
  )
}
