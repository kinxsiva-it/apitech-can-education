import type { Curve, Vector3 } from 'three'

// Only for fixed visual routes. Cache equal-distance samples for the lifetime
// of the source curve. Simulation values and mechanical dimensions stay exact.
const paths = new WeakMap<Curve<Vector3>, Vector3[]>()
export function samplePath(curve: Curve<Vector3>, t: number, out: Vector3, tangent?: Vector3) {
  let points = paths.get(curve)
  if (!points) {
    points = curve.getSpacedPoints(256)
    paths.set(curve, points)
  }
  const u = Math.max(0, Math.min(1, t)) * (points.length - 1)
  const i = Math.min(Math.floor(u), points.length - 2)
  const a = points[i]!, b = points[i + 1]!
  if (tangent) tangent.subVectors(b, a).normalize()
  return out.lerpVectors(a, b, u - i)
}
