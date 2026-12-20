import { ratings } from '../../../../simulator/battery/labSimulation'
import { chapters } from '../../../../simulator/battery/labTimeline'
import { Crystal } from './Crystal'
import { layers } from './parts'
import { Electrical, Circuit, Equations, Inputs, Presets, Reactions, Trace } from './Readouts'
import type { Lab, Page } from './useLab'
import './lab.css'

type Props = { l: Lab; openBms?: () => void; go: (page: Page) => void; exercise: () => void }
const stages = {
  pack: '01  /  PACK',
  cell: '02  /  CELL',
  layers: '03  /  ELECTRODES',
  micro: '04  /  MICRO',
}
const flow = {
  charge: 'ชาร์จ · แหล่งจ่าย',
  rest: 'พัก · เปิดวงจร',
  discharge: 'คายประจุ · โหลด',
}
export function Overlay({ l }: { l: Lab }) {
  const { level, c, g, selected, data, tools, mode } = l
  return (
    <div className="bl bl-overlay">
      <div className="bl-title batteries-stage-heading">
        <small>
          {stages[level]} · {c.chemistry.toUpperCase()}
        </small>
        <strong>
          {level === 'pack'
            ? c.s + 'S' + c.p + 'P  /  ' + l.t.cells.length + ' เซลล์'
            : level === 'cell'
              ? selected.id + ' · แผ่นซ้อน'
              : level === 'layers'
                ? 'ขยายเพื่อให้มองเห็น'
                : flow[mode]}
        </strong>
      </div>
      {level === 'micro' ? (
        <div className="bl-legend">
          <b>− กราไฟต์　│　{c.chemistry.toUpperCase()} +</b>
          <span>{l.channels[0] && '● Li⁺ ' + (data.i > 0 ? '→' : data.i < 0 ? '←' : '↔')}</span>
          <span>{l.channels[1] && '● e⁻ ' + (data.i > 0 ? '→' : data.i < 0 ? '←' : 'หยุด')}</span>
          <span>{l.channels[2] && '● I ' + (data.i > 0 ? '←' : data.i < 0 ? '→' : '0')}</span>
          {l.channels[3] && <span>● {data.loss.toFixed(2)} W</span>}
          <button aria-label="รีเซ็ตมุมมอง" onClick={l.resetCamera}>↺</button>
        </div>
      ) : (
        <div className="bl-view bl-row">
          {['เฉียง', 'บน', 'หน้า', 'ข้าง'].map((view) => (
            <button
              key={view}
              aria-pressed={tools.view === view}
              onClick={() => l.adjust({ view, focus: '', reset: tools.reset + 1 })}
            >
              {view}
            </button>
          ))}
          <button aria-pressed={tools.ortho} onClick={() => l.adjust({ ortho: !tools.ortho })}>
            ฉายขนาน
          </button>
          <button aria-label="รีเซ็ตมุมมอง" onClick={l.resetCamera}>
            ↺
          </button>
        </div>
      )}
      {l.touring && (
        <div className={'bl-caption' + (l.frame.chapter === 1 ? ' bl-sequence' : '')}>
          {l.frame.chapter === 1 ? (
            <>
              อนุกรม {c.s} กลุ่ม · ขนานกลุ่มละ {c.p}
              <div className="bl-mini">
                {l.t.groups.map((group) => (
                  <span key={group.id} data-on={group.g === g}>
                    − {group.id} +
                  </span>
                ))}
              </div>
            </>
          ) : l.tour! >= 38 ? (
            <QuickMath l={l} />
          ) : l.tour! < 6 ? (
            'เปิดฝาและฉนวนป้องกันขั้ว'
          ) : l.tour! < 20 ? (
            'เจาะดู ' + selected.id + ' · แท็บและชุดแผ่นซ้อน'
          ) : l.tour! < 27 ? (
            layers[l.frame.layer]![1]
          ) : (
            'ขยายรูพรุน · ' + flow[mode] + ' · ' + data.i + ' A · ×120'
          )}
        </div>
      )}
    </div>
  )
}
function QuickMath({ l }: { l: Lab }) {
  const { s, p, ah, volts } = l.c,
    { v, q, wh } = ratings(l.c)
  return (
    <div className="bl-math">
      <span>
        {s} × {volts} V<b>{+v.toFixed(3)} V</b>
      </span>
      <span>
        {p} × {ah} Ah<b>{+q.toFixed(3)} Ah</b>
      </span>
      <span>
        V × Ah<b>{+(wh / 1000).toFixed(4)} kWh</b>
      </span>
    </div>
  )
}
function Timeline({ l }: { l: Lab }) {
  const t = l.tour ?? 0
  return (
    <div className="bl-timeline">
      <div className="bl-row">
        <button
          className="bl-primary"
          onClick={() => {
            if (l.touring) l.resume()
            else {
              l.slide(0, true)
            }
          }}
        >
          {!l.touring
            ? '▶ สำรวจจากแพ็กถึงอะตอม'
            : l.moving
              ? 'Ⅱ หยุดชั่วคราว'
              : t === 45
                ? '↻ เล่นซ้ำ'
                : '▶ เล่นต่อ'}
        </button>
        <span>{t.toFixed(1)} / 45 s</span>
        {l.touring && (
          <>
            <button onClick={() => l.slide(chapters.filter((v) => v < t - 0.1).at(-1) ?? 0)}>
              ย้อน
            </button>
            <button onClick={() => l.slide(chapters.find((v) => v > t) ?? 45)}>ข้าม</button>
            <button onClick={() => l.slide(null)}>จบทัวร์</button>
          </>
        )}
      </div>
      <input
        type="range"
        aria-label="เวลาเรื่องเล่า"
        min={0}
        max={45}
        step={0.1}
        value={t}
        onChange={(e) => l.slide(+e.target.value)}
      />
      <div className="bl-steps">
        {['แพ็ก', 'อนุกรม', 'เซลล์', 'แผ่นขั้ว', 'ประจุ', 'สูตร'].map((step, i) => (
          <button
            key={step}
            aria-pressed={l.touring && l.frame.chapter === i}
            onClick={() => l.slide(chapters[i]!)}
          >
            {step}
          </button>
        ))}
      </div>
    </div>
  )
}
function Player({ l }: { l: Lab }) {
  return (
    <>
      <div className="bl-row">
        {(['charge', 'rest', 'discharge'] as const).map((m) => (
          <button key={m} aria-pressed={l.data.mode === m} onClick={() => l.changeMode(m)}>
            {flow[m].split(' · ')[0]}
          </button>
        ))}
      </div>
      <div className="bl-row">
        <button className="bl-primary" disabled={l.complete} onClick={l.resume}>
          {l.moving ? 'Ⅱ หยุด' : '▶ เล่น'}
        </button>
        <button disabled={l.complete} onClick={() => l.tick(600)}>
          +10 นาที
        </button>
        <select
          aria-label="เร่งเวลาจำลอง"
          value={l.speed}
          onChange={(e) => l.setSpeed(+e.target.value)}
        >
          {[1, 10, 30, 60, 120, 300, 600].map((s) => (
            <option key={s} value={s}>
              ×{s}
            </option>
          ))}
        </select>
      </div>
      {l.simulation.injection.voltageV !== null && (
        <p className="bl-alert">
          แรงดันแพ็กจากแบบจำลอง {l.data.v.toFixed(2)} V · BMS อ่านได้{' '}
          {l.measurement.packV.toFixed(2)} V เนื่องจากฉีดค่าทดสอบ
        </p>
      )}
      {l.measurement.activeCodes.length > 0 && (
        <p className="bl-alert" role="status">
          BMS · {l.measurement.activeCodes.join(' / ')} ·{' '}
          {l.data.i === 0 ? 'กระแสหยุด' : 'ยังอนุญาตทิศทางนี้'}
        </p>
      )}
      <p>
        {(l.data.time / 60).toFixed(2)} นาที ·{' '}
        {l.complete
          ? 'หยุดที่ขอบเขต SOC ของกลุ่มแรก'
          : l.data.i +
            ' A · ' +
            l.data.v.toFixed(2) +
            ' V · ' +
            (100 * l.data.mean).toFixed(2) +
            '%'}
      </p>
    </>
  )
}

