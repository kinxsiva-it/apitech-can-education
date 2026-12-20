import * as T from 'three'
import { buildDrive } from './motorDrive.ts'
import { machining, TAU, plate, extrude, pickVisible, turn, wall } from './motorMachining.ts'
import type { XYZ, Surface } from './motorMachining.ts'
import type { MotorInstallation } from '../../simulator/motor/motorLesson'

export const INSTALLATION_X: Record<MotorInstallation, number> = { hub: -0.64, mid: 0.64 }
export const CURRENT_COLORS = ['#efb86d', '#7cd7b5', '#aaa4f0', '#efb875', '#8ab9e3']

// Existing open belt: exact external tangents and wrap arcs between parallel axes.
// Pitch radii illustrate the input ratio. There is no gearbox in either motor.
function beltGeometry(r: number, R: number) {
  const dx = 0.32,
    dy = -0.26,
    d = Math.hypot(dx, dy)
  const a = Math.atan2(dy, dx),
    beta = Math.acos((r - R) / d)
  const profile: XYZ[] = []
  for (let j = 0; j <= 40; j++) {
    const t = a + beta + ((TAU - 2 * beta) * j) / 40
    profile.push([r * Math.cos(t), r * Math.sin(t), 0])
  }
  for (let j = 0; j <= 64; j++) {
    const t = a - beta + (2 * beta * j) / 64
    profile.push([dx + R * Math.cos(t), dy + R * Math.sin(t), 0])
  }
  const shape = new T.Shape(profile.map(([x, y]) => new T.Vector2(x, y)))
  const inner = new T.Path()
  for (let j = 0; j < profile.length; j++) {
    const [x, y] = profile[j]!,
      cx = j > 40 ? dx : 0,
      cy = j > 40 ? dy : 0
    const f = 1 - 0.004 / (j > 40 ? R : r)
    const X = cx + (x - cx) * f,
      Y = cy + (y - cy) * f
    if (!j) inner.moveTo(X, Y)
    else inner.lineTo(X, Y)
  }
  inner.closePath()
  shape.holes.push(inner)
  return new T.ExtrudeGeometry(shape, { depth: 0.023, bevelEnabled: false }).translate(
    0,
    0,
    -0.0115,
  )
}
// Twelve teeth on the original external sprocket, with roller pockets between them.
function sprocket() {
  const s = new T.Shape()
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12
    for (const [offset, r] of [
      [-0.262, 0.079],
      [-0.154, 0.081],
      [-0.074, 0.096],
      [0.074, 0.096],
      [0.154, 0.081],
    ] as const) {
      const x = r * Math.cos(a + offset),
        y = r * Math.sin(a + offset)
      if (!j && offset === -0.262) s.moveTo(x, y)
      else s.lineTo(x, y)
    }
  }
  s.closePath()
  const bore = new T.Path()
  bore.absarc(0, 0, 0.015, 0, TAU, true)
  s.holes.push(bore)
  for (let j = 0; j < 6; j++) {
    const recess = new T.Path(),
      a = (j * TAU) / 6
    recess.absarc(0.058 * Math.cos(a), 0.058 * Math.sin(a), 0.018, 0, TAU, true)
    s.holes.push(recess)
  }
  return extrude(s, 0.009, 0.0009, 10)
}

// Local contact occlusion for fixed equipment. Keep shadows on the bench even in balanced mode.
function benchFinish(mat: Surface, hub: boolean) {
  mat.customProgramCacheKey = () => (hub ? 'hub bench' : 'mid bench')
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 mountPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nmountPos=position;',
      )
    shader.fragmentShader =
      'varying vec3 mountPos;\n' +
      shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
   float footprint(vec2 p,vec2 radius,float falloff){
     vec2 d=max(vec2(0.0),abs(mountPos.xz-p)-radius);
     return exp(-dot(d,d)*falloff);
   }`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
     float ao = .74*footprint(vec2(-.38,.31),vec2(.101),940.0)
       + .75*footprint(vec2(-.02,.31),vec2(.11,.09),1030.0)
       + .57*footprint(vec2(-.1,${hub ? '-.45' : '-.24'}),vec2(.15,${hub ? '.066' : '.13'}),750.0)
       + .29*footprint(vec2(-.067,-.21),vec2(.08,.06),26.0)
       + ${hub ? '0.0' : '.7*footprint(vec2(.22,-.114),vec2(.05,.059),730.0)'};
     outgoingLight *= 1.0-min(.89,ao)*smoothstep(.0,.016,mountPos.y);
     #include <opaque_fragment>`,
        )
  }
  return mat
}

