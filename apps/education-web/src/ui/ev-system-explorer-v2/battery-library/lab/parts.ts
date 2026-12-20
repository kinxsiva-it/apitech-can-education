import type { Topology } from '../../../../simulator/battery/labTopology.ts'

import type { BalanceChemistry } from '../../../../simulator/battery/balancing.ts'

export type Point = [number, number, number]
export type Finish =
  | 'alloy'
  | 'steel'
  | 'copper'
  | 'rubber'
  | 'seal'
  | 'sleeve'
  | 'anode'
  | 'cathode'
  | 'paper'
  | 'red'
  | 'blue'
  | 'pcb'
  | 'gold'
  | 'ink'
  | 'ivory'
  | 'amber'
  | 'glass'
  | 'sei'
export interface Part {
  id: string
  name: string
  description: string
  material: string
  cell?: string
  node?: number
  layer?: number
}
export interface Piece {
  part: Part
  shape: string
  finish: Finish
  at: Point
  size: Point
  stage: number
  points?: Point[]
  radius?: number
  holes?: number[]
  cut?: boolean
  thin?: boolean
}
export const layers = [
  [
    'Cu',
    'ฟอยล์ทองแดง · Copper',
    'รวบรวม e⁻ ที่ขั้วลบ ส่งผ่านแท็บไปสู่วงจรภายนอก',
    'Cu',
    'copper',
  ],
  [
    'C',
    'กราไฟต์ · Graphite',
    'รับและปล่อย Li⁺ ระหว่างชั้นคาร์บอน มีฟิล์ม SEI บนผิว',
    'Graphite + binder',
    'anode',
  ],
  [
    'SEP',
    'ตัวคั่น · Separator',
    'กั้นการสัมผัสทางไฟฟ้า รูพรุนอิ่มอิเล็กโทรไลต์ให้ไอออนผ่าน',
    'PE / PP',
    'paper',
  ],
  [
    'POS',
    'สารออกฤทธิ์ขั้วบวก · Positive',
    'รับ Li⁺ เมื่อคายประจุ มีคาร์บอนนำไฟฟ้าและสารยึดเกาะ',
    'LiFePO₄ / NMC',
    'cathode',
  ],
  [
    'Al',
    'ฟอยล์อะลูมิเนียม · Aluminium',
    'รวบรวม e⁻ ที่ขั้วบวก เชื่อมกับแท็บบวก',
    'Al',
    'alloy',
  ],
] as const

// A part is a selectable assembly. Its geometric details share one ID.
export class Kit {
  parts = new Map<string, Part>()
  pieces: Piece[] = []
  part!: Part
  stage = -1
  add(
    id: string,
    name: string,
    description: string,
    material: string,
    stage = -1,
    meta: Partial<Part> = {},
  ) {
    this.part = { id, name, description, material, ...meta }
    this.parts.set(id, this.part)
    this.stage = stage
  }
  put(
    finish: Finish,
    at: Point,
    size: Point,
    shape = 'round',
    props: Partial<Piece> = {},
  ) {
    this.pieces.push({
      part: this.part,
      stage: this.stage,
      finish,
      at,
      size,
      shape,
      ...props,
    })
  }
  pin(finish: Finish, x: number, y: number, z: number, d: number, h: number) {
    this.put(finish, [x, y, z], [d, h, d], 'pin')
  }
  line(finish: Finish, points: Point[], radius = 1.3) {
    this.put(finish, [0, 0, 0], [1, 1, 1], 'tube', { points, radius })
  }
  layer(i: number, chem: BalanceChemistry) {
    const [id, name, desc, mat] = layers[i]!
    this.add(
      id,
      name,
      desc,
      i === 3 ? (chem === 'lfp' ? 'LiFePO₄' : 'Li(Ni,Mn,Co)O₂') : mat,
      -1,
      { layer: i },
    )
  }
}

