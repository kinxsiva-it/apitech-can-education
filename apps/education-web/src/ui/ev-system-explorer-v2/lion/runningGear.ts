import type { ModelPart, Point } from '../model'
import { fixtures, axle, axles, sides } from './fixtures.ts'

export function runningGear(parts: ModelPart[]) {
  const { box, pin, tube, skin } = fixtures(parts, 'chassis')
  const chassis = fixtures(parts, 'chassis', { exterior: false })
  for (const s of sides) {
    const i = s > 0 ? 1 : 0,
      z = s * 0.14,
      f = s * 0.125
    // Twin cradles run below the deck and return under the saddle.
    chassis.tube(
      'frame-loop-' + i,
      'โครงหลักแบบก้าวผ่าน',
      [
        [-0.476, 1.154, z],
        [-0.539, 0.91, z],
        [-0.503, 0.592, z],
        [-0.351, 0.278, z],
        [-0.253, 0.213, z],
        [0.233, 0.214, z],
        [0.475, 0.295, z],
        [0.607, 0.519, z],
        [0.944, 0.571, z],
      ],
      0.022,
      'steel',
    )
    chassis.tube(
      'frame-brace-' + i,
      'โครงรับเบาะ',
      [
        [0.095, 0.209, z],
        [0.072, 0.329, z * 1.62],
        [0.068, 0.663, z * 1.62],
        [0.063, 0.789, z],
        [0.192, 0.835, z],
        [0.517, 0.847, z],
        [0.9, 0.89, z],
        [0.948, 0.838, z],
        [0.94, 0.57, z],
      ],
      0.017,
      'black',
    )
    chassis.tube(
      'subframe-' + i,
      'โครงท้าย',
      [
        [0.485, 0.3, z],
        [0.594, 0.507, z],
        [0.594, 0.857, z],
      ],
      0.018,
      'steel',
    )
    chassis.box(
      'pack-support-' + s,
      'ฐานรองถาดแบตเตอรี่',
      [0.306, 0.338, z],
      [0.531, 0.022, 0.044],
      'black',
    )
    chassis.tube(
      'steering-frame-link-' + i,
      'ค้ำคอรถ',
      [
        [-0.476, 1.154, z],
        [-0.476, 1.154, 0],
      ],
      0.025,
      'steel',
    )
    chassis.tube(
      'seat-support-' + s,
      'จุดหมุนเบาะ',
      [
        [0.105, 0.818, z],
        [0.032, 0.85, z],
      ],
      0.017,
      'alloy',
    )
    tube(
      'swingarm-' + i,
      'สวิงอาร์ม',
      [
        [0.392, 0.248, z],
        [0.591, 0.251, z],
        [0.85, 0.25, z],
      ],
      0.026,
      'black',
    )
    tube(
      'fork-upper-' + i,
      'แกนโช้กหน้า',
      [
        [-0.806, 0.385, f],
        [-0.466, 1.178, f],
      ],
      0.018,
      'chrome',
    )
    tube(
      'fork-lower-' + i,
      'กระบอกโช้กหน้า',
      [
        [-0.85, 0.25, f],
        [-0.791, 0.41, f],
      ],
      0.026,
      'chrome',
    )
    for (let j = 0; j < 11; j++)
      pin(
        'fork-collar-' + i + '-' + j,
        'ยางจีบป้องกันฝุ่น',
        [-0.789 + j * 0.0055, 0.416 + j * 0.015, f],
        0.032,
        0.009,
        'rubber',
        { rotation: [0, 0, -0.354] },
      )
    tube(
      'fork-boot-' + s,
      'ปลอกโช้ก',
      [
        [-0.79, 0.413, f],
        [-0.729, 0.583, f],
      ],
      0.027,
      'rubber',
    )
    chassis.tube(
      'lower-yoke-' + i,
      'แผงคอล่าง',
      [
        [-0.585, 0.9, f],
        [-0.542, 0.929, 0],
      ],
      0.022,
      'alloy',
    )
    chassis.tube(
      'upper-yoke-' + i,
      'แผงคอบน',
      [
        [-0.466, 1.178, f],
        [-0.476, 1.154, 0],
      ],
      0.024,
      'alloy',
    )
    pin('front-dropout-' + i, 'หูยึดเพลาล้อหน้า', [-0.85, 0.25, f], 0.029, 0.049, 'chrome', {
      rotation: axle,
    })
    pin('rear-dropout-' + i, 'หูยึดเพลามอเตอร์', [0.85, 0.25, z], 0.031, 0.045, 'alloy', {
      rotation: axle,
    })
    tube(
      'rear-shock-body-' + s,
      'โช้กหลัง',
      [
        [0.836, 0.25, z],
        [0.747, 0.645, z],
      ],
      0.021,
      'chrome',
    )
    const path = Array.from({ length: 121 }, (_, j): Point => {
      const t = j / 120,
        a = t * 16 * Math.PI
      return [0.818 - 0.059 * t + 0.034 * Math.cos(a), 0.332 + 0.264 * t, z + 0.034 * Math.sin(a)]
    })
    tube('rear-shock-spring-' + s, 'สปริงโช้กหลัง', path, 0.006, 'black')
    for (const j of [0, 1])
      pin(
        'shock-spring-seat-' + i + '-' + j,
        'บ่ารับสปริง',
        [0.82 - 0.063 * j, 0.324 + 0.279 * j, z],
        0.039,
        0.021,
        j ? 'black' : 'ruby',
        { rotation: [0, 0, 0.22] },
      )
    const opening = s > 0 ? 'right' : 'left'
    skin(
      'swingarm-shell-' + s,
      'ฝาครอบข้างสวิงอาร์ม',
      'x',
      [
        [0.471, 0.239, 0.277, 0.024, s * 0.172],
        [0.511, 0.218, 0.309, 0.039, s * 0.177],
        [0.679, 0.196, 0.314, 0.047, s * 0.177],
        [0.84, 0.178, 0.32, 0.053, s * 0.175],
        [0.912, 0.192, 0.308, 0.049, s * 0.175],
        [0.939, 0.233, 0.277, 0.031, s * 0.17],
      ],
      'chrome',
      0.54,
      { opening },
    )
    tube(
      'axle-conduit-' + s,
      'ปลอกหุ้มสายเพลา',
      [
        [0.706, 0.514, s * 0.192],
        [0.712, 0.343, s * 0.192],
        [0.764, 0.25, s * 0.19],
      ],
      0.023,
      'rubber',
      { opening },
    )
    tube(
      'arm-bead-' + s,
      'สันฝาครอบ',
      [
        [0.527, 0.262, s * 0.216],
        [0.648, 0.253, s * 0.224],
        [0.87, 0.247, s * 0.228],
        [0.915, 0.25, s * 0.221],
      ],
      0.004,
      'alloy',
      { opening },
    )
    for (const j of [0, 1])
      pin(
        'arm-screw-' + s + '-' + j,
        'สกรูฝาครอบ',
        [0.616 + j * 0.24, 0.254 - j * 0.008, s * (0.221 + j * 0.007)],
        0.01,
        0.01,
        'alloy',
        { rotation: axle, opening },
      )
    tube(
      'footpeg-frame-mount-' + i,
      'ขายึดพักเท้า',
      [
        [0.425, 0.259, z],
        [0.404, 0.263, s * 0.28],
      ],
      0.02,
      'black',
    )
    tube(
      'footpeg-' + i,
      'พักเท้าผู้ซ้อน',
      [
        [0.404, 0.264, s * 0.28],
        [0.255, 0.247, s * 0.28],
      ],
      0.018,
      'chrome',
    )
    tube(
      'peg-grip-' + i,
      'ยางพักเท้า',
      [
        [0.331, 0.256, s * 0.28],
        [0.258, 0.247, s * 0.28],
      ],
      0.021,
      'rubber',
    )
    box(
      'footpeg-bracket-' + i,
      'สลักพักเท้า',
      [0.401, 0.263, s * 0.28],
      [0.046, 0.047, 0.049],
      'black',
    )
  }
  chassis.tube(
    'steering-head',
    'คอรถ',
    [
      [-0.542, 0.929, 0],
      [-0.476, 1.154, 0],
      [-0.394, 1.258, 0],
    ],
    0.04,
    'black',
  )
  pin('swingarm-pivot', 'จุดหมุนสวิงอาร์ม', [0.392, 0.248, 0], 0.022, 0.348, 'steel', {
    rotation: axle,
  })
  for (const [j, x, y] of [
    [0, -0.259, 0.214],
    [1, 0.095, 0.209],
    [2, 0.599, 0.518],
    [3, 0.063, 0.81],
    [4, 0.896, 0.888],
  ] as const)
    chassis.tube(
      'cross-brace-' + j,
      'คานขวาง',
      [
        [x, y, -0.14],
        [x, y, 0.14],
      ],
      0.016,
      'black',
    )
  for (const wheel of ['front', 'rear'] as const) {
    const [x, y] = axles[wheel],
      front = wheel === 'front',
      prefix = wheel + '-'
    const rolling = fixtures(parts, 'wheels', { rotationGroup: wheel }),
      fixed = fixtures(parts, 'wheels')
    rolling.add(prefix + 'tire', 'ยางถนน', axles[wheel], { kind: 'tyre' }, 'road')
    rolling.add(
      prefix + 'rim',
      'ล้อแม็ก',
      axles[wheel],
      { kind: 'ring', inner: 0.157, outer: 0.178, depth: 0.09 },
      'black',
    )
    for (const s of sides)
      rolling.add(
        prefix + 'bead-' + s,
        'ขอบกระทะล้อ',
        [x, y, s * 0.044],
        { kind: 'torus', radius: 0.172, tube: 0.005 },
        'black',
      )
    for (let j = 0; j < 10; j++) {
      const angle = (j * Math.PI) / 5
      rolling.box(
        prefix + 'spoke-' + j,
        'ก้านล้อแม็ก',
        [
          x + (front ? 0.1 : 0.155) * Math.cos(angle),
          y + (front ? 0.1 : 0.155) * Math.sin(angle),
          0,
        ],
        [front ? 0.135 : 0.021, 0.014, 0.042],
        'black',
        0.005,
        { rotation: [0, 0, angle + 0.145] },
      )
    }
    if (front) {
      rolling.pin('front-hub', 'ดุมล้อหน้า', [x, y, 0], 0.045, 0.094, 'black', { rotation: axle })
      fixed.pin('front-fixed-axle', 'เพลาล้อหน้า', [x, y, 0], 0.012, 0.32, 'steel', {
        rotation: axle,
      })
      for (const s of sides) {
        fixed.pin('front-axle-spacer-' + s, 'บูชรองดุม', [x, y, s * 0.076], 0.023, 0.061, 'alloy', {
          rotation: axle,
        })
        fixed.pin('front-axle-nut-' + s, 'น็อตยึดแกนล้อ', [x, y, s * 0.154], 0.017, 0.019, 'ruby', {
          rotation: axle,
        })
        fixed.pin('front-axle-cap-' + s, 'หัวสกรูเพลา', [x, y, s * 0.164], 0.007, 0.003, 'black', {
          rotation: axle,
        })
      }
    } else
      rolling.add(
        'rear-hub',
        'วงยึดมอเตอร์',
        [x, y, 0],
        { kind: 'ring', inner: 0.146, outer: 0.161, depth: 0.09 },
        'black',
      )
    // The brake side faces away from the hero view, like the close-up photographs.
    const z = -0.083
    if (!front)
      rolling.add(
        'rear-disc-plinth',
        'ฐานรองจานเบรกหลัง',
        [x, y, -0.064],
        { kind: 'ring', inner: 0.071, outer: 0.088, depth: 0.018 },
        'black',
      )
    rolling.add(
      prefix + 'brake-disc',
      'จานดิสก์เจาะระบายความร้อน',
      [x, y, z],
      { kind: 'ring', inner: 0.085, outer: 0.133, depth: 0.005, holes: 24 },
      'chrome',
    )
    rolling.add(
      prefix + 'disc-carrier',
      'หน้าแปลนจานดิสก์',
      [x, y, -0.076],
      { kind: 'ring', inner: 0.069, outer: 0.094, depth: 0.012 },
      'steel',
    )
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3
      if (front)
        rolling.box(
          prefix + 'disc-web-' + j,
          'ซี่จับจานดิสก์',
          [x + 0.055 * Math.cos(a), y + 0.055 * Math.sin(a), -0.054],
          [0.064, 0.018, 0.054],
          'black',
          0.003,
          { rotation: [0, 0, a] },
        )
      rolling.pin(
        prefix + 'disc-bolt-' + j,
        'สกรูจานเบรก',
        [x + 0.08 * Math.cos(a), y + 0.08 * Math.sin(a), -0.085],
        0.006,
        0.008,
        'chrome',
        { rotation: axle },
      )
    }
    rolling.pin(prefix + 'valve', 'จุ๊บลมยาง', [x, y + 0.148, 0], 0.004, 0.025, 'rubber')
    fixed.box(
      prefix + 'brake-caliper',
      'คาลิเปอร์',
      [x + 0.097, y + 0.066, z],
      [0.058, 0.09, 0.046],
      'black',
      0.013,
      { rotation: [0, 0, 0.5] },
    )
    fixed.tube(
      prefix + 'caliper-mount',
      'ขายึดคาลิเปอร์',
      [
        [x, y, -0.123],
        [x + 0.097, y + 0.066, -0.099],
      ],
      0.015,
      'black',
    )
    for (const s of sides)
      fixed.pin(
        prefix + 'piston-cap-' + s,
        'ฝาลูกสูบเบรก',
        [x + 0.097 - s * 0.01, y + 0.066 + s * 0.017, -0.108],
        0.012,
        0.008,
        'ruby',
        { rotation: axle },
      )
  }
}
