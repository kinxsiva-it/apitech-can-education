import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Finish, Piece } from './parts'

const palette: Record<Finish, [number, number, number]> = {
  alloy: [0xb9cad4, 0.8, 0.33],
  steel: [0xd2dce0, 0.92, 0.25],
  copper: [0xf58b45, 0.87, 0.27],
  rubber: [0x18232d, 0.03, 0.8],
  seal: [0x38c5af, 0.02, 0.65],
  sleeve: [0x0875aa, 0.22, 0.32],
  anode: [0x4b5667, 0.32, 0.72],
  cathode: [0x488f83, 0.23, 0.61],
  paper: [0xe8e7cb, 0.02, 0.7],
  red: [0xeb4330, 0.14, 0.37],
  blue: [0x1888ed, 0.13, 0.44],
  pcb: [0x076451, 0.2, 0.49],
  gold: [0xe9ab42, 0.78, 0.3],
  ink: [0x263643, 0.5, 0.42],
  ivory: [0xe2eddc, 0.03, 0.55],
  amber: [0xff962e, 0.28, 0.31],
  glass: [0x6f929b, 0.14, 0.3],
  sei: [0x77cfbb, 0.04, 0.45],
}
export function surfaceTexture() {
  const bytes = new Uint8Array(64 * 64 * 4)
  for (let n = 0; n < 4096; n++)
    bytes.set(
      [128 + 7 * Math.sin(n * 731), 128 + 6 * Math.cos(n * 31), 254, 255],
      4 * n,
    )
  const texture = new T.DataTexture(bytes, 64, 64)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(3, 4)
  texture.needsUpdate = true
  return texture
}
export function finish(id: Finish, normalMap: T.Texture) {
  const [color, metalness, roughness] = palette[id]
  return new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    normalMap,
    side: T.DoubleSide,
    transparent: id === 'glass',
    opacity: id === 'glass' ? 0.7 : 1,
  })
}

export function geometry(p: Piece, low: boolean) {
  const [w, h, d] = p.size
  switch (p.shape) {
    case 'tube':
      return new T.TubeGeometry(
        new T.CatmullRomCurve3(p.points!.map((pt) => new T.Vector3(...pt))),
        20,
        p.radius,
        low ? 5 : 9,
        false,
      )
    case 'orb':
      return new T.IcosahedronGeometry(0.5, low ? 0 : 1)
    case 'pin':
    case 'hex':
      return new T.CylinderGeometry(
        0.5,
        0.5,
        1,
        p.shape === 'hex' ? 6 : low ? 12 : 24,
      )
    case 'box':
      return new T.BoxGeometry()
    case 'washer':
      return new T.CylinderGeometry(0.5, 0.5, 1, 18, 1, true)
    case 'rail':
    case 'lid': {
      const outline = new T.Shape()
      const a = w / 2,
        b = d / 2,
        r = 5
      outline.moveTo(-a + r, -b)
      outline
        .lineTo(a - r, -b)
        .quadraticCurveTo(a, -b, a, -b + r)
        .lineTo(a, b - r)
        .quadraticCurveTo(a, b, a - r, b)
      outline
        .lineTo(-a + r, b)
        .quadraticCurveTo(-a, b, -a, b - r)
        .lineTo(-a, -b + r)
        .quadraticCurveTo(-a, -b, -a + r, -b)
      for (const x of p.holes ? [0] : [6 - a, a - 6])
        for (const z of p.holes ?? [6 - b, b - 6]) {
          const hole = new T.Path()
          hole.absarc(x, -z, p.holes ? 3 : 2.4, 0, Math.PI * 2, true)
          outline.holes.push(hole)
        }
      return new T.ExtrudeGeometry(outline, {
        depth: h - 0.6,
        bevelSize: 0.3,
        bevelThickness: 0.3,
        bevelSegments: 1,
        curveSegments: 6,
      })
        .rotateX(-Math.PI / 2)
        .center()
        .scale(1 / w, 1 / h, 1 / d)
    }
    default:
      return new RoundedBoxGeometry(
        w,
        h,
        d,
        1,
        Math.min(3, w * 0.18, h * 0.18, d * 0.18),
      ).scale(1 / w, 1 / h, 1 / d)
  }
}
