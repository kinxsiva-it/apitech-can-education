import training from '../../../../../content/dbc/training-network.json' with { type: 'json' }
import type { CanFrame } from '../types'

export const statusMessage = training.messages.find((m) => m.name === 'BmsStatus')!
const voltage = statusMessage.signals.find((s) => s.name === 'PackVoltage')!
const soc = statusMessage.signals.find((s) => s.name === 'SOC')!
const raw = (v: number, factor: number, max: number) =>
  Math.max(0, Math.min(max, Math.round(v / factor)))

// The teaching network only. No hardware or browser transport.
export function statusFrame(timestamp_ms: number, packV: number, meanSoc: number): CanFrame {
  const data = new Uint8Array(statusMessage.dlc)
  new DataView(data.buffer).setUint16(
    voltage.start_bit / 8,
    raw(packV - voltage.offset, voltage.factor, 65535),
    voltage.byte_order === 'little_endian',
  )
  data[soc.start_bit / 8] = raw(meanSoc * 100 - soc.offset, soc.factor, 255)
  return { data, timestamp_ms, id: statusMessage.id, extended: false, source: 'BMS' }
}
export function decodeStatus(frame: CanFrame) {
  if (frame.id !== statusMessage.id || frame.extended || frame.data.length !== statusMessage.dlc)
    throw RangeError('Invalid BmsStatus')
  const view = new DataView(frame.data.buffer, frame.data.byteOffset, frame.data.byteLength)
  return {
    volts:
      view.getUint16(voltage.start_bit / 8, voltage.byte_order === 'little_endian') *
        voltage.factor +
      voltage.offset,
    percent: frame.data[soc.start_bit / 8]! * soc.factor + soc.offset,
  }
}
export const hexPayload = (frame: CanFrame) =>
  Array.from(frame.data, (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
