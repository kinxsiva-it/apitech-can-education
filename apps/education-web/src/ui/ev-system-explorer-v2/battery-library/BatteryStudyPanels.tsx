import { useState } from 'react'
import {CompareCurves} from './lab/Crystal'
import {
  CELL_PRESETS,
  PACK_DEFAULTS,
  PACK_LIMITS,
  calculatePack,
  planPack,
  validPackInputs,
} from '../../../simulator/battery/packCalculator'
import type {
  PackInputs,
  PackChemistry,
} from '../../../simulator/battery/packCalculator'
import {
  cellReadout,
  initialCellState,
} from '../../../simulator/battery/cellOperation'
import type {
  CellSettings,
  CellState,
} from '../../../simulator/battery/cellOperation'

const source = '/assets/references/ev/API%20EV%20Rev.02_2025.pdf'
export function ChemistryComparison() {
  const [capacityAh, setCapacityAh] = useState(4.8)
  return (
    <section
      className="batteries-panel battery-study"
      aria-label="เปรียบเทียบ NMC และ LFP"
    >
      <span className="batteries-kicker">
        SAME CAPACITY / DIFFERENT CATHODE
      </span>
      <h3>NMC กับ LFP ต่างกันตรงไหน?</h3>
      <p>
        เปรียบเทียบรูปทรงเดียวกัน เพื่อให้เห็นว่าความต่างหลักอยู่ที่วัสดุขั้วบวก
        ไม่ใช่สีเปลือกหรือรูปแบบบรรจุ ทั้งสองใช้หลักการเคลื่อนที่ของ Li⁺
        ระหว่างขั้วผ่านอิเล็กโทรไลต์เหมือนกัน
      </p>
      <label className="battery-study-field">
        ความจุเซลล์ที่ใช้เทียบ (Ah)
        <input
          type="number"
          min="0.1"
          max="400"
          step="0.1"
          value={capacityAh}
          onChange={(e) => {
            const n = e.target.valueAsNumber
            if (Number.isFinite(n) && n >= 0.1 && n <= 400) setCapacityAh(n)
          }}
        />
      </label>
      <div className="battery-compare-cards">
        {(['nmc', 'lfp'] as const).map((id) => {
          const p = CELL_PRESETS[id]
          return (
            <article key={id} style={{ borderColor: p.color }}>
              <span>{p.label}</span>
              <h4>{p.cathode}</h4>
              <dl>
                <dt>แรงดัน nominal ในสไลด์</dt>
                <dd>{p.nominalV} V/เซลล์</dd>
                <dt>แรงดันเต็มตัวอย่างในสไลด์</dt>
                <dd>{p.fullV} V/เซลล์</dd>
                <dt>พลังงาน nominal ที่ {capacityAh} Ah</dt>
                <dd>{(capacityAh * p.nominalV).toFixed(2)} Wh/เซลล์</dd>
              </dl>
              <p>
                {id === 'nmc'
                  ? 'เน้นพลังงานจำเพาะ เหมาะกับงานที่ต้องการระยะทาง ต้องจัดการอุณหภูมิและช่วง SOC ตามสเปกเซลล์'
                  : 'เด่นเรื่องอายุรอบและเสถียรภาพความร้อน กราฟ OCV ช่วงกลางค่อนข้างราบ ประเมิน SOC จากแรงดันอย่างเดียวยาก'}
              </p>
            </article>
          )
        })}
      </div>
      <CompareCurves ah={capacityAh}/>
      <p className="battery-study-note">
        Wh ที่เทียบนี้ใช้ Ah เท่ากัน ไม่ใช่การเทียบ Wh/kg หรือ Wh/L
        เพราะยังไม่มีมวลและปริมาตรเซลล์จริง ค่าจากสไลด์เป็นตัวอย่าง
        ไม่ใช่ขอบเขตชาร์จของทุกผลิตภัณฑ์
      </p>
      <a href={`${source}#page=46`} target="_blank" rel="noreferrer">
        อ้างอิงสไลด์หน้า 45–47 ↗
      </a>
    </section>
  )
}

