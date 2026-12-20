import * as T from 'three'
import type { MaterialKind } from '../model'

// A short, tiling normal/roughness strip wraps forty times around the tyre.
// Neither the chevrons nor the moulded sidewall ribs add triangle or part counts.
function tread() {
  const size = 128,
    normal = new Uint8Array(size * size * 4),
    rough = new Uint8Array(size * size * 4)
  const height = (x: number, y: number) => {
    const u = Math.abs(x / size - Math.round(x / size)),
      v = y / size + u * 3.15
    const groove = Math.abs(v - Math.round(v))
    return u < 0.25
      ? -T.MathUtils.smoothstep(0.082 - groove, 0, 0.06) *
          T.MathUtils.smoothstep(u, 0.008, 0.038) *
          T.MathUtils.smoothstep(0.25 - u, 0, 0.05)
      : 0.28 * Math.exp(-((u - 0.33) ** 2) * 40000)
  }
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const k = (j * size + i) * 4,
        h = height(i, j)
      const n = new T.Vector3(
        (height(i - 1, j) - height(i + 1, j)) * 2,
        (height(i, j - 1) - height(i, j + 1)) * 8,
        1,
      ).normalize()
      normal.set([128 + n.x * 126, 128 + n.y * 126, 128 + n.z * 126, 255], k)
      rough.set([255, 188 - 55 * h, 255, 255], k)
    }
  return [normal, rough].map((bytes) => {
    const t = new T.DataTexture(bytes, size, size)
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.repeat.set(1, 40)
    t.generateMipmaps = true
    t.minFilter = T.LinearMipmapLinearFilter
    t.magFilter = T.LinearFilter
    t.needsUpdate = true
    return t
  })
}
export function exteriorMaterial(kind: MaterialKind, grain: T.Texture) {
  switch (kind) {
    case 'road': {
      const [normalMap, roughnessMap] = tread()
      const m = new T.MeshStandardMaterial({
        color: '#212125',
        roughness: 0.9,
        normalMap: normalMap!,
        roughnessMap: roughnessMap!,
      })
      m.addEventListener('dispose', () => {
        normalMap!.dispose()
        roughnessMap!.dispose()
      })
      return m
    }
    case 'enamel':
      return new T.MeshPhysicalMaterial({
        color: '#8599bc',
        metalness: 0.32,
        roughness: 0.254,
        clearcoat: 1,
        clearcoatRoughness: 0.105,
        envMapIntensity: 1.19,
      })
    case 'vinyl':
      return new T.MeshStandardMaterial({
        color: '#26252d',
        roughness: 0.78,
        metalness: 0.03,
        roughnessMap: grain,
        bumpMap: grain,
        bumpScale: 0.00052,
      })
    case 'black':
      return new T.MeshStandardMaterial({
        color: '#1a1b23',
        metalness: 0.23,
        roughness: 0.51,
        roughnessMap: grain,
      })
    case 'chrome':
      return new T.MeshStandardMaterial({
        color: '#e0e5f0',
        metalness: 0.75,
        roughness: 0.284,
        envMapIntensity: 1.25,
      })
    case 'glazing':
      return new T.MeshPhysicalMaterial({
        color: '#bcd8eb',
        roughness: 0.064,
        clearcoat: 1,
        transparent: true,
        opacity: 0.17,
        depthWrite: false,
      })
    case 'ruby':
      return new T.MeshPhysicalMaterial({
        color: '#ba0d1b',
        metalness: 0.31,
        roughness: 0.31,
        clearcoat: 1,
        emissive: '#d81712',
        emissiveIntensity: 0.2,
      })
    case 'lcd':
      return new T.MeshStandardMaterial({
        color: '#addcff',
        emissive: '#9ed0ff',
        emissiveIntensity: 1.1,
      })
    default:
      return null
  }
}
