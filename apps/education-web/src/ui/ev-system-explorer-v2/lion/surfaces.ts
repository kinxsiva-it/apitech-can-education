import * as T from 'three'

// Stations along x or y, lower and upper ordinates, half breadth and lateral offset.
// All dimensions are visual estimates from the supplied photographs.
export type Station = [number, number, number, number, number?]
export type Skin = {
  kind: 'skin'
  axis: 'x' | 'y'
  stations: Station[]
  exponent: number
  ridge?: number
}
export type RoadShape =
  | Skin
  | { kind: 'mudguard' }
  | { kind: 'tyre' }
  | { kind: 'mark'; text: string; height: number }

function net(
  rows: number,
  columns: number,
  sample: (v: number, u: number) => number[],
  closed = true,
) {
  const p: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const stride = columns + 1
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= columns; j++) {
      const v = i / rows,
        u = j / columns
      p.push(...sample(v, u))
      uv.push(u, v)
      if (i < rows && j < columns) {
        const k = i * stride + j
        indices.push(k, k + 1, k + stride, k + 1, k + 1 + stride, k + stride)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const n = g.getAttribute('normal'),
    a = new T.Vector3(),
    b = new T.Vector3()
  if (closed)
    for (let i = 0; i <= rows; i++) {
      const l = i * stride,
        r = l + columns
      a.fromBufferAttribute(n, l).add(b.fromBufferAttribute(n, r)).normalize()
      n.setXYZ(l, a.x, a.y, a.z)
      n.setXYZ(r, a.x, a.y, a.z)
    }
  return g
}

function seal(g: T.BufferGeometry, columns: number, rows: number) {
  // Split cap normals from the shell. No shaded triangles spanning opposite sides.
  const p = g.getAttribute('position'),
    uv = g.getAttribute('uv'),
    faces = Array.from(g.index!.array)
  const vertices = Array.from(p.array),
    coords = Array.from(uv.array)
  for (const end of [0, 1]) {
    const start = vertices.length / 3
    for (let i = 0; i < columns; i++) {
      const j = end * rows * (columns + 1) + i
      vertices.push(p.getX(j), p.getY(j), p.getZ(j))
      coords.push(
        0.5 + 0.5 * Math.cos((i * 2 * Math.PI) / columns),
        0.5 + 0.5 * Math.sin((i * 2 * Math.PI) / columns),
      )
      if (i > 1) faces.push(start, start + i - 1 + 1 - end, start + i - 1 + end)
    }
  }
  const normal = g.getAttribute('normal')
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  g.deleteAttribute('normal')
  g.setIndex(faces)
  g.computeVertexNormals()
  g.getAttribute('normal').array.set(normal.array)
  return g
}

// Shape-preserving cubic interpolation prevents ripples between closely spaced edge stations.
function section(stations: Station[], v: number, k: number) {
  const last = stations.length - 1,
    i = Math.min(last - 1, Math.floor(v * last)),
    f = v * last - i
  const get = (j: number) => stations[j]![k] ?? 0
  const span = (j: number) => stations[j + 1]![0] - stations[j]![0]
  const slope = (j: number) => (get(j + 1) - get(j)) / span(j)
  const tangent = (j: number) => {
    if (j === 0 || j === last) return 0
    const a = slope(j - 1),
      b = slope(j)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  return (
    T.MathUtils.lerp(get(i), get(i + 1), f * f * (3 - 2 * f)) +
    span(i) * f * (1 - f) * ((1 - f) * tangent(i) - f * tangent(i + 1))
  )
}

function skin(s: Skin, level: number) {
  const cols = [48, 32, 20][level]!,
    rows = (s.stations.length - 1) * [4, 3, 2][level]!
  const pow = (a: number) =>
    Math.sign(a) * Math.pow(Math.abs(a) < 1e-10 ? 0 : Math.abs(a), s.exponent)
  const g = net(rows, cols, (v, u) => {
    const i = Math.min(s.stations.length - 2, Math.floor(v * (s.stations.length - 1)))
    const t = T.MathUtils.lerp(
      s.stations[i]![0],
      s.stations[i + 1]![0],
      v * (s.stations.length - 1) - i,
    )
    const lo = section(s.stations, v, 1),
      hi = section(s.stations, v, 2)
    const c = pow(Math.cos(u * 2 * Math.PI)),
      w = pow(Math.sin(u * 2 * Math.PI))
    const ordinate =
      (lo + hi + c * (hi - lo)) / 2 - (s.ridge ?? 0) * Math.max(0, -c) * Math.exp(-11 * w * w)
    const z = section(s.stations, v, 4) + (s.axis === 'x' ? 1 : -1) * w * section(s.stations, v, 3)
    return s.axis === 'x' ? [t, ordinate, z] : [ordinate, t, z]
  })
  return seal(g, cols, rows)
}

// Outline lettering is real raised geometry. Coordinates are in a small slanted type grid.
const glyphs: Record<string, number[][]> = {
  S: [
    [6, 7],
    [0, 7],
    [0, 3],
    [4.6, 3],
    [4.6, 1.4],
    [0, 1.4],
    [0, 0],
    [6, 0],
    [6, 4.25],
    [1.4, 4.25],
    [1.4, 5.6],
    [6, 5.6],
  ],
  K: [
    [0, 7],
    [0, 0],
    [1.5, 0],
    [1.5, 2.7],
    [4.5, 0],
    [6.4, 0],
    [2.6, 3.6],
    [6.3, 7],
    [4.4, 7],
    [1.5, 4.4],
    [1.5, 7],
  ],
  Z: [
    [0, 7],
    [0, 5.6],
    [3.8, 5.6],
    [0, 1.4],
    [0, 0],
    [6, 0],
    [6, 1.4],
    [2.1, 1.4],
    [6, 5.6],
    [6, 7],
  ],
  I: [
    [0, 7],
    [0, 0],
    [1.5, 0],
    [1.5, 7],
  ],
  '-': [
    [0, 4.2],
    [0, 2.9],
    [3, 2.9],
    [3, 4.2],
  ],
  L: [
    [0, 7],
    [0, 0],
    [6, 0],
    [6, 1.5],
    [1.5, 1.5],
    [1.5, 7],
  ],
  O: [
    [0, 7],
    [0, 0],
    [6, 0],
    [6, 7],
  ],
  N: [
    [0, 7],
    [0, 0],
    [1.5, 0],
    [1.5, 4.7],
    [4.8, 0],
    [6, 0],
    [6, 7],
    [4.5, 7],
    [4.5, 2.4],
    [1.3, 7],
  ],
  E: [
    [0, 7],
    [0, 0],
    [6, 0],
    [6, 1.4],
    [1.5, 1.4],
    [1.5, 2.9],
    [5, 2.9],
    [5, 4.1],
    [1.5, 4.1],
    [1.5, 5.6],
    [6, 5.6],
  ],
  V: [
    [0, 7],
    [2.2, 0],
    [4, 0],
    [6.4, 7],
    [4.9, 7],
    [3.1, 1.8],
    [1.5, 7],
  ],
}
function letters(text: string, h: number) {
  let x = 0
  const shapes: T.Shape[] = []
  for (const c of text) {
    const glyph = glyphs[c]
    if (!glyph) {
      x += 2
      continue
    }
    const vec = ([a, b]: number[]) => new T.Vector2(((x + a! + 0.15 * b!) * h) / 7, (b! * h) / 7)
    const path = new T.Shape(glyph.map(vec))
    if (c === 'O')
      path.holes.push(
        new T.Path(
          [
            [1.4, 1.4],
            [1.4, 5.6],
            [4.6, 5.6],
            [4.6, 1.4],
          ].map(vec),
        ),
      )
    shapes.push(path)
    x += Math.max(...glyph.map((p) => p[0]!)) + 0.65
  }
  return new T.ExtrudeGeometry(shapes, { depth: 0.0012, bevelEnabled: false }).center()
}

export function roadSurface(spec: RoadShape, level: number) {
  if (spec.kind === 'skin') return skin(spec, level)
  if (spec.kind === 'mark') return letters(spec.text, spec.height)
  if (spec.kind === 'tyre') {
    const g = net([96, 72, 48][level]!, [32, 24, 16][level]!, (v, u) => {
      const a = -2 * Math.PI * v,
        b = 2 * Math.PI * u
      const r = 0.205 + 0.045 * Math.cos(b)
      return [r * Math.cos(a), r * Math.sin(a), 0.061 * Math.sin(b)]
    })
    // The first and last toroidal rings share a tangent.
    const n = g.getAttribute('normal'),
      len = [33, 25, 17][level]!
    for (let i = 0; i < len; i++) {
      const j = n.count - len + i,
        a = new T.Vector3()
          .fromBufferAttribute(n, i)
          .add(new T.Vector3().fromBufferAttribute(n, j))
          .normalize()
      n.setXYZ(i, a.x, a.y, a.z)
      n.setXYZ(j, a.x, a.y, a.z)
    }
    return g
  }
  const cols = level === 2 ? 16 : 28,
    rows = level === 2 ? 24 : 48
  return seal(
    net(rows, cols, (v, u) => {
      const b = u * 2 * Math.PI,
        w = Math.sin(b),
        k = Math.sign(w) * Math.abs(w) ** 0.72
      const a = 0.17 + v * 2.17 - 0.14 * k * k * (v - 0.5),
        r = 0.294 - 0.039 * k * k + 0.006 * Math.cos(b)
      return [r * Math.cos(a), r * Math.sin(a), -0.097 * k]
    }),
    cols,
    rows,
  )
}
