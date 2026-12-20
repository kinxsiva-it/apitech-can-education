import type { BmsStore } from '../../../simulator/bms/bmsStore'
import { useRef, useEffect, useState } from 'react'
import { BATTERY_PARTS, BATTERY_TYPES, batteryById, FORM_LABELS } from './batteryTypes'
import type { BatteryPart, CellForm } from './batteryTypes'
import type { BatteryView } from './batteryGeometry'
import './battery-library.css'
import './battery-study.css'
import { CellOperationPanel, ChemistryComparison, PackCalculatorPanel } from './BatteryStudyPanels'
import { PACK_DEFAULTS } from '../../../simulator/battery/packCalculator'
import { cellReadout, initialCellState, stepCell } from '../../../simulator/battery/cellOperation'
import type { CellSettings } from '../../../simulator/battery/cellOperation'

import { useLab } from './lab/useLab'
import type { Page } from './lab/useLab'
import { Main, Sidebar, Overlay } from './lab/LabPanels'
import type { BatterySceneProps } from './BatteryScene'
export function useBatteryLibrary(
  active: boolean,
  studying: boolean,
  setStudying: (value: boolean) => void,
  openBms?: () => void,
  store?: BmsStore,
) {
  const labels = useRef(new Map<string, HTMLButtonElement>())
  const [exercise, setExercise] = useState(false)
  function onInstalled() {
    lab.switchPage('installed')
    setExercise(false)
    setCellPlaying(false)
    setStudying(false)
  }
  const [display, setDisplay] = useState<
    'gallery' | 'detail' | 'electrical' | 'compare' | 'operation' | 'packing'
  >('gallery')
  const page = studying ? display : 'installed'
  const useStudy = studying && (display === 'gallery' || display === 'compare' || exercise)
  const lab = useLab(active && !useStudy, page, store)
  const [selected, setSelected] = useState('lfp'),
    [form, setForm] = useState<CellForm>('prismatic'),
    [view, setView] = useState<BatteryView>('cutaway')
  const [part, setPart] = useState<BatteryPart | null>(null),
    [reset, setReset] = useState(0)
  const type = batteryById(selected)
  const [pack, setPack] = useState(() => ({ ...PACK_DEFAULTS }))
  const [cellSettings, setCellSettings] = useState<CellSettings>({
    chemistry: 'lfp',
    capacityAh: 4.8,
    cRate: 1,
    mode: 'discharge',
  })
  const [cellState, setCellState] = useState(initialCellState),
    [cellPlaying, setCellPlaying] = useState(false),
    [cellSpeed, setCellSpeed] = useState(300)
  const cellFinished = cellReadout(cellSettings, cellState).finished
  useEffect(() => {
    if (!studying || display !== 'operation' || !cellPlaying || cellFinished) return
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'hidden')
        setCellState((old) => stepCell(old, cellSettings, cellSpeed / 4))
    }, 250)
    return () => window.clearInterval(timer)
  }, [studying, display, cellPlaying, cellFinished, cellSettings, cellSpeed])
  function choose(id: string, picked: BatteryPart | null = null) {
    setCellPlaying(false)
    if (id !== selected || display === 'gallery') {
      setSelected(id)
      setForm(batteryById(id).form)
    }
    setExercise(true)

    if (id === 'lfp' || id === 'nmc') lab.chemistry(id)
    setPart(picked)
    setDisplay('detail')
  }
  function open(next: typeof display) {
    if (studying && next === display && !exercise) return
    setExercise(false)
    lab.switchPage(next)
    setCellPlaying(false)
    setStudying(true)
    setDisplay(next)
  }

  if (!active) return null
  const tabs = (
    <div className="batteries">
      <nav className="batteries-tabs" aria-label="หัวข้อแบตเตอรี่">
        <button aria-pressed={!studying} onClick={onInstalled}>
          แพ็ก {lab.c.s}S{lab.c.p}P
        </button>
        {(
          [
            ['gallery', '01', 'ประเภทแบตเตอรี่'],
            ['detail', '02', 'โครงสร้างเซลล์'],
            ['electrical', '03', 'พฤติกรรมทางไฟฟ้า'],
            ['compare', '04', 'เปรียบเทียบ NMC / LFP'],
            ['operation', '05', 'การทำงานภายในเซลล์'],
            ['packing', '06', 'คำนวณการแพ็กเซลล์'],
          ] as const
        ).map(([id, number, label]) => (
          <button key={id} aria-pressed={studying && display === id} onClick={() => open(id)}>
            <small>{number}</small>
            {label}
          </button>
        ))}
      </nav>
    </div>
  )
  const scene: BatterySceneProps = {
    display,
    selected,
    form,
    view,
    state: lab.balance,
    reset,
    pack,
    cellSettings,
    cellState,
    cellPlaying,
    labels,
    onPick: choose,
  }
  if (!useStudy) {
    const props = {
      l: lab,
      openBms,
      go: (next: Page) =>
        next === 'installed' ? onInstalled() : next === 'bms' ? openBms?.() : open(next),
      exercise: () => {
        lab.play(false)
        if (page === 'detail') {
          setSelected(lab.c.chemistry)
          setForm('prismatic')
        }
        setExercise(true)
      },
    }
    return {
      tabs,
      live: lab.simulating && !lab.touring,
      scene: { ...scene, lab },
      overlay: <Overlay l={lab} />,
      main: <Main {...props} />,
      sidebar: <Sidebar l={lab} />,
    }
  }
  return {
    tabs,
    scene,
    overlay: (
      <div className="batteries battery-overlay">
        <div className="batteries-stage-heading">
          <strong>
            {display === 'compare'
              ? 'NMC × LFP / CELL COMPARISON'
              : display === 'operation'
                ? `${cellSettings.chemistry.toUpperCase()} / Li⁺ TRANSPORT`
                : display === 'packing'
                  ? `${pack.series}S${pack.parallel}P / ${pack.series * pack.parallel} CELLS`
                  : display === 'gallery'
                    ? 'BATTERY COLLECTION'
                    : `${type.name} · ${FORM_LABELS[form]}`}
            <small>
              {display === 'operation'
                ? 'GOLD: Li⁺ / CYAN: e⁻ / SCHEMATIC'
                : display === 'packing'
                  ? 'PARALLEL GROUPS CONNECTED IN SERIES'
                  : display === 'compare'
                    ? 'SAME FORM FACTOR / DIFFERENT CATHODE'
                    : display === 'gallery'
                      ? '9 TEACHING EXAMPLES · PROCEDURAL GEOMETRY'
                      : 'SCHEMATIC SECTION · NOT TO SCALE'}
            </small>
          </strong>
          <span>
            {display === 'operation'
              ? cellSettings.mode.toUpperCase()
              : display === 'packing'
                ? 'S × P'
                : view.toUpperCase()}
          </span>
        </div>

        {display === 'gallery' && (
          <div className="batteries-labels" aria-label="ชื่อโมเดลแบตเตอรี่">
            {BATTERY_TYPES.map((type, i) => (
              <button
                key={type.id}
                ref={(element) => {
                  if (element) labels.current.set(type.id, element)
                  else labels.current.delete(type.id)
                }}
                onClick={() => choose(type.id, null)}
              >
                <span>{String(i + 1).padStart(2, '0')} · </span>
                {type.name}
              </button>
            ))}
          </div>
        )}
        <div className="ev2-camera-dock">
          {display === 'compare' && (
            <div className="ev2-pair-labels">
              <span>01 · NMC · {form}</span>
              <span>02 · LFP · {form}</span>
            </div>
          )}
          <div className="batteries-stage-footer">
            <span>
              {display === 'packing'
                ? `แสดง ${Math.min(pack.series, 32)} จาก ${pack.series} กลุ่ม S · ${Math.min(pack.parallel, 16)} จาก ${pack.parallel} เซลล์ P ต่อกลุ่ม`
                : display === 'operation'
                  ? 'Li⁺ ผ่านภายใน · e⁻ ผ่านวงจรภายนอก'
                  : 'ลากหมุน · เลื่อนซูม · คลิกชั้นวัสดุเพื่ออ่านคำอธิบาย'}
            </span>
            <button onClick={() => setReset((x) => x + 1)}>คืนมุมกล้อง ↺</button>
          </div>
        </div>
      </div>
    ),
    main: (
      <div className="batteries battery-content">
        {exercise && (
          <>
            <button onClick={() => open(display)}>← กลับ Battery Lab</button>
            {display !== 'detail' && (
              <p>โจทย์อิสระจากสไลด์ · ไม่เปลี่ยนแพ็กและข้อมูล CAN ของห้องทดลองหลัก</p>
            )}
          </>
        )}
        {display === 'gallery' && (
          <section className="batteries-panel">
            <h3>รูปทรงบรรจุภัณฑ์ ≠ เคมีขั้วไฟฟ้า</h3>
            <p>
              เลือกเซลล์เพื่อหมุนและเปิดหน้าตัด เซลล์ทรงเหลี่ยมมีได้ทั้งแบบม้วนและแผ่นซ้อน
              ภาพปรับขนาดเพื่อศึกษา
            </p>
            <div className="batteries-pills">
              {Object.entries(FORM_LABELS).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    choose(lab.c.chemistry)
                    setForm(id as CellForm)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        )}
        {display === 'compare' && (
          <>
            <div className="batteries-panel">
              <div className="batteries-pills">
                {(['assembled', 'cutaway', 'exploded'] as const).map((id) => (
                  <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>
                    {id === 'assembled'
                      ? 'ประกอบครบทั้งคู่'
                      : id === 'cutaway'
                        ? 'เปิดภายในทั้งคู่'
                        : 'แยกชั้นทั้งคู่'}
                  </button>
                ))}
              </div>
              <label className="battery-study-field">
                รูปทรงเดียวกันสำหรับเทียบ
                <select value={form} onChange={(e) => setForm(e.target.value as CellForm)}>
                  {Object.entries(FORM_LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <ChemistryComparison />
          </>
        )}
        {display === 'operation' && (
          <CellOperationPanel
            settings={cellSettings}
            state={cellState}
            running={cellPlaying}
            speed={cellSpeed}
            onSettings={setCellSettings}
            onState={setCellState}
            onRunning={setCellPlaying}
            onSpeed={setCellSpeed}
            onStep={() => setCellState((old) => stepCell(old, cellSettings, 600))}
          />
        )}
        {display === 'packing' && <PackCalculatorPanel inputs={pack} onChange={setPack} />}
        {display === 'detail' && (
          <section
            className="batteries-panel batteries-model-controls"
            aria-label="ควบคุมโครงสร้างเซลล์"
          >
            <label>
              ชนิดแบตเตอรี่
              <select value={selected} onChange={(e) => choose(e.target.value)}>
                {BATTERY_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} · {t.full}
                  </option>
                ))}
              </select>
            </label>
            <div className="batteries-pills" aria-label="รูปร่างเซลล์">
              {(Object.keys(FORM_LABELS) as CellForm[]).map((id) => (
                <button
                  key={id}
                  disabled={
                    (type.id === 'lead' && id !== 'prismatic') ||
                    (type.id === 'nimh' && id === 'pouch')
                  }
                  aria-pressed={form === id}
                  onClick={() => {
                    setForm(id)
                    setPart(null)
                  }}
                >
                  {FORM_LABELS[id]}
                </button>
              ))}
            </div>
            <div className="batteries-pills" aria-label="การแสดงเซลล์">
              {(
                [
                  ['assembled', 'ประกอบครบ'],
                  ['cutaway', 'เปิดดูภายใน'],
                  ['exploded', 'แยกชั้นวัสดุ'],
                ] as const
              ).map(([id, label]) => (
                <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>
                  {label}
                </button>
              ))}
            </div>
            <section className="batteries-panel">
              <h3>ชั้นวัสดุที่เลือก</h3>
              <div className="batteries-part-list">
                {(Object.keys(BATTERY_PARTS) as BatteryPart[]).map((id) => (
                  <button key={id} aria-pressed={part === id} onClick={() => setPart(id)}>
                    {BATTERY_PARTS[id][0]}
                  </button>
                ))}
              </div>
              <p>
                {part ? BATTERY_PARTS[part][1] : 'คลิกชิ้นส่วนบนโมเดลหรือเลือกชื่อด้านบน'}
              </p>
              {part === 'positive' && <p>วัสดุในตัวอย่าง: {type.positive}</p>}
              {part === 'negative' && <p>วัสดุในตัวอย่าง: {type.negative}</p>}
            </section>
            <p>
              สีใช้แยกวัสดุเพื่อการสอน รูปทรงเดียวกันอาจใช้เคมีต่างกัน
              และสูตรเดียวกันผลิตได้หลายรูปทรง แบบจำลองลดจำนวนชั้นเพื่อให้มองเห็นได้ชัด
            </p>
          </section>
        )}
        {display === 'gallery' && (
          <section className="batteries-catalog" aria-label="รายการประเภทแบตเตอรี่">
            {BATTERY_TYPES.map((t, i) => (
              <button
                key={t.id}
                className="batteries-card"
                onClick={() => choose(t.id)}
                style={{ '--battery-color': t.color } as React.CSSProperties}
              >
                <span>
                  {String(i + 1).padStart(2, '0')} / {t.family}
                </span>
                <strong>
                  {t.name}
                  <i>↗</i>
                </strong>
                <small>{t.full}</small>
                <p>{t.use}</p>
                <em>ตัวอย่าง {FORM_LABELS[t.form]}</em>
              </button>
            ))}
          </section>
        )}
        {(display === 'gallery' || display === 'detail') && (
          <>
            {display === 'detail' && (
              <section className="batteries-panel">
                <h3>ต่างกันอย่างไร</h3>
                <h4>จุดเด่น</h4>
                <p>{type.strength}</p>
                <h4>ข้อแลกเปลี่ยน</h4>
                <p>{type.tradeoff}</p>
                <h4>งานที่พบ</h4>
                <p>{type.use}</p>
                <p>{type.structure}</p>
              </section>
            )}
            <section className="batteries-panel">
              <h3>จากเซลล์สู่ระบบรถ</h3>
              <p>
                <strong>Cell → Module → Pack</strong>
              </p>
              <p>
                ต่ออนุกรมเพื่อเพิ่มแรงดัน ต่อขนานเพื่อเพิ่มความจุ แพ็กต้องมี BMS ตรวจแรงดัน กระแส
                และอุณหภูมิ พร้อมชุดป้องกันและการจัดการความร้อนตามการออกแบบ
              </p>
              <button onClick={() => open('electrical')}>สำรวจพฤติกรรมทางไฟฟ้า →</button>
            </section>
            <details className="batteries-panel batteries-comparison">
              <summary>ตารางเปรียบเทียบ 9 ตัวอย่างแบตเตอรี่</summary>
              <div className="batteries-table-scroll">
                <table>
                  <caption>
                    ค่าทั่วไปเพื่อเปรียบเทียบ · ไม่ใช่ค่าแรงดันชาร์จหรือสเปกของผลิตภัณฑ์
                  </caption>
                  <thead>
                    <tr>
                      <th>ชนิด</th>
                      <th>แรงดัน nominal</th>
                      <th>จุดเด่น</th>
                      <th>ข้อแลกเปลี่ยน</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BATTERY_TYPES.map((t) => (
                      <tr key={t.id}>
                        <th>{t.name}</th>
                        <td>{t.nominal}</td>
                        <td>{t.strength}</td>
                        <td>{t.tradeoff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            <section className="batteries-panel">
              <span className="batteries-kicker">ANOTHER AXIS / ELECTROLYTE</span>
              <h3>แล้ว Solid-state อยู่ตรงไหน?</h3>
              <p>
                Solid-state หมายถึงการใช้อิเล็กโทรไลต์ของแข็ง เป็นการแบ่งตามโครงสร้างอิเล็กโทรไลต์
                ส่วน LFP/NMC แบ่งตามวัสดุขั้วบวก จึงไม่ควรนับปนกันเป็นชนิดที่ไม่ทับซ้อน
                รายละเอียดวัสดุและความพร้อมใช้งานขึ้นกับเทคโนโลยีของแต่ละผู้ผลิต
              </p>
              <div className="batteries-stack">
                <span>ขั้วบวก</span>
                <b>
                  Solid electrolyte
                  <br />
                  <small>นำไอออน / แยกขั้ว</small>
                </b>
                <span>ขั้วลบ</span>
              </div>
            </section>
          </>
        )}
      </div>
    ),
    sidebar: (
      <div className="batteries">
        <div className="batteries-sidebar">
          {['compare', 'operation', 'packing'].includes(display) ? (
            <section className="batteries-panel">
              <span className="batteries-kicker">CUSTOMER MATERIAL / STUDY NOTES</span>
              <h3>
                {display === 'packing'
                  ? 'อ่านหน่วยให้ถูกต้อง'
                  : display === 'operation'
                    ? 'มองเส้นทางสองแบบ'
                    : 'เทียบที่เงื่อนไขเดียวกัน'}
              </h3>
              <p>
                {display === 'packing'
                  ? 'V คือแรงดัน · A คือกระแส · Ah คือความจุประจุ · Wh คือพลังงาน การต่อ S เพิ่ม V การต่อ P เพิ่ม Ah จำนวนเซลล์ต้องเป็นจำนวนเต็ม'
                  : display === 'operation'
                    ? 'Li⁺ เคลื่อนผ่านอิเล็กโทรไลต์และ separator ส่วนอิเล็กตรอนต้องผ่านวงจรภายนอก ขั้วบวก/ลบเรียกคงที่ในภาพเพื่อไม่ให้สับสนเมื่อสลับชาร์จ'
                    : 'แรงดัน nominal และวัสดุขั้วบวกต่างกัน แม้ใช้รูปทรงและ Ah เท่ากัน ข้อมูลอายุใช้งาน/พลังงานต่อน้ำหนักต้องอิง datasheet จึงไม่กำหนดเป็นค่าตายตัว'}
              </p>
              <p>
                อ้างอิง API EV หน้า 45–48, 50–60 และ 67–70
                สูตรและหน่วยที่คลาดเคลื่อนในต้นฉบับแสดงใหม่ให้สอดคล้องกัน
                ส่วนการเคลื่อนที่ภายในเซลล์ใช้หลักการ Li-ion ประกอบ ไม่ได้กู้สมการเคมีจากชุด Reverse
                Engineering
              </p>
              <a
                href="/assets/references/ev/API%20EV%20Rev.02_2025.pdf#page=46"
                target="_blank"
                rel="noreferrer"
              >
                เปิดสไลด์ความรู้ EV ↗
              </a>
            </section>
          ) : (
            <>
              {display === 'gallery' ? (
                <section className="batteries-panel">
                  <span className="batteries-kicker">START HERE</span>
                  <h3>มีกี่ประเภท?</h3>
                  <p>
                    ขึ้นอยู่กับเกณฑ์ที่ใช้แบ่ง หน้านี้ยกมา <strong>9 ตัวอย่าง</strong> ที่ช่วยอธิบาย
                    EV และเทคโนโลยีที่เกี่ยวข้อง ไม่ใช่รายการเคมีแบตเตอรี่ทั้งหมด
                  </p>
                  <ol>
                    <li>
                      <strong>เคมี:</strong> Lead-acid, NiMH, Li-ion และ Na-ion
                    </li>
                    <li>
                      <strong>วัสดุขั้ว:</strong> Li-ion ยังแยกเป็น LFP/NMC/NCA/LMO/LCO
                      และกลุ่มที่ใช้ขั้วลบ LTO
                    </li>
                    <li>
                      <strong>รูปทรง:</strong> กระบอก เหลี่ยม ซอง เป็นอีกแกนหนึ่งที่ไม่ได้กำหนดเคมี
                    </li>
                  </ol>
                  <p>คลิกโมเดลหรือการ์ดเพื่อดูชั้นวัสดุและเปรียบเทียบ</p>
                </section>
              ) : display === 'detail' ? (
                <section className="batteries-panel">
                  <span className="batteries-kicker">{type.family}</span>
                  <h3>{type.name}</h3>
                  <p>{type.full}</p>
                  <dl>
                    <dt>ขั้วบวก</dt>
                    <dd>{type.positive}</dd>
                    <dt>ขั้วลบ</dt>
                    <dd>{type.negative}</dd>
                    <dt>อิเล็กโทรไลต์</dt>
                    <dd>{type.electrolyte}</dd>
                    <dt>แรงดัน nominal ทั่วไป</dt>
                    <dd>{type.nominal}</dd>
                  </dl>
                </section>
              ) : null}
              <details className="batteries-panel">
                <summary>แหล่งอ้างอิง</summary>
                <a
                  href="https://afdc.energy.gov/vehicles/electric-batteries"
                  target="_blank"
                  rel="noreferrer"
                >
                  DOE · Batteries for Electric Vehicles
                </a>
                <a
                  href="https://www.analog.com/en/resources/technical-articles/active-battery-cell-balancing.html"
                  target="_blank"
                  rel="noreferrer"
                >
                  Analog Devices · Active balancing
                </a>
                <a
                  href="https://www.analog.com/en/resources/technical-articles/passive-battery-cell-balancing.html"
                  target="_blank"
                  rel="noreferrer"
                >
                  Analog Devices · Passive balancing
                </a>
                <a
                  href="https://www.ti.com/document-viewer/lit/html/SSZTBT4/GUID-E3DF8458-7B05-4B5F-9C3C-12729FFC5D15"
                  target="_blank"
                  rel="noreferrer"
                >
                  TI · SOC และกราฟแรงดัน
                </a>
                <a
                  href="https://www.global.toshiba/ww/sustainability/corporate/related-information/case/e10.html"
                  target="_blank"
                  rel="noreferrer"
                >
                  Toshiba · ขั้วลบ LTO
                </a>
              </details>
            </>
          )}
        </div>
      </div>
    ),
  }
}
