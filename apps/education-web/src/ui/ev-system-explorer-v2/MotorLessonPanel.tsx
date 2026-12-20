import { useId, useState, useSyncExternalStore } from 'react'
import {
  MOTOR_DEFAULTS,
  MOTOR_DISPLAY_TIME_SCALE,
  MOTOR_LIMITS,
  MOTOR_POLE_PAIRS,
  motorLessonValues,
  motorThrottle,
  phaseWave,
  validMotorParameters,
} from '../../simulator/motor/motorLesson'
import type {
  MotorInstallation,
  MotorParameters,
  MotorParameterSets,
} from '../../simulator/motor/motorLesson'
import type { TelemetryStore } from './telemetryStore'
import type { DriveMode } from './motion'
import './motor-lesson.css'

const PHASES = ['U', 'V', 'W'],
  COLORS = ['#efb86d', '#7cd7b5', '#aaa4f0']
type MotorNumericField = keyof typeof MOTOR_LIMITS
const FIELDS: {
  key: MotorNumericField
  label: string
  unit: string
  step: number
}[] = [
  { key: 'dcVoltage', label: 'แรงดัน DC จำลอง', unit: 'V', step: 1 },
  { key: 'throttleVoltage', label: 'แรงดันคันเร่ง', unit: 'V', step: 0.01 },
  { key: 'throttleMin', label: 'คันเร่งต่ำสุด', unit: 'V', step: 0.01 },
  { key: 'throttleMax', label: 'คันเร่งสูงสุด', unit: 'V', step: 0.01 },
  { key: 'frequencyHz', label: 'ความถี่ไฟฟ้าสูงสุด', unit: 'Hz', step: 1 },
  { key: 'phasePeakA', label: 'กระแสเฟสอ้างอิงสูงสุด', unit: 'A peak', step: 1 },
  { key: 'reduction', label: 'อัตราทดขับกลาง', unit: ': 1', step: 0.1 },
  { key: 'wheelDiameterM', label: 'เส้นผ่านศูนย์กลางล้อ', unit: 'm', step: 0.01 },
]

function describeMotorInputError(
  key: MotorNumericField,
  value: number,
  range: string,
  parameters: MotorParameters,
) {
  const [min, max] = MOTOR_LIMITS[key]
  if (!Number.isFinite(value) || value < min || value > max) return `กรอกค่าในช่วง ${range}`
  if (key === 'throttleMin') return `ต้องน้อยกว่าคันเร่งสูงสุด (${parameters.throttleMax} V)`
  if (key === 'throttleMax') return `ต้องมากกว่าคันเร่งต่ำสุด (${parameters.throttleMin} V)`
  return `ตรวจสอบค่าให้อยู่ในช่วง ${range}`
}

