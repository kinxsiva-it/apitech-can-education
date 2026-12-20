export type CellForm = 'cylindrical' | 'prismatic' | 'pouch'
export interface BatteryType {
  id: string
  name: string
  full: string
  family: string
  color: string
  form: CellForm
  positive: string
  negative: string
  electrolyte: string
  nominal: string
  strength: string
  tradeoff: string
  use: string
  structure: string
}
export const BATTERY_TYPES: readonly BatteryType[] = [
  {
    id: 'lfp',
    name: 'LFP',
    full: 'Lithium iron phosphate',
    family: 'Lithium-ion · ขั้วบวก',
    color: '#55ceaa',
    form: 'prismatic',
    positive: 'Lithium iron phosphate',
    negative: 'Graphite',
    electrolyte: 'เกลือลิเทียมในตัวทำละลายอินทรีย์',
    nominal: 'ประมาณ 3.2 V/เซลล์',
    strength: 'อายุรอบใช้งานดีและเสถียรภาพความร้อนดีเมื่อเทียบกับลิเทียมบางสูตร',
    tradeoff:
      'พลังงานต่อน้ำหนักมักต่ำกว่า NMC/NCA และช่วงแรงดันราบทำให้ประมาณ SOC จากแรงดันอย่างเดียวยาก',
    use: 'รถ EV, รถสองล้อไฟฟ้า และระบบกักเก็บพลังงาน',
    structure:
      'ในตัวอย่างเป็นแผ่นขั้วเรียงในกระป๋องเหลี่ยม แต่ LFP ผลิตเป็นทรงกระบอกหรือซองได้เช่นกัน',
  },
  {
    id: 'nmc',
    name: 'NMC',
    full: 'Nickel manganese cobalt',
    family: 'Lithium-ion · ขั้วบวก',
    color: '#70bafa',
    form: 'cylindrical',
    positive: 'Lithium nickel manganese cobalt oxide',
    negative: 'Graphite / อาจผสม silicon',
    electrolyte: 'เกลือลิเทียมในตัวทำละลายอินทรีย์',
    nominal: 'ประมาณ 3.6–3.7 V/เซลล์',
    strength: 'สมดุลระหว่างพลังงาน กำลัง และอายุใช้งาน ปรับสัดส่วน Ni/Mn/Co ได้',
    tradeoff: 'ต้องควบคุมอุณหภูมิและสถานะเซลล์อย่างเหมาะสม คุณสมบัติต่างกันตามสัดส่วนวัสดุ',
    use: 'แบตเตอรี่ขับเคลื่อนรถ EV หลายรูปแบบ',
    structure:
      'ตัวอย่างม้วนแผ่นขั้วเป็น jelly roll ภายในกระป๋องทรงกระบอก ไม่ใช่รูปร่างบังคับของ NMC',
  },
  {
    id: 'nca',
    name: 'NCA',
    full: 'Nickel cobalt aluminium',
    family: 'Lithium-ion · ขั้วบวก',
    color: '#b69bff',
    form: 'cylindrical',
    positive: 'Lithium nickel cobalt aluminium oxide',
    negative: 'Graphite / อาจผสม silicon',
    electrolyte: 'เกลือลิเทียมในตัวทำละลายอินทรีย์',
    nominal: 'ประมาณ 3.6–3.7 V/เซลล์',
    strength: 'พลังงานจำเพาะสูง เหมาะกับงานที่ต้องการระยะทาง',
    tradeoff: 'ต้องใช้ BMS และการจัดการความร้อนที่เหมาะสม ต้นทุนขึ้นกับสูตรและวัสดุ',
    use: 'แบตเตอรี่ขับเคลื่อน EV บางแพลตฟอร์ม',
    structure:
      'ภาพโครงสร้างคล้าย NMC เพราะต่างกันที่วัสดุขั้วบวก ไม่ได้ต่างกันด้วยรูปทรงภายนอกเสมอไป',
  },
  {
    id: 'lmo',
    name: 'LMO',
    full: 'Lithium manganese oxide',
    family: 'Lithium-ion · ขั้วบวก',
    color: '#efb363',
    form: 'pouch',
    positive: 'Lithium manganese oxide · spinel',
    negative: 'Graphite',
    electrolyte: 'เกลือลิเทียมในตัวทำละลายอินทรีย์',
    nominal: 'ประมาณ 3.7–3.8 V/เซลล์',
    strength: 'จ่ายกำลังได้ดี โครงสร้าง spinel ช่วยการเคลื่อนที่ของไอออน',
    tradeoff: 'พลังงานจำเพาะและอายุใช้งานอาจด้อยกว่าสูตรอื่น โดยเฉพาะเมื่อร้อน',
    use: 'EV บางรุ่น / สูตรผสมร่วมกับ NMC',
    structure:
      'ภาพซองแสดงแผ่นขั้วและ separator เรียงชั้น สูตรผสม LMO/NMC เป็นอีกทางเลือกหนึ่ง',
  },
  {
    id: 'lco',
    name: 'LCO',
    full: 'Lithium cobalt oxide',
    family: 'Lithium-ion · ขั้วบวก',
    color: '#e58eb7',
    form: 'pouch',
    positive: 'Lithium cobalt oxide',
    negative: 'Graphite',
    electrolyte: 'เกลือลิเทียมในตัวทำละลายอินทรีย์',
    nominal: 'ประมาณ 3.6–3.7 V/เซลล์',
    strength: 'พลังงานจำเพาะสูงและใช้แพร่หลายในอุปกรณ์พกพา',
    tradeoff: 'ข้อจำกัดด้านกำลัง อายุ และความร้อน ทำให้ไม่ใช่ตัวเลือกหลักสำหรับ traction EV',
    use: 'โทรศัพท์ / คอมพิวเตอร์พกพา · แสดงไว้เพื่อเปรียบเทียบ',
    structure: 'โครงสร้างซองอาจคล้าย LMO แต่ชนิดสารเคลือบขั้วบวกต่างกัน',
  },
  {
    id: 'lto',
    name: 'LTO',
    full: 'Lithium titanate anode',
    family: 'Lithium-ion · ขั้วลบ',
    color: '#81dbec',
    form: 'prismatic',
    positive: 'ขึ้นกับการจับคู่ เช่น LMO หรือ NMC',
    negative: 'Lithium titanate แทน graphite',
    electrolyte: 'เกลือลิเทียมในตัวทำละลายอินทรีย์',
    nominal: 'ประมาณ 2.3–2.4 V/เซลล์ · ขึ้นกับขั้วบวก',
    strength: 'รองรับกำลังสูง การชาร์จเร็ว และรอบใช้งานจำนวนมากตามการออกแบบเซลล์',
    tradeoff:
      'พลังงานจำเพาะต่ำกว่า graphite-based หลายสูตร ต้องมีเซลล์อนุกรมมากขึ้นสำหรับแรงดันเท่ากัน',
    use: 'รถโดยสาร / งานชาร์จถี่ / งานอุตสาหกรรม',
    structure: 'LTO บอกวัสดุขั้วลบ จึงอยู่คนละแกนการจัดประเภทกับ LFP/NMC ที่บอกขั้วบวก',
  },
  {
    id: 'lead',
    name: 'Lead-acid',
    full: 'ตะกั่ว–กรด',
    family: 'Lead-acid',
    color: '#a9b9cf',
    form: 'prismatic',
    positive: 'Lead dioxide · PbO₂',
    negative: 'Lead · Pb',
    electrolyte: 'กรดซัลฟิวริก · แบบน้ำ/AGM/เจลมีรายละเอียดต่างกัน',
    nominal: 'ประมาณ 2 V/เซลล์ · 6 เซลล์ ≈ 12 V',
    strength: 'ราคาจัดหาไม่สูงและมีกระบวนการรีไซเคิลแพร่หลาย',
    tradeoff: 'หนัก พลังงานจำเพาะต่ำ และ deep cycle ต้องเลือกรุ่นให้ตรงงาน',
    use: 'ระบบไฟแรงดันต่ำ / รถไฟฟ้าบางประเภท ไม่ใช่แพ็กขับเคลื่อนหลักของ EV สมัยใหม่ส่วนใหญ่',
    structure: 'แผ่นตะกั่วบวกและลบสลับกัน จุ่มในอิเล็กโทรไลต์ ไม่ใช่ขั้วลิเทียมแบบ jelly roll',
  },
  {
    id: 'nimh',
    name: 'NiMH',
    full: 'Nickel–metal hydride',
    family: 'Nickel-metal hydride',
    color: '#d0c77e',
    form: 'cylindrical',
    positive: 'Nickel oxyhydroxide',
    negative: 'โลหะผสมกักเก็บ hydrogen',
    electrolyte: 'สารละลายด่าง เช่น KOH',
    nominal: 'ประมาณ 1.2 V/เซลล์',
    strength: 'ทนทานและมีประวัติใช้งานในรถ hybrid มายาวนาน',
    tradeoff:
      'พลังงานจำเพาะต่ำกว่า Li-ion หลายสูตร มี self-discharge และความร้อนระหว่างทำงาน',
    use: 'รถ HEV · เซลล์และโมดูลมีได้หลายรูปทรง',
    structure: 'ตัวอย่างม้วนแผ่น nickel กับ metal hydride ภายในกระป๋อง แยกสีตามวัสดุขั้ว',
  },
  {
    id: 'sodium',
    name: 'Na-ion',
    full: 'Sodium-ion',
    family: 'Sodium-ion',
    color: '#eb9878',
    form: 'prismatic',
    positive: 'เช่น layered oxide / Prussian blue analogue / polyanion',
    negative: 'มักเป็น hard carbon',
    electrolyte: 'เกลือโซเดียม · ขึ้นกับสูตร',
    nominal: 'ไม่มีค่ากลางเดียว · ขึ้นกับคู่ขั้วและสูตร',
    strength: 'ใช้โซเดียมที่หาได้มาก ลดการพึ่งพาวัสดุบางชนิด',
    tradeoff: 'พลังงานจำเพาะโดยทั่วไปยังต่ำกว่า Li-ion พลังงานสูง คุณสมบัติแตกต่างตามผู้ผลิต',
    use: 'เทคโนโลยีทางเลือกสำหรับกักเก็บพลังงานและยานยนต์บางงาน',
    structure: 'ลักษณะเซลล์คล้าย Li-ion ได้ แต่ตัวพาประจุคือ sodium ion และวัสดุขั้วต่างกัน',
  },
]
export const FORM_LABELS: Record<CellForm, string> = {
  cylindrical: 'ทรงกระบอก',
  prismatic: 'ทรงเหลี่ยม',
  pouch: 'แบบซอง',
}
export const batteryById = (id: string) =>
  BATTERY_TYPES.find((t) => t.id === id) ?? BATTERY_TYPES[0]!
export const BATTERY_PARTS = {
  shell: ['ตัวเรือน / ซอง', 'ป้องกันแผ่นขั้วและเก็บอิเล็กโทรไลต์ รูปแบบขึ้นกับกระบวนการผลิต'],
  positive: ['ขั้วบวก', 'ชั้นวัสดุขั้วบวก สีใช้แยกวัสดุเพื่อการสอน ไม่ใช่สีจริงของสาร'],
  negative: ['ขั้วลบ', 'ชั้นวัสดุขั้วลบ ทำหน้าที่ร่วมกับขั้วบวกในการกักเก็บและปล่อยพลังงาน'],
  separator: [
    'Separator',
    'ชั้นฉนวนพรุนแยกขั้วเพื่อป้องกันสัมผัสกัน แต่ยอมให้ไอออนผ่านอิเล็กโทรไลต์',
  ],
  terminal: ['ขั้วต่อไฟฟ้า', 'เชื่อมตัวนำกระแสภายในเซลล์ออกสู่วงจรภายนอก'],
} as const
export type BatteryPart = keyof typeof BATTERY_PARTS
