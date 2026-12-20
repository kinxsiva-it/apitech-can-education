import { Euler, Matrix4 } from 'three'
import type { Point } from './model.ts'

// The service plate is authored face-on. Install it horizontally in the bay
// above the battery, before the inverter, inside the two frame rails.
export function protectionPoint([x, y, z]: Point): Point {
  return [y - 0.31, z + 0.432, x - 0.16]
}

export function protectionVector([x, y, z]: Point): Point {
  return [y, z, x]
}

const placement = new Matrix4().makeRotationFromEuler(new Euler(-Math.PI / 2, 0, -Math.PI / 2))
export function protectionRotation(rotation: Point): Point {
  const matrix = placement.clone().multiply(new Matrix4().makeRotationFromEuler(new Euler(...rotation)))
  const result = new Euler().setFromRotationMatrix(matrix)
  return [result.x, result.y, result.z]
}
