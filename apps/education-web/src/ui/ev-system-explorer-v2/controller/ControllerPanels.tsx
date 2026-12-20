import { useMemo, useState, useSyncExternalStore } from 'react'
import { COMMUTATION, CONTROLLER_LIMITS, CONTROLLER_POLE_PAIRS, HALL_SEQUENCE, controllerComparison, controllerSample } from '../../../simulator/motor/controllerLesson'
import type { ControllerKind, ControllerSettings, ControllerStore } from '../../../simulator/motor/controllerLesson'
import './controller.css'

const kinds: ControllerKind[] = ['square', 'sine'], phases = ['U', 'V', 'W'], colors = ['#efb86d', '#7cd7b5', '#aaa4f0']
const useController = (store: ControllerStore) => useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
const fields: [keyof typeof CONTROLLER_LIMITS, string, string][] = [['dcVoltage', 'แรงดัน DC (V)', '1'], ['frequencyHz', 'ความถี่ไฟฟ้าสูงสุด (Hz)', '1'], ['phaseRmsA', 'กระแสเฟส RMS เป้าหมาย (A)', '.5'], ['throttlePercent', 'คำสั่งคันเร่ง (%)', '1'], ['modulation', 'Modulation index (0–1)', '.01'], ['phaseResistance', 'ความต้านทานต่อเฟส (Ω)', '.01']]
const name = (kind: ControllerKind) => kind === 'square' ? 'Square Wave / Six-step' : 'Sine Wave'
const degrees = (angle: number) => (angle * 180 / Math.PI).toFixed(1)

export function ControllerControls({ store }: { store: ControllerStore }) {
  const s = useController(store), [draft, setDraft] = useState<{ key: keyof typeof CONTROLLER_LIMITS; text: string } | null>(null), [error, setError] = useState('')
  return <section className="ev2-card controller-controls" aria-label="ควบคุม Motor Controller"><div className="ev2-section-label"><span>MOTOR CONTROL / COMPARE</span></div><h3>Square vs Sine</h3><p>ใช้มอเตอร์ตัวอย่างเหมือนกัน 2 ชุด มีแบตเตอรี่และ Controller แยกกัน ตั้งค่าร่วมเพื่อเปรียบเทียบอย่างเป็นธรรม</p>
    {s.settings.power !== undefined && <p>เชื่อมกับ Magnetic Field Lab · {s.settings.reverse ? 'ถอยหลัง' : 'เดินหน้า'} · {s.settings.power ? 'เปิดไฟ' : 'ปิดไฟอยู่ ให้กลับไปเปิดไฟใน Lab'}</p>}
    <div className="controller-fields">{fields.map(([key, label, step]) => <label key={key}><span>{label}</span><input aria-label={label} type="number" min={CONTROLLER_LIMITS[key][0]} max={CONTROLLER_LIMITS[key][1]} step={step} value={draft?.key === key ? draft.text : s.settings[key]} aria-invalid={draft?.key === key && !!error} onChange={e => { setDraft({ key, text: e.target.value }); setError('') }} onBlur={() => {
      if (draft?.key !== key) return
      try { if (!draft.text.trim()) throw Error(); store.configure({ ...s.settings, [key]: Number(draft.text) }); setDraft(null); setError('') } catch { setError('ค่าอยู่นอกช่วงที่กำหนด ขณะนี้ยังใช้ค่าที่ถูกต้องล่าสุด กด Esc เพื่อคืนค่า') }
    }} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { setDraft(null); setError('') } }} /></label>)}</div>
    {error && <p role="alert" className="controller-error">{error}</p>}
    <div className="controller-buttons"><button aria-pressed={s.running} onClick={() => store.play(!s.running)}>{s.running ? 'Ⅱ หยุด Controller' : '▶ เล่น Controller'}</button><button onClick={() => store.stepSector()}>เดิน 60° ไฟฟ้า</button><button onClick={() => { store.reset(); setDraft(null); setError('') }}>คืนค่า Controller</button></div>
    <p>ภาพหมุนช้าลง {s.slow ? 250 : 50} เท่าเพื่อการสอน แต่ค่า Hz/RPM คำนวณจากคำสั่งจริง ใช้ {s.settings.polePairs ?? CONTROLLER_POLE_PAIRS} คู่ขั้วแม่เหล็ก · n = 60f/p</p>
    <h4>Input มีผลกับอะไร</h4><ul><li>DC voltage → แรงดันเฉลี่ยของขาอินเวอร์เตอร์</li><li>Hz และคันเร่ง → ความเร็วอ้างอิงและการเคลื่อนของมุมไฟฟ้า</li><li>RMS และคันเร่ง → ขนาดกระแสทั้งสองแบบ ใช้ RMS เท่ากัน ไม่ใช่ Peak เท่ากัน</li><li>Modulation → duty / แรงดันเฉลี่ย; ค่า 0 ปิดเอาต์พุต</li><li>R ต่อเฟส → ความสูญเสียทองแดง 3I²R</li></ul>
    <p className="controller-note">กระแสเป็นคำสั่งอุดมคติ ไม่ได้แก้สมการ R–L / back-EMF เพื่อหากระแสจากแรงดัน จึงไม่ใช้ผลนี้เลือกขนาด Controller จริง</p>
    <h4>ส่วนที่คลิกในโมเดล</h4><p aria-live="polite">{s.inspection || 'คลิกกล่อง Controller, MOSFET, MCU, สายเฟส หรือสาย Hall เพื่อดูชื่อ'}</p>
  </section>
}