export function MotorParametersPanel({
  parameters: p,
  onChange,
  installation,
}: {
  parameters: MotorParameters
  onChange(value: MotorParameters): void
  installation: MotorInstallation
}) {
  const fieldId = useId()
  const [draft, setDraft] = useState<{ key: MotorNumericField; text: string; error: string } | null>(null)
  return (
    <section className="ev2-card motor-parameters" aria-label="พารามิเตอร์มอเตอร์">
      <div className="ev2-section-label">
        <span>MOTOR PARAMETERS</span>
        <small>{installation === 'hub' ? 'HUB MOTOR' : 'MID-DRIVE'}</small>
      </div>
      <h3>ตั้งค่าการทดลอง</h3>
      <div className="motor-inputs">
        {FIELDS.filter(
          (field) => installation === 'mid' || field.key !== 'reduction',
        ).map(({ key, label, unit, step }) => {
          const [min, max] = MOTOR_LIMITS[key]
          const range = key === 'reduction' ? `${min}:1–${max}:1` : `${min}–${max} ${unit}`
          const activeDraft = draft?.key === key ? draft : null
          const error = activeDraft?.error
          const rangeId = `${fieldId}-${key}-range`
          const errorId = `${fieldId}-${key}-error`

          return (
            <label key={key}>
              <span>
                {label}
                <small>{unit}</small>
              </span>
              <input
                type="number"
                aria-label={label}
                aria-describedby={error ? `${rangeId} ${errorId}` : rangeId}
                aria-invalid={Boolean(error)}
                min={min}
                max={max}
                step={step}
                value={activeDraft?.text ?? p[key]}
                onChange={(event) => {
                  const { value: text, valueAsNumber: value } = event.currentTarget
                  const next = { ...p, [key]: value }
                  const message = validMotorParameters(next)
                    ? ''
                    : describeMotorInputError(key, value, range, p)
                  setDraft({ key, text, error: message })
                  if (!message) onChange(next)
                }}
                onBlur={() => setDraft(null)}
              />
              <small id={rangeId} className="motor-input-range">ช่วงที่กรอกได้ {range}</small>
              {error && <small id={errorId} className="motor-input-error" role="alert">{error}</small>}
            </label>
          )
        })}
      </div>
      <label className="motor-waveform">
        รูปคลื่นกระแสอ้างอิง
        <select
          value={p.waveform}
          onChange={(e) =>
            onChange({
              ...p,
              waveform: e.target.value as MotorParameters['waveform'],
            })
          }
        >
          <option value="sine">Sine · เหลื่อม 120°</option>
          <option value="six-step">Six-step · นำกระแส 120°</option>
        </select>
      </label>
      <p className="ev2-help">
        คันเร่ง {motorThrottle(p)}% · {MOTOR_POLE_PAIRS} คู่ขั้ว (8 ขั้วแม่เหล็ก)
        ค่าของชุดนี้เก็บแยกจากอีกมอเตอร์
      </p>
      <button
        className="motor-reset"
        onClick={() => {
          setDraft(null)
          onChange({ ...MOTOR_DEFAULTS })
        }}
      >
        คืนค่าพารามิเตอร์
      </button>
    </section>
  )
}
export function MotorSpeedNote({ store, parameters, mode, installation }: {
  store: TelemetryStore
  parameters: MotorParameters
  mode: DriveMode
  installation: MotorInstallation
}) {
  const motion = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const { actualHz, midWheelRpm } = motorLessonValues(parameters, motion, mode)
  return (
    <>
      <p className="ev2-equation">
        n = 60 fₑ / p<br />
        {motion.rpm.toFixed(1)} rpm ≈ 60 × {actualHz.toFixed(2)} / {MOTOR_POLE_PAIRS}
      </p>
      <p>fₑ คือความถี่ไฟฟ้า (Hz) และ p คือจำนวนคู่ขั้วแม่เหล็ก มอเตอร์ตัวอย่างมี {MOTOR_POLE_PAIRS} คู่ขั้ว</p>
      {installation === 'mid' && <p>รอบล้อ = รอบมอเตอร์ ÷ อัตราทด<br />{midWheelRpm.toFixed(1)} rpm ที่อัตราทด {parameters.reduction} ต่อ 1</p>}
    </>
  )
}

