import * as T from 'three'
import { gid } from '../../../simulator/battery/labTopology.ts'
import type { Topology } from '../../../simulator/battery/labTopology.ts'
import { Kit } from '../battery-library/lab/parts.ts'
import type { Point } from '../battery-library/lab/parts.ts'
// Keep the same cells, terminals and sense harness. The expanded teaching PCB is drawn
// beside the pack and connected to its inspection header, in the same mm coordinate system.
export function withBoard(base: Kit, t: Topology) {
  const k = new Kit()
  k.parts = new Map(base.parts)
  k.pieces = [...base.pieces]
  const x = t.width / 2 + 174,
    back = -t.depth / 2 - 47
  const n = t.groups.length
  k.add('PCB', 'แผง BMS', 'แสดงภาคควบคุมขยายเพื่อการสอน', 'FR-4')
  k.put('ink', [x, -30, -30], [242, 16, 212])
  k.put('pcb', [x, 25, -30], [238, 5, 208])
  for (const dx of [-109, 109])
    for (const dz of [-125, 65]) {
      k.pin('steel', x + dx, -3, dz, 9, 60)
      k.pin('steel', x + dx, 30, dz, 13, 6)
      k.put('rubber', [x + dx, 33.1, dz], [8, 0.6, 2])
      k.pin('rubber', x + dx, -57, dz, 18, 39)
    }
  for (const [key, dx, z, size] of [
    ['AFE', -55, -45, 47],
    ['MCU', 13, -45, 48],
    ['CHG', 79, -88, 32],
    ['DSG', 79, -33, 32],
  ] as const) {
    k.add(key, key, 'วงจรตรวจวัดและควบคุม', 'IC')
    k.put('rubber', [x + dx, 34, z], [size, 12, size])
    k.put('ink', [x + dx, 40, z], [size * 0.73, 2, size * 0.73])
    k.pin('gold', x + dx - size * 0.31, 41, z - size * 0.31, 4, 1.4)
    for (let j = 0; j < 9; j++)
      for (const sign of [-1, 1])
        k.put(
          'steel',
          [x + dx + sign * (size / 2 + 2), 30, z + ((j - 4) * size) / 10],
          [7, 4, 2],
          'box',
        )
    if (key === 'CHG' || key === 'DSG') k.pin('ivory', x + dx, 33, z + 21, 9, 10)
  }
  k.add('ACTIVE', 'Active converter', 'ตัวอย่างวงจรถ่ายพลังงาน', 'Cu / ferrite')
  for (let j = 0; j < 3; j++) {
    k.pin('ink', x - 53 + 39 * j, 37, -102, 31, 19)
    k.pin('copper', x - 53 + 39 * j, 46, -102, 26, 12)
    k.pin('ink', x - 53 + 39 * j, 53, -102, 12, 4)
  }
  for (let i = 0; i < n; i++) {
    const at = x + ((i - (n - 1) / 2) * 190) / n
    k.add('R' + gid(i).slice(1), 'Passive · ' + gid(i), 'ระบายพลังงานของกลุ่ม', 'Ceramic')
    k.put('gold', [at, 28, 30], [Math.min(14, 145 / n), 2, 62], 'box')
    k.put('ivory', [at, 34, 32], [Math.min(14, 155 / n), 10, 40])
    k.put('ink', [at, 39, 32], [Math.min(8, 90 / n), 0.8, 19], 'box')
  }
  k.add('IO', 'พอร์ตสัญญาณและตัวเก็บประจุ', 'จุดเชื่อมต่ออุปกรณ์ภายนอก', 'PA / Cu')
  for (let j = 0; j < 8; j++) {
    const a = x - 84 + j * 24
    k.put('gold', [a, 27.8, -8], [1.2, 0.5, 28], 'box')
    k.put('steel', [a, 28.6, 4], [4, 1.1, 4])
    k.pin('steel', a, 28, -19, 3, 1)
    k.put('gold', [a, 28, 57], [2, 1, 14], 'box')
    k.pin('gold', a, 29, 64, 4, 2)
  }
  for (let i = 0; i < 4; i++) {
    k.pin('ink', x - 93, 37, -91 + 14 * i, 10, 19)
    k.pin('steel', x - 93, 47, -91 + 14 * i, 9, 2)
  }
  k.put('ivory', [x + 76, 34, -118], [62, 13, 15])
  for (let j = 0; j < 10; j++) k.pin('gold', x + 49 + 6 * j, 42, -118, 2, 9)
  k.add('HEADER', 'ขั้วสายวัด', 'รับแรงดันจากจุดร่วม', 'PA / Cu')
  k.put('ivory', [x - 101, 34, -39], [16, 14, 126])
  for (const node of t.nodes) {
    const sx = (node.id / n - 0.5) * Math.min(t.width * 0.52, 210) * 0.8
    const z = -95 + (node.id / n) * 112
    k.add('SIGNAL' + node.id, 'N' + node.id, 'จุดวัดแรงดัน', 'Cu', -1, { node: node.id })
    k.line(
      'seal',
      [
        [sx, 65, back + 24],
        [sx, 111, back - 33 - node.id * 3],
        [x - 157, 111, back - 33 - node.id * 3],
        [x - 130, 87, z],
        [x - 101, 40, z],
      ],
      1.4,
    )
  }
  // Separate the detachable board from the bench load for the vehicle display.
  const boardEnd = k.pieces.length
  k.add('DEVICE', 'Charger / DC load', 'แหล่งจ่ายหรือโหลดภายนอก', 'Al')
  k.put('alloy', [x, -10, -232], [180, 128, 97])
  k.put('ink', [x, 53, -232], [176, 6, 95])
  for (let j = -4; j <= 4; j++) k.put('steel', [x + j * 13, 58, -238], [6, 5, 61])
  for (const sign of [-1, 1]) k.pin(sign === 1 ? 'red' : 'blue', x - sign * 76, 60, -220, 14, 12)
  const edge = t.width / 2 - 9
  const paths: Point[][] = [
    [
      [edge, 73, back],
      [edge, 126, back - 20],
      [x - 119, 126, -220],
      [x - 76, 64, -220],
    ],
    [
      [x + 76, 64, -220],
      [x + 79, 88, -176],
      [x + 79, 41, -105],
    ],
    [
      [x + 79, 41, -72],
      [x + 79, 47, -60],
      [x + 79, 41, -49],
    ],
    [
      [x + 97, 35, -33],
      [x + 138, 76, -64],
      [x + 137, 131, back - 100],
      [-edge, 131, back - 100],
      [-edge, 73, back],
    ],
  ]
  paths.forEach((path, i) => {
    k.add('POWER' + i, 'สายกำลัง', 'เส้นทางกระแสจำลอง', 'Cu')
    k.line(i ? 'blue' : 'red', path, 4)
  })
  return { kit: k, boardEnd, paths: paths.map((path) => curve(path)), x }
}
export function curve(path: Point[]) {
  return new T.CatmullRomCurve3(path.map((point) => new T.Vector3(...point)))
}
