import * as T from 'three'
import type { MotorcycleResources } from '../proceduralGeometry'

// Fit projected bounds, including perspective foreshortening, into the area above
// the toolbar. Run only for a preset or resize, never during manual orbit.
export function frameScooter(
  resources: MotorcycleResources,
  direction: T.Vector3,
  right: T.Vector3,
  up: T.Vector3,
  tanX: number,
  tanY: number,
  width: number,
  height: number,
  open: boolean,
) {
  const samples: number[] = []
  const p = new T.Vector3()
  for (const r of resources.records) {
    const part = r.part
    if (!part.exterior || (open && part.opening && part.opening !== 'seat')) continue
    const offset = part.rotationGroup ? resources.wheels[part.rotationGroup].position : null
    const vertices = r.mesh.geometry.getAttribute('position')
    for (let i = 0; i < vertices.count; i += Math.max(1, Math.floor(vertices.count / 260))) {
      p.fromBufferAttribute(vertices, i).applyMatrix4(r.matrix)
      if (offset) p.add(offset)
      if (open && part.opening === 'seat') p.sub(hinge).applyAxisAngle(hingeAxis, 1.06).add(hinge)
      samples.push(p.dot(right), p.dot(up), p.dot(direction))
    }
  }
  const top = width < 625 ? 57 : height * 0.052,
    bottom = width < 625 ? 70 : Math.max(72, height * 0.055 + 42)
  const xmin = -0.895,
    xmax = 0.895,
    ymin = -1 + (bottom * 2) / height,
    ymax = 1 - (top * 2) / height
  let lo = 0.19,
    hi = 16,
    x = 0,
    y = 0
  for (let j = 0; j < 20; j++) {
    const d = (lo + hi) / 2
    let l = -Infinity,
      r = Infinity,
      b = -Infinity,
      t = Infinity
    for (let k = 0; k < samples.length; k += 3) {
      const dz = d - samples[k + 2]!
      l = Math.max(l, samples[k]! - dz * tanX * xmax)
      r = Math.min(r, samples[k]! - dz * tanX * xmin)
      b = Math.max(b, samples[k + 1]! - dz * tanY * ymax)
      t = Math.min(t, samples[k + 1]! - dz * tanY * ymin)
    }
    if (l <= r && b <= t) {
      hi = d
      x = (l + r) / 2
      y = (b + t) / 2
    } else lo = d
  }
  const along = direction.y * 0.775
  return {
    target: right
      .clone()
      .multiplyScalar(x)
      .addScaledVector(up, y)
      .addScaledVector(direction, along),
    distance: hi - along,
  }
}
export const hinge = new T.Vector3(0.02, 0.851, 0)
const hingeAxis = new T.Vector3(0, 0, 1)
