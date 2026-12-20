import type { FlowRoute, ModelPart, Point, RotationGroup } from './model'

type Options = Partial<
  Pick<ModelPart, 'rotation' | 'rotationGroup' | 'cover' | 'explode' | 'description'>
>
type Add = (
  group: string,
  name: string,
  label: string,
  at: Point,
  shape: ModelPart['shape'],
  surface: ModelPart['material'],
  options?: Options,
) => void

// Dimensions here are visual estimates in the installed coordinate system (metres).
// Author these once for the vehicle, the inspector and the twelve display stations.
export function vehicleDetails(
  add: Add,
  routes: FlowRoute[],
  wheels: Record<RotationGroup, Point>,
) {
  const box = (
    group: string,
    id: string,
    label: string,
    p: Point,
    size: Point,
    mat: ModelPart['material'],
    opt?: Options,
  ) => add(group, id, label, p, { kind: 'box', size, radius: Math.min(...size) * 0.2 }, mat, opt)
  const pin = (
    group: string,
    id: string,
    label: string,
    p: Point,
    radius: number,
    height: number,
    mat: ModelPart['material'],
    opt?: Options,
  ) => add(group, id, label, p, { kind: 'cylinder', radius, height }, mat, opt)
  const axle: Point = [Math.PI / 2, 0, 0]
  for (const s of [-1, 1]) {
    const z = 0.14 * s
    for (const [i, x, y] of [
      [0, -0.38, 0.36],
      [1, 0.27, 0.39],
      [2, 0.32, 0.73],
      [3, 0.23, 0.4],
    ] as const) {
      add(
        'chassis',
        `weld-${s}-${i}`,
        'แนวเชื่อมคานขวาง',
        [x, y, z - s * 0.012],
        { kind: 'torus', radius: 0.016, tube: 0.003 },
        'alloy',
      )
    }
    for (const [i, y] of [0.536, 0.55, 0.78, 0.825].entries()) {
      const x = y < 0.56 ? -0.63 - (0.56 - y) * 0.36 : -0.55 - (0.84 - y) * 0.28
      pin(
        'chassis',
        `fork-collar-${s}-${i}`,
        'ปลอกและซีลแกนโช้ค',
        [x, y, s * 0.125],
        0.025,
        0.012,
        i === 1 ? 'rubber' : 'steel',
        { rotation: [0, 0, -0.28] },
      )
    }
    pin(
      'chassis',
      'pivot-bolt-' + s,
      'สลักสวิงอาร์ม',
      [0.23, 0.4, s * 0.168],
      0.016,
      0.011,
      'alloy',
      { rotation: axle },
    )
    for (let j = -3; j <= 3; j++)
      add(
        'chassis',
        `peg-grip-${s}-${j}`,
        'ยางกันลื่นพักเท้า',
        [0.17, 0.35, s * 0.28 + j * 0.01],
        { kind: 'torus', radius: 0.014, tube: 0.002 },
        'dark',
      )

    box(
      'controls',
      'switch-pod-' + s,
      'ประกับสวิตช์และตัวเรือนเซนเซอร์',
      [-0.534, 1.008, 0.211 * s],
      [0.059, 0.055, 0.046],
      'dark',
    )
    box(
      'controls',
      'rocker-' + s,
      'สวิตช์ควบคุม',
      [-0.526, 1.036, 0.211 * s],
      [0.026, 0.01, 0.022],
      s > 0 ? 'red' : 'signal',
    )
    pin('controls', 'switch-' + s, 'ปุ่มกด', [-0.547, 1.036, 0.211 * s], 0.006, 0.006, 'alloy')
    pin(
      'controls',
      'lever-tip-' + s,
      'ปลายก้านเบรก',
      [-0.616, 0.985, s * 0.345],
      0.009,
      0.015,
      'steel',
      { rotation: axle },
    )
    box(
      'controls',
      'mirror-case-' + s,
      'ขอบกระจก',
      [-0.596, 1.15, 0.35 * s],
      [0.029, 0.076, 0.106],
      'dark',
      { rotation: [0, s * 0.3, 0.2] },
    )
    pin(
      'controls',
      'lens-screw-' + s,
      'สกรูกรอบจอ',
      [-0.574, 1.067, 0.075 * s],
      0.003,
      0.005,
      'alloy',
    )
    add(
      'controls',
      'lens-ring-' + s,
      'วงแหวนโคมไฟ',
      [-0.666 + s * 0.006, 0.84, 0],
      { kind: 'torus', radius: 0.056, tube: 0.004 },
      s > 0 ? 'dark' : 'alloy',
      { rotation: [0, Math.PI / 2, 0] },
    )
    pin(
      'protection',
      'terminal-washer-' + s,
      'แหวนขั้วไฟ',
      [0.23 + s * 0.025, 0.473, 0.255],
      0.013,
      0.004,
      'copper',
    )
    pin(
      'protection',
      'terminal-nut-' + s,
      'น็อตขั้วหลัก',
      [0.23 + s * 0.025, 0.479, 0.255],
      0.01,
      0.007,
      'steel',
    )
    pin(
      'protection',
      'fuse-band-' + s,
      'ขั้วถ้วยฟิวส์',
      [0.1 + s * 0.024, 0.466, 0.255],
      0.0108,
      0.013,
      'copper',
      { rotation: [0, 0, Math.PI / 2] },
    )
    box(
      'protection',
      'fuse-clip-' + s,
      'คลิปยึดฟิวส์',
      [0.1 + s * 0.024, 0.458, 0.255],
      [0.011, 0.015, 0.021],
      'gold',
    )
    box(
      'protection',
      'coil-pin-' + s,
      'ขั้วควบคุม',
      [0.23 + s * 0.011, 0.417, 0.292],
      [0.007, 0.012, 0.01],
      'gold',
    )
    box(
      'current',
      'sensor-foot-' + s,
      'หูยึดเซนเซอร์',
      [0.3, 0.522, 0.16 + s * 0.023],
      [0.026, 0.006, 0.02],
      'dark',
    )
    pin(
      'current',
      'sensor-bolt-' + s,
      'สกรูยึดเซนเซอร์',
      [0.3, 0.527, 0.16 + s * 0.027],
      0.0035,
      0.006,
      'steel',
    )
    add(
      'current',
      'sensor-collar-' + s,
      'ปลอกฉนวนช่องลอด',
      [0.3 + s * 0.013, 0.54, 0.16],
      { kind: 'ring', inner: 0.007, outer: 0.016, depth: 0.004 },
      'signal',
      { rotation: [0, Math.PI / 2, 0] },
    )
    box(
      'current',
      'bus-lug-' + s,
      'หางปลาบัสบาร์',
      [0.3 + s * 0.027, 0.54, 0.16],
      [0.009, 0.005, 0.016],
      'copper',
    )
    pin(
      'current',
      'bus-terminal-' + s,
      'ขั้วสายกำลัง',
      [0.3 + s * 0.027, 0.545, 0.16],
      0.0035,
      0.008,
      'gold',
    )
    box(
      'current',
      'sensor-wall-' + s,
      'โครงเซนเซอร์',
      [0.3, 0.541, 0.16 + s * 0.019],
      [0.027, 0.036, 0.005],
      'dark',
    )
  }
  for (const s of [-1, 1]) {
    box(
      'current',
      'hall-filter-' + s,
      'ตัวกรองสัญญาณ',
      [0.301, 0.564, 0.16 + s * 0.014],
      [0.007, 0.004, 0.005],
      'alloy',
    )
    box(
      'protection',
      'coil-socket-' + s,
      'กรอบขั้วควบคุม',
      [0.23 + s * 0.011, 0.418, 0.29],
      [0.014, 0.015, 0.008],
      'dark',
    )
    pin('controls', 'bar-screw-' + s, 'สกรูแคลมป์', [-0.5, 1.037, 0.05 * s], 0.006, 0.006, 'steel')
  }
  box('current', 'sensor-ic', 'วงจรตรวจวัด', [0.294, 0.564, 0.16], [0.012, 0.004, 0.012], 'dark')
  box(
    'current',
    'sensor-connector',
    'ขั้วสัญญาณ',
    [0.315, 0.566, 0.16],
    [0.012, 0.009, 0.024],
    'alloy',
  )
  for (let i = 0; i < 4; i++) {
    box(
      'current',
      'sensor-pin-' + i,
      'ขาสัญญาณ',
      [0.322, 0.566, 0.1525 + i * 0.005],
      [0.008, 0.002, 0.002],
      'gold',
    )
    box(
      'current',
      'sample-smd-' + i,
      'ตัวต้านทานบนบอร์ด',
      [0.286 + 0.005 * i, 0.563, 0.174],
      [0.003, 0.002, 0.005],
      'steel',
    )
    box(
      'current',
      'sensor-trace-' + i,
      'ลายวงจรวัดกระแส',
      [0.305, 0.5621, 0.153 + i * 0.004],
      [0.017, 0.0002, 0.0007],
      'copper',
    )
  }
  add(
    'controls',
    'throttle-encoder',
    'วงแหวนเซนเซอร์คันเร่ง',
    [-0.54, 0.99, 0.242],
    { kind: 'ring', inner: 0.014, outer: 0.027, depth: 0.009 },
    'alloy',
  )
  for (let i = 0; i < 7; i++)
    box(
      'controls',
      'display-segment-' + i,
      'แถบสถานะหน้าจอ',
      [-0.561, 1.065, -0.049 + i * 0.016],
      [0.005, 0.0008, 0.012],
      i < 5 ? 'lamp' : 'dark',
      { rotation: [0, 0, -0.35] },
    )
  for (const wheel of ['front', 'rear'] as const) {
    const [x, y] = wheels[wheel],
      moving = { rotationGroup: wheel }
    for (const s of [-1, 1]) {
      for (const [i, r] of [0.212, 0.222, 0.244].entries())
        add(
          'wheels',
          `${wheel}-bead-${i}-${s}`,
          'ขอบกระทะล้อและสันแก้มยาง',
          [x, y, s * (i === 2 ? 0.057 : 0.042)],
          { kind: 'torus', radius: r, tube: i === 2 ? 0.0018 : 0.003 },
          i === 2 ? 'dark' : 'steel',
          moving,
        )
      box(
        'wheels',
        `${wheel}-pad-${s}`,
        'ผ้าเบรก',
        [x + 0.12, y + 0.09, 0.086 + s * 0.006],
        [0.046, 0.06, 0.006],
        'copper',
      )
      pin(
        'wheels',
        `${wheel}-piston-${s}`,
        'ลูกสูบคาลิเปอร์',
        [x + 0.12, y + 0.09 + s * 0.021, 0.119],
        0.017,
        0.012,
        'red',
        { rotation: axle },
      )
      pin(
        'wheels',
        `${wheel}-piston-cap-${s}`,
        'ฝาปิดลูกสูบ',
        [x + 0.12, y + 0.09 + s * 0.021, 0.126],
        0.008,
        0.005,
        'steel',
        { rotation: axle },
      )
      if (wheel === 'front')
        add(
          'wheels',
          'front-bearing-seal-' + s,
          'ซีลลูกปืนล้อ',
          [x, y, 0.043 * s],
          { kind: 'ring', inner: 0.022, outer: 0.037, depth: 0.006 },
          'steel',
          moving,
        )
    }
    pin('wheels', wheel + '-valve', 'จุ๊บลมยาง', [x - 0.06, y + 0.183, 0], 0.005, 0.035, 'rubber', {
      ...moving,
      rotation: [0, 0, 0.315],
    })
    pin('wheels', wheel + '-valve-cap', 'ฝาจุ๊บ', [x - 0.054, y + 0.166, 0], 0.006, 0.009, 'gold', {
      ...moving,
      rotation: [0, 0, 0.315],
    })
  }
  for (const [id, x, y, w, h, d] of [
    ['vcu', -0.42, 0.72, 0.13, 0.055, 0.12],
    ['charger', 0.29, 0.73, 0.19, 0.065, 0.16],
    ['dcdc', 0.49, 0.67, 0.1, 0.045, 0.11],
  ] as const) {
    const g = id === 'vcu' ? 'vcu' : 'charging'
    const cap = { cover: true, explode: [0, 0.15, 0] as Point }
    box(
      g,
      id + '-flange',
      'หน้าแปลนอะลูมิเนียม',
      [x, y - h * 0.5, 0],
      [w + 0.009, 0.008, d + 0.008],
      'alloy',
    )
    box(
      g,
      id + '-gasket',
      'ซีลฝา',
      [x, y + h * 0.32, 0],
      [w + 0.002, 0.003, d + 0.002],
      'rubber',
      cap,
    )
    box(
      g,
      id + '-lid',
      'ฝาระบายความร้อน',
      [x, y + h * 0.47, 0],
      [w + 0.003, 0.005, d + 0.003],
      id === 'vcu' ? 'signal' : 'steel',
      cap,
    )
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) {
        pin(
          g,
          id + '-lid-fixing-' + s + q,
          'สกรูฝา',
          [x + s * (w * 0.5 - 0.006), y + h * 0.5 + 0.003, q * (d * 0.5 - 0.006)],
          0.004,
          0.006,
          'alloy',
          cap,
        )
        pin(
          g,
          id + '-board-mount-' + s + q,
          'เสายึด PCB',
          [x + s * w * 0.4, y - h * 0.25, q * d * 0.39],
          0.003,
          h * 0.45,
          'gold',
        )
      }
      box(
        g,
        id + '-plug-cheek-' + s,
        'กรอบคอนเนกเตอร์',
        [x + w * 0.43 * s, y - 0.008, d * 0.5],
        [0.006, 0.021, 0.022],
        'dark',
      )
      box(
        g,
        id + '-plug-shell-' + s,
        'ฉนวนขั้วต่อ',
        [x, y - 0.008 + s * 0.009, d * 0.5],
        [w * 0.87, 0.004, 0.022],
        'dark',
      )
      box(
        g,
        id + '-ic-' + s,
        'วงจรจ่ายไฟ',
        [x + s * w * 0.29, y - 0.007, -d * 0.25],
        [0.021, 0.014, 0.024],
        'steel',
      )
      for (let i = 0; i < 6; i++)
        box(
          g,
          id + '-mcu-lead-' + s + i,
          'ขาไอซี',
          [x + 0.018 * s, y - 0.012, 0.005 * i - 0.012],
          [0.006, 0.004, 0.002],
          'gold',
        )
      if (g === 'charging') {
        pin(
          g,
          id + '-filter-' + s,
          'คาปาซิเตอร์กรองแรงดัน',
          [x + s * w * 0.3, y, 0.024],
          0.01,
          0.028,
          'dark',
        )
        pin(
          g,
          id + '-vent-' + s,
          'ฝาคาปาซิเตอร์',
          [x + s * w * 0.3, y + 0.014, 0.024],
          0.009,
          0.002,
          'alloy',
        )
      }
    }
    for (let i = 0; i < 5; i++) {
      box(
        g,
        id + '-fin-root-' + i,
        'ฐานครีบระบายความร้อน',
        [x - w * 0.35 + i * w * 0.175, y + h * 0.5 + 0.001, 0],
        [0.009, 0.0045, d * 0.86],
        'dark',
        cap,
      )
    }
    if (g === 'charging') {
      pin(g, id + '-ferrite', 'แกนเฟอร์ไรต์', [x, y - 0.002, -0.035], 0.013, 0.023, 'dark')
      for (let i = 0; i < 4; i++)
        add(
          g,
          id + '-inductor-' + i,
          'ขดลวดกรอง',
          [x, y - 0.008 + i * 0.004, -0.035],
          { kind: 'torus', radius: 0.013, tube: 0.002 },
          'copper',
          { rotation: axle },
        )
    }
  }
  add(
    'charging',
    'socket-seal',
    'ซีลช่องชาร์จ',
    [0.61, 0.73, -0.159],
    { kind: 'ring', inner: 0.026, outer: 0.034, depth: 0.015 },
    'steel',
  )
  for (const route of routes) {
    const points = route.points
    for (const end of [0, 1]) {
      const a = points[end ? points.length - 1 : 0]!,
        b = points[end ? points.length - 2 : 1]!
      const point = (t: number) => a.map((v, i) => v + (b[i]! - v) * t) as Point
      const r = route.kind === 'power' ? 0.008 : 0.0045
      for (const [i, lo, hi] of [
        [0, 0.02, 0.12],
        [1, 0.12, 0.19],
      ] as const)
        add(
          'wiring',
          route.id + '-boot-' + end + i,
          'ปลอกหัวสาย',
          [0, 0, 0],
          { kind: 'tube', points: [point(lo), point(hi)], radius: r * (i === 0 ? 1.25 : 1) },
          i ? 'rubber' : 'steel',
          { explode: [0, 0, 0] },
        )
    }
  }
}
