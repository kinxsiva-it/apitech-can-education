import { useMemo, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import {
  ckpHigh,
  coilCurrent,
  ENGINE,
  STROKES,
  valveLift,
  wrap,
} from '../../simulator/engine/fourStroke'
import type {
  EngineReadouts as Readouts,
  EngineSample,
} from '../../simulator/engine/fourStroke'
import { SENSORS } from './sensors'
import type { SensorId } from './sensors'
const useSample = (store: Readouts) =>
  useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)

export function StageReadout({ store }: { store: Readouts }) {
  const s = useSample(store),
    angle = (s.crankAngle * Math.PI) / 180
  return (
    <>
      <div className="mechanic-phase" style={{ color: s.stroke.color }}>
        <small>{s.stroke.english}</small>
        <strong>{s.stroke.name}</strong>
        <span>{s.cycle.toFixed(1)}° / 720°</span>
      </div>
      <div className="mechanic-degree">
        <svg
          viewBox="0 0 120 120"
          aria-label={`มุมเพลาข้อเหวี่ยง ${s.crankAngle.toFixed(1)} องศา`}
        >
          <circle cx="60" cy="60" r="51" fill="#101c27e6" stroke="#486071" />
          <circle cx="60" cy="60" r="39" fill="none" stroke="#2d4658" />
          {degreeTicks}
          <line
            x1="60"
            y1="60"
            x2={60 + Math.sin(angle) * 38}
            y2={60 - Math.cos(angle) * 38}
            stroke={s.stroke.color}
            strokeWidth="2"
          />
          <circle cx="60" cy="60" r="4" fill="#e0be84" />
          <text x="60" y="30" textAnchor="middle" fill="#92aebf" fontSize="8">
            TDC
          </text>
          <text x="60" y="84" textAnchor="middle" fill="#d6e5ed" fontSize="10">
            {s.crankAngle.toFixed(0)}°
          </text>
        </svg>
        <span>รอบที่ {s.cycle < 360 ? '1 · ดูด / อัด' : '2 · กำลัง / คาย'}</span>
      </div>
      <div className="mechanic-live-actuators">
        <span className={s.injectorCommand ? 'is-on' : ''}>
          <i />
          INJ{' '}
          {s.injectorFlow ? 'FLOW' : s.injectorCommand ? 'DEAD TIME' : 'OFF'}
        </span>
        <span className={s.coilCharging ? 'is-on' : ''}>
          <i />
          COIL {s.coilCharging ? `${s.coilCurrentA.toFixed(1)} A` : 'OFF'}
        </span>
        <span className={s.combustion > 0 ? 'is-fire' : ''}>
          ⚡ {s.op.sparkDeg.toFixed(0)}° CA
        </span>
      </div>
    </>
  )
}
const degreeTicks = Array.from({ length: 36 }, (_, i) => {
  const a = (i * Math.PI) / 18,
    r = i % 3 === 0 ? 42 : 47
  return (
    <line
      key={i}
      x1={60 + Math.sin(a) * r}
      y1={60 - Math.cos(a) * r}
      x2={60 + Math.sin(a) * 50}
      y2={60 - Math.cos(a) * 50}
      stroke={i % 9 === 0 ? '#d9af6e' : '#587386'}
    />
  )
})
export function KinematicReadout({ store }: { store: Readouts }) {
  const s = useSample(store)
  return (
    <div className="mechanic-kinematics">
      <div>
        <small>ลูกสูบจาก TDC</small>
        <strong>
          {s.piston.travelMm.toFixed(2)} <em>mm</em>
        </strong>
      </div>
      <div>
        <small>แคม · ½ ข้อเหวี่ยง</small>
        <strong>
          {s.camAngle.toFixed(1)}
          <em>°</em>
        </strong>
      </div>
      <div>
        <small>วาล์ว IN / EX</small>
        <strong>
          {s.intakeLift.toFixed(1)} / {s.exhaustLift.toFixed(1)} <em>mm</em>
        </strong>
      </div>
      <div>
        <small>ปริมาตรกระบอกสูบ</small>
        <strong>
          {s.piston.volumeCc.toFixed(1)} <em>cc</em>
        </strong>
      </div>
    </div>
  )
}
const plotX = (angle: number) => 110 + (angle / 720) * 810
function bands(start: number, duration: number) {
  const from = wrap(start),
    first = Math.min(duration, 720 - from)
  return [[from, first], ...(duration > first ? [[0, duration - first]] : [])]
}
function TimingCursor({ store }: { store: Readouts }) {
  const x = plotX(useSample(store).cycle)
  return (
    <>
      <line x1={x} y1="1" x2={x} y2="234" stroke="#f1f5ef" strokeWidth="1.5" />
      <circle cx={x} cy="4" r="3" fill="#f1f5ef" />
    </>
  )
}