export function CurrentGraph({ kind, settings, angle }: { kind: ControllerKind; settings: ControllerSettings; angle: number }) {
  const scaleMax = Math.max(1, Math.SQRT2 * settings.phaseRmsA)
  const curves = useMemo(() => {
    const points = phases.map(() => [] as string[])
    for (let i = 0; i <= 720; i++) {
      const { currents } = controllerSample(kind, i / 720 * Math.PI * 2, settings)
      points.forEach((line, phase) => {
        line.push(`${36 + i / 720 * 398},${90 - currents[phase]! / scaleMax * 58}`)
      })
    }
    return points.map((line) => line.join(' '))
  }, [kind, settings, scaleMax])
  return <svg viewBox="0 0 460 192" role="img" aria-label={`กราฟกระแส U V W ${name(kind)}`}><path d="M36 20V155H434M36 90H434" stroke="#405762" fill="none" />{curves.map((points, i) => <polyline key={i} points={points} stroke={colors[i]} strokeWidth="2" fill="none" />)}<path d={`M${36 + angle / (Math.PI * 2) * 398} 20V155`} stroke="#e1e6e4" strokeDasharray="3 4" /><text x="2" y="24">+{scaleMax.toFixed(1)}</text><text x="12" y="94">0 A</text><text x="2" y="151">−{scaleMax.toFixed(1)}</text>{[0, 60, 120, 180, 240, 300, 360].map(v => <text key={v} x={36 + v / 360 * 398} y="178" textAnchor="middle">{v}°</text>)}</svg>
}
function Bridge({ kind, settings, angle }: { kind: ControllerKind; settings: ControllerSettings; angle: number }) {
  const sample = controllerSample(kind, angle, settings)
  return <div className="controller-bridge" aria-label={`ขาอินเวอร์เตอร์ ${name(kind)}`}><div className="controller-rail">DC+ · {settings.dcVoltage.toFixed(0)} V</div><div className="controller-legs">{phases.map((phase, i) => <div key={phase} style={{ color: colors[i] }}><span>High-side</span><b>{sample.duties[i] === null ? 'OFF / Z' : kind === 'square' ? sample.duties[i] === 0 ? 'OFF' : `PWM ${(sample.duties[i]! * 100).toFixed(0)}%` : `PWM ${(sample.duties[i]! * 100).toFixed(0)}%`}</b><strong>{phase} · {sample.currents[i]!.toFixed(2)} A</strong><em>{sample.poles[i] === null ? 'Z / floating' : `${sample.poles[i]!.toFixed(1)} V avg`}</em><span>Low-side</span><b>{sample.duties[i] === null ? 'OFF / Z' : kind === 'square' ? sample.duties[i] === 0 ? 'ON' : 'OFF' : `PWM ${((1 - sample.duties[i]!) * 100).toFixed(0)}%`}</b></div>)}</div><div className="controller-rail">DC−</div><p>{kind === 'square' ? 'สองเฟสนำกระแส อีกเฟสลอย (Z); source ใช้ PWM / sink เปิดค้าง ตามตัวอย่างสวิตช์อุดมคติ' : 'Duty เปลี่ยนตามไซน์ ทั้ง high/low เป็นคู่ complementary พร้อม dead time ในวงจรจริง ไม่ได้เปิดสองตัวพร้อมกัน'}</p></div>
}
function PwmIllustration({ settings, angle }: { settings: ControllerSettings; angle: number }) {
  const duty = controllerSample('sine', angle, settings).duties[0]
  const d = duty ?? 0
  const path = [0, 1].map(i => `M${25 + i * 180} 65V${d > 0 ? 20 : 65}H${25 + (i + d) * 180}V65H${25 + (i + 1) * 180}`).join(' ')
  return <div className="controller-pwm"><h4>PWM ไม่ใช่รูปคลื่นกระแส</h4><svg viewBox="0 0 410 90" role="img" aria-label="ตัวอย่าง PWM สองคาบที่ duty ของเฟส U"><path d={path} fill="none" stroke="#efb86d" strokeWidth="2" /><text x="25" y="85">ตัวอย่าง 2 คาบสวิตชิ่ง · U duty {(d * 100).toFixed(1)}%</text><text x="2" y="20">Vdc</text><text x="10" y="65">0</text></svg><p>แสดง pulse ณ duty ปัจจุบันแบบย่อ ไม่ใช่การจำลองความถี่สวิตชิ่งจริง ทั้ง Square และ Sine Controller ใช้ PWM ได้ แรงดันที่ขาสวิตช์ยังเป็นพัลส์ แม้กระแสเป้าหมายเป็นไซน์</p></div>
}

