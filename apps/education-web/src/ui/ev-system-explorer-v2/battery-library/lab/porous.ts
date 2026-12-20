import { Kit } from './parts'
import type { BalanceChemistry } from '../../../../simulator/battery/balancing'
import type { Mode } from '../../../../simulator/battery/labSimulation'

export const circuit: [number, number, number][] = [
  [-40, -3, 10],
  [-82, -3, 10],
  [-92, -3, 1],
  [-92, 58, 1],
  [-86, 65, 1],
  [-25, 65, 1],
  [0, 65, 1],
  [25, 65, 1],
  [86, 65, 1],
  [92, 58, 1],
  [92, -3, 1],
  [82, -3, 10],
  [40, -3, 10],
]
// Conceptual magnification only. Positions are diagram units in a separate viewport.
export function porousKit(chem: BalanceChemistry, mode: Mode) {
  const k = new Kit()
  for (const s of [-1, 1]) {
    k.layer(s < 0 ? 0 : 4, chem)
    k.put(s < 0 ? 'copper' : 'alloy', [92 * s, -7, 0], [5, 95, 19])
    k.layer(s < 0 ? 1 : 3, chem)
    for (let j = 0; j < 5; j++)
      for (let n = 0; n < 4; n++) {
        const x = (26 + n * 17 + (j % 2) * 4) * s,
          y = -44 + j * 18
        if (s === -1) {
          for (let i = -2; i <= 2; i++)
            k.put('anode', [x, y + i * 3, 0], [16, 2.3, 16])
        } else k.put('cathode', [x, y, 0], [17, 17, 18], 'orb')
      }
  }
  k.add(
    'SEI',
    'ชั้นผิว · SEI',
    'ยอมให้ Li⁺ ผ่าน ลดปฏิกิริยาข้างเคียงที่ผิวกราไฟต์',
    'Solid electrolyte interphase',
  )
  for (let j = 0; j < 5; j++)
    k.put('sei', [-17 - (j % 2) * 4, -44 + j * 18, 0], [1.8, 15, 16])
  k.add(
    'BIND',
    'โครงข่ายนำไฟฟ้า · Carbon',
    'เชื่อมผิวอนุภาคกับฟอยล์ สารยึดเกาะประคองโครงสร้าง',
    'Carbon black / binder',
  )
  for (const s of [-1, 1])
    for (let n = 0; n < 4; n++) {
      for (let j = 0; j < 4; j++) {
        const x = s * (32 + n * 17),
          y = -35 + j * 18
        k.put('ink', [x, y, 4], [6, 5, 6], 'orb')
        k.put('rubber', [x + s * 6, y, 2], [11, 2, 4])
      }
      k.put('ink', [s * (47 + n * 12), -3, 9], [14, 1.5, 2], 'box')
    }
  k.layer(2, chem)
  for (let row = 0; row < 17; row++)
    for (let j = 0; j < 4; j++) {
      k.put(
        'paper',
        [j * 5 - 8 + (row % 2), -55 + row * 6, 0],
        [3.6, 5, 15],
        'orb',
      )
    }
  k.add(
    'EL',
    'อิเล็กโทรไลต์ · Electrolyte',
    'แทรกในรูพรุน เป็นตัวกลางขนส่งไอออน',
    'ตัวอย่าง LiPF₆ ใน EC / EMC',
  )
  for (let j = 0; j < 120; j++)
    k.put(
      'blue',
      [Math.sin(j * 23) * 15, -8 + Math.cos(j * 9) * 45, 6],
      [1.35, 1.35, 1.35],
      'orb',
    )
  k.add('WIRE', 'วงจรภายนอก · Conductor', 'อิเล็กตรอนไม่ผ่านตัวคั่น', 'Cu')
  for (const s of [-1, 1]) {
    k.line(
      s < 0 ? 'blue' : 'red',
      [
        [s * 92, 33, 1],
        [s * 92, 58, 1],
        [s * 86, 65, 1],
        [s * 17, 65, 1],
      ],
      2.3,
    )
    k.pin(s < 0 ? 'copper' : 'alloy', 92 * s, 42, 1, 9, 7)
    k.put('ivory', [s * 104, 36, 1], [9, 1.8, 2])
    if (s > 0) k.put('ivory', [104, 36, 1], [1.8, 9, 2])
  }
  k.add(
    'LOAD',
    mode === 'charge'
      ? 'แหล่งจ่าย · Source'
      : mode === 'rest'
        ? 'สวิตช์เปิด · Open'
        : 'โหลด · Load',
    'วงจรภายนอกกำหนดทิศกระแส',
    'สัญลักษณ์',
  )
  if (mode === 'rest') {
    k.line(
      'steel',
      [
        [-18, 65, 1],
        [-10, 69, 1],
        [9, 78, 1],
      ],
      2,
    )
    for (const x of [-17, 17]) k.pin('gold', x, 65, 1, 6, 6)
  } else {
    k.put('ink', [0, 65, 1], [36, 16, 11])
    if (mode === 'charge') {
      k.put('blue', [-8, 65, 7], [8, 2, 1])
      k.put('red', [8, 65, 7], [8, 2, 1])
      k.put('red', [8, 65, 7], [2, 8, 1])
    } else
      k.line(
        'amber',
        Array.from({ length: 11 }, (_, n) => [n * 3 - 15, n % 2 ? 61 : 69, 8]),
        1.25,
      )
  }
  return k
}