// Transport the cable cross section along the centreline. Rotating the plane
// gradually to align both connectors keeps conductors in their original order.
function harness(hub: boolean) {
  const points: XYZ[] = hub
    ? [
        [0.08, 0.244, 0.47],
        [0.08, 0.284, 0.47],
        [0.154, 0.315, 0.403],
        [0.269, 0.241, 0.275],
        [0.344, 0.259, 0.017],
        [0.328, 0.34, -0.207],
        [0.177, 0.407, -0.376],
        [0.039, 0.446, -0.383],
        [0, 0.45, -0.328],
        [0, 0.45, -0.264],
      ]
    : [
        [0.08, 0.244, 0.47],
        [0.08, 0.288, 0.47],
        [0.006, 0.323, 0.418],
        [-0.18, 0.363, 0.305],
        [-0.29, 0.434, 0.073],
        [-0.276, 0.572, -0.122],
        [-0.15, 0.641, -0.22],
        [-0.046, 0.64125, -0.24],
        [0, 0.64125, -0.197],
        [0, 0.64125, -0.117],
      ]
  const spine = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  const count = 84,
    frames = spine.computeFrenetFrames(count, false)
  function angle(i: number) {
    return Math.atan2(frames.binormals[i]!.x, frames.normals[i]!.x)
  }
  const start = angle(0),
    turn = angle(count) - start,
    twist = Math.atan2(Math.sin(turn), Math.cos(turn))
  return [-1, 0, 1].map((k) =>
    Array.from({ length: count + 1 }, (_, i): XYZ => {
      const t = i / count,
        theta = start + twist * T.MathUtils.smoothstep(t, 0.065, 0.87)
      const span =
        0.015 +
        0.026 * (1 - T.MathUtils.smoothstep(t, 0.005, 0.24)) +
        ((hub ? 0.0115 : 0.02652) - 0.015) * T.MathUtils.smoothstep(t, 0.78, 0.965)
      return spine
        .getPointAt(t)
        .addScaledVector(frames.normals[i]!, k * span * Math.cos(theta))
        .addScaledVector(frames.binormals[i]!, k * span * Math.sin(theta))
        .toArray()
    }),
  )
}