export function Main({ l, go, exercise, openBms }: Props) {
  const { level, touring, page } = l
  return (
    <div className="bl bl-main">
      {l.simulating && <BatteryControls l={l} go={go} />}
      <section className="bl-panel">
        {page === 'installed' && <Timeline l={l} />}
        {!touring && level !== 'micro' && (
          <div className="bl-row">
            {(level === 'pack'
              ? ['ประกอบครบ', 'เปิดฝา', 'แยกชิ้นส่วน']
              : level === 'cell'
                ? ['ประกอบครบ', 'หน้าตัด']
                : ['เรียงชิด', 'แยกชั้น']
            ).map((name, i) => {
              const p = i === 0 ? 0 : i === 1 && level === 'pack' ? 40 : 100
              return (
                <button
                  key={name}
                  aria-pressed={l.spread === p && (p !== 40 || l.inspecting)}
                  onClick={() => {
                    l.inspect(p === 40)
                    l.setProgress(p)
                  }}
                >
                  {name}
                </button>
              )
            })}
            <label className="bl-range">
              <input
                aria-label="ระยะแยกชิ้น"
                type="range"
                value={l.spread}
                onChange={(e) => {
                  l.inspect(false)
                  l.setProgress(+e.target.value)
                }}
              />
              {l.spread}%
            </label>
          </div>
        )}
        {level === 'pack' && l.inspecting && (
          <small>ภาพตัด · ซ่อนฝาและแผ่นป้องกันเพื่อให้เห็นขั้วต่อ เลื่อนระยะเพื่อดูทุกชิ้น</small>
        )}
        {level === 'pack' && l.spread > 40 && (
          <small>ซ่อนสายและอุปกรณ์บนสายที่ปลดจากจุดยึดขณะแยกชิ้น</small>
        )}
        {page === 'detail' && (
          <>
            <div className="bl-row">
              <button
                aria-pressed={level === 'cell'}
                onClick={() => {
                  l.setSection('cell')
                  l.select('CAN')
                  l.resetCamera()
                }}
              >
                ตัวเซลล์
              </button>
              <button
                aria-pressed={level === 'layers'}
                onClick={() => {
                  l.setSection('layers')
                  l.select('SEP')
                  l.resetCamera()
                }}
              >
                แยกหน่วยซ้ำ
              </button>
              <button onClick={() => go('operation')}>ขยายรูพรุน ↗</button>
            </div>
            {level === 'layers' && (
              <label className="bl-range">
                ขยายเพื่อให้มองเห็น ×{l.thickness}
                <input
                  type="range"
                  min="1"
                  max="4"
                  step=".1"
                  value={l.thickness}
                  onChange={(e) => l.setThickness(+e.target.value)}
                />
              </label>
            )}
            <div className="bl-row">
              {layers.map((layer) => (
                <button
                  key={layer[0]}
                  aria-pressed={l.part?.id === layer[0]}
                  onClick={() => l.select(layer[0])}
                >
                  {layer[1].split(' · ')[0]}
                </button>
              ))}
            </div>
            <p>
              ฟอยล์เคลือบทั้งสองหน้า ตัวคั่น PE หรือ PP มีรูพรุนแทรกด้วยอิเล็กโทรไลต์ เช่น เกลือ
              LiPF₆ ใน EC/EMC ให้ Li⁺ ผ่านแต่กั้น e⁻ ฟิล์ม SEI ช่วยลดปฏิกิริยาข้างเคียงที่กราไฟต์
              สูตรวัสดุขึ้นกับรุ่น
            </p>
          </>
        )}
        {l.simulating && <Player l={l} />}
        {page === 'packing' && <Presets l={l} />}
      </section>
      {!l.simulating && <BatteryControls l={l} go={go} />}
      {level === 'pack' && (
        <section className="bl-panel">
          <Circuit
            t={l.t}
            c={l.c}
            g={l.g}
            group={l.group}
            selected={l.selected}
            part={l.part}
            select={l.select}
          />
        </section>
      )}
      {page === 'electrical' && <Electrical l={l} openBms={openBms} />}
      {page === 'operation' && (
        <>
          <Reactions l={l} />
          <section className="bl-panel">
            <div className="bl-crystal">
              <Crystal kind="graphite" />
              <Crystal kind={l.c.chemistry} />
            </div>
            <small>ผังเชิงแนวคิด · จุดเขียวแทน Li ไม่ระบุตำแหน่งอะตอมจริง</small>
          </section>
        </>
      )}
      {l.simulating && <Trace l={l} />}
      {(page === 'packing' || (l.tour !== null && l.tour >= 38)) && <Equations l={l} />}
      {page !== 'installed' && page !== 'electrical' && (
        <button className="bl-alt" onClick={exercise}>
          {page === 'detail' ? 'ดูรูปทรงอื่นและหน้าตัด' : 'เปิดโจทย์เดิมจากบทเรียน'}
        </button>
      )}
    </div>
  )
}

