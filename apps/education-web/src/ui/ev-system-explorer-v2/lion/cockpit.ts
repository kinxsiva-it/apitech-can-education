import * as T from 'three'
import type { Point, ModelPart, MaterialKind } from '../model'
import { fixtures, sides, move } from './fixtures.ts'

export const bars: Point = [0.221, 0.371, 0]
export function cockpit(parts: ModelPart[]) {
  const first = parts.length
  const { tube, box, add, pin } = fixtures(parts, 'controls')
  tube(
    'bar-neck',
    'แกนแฮนด์',
    [
      [-0.535, 1.207, 0],
      [-0.487, 1.289, 0],
      [-0.398, 1.386, 0],
    ],
    0.052,
    'black',
  )
  for (const s of sides) {
    const id = '-' + s
    pin('master-bowl' + id, 'กระปุกน้ำมันเบรก', [-0.468, 1.409, 0.225 * s], 0.034, 0.033, 'alloy')
    pin('master-cap' + id, 'ฝาปิดกระปุก', [-0.468, 1.427, 0.225 * s], 0.036, 0.009, 'black')
    tube(
      'mirror-arm' + id,
      'ก้านกระจกพับมุม',
      [
        [-0.466, 1.377, s * 0.209],
        [-0.466, 1.484, s * 0.226],
        [-0.465, 1.516, s * 0.251],
        [-0.448, 1.606, s * 0.353],
      ],
      0.0075,
      'black',
    )
    tube(
      'mirror-boot' + id,
      'ยางหุ้มขากระจก',
      [
        [-0.454, 1.571, s * 0.313],
        [-0.444, 1.628, s * 0.374],
      ],
      0.018,
      'rubber',
    )
    pin('mirror-lock' + id, 'แป้นเกลียวกระจก', [-0.466, 1.429, s * 0.218], 0.015, 0.027, 'black')
    const profile: [number, number][] = [
      [-0.088, -0.032],
      [-0.076, 0.006],
      [-0.051, 0.035],
      [0.052, 0.07],
      [0.076, 0.07],
      [0.09, 0.049],
      [0.088, -0.017],
      [0.067, -0.034],
      [0.008, -0.056],
      [-0.054, -0.061],
      [-0.077, -0.052],
    ]
    const rot: Point = [0, -s * 1.26, -s * 0.17]
    for (const face of [false, true])
      add(
        (face ? 'mirror' : 'mirror-case') + id,
        face ? 'กระจกมองหลัง' : 'หลังกระจก',
        [-0.445 + (face ? 0.027 : 0), 1.659, (0.405 + (face ? 0.008 : 0)) * s],
        {
          kind: 'panel',
          profile: profile.map(([u, v]) => [u * (face ? 0.93 : 1), v * (face ? 0.91 : 1)]),
          depth: face ? 0.004 : 0.027,
          bevel: face ? 0.002 : 0.012,
        },
        face ? 'chrome' : 'black',
        { rotation: rot },
      )
    tube(
      'indicator-neck' + id,
      'ขายึดไฟเลี้ยว',
      [
        [-0.422, 1.328, s * 0.035],
        [-0.479, 1.298, s * 0.19],
      ],
      0.012,
      'black',
    )
    box(
      'indicator-base' + id,
      'กรอบไฟเลี้ยว',
      [-0.478, 1.299, 0.197 * s],
      [0.048, 0.043, 0.094],
      'black',
      0.015,
    )
    box(
      'indicator-lens' + id,
      'เลนส์ไฟเลี้ยว',
      [-0.506, 1.299, 0.197 * s],
      [0.026, 0.036, 0.087],
      'chrome',
      0.012,
    )
    for (let i = -2; i <= 2; i++)
      box(
        'indicator-flute' + id + '-' + i,
        'เหลี่ยมสะท้อนแสง',
        [-0.52, 1.299, 0.197 * s + 0.014 * i],
        [0.003, 0.023, 0.006],
        'glazing',
        0,
      )
    tube(
      'display-mount' + id,
      'ขายึดหน้าจอ',
      [
        [-0.398, 1.372, s * 0.05],
        [-0.508, 1.386, s * 0.05],
      ],
      0.011,
      'black',
    )
    tube(
      'headlight-mount' + id,
      'ฐานโคมไฟหน้า',
      [
        [-0.573, 0.93, s * 0.125],
        [-0.765, 0.854, s * 0.1],
      ],
      0.012,
      'black',
      { exterior: false },
    )
  }
  // All segments lie in the same tilted instrument plane, facing the rider.
  const tilt = -0.55,
    rotation: Point = [0, 0, tilt],
    c = Math.cos(tilt),
    s = Math.sin(tilt)
  const panel = (
    id: string,
    l: string,
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    m: MaterialKind,
    r = 0.001,
  ) =>
    box(id, l, [-0.507 + x * c - y * s, 1.405 + x * s + y * c, z], [dx, dy, dz], m, r, { rotation })
  panel('display-housing', 'หน้าปัดดิจิทัล', 0, 0, 0, 0.119, 0.036, 0.237, 'black', 0.016)
  panel('display-glass', 'กระจกหน้าจอ', 0, 0.019, 0, 0.098, 0.006, 0.22, 'black', 0.003)
  for (let i = 0; i < 7; i++)
    panel(
      'display-segment-' + i,
      'แถบระดับแบตเตอรี่',
      0.033 - i * 0.005,
      0.023,
      -0.076,
      0.003,
      0.001,
      0.017,
      i === 0 ? 'ruby' : i < 4 ? 'lcd' : 'signal',
      0,
    )
  for (const j of [-1, 1]) {
    const z = 0.016 * j
    for (const k of [-1, 1]) {
      panel(
        'lcd-end-' + j + '-' + k,
        'ส่วนแสดงความเร็ว',
        -0.012 + 0.025 * k,
        0.023,
        z,
        0.003,
        0.001,
        0.019,
        'lcd',
        0,
      )
      for (const m of [-1, 1])
        panel(
          'lcd-digit-' + j + '-' + k + '-' + m,
          'ส่วนแสดงความเร็ว',
          -0.012 + 0.012 * k,
          0.023,
          z + 0.011 * m,
          0.021,
          0.001,
          0.003,
          'lcd',
          0,
        )
    }
  }
  for (let i = 0; i < 6; i++)
    panel(
      'lcd-odo-' + i,
      'แถบระยะทาง',
      0.033,
      0.023,
      -0.026 + 0.01 * i,
      0.007,
      0.001,
      0.005,
      'signal',
      0,
    )
  for (const part of parts.slice(first)) {
    if (part.name.startsWith('headlight-')) continue
    part.position[0] += 0.119
  }
  const front = fixtures(parts, 'controls', { opening: 'front' })
  const face = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -0.432)
  const base: Point = [-0.806, 0.889, 0]
  function lamp(u: number, v: number, d: number): Point {
    const p = new T.Vector3(-d, v, u).applyQuaternion(face)
    return move(base, [p.x, p.y, p.z])
  }
  const mask: [number, number][] = [
    [-0.181, 0.056],
    [-0.164, 0.076],
    [0.164, 0.076],
    [0.181, 0.056],
    [0.169, -0.016],
    [0.115, -0.065],
    [-0.115, -0.065],
    [-0.169, -0.016],
  ]
  const angle = new T.Euler().setFromQuaternion(
    face
      .clone()
      .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -Math.PI / 2)),
  )
  const plate = (name: string, l: string, d: number, n: number, depth: number, m: MaterialKind) =>
    front.add(
      name,
      l,
      lamp(0, 0, d),
      { kind: 'panel', profile: mask.map(([u, v]) => [u * n, v * n]), bevel: 0.004, depth },
      m,
      { rotation: [angle.x, angle.y, angle.z] },
    )
  plate('headlight-bezel', 'ปีกขอบหน้ากาก', -0.021, 1.101, 0.049, 'enamel')
  plate('headlight-case', 'กรอบโคมไฟหน้า', -0.022, 1, 0.057, 'black')
  plate('headlight-lens', 'เลนส์ใสหน้าโคม', 0.037, 0.963, 0.003, 'glazing')
  const rim = [
    [-0.16, 0.052],
    [-0.155, 0.005],
    [-0.142, -0.015],
    [-0.107, -0.042],
    [-0.08, -0.045],
    [0.08, -0.045],
    [0.107, -0.042],
    [0.142, -0.015],
    [0.155, 0.005],
    [0.16, 0.052],
  ] as const
  for (const k of [-1, 1])
    front.tube(
      'lens-ring-' + k,
      'ขอบนำแสงรูปตัวยู',
      rim.map(([u, v]) => lamp(u, v, k > 0 ? 0.029 : 0.022)),
      k > 0 ? 0.007 : 0.011,
      k > 0 ? 'lamp' : 'chrome',
    )
  front.box(
    'projector',
    'โคมสะท้อนแสง',
    lamp(0, 0.017, 0.015),
    [0.019, 0.056, 0.17],
    'chrome',
    0.009,
    { rotation: [0, 0, -0.432] },
  )
  for (const k of [-1, 0, 1]) {
    front.pin(
      'optic-' + k,
      'เลนส์โปรเจกเตอร์',
      lamp(k * 0.047, 0.017, 0.027),
      0.022,
      0.009,
      'black',
      { rotation: [0, 0, Math.PI / 2 - 0.432] },
    )
    front.pin('led-' + k, 'แกนหลอด LED', lamp(k * 0.047, 0.017, 0.032), 0.013, 0.005, 'lamp', {
      rotation: [0, 0, Math.PI / 2 - 0.432],
    })
  }
  const crest: [number, number][] = [
    [-0.033, 0.019],
    [0, 0.027],
    [0.033, 0.019],
    [0.025, -0.008],
    [0, -0.033],
    [-0.025, -0.008],
  ]
  const emblem = new T.Euler().setFromQuaternion(
    new T.Quaternion()
      .setFromAxisAngle(new T.Vector3(0, 0, 1), -0.68)
      .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -Math.PI / 2)),
  )
  for (const i of [0, 1])
    front.add(
      'shield-' + i,
      'ตราโล่หน้ารถ',
      [-0.608 - i * 0.004, 1.192 + i * 0.003, 0],
      {
        kind: 'panel',
        profile: crest.map(([u, v]) => [u * (i ? 0.8 : 1), v * (i ? 0.8 : 1)]),
        depth: 0.005,
        bevel: 0.002,
      },
      i ? 'black' : 'chrome',
      { rotation: [emblem.x, emblem.y, emblem.z] },
    )
  const tail = fixtures(parts, 'controls', { opening: 'base' })
  tail.box('tail-housing', 'กรอบโคมท้าย', [1.026, 0.751, 0], [0.057, 0.222, 0.365], 'black', 0.023)
  tail.box('tail-light', 'ไฟท้ายแนวนอน', [1.057, 0.823, 0], [0.019, 0.043, 0.305], 'ruby', 0.008)
  tail.box('tail-inset', 'แผงใต้ไฟท้าย', [1.055, 0.714, 0], [0.018, 0.118, 0.257], 'enamel', 0.008)
  for (const k of sides) {
    tail.box(
      'tail-leg-' + k,
      'โคมท้ายแนวตั้ง',
      [1.055, 0.74, k * 0.161],
      [0.019, 0.179, 0.023],
      'ruby',
      0.009,
    )
    tail.box(
      'tail-signal-' + k,
      'ไฟเลี้ยวท้าย',
      [1.066, 0.714, k * 0.161],
      [0.004, 0.096, 0.014],
      'chrome',
      0.002,
    )
  }
}
