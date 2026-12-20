import { memo, useState } from 'react'
import { ocv } from '../../../../simulator/battery/balancing'
import { ratings, flux } from '../../../../simulator/battery/labSimulation'
import { valid, sample } from '../../../../simulator/battery/labTopology'
import type { Settings } from '../../../../simulator/battery/labTopology'
import type { Lab } from './useLab'

type Key = Exclude<keyof Settings, 'chemistry'>
const fields: Record<Key, string> = {
  s: 'อนุกรม S',
  p: 'ขนาน P',
  volts: 'V นอมินัล / เซลล์',
  ah: 'Ah / เซลล์',
  mohm: 'mΩ / เซลล์',
  amps: 'กระแสแพ็ก (A)',
  soc: 'SOC เริ่มต้น (%)',
  target: 'เป้าหมาย (Wh)',
}
export function Inputs({ l, keys }: { l: Lab; keys: Key[] }) {
  return (
    <div className="bl-fields">
      {keys.map((k) => (
        <Field key={k + ':' + l.c[k]} l={l} field={k} />
      ))}
    </div>
  )
}
function Field({ l, field: k }: { l: Lab; field: Key }) {
  const factor = k === 'soc' ? 100 : 1
  const [draft, setDraft] = useState(String(+(l.c[k] * factor).toFixed(6)))
  const n = Number(draft) / factor
  const next = { ...l.c, [k]: n }
  const ok = !!draft.trim() && valid(next)
  return (
    <label>
      {fields[k]}
      <input
        type="number"
        step={k === 's' || k === 'p' ? 1 : 'any'}
        value={draft}
        aria-invalid={!ok}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (ok && n !== l.c[k]) l.configure(next)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') setDraft(String(l.c[k] * factor))
        }}
      />
      {!ok && <small role="alert">ค่านี้ใช้ไม่ได้ ยังใช้ค่าเดิม</small>}
    </label>
  )
}
type CircuitProps = Pick<Lab, 't' | 'c' | 'g' | 'group' | 'selected' | 'part' | 'select'>