export function MotorPhasePanel({
  store,
  parameters: p,
  mode,
  playback,
  installation,
}: {
  store: TelemetryStore
  parameters: MotorParameters
  mode: DriveMode
  playback: number
  installation: MotorInstallation
}) {
  const motion = useSyncExternalStore(store.subscribe, store.getSnapshot),
    values = motorLessonValues(p, motion, mode)
  const wrapped =
      ((values.electricalAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
    x = 34 + (wrapped / (2 * Math.PI)) * 652
  const scale = 65 / Math.max(1, p.phasePeakA)
  const flow =
    mode === 'charge'
      ? ['แบตเตอรี่', 'มอเตอร์หยุด / ไม่มีการขับเฟส']
      : mode === 'regen'
        ? ['ล้อ', 'มอเตอร์', 'U / V / W', 'อินเวอร์เตอร์', 'แบตเตอรี่']
        : ['แบตเตอรี่', 'อินเวอร์เตอร์', 'U / V / W', 'มอเตอร์', 'ล้อ']
  return (
    <section
      className="ev2-card motor-phase-panel"
      aria-label="กราฟกระแสมอเตอร์ U V W"
    >
      <div className="ev2-section-label">
        <span>PHASE CURRENT / U · V · W</span>
        <small>
          {p.waveform === 'sine' ? 'SINE REFERENCE' : 'SIX-STEP REFERENCE'} · A
        </small>
      </div>
      <h3>
        {installation === 'hub' ? 'Hub Motor' : 'Mid-drive'} · กระแสและการส่งกำลัง
      </h3>
      <div className="motor-pair-description">
        {installation === 'hub' ? (
          <article>
            <span>01 / HUB MOTOR</span>
            <h4>มอเตอร์ที่ล้อ</h4>
            <p>ตัวอย่างโรเตอร์อยู่นอก หมุนกับล้อ ขดลวดและเพลาอยู่กับที่ ขับตรง 1:1</p>
          </article>
        ) : (
          <article>
            <span>02 / MID-DRIVE</span>
            <h4>มอเตอร์ขับกลาง</h4>
            <p>
              ตัวอย่างโรเตอร์อยู่ใน ส่งกำลังผ่านเพลาและชุดทดไปล้อ อัตราทด{' '}
              {p.reduction.toFixed(1)}:1
            </p>
          </article>
        )}
      </div>
      <svg
        className="motor-current-graph"
        viewBox="0 0 720 190"
        role="img"
        aria-label="กราฟกระแสอ้างอิง U V W เทียบมุมไฟฟ้า 0 ถึง 360 องศา"
      >
        {[0, 90, 180, 270, 360].map((deg) => (
          <g key={deg}>
            <path
              d={`M${34 + (deg / 360) * 652} 20V165`}
              stroke="#2d414b"
              strokeDasharray="3 5"
            />
            <text x={34 + (deg / 360) * 652} y="184" textAnchor="middle">
              {deg}°
            </text>
          </g>
        ))}
        <path d="M34 95H686" stroke="#526674" />
        <text x="4" y="30">
          +{p.phasePeakA}
        </text>
        <text x="8" y="99">
          0 A
        </text>
        <text x="4" y="165">
          −{p.phasePeakA}
        </text>
        {PHASES.map((phase, index) => (
          <polyline
            key={phase}
            fill="none"
            stroke={COLORS[index]}
            strokeWidth="2.3"
            points={Array.from(
              { length: 361 },
              (_, i) =>
                `${34 + (i / 360) * 652},${95 - phaseWave((i / 360) * 2 * Math.PI - (index * 2 * Math.PI) / 3, p.waveform) * values.peakA * scale}`,
            ).join(' ')}
          />
        ))}
        <path d={`M${x} 20V165`} stroke="#dcefeb" opacity=".55" />
        {values.currents.map((a, i) => (
          <circle key={i} cx={x} cy={95 - a * scale} r="4" fill={COLORS[i]} />
        ))}
      </svg>
      <div className="motor-current-values">
        {values.currents.map((a, i) => (
          <div key={i} style={{ borderColor: COLORS[i] }}>
            <span>{PHASES[i]}</span>
            <strong>
              {a.toFixed(2)} <small>A</small>
            </strong>
            <em>
              {Math.abs(a) < 0.01
                ? 'ช่วงกระแสเป็นศูนย์'
                : a > 0
                  ? 'อินเวอร์เตอร์ → มอเตอร์'
                  : 'มอเตอร์ → อินเวอร์เตอร์'}
            </em>
          </div>
        ))}
      </div>
      <ol className="motor-energy-path">
        {flow.map((name, i) => (
          <li key={i}>
            {name}
            {i < flow.length - 1 && <b aria-hidden="true">→</b>}
          </li>
        ))}
      </ol>
      <div className="motor-kinematics">
        <div>
          <span>DC bus จำลอง</span>
          <strong>{p.dcVoltage} V</strong>
        </div>
        <div>
          <span>ความถี่ไฟฟ้า / คำสั่ง</span>
          <strong>
            {values.actualHz.toFixed(1)} / {values.commandHz.toFixed(1)} Hz
          </strong>
        </div>
        <div>
          <span>รอบล้อของชุดนี้</span>
          <strong>
            {(installation === 'hub'
              ? values.hubWheelRpm
              : values.midWheelRpm
            ).toFixed(0)}{' '}
            RPM
          </strong>
        </div>
        <div>
          <span>ความเร็วล้อเชิงทฤษฎี</span>
          <strong>
            {(installation === 'hub'
              ? values.hubSpeedKmh
              : values.midSpeedKmh
            ).toFixed(1)}{' '}
            km/h
          </strong>
        </div>
      </div>
      <p className="motor-formula">
        n = 60fₑ / p · nล้อกลาง = n / อัตราทด · v = πD × nล้อ × 60 / 1000
      </p>
      <p className="ev2-help">
        จุดแสงบนสายใช้สีเดียวกับกราฟ แสดงทิศกระแสตามแบบแผน (ไม่ใช่ทิศอิเล็กตรอน) กระแส AC
        สลับทิศรายเฟส ต่างจากลูกศรเส้นทางพลังงานรวม ภาพเคลื่อนไหวช้าลง ×
        {(playback * MOTOR_DISPLAY_TIME_SCALE).toFixed(3)} เพื่อสังเกต
      </p>
      <p className="motor-assumptions">
        แบบจำลองการสอน: คันเร่งสเกลความถี่และขนาดกระแสอ้างอิง แต่ละชุดมีแบตเตอรี่
        Controller และค่าพารามิเตอร์ของตนเอง ไม่ได้คำนวณแรงบิด โหลด ประสิทธิภาพ หรือ
        ripple ของ PWM จากแรงดัน DC ค่าแรงดันนี้ไม่เปลี่ยนรูปคลื่นโดยลำพัง
        โหมดคืนพลังงานแสดงเส้นทางกลับและลดรอบ ไม่ใช่ตัวแก้สมการ FOC
      </p>
      <details>
        <summary>เอกสารประกอบและขอบเขต</summary>
        <p>
          API EV หน้า 13–18: BLDC/Hall, 19–23: Hub/Mid-drive, 24–28: Controller
          และรูปคลื่น, 67–70: ความเร็ว/หน่วย สูตรคันเร่งอ้างอิง Timer1_Tick ในชุด Reverse
          Engineering โดยแก้การตรวจช่วงเป็นตัวเลขและคง ties-to-even ส่วนรูปกระแสเป็น
          reference ที่สร้างเพื่อการสอน ไม่ใช่ waveform ที่วัดจากอุปกรณ์หรือกู้จาก firmware
        </p>
        <a
          href="/assets/references/ev/API%20EV%20Rev.02_2025.pdf#page=19"
          target="_blank"
          rel="noreferrer"
        >
          เปิดเอกสารความรู้ EV ↗
        </a>
      </details>
    </section>
  )
}

export function MotorSelectionPanel({
  parameters,
  onSelect,
  playing,
  onToggle,
}: {
  playing: boolean
  onToggle(): void
  parameters: MotorParameterSets
  onSelect(id: MotorInstallation): void
}) {
  return (
    <section className="ev2-card motor-selection" aria-label="เลือกชุดมอเตอร์">
      <div className="ev2-section-label">
        <span>TWO INDEPENDENT DRIVE SYSTEMS</span>
        <button className="motor-reset" onClick={onToggle}>
          {playing ? 'หยุดสองชุด' : 'เล่นสองชุด'}
        </button>
      </div>
      <h3>เลือกมอเตอร์ที่ต้องการศึกษา</h3>
      <p className="ev2-help">
        แต่ละชุดมีแบตเตอรี่และ Controller แยกกัน คลิกบนโมเดลหรือปุ่มด้านล่างเพื่อซูมเข้า ปรับค่า
        และดูกราฟกระแสเฉพาะชุดนั้น
      </p>
      <div className="motor-pair-description">
        {(['hub', 'mid'] as const).map((id) => (
          <article key={id}>
            <span>{id === 'hub' ? '01 / HUB MOTOR' : '02 / MID-DRIVE'}</span>
            <h4>{id === 'hub' ? 'มอเตอร์ที่ล้อ' : 'มอเตอร์ขับกลาง'}</h4>
            <p>
              แบตเตอรี่ {parameters[id].dcVoltage} V → Controller → U / V / W →
              มอเตอร์
            </p>
            <p>
              คันเร่ง {motorThrottle(parameters[id])}% ·{' '}
              {parameters[id].waveform === 'sine' ? 'Sine' : 'Six-step'}
            </p>
            <button onClick={() => onSelect(id)}>
              เปิดรายละเอียด {id === 'hub' ? 'Hub Motor' : 'Mid-drive'} ↗
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
