import type { EngineSample } from '../../simulator/engine/fourStroke'
export type SensorId = 'tps' | 'map' | 'iat' | 'ckp' | 'ect' | 'o2' | 'cmp'
export type Point = [number, number, number]
export interface EngineSensor {
  id: SensorId
  code: string
  name: string
  position: Point
  color: string
  location: string
  signal: string
  purpose: string
  note: string
  read(sample: EngineSample): string
}
export const SENSORS: EngineSensor[] = [
  {
    id: 'tps',
    code: 'TPS',
    name: 'ตำแหน่งลิ้นเร่ง',
    position: [-2.05, 2.94, 0.38],
    color: '#66d9ed',
    location: 'ปลายแกนลิ้นปีกผีเสื้อ บนเรือนลิ้นเร่ง',
    signal: 'แรงดันตัวอย่าง 0.5–4.5 V ตามตำแหน่งลิ้น',
    purpose:
      'บอกความต้องการผู้ขับ และการเปิด–ปิดลิ้นเร่ง ใช้ร่วมกับ MAP / RPM เพื่อประเมินภาระ',
    note: 'TPS บอกตำแหน่ง ไม่ได้วัดมวลอากาศโดยตรง',
    read: (s) =>
      `${s.settings.throttle.toFixed(0)}% · ${s.op.tpsV.toFixed(2)} V`,
  },
  {
    id: 'map',
    code: 'MAP',
    name: 'ความดันไอดีสัมบูรณ์',
    position: [-1.45, 3.28, -0.04],
    color: '#77b7ff',
    location: 'ท่อร่วมไอดีหลังลิ้นปีกผีเสื้อ ก่อนวาล์วไอดี',
    signal: 'kPa absolute — ไม่ใช่ความดันเกจ',
    purpose:
      'ECU ใช้ความดันไอดีร่วมกับ IAT, RPM และ VE ประมาณมวลอากาศแบบ speed-density',
    note: 'แผนที่ MAP ในหน้าทดลองนี้เป็นความสัมพันธ์เพื่อการสอน ไม่ใช่แบบจำลองสุญญากาศของรถรุ่นจริง',
    read: (s) => `${s.op.mapKpa.toFixed(1)} kPa abs`,
  },
  {
    id: 'iat',
    code: 'IAT',
    name: 'อุณหภูมิอากาศไอดี',
    position: [-2.85, 3.25, 0.04],
    color: '#91dec3',
    location: 'ทางอากาศเข้าก่อนลิ้นเร่ง ปลายหัววัดสัมผัสกระแสอากาศ',
    signal: 'อุณหภูมิ °C จากหัววัดตัวอย่างแบบ NTC',
    purpose: 'อากาศร้อนมีความหนาแน่นลดลง ECU จึงชดเชยมวลอากาศและน้ำมันที่ต้องใช้',
    note: 'ค่าความต้านทานและวงจรแปลงแรงดันขึ้นกับเซนเซอร์แต่ละรุ่น หน้านี้แสดงค่าอุณหภูมิ',
    read: (s) => `${s.settings.iatC.toFixed(0)} °C`,
  },
  {
    id: 'ckp',
    code: 'CKP',
    name: 'ตำแหน่งข้อเหวี่ยง / RPM',
    position: [1.07, -0.094, 0.8],
    color: '#e8bd73',
    location: 'ข้างวงล้อฟันสัญญาณบนเพลาข้อเหวี่ยง เว้นระยะห่างจากฟัน',
    signal: 'ตัวอย่าง Hall 36−2: ฟันจริง 34 ซี่ + ช่องว่าง 2 ซี่ ต่อ 360°',
    purpose: 'นับพัลส์เพื่อหารอบและอ้างอิงองศาสำหรับสั่งหัวฉีดและคอยล์',
    note: 'CKP ซ้ำทุก 360° จึงต้องใช้ CMP หรือกลยุทธ์ phase detection เพื่อแยกจังหวะของรอบ 720°; ช่องฟันหายไม่ได้หมายถึง TDC โดยอัตโนมัติ',
    read: (s) => `${s.settings.rpm} RPM · ${s.op.ckpHz.toFixed(0)} pulses/s`,
  },
  {
    id: 'ect',
    code: 'ECT',
    name: 'อุณหภูมิน้ำหล่อเย็น',
    position: [0.96, 2.49, 0.1],
    color: '#62c6dd',
    location: 'ฝาสูบด้านช่องน้ำหล่อเย็น ปลายหัววัดสัมผัสน้ำ',
    signal: 'อุณหภูมิ °C — ตัวอย่างเครื่องยนต์ระบายความร้อนด้วยน้ำ',
    purpose: 'ใช้ชดเชยน้ำมันตอนเครื่องเย็น และเป็นข้อมูลควบคุมอุณหภูมิ',
    note: 'เครื่องยนต์ระบายความร้อนด้วยอากาศอาจใช้หัววัดอุณหภูมิฝาสูบแทน ECT',
    read: (s) => `${s.settings.ectC} °C · ×${s.op.enrichment.toFixed(2)} fuel`,
  },
  {
    id: 'o2',
    code: 'O₂ / λ',
    name: 'ออกซิเจนไอเสีย / AFR',
    position: [2.79, 2.42, 0.12],
    color: '#b8a0ef',
    location: 'เกลียวบนท่อไอเสียหลังวาล์วไอเสีย ก่อนตัวเร่งปฏิกิริยา',
    signal:
      'ตัวอย่าง wideband พร้อม controller แสดง λ; AFR = λ × 14.7 สำหรับฐานเบนซินตัวอย่าง',
    purpose: 'อธิบายส่วนผสมหนา–บางและข้อมูลป้อนกลับไปยัง ECU',
    note: 'เซนเซอร์ไม่ได้วัดน้ำมันโดยตรง ค่าในหน้าทดลองเป็นผลส่วนผสมที่คำนวณ ไม่ใช่แรงดัน narrowband และยังไม่จำลองเวลาอุ่นหัววัด/transport delay/closed-loop PID',
    read: (s) => `λ ${s.op.lambda.toFixed(2)} · AFR ${s.op.afr.toFixed(2)}:1`,
  },
  {
    id: 'cmp',
    code: 'CMP',
    name: 'ตำแหน่งเพลาลูกเบี้ยว',
    position: [0.48, 3.68, -0.25],
    color: '#d5b1ee',
    location: 'ข้าง target บนเพลาลูกเบี้ยว ซึ่งหมุนครึ่งหนึ่งของข้อเหวี่ยง',
    signal: 'พัลส์อ้างอิงหนึ่งครั้งต่อรอบแคม / 720° ข้อเหวี่ยง',
    purpose:
      'ใช้คู่กับ CKP ระบุว่าเป็น TDC รอบอัดหรือรอบคาย เพื่อฉีดและจุดระเบิดแบบ sequential',
    note: 'เป็นอุปกรณ์เพิ่มเพื่ออธิบาย phase synchronization ไม่ได้หมายความว่ารถหัวฉีดทุกคันต้องมี CMP',
    read: (s) => `${s.camAngle.toFixed(1)}° CAM · ${s.cmp ? 'HIGH' : 'LOW'}`,
  },
]