export function ControllerReadouts({ store }: { store: ControllerStore }) {
  const { settings: p, angle, running } = useController(store), comparison = useMemo(() => controllerComparison(p), [p])
  const samples = kinds.map(kind => controllerSample(kind, angle, p)), current = samples[0]!
  return <section className="controller-readouts" aria-label="บทเรียน Motor Controller"><div className="ev2-section-label"><span>DC → 3-PHASE → MOTOR / HALL FEEDBACK</span><small>{running ? 'กำลังเล่น' : 'หยุดภาพ'}</small></div>
    <div className="controller-summary"><strong>θe {degrees(angle)}°</strong><strong>Hall {current.hall}</strong><strong>{current.electricalHz.toFixed(1)} Hz</strong><strong>{current.rpm.toFixed(0)} RPM</strong></div>
    <p className="controller-note">กราฟเป็นกระแสอ้างอิงอุดมคติ เทียบที่ RMS เท่ากัน: Square = กระแส 120° conduction / 60° floating แบบ Six-step ไม่ใช่สี่เหลี่ยม ±I ตลอดคาบ ทั้งสองภาพใช้มอเตอร์ PM ตัวอย่างเดียวกันและมุมโรเตอร์เดียวกัน แสงสายกำลังสื่อทิศทาง ส่วนความสว่าง MOSFET สื่อ duty เฉลี่ย ไม่ใช่เปิดสองตัวพร้อมกัน</p>
    <div className="controller-pair">{kinds.map((kind, index) => <article key={kind}><h3>{index + 1 < 2 ? '01' : '02'} · {name(kind)}</h3><p>{kind === 'square' ? 'สลับคู่เฟสทุก 60° ไฟฟ้า' : 'กระแสสามเฟสเหลื่อมกัน 120° ต่อเนื่อง'}</p><CurrentGraph kind={kind} settings={p} angle={angle} /><div className="controller-currents">{samples[index]!.currents.map((a, i) => <span key={i} style={{ color: colors[i] }}>{phases[i]} {a.toFixed(2)} A</span>)}</div><Bridge kind={kind} settings={p} angle={angle} /><dl><div><dt>Phase RMS</dt><dd>{comparison[kind].rms.toFixed(2)} A</dd></div><div><dt>Phase Peak</dt><dd>{comparison[kind].peakA.toFixed(2)} A</dd></div><div><dt>สูญเสียทองแดง 3I²R</dt><dd>{comparison[kind].copperW.toFixed(2)} W</dd></div><div><dt>Torque ripple ตัวอย่าง</dt><dd>{comparison[kind].ripplePercent.toFixed(2)}%</dd></div></dl></article>)}</div>
    <p className="controller-note">Torque ripple = (สูงสุด−ต่ำสุด)/เฉลี่ย คำนวณจาก Σ(i × sinusoidal back-EMF ที่ normalize) ของ PM motor อุดมคติเท่านั้น ไม่ใช่ค่า Nm หรือผลทดสอบรถจริง มอเตอร์ที่มี back-EMF แบบอื่นอาจให้ผลต่างกัน กำลังสูญเสียนี้ไม่รวม switching loss / iron loss จึงยังสรุปประสิทธิภาพรวมไม่ได้</p>
    <PwmIllustration settings={p} angle={angle} />
    <h3>Hall sensor และลำดับ Six-step</h3><div className="controller-table"><table><caption>ตัวอย่างการจับคู่ Hall/เฟสสำหรับบทเรียน ไม่ใช่ pinout ของทุกยี่ห้อ · 000/111 เป็นสถานะไม่ใช้ในตัวอย่างนี้</caption><thead><tr><th>Sector</th><th>Hall</th><th>Source (+)</th><th>Sink (−)</th><th>Floating (Z)</th></tr></thead><tbody>{COMMUTATION.map((signs, i) => <tr key={i} aria-current={current.sector === i ? 'step' : undefined}><td>{i + 1}</td><td>{HALL_SEQUENCE[i]}</td><td>{phases[signs.indexOf(p.reverse ? -1 : 1)]}</td><td>{phases[signs.indexOf(p.reverse ? 1 : -1)]}</td><td>{phases[signs.indexOf(0)]}</td></tr>)}</tbody></table></div><p>มุมไฟฟ้า θe = p × θm; 1 รอบเพลาในตัวอย่าง p={p.polePairs ?? 4} มี {p.polePairs ?? 4} รอบไฟฟ้า / {6 * (p.polePairs ?? 4)} sectors แรงดัน Hall 5 V และการเรียงสายต้องตรวจข้อมูลรุ่นจริงก่อนต่ออุปกรณ์</p>
    <h3>เปรียบเทียบให้ผู้เรียนเข้าใจ</h3><div className="controller-table"><table><thead><tr><th>ประเด็น</th><th>Square / Six-step</th><th>Sine</th></tr></thead><tbody><tr><th>คำสั่งกระแส</th><td>+I / 0 / −I นำกระแส 120°</td><td>φ=θe+60°, iU={p.reverse ? "−" : ""}Ipk sinφ; iV/iW เลื่อน 120°</td></tr><tr><th>Commutation</th><td>6 sectors ต่อรอบไฟฟ้า</td><td>เปลี่ยนค่าต่อเนื่องตามมุมโรเตอร์</td></tr><tr><th>ความเรียบ</th><td>การเปลี่ยนคู่เฟสอาจเพิ่ม ripple / เสียง</td><td>เรียบกว่าเมื่อเข้าคู่กับมอเตอร์และการควบคุมที่เหมาะสม</td></tr><tr><th>ข้อมูลตำแหน่ง</th><td>ใช้ Hall หรือ sensorless ก็ได้</td><td>ใช้ sensor/estimator; มี Hall ไม่ได้แปลว่าเป็น Square เสมอ</td></tr><tr><th>FOC</th><td>Six-step ไม่ใช่ FOC</td><td>กระแสไซน์ไม่ได้ยืนยันว่าเป็น FOC ต้องดูวิธีควบคุม</td></tr></tbody></table></div>
    <details><summary>อ้างอิงหน้า 23–24 และขอบเขตที่เพิ่ม</summary><p>หน้า 23: Motor Phase, Hall sensor, สายเชื่อม Controller และ BLDC Tester หน้า 24: Controller พร้อมภาพตัวอย่าง Fardriver, VOTOL, APT สองหน้านี้ไม่ได้กำหนดว่าแต่ละยี่ห้อเป็น Square/Sine หรือระบุผลประสิทธิภาพ จึงไม่จัดกลุ่มยี่ห้อตามรูปภาพ</p><p>ส่วน Six-step/Sine, PWM, Hall sequence และสูตรเป็นคำอธิบายเสริม ไม่ใช่ข้อความที่มีครบในสไลด์ ค่า duty เป็นแบบเฉลี่ย กระแสเป็น reference ไม่มี current-loop/FOC, dead-time transient หรือการวัดประสิทธิภาพอุปกรณ์จริง</p><p><a href="/assets/references/ev/API%20EV%20Rev.02_2025.pdf#page=23" target="_blank" rel="noreferrer">สไลด์หน้า 23–24 ↗</a> · <a href="https://www.ti.com/document-viewer/lit/html/SSZT667/GUID-6111C505-D59E-4F93-BADC-5ABE7021CE1C" target="_blank" rel="noreferrer">TI: Trapezoidal / Sinusoidal ↗</a></p></details>
  </section>
}
