import { decodeStatus, hexPayload, statusMessage } from '../../../simulator/bms/bmsCan'
import type { BmsStore } from '../../../simulator/bms/bmsStore'
import { usePackSession, usePackSnapshot } from './usePackSession'
import { BmsRuntime } from './BmsRuntime'
import './bms.css'

export function BmsMonitor({ store }: { store: BmsStore }) {
  const {
    simulation: { frames, elapsed, settings, injection },
    running,
  } = usePackSnapshot(store)
  const id = '0x' + statusMessage.id.toString(16).toUpperCase()
  const last = frames.at(-1)
  const decoded = last && decodeStatus(last)
  return (
    <section className="bms-monitor" aria-label="เฟรม CAN จาก BMS">
      <div className="bms-can-heading">
        <div>
          <small>VIRTUAL CAN BUS · CLASSICAL CAN</small>
          <h3>
            {statusMessage.name} · {id}
          </h3>
        </div>
        <span>
          {settings.s}S{settings.p}P · {elapsed.toFixed(2)} s
        </span>
      </div>
      <p>เฟรมจำลองทุก {statusMessage.period_ms} ms ตามเวลาของแพ็ก · เก็บ 120 เฟรมล่าสุด</p>
      <div className="bms-buttons">
        <button aria-pressed={running} onClick={() => store.play(!running)}>
          {running ? 'หยุดการจำลอง' : 'เดินเวลาต่อ'}
        </button>
        <button
          onClick={() => {
            store.play(false)
            store.advance(0.5)
          }}
        >
          เดิน 500 ms
        </button>
      </div>
      {decoded && (
        <div className="bms-can-value">
          เฟรมล่าสุด <b>{decoded.volts.toFixed(1)} V</b>
          <b>{decoded.percent}% SOC</b>
        </div>
      )}
      {injection.voltageV !== null && (
        <p className="bl-alert">
          เซนเซอร์จำลองมีค่าทดสอบ · เฟรมใหม่จะรายงานแรงดันตามค่าที่ BMS อ่านได้
        </p>
      )}
      <p>
        Byte 0–1 · PackVoltage แบบ little-endian × 0.1 V　|　Byte 2 · SOC เฉลี่ย × 1%　|　Byte 3–7
        สำรอง
      </p>
      <div className="bms-table-wrap">
        <table>
          <thead>
            <tr>
              <th>เวลา (ms)</th>
              <th>ID</th>
              <th>DLC</th>
              <th>ข้อมูล HEX</th>
              <th>V</th>
              <th>SOC</th>
            </tr>
          </thead>
          <tbody>
            {[...frames].reverse().map((frame) => {
              const d = decodeStatus(frame)
              return (
                <tr key={frame.timestamp_ms}>
                  <td>{frame.timestamp_ms}</td>
                  <td>{id}</td>
                  <td>{frame.data.length}</td>
                  <td>
                    <code>{hexPayload(frame)}</code>
                  </td>
                  <td>{d.volts.toFixed(1)}</td>
                  <td>{d.percent}%</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {!last && (
        <p role="status">ยังไม่มีเฟรม กดเดิน 500 ms เพื่อรับข้อมูลตัวอย่างแรกจากแพ็กปัจจุบัน</p>
      )}
    </section>
  )
}
export function WorkspaceCanMonitor() {
  const store = usePackSession()
  return (
    <section className="panel bms-workspace">
      <BmsRuntime enabled store={store} />
      <BmsMonitor store={store} />
    </section>
  )
}