const PACK_FIELDS: {
  key: keyof typeof PACK_LIMITS
  label: string
  unit: string
  step: number
}[] = [
  { key: 'nominalV', label: 'แรงดัน nominal ต่อเซลล์', unit: 'V', step: 0.01 },
  { key: 'fullV', label: 'แรงดันเต็มตัวอย่างต่อเซลล์', unit: 'V', step: 0.01 },
  { key: 'cellAh', label: 'ความจุต่อเซลล์', unit: 'Ah', step: 0.1 },
  {
    key: 'cellContinuousC',
    label: 'C-rate ต่อเนื่องสมมติของเซลล์',
    unit: 'C',
    step: 0.1,
  },
  { key: 'series', label: 'จำนวนอนุกรม S', unit: 'กลุ่ม', step: 1 },
  { key: 'parallel', label: 'จำนวนขนาน P', unit: 'เซลล์/กลุ่ม', step: 1 },
  { key: 'loadW', label: 'กำลังโหลดไฟฟ้า DC', unit: 'W', step: 100 },
  {
    key: 'usablePercent',
    label: 'สัดส่วนพลังงานที่ใช้คำนวณเวลา',
    unit: '%',
    step: 1,
  },
  { key: 'bmsRatedA', label: 'พิกัดกระแส BMS ตัวอย่าง', unit: 'A', step: 1 },
  {
    key: 'currentMarginPercent',
    label: 'ส่วนเผื่อกระแสตัวอย่าง',
    unit: '%',
    step: 1,
  },
]
export function PackCalculatorPanel({
  inputs: p,
  onChange,
}: {
  inputs: PackInputs
  onChange(next: PackInputs): void
}) {
  const [draft, setDraft] = useState<{ key: string; text: string } | null>(
      null,
    ),
    [error, setError] = useState('')
  const [targetV, setTargetV] = useState('72'),
    [targetAh, setTargetAh] = useState('41')
  const r = calculatePack(p)
  function chemistry(id: PackChemistry) {
    onChange({
      ...p,
      chemistry: id,
      nominalV: CELL_PRESETS[id].nominalV,
      fullV: CELL_PRESETS[id].fullV,
    })
    setDraft(null)
    setError('')
  }
  function suggest() {
    try {
      const next = planPack(
        Number(targetV),
        Number(targetAh),
        p.nominalV,
        p.cellAh,
      )
      onChange({ ...p, series: next.series, parallel: next.parallel })
      setDraft(null)
      setError('')
    } catch {
      setError('เป้าหมายต้องเป็นจำนวนบวก และผลต้องไม่เกิน 48S / 24P')
    }
  }
  return (
    <section
      className="batteries-panel battery-study"
      aria-label="เครื่องคำนวณแพ็กแบตเตอรี่"
    >
      <span className="batteries-kicker">
        CELL → PARALLEL GROUP → SERIES PACK
      </span>
      <h3>
        คำนวณแพ็ก {p.series}S{p.parallel}P
      </h3>
      <p>
        <strong>S</strong> เพิ่มแรงดัน · <strong>P</strong> เพิ่มความจุ Ah
        และขีดกระแสเชิงอุดมคติ เซลล์ในตัวอย่างเหมือนกันทุกก้อน
      </p>
      <div className="batteries-pills">
        <button
          aria-pressed={p.chemistry === 'lfp'}
          onClick={() => chemistry('lfp')}
        >
          แพ็ก LFP
        </button>
        <button
          aria-pressed={p.chemistry === 'nmc'}
          onClick={() => chemistry('nmc')}
        >
          แพ็ก NMC
        </button>
        <button
          onClick={() => {
            onChange({ ...PACK_DEFAULTS })
            setDraft(null)
            setError('')
          }}
        >
          คืนค่าโจทย์หน้า 70
        </button>
      </div>
      <div className="battery-targets">
        <label>
          แรงดัน nominal เป้าหมาย (V)
          <input
            type="number"
            min="1"
            value={targetV}
            onChange={(e) => setTargetV(e.target.value)}
          />
        </label>
        <label>
          ความจุเป้าหมาย (Ah)
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={targetAh}
            onChange={(e) => setTargetAh(e.target.value)}
          />
        </label>
        <button onClick={suggest}>คำนวณจำนวน S/P จากเป้าหมาย</button>
      </div>
      <p className="battery-study-note">
        ใช้การปัดขึ้นให้ได้ nominal และ Ah อย่างน้อยตามเป้าหมาย เช่น 72 ÷ 3.2 = 22.5
        จึงไม่ลงตัว ต้องแสดงค่าจริงของจำนวน S ที่เลือก ไม่เรียกทุกแพ็กว่า 72 V เท่ากัน
      </p>
      <div className="battery-pack-inputs">
        {PACK_FIELDS.map(({ key, label, unit, step }) => (
          <label key={key}>
            <span>
              {label}
              <small>{unit}</small>
            </span>
            <input
              type="number"
              aria-label={label}
              min={PACK_LIMITS[key][0]}
              max={PACK_LIMITS[key][1]}
              step={step}
              value={draft?.key === key ? draft.text : p[key]}
              aria-invalid={draft?.key === key && !!error}
              onChange={(e) => {
                const text = e.target.value,
                  next = { ...p, [key]: text === '' ? NaN : Number(text) }
                setDraft({ key, text })
                if (validPackInputs(next)) {
                  onChange(next)
                  setError('')
                } else
                  setError(
                    'ค่าอยู่นอกช่วง: S/P ต้องเป็นจำนวนเต็ม ความจุต้องมากกว่า 0 และแรงดันเต็มต้องไม่น้อยกว่า nominal ระหว่างนี้ใช้ค่าที่ถูกต้องล่าสุด',
                  )
              }}
              onBlur={() => {
                setDraft(null)
                setError('')
              }}
            />
          </label>
        ))}
      </div>
      {error && (
        <p className="battery-study-error" role="alert">
          {error}
        </p>
      )}
      <div className="battery-pack-results" aria-live="polite">
        {[
          ['เซลล์ทั้งหมด', r.totalCells.toFixed(0), 'ก้อน'],
          ['แรงดัน nominal ของแพ็ก', r.voltage.toFixed(2), 'V'],
          ['แรงดันเต็มตัวอย่างของแพ็ก', r.fullVoltage.toFixed(2), 'V'],
          ['ความจุรวม', r.capacityAh.toFixed(2), 'Ah'],
          ['พลังงาน nominal', r.energyWh.toFixed(2), 'Wh'],
          ['กระแสโหลดที่ nominal', r.currentA.toFixed(2), 'A'],
          ['กระแสต่อเซลล์', r.cellCurrentA.toFixed(2), 'A'],
          ['C-rate ที่โหลดนี้', r.effectiveC.toFixed(3), 'C'],
          ['ขีดกระแสตาม C ที่กรอก', r.continuousA.toFixed(2), 'A'],
          ['เกณฑ์กระแส BMS พร้อมส่วนเผื่อ', r.bmsReferenceA.toFixed(2), 'A'],
          ['เวลาเชิงพลังงานโดยประมาณ', r.minutes.toFixed(1), 'นาที'],
          ['BMS ต้องตรงจำนวนอนุกรม', String(p.series), 'S'],
        ].map(([label, value, unit]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>
              {value} <small>{unit}</small>
            </strong>
          </div>
        ))}
      </div>
      <p className="battery-study-note">
        {r.withinCellReference
          ? 'กระแสโหลดไม่เกินขีด C-rate ตัวอย่างที่กรอก'
          : 'กระแสโหลดเกินขีด C-rate ตัวอย่างที่กรอก'}{' '}
        ·{' '}
        {r.withinBmsReference
          ? 'พิกัด BMS ตัวอย่างไม่น้อยกว่าเกณฑ์คำนวณ'
          : 'พิกัด BMS ตัวอย่างต่ำกว่าเกณฑ์คำนวณ'}
      </p>
      <div className="battery-formulas">
        <code>Vpack = S × Vcell</code>
        <code>Ahpack = P × Ahcell</code>
        <code>N = S × P</code>
        <code>Wh = Vpack × Ahpack</code>
        <code>Ipack = Pload(W) / Vpack</code>
        <code>Icell = Ipack / P</code>
        <code>Ilimit = C × Ahcell × P</code>
        <code>t(h) ≈ Wh × usable% / 100 / Pload</code>
      </div>
      <h4>ตัวอย่างจากสไลด์</h4>
      <div className="batteries-pills">
        <button
          onClick={() =>
            onChange({
              ...p,
              series: 3,
              parallel: 3,
              chemistry: 'lfp',
              nominalV: 3.2,
              fullV: 3.65,
              cellAh: 4.8,
            })
          }
        >
          3S3P · หน้า 55
        </button>
        <button
          onClick={() =>
            onChange({
              ...p,
              series: 4,
              parallel: 2,
              chemistry: 'lfp',
              nominalV: 3.2,
              fullV: 3.65,
              cellAh: 4.8,
            })
          }
        >
          4S2P · หน้า 55
        </button>
        <button
          onClick={() =>
            onChange({
              ...p,
              series: 2,
              parallel: 2,
              chemistry: 'nmc',
              nominalV: 3.6,
              fullV: 4.2,
              cellAh: 3.4,
            })
          }
        >
          2S2P · 3.6 V / 3.4 Ah หน้า 54
        </button>
      </div>
      <PackSchematic series={p.series} parallel={p.parallel} />
      <p className="battery-study-note">
        โจทย์หน้า 70 ใช้เซลล์ LFP 3.2 V / 4,800 mAh ซึ่งแปลงเป็น 4.8 Ah ค่า 2C, usable
        80% และ BMS 60 A เป็นสมมติฐานที่ปรับได้ ไม่ใช่สเปกเซลล์ในสไลด์ ส่วนเผื่อ 30%
        เป็นตัวอย่างตามหัวข้อ BMS หน้า 58 ไม่รับรองอุปกรณ์จริง เวลาใช้สมมติฐานโหลดคงที่และ
        nominal คงที่ ไม่รวมการสูญเสีย อุณหภูมิ หรือความเสื่อม
      </p>
      <p className="battery-study-note">
        ผลนี้เป็นสื่อคำนวณ ไม่ใช่การรับรองความเข้ากันได้ของเซลล์ เครื่องชาร์จ BMS สายไฟ
        หรือการประกอบแพ็กจริง
      </p>
      <a href={`${source}#page=54`} target="_blank" rel="noreferrer">
        สไลด์การต่อ S/P และตัวอย่าง หน้า 48–70 ↗
      </a>
    </section>
  )
}
function PackSchematic({
  series,
  parallel,
}: {
  series: number
  parallel: number
}) {
  const s = Math.min(series, 6),
    p = Math.min(parallel, 4),
    height = 50 + p * 40
  return (
    <div className="battery-schematic">
      <svg
        viewBox={`0 0 ${s * 130 + 35} ${height}`}
        role="img"
        aria-label={`ผังแนวคิด ${series}S${parallel}P กลุ่มอนุกรมและเซลล์ขนาน`}
      >
        {Array.from({ length: s }, (_, i) => (
          <g key={i} transform={`translate(${i * 130 + 15} 0)`}>
            <text x="50" y="16" textAnchor="middle">
              กลุ่ม S{i + 1}
            </text>
            <path
              d={`M5 35V${height - 25}M95 35V${height - 25}`}
              stroke="#83cbb2"
              strokeWidth="2"
            />
            {Array.from({ length: p }, (_, j) => (
              <g key={j}>
                <path d={`M5 ${45 + j * 40}H95`} stroke="#709d9c" />
                <rect
                  x="18"
                  y={33 + j * 40}
                  width="64"
                  height="24"
                  rx="6"
                  fill="#244959"
                  stroke="#8dbdd2"
                />
                <text x="50" y={49 + j * 40} textAnchor="middle">
                  − cell +
                </text>
              </g>
            ))}
            {i < s - 1 && (
              <path
                d={`M95 ${height / 2}H135`}
                stroke="#e6b47c"
                strokeWidth="3"
              />
            )}
          </g>
        ))}
      </svg>
      <p>
        ผังเป็นโครงสร้างไฟฟ้า: เซลล์ภายในกลุ่มต่อขนาน แล้วนำกลุ่มมาต่ออนุกรม
        {series > s || parallel > p
          ? ` · แสดงบางส่วน ${s}/${series} กลุ่ม และ ${p}/${parallel} เซลล์ต่อกลุ่ม`
          : ''}{' '}
        ไม่ใช่แผนติดตั้งสายสำหรับประกอบจริง
      </p>
    </div>
  )
}

