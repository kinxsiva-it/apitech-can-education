import { useSyncExternalStore } from 'react'
import { fieldValues, type FieldLab, type FieldPage } from '../../../simulator/motor/magneticLesson'
import { CONTROLLER_LIMITS, HALL_SEQUENCE, COMMUTATION } from '../../../simulator/motor/controllerLesson'
import { CurrentGraph } from '../controller/ControllerPanels'
import './magnetic.css'

const titles = {
  permanent: 'แม่เหล็กถาวร',
  coil: 'แม่เหล็กไฟฟ้า',
  field: 'สนามหมุน U V W',
  wheel: 'ส่งกำลังสู่ล้อ',
}
const phases = ['U', 'V', 'W']
function useField(lab: FieldLab) {
  const frame = useSyncExternalStore(lab.store.subscribe, lab.store.getSnapshot)
  return { ...frame, sample: fieldValues(lab, frame) }
}

export function FieldTabs({
  lab,
  change,
  close,
}: {
  lab: FieldLab | null
  change(page: FieldPage): void
  close(): void
}) {
  return (
    <nav className="mf-tabs" aria-label="บทเรียนสนามแม่เหล็ก">
      <button aria-pressed={!lab} onClick={close}>
        ชุดมอเตอร์
      </button>
      {(Object.keys(titles) as FieldPage[]).map((page, i) => (
        <button key={page} aria-pressed={lab?.page === page} onClick={() => change(page)}>
          <small>0{i + 1}</small> {titles[page]}
        </button>
      ))}
    </nav>
  )
}

export function FieldHud({ lab }: { lab: FieldLab }) {
  const { sample: v, running, angle } = useField(lab)
  const coil = lab.page === 'coil'
  return (
    <div className="mf-hud">
      <div>
        <strong>MAGNETIC FIELD LAB · {lab.installation.toUpperCase()}</strong>
        <span>
          {titles[lab.page]} {coil ? '' : ' · ' + v.pairs * 2 + ' ขั้ว'}
        </span>
      </div>
      {lab.page === 'permanent' ? (
        <b>ไม่มีไฟเลี้ยง</b>
      ) : coil ? (
        <b>{v.coilA.toFixed(1)} A · DC</b>
      ) : (
        <b>
          {!v.enabled ? 'OFF' : running ? '▶' : 'Ⅱ'} ·{' '}
          {Math.floor((angle * 180) / Math.PI + 0.00001) % 360}° · Hall {v.hall}
        </b>
      )}
      {(lab.page === 'field' || lab.page === 'wheel') && (
        <div className="mf-drive">
          <span>
            {lab.kind === 'square' ? 'SIX-STEP' : 'SINE'} · {v.sector + 1}/6
          </span>
          <strong>
            {!v.enabled
              ? 'หยุดจ่ายไฟ'
              : lab.kind === 'square'
                ? phases[v.currents.findIndex((a) => a > 0)] +
                  ' → ' +
                  phases[v.currents.findIndex((a) => a < 0)]
                : 'U · V · W'}
          </strong>
          <span>{lab.page === 'wheel' ? 'ล้อ' : 'โรเตอร์'}</span>
          <strong>{(lab.page === 'wheel' ? v.wheelRpm : v.rpm).toFixed(0)} RPM</strong>
        </div>
      )}
      <div className="mf-legend">
        <span>
          <i>N</i> เหนือ
        </span>
        <span>
          <i>S</i> ใต้
        </span>
        {lab.page === 'field' || lab.page === 'wheel' ? (
          v.currents.map((a, i) => (
            <span className={'mf-phase-' + i} key={i}>
              {phases[i]} {Math.abs(a) < 0.001 ? '0' : a.toFixed(1)} A
            </span>
          ))
        ) : (
          <span>{coil ? 'จุดสีทอง · กระแส' : 'เส้นสีเขียว · สนามภายนอก N → S'}</span>
        )}
      </div>
    </div>
  )
}