function terminals(k: Kit, x: number, z: number, y: number) {
  k.put('steel', [x, y, z], [64, 3, 100])
  k.put('rubber', [x, y + 0.4, z], [66, 1, 102])
  k.put('ink', [x, y + 1.7, z], [11, 1, 30])
  k.put('steel', [x, y + 2.3, z], [8, 1, 26])
  k.put('rubber', [x, y + 2.85, z], [1, 0.25, 21], 'box')
  for (const sign of [-1, 1]) {
    const a = x + 21 * sign
    k.pin(sign > 0 ? 'red' : 'blue', a, y + 3, z, 18, 3)
    k.pin('steel', a, y + 6, z, 12, 5)
    k.put(sign > 0 ? 'red' : 'blue', [a, y + 1.8, z + 19], [9, 0.5, 2], 'box')
    if (sign > 0) k.put('red', [a, y + 1.8, z + 19], [2, 0.5, 9], 'box')
  }
}
export function packKit(t: Topology, chem: BalanceChemistry) {
  const k = new Kit(),
    w = t.width + 34,
    d = t.depth + 92,
    b = -t.depth / 2 - 39,
    cz = -29
  const side = w / 2 - 6,
    end = d / 2 - 6
  k.add('PAN', 'ถาด · Tray', 'รองรับเซลล์ ขอบพับรอบถาด', 'Al 6061', 4)
  k.put('alloy', [0, -65, cz], [w, 8, d])
  for (const sign of [-1, 1]) {
    k.put('alloy', [side * sign, -4, cz], [6, 116, d - 6])
    k.put('alloy', [0, -4, cz + sign * (end + 3)], [w, 116, 6])
    k.put('steel', [0, -71, cz + sign * d * 0.3], [w - 22, 5, 13])
    k.put('rubber', [0, -75, cz + sign * d * 0.3], [w - 28, 3, 10])
    k.add(
      'CLAMP' + sign,
      'แผ่นกด · End plate',
      'ประคองปลายแถวเซลล์',
      'Al + dielectric',
      4,
    )
    k.put('steel', [sign * (w / 2 - 13), -2, 0], [6, 108, t.depth])
    k.part = k.parts.get('PAN')!
  }
  k.add(
    'COOL',
    'แผ่นระบายความร้อน · Cooling',
    'อุปกรณ์เสริม กระจายความร้อนสู่ฐานถาด',
    'Al + thermal pad',
    4,
  )
  k.put('ink', [0, -59, 0], [t.width, 4, t.depth])
  for (const c of t.cells) {
    const { x, z, id } = c
    k.add(
      id,
      'เซลล์ · Cell ' + id,
      'กักเก็บพลังงาน เคลือบปลอกฉนวน มีช่องระบายแรงดัน',
      chem.toUpperCase() + ' / Graphite',
      3,
      { cell: id },
    )
    k.put('sleeve', [x, 0, z], [66, 114, 102])
    k.put('sleeve', [x, 57, z], [67, 4, 103])
    terminals(k, x, z, 58)
    k.put('sleeve', [x, 59.5, z - 33], [57, 1.2, 29])
    k.put('sleeve', [x, 59.5, z + 33], [57, 1.2, 29])
    k.put('ink', [x, 60.5, z + 34], [38, 0.7, 12], 'box')
    for (let j = 0; j < 8; j++)
      k.put(
        'ivory',
        [x - 14 + j * 3.6, 60.95, z + 34],
        [j % 3 === 0 ? 2 : 1, 0.15, 7],
        'box',
      )
    if (c.g > 0) {
      k.add(
        'DIV-' + id,
        'แผ่นกั้น · Spacer',
        'แยกปลอกของเซลล์ที่อยู่ชิดกัน',
        'PET',
        3,
      )
      k.put('paper', [x - 35, 0, z], [2, 113, 101], 'box')
    }
    if (c.j > 0) {
      k.add('PAD-' + id, 'ฉนวน · Pad', 'กั้นแถวเซลล์', 'PET', 3)
      k.put('paper', [x, 0, z - 53], [66, 113, 2], 'box')
    }
  }
  k.add(
    'BMS',
    'บอร์ดตรวจวัด · BMS',
    'วัดผลต่างศักย์ระหว่างจุดร่วม ไม่ได้วัด SOC โดยตรง',
    'PCB / FR-4',
    4,
  )
  const board = Math.min(t.width * 0.52, 210)
  k.put('ink', [0, -2, b], [board + 6, 118, 51])
  k.put('pcb', [0, 59, b], [board, 4, 48])
  for (let n = 0; n < Math.floor(board / 22); n++) {
    const x = -board / 2 + 12 + n * 22
    k.put('ink', [x, 63, b - 3], [14, 4, 16])
    for (const s of [-1, 1])
      for (let j = 0; j < 5; j++)
        k.put('gold', [x + s * 8, 62, b - 9 + j * 3], [3, 1, 1], 'box')
  }
  k.put('ivory', [0, 63, b + 16], [board * 0.9, 6, 6])
  for (const node of t.nodes) {
    const { id, terminals: pins } = node,
      first = pins[0]!,
      last = pins.at(-1)!
    k.add(
      'N' + id,
      'จุดร่วม · Busbar N' + id,
      'รวมขั้วศักย์เดียวกัน ต่อบวกลบระหว่างกลุ่มที่ติดกัน',
      'Cu ชุบผิว',
      2,
      { node: id },
    )
    for (const x of new Set(pins.map((p) => p.x))) {
      k.put('copper', [x, 68, 0], [15, 3, t.depth - 88], 'rail', {
        holes: pins.filter((p) => p.x === x).map((p) => p.z),
      })
    }
    if (last.x !== first.x)
      k.put(
        'copper',
        [(first.x + last.x) / 2, 71, first.z],
        [last.x - first.x + 12, 3, 12],
      )
    for (const p of pins) {
      k.pin('steel', p.x, 71, p.z, 10, 3)
      k.put('steel', [p.x, 74, p.z], [8, 4, 8], 'hex')
      k.put('ink', [p.x, 76.1, p.z], [5, 0.3, 1], 'box')
    }
    k.add(
      'TAP' + id,
      'สายวัด · Sense N' + id,
      'ต่อจุดร่วมเข้าชุดตรวจวัดแรงดัน',
      'Cu / PVC',
      5,
      { node: id },
    )
    const socket = (id / (t.nodes.length - 1) - 0.5) * board * 0.8
    k.line(
      id === 0 ? 'blue' : id === t.nodes.length - 1 ? 'red' : 'amber',
      [
        [first.x, 72, first.z],
        [first.x, 79, first.z - 12],
        [first.x * 0.98, 79, b + 45],
        [socket, 74, b + 23],
        [socket, 65, b + 16],
      ],
      1.25,
    )
  }
  k.add(
    'NTC',
    'เซนเซอร์อุณหภูมิ · NTC',
    'ตรวจอุณหภูมิที่ผิวเซลล์ ไม่ได้วัดทุกเซลล์',
    'Thermistor',
    5,
  )
  const probe =
    t.cells[Math.floor((t.groups.length - 1) / 2) * t.groups[0]!.cells.length]!
  k.put('ink', [probe.x, 61, probe.z - 28], [12, 3, 9])
  k.line('seal', [
    [probe.x, 62, probe.z - 28],
    [probe.x, 71, probe.z - 37],
    [0, 72, b + 26],
    [0, 65, b + 16],
  ])
  for (const sign of [-1, 1]) {
    const x = (w / 2 - 26) * sign,
      pin = sign < 0 ? t.nodes[0]!.terminals[0]! : t.nodes.at(-1)!.terminals[0]!
    const color = sign < 0 ? 'blue' : 'red'
    k.add(
      'OUT' + sign,
      'ขั้วออก · Output ' + (sign < 0 ? '−' : '+'),
      'จุดต่อวงจรภายนอก',
      'Cu / PA',
      4,
      { node: sign < 0 ? 0 : t.groups.length },
    )
    k.put('ink', [x, 0, b], [23, 122, 39])
    k.put(color, [x, 61, b + 8], [10, 1.5, 2], 'box')
    if (sign > 0) k.put(color, [x, 61, b + 8], [2, 1.5, 10], 'box')
    k.pin(color, x, 64, b - 8, 20, 9)
    k.pin('steel', x, 71, b - 8, 12, 8)
    k.add(
      sign < 0 ? 'SHUNT' : 'FUSE',
      sign < 0 ? 'ชันต์ · Shunt' : 'ฟิวส์ · Fuse',
      'ตัวอย่างอุปกรณ์เสริมในทางกระแสหลัก',
      sign < 0 ? 'MnCu' : 'Ceramic / Cu',
      5,
    )
    k.line(
      color,
      [
        [pin.x, 73, pin.z],
        [pin.x, 83, pin.z - 18],
        [x, 83, b + 27],
        [x, 75, b - 8],
      ],
      3,
    )
    k.put(sign > 0 ? 'ivory' : 'steel', [x, 82, b + 19], [13, 10, 20])
    if (sign > 0) {
      k.add(
        'K1',
        'คอนแทคเตอร์ · Contactor',
        'อุปกรณ์เสริมสำหรับตัดต่อวงจร แสดงตำแหน่งเชิงแนวคิด',
        'Polymer / Cu',
        5,
      )
      k.put('ink', [x, 80, b + 2], [16, 15, 14])
    }
  }
  for (const sign of [-1, 1]) {
    k.add(
      'GUARD' + sign,
      'ฝาครอบขั้ว · Guard',
      'ป้องกันการสัมผัสขั้ว ปลดก่อนตรวจภายใน',
      'PC',
      1,
    )
    k.put('glass', [(sign * t.width) / 4, 94, cz], [t.width / 2 - 2, 4, d - 24])
    k.put(
      'amber',
      [(sign * t.width) / 4, 97, cz + end - 13],
      [t.width / 2 - 4, 2, 4],
    )
  }
  k.add('SEAL', 'ปะเก็น · Gasket', 'ซีลรอบแนวประกบฝา', 'EPDM', 4)
  for (const s of [-1, 1]) {
    k.put('ink', [s * side, 76, cz], [6, 44, d - 9])
    k.put('rubber', [0, 76, cz + s * (end + 3)], [w - 10, 44, 5])
    k.put('seal', [s * side, 99, cz], [3, 3, d - 9])
    k.put('seal', [0, 99, cz + s * (end + 3)], [w - 10, 3, 3])
  }
  k.add('LID', 'ฝาแพ็ก · Lid', 'ปิดทับแนวซีลและฉนวนขั้ว', 'Al เคลือบผิว', 0)
  k.put('ink', [0, 104, cz], [w, 7, d], 'lid')
  for (const s of [-1, 1]) {
    k.put('steel', [0, 109, cz + s * d * 0.35], [w - 38, 4, 8])
    k.put('rubber', [0, 99, cz + s * d * 0.32], [w - 45, 3, 6])
  }
  k.put('amber', [0, 108, cz], [Math.min(w * 0.58, 150), 1.5, 26])
  for (const x of [-side, side])
    for (const z of [cz - end, cz + end]) {
      k.add(
        'FIX' + x + '-' + z,
        'สกรูและแหวน · Fastener',
        'ยึดฝาในรูตรงขอบถาด',
        'Stainless steel',
        0,
      )
      k.pin('steel', x, 102, z, 4, 18)
      k.put('alloy', [x, 109, z], [10, 2, 10], 'washer')
      k.pin('steel', x, 111, z, 7, 3)
      k.put('ink', [x, 112.6, z], [5, 0.3, 1], 'box')
    }
  return k
}

