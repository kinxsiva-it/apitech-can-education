import { lazy, memo, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { LabIcon } from '../shared/icons/LabIcon'
import { assemblyLabel } from './model'
import { LION_EV } from './lion/installation'
import type { Presentation } from './model'
import { createTelemetryStore } from './telemetryStore'
import { EnergyStatus, MotionReadout, PhaseReadout } from './TelemetryReadouts'
import type { DriveMode } from './motion'
import type { CameraView } from './ProceduralScene'
import { SUBSYSTEM_ORDER } from './explodedLayout'
import { createMotorParameterSets, MOTOR_DISPLAY_TIME_SCALE, motorThrottle } from '../../simulator/motor/motorLesson'
import type { MotorInstallation, MotorParameters } from '../../simulator/motor/motorLesson'
import { MotorParametersPanel, MotorPhasePanel, MotorSelectionPanel, MotorSpeedNote } from './MotorLessonPanel'
import { usePackSession } from './bms/usePackSession'
import { BmsTabs,BmsHeader } from './bms/BmsNavigation'
import type {BmsPage} from './bms/BmsNavigation'
import { BmsRuntime, BmsControls, BmsReadouts, BmsBalanceLesson } from './bms/BmsPanels'
import { createControllerStore } from '../../simulator/motor/controllerLesson'
import { ControllerControls, ControllerReadouts } from './controller/ControllerPanels'
import { useBatteryLibrary } from './battery-library/BatteryLibrary'
import { startFieldLab, type FieldLab, type FieldPage } from '../../simulator/motor/magneticLesson'
import { FieldControls, FieldHud, FieldNotes, FieldTabs } from './magnetic-lab/FieldPanels'
import './explorer-v2.css'

const Scene = memo(lazy(() => import('./ProceduralScene')))
const MotorLibrary = lazy(() => import('./motor-library/MotorLibrary').then(module => ({ default: module.MotorLibrary })))
const modes: { id: DriveMode; number: string; label: string; detail: string }[] = [
  { id: 'drive', number: '01', label: 'ขับเคลื่อน', detail: 'แบตเตอรี่จ่ายพลังงานให้มอเตอร์' },
  { id: 'regen', number: '02', label: 'คืนพลังงาน', detail: 'ชะลอล้อและแสดงทิศทางพลังงานกลับ' },
  { id: 'charge', number: '03', label: 'ชาร์จแบตเตอรี่', detail: 'จอดล้อและรับพลังงานจากชุดชาร์จ' },
]
const descriptions: Record<string, string> = {
  bms: 'เปรียบเทียบแรงดันสูงสุดและต่ำสุดของกลุ่มเซลล์ ค่ายิ่งใกล้ศูนย์ แรงดันแต่ละกลุ่มยิ่งใกล้กัน',
  inverter: 'เปรียบเทียบกระแส Square Wave และ Sine Wave ที่ค่า RMS เท่ากัน สังเกตยอดคลื่นและการเปลี่ยนเฟส',
  motor: 'Hub Motor และ Mid-drive มีแบตเตอรี่และตัวควบคุมแยกกัน เลือกมอเตอร์เพื่อปรับค่าแต่ละชุดได้อิสระ',
  vcu: 'VCU รับข้อมูลจากส่วนต่าง ๆ เพื่อประสานการทำงานของระบบขับเคลื่อน',
  wiring: 'สายกำลังนำกระแสไฟฟ้า ส่วนสาย CAN ใช้รับส่งข้อมูลระหว่างชุดควบคุม',
  protection: 'ฟิวส์และคอนแทคเตอร์ประกอบเส้นทางป้องกันและตัดต่อพลังงาน',
  charging: 'พอร์ตและชุดชาร์จส่งพลังงานเข้าสู่แบตเตอรี่ในโหมดจอด',
  controls: 'คันเร่งและหน้าจอเป็นจุดเชื่อมต่อระหว่างผู้ขับกับระบบควบคุม',
  current: 'เซนเซอร์กระแสในเส้นทาง DC ของอินเวอร์เตอร์ ส่งข้อมูลกลับไปยัง BMS',
  chassis: 'โครงถัก สวิงอาร์ม โช้คหน้าและสปริงหลัง พร้อมตัวถังและเบาะที่ขึ้นรูปด้วย geometry',
  wheels: 'ล้อสร้างจากยาง ดอกยาง ขอบล้อ ก้านล้อ จานเบรกเจาะรู และคาลิเปอร์ที่แยกกัน',
}

export function EvSystemExplorerV2() {
  const [mode, setMode] = useState<DriveMode>('drive')
  const [playing, setPlaying] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const [throttle, setThrottle] = useState(38), [playback, setPlayback] = useState(0.25)
  const [presentation, setPresentation] = useState<Presentation>('assembled')
  const [view, setView] = useState<CameraView>('hero'), [focus, setFocus] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [reset, setReset] = useState(0)
  const [cameraRevision, setCameraRevision] = useState(0)
  const [telemetry] = useState(createTelemetryStore), [notice, setNotice] = useState('')
  const bmsStore=usePackSession()
  const [bmsPage,setBmsPage]=useState<BmsPage>('overview')
  const [standaloneController] = useState(() => createControllerStore())
  const [lesson, setLesson] = useState<FieldLab | null>(null)
  const controllerStore = lesson?.store ?? standaloneController
  const lab = focus === 'motor' ? lesson : null
  const [motorLibrary, setMotorLibrary] = useState(false)
  const [batteryLibrary, setBatteryLibrary] = useState(false)
  const isOverview = focus === null
  const isExplodedOverview = isOverview && presentation === 'exploded'
  const studying = focus === 'battery'
  const overviewOrbit = playing && view === 'hero' && presentation !== 'exploded'
  const [motorParameterSets, setMotorParameterSets] = useState(createMotorParameterSets)
  const [motorDetail, setMotorDetail] = useState<MotorInstallation | null>(null)
  const motorParameters = motorParameterSets[motorDetail ?? 'hub']
  const setMotorParameters = (next: MotorParameters) => { if (motorDetail) setMotorParameterSets(previous => ({ ...previous, [motorDetail]: next })) }
  const [motorInspection, setMotorInspection] = useState('')
  const stage = useRef<HTMLElement>(null)
  const overviewState = useRef<{ presentation: Presentation; view: CameraView }>({ presentation: 'assembled', view: 'hero' })
  const onTelemetry = telemetry.publish
  const parts = LION_EV.parts
  const assemblies = useMemo(() => SUBSYSTEM_ORDER.filter(id => parts.some(part => part.systemGroup === id)), [parts])
  const openSubsystem = useCallback((id: string, partName: string | null = null) => {
    setLesson(null); setMotorDetail(null); setMotorInspection('')
    if(id==='bms')setBmsPage('overview')
    if (!focus) overviewState.current = { presentation, view }
    setFocus(id); setMotorLibrary(false); setBatteryLibrary(false); setSelected(partName); setView('hero'); setPresentation('assembled')
  }, [focus, presentation, view])
  const battery=useBatteryLibrary(studying,batteryLibrary,setBatteryLibrary,()=>{openSubsystem('bms');setBmsPage('balance')},bmsStore)
  const selectPart = useCallback((name: string) => {
    const part = LION_EV.parts.find(item => item.name === name)
    if (!part) return
    if (!focus || focus !== part.systemGroup) openSubsystem(part.systemGroup, name)
    else setSelected(name)
  }, [focus, openSubsystem])
  const returnToOverview = useCallback(() => {
    setLesson(null); setMotorDetail(null); setMotorInspection('')
    setMotorLibrary(false); setBatteryLibrary(false)
    setFocus(null); setSelected(null)
    setPresentation(overviewState.current.presentation); setView(overviewState.current.view)
  }, [])
  const selectedPart = parts.find(part => part.name === selected)
  const resetScene = () => {
    setLesson(null); standaloneController.reset(); bmsStore.reset(); setMotorParameterSets(createMotorParameterSets()); setMotorDetail(null); setMotorInspection('')
    setMotorLibrary(false); setBatteryLibrary(false)
    overviewState.current = { presentation: 'assembled', view: 'hero' }
    setMode('drive'); setThrottle(38); setPlayback(0.25); setView('hero'); setPresentation('assembled')
    setFocus(null); setSelected(null)
    setPlaying(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches); setReset(value => value + 1)
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (stage.current?.requestFullscreen) await stage.current.requestFullscreen()
      else setNotice('Browser นี้ไม่รองรับเต็มหน้าจอ ใช้มุมมองปัจจุบันได้ตามปกติ')
    } catch { setNotice('เปิดเต็มหน้าจอไม่ได้ กรุณาใช้มุมมองปัจจุบัน') }
  }
  const flow = mode === 'charge' ? ['พอร์ตชาร์จ', 'ชุดชาร์จ', 'แบตเตอรี่', 'BMS'] : mode === 'regen' ? ['มอเตอร์', 'อินเวอร์เตอร์', 'คอนแทคเตอร์', 'แบตเตอรี่'] : ['แบตเตอรี่', 'ชุดป้องกัน', 'อินเวอร์เตอร์', 'มอเตอร์']
  const displayedThrottle = focus === 'motor' ? motorThrottle(motorParameters) : throttle
  const changeThrottle = (value: number) => {
    if (focus === 'motor') setMotorParameters({ ...motorParameters, throttleVoltage: motorParameters.throttleMin + value / 100 * (motorParameters.throttleMax - motorParameters.throttleMin) })
    else setThrottle(value)
  }
  const openMotorDetail = (id: MotorInstallation) => { if (motorDetail !== id) { setMotorDetail(id); setMotorInspection(''); setView('hero') } }
  function revealFieldStage() {
    const target = stage.current
    if (target && target.getBoundingClientRect().top < 0) target.scrollIntoView({ block: 'start' })
  }
  function studyField(page: FieldPage) {
    revealFieldStage()
    if (!motorDetail) return
    const next = lab ?? startFieldLab(motorDetail, motorParameters, playing)
    setLesson({ ...next, page })
    setView('side')
  }
  function showController() {
    revealFieldStage()
    controllerStore.play(false)
    setFocus('inverter')
    setView('hero')
  }
  function leaveField() {
    setLesson(null)
    setView('hero')
  }
  if (focus === 'motor' && motorLibrary) return <Suspense fallback={<p role="status">กำลังเปิดคลังประเภทมอเตอร์…</p>}><MotorLibrary onBack={returnToOverview} onInstalled={() => setMotorLibrary(false)} /></Suspense>

  return <div className={`ev2 ev2--${mode}${focus === 'bms' ? ' ev2--bms' : focus === 'inverter' ? ' ev2--controller' : ''}`}>
    <BmsRuntime store={bmsStore} enabled={focus==='bms'||!!battery?.live} />
    {battery?.tabs}
    {focus==='bms'&&<BmsTabs page={bmsPage} onChange={setBmsPage}/>}
    <div className={`ev2-layout${isOverview ? ' ev2-layout--overview' : ''}`}>
      <div className="ev2-main">
        <section className={`ev2-stage${isOverview ? ' ev2-stage--overview' : ''}`} ref={stage} aria-label="พื้นที่โมเดล EV สามมิติ">
          <div className={lab ? 'ev2-scene-frame mf-stage' : 'ev2-scene-frame'}>
            {lab && <FieldHud lab={lab} />}
            {studying && <button className="battery-fullscreen" aria-label="Fullscreen" onClick={() => void fullscreen()}>⛶</button>}
            {isOverview && (
              <div className="ev2-overview-hud">
                <div className="ev2-hud-column">
                  <span className="ev2-model-label ev2-scooter">
                    EV MOTORCYCLE
                    <small>LION EV · SKS Z-II</small>
                  </span>
                  <section className="ev2-flow" aria-label="ทิศทางพลังงานเพื่อการสอน">
                    <div className="ev2-section-label"><span>ENERGY PATH</span></div>
                    <EnergyStatus store={telemetry} mode={mode} />
                    <ol>
                      {flow.map(name => <li key={name}>{name}</li>)}
                    </ol>
                  </section>
                </div>
                <div className="ev2-hud-column ev2-hud-column--right">
                  <span className="ev2-live">
                    <i />{presentation === 'exploded' ? 'EXPLODED' : playing ? 'ANIMATION' : 'PAUSED'} · {parts.length} PARTS
                  </span>
                  {!isExplodedOverview && <PhaseReadout store={telemetry} mode={mode} />}
                </div>
              </div>
            )}
            {!lab && !isOverview && (studying ? battery?.overlay : focus==='bms'?<BmsHeader store={bmsStore} page={bmsPage}/>:  <div className="ev2-stage-top"><span className="ev2-model-label">{focus === 'battery' ? 'BATTERY / 8S2P' : focus === 'inverter' ? 'MOTOR CONTROLLER / SQUARE VS SINE' : focus === 'motor' ? motorDetail === 'hub' ? 'HUB MOTOR' : motorDetail === 'mid' ? 'MID-DRIVE MOTOR' : 'MOTOR / HUB + MID-DRIVE' : 'EV MOTORCYCLE'} <small>{focus === 'battery' ? 'CELL / MODULE / PACK' : focus === 'inverter' ? 'PHASE / HALL / PWM / COMMUTATION' : focus === 'motor' ? 'SEPARATE DRIVE SYSTEMS · INDEPENDENT PARAMETERS' : focus === 'bms' ? 'CELL MONITORING / PROTECTION / BALANCING' : focus ? 'PROCEDURAL SYSTEM MODEL' : 'LION EV · SKS Z-II'}</small></span><span className="ev2-live"><i />{focus === 'battery' ? 'INSTALLED' : focus === 'inverter' ? 'CONTROLLER LAB' : presentation === 'exploded' ? 'EXPLODED' : playing ? 'ANIMATION' : 'PAUSED'} · {focus === 'battery' ? '16 CELLS' : focus === 'inverter' ? 'SQUARE / SINE' : focus === 'motor' ? motorDetail ? '1 MOTOR / 1 BATTERY / 1 CONTROLLER' : '2 MOTORS' : `${parts.length} PARTS`}</span></div>)}
            <div className="ev2-viewport" data-testid="ev-explorer-v2-canvas">
              <Suspense fallback={<div className="ev2-fallback">กำลังสร้างโมเดลสามมิติ…</div>}><Scene model={LION_EV} mode={mode} playing={playing} throttle={throttle} playback={playback}
                  presentation={presentation} view={view} cameraRevision={cameraRevision} focus={focus} selected={selected} power signals={isOverview} quality="auto" orbit={isOverview && overviewOrbit} reset={reset}
                  fieldLab={lab} batteryScene={battery?.scene} controllerStore={controllerStore} bmsStore={bmsStore} motorParameters={motorParameterSets} motorDetail={motorDetail} onMotorFocus={openMotorDetail} onMotorInspect={setMotorInspection} onSelect={selectPart} onOpenSubsystem={openSubsystem} onTelemetry={onTelemetry} /></Suspense>
              {isExplodedOverview && <p className="ev2-gallery-hint">คลิกชิ้นส่วนเพื่อเข้าสำรวจ</p>}
            </div>
            {!studying && (
              <div className="ev2-camera-dock">
                {focus === 'inverter' && (
                  <div className="ev2-pair-labels">
                    <span>01 · SQUARE WAVE</span>
                    <span>02 · SINE WAVE</span>
                  </div>
                )}
                {focus === 'motor' && !motorDetail && (
                  <div className="ev2-pair-labels">
                    <button aria-label="ดูรายละเอียด Hub Motor" onClick={() => openMotorDetail('hub')}>{'01 · HUB MOTOR /\nมอเตอร์ที่ล้อ'}</button>
                    <button aria-label="ดูรายละเอียด Mid-drive" onClick={() => openMotorDetail('mid')}>{'02 · MID-DRIVE /\nมอเตอร์ขับกลาง'}</button>
                  </div>
                )}
                <div className="ev2-viewbar" aria-label="มุมกล้อง">
                  {([['hero', 'มุมสามมิติ'], ['top', 'มุมบน'], ['side', lab ? 'หน้าตัดตรง' : 'ด้านข้าง']] as const).map(([id, label]) => (
                    <button key={id} aria-pressed={view === id} onClick={() => {
                      setView(id)
                      setCameraRevision(value => value + 1)
                    }}>{label}</button>
                  ))}
                  <button className="ev2-square" title="เปิดหรือปิดเต็มหน้าจอ" aria-label="เปิดหรือปิดเต็มหน้าจอ" onClick={() => void fullscreen()}>⛶</button>
                </div>
              </div>
            )}
            {focus && <button className="ev2-back" onClick={returnToOverview}>← กลับภาพรวมระบบ</button>}
            {focus === 'inverter' && lesson && <button className="ev2-motor-library" onClick={() => { controllerStore.play(false); setFocus('motor'); setView('side') }}>← กลับ Magnetic Field Lab</button>}
            {lab && <button className="mf-exit" onClick={leaveField}>← กลับชุดมอเตอร์</button>}
            {focus === 'motor' && !lab && <button className="ev2-motor-library" onClick={() => setMotorLibrary(true)}>สำรวจมอเตอร์ประเภทอื่น ↗</button>}

            {focus === 'motor' && motorDetail && !lab && <button className="ev2-motor-pair-back" onClick={() => { setMotorDetail(null); setMotorInspection(''); setView('hero') }}>← กลับมอเตอร์ทั้งสองชุด</button>}
            {!lab && !studying && <div className="ev2-stage-bottom">{focus && <span><i />{assemblyLabel(focus)}</span>}<small>ลากหมุน · เลื่อนซูม · คลิกเลือกชิ้นส่วน</small></div>}
          </div>
        </section>
        {motorDetail && focus === 'motor' && <FieldTabs lab={lab} change={studyField} close={leaveField} />}
        {lab && <FieldControls lab={lab} change={setLesson} controller={showController} />}
        {notice && <p className="ev2-notice" role="status">{notice}</p>}
        {!lab && !studying && focus !== 'inverter' && focus !== 'bms' && <div className="ev2-presentations" aria-label="ลักษณะการแสดงโมเดล">{([['assembled', '01', 'ประกอบครบ'], ['cutaway', '02', 'เปิดดูภายใน'], ['exploded', '03', 'แยกชิ้นส่วน']] as const).map(([id, number, label]) => <button key={id} aria-pressed={presentation === id} onClick={() => setPresentation(id)}><span>{number}</span>{label}<i>{presentation === id ? '●' : '○'}</i></button>)}</div>}
        {focus === 'inverter' && <ControllerControls store={controllerStore} />}
        {focus === 'bms' && <BmsControls store={bmsStore} page={bmsPage} onPage={setBmsPage} onBattery={()=>openSubsystem('battery')}/>}
        {focus === 'motor' && motorDetail && !lab && <MotorParametersPanel key={motorDetail} parameters={motorParameters} installation={motorDetail} onChange={setMotorParameters} />}
        {!lab && !isExplodedOverview && focus !== 'battery' && focus !== 'inverter' && focus !== 'bms' && (focus !== 'motor' || motorDetail) && (
          <section className="ev2-card ev2-operation" aria-label="ควบคุมการทำงาน">
            <div className="ev2-section-label"><span>OPERATING MODE</span><LabIcon name="activity" /></div>
            <h3>ควบคุมการทำงาน</h3>
            <div className="ev2-mode-list">
              {modes.map(item => (
                <button key={item.id} aria-pressed={mode === item.id} onClick={() => setMode(item.id)}>
                  <span>{item.number}</span>
                  <div><strong>{item.label}</strong><small>{item.detail}</small></div>
                  <i>{mode === item.id ? '●' : '○'}</i>
                </button>
              ))}
            </div>
            <div className="ev2-operation-details">
              <MotionReadout store={telemetry} playback={focus === 'motor' ? playback * MOTOR_DISPLAY_TIME_SCALE : playback} />
              <div className="ev2-operation-inputs">
                <label className="ev2-slider">
                  <span>คันเร่งจำลอง <output>{displayedThrottle}%</output></span>
                  <input aria-label="คันเร่งจำลอง" type="range" min="0" max="100" value={displayedThrottle} disabled={mode !== 'drive'} onChange={event => changeThrottle(Number(event.target.value))} />
                </label>
                <label className="ev2-slider">
                  <span>อัตราการเล่น <output>{playback === 1 ? 'เวลาจำลองปกติ' : 'ชะลอเพื่อการสอน'}</output></span>
                  <input aria-label="อัตราการเล่น" type="range" min="0.1" max="1" step="0.05" value={playback} onChange={event => setPlayback(Number(event.target.value))} />
                </label>
                <div className="ev2-playback">
                  <button className="ev2-play" aria-pressed={playing} onClick={() => setPlaying(value => !value)}>{playing ? 'Ⅱ หยุดภาพ' : '▶ เล่นอนิเมชัน'}</button>
                  <button onClick={resetScene} aria-label="คืนค่าเริ่มต้น" title="คืนค่าเริ่มต้น">↺</button>
                </div>
              </div>
            </div>
            {mode === 'regen' && <p className="ev2-help">เริ่มจากโหมดขับเคลื่อน แล้วสลับคืนพลังงานเพื่อดูการชะลอ การแสดงพลังงานจะหยุดเมื่อล้อหยุด</p>}
            {presentation === 'exploded' && <p className="ev2-help">พักการหมุนขณะดูแยกชิ้นส่วน กลับมุมประกอบหรือเปิดดูภายในเพื่อเล่นต่อ</p>}
          </section>
        )}
        {!isOverview && focus !== 'inverter' && focus !== 'bms' && focus !== 'motor' && focus !== 'battery' && <PhaseReadout store={telemetry} mode={mode} />}
        {lab ? null : studying ? battery?.main : focus === 'inverter' ? <ControllerReadouts store={controllerStore} /> : focus === 'bms' ? <><BmsReadouts store={bmsStore} page={bmsPage}/>{bmsPage==='balance'&&<BmsBalanceLesson store={bmsStore} />}</> : focus === 'motor' ? motorDetail ? <MotorPhasePanel store={telemetry} parameters={motorParameters} installation={motorDetail} mode={mode} playback={playback} /> : <MotorSelectionPanel parameters={motorParameterSets} onSelect={openMotorDetail} playing={playing} onToggle={() => setPlaying(value => !value)} /> : null}
        {!isOverview && <section className="ev2-subsystems"><div className="ev2-section-label"><span>EXPLORE SUBSYSTEMS</span><small>เลือกเพื่อแยกดูและหมุนสำรวจ</small></div><div>{assemblies.map((id, index) => <button key={id} aria-pressed={focus === id} onClick={() => focus === id ? returnToOverview() : openSubsystem(id)}><span>{String(index + 1).padStart(2, '0')}</span>{assemblyLabel(id)}<i>↗</i></button>)}</div></section>}
      </div>
      {focus && (
        <aside className="ev2-aside" aria-label="เนื้อหาประกอบการสอน">
          {studying ? battery?.sidebar : (
            <section className="ev2-card ev2-lesson-note">
              <div className="ev2-section-label"><span>STUDY NOTES</span></div>
              {lab ? <FieldNotes lab={lab} /> : <>
              <h3>{focus === 'motor' && motorDetail ? (motorDetail === 'hub' ? 'Hub Motor' : 'Mid-drive') : assemblyLabel(focus)}</h3>
              {focus === 'motor' && motorDetail ? (
                <>
                  <p>เลือกบท 01–04 ใต้โมเดลเพื่อดูขั้ว N/S ทดลองสลับกระแส และติดตามแรงบิดไปถึงล้อใน Magnetic Field Lab</p>
                  <MotorSpeedNote store={telemetry} parameters={motorParameters} mode={mode} installation={motorDetail} />
                  {motorInspection && <p aria-live="polite">{motorInspection}</p>}
                </>
              ) : (
                <>
                  {focus === 'inverter' && <p className="ev2-equation">P<sub>Cu</sub> = 3 I<sub>RMS</sub>² R<sub>เฟส</sub></p>}
                  {focus === 'bms' && <p className="ev2-equation">ΔV = Vmax − Vmin</p>}
                  <p>{descriptions[focus]}</p>
                  {selectedPart && focus !== 'motor' && <p aria-live="polite">{selectedPart.label}</p>}
                </>
              )}
              </>}
            </section>
          )}
        </aside>
      )}
    </div>
    <footer className="ev2-footnote"><span>PROCEDURAL EV / TEACHING MODEL</span><p>รูปทรงรถอ้างอิง LION EV SKS Z-II ส่วนประกอบภายใน วงจร และการไหลของพลังงานเป็นแบบจำลองเพื่อการสอน</p></footer>
  </div>
}