export function FieldNotes({ lab }: { lab: FieldLab }) {
  const { sample: v, settings: p } = useField(lab)
  const hub = lab.installation === 'hub'
  const forward = !p.reverse
  return (
    <>
      <h3>{titles[lab.page]}</h3>
      {lab.page === 'permanent' ? (
        <>
          <p>
            วงแหวนนี้คือโรเตอร์ แม่เหล็กถาวรยังมีสนามแม้ตัดไฟ ขั้วที่หันเข้าหาช่องอากาศเรียงสลับ N กับ S
          </p>
          <p className="ev2-equation">
            {v.pairs} คู่ขั้ว × 2 = {2 * v.pairs} ขั้ว
          </p>
          <p>ลองนับ N รอบวงแล้วเปลี่ยนจำนวนคู่ขั้ว เส้นสีเขียวแสดงแนวสนามภายนอกจากเหนือไปใต้</p>
        </>
      ) : lab.page === 'coil' ? (
        <>
          <p>
            ดูขดเดียวก่อน เมื่อกระแสไหลรอบแกนเหล็กอ่อน จะเกิดแม่เหล็กชั่วคราว กำมือขวาตามทิศกระแส
            นิ้วโป้งชี้ไปทางขั้วเหนือ
          </p>
          <p className="ev2-equation">
            {!v.coilA ? 'ไม่จ่ายกระแส · สนามหายไป' : forward ? 'ซ้าย S · ขวา N' : 'ซ้าย N · ขวา S'}
            <br />I = {v.coilA.toFixed(1)} A
          </p>
          <p>ลองกลับขั้วไฟแล้วปิดไฟ เทียบกับแม่เหล็กถาวรในบทแรก แบบจำลองนี้ละเลยแม่เหล็กตกค้าง</p>
        </>
      ) : (
        <>
          {lab.page === 'field' ? (
            <>
              <p>
                กล่องอ่านตำแหน่งโรเตอร์จาก Hall แล้วสั่งอินเวอร์เตอร์จ่ายกระแส U V W
                ขดลวดที่อยู่กับที่จึงสลับขั้วตามกระแส
              </p>
              <p>
                สามเหลี่ยมสีเขียวชี้ตำแหน่งขั้วเหนือของสนามรวมที่หมุนไปตามช่องอากาศ ขั้วต่างกันดูดกัน
                ขั้วเหมือนกันผลักกัน เกิดแรงบิดที่โรเตอร์ตามลูกศรสีทอง
              </p>
              <p>
                {lab.kind === 'square'
                  ? 'ลองกดเดินทีละขั้น สังเกตคู่เฟสที่นำกระแสเปลี่ยนทุก 60° ไฟฟ้า'
                  : 'กระแสไซน์เหลื่อมกัน 120° ไฟฟ้า สนามรวมจึงหมุนต่อเนื่อง'}
              </p>
            </>
          ) : (
            <>
              <p>
                {hub
                  ? 'โรเตอร์วงนอกติดกับล้อ หมุนหนึ่งรอบ ล้อหมุนหนึ่งรอบ'
                  : 'โรเตอร์กลางส่งแรงบิดผ่านสายพานและชุดทดไปยังล้อหลัง'}
              </p>
              <p>
                ลูกศรสีเขียวคือแรงที่ยางผลักพื้น สีทองคือแรงที่พื้นผลักล้อกลับ ทำให้รถเคลื่อนที่
                สังเกตเส้นถนนเลื่อนสวนทางรถ
              </p>
            </>
          )}
          <p className="ev2-equation">
            n = 60 fₑ / p<br />
            60 × {v.electricalHz.toFixed(1)} / {v.pairs} = {Math.abs(v.rpm).toFixed(1)} RPM
          </p>
          <p>
            1 รอบไฟฟ้า = {(360 / v.pairs).toFixed(1)}° ที่เพลา
            <br />1 ขั้น = {(60 / v.pairs).toFixed(1)}° ที่เพลา
          </p>
          {lab.page === 'wheel' && (
            <p className="ev2-equation">
              รอบล้อ = n / {lab.reduction}
              <br />v = π × {lab.diameter} × รอบล้อ × 60 / 1000
              <br />
              {Math.abs(v.speed).toFixed(1)} km/h
            </p>
          )}
        </>
      )}
    </>
  )
}

