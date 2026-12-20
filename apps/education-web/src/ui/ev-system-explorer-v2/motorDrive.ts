import { MOTOR_POLE_PAIRS } from '../../simulator/motor/motorLesson.ts'
import * as T from 'three'
import { catalog, TAU, plate, polar, extrude, wall, turn, pickVisible } from './motorMachining.ts'
import type { Stock, XYZ } from './motorMachining.ts'
import { core, fluxPaths } from './motorArmature.ts'
import type { MotorPresentation } from './motor-library/motorGeometry.ts'

const pitchRadius = 0.174,
  ballRadius = 0.039
// Ideal radial bearing with no slip. Sign convention is positive about the output Z axis.
export function bearingMotion(outerDrive: boolean, angle: number) {
  const outer = outerDrive ? angle : 0,
    inner = outerDrive ? 0 : angle
  const vOuter = outer * (pitchRadius + ballRadius),
    vInner = inner * (pitchRadius - ballRadius)
  const cage = (vOuter + vInner) / (2 * pitchRadius)
  return { outer, inner, cage, roll: (vOuter - vInner) / (2 * ballRadius) - cage }
}
export function buildDrive(hub: boolean, stock: Stock) {
  const { m, ring, lathe, box, geo } = stock
  const book = catalog(),
    { add } = book
  const id = hub ? 'bldc' : 'spm'
  const root = new T.Group()
  root.name = 'motor-study-' + id
  function node(name: string) {
    const g = new T.Group()
    g.name = name
    root.add(g)
    return g
  }
  const stator = node('stator'),
    rotor = node('rotor'),
    housing = hub ? rotor : node('housing'),
    carrier = node('carrier'),
    shaft = node('shaft')
  const { turns, poles, phases } = core(stock, add, hub, stator, rotor, carrier)
  const field = fluxPaths(hub)
  root.add(field.root)
  const length = hub ? 0.454 : 0.718
  const outside = hub ? 1.085 : 1.126
  const boltRadius = hub ? 0.988 : 1.063
  const count = hub ? 12 : 8
  const brgZ = length + 0.079
  const topology = {
    magnets: poles,
    statorCoils: turns,
    rotorPoles: poles,
    rotorCoils: 0,
    cageBars: 0,
    commutatorSegments: 0,
    slipRings: 0,
    fluxBarriers: 0,
    armatureSlots: 0,
  }
  // Through holes in both flange lands match the shank and recessed head circles.
  const endRing = geo(id + '-flange', () =>
    plate(outside, hub ? 0.953 : 1.014, count, boltRadius, 0.022, 0.069),
  )
  for (const side of [-1, 1]) {
    add(housing, 'housing', 'tapped rim', endRing, m.alloy, [0, 0, side * (length - 0.0345)])
    add(
      housing,
      'housing',
      'seal groove',
      ring(outside - 0.033, outside - 0.014, 0.008, 0.0018),
      m.rubber,
      [0, 0, side * (length + 0.003)],
    )
  }
  if (hub) {
    add(
      rotor,
      'housing',
      'outer drum',
      lathe([
        [1.006, -0.385],
        [1.062, -0.385],
        [1.07, -0.36],
        [1.07, 0.36],
        [1.062, 0.385],
        [1.006, 0.385],
      ]),
      m.dark,
    )
    for (let j = 0; j < 6; j++)
      add(rotor, 'housing', 'circumferential cooling rib', ring(1.07, 1.095, 0.02), m.cast, [
        0,
        0,
        (j - 2.5) * 0.11,
      ])
    // Cast wheel spiders bridge drum and bead seat, leaving clearance at the fins.
    for (let j = 0; j < 8; j++) {
      const a = (j * TAU) / 8
      for (const s of [-1, 1])
        add(
          rotor,
          'housing',
          'rim spoke',
          box(0.254, 0.088, 0.063, 0.012),
          m.alloy,
          polar(1.194, a, s * 0.22),
          a + 0.14 * s,
        )
    }
    add(
      rotor,
      'housing',
      'bead seat',
      lathe([
        [1.274, -0.237],
        [1.343, -0.237],
        [1.343, 0.237],
        [1.274, 0.237],
        [1.274, 0.198],
        [1.296, 0.187],
        [1.296, -0.187],
        [1.274, -0.198],
      ]),
      m.dark,
    )
    for (const s of [-1, 1])
      add(rotor, 'housing', 'turned rim lip', ring(1.277, 1.362, 0.028), m.alloy, [0, 0, s * 0.242])
    const tyre = [
      [1.343, -0.226],
      [1.448, -0.226],
      [1.522, -0.198],
      [1.57, -0.146],
      [1.591, -0.09],
      [1.596, -0.079],
      [1.587, -0.075],
      [1.587, -0.066],
      [1.598, -0.061],
      [1.6, 0.061],
      [1.587, 0.066],
      [1.587, 0.075],
      [1.596, 0.079],
      [1.591, 0.09],
      [1.57, 0.146],
      [1.522, 0.198],
      [1.448, 0.226],
      [1.343, 0.226],
    ] as [number, number][]
    add(rotor, 'housing', 'hub-tire', lathe(tyre, stock.high ? 144 : 108), m.rubber)
    const tread = geo('chevron tread', () => {
      const g = turn(
        [
          [1.594, 0.003],
          [1.613, 0.003],
          [1.61, 0.062],
          [1.605, 0.091],
          [1.576, 0.149],
          [1.537, 0.187],
          [1.522, 0.183],
          [1.57, 0.114],
        ],
        6,
        0.087,
      )
      const attr = g.getAttribute('position')
      for (let i = 0; i < attr.count; i++) {
        const angle = attr.getZ(i) * 0.41,
          x = attr.getX(i),
          y = attr.getY(i)
        attr.setXY(
          i,
          x * Math.cos(angle) - y * Math.sin(angle),
          y * Math.cos(angle) + x * Math.sin(angle),
        )
      }
      g.computeVertexNormals()
      return g
    })
    // Replace the 64 grooves with a circumferential average when a frame
    // advances by more than half a tread pitch. The rotor angle is unchanged.
    add(
      rotor,
      'housing',
      'averaged tread',
      lathe(
        [
          [1.581, -0.091],
          [1.609, -0.07],
          [1.609, 0.07],
          [1.581, 0.091],
        ],
        108,
      ),
      m.rubber,
    )
    for (let j = 0; j < 64; j++)
      for (const sign of [-1, 1]) {
        add(
          rotor,
          'housing',
          'tread block',
          tread,
          m.rubber,
          [0, 0, 0],
          (j * TAU) / 64,
          'all',
          undefined,
          sign === 1 ? 0 : Math.PI,
        )
      }
    for (const side of [-1, 1]) {
      add(rotor, 'housing', 'tyre sidewall mould', ring(1.448, 1.458, 0.005, 0.001), m.black, [
        0,
        0,
        side * 0.226,
      ])
    }
  } else {
    const radial = 1.014
    const section = wall(radial, 1.064, 1.298, 0.011)
    add(housing, 'housing', 'cast barrel', lathe(section), m.cast, [0, 0, 0], 0, 'closed')
    add(
      housing,
      'housing',
      'sectioned barrel',
      lathe(section, 76, Math.PI * 1.68),
      m.cast,
      [0, 0, 0],
      Math.PI + 0.79,
      'section',
    )
    for (let j = 0; j < 48; j++) {
      const a = (j * TAU) / 48
      if (Math.abs(Math.cos(a)) < 0.26 || j % 6 === 0) continue
      add(
        housing,
        'housing',
        'axial cooling fin',
        box(0.096, 0.029, 1.26, 0.009),
        m.dark,
        polar(1.111, a, 0),
        a,
        a > 0.287 && a < 1.293 ? 'closed' : 'all',
      )
    }
    for (let j = 0; j < 8; j++) {
      const a = (j * TAU) / 8
      add(
        housing,
        'housing',
        'flange tie rib',
        box(0.06, 0.071, 1.298, 0.009),
        m.alloy,
        polar(1.091, a, 0),
        a,
        a > 0.287 && a < 1.293 ? 'closed' : 'all',
      )
    }
    const foot = geo('foot', () => plate(0.123, 0.061, 0, 0, 0, 0.18, 40))
    for (const side of [-1, 1])
      for (const z of [-0.42, 0.42]) {
        add(housing, 'housing', 'mounting lug', foot, m.cast, [side * 0.447, -1.151, z])
        add(housing, 'housing', 'lug gusset', box(0.152, 0.245, 0.18, 0.016), m.cast, [
          side * 0.446,
          -1.003,
          z,
        ])
        add(housing, 'housing', 'lug bush', ring(0.045, 0.061, 0.186, 0.003, 32), m.steel, [
          side * 0.447,
          -1.151,
          z,
        ])
      }
    add(
      housing,
      'housing',
      'terminal pedestal',
      box(0.55, 0.154, 0.521, 0.032),
      m.cast,
      [0, 1.097, -0.255],
      0,
      'all',
    )
    add(
      housing,
      'housing',
      'junction gasket',
      box(0.533, 0.018, 0.505),
      m.rubber,
      [0, 1.179, -0.255],
      0,
      'all',
    )
    add(
      housing,
      'housing',
      'terminal lid',
      box(0.55, 0.079, 0.521, 0.022),
      m.dark,
      [0, 1.221, -0.255],
      0,
      'all',
    )
    for (let j = -1; j <= 1; j++) {
      for (const [r, d, z, mat] of [
        [0.069, 0.055, -0.537, m.brass],
        [0.058, 0.082, -0.604, m.rubber],
        [0.044, 0.057, -0.668, m.dark],
      ] as const)
        add(
          housing,
          'housing',
          'phase gland',
          ring(0.032, r, d, 0.003, r === 0.069 ? 6 : 24),
          mat,
          [j * 0.156, 1.125, z],
          0,
          'all',
        )
    }
    add(
      housing,
      'housing',
      'rating plate',
      box(0.34, 0.007, 0.18, 0.002),
      m.alloy,
      [0, 1.264, -0.255],
      0,
      'all',
    )
    for (let i = 0; i < 7; i++)
      add(
        housing,
        'housing',
        'etched line',
        box(i % 3 === 1 ? 0.17 : 0.255, 0.001, 0.005, 0),
        m.dark,
        [-0.019, 1.268, -0.32 + 0.02 * i],
        0,
        'all',
      )
    for (const dx of [-0.22, 0.22])
      for (const dz of [-0.445, -0.064])
        add(
          housing,
          'housing',
          'terminal screw',
          ring(0.01, 0.026, 0.024, 0.002, 16),
          m.steel,
          [dx, 1.27, dz],
          0,
          'all',
          undefined,
          Math.PI / 2,
        )
  }
  const raceBatches: T.InstancedMesh[] = []
  const ends = ([-1, 1] as const).map((side) => {
    const front = side > 0
    const cover = node(front ? 'front' : 'rear'),
      screws = node('fasteners'),
      bearing = node('bearing'),
      inner = new T.Group(),
      outer = new T.Group(),
      cage = new T.Group(),
      seal = node('seal')
    bearing.add(inner, outer, cage)
    const z = (d: number): XYZ => [0, 0, side * (length + d)]
    const base = geo(id + '-cover-seat', () =>
      plate(outside, 0.247, count, boltRadius, 0.023, 0.053),
    )
    const face = geo(id + '-counterbore', () =>
      plate(outside - 0.013, 0.247, count, boltRadius, 0.047, 0.052),
    )
    add(cover, 'housing', 'machined cover', base, m.cast, z(0.033))
    add(cover, 'housing', 'counterbored face', face, hub ? m.dark : m.cast, z(0.085))
    add(
      cover,
      'housing',
      'turned flange',
      ring(outside - 0.037, outside - 0.017, 0.008, 0.002),
      m.steel,
      z(0.115),
    )
    add(cover, 'housing', 'bearing housing', ring(0.243, 0.319, 0.147, 0.01), m.alloy, z(0.081))
    add(cover, 'housing', 'bearing boss', ring(0.301, 0.383, 0.045, 0.009), m.dark, z(0.133))
    const bossRadius = boltRadius - 0.109
    add(
      cover,
      'housing',
      'machined recess',
      ring(bossRadius - 0.018, bossRadius, 0.019),
      m.alloy,
      z(0.12),
    )
    add(cover, 'housing', 'inner rib land', ring(0.449, 0.479, 0.014), m.iron, z(0.117))
    for (let j = 0; j < count; j++) {
      const a = (j * TAU) / count
      add(
        cover,
        'housing',
        'tapered rib',
        box(bossRadius - 0.361, 0.038, 0.039, 0.009),
        m.dark,
        polar((bossRadius + 0.354) / 2, a + TAU / (2 * count), side * (length + 0.127)),
        a + TAU / (2 * count),
      )
      const pocket = lathe(wall(0.491, bossRadius - 0.039, 0.007, 0.002), 12, TAU / count - 0.139)
      add(cover, 'housing', 'recess floor', pocket, hub ? m.black : m.dark, z(0.112), a)
      const finLength = bossRadius - 0.566
      for (let k = -1; k <= 1; k++)
        add(
          cover,
          'housing',
          'reinforcement web',
          box(finLength, 0.022, 0.033, 0.006),
          hub ? m.cast : m.alloy,
          polar(0.51 + finLength / 2, a + 0.09 * k, side * (length + 0.128)),
          a + 0.09 * k,
        )
      const at = (v: number) => polar(boltRadius, a, side * (length + v))
      add(
        screws,
        'housing',
        'M socket shank',
        ring(0.001, 0.019, 0.114, 0.001, 12),
        m.steel,
        at(0.002),
      )
      add(screws, 'housing', 'flat washer', ring(0.02, 0.042, 0.006, 0.001, 20), m.alloy, at(0.063))
      add(screws, 'housing', 'socket cap', ring(0.014, 0.033, 0.036, 0.003, 24), m.steel, at(0.084))
      add(
        screws,
        'housing',
        'hex socket',
        ring(0.013, 0.019, 0.019, 0.0006, 6),
        m.black,
        at(0.093),
        a,
      )
      add(screws, 'housing', 'socket floor', ring(0, 0.014, 0.008, 0.001, 12), m.dark, at(0.075))
    }
    for (const [r, t] of [
      [0.39, 0.006],
      [0.421, 0.005],
      [bossRadius + 0.02, 0.006],
    ] as const)
      add(cover, 'housing', 'facing groove', ring(r, r + t, 0.004, 0.001), m.alloy, z(0.111))
    const center: XYZ = [0, 0, side * brgZ]
    add(
      inner,
      'bearing',
      'inner race',
      lathe([
        [0.106, -0.064],
        [0.131, -0.064],
        [0.15, -0.054],
        [0.15, -0.032],
        [0.138, -0.021],
        [0.135, 0],
        [0.138, 0.021],
        [0.15, 0.032],
        [0.15, 0.054],
        [0.131, 0.064],
        [0.106, 0.064],
      ]),
      m.steel,
      center,
    )
    add(
      outer,
      'bearing',
      'outer race',
      lathe([
        [0.209, -0.064],
        [0.235, -0.064],
        [0.243, -0.056],
        [0.243, 0.056],
        [0.235, 0.064],
        [0.209, 0.064],
        [0.2, 0.054],
        [0.2, 0.033],
        [0.21, 0.018],
        [0.213, 0],
        [0.21, -0.018],
        [0.2, -0.033],
        [0.2, -0.054],
      ]),
      m.steel,
      center,
    )
    add(
      seal,
      'bearing',
      'dust seal',
      ring(0.137, 0.224, 0.012, 0.003, 52),
      m.rubber,
      [0, 0, side * (brgZ + 0.064)],
      0,
      'closed',
    )
    add(
      seal,
      'bearing',
      'seal bead',
      ring(0.153, 0.159, 0.005, 0.001, 48),
      m.iron,
      [0, 0, side * (brgZ + 0.071)],
      0,
      'closed',
    )
    add(cage, 'bearing', 'cage flange', ring(0.156, 0.198, 0.009, 0.001, 44), m.brass, [
      0,
      0,
      side * (brgZ - 0.044),
    ])
    const balls = new T.InstancedMesh(
      geo(
        'chrome ball',
        () => new T.SphereGeometry(ballRadius, stock.high ? 24 : 16, stock.high ? 14 : 10),
      ),
      m.steel,
      10,
    )
    balls.raycast = pickVisible
    balls.name = 'bearing balls'
    balls.userData.parts = Array(10).fill('bearing')
    balls.position.z = side * brgZ
    balls.frustumCulled = false
    raceBatches.push(balls)
    cage.add(balls)
    for (let j = 0; j < 10; j++) {
      const a = ((j + 0.5) * TAU) / 10
      add(
        cage,
        'bearing',
        'cage bridge',
        box(0.041, 0.017, 0.081, 0.006),
        m.brass,
        polar(pitchRadius, a, side * brgZ),
        a,
      )
    }
    return { cover, screws, bearing, inner, outer, cage, balls, seal, side }
  })
  if (hub) {
    // Stationary through axle, shoulder and hollow cable bore.
    add(shaft, 'shaft', 'fixed hollow spindle', ring(0.052, 0.106, 1.286), m.steel)
    add(
      shaft,
      'shaft',
      'insulated exit liner',
      ring(0.042, 0.052, 0.287, 0.003, 44),
      m.rubber,
      [0, 0, -0.852],
    )
    add(carrier, 'shaft', 'axle stop', ring(0.106, 0.137, 0.032), m.alloy, [0, 0, -0.246])
  } else {
    add(shaft, 'shaft', 'rotor seat', ring(0, 0.123, 1.073), m.steel)
    for (const side of [-1, 1])
      add(shaft, 'shaft', 'journal', ring(0, 0.106, 0.368), m.steel, [0, 0, side * 0.7205])
    add(shaft, 'shaft', 'output stub', ring(0, 0.083, 0.297), m.steel, [0, 0, 1.053])
    add(shaft, 'shaft', 'drive key', box(0.037, 0.022, 0.194, 0.003), m.iron, [0, 0.087, 1.082])
    add(shaft, 'shaft', 'pulley spindle', ring(0, 0.039, 0.329), m.steel, [0, 0, 1.366])
  }
  const nuts = node('locknuts')
  const collars = [new T.Group(), new T.Group()]
  nuts.add(...collars)
  for (const side of [-1, 1]) {
    if (hub) {
      const flat = geo('D-axle', () => {
        const shape = new T.Shape(),
          a = 0.616,
          r = 0.087
        shape.absarc(0, 0, r, a, Math.PI - a, false)
        shape.absarc(0, 0, r, Math.PI + a, TAU - a, false)
        shape.closePath()
        const port = new T.Path()
        port.absarc(0, 0, 0.052, 0, TAU, true)
        shape.holes.push(port)
        return extrude(shape, 0.351, 0.002, 20)
      })
      add(shaft, 'shaft', 'anti rotation flats', flat, m.steel, [0, 0, side * 0.818])
      add(
        collars[side > 0 ? 1 : 0]!,
        'shaft',
        'lock washer',
        ring(0.087, 0.144, 0.023, 0.003, 40),
        m.alloy,
        [0, 0, side * 0.66],
      )
      add(
        collars[side > 0 ? 1 : 0]!,
        'shaft',
        'lock nut',
        ring(0.087, 0.135, 0.096, 0.007, 6),
        m.steel,
        [0, 0, side * 0.721],
        Math.PI / 6,
      )
    }
    const z = hub ? 0.777 : 1.208
    if (hub || side === 1) {
      const thread = geo(id + 'thread', () => {
        const curve = Array.from({ length: 129 }, (_, i) =>
          polar(hub ? 0.084 : 0.039, (TAU * i) / 12, 0.00146 * i),
        )
        const g = new T.TubeGeometry(
          new T.CatmullRomCurve3(curve.map((v) => new T.Vector3(...v))),
          stock.high ? 260 : 170,
          0.006,
          6,
        )
        if (hub) {
          const p = g.getAttribute('position')
          for (let i = 0; i < p.count; i++) p.setX(i, T.MathUtils.clamp(p.getX(i), -0.071, 0.071))
          g.computeVertexNormals()
        }
        return g
      })
      add(shaft, 'shaft', 'thread', thread, m.steel, [0, 0, side > 0 ? z : -z - 0.188])
    }
    add(
      ends[side > 0 ? 1 : 0]!.inner,
      'shaft',
      'retaining ring',
      lathe(wall(0.106, 0.128, 0.011, 0.002), 38, TAU - 0.18),
      m.iron,
      [0, 0, side * (brgZ - 0.074)],
    )
  }
  book.bake()
  const tread = book.batches.find((b) => b.name === 'tread block'),
    blur = book.batches.find((b) => b.name === 'averaged tread')
  const poleCaps = book.batches.filter((b) => b.name === 'pole indicator')
  let lastAngle = 0,
    filteredTravel = 0
  const front = ends[1]!.cover,
    rear = ends[0]!.cover
  const balls = new T.Matrix4()
  const inside = book.batches.filter(
    (b) =>
      b.parent === stator ||
      b.parent === carrier ||
      (b.parent === rotor &&
        (b.userData.parts[0] === 'rotor-core' || b.userData.parts[0] === 'magnet')),
  )
  const rolling = ends.map((end) => end.cage)
  let covered = false
  let spread = 0,
    last: MotorPresentation | undefined
  function setPresentation(p: MotorPresentation) {
    if (last === p) return
    last = p
    book.setPresentation(p)
    front.visible = p !== 'cutaway'
    ends[1]!.screws.visible = front.visible
    nuts.visible = p !== 'cutaway'
  }
  function update(
    angle: number,
    p: MotorPresentation,
    dt: number,
    show: boolean,
    currents: readonly number[] = [0, 0, 0],
    peak = 0,
  ) {
    setPresentation(p)
    const goal = p === 'exploded' ? 1 : 0
    spread = T.MathUtils.damp(spread, goal, 5.6, Math.min(0.1, dt))
    if (Math.abs(spread - goal) < 0.0008) spread = goal
    const sealed = p === 'assembled' && spread === 0
    if (sealed !== covered) {
      if (!sealed) book.setPresentation(p)
      if (sealed) for (const b of inside) b.visible = false
      for (const cage of rolling) cage.visible = !sealed
      covered = sealed
    }
    if (tread && blur) {
      filteredTravel = T.MathUtils.damp(
        filteredTravel,
        Math.abs(angle - lastAngle),
        16,
        Math.min(dt, 0.1),
      )
      lastAngle = angle
      blur.visible = filteredTravel > Math.PI / 64
      tread.visible = !blur.visible
    }
    for (const cap of poleCaps) cap.visible = p !== 'assembled' && show
    // Absolute positions, staggered along the spindle. The inverse path is identical.
    const slide = (start: number, stop: number) => T.MathUtils.smoothstep(spread, start, stop)
    const split = slide(0.31, 1),
      opener = slide(0.045, 0.79)
    rotor.rotation.z = angle
    rotor.position.z = (hub ? 1.411 : 1.512) * split
    if (!hub) housing.position.z = -1.532 * split
    shaft.rotation.z = hub ? 0 : angle
    shaft.position.z = hub ? -1.168 * split : rotor.position.z
    carrier.position.z = hub ? -0.44 * split : 0
    collars[0]!.position.z = -3.37 * slide(0, 0.57)
    collars[1]!.position.z = 3.51 * slide(0, 0.57)
    const motion = bearingMotion(hub, angle)
    for (const { cover, screws, bearing, inner, outer, cage, seal, side } of ends) {
      cover.rotation.z = screws.rotation.z = motion.outer
      cover.position.z = side * (side === 1 ? 2.91 : 2.65) * opener
      screws.position.z = cover.position.z + side * 0.405 * slide(0, 0.42)
      bearing.position.z = side * (side === 1 ? 2.214 : 2.061) * slide(0.15, 0.89)
      seal.position.z = bearing.position.z + side * 0.106 * opener
      inner.rotation.z = motion.inner
      outer.rotation.z = seal.rotation.z = motion.outer
      cage.rotation.z = motion.cage
    }
    if (!sealed)
      for (let i = 0; i < 10; i++) {
        balls.makeRotationZ(motion.roll).setPosition(...polar(pitchRadius, (TAU * i) / 10, 0))
        for (const b of raceBatches) b.setMatrixAt(i, balls)
      }
    if (!sealed) for (const b of raceBatches) b.instanceMatrix.needsUpdate = true
    const enabled = show && p === 'cutaway' && peak > 0.001
    let energy = 0
    for (let i = 0; i < 3; i++) {
      const level = enabled ? Math.min(1, Math.abs(currents[i]!) / peak) : 0
      const phase = phases[i]!
      phase.emissive.setHex(0xff6420)
      phase.emissiveIntensity = level * 0.24
      energy += level * 0.5
    }
    field.update(angle, angle * MOTOR_POLE_PAIRS, energy)
    return spread !== goal
  }
  setPresentation('assembled')
  update(0, 'assembled', 0, false)
  root.updateMatrixWorld(true)
  return {
    id,
    root,
    rotor,
    stator,
    housing,
    front,
    rear,
    shaft,
    topology,
    batches: book.batches,
    detail: book.detail,
    setPresentation,
    update,
    partFor: book.partFor,
    get transitioning() {
      return spread !== (last === 'exploded' ? 1 : 0)
    },
    dispose() {
      book.dispose()
      field.dispose()
      raceBatches.forEach((b) => b.dispose())
    },
  }
}