export function cellKit(chem: BalanceChemistry, unit: boolean) {
  const k = new Kit()
  if (!unit) {
    k.add(
      'CAN',
      'กระป๋อง · Can',
      'รับชุดแผ่นและปิดผนึก ด้านหน้าถอดเป็นส่วนตัด',
      'Al',
    )
    k.put('alloy', [0, 0, -50], [66, 114, 2])
    k.put('alloy', [0, -56, 0], [66, 2, 99])
    for (const s of [-1, 1]) {
      k.put('alloy', [32 * s, 0, -1], [2, 111, 98], 'round', { cut: s < 0 })
      k.put('sleeve', [33.2 * s, 0, -1], [0.5, 110, 98], 'box', { cut: s < 0 })
    }
    k.put('alloy', [0, 0, 49.5], [66, 114, 2], 'round', { cut: true })
    k.put('sleeve', [0, 0, 51], [66, 113, 1], 'round', { cut: true })
    k.add(
      'CAP',
      'ฝาและช่องระบาย · Cap',
      'ซีลฉนวนและขั้วเชื่อมต่อ',
      'Al / elastomer',
    )
    terminals(k, 0, 0, 58)
    k.put('rubber', [0, 56.5, 0], [66.5, 1, 102.5])
    for (const s of [-1, 1]) {
      k.add(
        'TAB' + s,
        'แท็บรวมกระแส · Tab ' + (s < 0 ? '−' : '+'),
        'เชื่อมฟอยล์ชนิดเดียวกันเข้าด้วยกัน',
        s < 0 ? 'Cu' : 'Al',
      )
      k.put(s < 0 ? 'copper' : 'alloy', [s * 21, 51, 0], [12, 13, 85])
    }
  }
  // Mirror the next period at Al, then at Cu. Every unlike pair is separated.
  const order = unit
    ? [0, 1, 2, 3, 4]
    : Array.from({ length: 57 }, (_, i) => [0, 1, 2, 3, 4, 3, 2, 1][i % 8]!)
  const widths = order.map(
    (i) => (unit ? [1, 5, 2, 5, 1] : [0.8, 2.3, 1.1, 2.3, 0.8])[i]!,
  )
  let cursor = -widths.reduce((sum, v) => sum + v, 0) / 2
  order.forEach((i, n) => {
    k.layer(i, chem)
    const w = widths[n]!,
      sep = i === 2,
      foil = i === 0 || i === 4
    const pos = cursor + w / 2
    k.put(
      layers[i]![4],
      [unit ? pos : 0, -3, unit ? 0 : pos],
      unit ? [w, sep ? 102 : 98, 74] : [sep ? 61 : 58, sep ? 99 : 96, w],
      'box',
      { thin: unit },
    )
    if (!unit && foil)
      k.put(layers[i]![4], [i === 0 ? -21 : 21, 46, pos], [9, 9, w], 'box')
    cursor += w
  })
  return k
}
