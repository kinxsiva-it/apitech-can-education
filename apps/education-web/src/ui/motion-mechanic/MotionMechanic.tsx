import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { CSSProperties } from 'react'
import {
  createEngineReadouts,
  DEFAULT_ENGINE,
  ENGINE,
  engineSample,
  STROKES,
  wrap,
} from '../../simulator/engine/fourStroke'
import type {
  EngineClock,
  EngineReadouts,
  EngineSettings,
} from '../../simulator/engine/fourStroke'
import type { EngineView } from './EngineScene'
import type { SensorId } from './sensors'
import {
  EventReadout,
  KinematicReadout,
  SensorPanel,
  StageReadout,
  TimingDiagram,
} from './EngineReadouts'
import './mechanic.css'

const Scene = memo(lazy(() => import('./EngineScene')))
const views: { id: EngineView; label: string }[] = [
  { id: 'assembly', label: 'ทั้งระบบ' },
  { id: 'front', label: 'ด้านหน้า' },
  { id: 'combustion', label: 'ห้องเผาไหม้' },
  { id: 'timing', label: 'ชุดราวลิ้น' },
  { id: 'fuel', label: 'ระบบเชื้อเพลิง' },
]
export function MotionMechanic() {
  const [settings, setSettings] = useState<EngineSettings>({
    ...DEFAULT_ENGINE,
  })
  const [playing, setPlaying] = useState(
    () => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )
  const [playback, setPlayback] = useState(0.01),
    [cutaway, setCutaway] = useState(true),
    [labels, setLabels] = useState(true)
  const [view, setView] = useState<EngineView>('assembly'),
    [selected, setSelected] = useState<SensorId>('tps'),
    [revision, setRevision] = useState(0)
  const [cameraRevision, setCameraRevision] = useState(0)
  const [notice, setNotice] = useState(''),
    [readouts] = useState(createEngineReadouts)
  const clock = useRef<EngineClock>({ angle: 90, physicalSeconds: 0 }),
    stage = useRef<HTMLDivElement>(null)
  const reference = useMemo(() => engineSample(90, settings), [settings])
  useEffect(
    () => readouts.publish(engineSample(clock.current.angle, settings)),
    [readouts, settings, revision],
  )
  const change = (key: keyof EngineSettings, value: number) =>
    setSettings((current) => ({ ...current, [key]: value }))
  const seek = useCallback((angle: number) => {
    clock.current = {
      ...clock.current,
      angle: wrap(Number.isFinite(angle) ? angle : 0),
      held: true,
    }
    setPlaying(false)
    setRevision((n) => n + 1)
  }, [])
  const select = useCallback((id: SensorId) => {
    setSelected(id)
    setView('sensor')
  }, [])
  function togglePlaying() {
    clock.current = { ...clock.current, held: playing }
    setPlaying(!playing)
  }
  function reset() {
    setSettings({ ...DEFAULT_ENGINE })
    setPlaying(false)
    setPlayback(0.01)
    setView('assembly')
    setCutaway(true)
    setLabels(true)
    setSelected('tps')
    clock.current = { angle: 90, physicalSeconds: 0, held: true }
    setRevision((n) => n + 1)
    setCameraRevision((n) => n + 1)
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await stage.current?.requestFullscreen()
    } catch {
      setNotice('เปิดเต็มหน้าจอไม่ได้ สามารถหมุนและซูมโมเดลในพื้นที่ปัจจุบันได้')
    }
  }
  function control(
    key: keyof EngineSettings,
    label: string,
    min: number,
    max: number,
    step: number,
    unit: string,
  ) {
    return (
      <label className="mechanic-control">
        <span>
          {label}
          <output>
            {settings[key].toFixed(step < 1 ? 2 : 0)} <em>{unit}</em>
          </output>
        </span>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={step}
          value={settings[key]}
          onChange={(e) => change(key, Number(e.target.value))}
        />
      </label>
    )
  }
  return (
    <div className="mechanic">
      <header className="mechanic-heading">
        <div>
          <div className="mechanic-eyebrow">
            <i />
            MOTION OF MECHANIC / ENGINE ANATOMY
          </div>
          <h2>
            เข้าใจเครื่องยนต์ <em>ทีละองศา</em>
          </h2>
          <p>
            ตามการเคลื่อนที่ของกลไก อ่านสัญญาณเซนเซอร์
            และเชื่อมทุกจังหวะเข้ากับการฉีดและจุดระเบิด
          </p>
        </div>
        <div className="mechanic-spec">
          <strong>
            720<span>°</span>
          </strong>
          <small>
            ONE ENGINE CYCLE
            <br />
            TWO CRANK REVOLUTIONS
          </small>
        </div>
      </header>
      <div className="mechanic-layout">
        <div className="mechanic-main">
          <div
            className="mechanic-stage"
            ref={stage}
            aria-label="เครื่องยนต์หัวฉีด 4 จังหวะสามมิติ"
          >
            <div className="mechanic-stage-heading">
              <span>
                SINGLE CYLINDER / PORT EFI
                <small>SOHC · WATER COOLED · PROCEDURAL THREE.JS</small>
              </span>
              <button
                onClick={() => void fullscreen()}
                aria-label="เต็มหน้าจอเครื่องยนต์"
              >
                ⛶
              </button>
            </div>
            <div className="mechanic-viewport">
              <Suspense
                fallback={
                  <div className="mechanic-fallback">
                    กำลังประกอบกลไกเครื่องยนต์…
                  </div>
                }
              >
                <Scene
                  settings={settings}
                  clock={clock}
                  readouts={readouts}
                  playing={playing}
                  playback={playback}
                  revision={revision}
                  cameraRevision={cameraRevision}
                  cutaway={cutaway}
                  labels={labels}
                  selected={selected}
                  view={view}
                  onSensor={select}
                />
              </Suspense>
            </div>
            <StageReadout store={readouts} />
            <div className="mechanic-stage-tools">
              <div>
                <button aria-pressed={cutaway} onClick={() => setCutaway(true)}>
                  เปิดดูภายใน
                </button>
                <button
                  aria-pressed={!cutaway}
                  onClick={() => setCutaway(false)}
                >
                  ประกอบครบ
                </button>
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={labels}
                  onChange={(e) => setLabels(e.target.checked)}
                />{' '}
                ตำแหน่งเซนเซอร์
              </label>
            </div>
            <div className="mechanic-camera">
              {views.map((item) => (
                <button
                  key={item.id}
                  aria-pressed={view === item.id}
                  onClick={() => {
                    setView(item.id)
                    setCameraRevision((n) => n + 1)
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="mechanic-stage-hint">
              ลากหมุน · เลื่อนซูม · คลิกป้ายหรือชิ้นเซนเซอร์
            </span>
          </div>
          {notice && (
            <p role="status" className="mechanic-note">
              {notice}
            </p>
          )}
          <KinematicReadout store={readouts} />
          <div className="mechanic-transport">
            <button
              className="mechanic-play"
              onClick={togglePlaying}
              aria-pressed={playing}
            >
              {playing ? 'Ⅱ หยุดภาพ' : '▶ เล่นต่อ'}
            </button>
            <button onClick={() => seek(clock.current.angle + 1)}>+1°</button>
            <button onClick={() => seek(clock.current.angle + 10)}>+10°</button>
            <label>
              ความเร็วภาพ
              <select
                aria-label="ความเร็วอนิเมชัน"
                value={playback}
                onChange={(e) => setPlayback(Number(e.target.value))}
              >
                <option value="0.0025">×0.0025 · ละเอียด</option>
                <option value="0.005">×0.005 · ช้ามาก</option>
                <option value="0.01">×0.01 · เพื่อการสอน</option>
                <option value="0.025">×0.025 · ต่อเนื่อง</option>
                <option value="0.05">×0.05 · เร็ว</option>
              </select>
            </label>
            <button onClick={reset} aria-label="คืนค่าเครื่องยนต์">
              ↺
            </button>
          </div>
          <CycleScrubber readouts={readouts} onSeek={seek} />
          <div className="mechanic-strokes">
            {STROKES.map((stroke, index) => (
              <button
                key={stroke.id}
                onClick={() => seek(stroke.angle)}
                style={{ '--stroke': stroke.color } as CSSProperties}
              >
                <small>
                  0{index + 1} / {stroke.english}
                </small>
                <strong>{stroke.name}</strong>
                <span>{stroke.explanation}</span>
              </button>
            ))}
          </div>
          <div className="mechanic-controls">
            <section className="mechanic-card">
              <div className="mechanic-card-heading">
                <div>
                  <small>ENGINE OPERATING POINT</small>
                  <h3>กำหนดสภาวะเครื่องยนต์</h3>
                </div>
                <i className="mechanic-status-dot" />
              </div>
              {control('rpm', 'รอบเครื่องยนต์', 600, 9000, 100, 'RPM')}
              {control('throttle', 'ตำแหน่งลิ้นเร่ง', 0, 100, 1, '%')}
              <div className="mechanic-load">
                <span>
                  MAP{' '}
                  <b>
                    {reference.op.mapKpa.toFixed(1)} <em>kPa abs</em>
                  </b>
                </span>
                <span>
                  λ → AFR{' '}
                  <b>
                    {reference.op.lambda.toFixed(2)}{' '}
                    <em>→ {reference.op.afr.toFixed(2)}:1</em>
                  </b>
                </span>
              </div>
              {control('lambdaTarget', 'เป้าหมายแลมบ์ดา', 0.75, 1.25, 0.01, 'λ')}
              {control('iatC', 'อุณหภูมิไอดี IAT', -10, 60, 1, '°C')}
              {control('ectC', 'อุณหภูมิน้ำ ECT', 0, 110, 1, '°C')}
              <p className="mechanic-note">
                RPM คือรอบสำหรับคำนวณเวลาไฟฟ้า ความเร็วภาพปรับแยกเพื่อให้สังเกตทัน · เมื่อ ECT
                ต่ำ ตัวอย่างจะเพิ่มน้ำมันช่วงเครื่องเย็น ทำให้ λ ต่ำกว่าเป้าหมาย
              </p>
            </section>
            <section className="mechanic-card">
              <div className="mechanic-card-heading">
                <div>
                  <small>ECU / ACTUATOR TIMING</small>
                  <h3>หัวฉีดและคอยล์จุดระเบิด</h3>
                </div>
              </div>
              {control('advanceDeg', 'ไฟจุดระเบิดล่วงหน้า', 0, 40, 1, '° BTDC')}
              {control('dwellMs', 'เวลาชาร์จคอยล์', 1, 5, 0.1, 'ms')}
              <div className="mechanic-injection-mode">
                <button
                  aria-pressed={settings.injectionEndDeg === 120}
                  onClick={() => change('injectionEndDeg', 120)}
                >
                  ฉีดช่วงไอดี
                </button>
                <button
                  aria-pressed={settings.injectionEndDeg === 700}
                  onClick={() => change('injectionEndDeg', 700)}
                >
                  ฉีดก่อนวาล์วเปิด
                </button>
              </div>
              {control('injectionEndDeg', 'สิ้นสุดการฉีด EOI', 0, 719, 1, '° CA')}
              <button
                className="mechanic-jump-event"
                onClick={() => seek(reference.op.sparkDeg)}
              >
                หยุดตรงองศาจุดระเบิด ↗
              </button>
              <button
                className="mechanic-jump-event"
                onClick={() =>
                  seek(wrap(reference.op.flowStart + reference.op.flowDeg / 2))
                }
              >
                หยุดดูหัวฉีดขณะไหล ↗
              </button>
            </section>
          </div>
        </div>
        <aside className="mechanic-aside" aria-label="เนื้อหาประกอบการสอน">
          <section className="mechanic-card">
            <div className="mechanic-card-heading"><small>ECU / TIMING</small></div>
            <h3>องศาและเวลา</h3>
            <p className="mechanic-note">องศาเพลาข้อเหวี่ยง = RPM × เวลา (ms) × 0.006</p>
            <EventReadout sample={reference} />
          </section>
        </aside>
      </div>
      <TimingDiagram store={readouts} reference={reference} onSeek={seek} />
      <SensorPanel store={readouts} selected={selected} onSelect={select} />
      <section className="mechanic-method">
        <div>
          <small>01 / SENSE</small>
          <h3>รับข้อมูล</h3>
          <p>
            TPS บอกลิ้นเร่ง · MAP และ IAT บอกสภาวะอากาศ · ECT บอกความร้อน · CKP และ
            CMP บอกองศาและเฟส
          </p>
        </div>
        <div>
          <small>02 / CALCULATE</small>
          <h3>คำนวณตามมุมและเวลา</h3>
          <p>
            ประมาณมวลอากาศ → กำหนดน้ำมัน → ชดเชย dead time หัวฉีด · แปลง dwell จาก
            ms เป็นองศาตาม RPM
          </p>
        </div>
        <div>
          <small>03 / ACTUATE</small>
          <h3>ฉีด แล้วจุดระเบิด</h3>
          <p>
            หัวฉีดพ่นในพอร์ตไอดี · คอยล์ตัดกระแสที่องศา BTDC · O₂ อ่านผลไอเสีย ไม่ได้วัด AFR
            ภายในกระบอกสูบโดยตรง
          </p>
        </div>
      </section>
      <footer className="mechanic-assumptions">
        <strong>แบบจำลองสำหรับการเรียนการสอน</strong>
        <p>
          เครื่องยนต์ตัวอย่าง {ENGINE.boreMm} × {ENGINE.strokeMm} mm · ก้านสูบ{' '}
          {ENGINE.rodMm} mm · {reference.piston.sweptCc.toFixed(1)} cc · CR{' '}
          {ENGINE.compressionRatio}:1 · หัวฉีด {ENGINE.injectorCcMin} cc/min ที่ ΔP
          คงที่ · ฐาน AFR เบนซิน {ENGINE.stoich}:1 ค่าจังหวะ
          เซนเซอร์และการชดเชยเป็นชุดตัวอย่าง ไม่ใช่ค่าจูนรถจริง
          ภาพสีแก๊ส/ประกายไฟขยายเพื่อสังเกต ไม่มีการคำนวณ CFD, แรงบิด, knock หรือ
          closed-loop lambda
        </p>
      </footer>
    </div>
  )
}

function CycleScrubber({
  readouts,
  onSeek,
}: {
  readouts: EngineReadouts
  onSeek(angle: number): void
}) {
  const sample = useSyncExternalStore(
    readouts.subscribe,
    readouts.getSnapshot,
    readouts.getSnapshot,
  )
  return (
    <label className="mechanic-scrubber">
      <span>
        เลื่อนเพลาข้อเหวี่ยง{' '}
        <output>
          {sample.cycle.toFixed(1)}° <em>/ 720°</em>
        </output>
      </span>
      <input
        aria-label="องศาเพลาข้อเหวี่ยง"
        type="range"
        min="0"
        max="719.9"
        step="0.1"
        value={sample.cycle}
        onChange={(e) => onSeek(Number(e.target.value))}
      />
      <small>
        <span>TDC · 0°</span>
        <span>BDC · 180°</span>
        <span>FIRING TDC · 360°</span>
        <span>BDC · 540°</span>
        <span>720°</span>
      </small>
    </label>
  )
}