function BatteryControls({ l, go }: Pick<Props, 'l' | 'go'>) {
  const { page, c, mode, tools, adjust } = l
  return (
    <section className="bl-panel bl-controls" aria-label="ควบคุม Battery Lab">
      <div className="bl-head">
        BATTERY LAB <span>{l.selected.id}</span>
      </div>
      {page === 'installed' && (
        <>
          <h3>จากแพ็กถึงเซลล์</h3>
          <div className="bl-row">
            <button className="bl-primary" onClick={() => go('detail')}>
              ผ่าเซลล์ {l.selected.id} ↗
            </button>
            <button onClick={() => go('operation')}>ดูประจุ</button>
          </div>
        </>
      )}
      {l.touring && l.tour! >= 38 && (
        <>
          <Inputs l={l} keys={['p']} />
          <small>กด Enter เพื่อปรับ P · สูงสุด 8P และ 64 เซลล์</small>
        </>
      )}
      {!l.touring && (
        <div className="bl-row">
          {(['lfp', 'nmc'] as const).map((id) => (
            <button key={id} aria-pressed={id === c.chemistry} onClick={() => l.chemistry(id)}>
              {id.toUpperCase()}
            </button>
          ))}
          <span>
            {c.volts} V · {c.ah} Ah
          </span>
        </div>
      )}
      {l.simulating && (
        <>
          <Inputs
            l={l}
            keys={
              page === 'packing'
                ? ['s', 'p', 'volts', 'ah', 'mohm', 'amps', 'soc', 'target']
                : ['amps', 'soc']
            }
          />
          <small>
            กด Enter หรือออกจากช่องเพื่อใช้ค่าใหม่{' '}
            {page === 'packing' ? 'S 1–16 · P 1–8 รวม ≤64 เซลล์ต่อฉาก' : ''}
          </small>
          <button onClick={() => l.configure(c)}>เริ่มจำลองใหม่</button>
        </>
      )}
      {page === 'operation' && (
        <>
          <h3>{flow[mode]}</h3>
          <p>
            กระแสต่อเซลล์ {l.data.cell.toFixed(2)} A · {l.data.rate.toFixed(3)} C
          </p>
          <div className="bl-row">
            {['Li⁺', 'e⁻', 'กระแส I', 'ความร้อน'].map((name, i) => (
              <button
                key={name}
                aria-pressed={l.channels[i]}
                onClick={() => l.show(l.channels.map((v, j) => (i === j ? !v : v)))}
              >
                {name}
              </button>
            ))}
          </div>
          <small>
            เวลาจำลอง ×{l.speed} · กำลังสูญเสียทั้งแพ็ก {l.data.loss.toFixed(2)} W
          </small>
        </>
      )}
      <small>ตัวอย่างเพื่อการศึกษา · มิติ วัสดุ และรูปทรงสมมติ ค่าคำนวณจากแบบจำลอง</small>
      <details>
        <summary>ทดลองตัดตามแกน</summary>
        <div className="bl-row">
          {['X', 'Y', 'Z'].map((axis) => (
            <button
              key={axis}
              aria-pressed={tools.axis === axis}
              onClick={() => adjust({ axis: tools.axis === axis ? '' : axis })}
            >
              ตัด {axis}
            </button>
          ))}
        </div>
        <input
          aria-label="ตำแหน่งตัด"
          type="range"
          value={tools.plane}
          onChange={(e) => adjust({ plane: +e.target.value })}
        />
      </details>
    </section>
  )
}