export function CellOperationPanel({
  settings,
  state,
  running,
  speed,
  onSettings,
  onState,
  onRunning,
  onSpeed,
  onStep,
}: {
  settings: CellSettings
  state: CellState
  running: boolean
  speed: number
  onSettings(s: CellSettings): void
  onState(s: CellState): void
  onRunning(v: boolean): void
  onSpeed(v: number): void
  onStep(): void
}) {
  const r = cellReadout(settings, state)
  return (
    <section
      className="batteries-panel battery-study"
      aria-label="การทำงานภายในเซลล์"
    >
      <span className="batteries-kicker">Li⁺ INSIDE / e⁻ OUTSIDE</span>
      <h3>การชาร์จและคายประจุภายในเซลล์</h3>
      <div className="battery-operation-legend">
        <span>− ขั้วลบ Graphite</span>
        <span>Separator + electrolyte</span>
        <span>+ ขั้วบวก {CELL_PRESETS[settings.chemistry].cathode}</span>
      </div>
      <p>
        {settings.mode === 'discharge'
          ? 'คายประจุ: Li⁺ ออกจากขั้วลบ ผ่านอิเล็กโทรไลต์และ separator ไปขั้วบวก ส่วน e⁻ วิ่งผ่านวงจรภายนอกและโหลดไปขั้วบวก'
          : settings.mode === 'charge'
            ? 'ชาร์จ: แหล่งจ่ายภายนอกทำให้ Li⁺ เคลื่อนจากขั้วบวกกลับไปเก็บในขั้วลบ และ e⁻ เคลื่อนกลับผ่านวงจรภายนอก'
            : 'พัก: ไม่มีการถ่ายประจุสุทธิในแบบจำลอง อนุภาคที่แสดงอยู่ในขั้วเป็นตำแหน่งเชิงสัญลักษณ์'}
      </p>
      <div className="batteries-control-row">
        <label>
          เคมีเซลล์
          <select
            value={settings.chemistry}
            onChange={(e) => {
              onSettings({
                ...settings,
                chemistry: e.target.value as PackChemistry,
              })
              onState(initialCellState())
              onRunning(false)
            }}
          >
            <option value="lfp">LFP</option>
            <option value="nmc">NMC</option>
          </select>
        </label>
        <label>
          โหมดการทำงาน
          <select
            value={settings.mode}
            onChange={(e) => {
              onRunning(false)
              onSettings({
                ...settings,
                mode: e.target.value as CellSettings['mode'],
              })
            }}
          >
            <option value="discharge">คายประจุ · ส่งพลังงานให้โหลด</option>
            <option value="charge">ชาร์จ · รับพลังงานจากแหล่งจ่าย</option>
            <option value="rest">พัก</option>
          </select>
        </label>
      </div>
      <div className="battery-pack-inputs">
        <label>
          ความจุเซลล์ในการทดลอง (Ah)
          <input
            type="number"
            min="0.1"
            max="400"
            step="0.1"
            value={settings.capacityAh}
            onChange={(e) => {
              const n = e.target.valueAsNumber
              if (Number.isFinite(n) && n >= 0.1 && n <= 400) {
                onSettings({ ...settings, capacityAh: n })
                onState(initialCellState())
                onRunning(false)
              }
            }}
          />
        </label>
        <label>
          C-rate ในการทดลอง
          <input
            type="number"
            min="0"
            max="5"
            step="0.1"
            value={settings.cRate}
            onChange={(e) => {
              const n = e.target.valueAsNumber
              if (Number.isFinite(n) && n >= 0 && n <= 5)
                onSettings({ ...settings, cRate: n })
            }}
          />
        </label>
      </div>
      <label className="battery-study-field">
        SOC เริ่มต้น / ตั้งใหม่: {(state.soc * 100).toFixed(1)}%
        <input
          aria-label="SOC เซลล์"
          type="range"
          min="0"
          max="100"
          step="1"
          value={state.soc * 100}
          onChange={(e) => {
            onState(initialCellState(Number(e.target.value) / 100))
            onRunning(false)
          }}
        />
      </label>
      <div className="batteries-control-row">
        <button
          disabled={r.finished}
          aria-pressed={running && !r.finished}
          onClick={() => onRunning(!running)}
        >
          {running && !r.finished ? 'หยุดอนิเมชันเซลล์' : 'เล่นอนิเมชันเซลล์'}
        </button>
        <button disabled={running || r.finished} onClick={onStep}>
          เดินเวลาเซลล์ 10 นาที
        </button>
        <button
          onClick={() => {
            onState(initialCellState())
            onRunning(false)
          }}
        >
          เริ่มเซลล์ใหม่
        </button>
        <label>
          ความเร็วเวลาเซลล์
          <select
            value={speed}
            onChange={(e) => onSpeed(Number(e.target.value))}
          >
            <option value={60}>60×</option>
            <option value={300}>300×</option>
            <option value={600}>600×</option>
          </select>
        </label>
      </div>
      <div className="battery-pack-results">
        {[
          ['SOC', (state.soc * 100).toFixed(1), '%'],
          ['กระแสจาก Ah × C', r.currentA.toFixed(2), 'A'],
          ['OCV สมมติที่ SOC นี้', r.voltage.toFixed(3), 'V'],
          ['กำลังแบบอุดมคติ I × OCV', r.powerW.toFixed(2), 'W'],
          ['ประจุที่ถ่ายสะสม', state.transferredAh.toFixed(3), 'Ah'],
          ['พลังงานที่ถ่ายสะสม', state.energyWh.toFixed(3), 'Wh'],
        ].map(([label, value, unit]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>
              {value} <small>{unit}</small>
            </strong>
          </div>
        ))}
      </div>
      <p className="battery-formulas">
        <code>I = C-rate × capacity(Ah)</code>
        <code>ΔSOC = ± I × Δt(s) / (3600 × capacity(Ah))</code>
      </p>
      <p className="battery-study-note">
        สีทอง = Li⁺ ภายใน · สีฟ้า = e⁻ ผ่านวงจรภายนอก อิเล็กตรอนไม่วิ่งทะลุ separator
        ทิศกระแสตามแบบแผนตรงข้ามกับ e⁻ จำนวนและความเร็วอนุภาคเป็นภาพอธิบาย
        ไม่ใช่การติดตามอะตอมจริง กราฟ OCV เป็นสมมติฐานการสอน ไม่รวมความร้อน ความต้านทาน
        overpotential และขั้นตอน CC/CV จริง
      </p>
      <a
        href="https://www.anl.gov/science-101/batteries"
        target="_blank"
        rel="noreferrer"
      >
        หลักการเคลื่อนที่ของไอออน · Argonne National Laboratory ↗
      </a>
    </section>
  )
}