export const Circuit = memo(function Circuit(l: CircuitProps) {
  const { cells, nodes, groups } = l.t
  const w = 70 * l.c.s,
    h = 38 * l.c.p
  return (
    <div className="bl-circuit">
      <div className="bl-scroll">
        <svg
          viewBox={[-26, -33, w + 52, h + 70].join(' ')}
          style={{ minWidth: Math.min(w + 52, 1050), maxWidth: w * 1.5 + 100 }}
          role="group"
          aria-label="ผังวงจร เลือกเซลล์หรือจุดร่วม"
        >
          {groups.map(({ g, id }) => (
            <g key={id} transform={'translate(' + g * 70 + ' 0)'}>
              {l.g === g && <rect x="4" width="62" height={h} rx="6" fill="#593920" />}
              <text x="35" y="-12" fill={l.g === g ? '#ffab56' : '#a6cacc'}>
                {id}
              </text>
            </g>
          ))}
          {cells.map(({ id, g, j }, i) => (
            <g
              key={i}
              role="button"
              aria-label={'เลือก ' + id}
              tabIndex={0}
              onClick={() => l.select(id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') l.select(id)
              }}
              style={{
                transform: 'translate(' + g * 70 + 'px,' + (j * 38 + 19) + 'px)',
              }}
            >
              <path stroke="#90b2ba" d="M0 0H14M56 0H70" />
              <rect
                x="14"
                y="-11"
                width="42"
                height="22"
                rx="4"
                fill={l.selected.id === id ? '#bf6125' : '#204449'}
                stroke="#69b4ae"
              />
              <text x="35" y="4">
                − {id.at(-1)} +
              </text>
            </g>
          ))}
          {nodes.map(({ id }) => (
            <g
              key={id}
              role="button"
              aria-label={'เลือกจุดร่วม N' + id}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') l.select('N' + id)
              }}
              onClick={() => l.select('N' + id)}
            >
              <path
                d={'M' + id * 70 + ' 10v' + (h - 20)}
                stroke={l.part?.node === id ? '#ffae54' : '#74e3c4'}
                strokeWidth="4"
              />
              <text x={id * 70} y={h + 20}>
                N{id}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <small>
        − N0 → N{l.c.s} + · {l.group} มี {l.c.p} เซลล์ขนาน เลือกเซลล์หรือจุดร่วมเพื่อดูบนแพ็ก
      </small>
    </div>
  )
})

export function Presets({ l }: { l: Lab }) {
  return (
    <div className="bl-row">
      {[
        [8, 2],
        [16, 1],
        [4, 4],
      ].map(([s, p]) => (
        <button
          key={s}
          aria-pressed={l.c.s === s && l.c.p === p}
          onClick={() => l.configure({ ...l.c, s: s!, p: p! })}
        >
          {s}S{p}P
        </button>
      ))}
      <button onClick={() => l.configure(sample)}>คืนค่าเดิม</button>
    </div>
  )
}
export function Equations({ l }: { l: Lab }) {
  const { c, data: d } = l,
    { s, p, volts, ah, mohm } = c
  const { v, q, r, wh, count, required } = ratings(c)
  const rows = [
    ['จำนวนเซลล์', 'S × P', s + ' × ' + p, count, 'เซลล์'],
    ['แรงดันนอมินัล', 'S × V', s + ' × ' + volts, v, 'V'],
    ['ความจุ', 'P × Q', p + ' × ' + ah, q, 'Ah'],
    ['พลังงานนอมินัล', 'V × Q', v + ' × ' + q, wh, 'Wh'],
    ['แปลงหน่วย', 'Wh / 1000', wh + ' / 1000', wh / 1000, 'kWh'],
    ['กระแสต่อเซลล์', 'I / P', d.i + ' / ' + p, d.cell, 'A'],
    ['C-rate', '|I cell| / Q', Math.abs(d.cell) + ' / ' + ah, d.rate, 'C'],
    ['ความต้านทาน', 'S / P × R mΩ / 1000', s + ' / ' + p + ' × ' + mohm + ' / 1000', r, 'Ω'],
    ['แรงดันตก', 'I × R', d.i + ' × ' + r, d.drop, 'V'],
    ['สูญเสียจูล', 'I² × R', d.i + '² × ' + r, d.loss, 'W'],
    ['แรงดันปลายขั้ว', 'Σ OCV − IR', d.open.toFixed(4) + ' − ' + d.drop, d.v, 'V'],
    ['กำลังปลายขั้ว', 'V terminal × I', d.v.toFixed(4) + ' × ' + d.i, d.watts, 'W'],
    [
      'จำนวนขนานที่ต้องใช้',
      'ceil(E / (S × V × Q))',
      '⌈' + c.target + ' / (' + s + ' × ' + volts + ' × ' + ah + ')⌉',
      required,
      'P',
    ],
  ]
  return (
    <section className="bl-panel">
      <h3>
        คำนวณจาก {s}S{p}P · {count} เซลล์
      </h3>
      <p>
        ใช้เซลล์เท่ากัน 16 ก้อน ลองสลับ 3 แบบด้านบน เมื่อ V และ Ah ต่อเซลล์คงที่ ค่า Wh
        นอมินัลจะเท่าเดิม
      </p>
      <div className="bl-equations" aria-label="สูตรและผลการคำนวณ">
        {rows.map(([name, formula, step, out, unit]) => (
          <div key={name}>
            <strong>{name}</strong>
            <span>{formula}</span>
            <span>{step}</span>
            <b>
              {+Number(out).toPrecision(7)} {unit}
            </b>
          </div>
        ))}
      </div>
      <p>
        ช่วง SOC 10–90% คิดตามนอมินัล ≈ {(wh * 0.8).toFixed(2)} Wh · พลังงานสุทธิจ่ายออก ∫VI dt ={' '}
        {d.work.toFixed(3)} Wh · สูญเสียสะสม {d.heat.toFixed(3)} Wh
      </p>
      <small>
        สมมติแบ่งกระแสเท่ากัน ละเลยจุดต่อและความร้อนเอนโทรปี OCV
        จากตารางสมมติของเคมีที่เลือกที่อุณหภูมิคงที่ การปรับ V นอมินัลไม่เปลี่ยนเส้น OCV ·
        ไม่ใช้กำหนดค่าประกอบหรือชาร์จจริง
      </small>
      {d.v <= 0 && <p role="alert">แรงดันคำนวณไม่เป็นบวก โหลดอยู่นอกขอบเขตแบบจำลอง R คงที่</p>}
    </section>
  )
}

export function Electrical({ l, openBms }: { l: Lab; openBms?: () => void }) {
  const b = l.balance,
    volts = b.soc.map((n) => ocv(b.chemistry, n) - l.data.drop / l.c.s)
  const lo = Math.min(...volts),
    hi = Math.max(...volts)
  return (
    <section className="bl-panel">
      <h3>
        พฤติกรรมทางไฟฟ้า · {l.c.s}S{l.c.p}P
      </h3>
      <div className="bl-math">
        <span>
          แรงดันพัก OCV<b>{l.data.open.toFixed(2)} V</b>
        </span>
        <span>
          แรงดันตก IR<b>{l.data.drop.toFixed(3)} V</b>
        </span>
        <span>
          ขั้วแพ็กขณะนี้<b>{l.data.v.toFixed(2)} V</b>
        </span>
      </div>
      <p>
        กระแสต่อเซลล์ {l.data.cell.toFixed(2)} A · {l.data.rate.toFixed(3)} C · ความร้อนจูล{' '}
        {l.data.loss.toFixed(2)} W
      </p>
      <p>
        เมื่อจ่ายกระแส แรงดันที่ขั้วลดลงตาม I × R และกำลังสูญเสียเพิ่มตาม I²R
        ลองเปลี่ยนกระแสแล้วกดพักเพื่อเทียบกับแรงดันวงจรเปิด
      </p>
      <h3>แรงดันจริงในแบบจำลองแต่ละกลุ่ม</h3>
      <div className="bl-bars">
        {l.t.groups.map(({ g, id }) => (
          <button key={id} aria-pressed={g === l.g} onClick={() => l.select(id + '-A')}>
            {volts[g]!.toFixed(4)} V
            <span
              style={{
                height: 18 + ((volts[g]! - lo) / Math.max(0.0001, hi - lo)) * 55,
              }}
            />
            <b>
              {id} {b.bleeding.includes(g) || b.donor === g ? '↓' : b.receiver === g ? '↑' : ''}
            </b>
            {(100 * b.soc[g]!).toFixed(2)}%
          </button>
        ))}
      </div>
      <p>
        สเกลขยายจากค่าต่ำสุด · ΔV {((hi - lo) * 1000).toFixed(3)} mV · SOC ต่ำสุด{' '}
        {(100 * Math.min(...b.soc)).toFixed(2)}% สูงสุด {(100 * Math.max(...b.soc)).toFixed(2)}%
      </p>
      <p>
        กลุ่มที่ประจุเหลือน้อยที่สุดจำกัดการคายประจุ ส่วนกลุ่มที่เต็มก่อนจำกัดการชาร์จ ช่วงกราฟ OCV
        ราบของ LFP ค่าแรงดันใกล้กันอาจมี SOC ต่างกันได้
      </p>
      <small>แสดงค่าจากแบบจำลองของกลุ่มขนาน {l.c.p} เซลล์ ไม่รวมค่าที่ฉีดทดสอบเซนเซอร์ใน BMS</small>
      <div className="bl-row">
        <button disabled={l.c.s < 2} onClick={() => l.store.scenario('slight')}>
          เริ่มโจทย์ SOC ต่างกันเล็กน้อย
        </button>
        {openBms && (
          <button className="bl-primary" onClick={openBms}>
            ไปทดลองบาลานซ์ใน BMS →
          </button>
        )}
      </div>
    </section>
  )
}

export function Trace({ l }: { l: Lab }) {
  const { history: h, data: d } = l
  const left = h[0]!.time
  const span = Math.max(1, h.at(-1)!.time - left)
  function scrub(x: number) {
    let closest = 0
    h.forEach((pt, j) => {
      if (Math.abs(x - pt.time) <= Math.abs(x - h[closest]!.time)) closest = j
    })
    l.play(false)
    l.setCursor(closest)
  }
  return (
    <section className="bl-panel">
      <h3>ประวัติการจำลอง · {(d.time / 60).toFixed(2)} นาที</h3>
      {(['i', 'v', 'mean', 'watts', 'loss'] as const).map((k, i) => {
        const values = h.map((pt) => pt[k] * (k === 'mean' ? 100 : 1))
        const min = Math.min(...values, 0),
          max = Math.max(...values, 0.01)
        return (
          <div className="bl-trace" key={k}>
            <span>
              {['I (A)', 'V (V)', 'SOC (%)', 'P (W)', 'I²R (W)'][i]}
              <b>{(d[k] * (k === 'mean' ? 100 : 1)).toFixed(2)}</b>
            </span>
            <svg
              viewBox="0 0 600 48"
              preserveAspectRatio="none"
              onClick={(e) =>
                scrub(
                  left +
                    (span * (e.clientX - e.currentTarget.getBoundingClientRect().left)) /
                      e.currentTarget.clientWidth,
                )
              }
            >
              <path d={'M0 ' + (43 + (min / (max - min)) * 38) + 'h600'} stroke="#345761" />
              <polyline
                stroke={['#98d4ff', '#fcb573', '#6cf3c4', '#e5c781', '#fd8463'][i]}
                fill="none"
                strokeWidth="2"
                points={values
                  .map(
                    (n, j) =>
                      ((h[j]!.time - left) * 600) / span +
                      ',' +
                      (43 - ((n - min) * 38) / (max - min)),
                  )
                  .join(' ')}
              />
              <path d={'M' + ((d.time - left) * 600) / span + ' 0v48'} stroke="white" />
            </svg>
          </div>
        )
      })}
      <input
        type="range"
        min={0}
        max={h.length - 1}
        aria-label="ย้อนสถานะตามกราฟ"
        value={l.cursor ?? h.length - 1}
        onChange={(e) => {
          l.play(false)
          l.setCursor(+e.target.value)
        }}
      />
      <small>
        คลิกกราฟเพื่อย้อนเวลา {(left / 60).toFixed(1)}–{(h.at(-1)!.time / 60).toFixed(1)} นาที ·
        เล่นต่อจะแทนที่ช่วงหลังจุดที่เลือก · เก็บ 600 จุดล่าสุด
      </small>
    </section>
  )
}

export function Reactions({ l }: { l: Lab }) {
  const { data: d } = l,
    { negative, positive } = flux(d.cell, d.soc[l.g]!)
  const formula = l.c.chemistry === 'lfp' ? 'FePO₄' : '(Ni,Mn,Co)O₂'
  const arrow = d.i === 0 ? '⇌' : d.i > 0 ? '→' : '←'
  return (
    <section className="bl-panel">
      <h3>ครึ่งปฏิกิริยาอุดมคติ · {l.c.chemistry.toUpperCase()}</h3>
      <button onClick={() => l.select('C')} aria-pressed={l.part?.id === 'C'}>
        − ซ้าย · LiₓC₆ {arrow} Liₓ₋δC₆ + δLi⁺ + δe⁻
      </button>
      <button onClick={() => l.select('POS')} aria-pressed={l.part?.id === 'POS'}>
        + ขวา · Liᵧ{formula} + δLi⁺ + δe⁻ {arrow} Liᵧ₊δ{formula}
      </button>
      <p>
        สัดส่วนครองตำแหน่งสมมติ ขั้วลบ {negative.toFixed(3)} · ขั้วบวก {positive.toFixed(3)} · SOC
        0% ยังมีลิเทียมอยู่
      </p>
      <p>
        x, y คือสัดส่วนก่อนคายประจุเมื่อปรับฐานจำนวนตำแหน่งให้เท่ากัน 0 ≤ δ ≤ min(x, 1−y)
        คือส่วนที่ย้ายต่อขั้น Li⁺ และ e⁻ มีจำนวนเท่ากัน
        เมื่อชาร์จอ่านย้อนและจำกัดตามตำแหน่งว่างฝั่งรับ
      </p>
      <small>
        ภาพแทนฟลักซ์ตาม |I| และการแพร่ ไม่ใช่ molecular dynamics สีเขียวแทน Li⁺ ในรูพรุน
        จุดเล็กบนขั้วแทนการครองตำแหน่ง ส่วน e⁻ เดินทางในตัวนำและวงจรภายนอกเท่านั้น
      </small>
    </section>
  )
}