export function Sidebar({ l }: { l: Lab }) {
  return (
    <div className="bl bl-side">
      <section className="bl-panel">
        <div className="bl-head">PACK RATINGS</div>
        <h3>แพ็ก {l.c.s}S{l.c.p}P</h3>
        <QuickMath l={l} />
        <p>ต่ออนุกรม (S) เพิ่มแรงดัน ต่อขนาน (P) เพิ่มความจุ</p>
        {l.part && (
          <div aria-live="polite">
            <h3>{l.part.name}</h3>
            <p>{l.part.description}</p>
          </div>
        )}
      </section>
      <details className="bl-panel">
        <summary>ข้อมูลอ้างอิงและข้อจำกัด</summary>
        <p>
          API EV Rev.02_2025 หน้า 46 · ค่าเริ่มต้น LFP 3.2 V และ NMC 3.7 V ส่วน 50 Ah, 2 mΩ และจุด
          OCV–SOC ใน balancing.ts เป็นค่าตัวอย่าง ไม่ใช่ข้อมูลวัดหรือสเปกรุ่นจริง
        </p>
        <a
          href="https://www.energy.gov/sites/default/files/2021-06/bbrn-peer-call-04222021.pdf#page=43"
          target="_blank"
          rel="noreferrer"
        >
          DOE · การเคลื่อนที่ของประจุ ↗
        </a>
      </details>
    </div>
  )
}