export function FieldControls({
  lab,
  change,
  controller,
}: {
  lab: FieldLab
  change(next: FieldLab): void
  controller(): void
}) {
  const { store, page, kind } = lab
  const { settings: p, running, slow, sample: v, angle } = useField(lab)
  const coil = page === 'coil',
    magnet = page === 'permanent',
    drive = !coil && !magnet
  const set = (patch: Partial<typeof p>) => store.configure({ ...store.getFrame().settings, ...patch })
  const range = (key: 'frequencyHz' | 'phaseRmsA' | 'throttlePercent', label: string, unit: string) => {
    const [min, max] = CONTROLLER_LIMITS[key]
    return (
      <label>
        {label}{' '}
        <output>
          {Number(p[key].toFixed(2))} {unit}
        </output>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={key === 'phaseRmsA' ? 'any' : 1}
          value={p[key]}
          onChange={(e) => set({ [key]: Number(e.currentTarget.value) })}
        />
        <small>
          {min} – {max} {unit}
        </small>
      </label>
    )
  }
  return (
    <section className="ev2-card mf-controls" aria-label="ทดลองสนามแม่เหล็ก">
      <div className="mf-row">
        {!magnet && (
          <>
            <button onClick={() => set({ power: p.power === false })} aria-pressed={p.power !== false}>
              {p.power === false ? 'เปิดไฟ' : 'ปิดไฟ'}
            </button>
            <button
              title={coil ? 'สลับทิศทางกระแสตรง' : 'สลับเดินหน้าและถอยหลัง'}
              onClick={() => set({ reverse: !p.reverse })}
              aria-pressed={!!p.reverse}
            >
              {coil ? 'กลับขั้วไฟ' : p.reverse ? 'ถอยหลัง →' : '← เดินหน้า'}
            </button>
            {drive && (
              <>
                <button disabled={!v.enabled} onClick={() => store.stepSector(-1)}>
                  ย้อน 60°
                </button>
                <button disabled={!v.enabled} onClick={() => store.stepSector()}>
                  เดิน 60°
                </button>
              </>
            )}
            <button disabled={coil ? !v.coilA : !v.enabled} onClick={() => store.play(!running)}>
              {running ? 'Ⅱ หยุดภาพ' : '▶ เล่นต่อ'}
            </button>
            <button aria-pressed={slow} onClick={() => store.slow(!slow)}>
              ภาพช้า ×0.2
            </button>
          </>
        )}
        <button
          onClick={() => {
            store.reset()
            change({ ...lab, kind: lab.initialKind })
          }}
        >
          ↺ คืนค่าทดลอง
        </button>
        {drive && (
          <button className="mf-jump" onClick={controller}>
            ดูการสั่งงานใน Controller ↗
          </button>
        )}
      </div>
      <div className="mf-inputs">
        {!coil && (
          <label>
            คู่ขั้วแม่เหล็ก · Pole pairs
            <select
              aria-label="จำนวนคู่ขั้วแม่เหล็ก"
              value={v.pairs}
              onChange={(e) => set({ polePairs: Number(e.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} คู่ · {n * 2} ขั้ว
                </option>
              ))}
            </select>
          </label>
        )}
        {drive && (
          <label>
            รูปคลื่นกระแส
            <select
              aria-label="รูปคลื่นสนามหมุน"
              value={kind}
              onChange={(e) => change({ ...lab, kind: e.target.value === 'sine' ? 'sine' : 'square' })}
            >
              <option value="square">Square · Six-step</option>
              <option value="sine">Sine Wave</option>
            </select>
          </label>
        )}
        {!magnet && range('phaseRmsA', coil ? 'กระแสตรง' : 'กระแสเฟส RMS', 'A')}
        {drive && range('frequencyHz', 'ความถี่สูงสุด', 'Hz')}
        {drive && range('throttlePercent', 'คันเร่ง', '%')}
      </div>
      {coil && (
        <p>
          บทนี้ใช้กระแสตรงกับขดลวดเดี่ยว ค่ากระแส ขั้วไฟ และการเปิดปิดจะส่งต่อไปยังบทสนามหมุน
          โดยใช้ตัวเลขกระแสเป็นค่า RMS ก่อนปรับคันเร่ง
        </p>
      )}
      {drive && (
        <>
          <div className="mf-stats">
            <span>
              ความถี่ไฟฟ้า<strong>{v.electricalHz.toFixed(1)} Hz</strong>
            </span>
            <span>
              รอบมอเตอร์<strong>{v.rpm.toFixed(0)} RPM</strong>
            </span>
            <span>
              รอบล้อ<strong>{v.wheelRpm.toFixed(0)} RPM</strong>
            </span>
            <span>
              ความเร็วล้อ<strong>{v.speed.toFixed(1)} km/h</strong>
            </span>
            <span>
              แรงบิดสัมพัทธ์
              <strong>
                {v.torque.toFixed(1)} <small>หน่วยสมมติ</small>
              </strong>
            </span>
          </div>
          {!v.enabled && (
            <p role="status">
              ไม่มีสนามหมุน ตรวจการเปิดไฟ กระแส ความถี่ คันเร่ง และค่า Modulation ของ Controller
            </p>
          )}
          <div className="mf-bridge">
            <div>
              <strong>แบตเตอรี่</strong>
              <span>DC {p.dcVoltage} V</span>
            </div>
            <div>
              <strong>Controller</strong>
              <span>Hall {v.hall}</span>
            </div>
            <div className="mf-wires">
              {v.currents.map((current, i) => (
                <div key={i} className={'mf-phase-' + i}>
                  <b>{phases[i]}</b>
                  <span>{Math.abs(current) < 0.001 ? '—' : current > 0 ? '⟶' : '⟵'}</span>
                  <b>
                    {!v.enabled
                      ? 'OFF'
                      : v.duties[i] === null
                        ? 'Z'
                        : Math.abs(current).toFixed(1) + ' A'}
                  </b>
                </div>
              ))}
            </div>
            <div>
              <strong>ขดลวด</strong>
              <span>Stator</span>
            </div>
          </div>
          <p>
            กล่องใช้รหัส Hall ระบุตำแหน่งโรเตอร์ แล้วสั่งสวิตช์ให้กระแสไหลเข้าขดลวด (→) และกลับเข้ากล่อง
            (←) สังเกตเครื่องหมายกระแสและขั้ว N/S เมื่อกดเดินทีละขั้น
          </p>
          <div className="mf-chart">
            <CurrentGraph kind={kind} settings={p} angle={angle} />
            <div>
              <h3>{kind === 'square' ? 'ลำดับสลับเฟส' : 'ตำแหน่ง Hall และกระแสไซน์'}</h3>
              <div className="mf-sectors">
                {HALL_SEQUENCE.map((code, i) => {
                  const signs = COMMUTATION[i]!
                  return (
                    <div key={code} aria-current={v.sector === i ? 'step' : undefined}>
                      <small>
                        {i + 1} · {code}
                      </small>
                      {kind === 'square'
                        ? phases[signs.indexOf(p.reverse ? -1 : 1)] +
                          ' → ' +
                          phases[signs.indexOf(p.reverse ? 1 : -1)]
                        : i * 60 + '°'}
                    </div>
                  )
                })}
              </div>
              <p>
                {kind === 'square'
                  ? 'ลูกศรชี้จากเฟสจ่ายไปเฟสรับ เฟสที่เหลือลอย (Z)'
                  : 'ตัวเลขแสดงมุมกลางแต่ละช่วง Hall กระแสทั้งสามเฟสเปลี่ยนต่อเนื่องตามกราฟ'}
              </p>
            </div>
          </div>
          <p>
            แบบจำลองที่ {p.dcVoltage} V ใช้ค่าเริ่มต้นจากชุดมอเตอร์ แปลงกระแส Peak เป็น RMS จำกัด 100 A
            ก่อนคูณคันเร่ง ปรับแยกจากหน้าประกอบได้ ค่าแรงบิดแสดงแนวโน้มจากสนามตามขวาง
            ความเร็วคำนวณแบบซิงโครนัสโดยละเลยโหลดและการลื่นไถล ภาพช้าลง {slow ? 250 : 50} เท่า
          </p>
          <a
            className="mf-source"
            href="https://onlinedocs.microchip.com/oxy/GUID-3AFF556D-77AD-488F-9A04-CD7AAB8F7DBC-en-US-1/GUID-A1DD3CA4-D59F-45CF-AA9F-EBBCB9EF37BA.html"
            target="_blank"
            rel="noreferrer"
          >
            อ่านเพิ่ม · Microchip — Six-Step Commutation ↗
          </a>
        </>
      )}
    </section>
  )
}