export function TimingDiagram({
  store,
  reference: s,
  onSeek,
}: {
  store: Readouts
  reference: EngineSample
  onSeek(angle: number): void
}) {
  const strokeId = useSyncExternalStore(store.subscribe, () => store.getSnapshot().stroke.id)
  const op = s.op
  const profiles = useMemo(
    () =>
      [
        {
          name: 'INTAKE',
          y: 65,
          color: '#6ad9ee',
          open: ENGINE.ivo,
          close: ENGINE.ivc,
          max: ENGINE.intakeLiftMm,
        },
        {
          name: 'EXHAUST',
          y: 99,
          color: '#bba2fb',
          open: ENGINE.evo,
          close: ENGINE.evc,
          max: ENGINE.exhaustLiftMm,
        },
      ].map((row) => ({
        ...row,
        path: Array.from(
          { length: 361 },
          (_, i) =>
            `${i ? 'L' : 'M'}${plotX(i * 2)},${row.y - (valveLift(i * 2, row.open, row.close, row.max) / row.max) * 19}`,
        ).join(' '),
      })),
    [],
  )
  const digital = (kind: 'ckp' | 'cmp', y: number) =>
    Array.from({ length: 721 }, (_, i) => {
      const high = kind === 'ckp' ? ckpHigh(i) : i >= 690 && i < 710
      return `${i ? 'L' : 'M'}${plotX(i)},${y - (high ? 11 : 0)}`
    }).join(' ')
  const traces = useMemo(
    () => ({ ckp: digital('ckp', 199), cmp: digital('cmp', 225) }),
    [],
  )
  return (
    <section className="mechanic-card mechanic-timing">
      <div className="mechanic-card-heading">
        <div>
          <small>ONE CYCLE / TWO REVOLUTIONS</small>
          <h3>ทุกสัญญาณ บนแกน 720° เดียวกัน</h3>
        </div>
        <span>คลิกกราฟเพื่อหยุด ณ องศานั้น</span>
      </div>
      <div className="mechanic-timing-plot">
        <svg
          viewBox="0 0 940 256"
          role="button"
          tabIndex={0}
          aria-label="แผนภาพจังหวะเครื่องยนต์ 720 องศา ใช้ลูกศรซ้ายขวาเลื่อนทีละ 10 องศา"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            onSeek(
              Math.max(
                0,
                Math.min(
                  719.9,
                  ((((e.clientX - rect.left) / rect.width) * 940 - 110) / 810) *
                    720,
                ),
              ),
            )
          }}
          onKeyDown={(e) => {
            if (
              ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'].includes(
                e.key,
              )
            ) {
              e.preventDefault()
              onSeek(
                e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? 719
                    : e.key === 'ArrowLeft'
                      ? store.getSnapshot().cycle - 10
                      : e.key === 'ArrowRight'
                        ? store.getSnapshot().cycle + 10
                        : store.getSnapshot().cycle,
              )
            }
          }}
        >
          {STROKES.map((stroke, i) => (
            <g key={stroke.id}>
              <rect
                x={plotX(i * 180)}
                y="5"
                width="202.5"
                height="27"
                fill={stroke.color}
                opacity={strokeId === stroke.id ? 0.25 : 0.07}
              />
              <text
                x={plotX(i * 180 + 90)}
                y="23"
                fill={stroke.color}
                textAnchor="middle"
                fontSize="11"
              >
                {stroke.name} · {stroke.english}
              </text>
            </g>
          ))}
          {[0, 90, 180, 270, 360, 450, 540, 630, 720].map((a) => (
            <g key={a}>
              <line
                x1={plotX(a)}
                y1="36"
                x2={plotX(a)}
                y2="234"
                stroke={a % 180 === 0 ? '#3a5365' : '#253b4c'}
                strokeDasharray={a % 180 ? '3 5' : undefined}
              />
              <text
                x={plotX(a)}
                y="249"
                textAnchor="middle"
                fill="#94a9ba"
                fontSize="10"
              >
                {a}°
              </text>
            </g>
          ))}
          {profiles.map((row) => (
            <g key={row.name}>
              <text x="5" y={row.y - 4} fill={row.color} fontSize="11">
                {row.name}
              </text>
              <path
                d={row.path}
                fill="none"
                stroke={row.color}
                strokeWidth="2"
              />
            </g>
          ))}
          <text x="5" y="130" fill="#edbe78" fontSize="11">
            INJECTOR
          </text>
          <text x="5" y="162" fill="#ff9b70" fontSize="11">
            COIL DWELL
          </text>
          <text x="5" y="198" fill="#b7c8d8" fontSize="11">
            CKP 36−2
          </text>
          <text x="5" y="224" fill="#d0aff2" fontSize="11">
            CMP PHASE
          </text>
          {bands(op.injectionStart, op.injectionDeg).map(([a, d], i) => (
            <rect
              key={`inj-${i}`}
              x={plotX(a!)}
              y="115"
              width={(d! / 720) * 810}
              height="16"
              rx="2"
              fill="#edbe78"
              opacity="0.3"
            />
          ))}
          {bands(op.flowStart, op.flowDeg).map(([a, d], i) => (
            <rect
              key={`flow-${i}`}
              x={plotX(a!)}
              y="125"
              width={(d! / 720) * 810}
              height="6"
              fill="#edbe78"
            />
          ))}
          {bands(op.dwellStart, op.dwellDeg).map(([a, d], i) => (
            <rect
              key={`dwell-${i}`}
              x={plotX(a!)}
              y="148"
              width={(d! / 720) * 810}
              height="16"
              rx="2"
              fill="#aa80e4"
              opacity="0.7"
            />
          ))}
          <path
            d={Array.from(
              { length: 49 },
              (_, i) =>
                `${i ? 'L' : 'M'}${plotX(wrap(op.dwellStart + (op.dwellDeg * i) / 48))},${164 - (coilCurrent((s.settings.dwellMs * i) / 48) / op.coilPeakA) * 15}`,
            ).join(' ')}
            fill="none"
            stroke="#ebd4ff"
            strokeWidth="1.5"
          />
          <line
            x1={plotX(op.sparkDeg)}
            y1="142"
            x2={plotX(op.sparkDeg)}
            y2="170"
            stroke="#ff9b70"
            strokeWidth="3"
          />
          <text x={plotX(op.sparkDeg) + 5} y="145" fill="#ff9b70" fontSize="9">
            SPARK
          </text>
          <path d={traces.ckp} fill="none" stroke="#829cac" strokeWidth="1" />
          <path d={traces.cmp} fill="none" stroke="#b79bd9" strokeWidth="1.5" />
          <TimingCursor store={store} />
        </svg>
      </div>
      <div className="mechanic-event-grid">
        <span>
          IVO <b>8° BTDC</b>
        </span>
        <span>
          IVC <b>38° ABDC</b>
        </span>
        <span>
          EVO <b>42° BBDC</b>
        </span>
        <span>
          EVC <b>6° ATDC</b>
        </span>
        <span>
          OVERLAP <b>14°</b>
        </span>
      </div>
      <p className="mechanic-note">
        0° = TDC เริ่มดูด · 360° = TDC สิ้นอัด · 720° = กลับเริ่มดูด ·
        แถบหัวฉีดสีจางคือคำสั่งไฟฟ้า สีทึบคือช่วงไหลหลัง dead time
      </p>
    </section>
  )
}
export function SensorPanel({
  store,
  selected,
  onSelect,
}: {
  store: Readouts
  selected: SensorId
  onSelect(id: SensorId): void
}) {
  const sample = useSample(store),
    sensor = SENSORS.find((s) => s.id === selected)!
  return (
    <section className="mechanic-card mechanic-sensors">
      <div className="mechanic-card-heading">
        <div>
          <small>SENSOR ATLAS / CLICK TO LOCATE</small>
          <h3>อ่านสัญญาณ แล้วเข้าใจการตัดสินใจของ ECU</h3>
        </div>
        <span>6 เซนเซอร์หลัก + CMP อ้างอิงเฟส</span>
      </div>
      <div className="mechanic-sensor-list">
        {SENSORS.map((item) => (
          <button
            key={item.id}
            aria-pressed={selected === item.id}
            onClick={() => onSelect(item.id)}
            style={{ '--sensor': item.color } as CSSProperties}
          >
            <small>
              <i />
              {item.code}
            </small>
            <strong>{item.read(sample)}</strong>
            <span>{item.name} ↗</span>
          </button>
        ))}
      </div>
      <div
        className="mechanic-sensor-detail"
        style={{ '--sensor': sensor.color } as CSSProperties}
      >
        <div>
          <small>SELECTED SENSOR</small>
          <h4>
            {sensor.code} <span>{sensor.name}</span>
          </h4>
          <strong>{sensor.read(sample)}</strong>
        </div>
        <dl>
          <div>
            <dt>ตำแหน่งจริงในโมเดล</dt>
            <dd>{sensor.location}</dd>
          </div>
          <div>
            <dt>สัญญาณที่อ่าน</dt>
            <dd>{sensor.signal}</dd>
          </div>
          <div>
            <dt>ECU นำไปใช้อย่างไร</dt>
            <dd>{sensor.purpose}</dd>
          </div>
        </dl>
        <p>{sensor.note}</p>
      </div>
    </section>
  )
}
export function EventReadout({ sample: s }: { sample: EngineSample }) {
  const op = s.op
  return (
    <div className="mechanic-event-readout">
      <div>
        <small>SPARK / สิ้นสุดการชาร์จคอยล์</small>
        <strong>
          {s.settings.advanceDeg}° <em>BTDC</em>
        </strong>
        <span>{op.sparkDeg.toFixed(1)}° CA · ก่อน TDC รอบอัด 360°</span>
      </div>
      <dl>
        <div>
          <dt>DWELL START</dt>
          <dd>{op.dwellStart.toFixed(1)}° CA</dd>
        </div>
        <div>
          <dt>DWELL DURATION</dt>
          <dd>
            {s.settings.dwellMs.toFixed(1)} ms = {op.dwellDeg.toFixed(1)}°
          </dd>
        </div>
        <div>
          <dt>COIL PRIMARY PEAK</dt>
          <dd>{op.coilPeakA.toFixed(2)} A · R–L ตัวอย่าง</dd>
        </div>
        <div>
          <dt>พลังงานสะสมคอยล์</dt>
          <dd>{op.coilEnergyMj.toFixed(1)} mJ</dd>
        </div>
        <div>
          <dt>INJ SOI → EOI</dt>
          <dd>
            {op.injectionStart.toFixed(1)}° → {op.injectionEnd.toFixed(0)}°
          </dd>
        </div>
        <div>
          <dt>INJECTOR PULSE</dt>
          <dd>
            {op.pulseMs.toFixed(2)} ms · {op.duty.toFixed(1)}%
          </dd>
        </div>
        <div>
          <dt>DEAD TIME</dt>
          <dd>{ENGINE.deadTimeMs} ms</dd>
        </div>
        <div>
          <dt>มวลอากาศ / น้ำมัน</dt>
          <dd>
            {op.airMg.toFixed(1)} / {op.fuelMg.toFixed(2)} mg
          </dd>
        </div>
      </dl>
      <p className="mechanic-note">
        ตัดกระแสปฐมภูมิเมื่อสิ้น dwell → สนามแม่เหล็กยุบ → แรงดันสูงที่หัวเทียน · 1 ms ={' '}
        {op.degreesPerMs.toFixed(2)}° ที่ {s.settings.rpm} RPM
      </p>
      <p className="mechanic-note">
        คอยล์ตัวอย่าง {ENGINE.coilVoltage} V · {ENGINE.coilResistanceOhm} Ω ·{' '}
        {ENGINE.coilInductanceH * 1000} mH ไม่รวม saturation / current limit
        พลังงานสะสมไม่ใช่พลังงานที่ส่งถึงประกายไฟทั้งหมด
      </p>
      {op.limited && (
        <p role="status" className="mechanic-limit">
          หัวฉีดชนขีดจำกัด 85% duty ในตัวอย่างนี้ จ่ายน้ำมันไม่ถึงค่าที่ร้องขอ
        </p>
      )}
    </div>
  )
}
