import * as T from 'three'
import { samplePath } from '../shared/graphics/motionPath.ts'
import { ENGINE, valveLift } from '../../simulator/engine/fourStroke.ts'
import type { EngineSample } from '../../simulator/engine/fourStroke.ts'
import { SENSORS } from './sensors.ts'
import type { Point, SensorId } from './sensors.ts'

export const MM = 0.02
export const DECK =
  (ENGINE.rodMm + ENGINE.strokeMm / 2) * MM +
  0.25 +
  (ENGINE.strokeMm * MM) / (ENGINE.compressionRatio - 1)
const intakePath: Point[] = [
  [-3.25, 2.94, 0],
  [-2.05, 2.94, 0],
  [-1.2, 2.94, 0],
  [-0.64, 2.87, 0],
  [-0.32, DECK, 0],
]
const exhaustPath: Point[] = [
  [0.32, DECK, 0],
  [0.9, 2.91, 0],
  [1.75, 2.9, 0],
  [2.42, 2.5, 0],
  [2.64, 1.7, 0],
]
const nozzle: Point = [-1.02, 3.07, 0]

export function createTeachingEngine() {
  const root = new T.Group(),
    geometries = new Map<string, T.BufferGeometry>()
  root.name = 'APITech-sequential-port-EFI-engine'
  const plane = new T.Plane(new T.Vector3(0, 0, -1), 0.025)
  const materials = {
    alloy: new T.MeshStandardMaterial({
      color: '#b4c5cd',
      metalness: 0.8,
      roughness: 0.29,
    }),
    steel: new T.MeshStandardMaterial({
      color: '#5f7581',
      metalness: 0.85,
      roughness: 0.3,
    }),
    dark: new T.MeshStandardMaterial({
      color: '#1c2a33',
      metalness: 0.55,
      roughness: 0.45,
    }),
    copper: new T.MeshStandardMaterial({
      color: '#bd7846',
      metalness: 0.75,
      roughness: 0.32,
    }),
    brass: new T.MeshStandardMaterial({
      color: '#c5a366',
      metalness: 0.75,
      roughness: 0.3,
    }),
    ceramic: new T.MeshStandardMaterial({
      color: '#e0e6e2',
      metalness: 0.1,
      roughness: 0.24,
    }),
    blue: new T.MeshStandardMaterial({
      color: '#197f9d',
      metalness: 0.6,
      roughness: 0.3,
    }),
    purple: new T.MeshStandardMaterial({
      color: '#7d68a6',
      metalness: 0.5,
      roughness: 0.3,
    }),
    rubber: new T.MeshStandardMaterial({ color: '#111b21', roughness: 0.8 }),
    shell: new T.MeshStandardMaterial({
      color: '#546d79',
      metalness: 0.75,
      roughness: 0.35,
      side: T.DoubleSide,
    }),
    skirt: new T.MeshStandardMaterial({
      color: '#becbd0',
      metalness: 0.8,
      roughness: 0.25,
      side: T.DoubleSide,
    }),
    port: new T.MeshStandardMaterial({
      color: '#72909c',
      metalness: 0.75,
      roughness: 0.35,
      side: T.DoubleSide,
    }),
    gas: new T.MeshBasicMaterial({
      color: '#65cced',
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    flame: new T.MeshBasicMaterial({
      color: '#ffad61',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    spark: new T.MeshBasicMaterial({ color: '#e0f4ff', toneMapped: false }),
    flow: new T.MeshBasicMaterial({ color: '#70d6ed', toneMapped: false }),
    fuel: new T.MeshBasicMaterial({ color: '#ffd27f', toneMapped: false }),
    exhaust: new T.MeshBasicMaterial({
      color: '#bc9cec',
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    }),
    glow: new T.MeshBasicMaterial({
      color: '#f7be68',
      wireframe: true,
      transparent: true,
      opacity: 0.7,
    }),
    highlight: new T.MeshBasicMaterial({
      color: '#7ad4eb',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      toneMapped: false,
    }),
    fuelLine: new T.MeshStandardMaterial({
      color: '#182731',
      roughness: 0.7,
      side: T.DoubleSide,
    }),
  }
  type Mat = keyof typeof materials
  const cached = (key: string, create: () => T.BufferGeometry) => {
    let g = geometries.get(key)
    if (!g) {
      g = create()
      geometries.set(key, g)
    }
    return g
  }
  const cube = cached('box', () => new T.BoxGeometry()),
    cyl = cached('cylinder', () => new T.CylinderGeometry(1, 1, 1, 32)),
    ball = cached('sphere', () => new T.SphereGeometry(1, 16, 10))
  const staticParts: T.Mesh[] = []
  function mesh(
    name: string,
    g: T.BufferGeometry,
    mat: Mat,
    p: Point = [0, 0, 0],
    scale: Point = [1, 1, 1],
    parent: T.Group = root,
    rotation: Point = [0, 0, 0],
  ) {
    const m = new T.Mesh(g, materials[mat])
    m.name = name
    m.position.set(...p)
    m.scale.set(...scale)
    m.rotation.set(...rotation)
    parent.add(m)
    staticParts.push(m)
    return m
  }
  const box = (name: string, p: Point, size: Point, mat: Mat, parent = root) =>
    mesh(name, cube, mat, p, size, parent)
  const cylinder = (
    name: string,
    p: Point,
    r: number,
    length: number,
    mat: Mat,
    parent = root,
    rotation: Point = [0, 0, 0],
  ) => mesh(name, cyl, mat, p, [r, length, r], parent, rotation)
  function ring(
    name: string,
    p: Point,
    outer: number,
    inner: number,
    depth: number,
    mat: Mat,
    parent = root,
    rotation: Point = [0, 0, 0],
    start = 0,
    arc = Math.PI * 2,
  ) {
    const g = cached(`ring:${outer}:${inner}:${depth}:${start}:${arc}`, () => {
      const s = new T.Shape()
      s.moveTo(Math.cos(start) * outer, Math.sin(start) * outer)
      s.absarc(0, 0, outer, start, start + arc, false)
      if (arc < Math.PI * 2 - 0.001) {
        s.lineTo(Math.cos(start + arc) * inner, Math.sin(start + arc) * inner)
        s.absarc(0, 0, inner, start + arc, start, true)
        s.closePath()
      } else {
        const h = new T.Path()
        h.absarc(0, 0, inner, 0, Math.PI * 2, true)
        s.holes.push(h)
      }
      const geometry = new T.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: false,
        curveSegments: 48,
      })
      geometry.translate(0, 0, -depth / 2)
      return geometry
    })
    return mesh(name, g, mat, p, [1, 1, 1], parent, rotation)
  }
  function tube(
    name: string,
    points: Point[],
    r: number,
    mat: Mat,
    parent = root,
  ) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    const g = cached(
      `tube:${name}`,
      () =>
        new T.TubeGeometry(
          curve,
          Math.max(20, points.length * 12),
          r,
          10,
          false,
        ),
    )
    mesh(name, g, mat, [0, 0, 0], [1, 1, 1], parent)
    return curve
  }
  function strut(
    name: string,
    a: Point,
    b: Point,
    r: number,
    mat: Mat,
    parent = root,
  ) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      d = end.clone().sub(start),
      m = cylinder(
        name,
        start.add(end).multiplyScalar(0.5).toArray() as Point,
        r,
        d.length(),
        mat,
        parent,
      )
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
    return m
  }
  const zAxis: Point = [Math.PI / 2, 0, 0]
  box('machined-test-bed', [0, -1.23, 0], [2.8, 0.14, 1.75], 'dark')
  for (const z of [-0.58, 0.58]) {
    box('bearing-pedestal', [0, -0.78, z], [0.55, 0.85, 0.28], 'steel')
    ring('main-bearing', [0, 0, z], 0.27, 0.15, 0.15, 'alloy')
    for (const x of [-0.2, 0.2])
      cylinder('base-bolt', [x, -1.12, z], 0.05, 0.1, 'brass')
  }
  ring('crankcase', [0, 0, -0.08], 1.07, 0.84, 0.92, 'shell')
  ring('cylinder-jacket', [0, 2.12, 0], 0.83, 0.67, 1.18, 'shell', root, zAxis)
  ring(
    'steel-cylinder-liner',
    [0, 2.13, 0],
    0.688,
    0.67,
    1.17,
    'port',
    root,
    zAxis,
  )
  for (let i = 0; i < 8; i++)
    ring(
      'cooling-jacket-rib',
      [0, 1.62 + i * 0.145, 0],
      0.91,
      0.82,
      0.035,
      'shell',
      root,
      zAxis,
    )
  box('head-casting', [0, DECK + 0.37, -0.03], [1.9, 0.72, 1.18], 'shell')
  box('cam-cover', [0, 3.65, -0.03], [1.35, 0.26, 1.16], 'shell')
  for (const x of [-0.77, 0.77])
    for (const z of [-0.44, 0.44]) {
      cylinder('cylinder-head-stud', [x, 2.25, z], 0.035, 1.95, 'steel')
      cylinder('head-nut', [x, 3.24, z], 0.065, 0.08, 'brass')
    }
  const intake = tube('intake-port', intakePath, 0.24, 'port'),
    exhaust = tube('exhaust-header', exhaustPath, 0.22, 'port')
  for (const x of [-2.36, -1.78])
    ring('throttle-flange', [x, 2.94, 0], 0.31, 0.19, 0.08, 'steel', root, [
      0,
      Math.PI / 2,
      0,
    ])
  const throttle = new T.Group()
  throttle.name = 'throttle-butterfly'
  throttle.position.set(-2.05, 2.94, 0)
  root.add(throttle)
  cylinder('butterfly-disc', [0, 0, 0], 0.205, 0.025, 'brass', throttle, [
    0,
    0,
    Math.PI / 2,
  ])
  cylinder(
    'butterfly-shaft',
    [-2.05, 2.94, 0],
    0.035,
    0.78,
    'steel',
    root,
    zAxis,
  )
  const piston = new T.Group()
  piston.name = 'piston'
  root.add(piston)
  cylinder('piston-skirt', [0, 0.01, 0], 0.65, 0.47, 'skirt', piston)
  cylinder('piston-crown', [0, 0.225, 0], 0.656, 0.05, 'alloy', piston)
  for (const y of [0.1, 0.16, 0.205])
    ring('piston-ring', [0, y, 0], 0.665, 0.64, 0.015, 'dark', piston, zAxis)
  cylinder('wrist-pin', [0, 0, 0], 0.11, 1.04, 'steel', piston, zAxis)
  const crank = new T.Group()
  crank.name = 'crankshaft'
  root.add(crank)
  cylinder('crankshaft-journal', [0, 0, 0], 0.15, 1.52, 'steel', crank, zAxis)
  for (const z of [-0.25, 0.25]) {
    ring(
      'counterweight',
      [0, 0, z],
      0.78,
      0.2,
      0.17,
      'steel',
      crank,
      [0, 0, 0],
      Math.PI,
      Math.PI,
    )
    strut('crank-throw', [0, 0, z], [0, 0.46, z], 0.14, 'steel', crank)
  }
  cylinder('crank-pin', [0, 0.46, 0], 0.145, 0.7, 'alloy', crank, zAxis)
  const rod = new T.Group()
  rod.name = 'connecting-rod'
  root.add(rod)
  ring('big-end', [0, 0, 0.05], 0.23, 0.145, 0.21, 'alloy', rod)
  ring('small-end', [0, 1.9, 0.05], 0.155, 0.11, 0.18, 'alloy', rod)
  box('rod-web', [0, 0.94, 0.05], [0.16, 1.64, 0.1], 'steel', rod)
  for (const z of [-0.015, 0.115])
    box('rod-flange', [0, 0.94, z], [0.23, 1.64, 0.05], 'alloy', rod)
  for (const x of [-0.18, 0.18])
    cylinder('rod-cap-bolt', [x, -0.08, 0.05], 0.035, 0.2, 'brass', rod)
  const gas = cylinder('in-cylinder-charge', [0, 2.5, 0], 0.655, 0.1, 'gas')
  const flame = mesh(
    'flame-front',
    ball,
    'flame',
    [0, DECK - 0.04, 0],
    [0.1, 0.1, 0.1],
  )
  flame.visible = false
  const valves = [-1, 1].map((side) => {
    const axis = new T.Vector3(side * Math.sin(0.27), Math.cos(0.27), 0),
      seat = new T.Vector3(side * 0.32, DECK + 0.02, 0)
    const seatRing = ring(
      'valve-seat',
      seat.toArray() as Point,
      side === -1 ? 0.31 : 0.275,
      side === -1 ? 0.265 : 0.23,
      0.035,
      'brass',
    )
    seatRing.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), axis)
    cylinder(
      'valve-guide',
      seat.clone().addScaledVector(axis, 0.46).toArray() as Point,
      0.067,
      0.26,
      'brass',
      root,
      [0, 0, -side * 0.27],
    )
    const springSeat = ring(
      'fixed-spring-seat',
      seat.clone().addScaledVector(axis, 0.37).toArray() as Point,
      0.13,
      0.07,
      0.025,
      'steel',
    )
    springSeat.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), axis)
    const group = new T.Group()
    group.name = side === -1 ? 'intake-valve' : 'exhaust-valve'
    group.position.set(side * 0.32, DECK + 0.02, 0)
    group.rotation.z = -side * 0.27
    root.add(group)
    cylinder(
      'valve-head',
      [0, 0, 0],
      side === -1 ? 0.27 : 0.235,
      0.045,
      'steel',
      group,
    )
    cylinder('valve-stem', [0, 0.4, 0], 0.035, 0.8, 'alloy', group)
    cylinder('spring-retainer', [0, 0.78, 0], 0.13, 0.045, 'steel', group)
    const spring = new T.Group()
    group.add(spring)
    const points = Array.from({ length: 145 }, (_, i) => {
      const t = i / 144,
        a = t * Math.PI * 14
      return [
        Math.cos(a) * 0.095,
        0.37 + t * 0.37,
        Math.sin(a) * 0.095,
      ] as Point
    })
    tube(`valve-spring-${side}`, points, 0.018, 'alloy', spring)
    const pivot = new T.Group()
    pivot.position.set(side * 0.32, 3.5, 0)
    root.add(pivot)
    box('rocker', [0, -0.015, side * 0.12], [0.45, 0.055, 0.09], 'steel', pivot)
    cylinder(
      'rocker-pivot',
      [0, 0, side * 0.12],
      0.055,
      0.2,
      'brass',
      pivot,
      zAxis,
    )
    cylinder(
      'rocker-roller',
      [-side * 0.18, -0.015, side * 0.12],
      0.055,
      0.09,
      'alloy',
      pivot,
      zAxis,
    )
    return { group, pivot, spring, side }
  })
  const cam = new T.Group()
  cam.name = 'camshaft'
  cam.position.set(0, 3.62, -0.12)
  root.add(cam)
  cylinder('cam-shaft', [0, 0, 0], 0.09, 1.28, 'steel', cam, zAxis)
  box('cam-phase-target', [0.32, 0, -0.13], [0.12, 0.1, 0.08], 'brass', cam)
  for (const [id, open, close, lift, z, follower] of [
    [
      'intake',
      ENGINE.ivo,
      ENGINE.ivc,
      ENGINE.intakeLiftMm,
      -0.12,
      Math.PI * 1.25,
    ],
    [
      'exhaust',
      ENGINE.evo,
      ENGINE.evc,
      ENGINE.exhaustLiftMm,
      0.12,
      Math.PI * 1.75,
    ],
  ] as const) {
    const shape = new T.Shape()
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2,
        r =
          0.18 +
          (valveLift(((a - follower) * 360) / Math.PI, open, close, lift) *
            MM) /
            1.3
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r
      if (i === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    shape.closePath()
    const g = new T.ExtrudeGeometry(shape, { depth: 0.11, bevelEnabled: false })
    g.translate(0, 0, -0.055)
    geometries.set(`cam-${id}`, g)
    mesh(`cam-lobe-${id}`, g, 'alloy', [0, 0, z], [1, 1, 1], cam)
  }
  const crankGear = new T.Group()
  crankGear.position.z = -0.69
  root.add(crankGear)
  const camGear = new T.Group()
  camGear.position.set(0, 3.62, -0.69)
  root.add(camGear)
  for (const [g, r, count] of [
    [crankGear, 0.19, 20],
    [camGear, 0.38, 40],
  ] as const) {
    ring('timing-sprocket', [0, 0, 0], r, 0.09, 0.07, 'brass', g)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2,
        m = box(
          'sprocket-tooth',
          [Math.cos(a) * r, Math.sin(a) * r, 0],
          [0.035, 0.045, 0.065],
          'brass',
          g,
        )
      m.rotation.z = a
    }
  }
  const chainCurve = new T.CatmullRomCurve3(
    [
      [0.19, 0, -0.69],
      [0.3, 1.8, -0.69],
      [0.38, 3.62, -0.69],
      [0.27, 3.89, -0.69],
      [0, 4, -0.69],
      [-0.27, 3.89, -0.69],
      [-0.38, 3.62, -0.69],
      [-0.3, 1.8, -0.69],
      [-0.19, 0, -0.69],
      [-0.13, -0.13, -0.69],
      [0, -0.19, -0.69],
      [0.13, -0.13, -0.69],
    ].map((p) => new T.Vector3(...p)),
    true,
  )
  const chainLength = chainCurve.getLength()
  const chainCount = Math.round(chainLength / ((2 * Math.PI * 0.19) / 20))
  const chainGeometry = cached(
      'chain-link',
      () => new T.BoxGeometry(0.052, 0.085, 0.045),
    ),
    chain = new T.InstancedMesh(chainGeometry, materials.steel, chainCount)
  chain.name = 'timing-chain'
  chain.frustumCulled = false
  root.add(chain)
  const flywheel = new T.Group()
  flywheel.name = '36-2-trigger-wheel'
  flywheel.position.z = 0.78
  root.add(flywheel)
  ring('trigger-ring', [0, 0, 0], 0.86, 0.68, 0.065, 'dark', flywheel)
  for (let i = 0; i < 34; i++) {
    const a = (i * 10 * Math.PI) / 180,
      m = box(
        'trigger-tooth',
        [Math.sin(a) * 0.88, Math.cos(a) * 0.88, 0],
        [0.075, 0.1, 0.07],
        'steel',
        flywheel,
      )
    m.rotation.z = -a
  }
  cylinder('spark-plug-body', [0, DECK + 0.18, 0], 0.085, 0.31, 'alloy')
  cylinder('spark-plug-insulator', [0, DECK + 0.44, 0], 0.075, 0.27, 'ceramic')
  for (let i = 0; i < 6; i++)
    ring(
      'ceramic-rib',
      [0, DECK + 0.34 + i * 0.03, 0],
      0.092,
      0.068,
      0.014,
      'ceramic',
      root,
      zAxis,
    )
  cylinder('spark-electrode', [0, DECK - 0.015, 0], 0.018, 0.06, 'steel')
  const spark = mesh(
    'spark-discharge',
    ball,
    'spark',
    [0, DECK - 0.05, 0.035],
    [0.06, 0.09, 0.06],
  )
  spark.visible = false
  cylinder('coil-primary', [1.2, 3.85, 0.05], 0.17, 0.43, 'copper')
  for (let i = 0; i < 12; i++)
    ring(
      'coil-winding',
      [1.2, 3.67 + i * 0.03, 0.05],
      0.18,
      0.16,
      0.012,
      'copper',
      root,
      zAxis,
    )
  box('coil-connector', [1.2, 4.1, 0.05], [0.42, 0.13, 0.36], 'dark')
  tube(
    'high-voltage-lead',
    [
      [1.2, 4.05, 0.05],
      [0.85, 4.14, 0.3],
      [0.25, 3.72, 0.3],
      [0, 3.35, 0],
    ],
    0.035,
    'rubber',
  )
  const coilGlow = mesh(
    'coil-charge-indicator',
    ball,
    'glow',
    [1.2, 3.85, 0.05],
    [0.23, 0.3, 0.23],
  )
  coilGlow.visible = false
  box('fuel-reservoir', [-3.22, 3.92, -0.03], [0.7, 0.64, 0.6], 'dark')
  cylinder('fuel-filler', [-3.22, 4.29, -0.03], 0.13, 0.1, 'alloy')
  cylinder('fuel-pump', [-3.22, 3.48, 0.02], 0.13, 0.3, 'alloy')
  strut('pump-bracket', [-3.22, 3.6, 0.02], [-3.22, 3.76, 0.02], 0.065, 'steel')
  cylinder('fuel-filter', [-2.55, 3.6, 0.02], 0.12, 0.38, 'alloy', root, [
    0,
    0,
    Math.PI / 2,
  ])
  const fuelRoute = tube(
    'pressurized-fuel-line',
    [
      [-3.22, 3.34, 0.02],
      [-3.02, 3.28, 0.02],
      [-2.85, 3.6, 0.02],
      [-2.55, 3.6, 0.02],
      [-1.6, 3.6, 0.02],
      [-0.9, 3.5, 0.02],
    ],
    0.033,
    'fuelLine',
  )
  tube(
    'fuel-return',
    [
      [-1.6, 3.6, 0.02],
      [-1.6, 3.83, -0.1],
      [-2.7, 4.06, -0.2],
      [-3.1, 4, -0.2],
    ],
    0.025,
    'rubber',
  )
  cylinder('fuel-regulator', [-1.6, 3.65, 0.02], 0.1, 0.2, 'steel')
  strut('rail-to-injector', [-0.9, 3.5, 0.02], nozzle, 0.08, 'dark')
  const injectorNeedle = mesh(
    'injector-needle',
    cyl,
    'brass',
    [-1.02, 3.13, 0],
    [0.019, 0.12, 0.019],
  )
  const injectorGlow = mesh(
    'injector-command-indicator',
    ball,
    'glow',
    [-0.96, 3.3, 0.02],
    [0.13, 0.22, 0.13],
  )
  injectorGlow.visible = false
  for (const sensor of SENSORS) {
    const body = box(
      `sensor-${sensor.id}`,
      sensor.position,
      [0.16, 0.17, 0.13],
      sensor.id === 'o2' ? 'purple' : 'dark',
    )
    body.userData.sensor = sensor.id
    const targets: Partial<Record<SensorId, Point>> = {
      map: [-1.45, 3.04, -0.04],
      iat: [-2.85, 2.99, 0.04],
      ect: [0.75, 2.49, 0.1],
      ckp: [0.97, -0.084, 0.8],
      cmp: [0.425, 3.68, -0.25],
      o2: [2.5, 2.32, 0.02],
    }
    const end = targets[sensor.id]
    if (end)
      strut(
        `sensor-probe-${sensor.id}`,
        sensor.position,
        end,
        0.035,
        'brass',
      ).userData.sensor = sensor.id
    box(
      'sensor-plug',
      [sensor.position[0], sensor.position[1] + 0.105, sensor.position[2]],
      [0.1, 0.05, 0.1],
      'rubber',
    ).userData.sensor = sensor.id
  }
  const haloGeometry = cached(
    'sensor-ring',
    () => new T.TorusGeometry(1, 0.025, 6, 64),
  )
  const sensorHalo = mesh(
    'selected-sensor',
    haloGeometry,
    'highlight',
    [0, 0, 0],
    [0.16, 0.19, 0.15],
  )
  sensorHalo.visible = false
  // Repeated static primitives (studs, fins, sensor bodies) share draw batches.
  root.updateMatrixWorld(true)
  const buckets = new Map<string, T.Mesh[]>()
  const movingMeshes = new Set<T.Object3D>([
    gas,
    flame,
    spark,
    coilGlow,
    injectorGlow,
    injectorNeedle,
    sensorHalo,
  ])
  for (const item of staticParts) {
    if (movingMeshes.has(item)) continue
    const k = `${item.parent!.id}:${item.geometry.id}:${(item.material as T.Material).id}`
    const list = buckets.get(k) ?? []
    list.push(item)
    buckets.set(k, list)
  }
  const batches: T.InstancedMesh[] = []
  buckets.forEach((items) => {
    const first = items[0]!,
      parent = first.parent!,
      batch = new T.InstancedMesh(first.geometry, first.material, items.length)
    batch.userData.sensors = items.map((m) => m.userData.sensor ?? null)
    items.forEach((m, i) => {
      batch.setMatrixAt(i, m.matrix)
      parent.remove(m)
    })
    parent.add(batch)
    batches.push(batch)
  })
  const particleGeometry = cached(
    'particle',
    () => new T.SphereGeometry(1, 6, 4),
  )
  function particles(name: string, count: number, mat: Mat) {
    const m = new T.InstancedMesh(particleGeometry, materials[mat], count)
    m.name = name
    m.frustumCulled = false
    root.add(m)
    return m
  }
  const air = particles('intake-air', 45, 'flow'),
    spray = particles('fuel-atomization', 48, 'fuel'),
    spent = particles('exhaust-gas', 36, 'exhaust'),
    fuel = particles('pump-flow', 20, 'fuel')
  const dummy = new T.Object3D(),
    point = new T.Vector3(),
    tangent = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  let lastCutaway: boolean | undefined
  function update(
    sample: EngineSample,
    time: number,
    cutaway: boolean,
    selected: SensorId | null,
    sparkFlash = sample.spark,
    low = false,
  ) {
    if (lastCutaway !== cutaway) {
      for (const mat of [
        materials.shell,
        materials.port,
        materials.skirt,
        materials.fuelLine,
      ]) {
        mat.clippingPlanes = cutaway ? [plane] : []
        mat.needsUpdate = true
      }
      lastCutaway = cutaway
    }
    const theta = (sample.cycle * Math.PI) / 180
    crank.rotation.z = -theta
    flywheel.rotation.z = -theta
    crankGear.rotation.z = -theta
    cam.rotation.z = -theta / 2
    camGear.rotation.z = -theta / 2
    piston.position.y = sample.piston.pinY * MM
    rod.position.set(sample.piston.crankX * MM, sample.piston.crankY * MM, 0)
    rod.rotation.z = Math.asin(sample.piston.crankX / ENGINE.rodMm)
    throttle.rotation.z = -(0.08 + (sample.settings.throttle / 100) * 1.45)
    valves.forEach(({ group, pivot, spring, side }, i) => {
      const lift = (i === 0 ? sample.intakeLift : sample.exhaustLift) * MM
      group.position.set(
        side * 0.32 - side * Math.sin(0.27) * lift,
        DECK + 0.02 - Math.cos(0.27) * lift,
        0,
      )
      pivot.rotation.z = (-side * lift) / 0.36
      spring.scale.y = (0.37 - lift) / 0.37
      spring.position.y = lift + 0.37 * (1 - spring.scale.y)
    })
    const crown = piston.position.y + 0.25,
      height = Math.max(0.025, DECK - crown)
    gas.position.y = crown + height / 2
    gas.scale.y = height
    materials.gas.color.set(sample.stroke.color)
    materials.gas.opacity = sample.stroke.id === 'compression' ? 0.22 : 0.12
    flame.visible = cutaway && sample.combustion > 0.01
    flame.position.y = crown + height * 0.65
    flame.scale.set(
      0.58 * sample.combustion,
      height * 0.5,
      0.48 * sample.combustion,
    )
    materials.flame.opacity = sample.combustion * 0.45
    spark.visible = sparkFlash
    coilGlow.visible = sample.coilCharging
    coilGlow.scale.setScalar(0.18 + sample.coilProgress * 0.1)
    injectorGlow.visible = sample.injectorCommand
    injectorNeedle.position.y = 3.13 + (sample.injectorFlow ? 0.035 : 0)
    const sensor = SENSORS.find((s) => s.id === selected)
    sensorHalo.visible = !!sensor
    if (sensor) {
      sensorHalo.position.set(
        sensor.position[0],
        sensor.position[1],
        sensor.position[2] + 0.09,
      )
      materials.highlight.color.set(sensor.color)
    }
    for (let i = 0; i < chainCount; i++) {
      const t = (((i / chainCount - (theta * 0.19) / chainLength) % 1) + 1) % 1
      samplePath(chainCurve, t, dummy.position, tangent)
      dummy.quaternion.setFromUnitVectors(up, tangent)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      chain.setMatrixAt(i, dummy.matrix)
    }
    chain.instanceMatrix.needsUpdate = true
    function along(
      mesh: T.InstancedMesh,
      curve: T.Curve<T.Vector3>,
      speed: number,
      radius: number,
      active: boolean,
    ) {
      mesh.visible = active
      if (!active) return
      mesh.count = Math.ceil(mesh.instanceMatrix.count * (low ? 0.5 : 1))
      for (let i = 0; i < mesh.count; i++) {
        const t = (i / mesh.count + time * speed) % 1
        samplePath(curve, t, point, tangent)
        dummy.position.copy(point)
        if (mesh === air || mesh === spent) {
          const a = i * 2.39996,
            r = Math.sqrt((i % 13) / 13) * 0.11
          dummy.position.x += -tangent.y * Math.cos(a) * r
          dummy.position.y += tangent.x * Math.cos(a) * r
          dummy.position.z += Math.sin(a) * r
        }
        dummy.rotation.set(0, 0, 0)
        dummy.scale.setScalar(radius)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
    along(air, intake, 0.75, 0.027, cutaway && sample.intakeLift > 0.1)
    along(spent, exhaust, 0.8, 0.035, cutaway && sample.exhaustLift > 0.1)
    along(fuel, fuelRoute, 0.45, 0.022, true)
    spray.visible = cutaway && sample.injectorFlow
    if (!spray.visible) return
    spray.count = low ? 24 : 48
    for (let i = 0; i < spray.count; i++) {
      const t = (time * 2 + i / spray.count) % 1,
        a = i * 2.39996,
        r = Math.sqrt((i % 13) / 13) * t * 0.1
      dummy.position.set(
        nozzle[0] + t * 0.64,
        nozzle[1] - t * 0.32 + Math.cos(a) * r,
        nozzle[2] + Math.sin(a) * r,
      )
      dummy.scale.setScalar(0.014)
      dummy.rotation.set(0, 0, 0)
      dummy.updateMatrix()
      spray.setMatrixAt(i, dummy.matrix)
    }
    spray.instanceMatrix.needsUpdate = true
  }
  function sensorFor(object: T.Object3D, instance?: number): SensorId | null {
    return instance !== undefined
      ? (object.userData.sensors?.[instance] ?? null)
      : (object.userData.sensor ?? null)
  }
  return {
    root,
    piston,
    rod,
    crank,
    cam,
    throttle,
    valves,
    update,
    sensorFor,
    stats: { staticBatches: batches.length, geometries: geometries.size },
    dispose() {
      geometries.forEach((g) => g.dispose())
      Object.values(materials).forEach((m) => m.dispose())
      root.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
      })
    },
  }
}
export type TeachingEngine = ReturnType<typeof createTeachingEngine>
