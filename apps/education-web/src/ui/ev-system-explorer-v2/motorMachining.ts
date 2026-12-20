import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { MotorPart } from './motor-library/motorTypes.ts'
import type { MotorPresentation } from './motor-library/motorGeometry.ts'

export type XYZ = [number, number, number]
export type Profile = [number, number][]
export const TAU = Math.PI * 2
export const polar = (r: number, a: number, z: number): XYZ => [Math.cos(a) * r, Math.sin(a) * r, z]

// Revolve the actual wall section about Z. Duplicate edge normals at each
// shoulder, but interpolate around the circumference. Close partial sweeps.
export function turn(profile: Profile, n = 72, sweep = TAU) {
  const points = profile.map(([r, z]) => new T.Vector2(r, z))
  if (T.ShapeUtils.isClockWise(points)) points.reverse()
  const pos: number[] = [],
    norm: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  for (const [i, p] of points.entries()) {
    const q = points[(i + 1) % points.length]!,
      dr = q.x - p.x,
      dz = q.y - p.y,
      h = Math.hypot(dr, dz)
    if (!h || (!p.x && !q.x)) continue
    const base = pos.length / 3
    for (let j = 0; j <= n; j++) {
      const a = sweep * (j / n - 0.5),
        x = Math.cos(a),
        y = Math.sin(a)
      for (const v of [p, q]) {
        pos.push(v.x * x, v.x * y, v.y)
        norm.push((x * dz) / h, (y * dz) / h, -dr / h)
        uv.push(j / n, v.x + v.y)
      }
      const k = base + 2 * j
      if (j < n) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
    }
  }
  if (sweep < TAU - 0.0001) {
    const faces = T.ShapeUtils.triangulateShape(points, [])
    for (const sign of [-1, 1]) {
      const base = pos.length / 3,
        a = (sign * sweep) / 2
      for (const p of points) {
        pos.push(p.x * Math.cos(a), p.x * Math.sin(a), p.y)
        norm.push(-sign * Math.sin(a), sign * Math.cos(a), 0)
        uv.push(p.x, p.y)
      }
      for (const f of faces) idx.push(...(sign < 0 ? f : [...f].reverse()).map((j) => j + base))
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return g.setIndex(idx)
}
export function wall(inner: number, outer: number, len: number, bevel = 0.004): Profile {
  const b = Math.min(bevel, len * 0.35, (outer - inner) * 0.34),
    h = len * 0.5
  return [
    [inner, -h + b],
    [inner + b, -h],
    [outer - b, -h],
    [outer, -h + b],
    [outer, h - b],
    [outer - b, h],
    [inner + b, h],
    [inner, h - b],
  ]
}
export function extrude(shape: T.Shape, depth: number, b = 0.002, segments = 8) {
  return new T.ExtrudeGeometry(shape, {
    depth: depth - 2 * b,
    bevelEnabled: b > 0,
    bevelSegments: 1,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: segments,
  }).translate(0, 0, -depth / 2 + b)
}
export function hole(s: T.Shape, x: number, y: number, r: number, n = 14) {
  const h = new T.Path()
  for (let j = 0; j < n; j++) {
    const a = (-TAU * j) / n
    if (j) h.lineTo(x + r * Math.cos(a), y + r * Math.sin(a))
    else h.moveTo(x + r, y)
  }
  h.closePath()
  s.holes.push(h)
}
export function plate(
  r: number,
  bore: number,
  count: number,
  pcd: number,
  drill: number,
  len: number,
  n = 80,
) {
  const s = new T.Shape()
  for (let j = 0; j < n; j++) {
    const a = (TAU * j) / n
    if (j) s.lineTo(r * Math.cos(a), r * Math.sin(a))
    else s.moveTo(r, 0)
  }
  s.closePath()
  if (bore) hole(s, 0, 0, bore, n)
  for (let i = 0; i < count; i++)
    hole(s, pcd * Math.cos((TAU * i) / count), pcd * Math.sin((TAU * i) / count), drill)
  return extrude(s, len, 0.0015)
}
export function pipe(points: XYZ[], radius: number, steps = 32, sides = 7, closed = false) {
  return new T.TubeGeometry(
    new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      closed,
    ),
    steps,
    radius,
    sides,
    closed,
  )
}

// Local microfinish maps, independent of the network and model scale.
export function finishes() {
  const materials = new Map<string, T.MeshStandardMaterial>()
  let seed = 21
  const noise = new Uint8Array(128 * 128 * 4)
  for (let k = 0; k < noise.length; k += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const grain = seed >>> 24
    noise.set([grain, 195 + Math.floor(grain * 0.23), grain, 255], k)
  }
  const texture = new T.DataTexture(noise, 128, 128)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(5, 6)
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  function metal(
    name: string,
    color: string,
    metalness: number,
    roughness: number,
    bump = 0,
    clearcoat = 0,
  ) {
    const opts = { color, metalness, roughness }
    const m = clearcoat
      ? new T.MeshPhysicalMaterial({ ...opts, clearcoat, clearcoatRoughness: 0.22 })
      : new T.MeshStandardMaterial(opts)
    m.name = name
    if (bump) {
      m.bumpMap = texture
      m.bumpScale = bump
      m.roughnessMap = texture
    }
    materials.set(name, m)
    return m
  }
  // Filter the turned face and cut edges of the lamination stack using screen-space derivatives.
  function lines(mat: T.MeshStandardMaterial, stack: boolean) {
    mat.customProgramCacheKey = () => (stack ? 'electrical-steel' : 'face-turned')
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 vStock;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvStock=position;',
        )
      shader.fragmentShader =
        'varying vec3 vStock;\n' +
        shader.fragmentShader.replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
       float coord=${stack ? 'vStock.z*102.0' : 'length(vStock.xy)*210.0'};
       float stripe=(1.0-smoothstep(.18,.86,fwidth(coord)))*(.5+.5*cos(6.283185*coord));
       roughnessFactor+=stripe*${stack ? '.16' : '.055'};
       diffuseColor.rgb*=1.0-stripe*${stack ? '.32' : '.065'};`,
        )
    }
    return mat
  }
  const m = {
    alloy: lines(metal('Brushed aluminium', '#acbbc6', 0.93, 0.34), false),
    cast: metal('Cast aluminium', '#849198', 0.84, 0.57, 0.0014),
    dark: metal('Graphite anodized', '#34424d', 0.86, 0.45, 0.0012),
    iron: lines(metal('Electrical steel', '#505c63', 0.92, 0.33), true),
    steel: lines(metal('Machined steel', '#a6afb6', 0.98, 0.265), false),
    nickel: metal('Nickel', '#b7becb', 0.95, 0.27),
    copper: metal('Enamelled copper', '#e37b39', 0.86, 0.27, 0.00013, 0.43),
    brass: metal('Brass', '#daa55b', 0.88, 0.32),
    rubber: metal('Elastomer', '#0b1012', 0.02, 0.81, 0.00035),
    paper: metal('Slot liner', '#d8bd90', 0.05, 0.59),
    pcb: metal('Sensor PCB', '#126450', 0.21, 0.44),
    black: metal('Sealant', '#090b0d', 0.08, 0.66),
    red: metal('Positive', '#ab432c', 0.25, 0.43),
    blue: metal('Negative', '#33659d', 0.25, 0.43),
  }
  return {
    m,
    metal,
    dispose() {
      texture.dispose()
      materials.forEach((mat) => mat.dispose())
    },
  }
}
export type Surface = T.MeshStandardMaterial
type Visibility = 'all' | 'sealed' | 'section' | 'closed' | 'open'
type RecordPart = { matrix: T.Matrix4; part: MotorPart; name: string }
type Entry = {
  parent: T.Group
  geometry: T.BufferGeometry
  material: Surface
  show: Visibility
  records: RecordPart[]
  fine?: T.BufferGeometry
}
export function machining(high: boolean) {
  const store = new Map<string, T.BufferGeometry>()
  const pool = finishes()
  function geo(key: string, create: () => T.BufferGeometry) {
    if (!store.has(key)) store.set(key, create())
    return store.get(key)!
  }
  const lathe = (prof: Profile, n = high ? 112 : 80, sweep = TAU) =>
    geo('turn' + [...prof, n, sweep].join(':'), () => turn(prof, n, sweep))
  const ring = (r: number, R: number, d: number, b = 0.004, n?: number) =>
    lathe(wall(r, R, d, b), n)
  const box = (x: number, y: number, z: number, b = 0.003) =>
    geo('box' + [x, y, z, b].join(':'), () =>
      b ? new RoundedBoxGeometry(x, y, z, 1, b) : new T.BoxGeometry(x, y, z),
    )
  return {
    geo,
    lathe,
    ring,
    box,
    high,
    ...pool,
    dispose() {
      store.forEach((g) => g.dispose())
      pool.dispose()
    },
  }
}
export type Stock = ReturnType<typeof machining>
// Hidden covers cannot intercept a click meant for an exposed winding.
export function pickVisible(this: T.Mesh, ray: T.Raycaster, hits: T.Intersection[]) {
  if (!this.visible) return
  for (let p = this.parent; p; p = p.parent) if (!p.visible) return
  if (this instanceof T.InstancedMesh) T.InstancedMesh.prototype.raycast.call(this, ray, hits)
  else T.Mesh.prototype.raycast.call(this, ray, hits)
}
export function catalog() {
  const records = new Map<string, Entry>(),
    batches: T.InstancedMesh[] = [],
    variant = new Map<T.InstancedMesh, Visibility>()
  const lods: { batch: T.InstancedMesh; fine: T.BufferGeometry; coarse: T.BufferGeometry }[] = []
  const place = new T.Object3D()
  function add(
    parent: T.Group,
    part: MotorPart,
    name: string,
    geometry: T.BufferGeometry,
    material: Surface,
    p: XYZ = [0, 0, 0],
    angle = 0,
    show: Visibility = 'all',
    fine?: T.BufferGeometry,
    tilt = 0,
  ) {
    const key = [parent.id, geometry.id, material.id, show].join(':')
    if (!records.has(key)) records.set(key, { parent, geometry, material, records: [], show, fine })
    place.position.set(...p)
    place.rotation.set(tilt, 0, angle, 'ZXY')
    place.updateMatrix()
    records.get(key)!.records.push({ matrix: place.matrix.clone(), part, name })
  }
  function bake() {
    for (const { parent, geometry, material, show, records: parts, fine } of records.values()) {
      const batch = new T.InstancedMesh(geometry, material, parts.length)
      batch.name = parts[0]!.name
      batch.userData.parts = parts.map((p) => p.part)
      batch.userData.names = parts.map((p) => p.name)
      parts.forEach(({ matrix }, i) => batch.setMatrixAt(i, matrix))
      if (fine) lods.push({ batch, fine, coarse: geometry })
      batch.raycast = pickVisible
      batch.castShadow = geometry.type !== 'TubeGeometry'
      batch.receiveShadow = true
      variant.set(batch, show)
      parent.add(batch)
      batches.push(batch)
    }
    records.clear()
  }
  function detail(near: boolean) {
    for (const { batch, coarse, fine } of lods) batch.geometry = near ? fine : coarse
  }
  function setPresentation(mode: MotorPresentation) {
    for (const [batch, show] of variant) {
      batch.visible =
        show === 'all' ||
        (show === 'section'
          ? mode === 'cutaway'
          : show === 'sealed'
            ? mode === 'assembled'
            : show === 'open'
              ? mode !== 'assembled'
              : mode !== 'cutaway')
    }
  }
  function partFor(object: T.Object3D, index?: number): MotorPart | null {
    for (let o: T.Object3D | null = object; o; o = o.parent) if (!o.visible) return null
    return object.userData.parts?.[index ?? 0] ?? null
  }
  return {
    add,
    bake,
    batches,
    partFor,
    detail,
    setPresentation,
    dispose: () => batches.forEach((b) => b.dispose()),
  }
}
