import * as T from 'three'
import type { MotorId, MotorPart } from './motorTypes.ts'
export type MotorPresentation = 'assembled' | 'cutaway' | 'exploded'
type Point = [number, number, number]
type MaterialId =
  | 'alloy'
  | 'iron'
  | 'dark'
  | 'copper'
  | 'red'
  | 'blue'
  | 'gold'
  | 'carbon'
  | 'green'
  | 'field'
const TAU = Math.PI * 2
export function createMotorPool() {
  const geometries = new Map<string, T.BufferGeometry>()
  const materials: Record<
    MaterialId,
    T.MeshStandardMaterial | T.MeshBasicMaterial
  > = {
    alloy: new T.MeshStandardMaterial({
      color: '#adbbc1',
      metalness: 0.82,
      roughness: 0.28,
    }),
    iron: new T.MeshStandardMaterial({
      color: '#647782',
      metalness: 0.86,
      roughness: 0.32,
    }),
    dark: new T.MeshStandardMaterial({
      color: '#20333d',
      metalness: 0.65,
      roughness: 0.38,
    }),
    copper: new T.MeshStandardMaterial({
      color: '#c78a51',
      metalness: 0.8,
      roughness: 0.27,
    }),
    red: new T.MeshStandardMaterial({
      color: '#b95851',
      metalness: 0.48,
      roughness: 0.35,
    }),
    blue: new T.MeshStandardMaterial({
      color: '#558cad',
      metalness: 0.48,
      roughness: 0.35,
    }),
    gold: new T.MeshStandardMaterial({
      color: '#ba9e66',
      metalness: 0.82,
      roughness: 0.31,
    }),
    carbon: new T.MeshStandardMaterial({ color: '#242b2d', roughness: 0.85 }),
    green: new T.MeshStandardMaterial({
      color: '#3b8f79',
      metalness: 0.3,
      roughness: 0.4,
    }),
    field: new T.MeshBasicMaterial({
      color: '#8ed5c7',
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    }),
  }
  return {
    geometries,
    materials,
    get(key: string, make: () => T.BufferGeometry) {
      let g = geometries.get(key)
      if (!g) {
        g = make()
        geometries.set(key, g)
      }
      return g
    },
    dispose() {
      geometries.forEach((g) => g.dispose())
      Object.values(materials).forEach((m) => m.dispose())
    },
  }
}
export type MotorPool = ReturnType<typeof createMotorPool>
export function buildMotor(id: MotorId, pool: MotorPool, surfacePairs = 4) {
  const root = new T.Group()
  root.name = `motor-study-${id}`
  const housing = new T.Group(),
    stator = new T.Group(),
    rotor = new T.Group(),
    front = new T.Group(),
    rear = new T.Group(),
    field = new T.Group()
  root.add(housing, stator, rotor, front, rear, field)
  const parts: { mesh: T.Mesh; part: MotorPart }[] = [],
    segments: { full: T.Mesh; cut: T.Mesh }[] = [],
    indicators: T.Mesh[] = []
  const axial = id === 'axial-pm',
    outer = id === 'bldc',
    dc = id === 'pmdc' || id === 'series-dc'
  const topology = {
    magnets: 0,
    statorCoils: 0,
    rotorCoils: 0,
    cageBars: 0,
    commutatorSegments: 0,
    slipRings: 0,
    rotorPoles: 0,
    fluxBarriers: 0,
    armatureSlots: 0,
  }
  const cube = pool.get('unit-box', () => new T.BoxGeometry()),
    cyl = pool.get('unit-cylinder', () => new T.CylinderGeometry(1, 1, 1, 40)),
    torus = pool.get('coil-turn', () => new T.TorusGeometry(1, 0.22, 8, 32))
  function mesh(
    g: T.BufferGeometry,
    m: MaterialId,
    parent: T.Group,
    part: MotorPart,
    p: Point = [0, 0, 0],
    scale: Point = [1, 1, 1],
    rz = 0,
  ) {
    const item = new T.Mesh(g, pool.materials[m])
    item.position.set(...p)
    item.scale.set(...scale)
    item.rotation.z = rz
    item.name = part
    parent.add(item)
    parts.push({ mesh: item, part })
    return item
  }
  const box = (
    parent: T.Group,
    part: MotorPart,
    p: Point,
    size: Point,
    m: MaterialId,
    rz = 0,
  ) => mesh(cube, m, parent, part, p, size, rz)
  function cylinder(
    parent: T.Group,
    part: MotorPart,
    p: Point,
    r: number,
    length: number,
    m: MaterialId,
  ) {
    const item = mesh(cyl, m, parent, part, p, [r, length, r])
    item.rotation.x = Math.PI / 2
    return item
  }
  function ringGeometry(
    outerR: number,
    innerR: number,
    depth: number,
    start = 0,
    arc = TAU,
  ) {
    return pool.get(`ring:${outerR}:${innerR}:${depth}:${start}:${arc}`, () => {
      const s = new T.Shape()
      s.moveTo(Math.cos(start) * outerR, Math.sin(start) * outerR)
      s.absarc(0, 0, outerR, start, start + arc, false)
      if (arc < TAU - 0.001) {
        s.lineTo(Math.cos(start + arc) * innerR, Math.sin(start + arc) * innerR)
        s.absarc(0, 0, innerR, start + arc, start, true)
        s.closePath()
      } else {
        const h = new T.Path()
        h.absarc(0, 0, innerR, 0, TAU, true)
        s.holes.push(h)
      }
      const g = new T.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: false,
        curveSegments: 40,
      })
      g.translate(0, 0, -depth / 2)
      return g
    })
  }
  const ring = (
    parent: T.Group,
    part: MotorPart,
    outerR: number,
    innerR: number,
    depth: number,
    z: number,
    m: MaterialId,
    start = 0,
    arc = TAU,
  ) =>
    mesh(ringGeometry(outerR, innerR, depth, start, arc), m, parent, part, [
      0,
      0,
      z,
    ])
  function shell(
    parent: T.Group,
    outerR: number,
    innerR: number,
    depth: number,
    z: number,
    m: MaterialId,
    part: MotorPart = 'housing',
  ) {
    const full = ring(parent, part, outerR, innerR, depth, z, m),
      cut = ring(parent, part, outerR, innerR, depth, z, m, 0, Math.PI)
    full.visible = false
    segments.push({ full, cut })
    return { full, cut }
  }
  function coil(
    parent: T.Group,
    r: number,
    a: number,
    length: number,
    part: 'stator-winding' | 'rotor-winding',
    small = false,
  ) {
    const width = small ? 0.12 : 0.15,
      height = small ? 0.085 : 0.105
    for (const z of [-length / 2, length / 2])
      mesh(
        torus,
        'copper',
        parent,
        part,
        [Math.cos(a) * r, Math.sin(a) * r, z],
        [width, height, 0.15],
        a,
      )
    for (const side of [-1, 1])
      cylinder(
        parent,
        part,
        [
          Math.cos(a) * r - Math.sin(a) * height * side,
          Math.sin(a) * r + Math.cos(a) * height * side,
          0,
        ],
        0.025,
        length,
        'copper',
      )
    if (part === 'stator-winding') topology.statorCoils++
    else topology.rotorCoils++
  }
  function teeth(
    parent: T.Group,
    count: number,
    r: number,
    part: MotorPart,
    winding?: 'stator-winding' | 'rotor-winding',
  ) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU
      box(
        parent,
        part,
        [Math.cos(a) * r, Math.sin(a) * r, 0],
        [r < 0.5 ? 0.29 : 0.25, 0.12, 1.18],
        'iron',
        a,
      )
      if (winding) coil(parent, r, a, 1.24, winding, r < 0.5)
    }
  }
  function magnet(
    parent: T.Group,
    innerR: number,
    outerR: number,
    z: number,
    depth: number,
    index: number,
    count: number,
  ) {
    ring(
      parent,
      'magnet',
      outerR,
      innerR,
      depth,
      z,
      index % 2 ? 'blue' : 'red',
      (index / count) * TAU + 0.035,
      TAU / count - 0.07,
    )
    topology.magnets++
  }
  function laminated(parent: T.Group, r: number) {
    for (let i = 0; i < 8; i++)
      ring(
        parent,
        'rotor-core',
        r + 0.004,
        r - 0.01,
        0.008,
        -0.5 + i / 7,
        'dark',
      )
  }
  function profiles(kind: 'ipm' | 'synrm' | 'pma-synrm') {
    const s = new T.Shape()
    s.absarc(0, 0, 0.62, 0, TAU, false)
    const shaftHole = new T.Path()
    shaftHole.absarc(0, 0, 0.105, 0, TAU, true)
    s.holes.push(shaftHole)
    const inserts: {
      p: Point
      angle: number
      size: Point
      polarity: number
    }[] = []
    for (let pole = 0; pole < 4; pole++) {
      const a = (pole * TAU) / 4
      if (kind === 'ipm') {
        for (const side of [-1, 1]) {
          const localX = side * 0.13,
            localY = 0.38,
            angle = side * 0.55 + a,
            x = Math.cos(a) * localX - Math.sin(a) * localY,
            y = Math.sin(a) * localX + Math.cos(a) * localY
          const path = new T.Path()
          for (const [i, px, py] of [
            [0, -0.12, -0.045],
            [1, 0.12, -0.045],
            [2, 0.12, 0.045],
            [3, -0.12, 0.045],
          ] as const) {
            const tx = x + px * Math.cos(angle) - py * Math.sin(angle),
              ty = y + px * Math.sin(angle) + py * Math.cos(angle)
            if (i === 0) path.moveTo(tx, ty)
            else path.lineTo(tx, ty)
          }
          path.closePath()
          s.holes.push(path)
          inserts.push({
            p: [x, y, 0],
            angle,
            size: [0.22, 0.067, 1.16],
            polarity: pole,
          })
        }
      } else {
        for (const [layer, r] of [0.25, 0.38, 0.51].entries()) {
          const start = a + 0.22,
            arc = Math.PI / 2 - 0.44,
            h = new T.Path()
          h.moveTo(Math.cos(start) * (r + 0.024), Math.sin(start) * (r + 0.024))
          h.absarc(0, 0, r + 0.024, start, start + arc, false)
          h.lineTo(
            Math.cos(start + arc) * (r - 0.024),
            Math.sin(start + arc) * (r - 0.024),
          )
          h.absarc(0, 0, r - 0.024, start + arc, start, true)
          h.closePath()
          s.holes.push(h)
          topology.fluxBarriers++
          if (kind === 'pma-synrm' && layer > 0) {
            const middle = a + Math.PI / 4
            inserts.push({
              p: [Math.cos(middle) * r, Math.sin(middle) * r, 0],
              angle: middle + Math.PI / 2,
              size: [0.105, 0.026, 1.16],
              polarity: pole,
            })
          }
        }
      }
    }
    const g = pool.get(`profile:${kind}`, () => {
      const geo = new T.ExtrudeGeometry(s, {
        depth: 1.16,
        bevelEnabled: false,
        curveSegments: 48,
      })
      geo.translate(0, 0, -0.58)
      return geo
    })
    mesh(g, 'iron', rotor, 'rotor-core')
    inserts.forEach((item) => {
      box(
        rotor,
        'magnet',
        item.p,
        item.size,
        item.polarity % 2 ? 'blue' : 'red',
        item.angle,
      )
      topology.magnets++
    })
    laminated(rotor, 0.62)
    topology.rotorPoles = 4
  }
  // All layouts retain the same part vocabulary, but have different topology.
  if (axial) {
    shell(housing, 1.13, 1.04, 1.1, 0, 'alloy')
    ring(stator, 'stator-core', 0.98, 0.25, 0.16, 0, 'iron')
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU
      box(
        stator,
        'stator-core',
        [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0],
        [0.3, 0.12, 0.23],
        'iron',
        a,
      )
      for (const z of [-0.14, 0.14])
        mesh(
          torus,
          'copper',
          stator,
          'stator-winding',
          [Math.cos(a) * 0.72, Math.sin(a) * 0.72, z],
          [0.19, 0.12, 0.13],
          a,
        )
      topology.statorCoils++
    }
  } else if (outer) {
    shell(rotor, 1.07, 0.97, 1.4, 0, 'alloy', 'rotor-core')
    for (let i = 0; i < 8; i++) magnet(rotor, 0.87, 0.97, 0, 1.2, i, 8)
    ring(stator, 'stator-core', 0.5, 0.105, 1.12, 0, 'iron')
    teeth(stator, 9, 0.62, 'stator-core', 'stator-winding')
    topology.rotorPoles = 8
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU
      box(
        stator,
        'hall',
        [Math.cos(a) * 0.83, Math.sin(a) * 0.83, 0.62],
        [0.045, 0.07, 0.04],
        'green',
        a,
      )
    }
  } else {
    shell(housing, 1.12, 1, 1.48, 0, 'alloy')
    if (dc) {
      ring(stator, 'stator-core', 1, 0.87, 1.2, 0, 'iron')
      if (id === 'pmdc')
        for (let i = 0; i < 4; i++) magnet(stator, 0.77, 0.87, 0, 1.16, i, 4)
      else teeth(stator, 4, 0.75, 'stator-core', 'stator-winding')
      ring(rotor, 'rotor-core', 0.37, 0.105, 1.15, 0, 'iron')
      teeth(rotor, 6, 0.46, 'rotor-core', 'rotor-winding')
      topology.armatureSlots = 6
      for (let i = 0; i < 12; i++) {
        ring(
          rotor,
          'commutator',
          0.24,
          0.13,
          0.22,
          0.88,
          'copper',
          (i / 12) * TAU + 0.025,
          TAU / 12 - 0.05,
        )
        topology.commutatorSegments++
      }
      ring(rotor, 'shaft', 0.14, 0.105, 0.3, 0.88, 'dark')
      for (const side of [-1, 1]) {
        box(
          stator,
          'brush',
          [side * 0.31, 0, 0.88],
          [0.16, 0.12, 0.15],
          'carbon',
        )
        box(stator, 'brush', [side * 0.43, 0, 0.88], [0.12, 0.16, 0.19], 'gold')
      }
    } else if (id === 'srm') {
      ring(stator, 'stator-core', 1, 0.81, 1.2, 0, 'iron')
      teeth(stator, 6, 0.72, 'stator-core', 'stator-winding')
      ring(rotor, 'rotor-core', 0.28, 0.105, 1.16, 0, 'iron')
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU
        box(
          rotor,
          'rotor-core',
          [Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0],
          [0.29, 0.2, 1.16],
          'iron',
          a,
        )
      }
      topology.rotorPoles = 4
    } else {
      ring(stator, 'stator-core', 1, 0.89, 1.22, 0, 'iron')
      teeth(stator, id === 'spm' ? surfacePairs * 3 : 12, 0.79, 'stator-core', 'stator-winding')
      if (id === 'ipm' || id === 'synrm' || id === 'pma-synrm') profiles(id)
      else if (id === 'induction') {
        ring(rotor, 'rotor-core', 0.55, 0.105, 1.18, 0, 'iron')
        laminated(rotor, 0.55)
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU
          cylinder(
            rotor,
            'cage',
            [Math.cos(a) * 0.553, Math.sin(a) * 0.553, 0],
            0.028,
            1.3,
            'copper',
          )
          topology.cageBars++
        }
        for (const side of [-1, 1])
          ring(rotor, 'cage', 0.59, 0.49, 0.09, side * 0.64, 'copper')
      } else if (id === 'eesm') {
        ring(rotor, 'rotor-core', 0.29, 0.105, 1.15, 0, 'iron')
        teeth(rotor, 4, 0.43, 'rotor-core', 'rotor-winding')
        topology.rotorPoles = 4
        for (const z of [0.86, 0.98]) {
          ring(rotor, 'slip-ring', 0.2, 0.13, 0.045, z, 'gold')
          box(stator, 'brush', [0.24, 0, z], [0.1, 0.08, 0.045], 'carbon')
          topology.slipRings++
        }
        ring(rotor, 'shaft', 0.14, 0.105, 0.24, 0.92, 'dark')
      } else {
        ring(rotor, 'rotor-core', 0.53, 0.105, 1.16, 0, 'iron')
        laminated(rotor, 0.53)
        topology.rotorPoles = surfacePairs * 2
        for (let i = 0; i < topology.rotorPoles; i++) magnet(rotor, 0.53, 0.61, 0, 1.16, i, topology.rotorPoles)
      }
    }
  }
  const backDisc = new T.Group(),
    frontDisc = new T.Group()
  if (axial) {
    rotor.add(backDisc, frontDisc)
    backDisc.position.z = -0.42
    frontDisc.position.z = 0.42
    for (const [group, side] of [
      [backDisc, -1],
      [frontDisc, 1],
    ] as const) {
      ring(group, 'rotor-core', 1.03, 0.13, 0.12, 0, 'iron')
      for (let i = 0; i < 10; i++)
        magnet(group, 0.52, 0.96, -side * 0.085, 0.07, i, 10)
    }
    topology.rotorPoles = 10
  }
  const shaftParent = outer ? stator : rotor
  cylinder(shaftParent, 'shaft', [0, 0, 0], 0.105, 2.7, 'alloy')
  ring(front, 'housing', outer ? 1.07 : 1.12, 0.135, 0.09, 0.8, 'dark')
  ring(rear, 'housing', outer ? 1.07 : 1.12, 0.135, 0.09, -0.8, 'dark')
  for (const [group, z] of [
    [front, 0.8],
    [rear, -0.8],
  ] as const) {
    ring(group, 'bearing', 0.235, 0.105, 0.1, z, 'alloy')
    ring(group, 'bearing', 0.18, 0.125, 0.105, z, 'dark')
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU
    cylinder(
      front,
      'housing',
      [Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0.87],
      0.028,
      0.06,
      'alloy',
    )
  }
  if (!outer && !axial)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU
      box(
        housing,
        'housing',
        [Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0],
        [0.05, 0.045, 1.26],
        'alloy',
        a,
      )
    }
  const fieldRing = mesh(
    pool.get('field-ring', () => new T.TorusGeometry(1.22, 0.008, 5, 72)),
    'field',
    field,
    'stator-core',
  )
  fieldRing.position.z = 0.72
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU
    box(
      field,
      'stator-core',
      [Math.cos(a) * 1.22, Math.sin(a) * 1.22, 0.72],
      [0.13, 0.035, 0.015],
      'field',
      a + 0.5,
    )
  }
  if (id === 'srm')
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU
      const m = box(
        stator,
        'stator-winding',
        [Math.cos(a) * 0.79, Math.sin(a) * 0.79, 0.72],
        [0.18, 0.075, 0.02],
        'field',
        a,
      )
      indicators.push(m)
    }
  root.updateMatrixWorld(true)
  // Batch within each independent mechanical assembly, retaining instance metadata.
  const animated = new Set(indicators),
    buckets = new Map<string, typeof parts>()
  for (const record of parts) {
    if (animated.has(record.mesh)) continue
    const m = record.mesh,
      key = `${m.parent!.id}:${m.geometry.id}:${(m.material as T.Material).id}`
    const list = buckets.get(key) ?? []
    list.push(record)
    buckets.set(key, list)
  }
  const batches: T.InstancedMesh[] = []
  for (const records of buckets.values()) {
    const first = records[0]!.mesh,
      parent = first.parent!,
      batch = new T.InstancedMesh(
        first.geometry,
        first.material,
        records.length,
      )
    batch.userData.parts = records.map((r) =>
      r.mesh.material === pool.materials.field ? null : r.part,
    )
    batch.userData.motor = id
    records.forEach(({ mesh: m }, i) => {
      batch.setMatrixAt(i, m.matrix)
      parent.remove(m)
    })
    parent.add(batch)
    batches.push(batch)
  }
  let spread = 0
  function update(
    angle: number,
    presentation: MotorPresentation,
    delta: number,
    showField: boolean,
  ) {
    setPresentation(presentation)
    const goal = presentation === 'exploded' ? 1 : 0
    spread =
      Math.abs(goal - spread) < 0.001
        ? goal
        : T.MathUtils.damp(spread, goal, 6, Math.min(delta, 0.1))
    // Segment meshes have been instanced: their per-part visibility is applied below.
    housing.position.z = -1.9 * spread
    rear.position.z = -3 * spread
    front.position.z = 3 * spread
    rotor.position.z = axial ? 0 : 1.9 * spread
    stator.position.z = 0
    if (axial) {
      frontDisc.position.z = 0.42 + 1.55 * spread
      backDisc.position.z = -0.42 - 1.55 * spread
    }
    const speed = id === 'induction' ? 0.97 : 1
    rotor.rotation.z = angle * speed
    front.rotation.z = outer ? angle : 0
    field.rotation.z = dc
      ? 0
      : outer
        ? (Math.floor((angle * 4) / (Math.PI / 3)) * (Math.PI / 3)) / 4
        : angle
    field.visible = showField && presentation !== 'exploded' && id !== 'srm'
    const phase = [0, 2, 1][
      Math.floor((((angle % TAU) + TAU) % TAU) / (Math.PI / 6)) % 3
    ]!
    indicators.forEach((m, i) => {
      m.visible =
        showField &&
        presentation !== 'exploded' &&
        (i === phase || i === phase + 3)
    })
    return spread !== goal
  }
  // Front covers hide the view; cutaway shells use a half ring instead. Keep
  // these visibility variants as separate instances, with bounds for picking.
  const zero = new T.Matrix4().makeScale(0, 0, 0)
  let lastPresentation: MotorPresentation | undefined
  const sourceRecords = [...buckets.values()]
  function setPresentation(p: MotorPresentation) {
    if (lastPresentation === p) return
    lastPresentation = p
    front.visible = p !== 'cutaway'
    rear.visible = p !== 'cutaway'
    for (let b = 0; b < sourceRecords.length; b++) {
      const records = sourceRecords[b]!,
        batch = batches[b]!
      batch.userData.active = []
      records.forEach(({ mesh: m }, i) => {
        const pair = segments.find((s) => s.full === m || s.cut === m)
        const visible =
          !pair || (pair.full === m ? p !== 'cutaway' : p === 'cutaway')
        batch.userData.active[i] = visible
        batch.setMatrixAt(i, visible ? m.matrix : zero)
      })
      batch.visible = batch.userData.active.some(Boolean)
      batch.instanceMatrix.needsUpdate = true
      batch.computeBoundingSphere()
    }
  }
  function partFor(
    object: T.Object3D,
    instance: number | undefined,
  ): MotorPart | null {
    for (
      let current: T.Object3D | null = object;
      current;
      current = current.parent
    )
      if (!current.visible) return null
    return instance !== undefined
      ? object.userData.active?.[instance]
        ? (object.userData.parts?.[instance] ?? null)
        : null
      : indicators.includes(object as T.Mesh)
        ? 'stator-winding'
        : null
  }
  function dispose() {
    batches.forEach((b) => b.dispose())
  }
  setPresentation('cutaway')
  return {
    id,
    root,
    rotor,
    stator,
    housing,
    front,
    rear,
    topology,
    batches,
    setPresentation,
    update,
    partFor,
    dispose,
    get transitioning() {
      return (
        Math.abs(spread - (lastPresentation === 'exploded' ? 1 : 0)) > 0.001
      )
    },
  }
}
export type MotorResource = ReturnType<typeof buildMotor>