export function createMotorInstallations(high = false) {
  const stock = machining(high),
    { m, geo, ring, box } = stock
  const insulation = CURRENT_COLORS.map((color, i) => stock.metal('cable ' + i, color, 0.12, 0.53))
  const batterySurface = stock.metal('pack coating', '#273f4b', 0.42, 0.51, 0.00015)

  const controllerSurface = stock.metal('controller housing', '#39605e', 0.63, 0.4)
  function build(id: MotorInstallation) {
    const hub = id === 'hub'
    const root = new T.Group(),
      extras = new T.Group(),
      transmission = new T.Group()
    const motor = buildDrive(hub, stock)
    const traySurface = benchFinish(stock.metal(id + ' instrument bed', '#263e46', 0.62, 0.61), hub)
    root.name = id + '-installation'
    root.position.x = INSTALLATION_X[id]
    motor.root.position.set(0, 0.45, 0)
    motor.root.scale.setScalar(0.17)
    root.add(motor.root, extras)
    const input = new T.Group(),
      output = new T.Group()
    const item = (
      name: string,
      g: T.BufferGeometry,
      material: Surface,
      p: XYZ,
      parent = extras,
    ) => {
      const mesh = new T.Mesh(g, material)
      mesh.name = name
      mesh.position.set(...p)
      mesh.raycast = pickVisible
      if (parent === input || parent === output) mesh.userData.parts = ['shaft']
      mesh.receiveShadow = true
      mesh.castShadow = true
      parent.add(mesh)
      return mesh
    }
    const block = (
      name: string,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      mat: Surface,
      b = 0.004,
    ) => item(name, box(w, h, d, b), mat, [x, y, z])
    block('test bench', 0.1, 0.05, 0.24, 1, 0.04, 1.05, traySurface, 0.014)
    block('motor mount', 0, 0.08, hub ? -0.21 : 0, 0.31, 0.02, hub ? 0.128 : 0.26, m.dark)
    if (hub) {
      block('axle support', 0, 0.263, -0.206, 0.087, 0.35, 0.07, m.cast)
      block('dropout', 0, 0.45, -0.201, 0.113, 0.066, 0.064, m.dark)
      item('axle gland', ring(0.017, 0.026, 0.039, 0.002, 32), m.rubber, [0, 0.45, -0.248])
      item('gland nut', ring(0.017, 0.029, 0.014, 0.001, 6), m.alloy, [0, 0.45, -0.241])
    } else {
      for (const s of [-1, 1]) {
        const x = s * 0.076
        block('mounting foot', x, 0.159, 0, 0.052, 0.14, 0.19, m.cast)
        for (const z of [-0.072, 0.072]) {
          block('mounting ear', x, 0.239, z - 0.02, 0.047, 0.05, 0.016, m.cast)
          item('pivot pin', ring(0.002, 0.0076, 0.069, 0.001, 20), m.steel, [x, 0.254, z])
        }
      }
    }
    block(id + '-battery', -0.28, 0.16, 0.55, 0.2, 0.18, 0.2, batterySurface, 0.013)
    block('battery lid', -0.28, 0.247, 0.55, 0.202, 0.019, 0.201, m.dark)
    block('battery base', -0.28, 0.08, 0.55, 0.204, 0.019, 0.203, m.black)
    for (const x of [-0.34, -0.22])
      block('retaining strap', x, 0.164, 0.55, 0.018, 0.19, 0.205, m.rubber)
    block(id + '-controller', 0.08, 0.15, 0.55, 0.22, 0.16, 0.18, controllerSurface, 0.008)
    block('driver heat spreader', 0.08, 0.232, 0.55, 0.214, 0.008, 0.176, m.cast)
    for (let j = 0; j < 10; j++)
      block('cooling rail', -0.011 + j * 0.02, 0.242, 0.55, 0.009, 0.02, 0.163, m.alloy, 0.002)
    for (const [y, z, mat] of [
      [0.2, 0.6, m.red],
      [0.116, 0.49, m.blue],
    ] as const) {
      block('DC socket', -0.17, y, z, 0.026, 0.027, 0.028, mat)
      block('DC stud', -0.034, y, z, 0.014, 0.027, 0.028, m.black)
    }
    const paths: T.CatmullRomCurve3[] = []
    const cable = (points: XYZ[], phase: number, r = 0.006) => {
      const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
      paths.push(curve)
      item(
        id + ' cable ' + phase,
        geo(id + ' line ' + phase, () => new T.TubeGeometry(curve, high ? 96 : 58, r, 8)),
        insulation[phase]!,
        [0, 0, 0],
      )
    }
    const wires = harness(hub)
    for (let i = 0; i < 3; i++) {
      const k = i - 1,
        x = 0.08 + k * 0.041
      item('phase socket', ring(0.006, 0.012, 0.028, 0.0012, 16), m.rubber, [
        x,
        0.227,
        0.47,
      ]).rotation.x = Math.PI / 2
      item('terminal ferrule', ring(0.006, 0.009, 0.009, 0.001, 16), m.brass, [
        x,
        0.245,
        0.47,
      ]).rotation.x = Math.PI / 2
      cable(wires[i]!, i, 0.0053)
    }
    for (const u of [0.352, 0.681]) {
      const p = paths[1]!.getPointAt(u),
        a = paths[0]!.getPointAt(u).sub(p),
        t = paths[1]!.getTangentAt(u)
      const q = new T.Vector3().crossVectors(t, a).normalize()
      a.crossVectors(q, t).normalize()
      const band = item(
        'harness clamp',
        ring(0.008, 0.011, 0.012, 0.0008, 24),
        m.rubber,
        p.toArray(),
      )
      band.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(a, q, t))
      band.scale.x = 0.022 / 0.008
    }
    cable(
      [
        [-0.157, 0.2, 0.6],
        [-0.121, 0.206, 0.622],
        [-0.065, 0.183, 0.622],
        [-0.041, 0.2, 0.6],
      ],
      3,
      0.007,
    )
    cable(
      [
        [-0.041, 0.116, 0.49],
        [-0.089, 0.112, 0.465],
        [-0.126, 0.104, 0.471],
        [-0.157, 0.116, 0.49],
      ],
      4,
      0.007,
    )
    let belt: T.Mesh | undefined,
      driver: T.Mesh | undefined,
      ratio = 4
    const R = 0.101
    let seam: T.Mesh | undefined
    if (!hub) {
      input.position.set(0, 0.45, 0.245)
      output.position.set(0.32, 0.19, 0.245)
      transmission.add(input, output)
      extras.add(transmission)
      driver = item(
        'drive pulley',
        turn(wall(0.0067, R / ratio, 0.034, 0.001), 48),
        m.steel,
        [0, 0, 0],
        input,
      )
      item('drive retaining nut', ring(0.006, 0.012, 0.009, 0.001, 6), m.dark, [0, 0, 0.019], input)
      item(
        'output pulley',
        geo('driven', () => plate(R, 0.014, 6, 0.063, 0.021, 0.032)),
        m.alloy,
        [0, 0, 0],
        output,
      )
      item('sprocket hub', ring(0.013, 0.026, 0.053), m.dark, [0, 0, 0.007], output)
      item('12T output sprocket', geo('12T', sprocket), m.steel, [0, 0, 0.029], output)
      item('output nut', ring(0.002, 0.019, 0.014, 0.001, 6), m.dark, [0, 0, 0.041], output)
      item('output rim', ring(0.084, 0.106, 0.004, 0.001), m.dark, [0, 0, 0.017], output)
      block('output support', 0.32, 0.112, 0.126, 0.1, 0.084, 0.117, m.cast)
      item('shaft bearing', ring(0.014, 0.041, 0.102), m.dark, [0.32, 0.19, 0.134])
      item('output shaft', ring(0, 0.014, 0.2, 0.001, 32), m.steel, [0, 0, -0.054], output)
      seam = item('belt splice', box(0.006, 0.001, 0.021, 0.0003), m.iron, [0, 0, 0], transmission)
      belt = item(
        'transmission belt',
        beltGeometry(R / ratio + 0.004, R + 0.004),
        m.rubber,
        [0, 0.45, 0.245],
        transmission,
      )
    }
    function runBelt(angle: number) {
      if (!seam) return
      const r = R / ratio,
        d = Math.hypot(0.32, 0.26),
        a = Math.atan2(-0.26, 0.32),
        beta = Math.acos((r - R) / d)
      const run = Math.sqrt(d * d - (R - r) ** 2),
        small = r * (TAU - 2 * beta),
        large = R * 2 * beta
      const length = small + large + 2 * run
      const s = T.MathUtils.euclideanModulo(angle * r, length)
      let theta: number,
        x = 0,
        y = 0,
        radius = r
      if (s < small) theta = a + beta + s / r
      else if (s < small + run) {
        theta = a - beta
        x = -(s - small) * Math.sin(theta)
        y = (s - small) * Math.cos(theta)
      } else {
        x = 0.32
        y = -0.26
        radius = R
        if (s < small + run + large) theta = a - beta + (s - small - run) / R
        else {
          theta = a + beta
          x -= (s - small - run - large) * Math.sin(theta)
          y += (s - small - run - large) * Math.cos(theta)
        }
      }
      seam.position.set(
        x + (radius + 0.00435) * Math.cos(theta),
        0.45 + y + (radius + 0.00435) * Math.sin(theta),
        0.245,
      )
      seam.rotation.z = theta + Math.PI / 2
    }
    function setRatio(value: number) {
      if (!belt || !driver || value === ratio) return
      ratio = value
      driver.geometry.dispose()
      driver.geometry = turn(wall(0.0067, R / ratio, 0.034, 0.001), 48)
      belt.geometry.dispose()
      belt.geometry = beltGeometry(R / ratio + 0.004, R + 0.004)
    }
    const repeated = new Map<string, T.Mesh[]>(),
      instances: T.InstancedMesh[] = []
    for (const obj of extras.children)
      if (obj instanceof T.Mesh) {
        const key = obj.geometry.id + ':' + obj.material.id + ':' + obj.name
        if (!repeated.has(key)) repeated.set(key, [])
        repeated.get(key)!.push(obj)
      }
    for (const items of repeated.values()) {
      if (items.length < 2) continue
      const first = items[0]!,
        batch = new T.InstancedMesh(first.geometry, first.material, items.length)
      batch.name = first.name
      batch.castShadow = true
      batch.receiveShadow = true
      batch.raycast = pickVisible
      items.forEach((obj, i) => {
        obj.updateMatrix()
        batch.setMatrixAt(i, obj.matrix)
        extras.remove(obj)
      })
      extras.add(batch)
      instances.push(batch)
    }
    return {
      id,
      root,
      motor,
      extras,
      input,
      output,
      paths,
      transmission,
      setRatio,
      runBelt,
      dispose() {
        motor.dispose()
        belt?.geometry.dispose()
        driver?.geometry.dispose()
        instances.forEach((mesh) => mesh.dispose())
      },
    }
  }
  const hub = build('hub'),
    mid = build('mid')
  return {
    hub,
    mid,
    dispose() {
      hub.dispose()
      mid.dispose()
      stock.dispose()
    },
  }
}
