import { exteriorMaterial } from './lion/finishes.ts'
import * as THREE from 'three'
import type { MaterialKind } from './model'

// Deterministic in-memory micro-surface; no image assets or network requests.
export function createMicroSurface() {
  const size = 64,
    bytes = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const noise = (Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663)) >>> 0
      const value = 198 + (noise % 57)
      bytes.set([value, value, value, 255], (y * size + x) * 4)
    }
  const texture = new THREE.DataTexture(bytes, size, size)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.repeat.set(6, 6)
  texture.needsUpdate = true
  return texture
}

export function createPartMaterial(
  kind: MaterialKind,
  grain: THREE.Texture,
  highQuality = false,
): THREE.MeshStandardMaterial {
  const finish = exteriorMaterial(kind, grain)
  if (finish) return finish
  const settings: Partial<Record<MaterialKind, THREE.MeshPhysicalMaterialParameters>> = {
    rubber: { color: '#191d20', roughness: 0.89, metalness: 0, bumpMap: grain, bumpScale: 0.001 },
    alloy: { color: '#a2adb2', roughness: 0.42, metalness: 0.84, roughnessMap: grain },
    steel: { color: '#758189', roughness: 0.35, metalness: 0.88, roughnessMap: grain },
    paint: {
      color: '#245c62',
      roughness: 0.43,
      metalness: 0.32,
      clearcoat: 0.42,
      clearcoatRoughness: 0.38,
    },
    dark: { color: '#303c46', roughness: 0.61, roughnessMap: grain, metalness: 0.22 },
    copper: { color: '#dc8845', roughness: 0.32, metalness: 0.87 },
    pcb: { color: '#12634d', roughness: 0.55, metalness: 0.1, clearcoat: 0.2 },
    gold: { color: '#c7a359', roughness: 0.28, metalness: 0.84 },
    cell: { color: '#4c8c88', roughness: 0.32, metalness: 0.5, clearcoat: 0.3 },
    orange: { color: '#ef8128', roughness: 0.55, metalness: 0.02 },
    signal: { color: '#71acd4', roughness: 0.6, metalness: 0.05 },
    red: { color: '#af3940', roughness: 0.3, metalness: 0.4 },
    screen: {
      color: '#142c33',
      roughness: 0.17,
      metalness: 0.2,
      clearcoat: 1,
      emissive: '#4bafa8',
      emissiveIntensity: 0.28,
    },
    lamp: {
      color: '#e6f4ef',
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 1,
      emissive: '#e4f4ea',
      emissiveIntensity: 0.7,
    },
  }
  if (highQuality || ['paint', 'screen', 'lamp'].includes(kind))
    return new THREE.MeshPhysicalMaterial({ envMapIntensity: 0.75, ...settings[kind] })
  const {
    clearcoat: _clearcoat,
    clearcoatRoughness: _clearcoatRoughness,
    ...standard
  } = settings[kind]!
  return new THREE.MeshStandardMaterial({ envMapIntensity: 0.75, ...standard })
}
