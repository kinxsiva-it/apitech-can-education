import { lazy, memo, Suspense, useCallback, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import {
  MOTOR_FAMILIES,
  MOTOR_TYPES,
  motorById,
  PART_LABELS,
} from './motorTypes'
import type { MotorFamily, MotorId, MotorPart, MotorType } from './motorTypes'
import type { MotorPresentation } from './motorGeometry'
import './motor-library.css'

const Scene = memo(lazy(() => import('./MotorLibraryScene')))
export function MotorLibrary({
  onBack,
  onInstalled,
}: {
  onBack(): void
  onInstalled(): void
}) {
  const [display, setDisplay] = useState<'gallery' | 'detail' | 'compare'>(
      'gallery',
    ),
    [selected, setSelected] = useState<MotorId>('spm'),
    [comparison, setComparison] = useState<MotorId>('induction')
  const [inspecting, setInspecting] = useState<MotorId>('spm')
  const [filter, setFilter] = useState<MotorFamily | 'all'>('all'),
    [presentation, setPresentation] = useState<MotorPresentation>('cutaway'),
    [part, setPart] = useState<MotorPart | null>(null)
  const [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(0.8),
    [field, setField] = useState(true),
    [endView, setEndView] = useState(false),
    [reset, setReset] = useState(0),
    [notice, setNotice] = useState('')
  const stage = useRef<HTMLDivElement>(null),
    type = motorById(selected),
    other = motorById(comparison),
    inspected = motorById(inspecting)
  const choose = useCallback((id: MotorId, picked: MotorPart | null = null) => {
    setSelected(id)
    setInspecting(id)
    setDisplay('detail')
    setPart(picked)
    setPresentation(id === 'axial-pm' ? 'exploded' : 'cutaway')
    setPlaying(false)
    setReset((n) => n + 1)
  }, [])
  const pick = useCallback(
    (id: MotorId, picked: MotorPart | null) => {
      if (display === 'gallery') choose(id, picked)
      else {
        setInspecting(id)
        if (id !== selected && display !== 'compare') setSelected(id)
        setPart(picked)
      }
    },
    [display, selected, choose],
  )
  function compare() {
    if (comparison === selected)
      setComparison(MOTOR_TYPES.find((m) => m.id !== selected)!.id)
    setDisplay('compare')
    setPlaying(false)
    setPart(null)
    setReset((n) => n + 1)
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await stage.current?.requestFullscreen()
    } catch {
      setNotice('เปิดเต็มหน้าจอไม่ได้ ใช้การหมุนและซูมในพื้นที่ปัจจุบันได้ตามปกติ')
    }
  }
  return (
    <div className="motors">
      <div className="motors-breadcrumb">
        <span>EV SYSTEM / MOTOR LIBRARY</span>
        <button onClick={onInstalled}>กลับหน้ามอเตอร์ ↗</button>
      </div>
      <header className="motors-heading">
        <div>
          <small>EXPLORE / COMPARE / UNDERSTAND</small>
          <h2>
            มอเตอร์ต่างชนิด <em>ข้างในต่างกันอย่างไร</em>
          </h2>
          <p>
            สำรวจ {MOTOR_TYPES.length} โครงสร้างตัวอย่างใน {MOTOR_FAMILIES.length}{' '}
            หมวดการศึกษา ตั้งแต่แปรงถ่าน จนถึงช่องกั้นฟลักซ์และจาน Axial-flux
          </p>
        </div>
        <strong>
          {String(MOTOR_TYPES.length).padStart(2, '0')}
          <span>
            STRUCTURES
            <br />
            ONE EXPLORER
          </span>
        </strong>
      </header>
      <div className="motors-workspace">
        <div className="motors-main">
          <div className="motors-mode">
            <button
              aria-pressed={display === 'gallery'}
              onClick={() => {
                setDisplay('gallery')
                setPlaying(false)
                setPart(null)
              }}
            >
              ดูมอเตอร์ทุกแบบ
            </button>
            <button
              aria-pressed={display === 'detail'}
              onClick={() => setDisplay('detail')}
            >
              สำรวจ {type.short}
            </button>
            <button aria-pressed={display === 'compare'} onClick={compare}>
              เปรียบเทียบ 2 แบบ
            </button>
          </div>
          <div
            className="motors-stage"
            ref={stage}
            aria-label="พื้นที่สำรวจประเภทมอเตอร์สามมิติ"
          >
            <button className="motors-back" onClick={onBack}>← กลับภาพรวมระบบ</button>
            <div className="motors-stage-top">
              <span>
                {display === 'gallery'
                  ? 'MOTOR COLLECTION'
                  : display === 'compare'
                    ? 'SIDE BY SIDE / INTERNAL STRUCTURE'
                    : type.short}
                <small>
                  {display === 'gallery'
                    ? 'คลิกโมเดลหรือป้ายชื่อเพื่อสำรวจ'
                    : 'ลากหมุน · เลื่อนซูม · คลิกชิ้นส่วนเพื่อระบุชื่อ'}
                </small>
              </span>
              <button
                onClick={() => void fullscreen()}
                aria-label="เต็มหน้าจอประเภทมอเตอร์"
              >
                ⛶
              </button>
            </div>
            <Suspense
              fallback={
                <div className="motors-fallback">กำลังสร้างโครงสร้างมอเตอร์…</div>
              }
            >
              <Scene
                display={display}
                selected={selected}
                comparison={comparison}
                presentation={presentation}
                playing={playing}
                speed={speed}
                field={field}
                endView={endView}
                reset={reset}
                onPick={pick}
              />
            </Suspense>
            <div className="ev2-camera-dock">
              {display === 'compare' && (
                <div className="ev2-pair-labels">
                  <span>01 · {type.short}</span>
                  <span>02 · {other.short}</span>
                </div>
              )}
              <div className="motors-camera">
                <button
                  aria-pressed={!endView}
                  onClick={() => {
                    setEndView(false)
                    setReset((n) => n + 1)
                  }}
                >
                  มุมสามมิติ
                </button>
                <button
                  aria-pressed={endView}
                  onClick={() => {
                    setEndView(true)
                    setReset((n) => n + 1)
                  }}
                  disabled={display === 'gallery'}
                >
                  หน้าตัดตามแนวเพลา
                </button>
              </div>
            </div>
            <span className="motors-scale-note">
              ปรับขนาดเพื่อจัดแสดง · ไม่ใช้เทียบขนาดจริงหรือพิกัดกำลัง
            </span>
          </div>
          {notice && <p role="status">{notice}</p>}
          {display !== 'gallery' && (
            <>
              <div className="motors-presentations">
                {(
                  [
                    ['assembled', 'ประกอบครบ'],
                    ['cutaway', 'เปิดดูภายใน'],
                    ['exploded', 'แยกชิ้นส่วน'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    aria-pressed={presentation === id}
                    onClick={() => setPresentation(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="motors-playback">
                <button
                  onClick={() => setPlaying((v) => !v)}
                  disabled={presentation === 'exploded'}
                  aria-pressed={playing}
                >
                  {playing ? 'Ⅱ หยุดหมุน' : '▶ เล่นการหมุน'}
                </button>
                <label>
                  ความเร็วภาพ
                  <input
                    aria-label="ความเร็วภาพมอเตอร์"
                    type="range"
                    min="0.2"
                    max="2"
                    step="0.1"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={field}
                    onChange={(e) => setField(e.target.checked)}
                  />{' '}
                  ตัวชี้สนาม / เฟส
                </label>
                <button
                  aria-label="คืนมุมมอเตอร์"
                  onClick={() => setReset((n) => n + 1)}
                >
                  ↺
                </button>
              </div>
            </>
          )}
          {display === 'compare' && (
            <div className="motors-compare-pickers">
              <label>
                โมเดลซ้าย
                <select
                  aria-label="มอเตอร์เปรียบเทียบซ้าย"
                  value={selected}
                  onChange={(e) => {
                    const next = e.target.value as MotorId
                    if (next === comparison) setComparison(selected)
                    setSelected(next)
                    setPart(null)
                  }}
                >
                  {MOTOR_TYPES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.short}
                    </option>
                  ))}
                </select>
              </label>
              <span>↔</span>
              <label>
                โมเดลขวา
                <select
                  aria-label="มอเตอร์เปรียบเทียบขวา"
                  value={comparison}
                  onChange={(e) => {
                    const next = e.target.value as MotorId
                    if (next === selected) setSelected(comparison)
                    setComparison(next)
                    setPart(null)
                  }}
                >
                  {MOTOR_TYPES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.short}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {display === 'compare' ? (
            <Comparison left={type} right={other} />
          ) : (
            <section className="motors-principle">
              <small>
                {display === 'gallery'
                  ? 'WHAT TO LOOK FOR'
                  : 'CURRENT STRUCTURE'}
              </small>
              <h3>
                {display === 'gallery' ? 'เริ่มดูจากสิ่งที่อยู่บนโรเตอร์' : type.short}
              </h3>
              <p>
                {display === 'gallery'
                  ? 'บางชนิดใช้แม่เหล็ก บางชนิดมีขดลวดหรือกรงตัวนำ และบางชนิดใช้โรเตอร์เหล็กที่มีขั้วหรือช่องกั้นฟลักซ์ เลือกโมเดลเพื่อหมุนดูรายละเอียดหรือเปรียบเทียบคู่กัน'
                  : type.distinction}
              </p>
            </section>
          )}
        </div>
        <aside className="motors-inspector">
          {display === 'gallery' ? (
            <>
              <small>HOW TO READ A MOTOR</small>
              <h3>เริ่มจาก 3 จุดนี้</h3>
              <p>เลือกโมเดลด้านซ้ายหรือการ์ดด้านล่างเพื่อดูภายในแบบใกล้ ๆ</p>
              <dl>
                <div>
                  <dt>01 / โรเตอร์มีอะไรอยู่</dt>
                  <dd>
                    แม่เหล็ก ขดลวด กรงตัวนำ หรือเหล็กที่มีช่องกั้นฟลักซ์
                    แต่ละแบบสร้างสนามและแรงบิดต่างกัน
                  </dd>
                </div>
                <div>
                  <dt>02 / กระแสเข้าส่วนหมุนอย่างไร</dt>
                  <dd>
                    แปรงและคอมมิวเตเตอร์, slip rings, การเหนี่ยวนำ
                    หรือไม่ต้องจ่ายกระแสให้โรเตอร์
                  </dd>
                </div>
                <div>
                  <dt>03 / ส่วนไหนหมุน</dt>
                  <dd>
                    โรเตอร์ด้านใน ดรัมด้านนอก หรือจาน Axial-flux แล้วลองเปิดเปรียบเทียบ 2
                    แบบ
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <>
              <small>INSIDE THE MOTOR</small>
              <h3>{inspected.short}</h3>
              {part && (
                <div className="motors-picked" role="status">
                  {PART_LABELS[part]}
                </div>
              )}
              <p>{inspected.name}</p>
              <dl>
                <div>
                  <dt>โรเตอร์ / ส่วนหมุน</dt>
                  <dd>{inspected.rotor}</dd>
                </div>
                <div>
                  <dt>สเตเตอร์ / ส่วนอยู่กับที่</dt>
                  <dd>{inspected.stator}</dd>
                </div>
                <div>
                  <dt>สนามและแรงบิดเกิดอย่างไร</dt>
                  <dd>{inspected.excitation}</dd>
                </div>
                <div>
                  <dt>วิธีขับ</dt>
                  <dd>{inspected.control}</dd>
                </div>
                <div>
                  <dt>ตัวอย่างการใช้งาน</dt>
                  <dd>{inspected.use}</dd>
                </div>
                <div>
                  <dt>สิ่งที่ต้องดูแล</dt>
                  <dd>{inspected.service}</dd>
                </div>
              </dl>
            </>
          )}
          <div className="motors-material-key">
            <span>
              <i style={{ background: '#bd655c' }} />
              แม่เหล็ก N
            </span>
            <span>
              <i style={{ background: '#5d91b0' }} />
              แม่เหล็ก S
            </span>
            <span>
              <i style={{ background: '#c58a54' }} />
              ทองแดง / ตัวนำ
            </span>
            <span>
              <i style={{ background: '#71828a' }} />
              เหล็ก / โลหะ
            </span>
          </div>
          <p className="motors-hint">
            สี N/S ใช้กับแม่เหล็กถาวรเท่านั้น วงสีเขียวเป็นตัวชี้เพื่อการสอน
            ไม่ใช่ผลคำนวณเส้นฟลักซ์จริง{' '}
            {inspected.id === 'induction'
              ? 'ตัวอย่าง IM ใช้ slip คงที่ 3% ไม่ใช่ผลคำนวณแรงบิด/โหลด'
              : ''}
          </p>
        </aside>
      </div>
      <section className="motors-catalog">
        <div className="motors-catalog-heading">
          <div>
            <small>CHOOSE A STRUCTURE</small>
            <h3>เลือกประเภทที่ต้องการเปิดดู</h3>
          </div>
          <span>
            {
              MOTOR_TYPES.filter((m) => filter === 'all' || m.family === filter)
                .length
            }{' '}
            โครงสร้าง
          </span>
        </div>
        <div className="motors-filters">
          <button
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            ทั้งหมด
          </button>
          {MOTOR_FAMILIES.map((f) => (
            <button
              key={f.id}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="motors-cards">
          {MOTOR_TYPES.filter(
            (m) => filter === 'all' || m.family === filter,
          ).map((m, i) => (
            <button
              key={m.id}
              className="motors-card"
              aria-pressed={selected === m.id && display !== 'gallery'}
              onClick={() => choose(m.id)}
              style={{ '--motor': m.color } as CSSProperties}
            >
              <MotorSketch type={m} />
              <div>
                <small>
                  {String(i + 1).padStart(2, '0')} /{' '}
                  {MOTOR_FAMILIES.find((f) => f.id === m.family)!.label}
                </small>
                <h4>{m.short}</h4>
                <p>{m.subtitle}</p>
                <span>เปิดโครงสร้าง 3D ↗</span>
              </div>
            </button>
          ))}
        </div>
      </section>
      <details className="motors-taxonomy">
        <summary>
          ทำไม Hub, BLDC, PMSM และ Axial-flux จึงไม่ใช่การแบ่งประเภทแบบเดียวกัน
        </summary>
        <p>
          Hub / mid-drive บอกตำแหน่งติดตั้ง · inner/outer rotor บอกส่วนที่หมุน ·
          radial/axial flux บอกทิศฟลักซ์ ส่วน PM, induction และ reluctance
          อธิบายหลักการสร้างสนาม/แรงบิด BLDC กับ PMSM มีโครงสร้างแม่เหล็กถาวรที่เกี่ยวข้องกัน
          แต่ชื่อมักสะท้อน back-EMF และวิธีขับ; IPM กับ PMa-SynRM ก็อาจคาบเกี่ยวกันได้
          รายการนี้จึงเป็น 11 โครงสร้างสำหรับเรียนเปรียบเทียบ
          ไม่ใช่การอ้างว่ามอเตอร์ทุกแบบในโลกมีเพียง 11 ชนิด
        </p>
      </details>
      <footer className="motors-footnote">
        โมเดลสร้างขึ้นใหม่ด้วย Three.js เพื่ออธิบายโครงสร้าง รูปทรงช่อง จำนวนขั้ว
        การหมุนและการเน้นเฟสเป็นตัวอย่าง ไม่ใช่แบบผลิต ผล FEM หรือข้อมูลพิกัดของรถรุ่นใด
      </footer>
    </div>
  )
}
function Comparison({ left, right }: { left: MotorType; right: MotorType }) {
  const rows: [string, string, string][] = [
    ['โรเตอร์', left.rotor, right.rotor],
    ['สเตเตอร์', left.stator, right.stator],
    ['แม่เหล็กถาวร', left.magnets ? 'มี' : 'ไม่มี', right.magnets ? 'มี' : 'ไม่มี'],
    [
      'ขดลวดโรเตอร์',
      left.rotorWinding ? 'มี' : 'ไม่มี',
      right.rotorWinding ? 'มี' : 'ไม่มี',
    ],
    [
      'แปรงสัมผัสในตัวอย่าง',
      left.brushes ? 'มี' : 'ไม่มี',
      right.brushes ? 'มี' : 'ไม่มี',
    ],
    ['หลักการสร้างสนาม', left.excitation, right.excitation],
    ['วิธีขับ', left.control, right.control],
    ['จุดสังเกต', left.distinction, right.distinction],
  ]
  return (
    <div className="motors-comparison">
      <table>
        <caption>เปรียบเทียบโครงสร้างและหลักการ</caption>
        <thead>
          <tr>
            <th>หัวข้อ</th>
            <th>{left.short}</th>
            <th>{right.short}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([title, a, b]) => (
            <tr key={title}>
              <th scope="row">{title}</th>
              <td>{a}</td>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function MotorSketch({ type }: { type: MotorType }) {
  const barrier = ['ipm', 'pma-synrm', 'synrm'].includes(type.id)
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="#162c36"
        stroke="#506874"
        strokeWidth="5"
      />
      {type.geometry === 'axial' ? (
        <>
          <ellipse
            cx="50"
            cy="36"
            rx="33"
            ry="15"
            fill="none"
            stroke="#7c909c"
            strokeWidth="5"
          />
          <ellipse
            cx="50"
            cy="51"
            rx="33"
            ry="15"
            fill="none"
            stroke="#c18c5b"
            strokeWidth="8"
          />
          <ellipse
            cx="50"
            cy="66"
            rx="33"
            ry="15"
            fill="none"
            stroke="#799bad"
            strokeWidth="5"
          />
        </>
      ) : (
        <>
          {Array.from({ length: type.id === 'srm' ? 6 : 12 }, (_, i) => {
            const a = (i * 360) / (type.id === 'srm' ? 6 : 12)
            return (
              <rect
                key={i}
                x="46"
                y="14"
                width="8"
                height="13"
                rx="2"
                fill={type.id === 'pmdc' ? '#a65e58' : '#ba885a'}
                transform={`rotate(${a} 50 50)`}
              />
            )
          })}
          <circle cx="50" cy="50" r="23" fill="#566c78" />
          {barrier
            ? Array.from({ length: 4 }, (_, i) => (
                <g key={i} transform={`rotate(${i * 90} 50 50)`}>
                  {type.id === 'ipm' ? (
                    <path
                      d="m40 34 10 6 10-6"
                      fill="none"
                      stroke="#b86a60"
                      strokeWidth="4"
                    />
                  ) : (
                    <>
                      <path
                        d="M35 37q15-12 30 0M38 43q12-8 24 0"
                        fill="none"
                        stroke="#152c37"
                        strokeWidth="3"
                      />
                      {type.magnets && (
                        <path d="M43 33h14" stroke="#b86a60" strokeWidth="3" />
                      )}
                    </>
                  )}
                </g>
              ))
            : Array.from({ length: type.id === 'srm' ? 4 : 8 }, (_, i) => (
                <rect
                  key={i}
                  x="46"
                  y="27"
                  width="8"
                  height={type.id === 'srm' ? 14 : 7}
                  fill={
                    type.id === 'induction'
                      ? '#bbc7cc'
                      : type.id === 'eesm' || type.id === 'series-dc'
                        ? '#c28b58'
                        : type.magnets
                          ? i % 2
                            ? '#558eaa'
                            : '#b5665e'
                          : '#c28b58'
                  }
                  transform={`rotate(${(i * 360) / (type.id === 'srm' ? 4 : 8)} 50 50)`}
                />
              ))}
          <circle cx="50" cy="50" r="6" fill="#afbdc4" />
          {type.brushes && (
            <path d="M18 50h10m44 0h10" stroke="#bba16b" strokeWidth="6" />
          )}
        </>
      )}
    </svg>
  )
}
