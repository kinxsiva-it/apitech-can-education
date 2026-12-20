import * as T from 'three'
import { MOTOR_POLE_PAIRS } from '../../simulator/motor/motorLesson.ts'
import { TAU, extrude, pipe, polar, wall, plate } from './motorMachining.ts'
import type { catalog, Stock, XYZ } from './motorMachining.ts'
type Add = ReturnType<typeof catalog>['add']
const poles = MOTOR_POLE_PAIRS * 2

// Local x runs along a tooth. Sweep one continuous wire over both ends,
// layer up on the rear straight and return to the termination side.
export function winding(hub: boolean, fine: boolean, high: boolean) {
  const turns = hub ? 11 : 10,
    pitch = hub ? 0.022 : 0.0206,
    corners = fine ? (high ? 6 : 4) : 2,
    sides = fine ? (high ? 10 : 7) : 4
  const half = hub ? 0.294 : 0.486,
    inner = hub ? 0.519 : 0.678
  const path: XYZ[] = [[inner, hub ? 0.094 : 0.087, -half]]
  for (let layer = 0; layer < 2; layer++) {
    const bend = 0.022 + layer * pitch,
      length = half,
      width = hub ? 0.072 : 0.065
    for (let k = 0; k < turns; k++) {
      for (let quadrant = 0; quadrant < 4; quadrant++)
        for (let j = 0; j <= corners; j++) {
          const a = ((quadrant + j / corners) * Math.PI) / 2
          const t = (quadrant + j / (corners + 1)) / 4
          const x = inner + pitch * (layer === 0 ? k + t : turns - k - t)
          path.push([
            x,
            (quadrant === 0 || quadrant === 3 ? width : -width) + bend * Math.cos(a),
            (quadrant < 2 ? length : -length) + bend * Math.sin(a),
          ])
        }
    }
  }
  // A tangent-aligned radial basis avoids twisting of enamel tubes on long straights.
  const positions: number[] = [],
    normals: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const along = new T.Vector3(),
    u = new T.Vector3(),
    v = new T.Vector3(),
    n = new T.Vector3()
  path.forEach((p, i) => {
    const a = path[Math.max(0, i - 1)]!,
      b = path[Math.min(path.length - 1, i + 1)]!
    along.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
    v.set(0, along.z, -along.y).normalize()
    u.crossVectors(v, along)
    for (let j = 0; j < sides; j++) {
      n.copy(u)
        .multiplyScalar(Math.cos((TAU * j) / sides))
        .addScaledVector(v, Math.sin((TAU * j) / sides))
      const r = pitch * 0.445
      positions.push(p[0] + r * n.x, p[1] + r * n.y, p[2] + r * n.z)
      normals.push(...n.toArray())
      uv.push(j / sides, i / path.length)
      const s = i * sides + j,
        e = i * sides + ((j + 1) % sides)
      if (i) indices.push(s - sides, e - sides, s, e - sides, e, s)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return g.setIndex(indices)
}
function tooth(hub: boolean) {
  const sign = hub ? 1 : -1,
    root = hub ? 0.484 : 0.915,
    tip = hub ? 0.85 : 0.601
  const edge = hub ? 0.314 : 0.219,
    w = hub ? 0.072 : 0.065
  const neck = tip - sign * 0.059
  const s = new T.Shape()
  s.moveTo(root, -w)
  s.lineTo(neck - sign * 0.015, -w)
  s.quadraticCurveTo(neck, -w, neck, -w - 0.024)
  s.lineTo((tip - sign * 0.027) * Math.cos(edge), -(tip - sign * 0.027) * Math.sin(edge))
  s.lineTo(tip * Math.cos(edge), -tip * Math.sin(edge))
  s.absarc(0, 0, tip, -edge, edge, false)
  s.lineTo((tip - sign * 0.027) * Math.cos(edge), (tip - sign * 0.027) * Math.sin(edge))
  s.lineTo(neck, w + 0.024)
  s.quadraticCurveTo(neck, w, neck - sign * 0.015, w)
  s.lineTo(root, w)
  s.closePath()
  return extrude(s, hub ? 0.588 : 0.972, 0.0018, 8)
}

export function core(
  stock: Stock,
  add: Add,
  hub: boolean,
  stator: T.Group,
  rotor: T.Group,
  carrier: T.Group,
) {
  const { m, geo, ring, lathe, box } = stock,
    prefix = hub ? 'hub' : 'mid'
  const turns = hub ? 9 : 12,
    half = hub ? 0.294 : 0.486
  const section = geo(prefix + '-tooth', () => tooth(hub))
  const coarse = geo(prefix + '-coil', () => winding(hub, false, stock.high))
  const fine = geo(prefix + '-close-coil', () => winding(hub, true, stock.high))
  const bus = hub ? 0.462 : 0.942
  const phases = [0, 1, 2].map((i) =>
    stock.metal(prefix + '-coil-' + i, '#ce622d', 0.91, 0.245, 0.0001, 0.34),
  )
  const assignment = hub ? [0, 0, 1, 1, 1, 2, 2, 2, 0] : [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]
  add(
    stator,
    'stator-core',
    'laminated yoke',
    hub ? ring(0.334, 0.489, 0.588) : ring(0.909, 1.014, 0.972),
    m.iron,
  )
  for (let i = 0; i < turns; i++) {
    const a = (TAU * i) / turns
    const phase = assignment[i]!
    add(stator, 'stator-core', 'pole shoe ' + i, section, m.iron, [0, 0, 0], a)
    const linerRadius = hub ? 0.644 : 0.789
    for (const side of [-1, 1]) {
      const shift = side * (hub ? 0.077 : 0.07)
      add(
        stator,
        'stator-winding',
        'slot paper',
        box(hub ? 0.287 : 0.229, 0.008, 2 * half + 0.019, 0.0012),
        m.paper,
        [
          Math.cos(a) * linerRadius - Math.sin(a) * shift,
          Math.sin(a) * linerRadius + Math.cos(a) * shift,
          0,
        ],
        a,
      )
      add(
        stator,
        'stator-winding',
        'end insulation',
        box(hub ? 0.282 : 0.229, hub ? 0.155 : 0.141, 0.009, 0.002),
        m.paper,
        polar(linerRadius, a, side * (half + 0.0045)),
        a,
      )
    }
    add(
      stator,
      'stator-winding',
      'wound tooth ' + i,
      coarse,
      phases[phase]!,
      [0, 0, 0],
      a,
      'all',
      fine,
    )
    // Rear phase harness. Separate radii for U/V/W and an insulated return.
    const start = hub ? 0.519 : 0.678
    const route = geo(prefix + '-lead-' + phase, () =>
      pipe(
        [
          [start, hub ? 0.094 : 0.087, -half],
          [start - 0.007, 0.095, -half - 0.05],
          [start + 0.015, 0.058, -half - 0.08],
          [bus + 0.024 * (phase - 1), 0.026, -half - 0.085],
        ],
        0.009,
        30,
        6,
      ),
    )
    add(stator, 'stator-winding', 'phase lead ' + i, route, m.copper, [0, 0, 0], a)
    add(
      stator,
      'stator-winding',
      'termination sleeve',
      geo(prefix + '-return', () =>
        pipe(
          [
            [start, hub ? 0.116 : 0.1076, -half],
            [start, 0.134, -half - 0.061],
            [bus, 0.143, -half - 0.124],
            [bus, 0.01, -half - 0.124],
          ],
          0.01,
          18,
          6,
        ),
      ),
      m.black,
      [0, 0, 0],
      a,
    )
  }
  for (let j = -1; j <= 1; j++) {
    const r = bus + j * 0.024
    add(
      stator,
      'stator-winding',
      'insulated phase bus',
      ring(r - 0.01, r + 0.01, 0.018),
      j === 0 ? m.brass : m.dark,
      [0, 0, -half - 0.085],
    )
  }
  add(stator, 'stator-winding', 'star connection', ring(bus - 0.01, bus + 0.01, 0.018), m.black, [
    0,
    0,
    -half - 0.124,
  ])
  if (hub) {
    add(
      carrier,
      'stator-core',
      'windowed stator spider',
      geo('spider', () => plate(0.333, 0.106, 6, 0.238, 0.068, 0.13)),
      m.cast,
    )
    add(carrier, 'stator-core', 'centre boss', ring(0.106, 0.163, 0.46), m.alloy)
    add(carrier, 'stator-core', 'carrier land', ring(0.312, 0.334, 0.536), m.dark)
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + TAU / 18
      add(
        stator,
        'hall',
        'Hall pickup board',
        box(0.137, 0.054, 0.016),
        m.pcb,
        polar(0.763, a, 0.304),
        a,
      )
      add(stator, 'hall', 'Hall IC', box(0.047, 0.044, 0.031), m.black, polar(0.816, a, 0.327), a)
      for (let k = -1; k <= 1; k++)
        add(
          stator,
          'hall',
          'Hall solder pin',
          box(0.06, 0.006, 0.007, 0),
          m.brass,
          polar(0.765, a + k * 0.016, 0.318),
          a,
        )
      add(
        stator,
        'hall',
        'signal cable',
        geo('hall-lead', () =>
          pipe(
            [
              [0.712, 0, 0.316],
              [0.584, 0, 0.318],
              [0.44, 0.024, 0.32],
              [0.306, 0.075, 0.312],
              [0.145, 0.066, 0.237],
            ],
            0.008,
            28,
          ),
        ),
        m.rubber,
        [0, 0, 0],
        a,
      )
    }
  } else {
    // Insulated lead-outs on the stationary, rear side of the terminal block.
    for (let j = -1; j <= 1; j++) {
      const lead = geo('terminal-tail-' + j, () =>
        pipe(
          [
            [j * 0.156, Math.sqrt((0.942 + j * 0.024) ** 2 - (j * 0.156) ** 2), -0.571],
            [j * 0.156, 0.981, -0.606],
            [j * 0.156, Math.sqrt(1.009 ** 2 - (j * 0.156) ** 2), -0.602],
          ],
          0.011,
          12,
          6,
        ),
      )
      add(stator, 'stator-winding', 'terminal tail', lead, m.copper)
    }
    add(rotor, 'rotor-core', 'rotor lamination pack', ring(0.123, 0.496, 0.982), m.iron)
    for (const s of [-1, 1])
      add(
        rotor,
        'rotor-core',
        'clamping plate',
        geo('clamp', () => plate(0.493, 0.123, 8, 0.353, 0.058, 0.027)),
        m.steel,
        [0, 0, s * 0.505],
      )
    add(
      rotor,
      'rotor-core',
      'retaining sleeve',
      ring(0.576, 0.582, 0.984, 0.0015),
      m.iron,
      [0, 0, 0],
      0,
      'closed',
    )
    add(
      rotor,
      'rotor-core',
      'retaining sleeve cut',
      lathe(wall(0.576, 0.582, 0.984, 0.001), 56, Math.PI * 1.23),
      m.iron,
      [0, 0, 0],
      2.96,
      'section',
    )
  }
  const ri = hub ? 0.867 : 0.5,
    ro = hub ? 0.944 : 0.576,
    len = hub ? 0.65 : 0.97
  if (hub) add(rotor, 'rotor-core', 'steel back iron', ring(0.948, 1.006, 0.754), m.iron)
  const arc = TAU / poles - 0.038
  const tile = lathe(wall(ri, ro, len, 0.004), stock.high ? 22 : 14, arc)
  const bond = lathe(wall(hub ? ro : 0.496, hub ? 0.948 : ri, len, 0.0008), 12, arc)
  const polarity = [
    stock.metal(prefix + ' north', '#db6452', 0.48, 0.36),
    stock.metal(prefix + ' south', '#599aca', 0.5, 0.37),
  ]
  for (let i = 0; i < poles; i++) {
    const a = (i * TAU) / poles
    add(
      rotor,
      'magnet',
      'magnet ' + (i % 2 ? 'S' : 'N') + (1 + (i >> 1)),
      tile,
      m.nickel,
      [0, 0, 0],
      a,
    )
    add(rotor, 'magnet', 'bond film', bond, m.black, [0, 0, 0], a)
    add(
      rotor,
      'magnet',
      'pole indicator',
      lathe(wall(ri + 0.007, ro - 0.007, 0.002, 0.0005), 14, arc - 0.01),
      polarity[i % 2]!,
      [0, 0, len / 2 + 0.0011],
      a,
      'open',
    )
  }
  return { turns, poles, phases }
}

// Qualitative paths in the cut plane. Each N pole returns to its two S neighbours.
export function fluxPaths(hub: boolean) {
  const rotor = new T.Group()
  rotor.name = 'phase field illustration'
  const r = hub ? 0.907 : 0.545,
    z = hub ? 0.407 : 0.593
  const line = new T.MeshBasicMaterial({
    color: 0x80ddce,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  })
  const paths: T.CatmullRomCurve3[] = []
  for (let j = 0; j < MOTOR_POLE_PAIRS; j++)
    for (const side of [-1, 1]) {
      const angle = (TAU * j) / MOTOR_POLE_PAIRS
      const coords = Array.from({ length: 21 }, (_, k) => {
        const t = k / 20
        return new T.Vector3(
          ...polar(
            r + (hub ? -1 : 1) * Math.sin(t * Math.PI) * 0.166,
            angle + side * (0.105 + (TAU / poles - 0.21) * t),
            z + 0.032 * Math.sin(t * Math.PI),
          ),
        )
      })
      paths.push(new T.CatmullRomCurve3(coords))
    }
  const tube = new T.TubeGeometry(paths[1]!, 24, 0.0039, 5)
  const pathsBatch = new T.InstancedMesh(tube, line, paths.length)
  const mat = new T.Matrix4()
  for (let i = 0; i < paths.length; i++) {
    const a = (Math.floor(i / 2) * TAU) / MOTOR_POLE_PAIRS
    pathsBatch.setMatrixAt(i, mat.makeRotationZ(a + (i % 2 ? 0 : -TAU / poles)))
  }
  const tip = new T.ConeGeometry(0.013, 0.036, 8)
  const arrows = new T.InstancedMesh(tip, line, paths.length)
  arrows.frustumCulled = false
  const dummy = new T.Object3D(),
    tangent = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  arrows.raycast = pathsBatch.raycast = () => {}
  rotor.add(arrows, pathsBatch)
  return {
    root: rotor,
    update(angle: number, phase: number, energy: number) {
      rotor.visible = energy > 0.001
      if (!rotor.visible) return
      rotor.rotation.z = angle
      line.opacity = 0.39 + 0.43 * energy
      const u = ((phase / TAU) * 0.25) % 1
      for (const [i, path] of paths.entries()) {
        path.getPoint(u, dummy.position)
        path.getTangent(u, tangent)
        dummy.quaternion.setFromUnitVectors(up, tangent)
        dummy.updateMatrix()
        arrows.setMatrixAt(i, dummy.matrix)
      }
      arrows.instanceMatrix.needsUpdate = true
    },
    dispose() {
      pathsBatch.dispose()
      arrows.dispose()
      tube.dispose()
      tip.dispose()
      line.dispose()
    },
  }
}
