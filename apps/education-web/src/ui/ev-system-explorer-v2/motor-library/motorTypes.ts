export type MotorId =
  | 'pmdc'
  | 'series-dc'
  | 'bldc'
  | 'spm'
  | 'ipm'
  | 'pma-synrm'
  | 'induction'
  | 'eesm'
  | 'srm'
  | 'synrm'
  | 'axial-pm'
export type MotorFamily =
  'dc' | 'pm' | 'induction' | 'wound' | 'switched' | 'reluctance'
export interface MotorType {
  id: MotorId
  short: string
  name: string
  family: MotorFamily
  subtitle: string
  color: string
  rotor: string
  stator: string
  excitation: string
  control: string
  distinction: string
  use: string
  service: string
  magnets: boolean
  rotorWinding: boolean
  brushes: boolean
  geometry: 'radial' | 'outer' | 'axial'
}
export const MOTOR_FAMILIES: { id: MotorFamily; label: string }[] = [
  { id: 'dc', label: 'DC มีแปรงถ่าน' },
  { id: 'pm', label: 'แม่เหล็กถาวร / PM' },
  { id: 'induction', label: 'เหนี่ยวนำ / IM' },
  { id: 'wound', label: 'ซิงโครนัสพันโรเตอร์' },
  { id: 'switched', label: 'Switched reluctance' },
  { id: 'reluctance', label: 'Synchronous reluctance' },
]
export const MOTOR_TYPES: MotorType[] = [
  {
    id: 'pmdc',
    short: 'PMDC',
    name: 'Brushed permanent-magnet DC',
    family: 'dc',
    subtitle: 'แม่เหล็กอยู่กับที่ · ขดลวดหมุน',
    color: '#d4ad79',
    rotor: 'อาร์เมเจอร์เหล็กและขดลวด พร้อมคอมมิวเตเตอร์แบบแบ่งซี่',
    stator: 'แม่เหล็กถาวรยึดกับตัวเรือน',
    excitation: 'สนามหลักจากแม่เหล็ก กระแสเข้าขดลวดโรเตอร์ผ่านแปรงและคอมมิวเตเตอร์',
    control: 'แปรแรงดัน/กระแส DC; คอมมิวเตเตอร์สลับกระแสในขดลวด',
    distinction: 'ดูซี่ทองแดงกับแปรงถ่านที่สัมผัสโรเตอร์ แม่เหล็กไม่ได้หมุน',
    use: 'พื้นฐานเครื่องจักร DC และระบบขับเคลื่อนขนาดเล็ก/รุ่นเก่า',
    service: 'ตรวจการสึกของแปรงถ่านและผิวคอมมิวเตเตอร์',
    magnets: true,
    rotorWinding: true,
    brushes: true,
    geometry: 'radial',
  },
  {
    id: 'series-dc',
    short: 'SERIES DC',
    name: 'Series-wound brushed DC',
    family: 'dc',
    subtitle: 'ขดลวดสนามต่ออนุกรมกับอาร์เมเจอร์',
    color: '#c99d72',
    rotor: 'อาร์เมเจอร์พันขดลวด มีคอมมิวเตเตอร์และแปรงถ่าน',
    stator: 'ขั้วเหล็กพันขดลวดสนาม แทนแม่เหล็กถาวร',
    excitation: 'กระแส DC ไหลผ่านขดลวดสนามและอาร์เมเจอร์ในวงจรอนุกรม',
    control: 'ควบคุมแรงดัน/กระแสด้วยวงจร DC drive',
    distinction: 'มีทองแดงทั้งฝั่งที่หมุนและอยู่กับที่ ต่างจาก PMDC ที่สเตเตอร์ใช้แม่เหล็ก',
    use: 'ใช้ศึกษาเครื่องฉุดลาก DC และงานแปลงระบบขับเคลื่อนบางรูปแบบ',
    service: 'แปรง/คอมมิวเตเตอร์และขดลวดสนาม; การสาธิตนี้ไม่จำลองการเร่งรอบไร้โหลด',
    magnets: false,
    rotorWinding: true,
    brushes: true,
    geometry: 'radial',
  },
  {
    id: 'bldc',
    short: 'BLDC / HUB',
    name: 'Brushless DC · outer-rotor example',
    family: 'pm',
    subtitle: 'โรเตอร์นอก · แม่เหล็กหมุนรอบขดลวด',
    color: '#76c4cb',
    rotor: 'ดรัมด้านนอกติดแม่เหล็กถาวร หมุนรอบสเตเตอร์',
    stator: 'แกนและขดลวด 3 เฟสยึดกับเพลากลาง มี Hall ตัวอย่าง',
    excitation: 'อินเวอร์เตอร์สลับกระแสสเตเตอร์ แม่เหล็กสร้างสนามโรเตอร์',
    control: 'ตัวอย่าง BLDC แบบ six-step; ตรวจตำแหน่งด้วย Hall หรือวิธี sensorless',
    distinction:
      'BLDC เป็นชื่อที่สัมพันธ์กับ back-EMF/วิธีขับ ไม่ได้แปลว่าต้องเป็น Hub หรือโรเตอร์นอกเสมอ',
    use: 'ตัวอย่างมอเตอร์ล้อและรถสองล้อขนาดเล็ก; รูปแบบติดตั้งขึ้นกับการออกแบบ',
    service: 'ไม่มีแปรงถ่าน แต่ยังมีลูกปืน สายเฟส และเซนเซอร์ที่ต้องดูแล',
    magnets: true,
    rotorWinding: false,
    brushes: false,
    geometry: 'outer',
  },
  {
    id: 'spm',
    short: 'SPM / PMSM',
    name: 'Surface permanent-magnet synchronous',
    family: 'pm',
    subtitle: 'แม่เหล็กอยู่บนผิวโรเตอร์ด้านใน',
    color: '#78b9db',
    rotor: 'แกนเหล็กทรงกระบอกและแม่เหล็กสลับขั้วติดบนผิว',
    stator: 'แกนเหล็กและขดลวด 3 เฟสรอบโรเตอร์',
    excitation: 'สนามโรเตอร์จากแม่เหล็ก หมุนซิงโครนัสกับสนามสเตเตอร์',
    control: 'ตัวอย่างกระแส sinusoidal / vector control (FOC)',
    distinction: 'เห็นแม่เหล็กเป็นแถบรอบผิว ไม่ฝังเป็นตัว V ในเนื้อเหล็ก',
    use: 'มอเตอร์ PM สำหรับ traction หลายขนาดและงานควบคุมความเร็ว',
    service: 'ไม่มีแปรง; พิจารณาลูกปืน ระบบระบายความร้อน และสภาพแม่เหล็ก',
    magnets: true,
    rotorWinding: false,
    brushes: false,
    geometry: 'radial',
  },
  {
    id: 'ipm',
    short: 'IPMSM',
    name: 'Interior permanent-magnet synchronous',
    family: 'pm',
    subtitle: 'แม่เหล็กฝังตัว V · เห็นช่องในเนื้อโรเตอร์',
    color: '#89bca6',
    rotor: 'เหล็กมีช่องฝังแม่เหล็กแบบ V ตัวอย่าง 4 ขั้ว พร้อมสะพานเหล็ก',
    stator: 'ขดลวด AC 3 เฟสและแกนเหล็กอยู่กับที่',
    excitation: 'มีทั้งแรงบิดจากแม่เหล็กและความแตกต่างของ reluctance ตามแนวแกน',
    control: 'FOC / การจัดกระแสแกน d–q ตามขอบเขตของชุดขับ',
    distinction: 'แม่เหล็กฝังอยู่ภายใน ไม่ใช่แค่เปลี่ยนสีผิวโรเตอร์ของ SPM',
    use: 'หนึ่งในแนวทางมอเตอร์ traction ของรถ EV; รูปทรงร่องแตกต่างกันได้มาก',
    service: 'ตรวจความร้อน การยึดแม่เหล็ก ลูกปืน และ insulation ตามแบบผู้ผลิต',
    magnets: true,
    rotorWinding: false,
    brushes: false,
    geometry: 'radial',
  },
  {
    id: 'pma-synrm',
    short: 'PMa-SynRM',
    name: 'PM-assisted synchronous reluctance',
    family: 'pm',
    subtitle: 'Flux barriers + แม่เหล็กช่วยขนาดเล็ก',
    color: '#a2c69d',
    rotor: 'ช่องกั้นฟลักซ์หลายชั้น มีแม่เหล็กช่วยในบางช่อง',
    stator: 'ขดลวด 3 เฟสสร้างสนามหมุน',
    excitation: 'ใช้ทั้ง reluctance และแม่เหล็กช่วย',
    control: 'เวกเตอร์คอนโทรลที่อ้างอิงความต่างแกน d–q',
    distinction: 'เป็นโครงสร้างที่เกี่ยวข้องและอาจคาบเกี่ยวกับ IPM ไม่ใช่หมวดที่แยกขาดเสมอ',
    use: 'ศึกษาแนวทางผสม PM กับ reluctance สำหรับงานขับเคลื่อน',
    service: 'ดูทั้งความแข็งแรงสะพานเหล็ก สภาพแม่เหล็ก และชุดลูกปืน',
    magnets: true,
    rotorWinding: false,
    brushes: false,
    geometry: 'radial',
  },
  {
    id: 'induction',
    short: 'AC INDUCTION',
    name: 'Squirrel-cage induction motor',
    family: 'induction',
    subtitle: 'แท่งกรงกระรอก + วงแหวนลัดวงจร',
    color: '#d0b187',
    rotor: 'แกนเหล็กมีแท่งตัวนำตามยาว เชื่อมปลายด้วย end rings เป็นกรงลัดวงจร',
    stator: 'ขดลวด AC 3 เฟสสร้างสนามหมุน',
    excitation: 'กระแสโรเตอร์เกิดจากการเหนี่ยวนำ ไม่ใช้แม่เหล็กถาวร',
    control: 'อินเวอร์เตอร์ปรับความถี่/กระแส; ในโหมดมอเตอร์โรเตอร์ช้ากว่าสนามด้วย slip',
    distinction:
      'แท่งกรงและวงแหวนไม่ใช่ขดลวดที่ต่อสายจากภายนอก ตัวอย่างหมุนช้ากว่าสนาม 3%',
    use: 'มอเตอร์ traction และงานอุตสาหกรรมที่เลือกใช้การเหนี่ยวนำ',
    service: 'ลูกปืน ความร้อน insulation และความสมบูรณ์กรงโรเตอร์',
    magnets: false,
    rotorWinding: false,
    brushes: false,
    geometry: 'radial',
  },
  {
    id: 'eesm',
    short: 'EESM / WRSM',
    name: 'Electrically excited synchronous',
    family: 'wound',
    subtitle: 'ขดลวดสนามอยู่บนโรเตอร์',
    color: '#b4a1d4',
    rotor: 'ขั้วเหล็กพันขดลวดสนาม DC ตัวอย่างใช้ slip rings 2 วง',
    stator: 'ขดลวด AC 3 เฟสสร้างสนามหมุน',
    excitation: 'ปรับสนามด้วยกระแสขดลวดโรเตอร์ แทนแม่เหล็กถาวร',
    control: 'ควบคุมกระแสสเตเตอร์และกระแส excitation แยกกัน',
    distinction:
      'Slip ring เป็นวงต่อเนื่อง ต่างจากซี่คอมมิวเตเตอร์ บางแบบใช้ brushless excitation จึงไม่มีแปรง',
    use: 'ทางเลือก traction แบบไม่ใช้แม่เหล็กถาวร และเครื่องซิงโครนัสพันโรเตอร์',
    service:
      'รุ่น slip-ring มีแปรง/วงแหวน; รุ่น brushless มีชุดถ่ายพลังงาน excitation แทน',
    magnets: false,
    rotorWinding: true,
    brushes: true,
    geometry: 'radial',
  },
  {
    id: 'srm',
    short: 'SRM',
    name: 'Switched reluctance motor',
    family: 'switched',
    subtitle: 'ขั้วสเตเตอร์ 6 / โรเตอร์ 4 ตัวอย่าง',
    color: '#a9b7c1',
    rotor: 'เหล็กขั้วเด่น ไม่มีแม่เหล็กและไม่มีขดลวด',
    stator: 'ขดลวดรวมกลุ่มบนขั้วเด่น เปิดกระแสเป็นลำดับ',
    excitation: 'โรเตอร์เคลื่อนไปยังตำแหน่งที่วงจรแม่เหล็กมี reluctance ต่ำลง',
    control: 'สับกระแสแต่ละเฟสตามมุมโรเตอร์ ไม่ใช่สนาม sinusoidal แบบ PMSM',
    distinction: 'เห็นฟันใหญ่ของโรเตอร์กับขั้วสเตเตอร์ และการเน้นคู่ขั้วทีละเฟส',
    use: 'แนวทาง traction/งานความเร็วแปรผันที่พิจารณารูปคลื่นแรงบิดและเสียงร่วมด้วย',
    service: 'ไม่มีแปรงหรือ PM; ยังต้องดูแลลูกปืน ขดลวด และวงจรสับกระแส',
    magnets: false,
    rotorWinding: false,
    brushes: false,
    geometry: 'radial',
  },
  {
    id: 'synrm',
    short: 'SynRM',
    name: 'Synchronous reluctance motor',
    family: 'reluctance',
    subtitle: 'โรเตอร์มี flux barriers · ไม่มีแม่เหล็ก',
    color: '#94bcbc',
    rotor: 'เหล็กแผ่นมีช่องกั้นฟลักซ์หลายชั้น สร้างแกนแม่เหล็กที่ตอบสนองต่างกัน',
    stator: 'ขดลวด AC 3 เฟสสร้างสนามหมุน',
    excitation: 'แรงบิดจาก reluctance โดยไม่ใส่แม่เหล็กหรือขดลวดโรเตอร์',
    control: 'ซิงโครนัสกับสนามหมุน ต้องจัดมุมกระแสให้สัมพันธ์กับแกนโรเตอร์',
    distinction:
      'ต่างจาก SRM ที่รูปขั้วและแนวทางขับ; ต่างจาก PMa-SynRM ตรงที่ช่องไม่มีแม่เหล็กช่วย',
    use: 'ศึกษาเทคโนโลยี reluctance และทางเลือกไม่ใช้แม่เหล็ก; การเลือกใช้กับรถขึ้นกับการออกแบบ',
    service: 'ดูสะพานเหล็ก ลูกปืน insulation และระบบระบายความร้อน',
    magnets: false,
    rotorWinding: false,
    brushes: false,
    geometry: 'radial',
  },
  {
    id: 'axial-pm',
    short: 'AXIAL-FLUX PM',
    name: 'Axial-flux permanent magnet',
    family: 'pm',
    subtitle: 'จานโรเตอร์สองด้าน · ฟลักซ์ตามแนวเพลา',
    color: '#bca7db',
    rotor: 'จานติดแม่เหล็ก 2 ด้านประกบสเตเตอร์ ตัวอย่าง 10 ขั้วต่อจาน',
    stator: 'ขดลวดจัดบนจานแบนระหว่างโรเตอร์',
    excitation: 'แม่เหล็กและกระแส 3 เฟส โดยฟลักซ์หลักขนานแกนเพลา',
    control: 'เป็นรูปทรงเครื่องจักร PM; วิธีขับต้องตรงกับลักษณะ back-EMF และการออกแบบ',
    distinction:
      'Axial-flux เป็นทิศทางฟลักซ์ ไม่ใช่ชื่อวิธีสลับกระแส และไม่ใช่ทุกแบบจะเป็นจานคู่',
    use: 'งานขับเคลื่อนที่เลือกการจัดแพ็กเกจแบบแบนตามข้อกำหนดของระบบ',
    service: 'พิจารณา air gap ตามแนวแกน ความร้อน ลูกปืน และแม่เหล็ก',
    magnets: true,
    rotorWinding: false,
    brushes: false,
    geometry: 'axial',
  },
]
export const motorById = (id: MotorId) =>
  MOTOR_TYPES.find((type) => type.id === id)!
export type MotorPart =
  | 'housing'
  | 'stator-core'
  | 'stator-winding'
  | 'rotor-core'
  | 'rotor-winding'
  | 'magnet'
  | 'cage'
  | 'commutator'
  | 'brush'
  | 'slip-ring'
  | 'bearing'
  | 'shaft'
  | 'hall'
export const PART_LABELS: Record<MotorPart, string> = {
  housing: 'ตัวเรือน / ฝาครอบ',
  'stator-core': 'แกนสเตเตอร์',
  'stator-winding': 'ขดลวดสเตเตอร์',
  'rotor-core': 'แกนโรเตอร์ / ช่องกั้นฟลักซ์',
  'rotor-winding': 'ขดลวดโรเตอร์',
  magnet: 'แม่เหล็กถาวร N / S',
  cage: 'แท่งกรงและวงแหวนลัดวงจร',
  commutator: 'คอมมิวเตเตอร์แบบแบ่งซี่',
  brush: 'แปรงสัมผัส',
  'slip-ring': 'วงแหวน slip ring ต่อเนื่อง',
  bearing: 'ตลับลูกปืน',
  shaft: 'เพลา',
  hall: 'Hall sensor',
}
