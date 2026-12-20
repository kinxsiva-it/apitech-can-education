import type { ModelPart, Point, MaterialKind, ShapeSpec, RotationGroup } from '../model'
import type { Station } from './surfaces'
import { GROUP_LABELS } from '../model.ts'

export const axles: Record<RotationGroup, Point> = {
  front: [-0.85, 0.25, 0],
  rear: [0.85, 0.25, 0],
}
export const axle: Point = [Math.PI / 2, 0, 0]
export const sides = [-1, 1] as const
export const move = (p: Point, [x, y, z]: Point): Point => [p[0] + x, p[1] + y, p[2] + z]
export type Detail = Partial<
  Pick<ModelPart, 'exterior' | 'opening' | 'cover' | 'rotation' | 'rotationGroup' | 'explode'>
>
export function fixtures(parts: ModelPart[], group: string, defaults: Detail = {}) {
  function add(
    name: string,
    label: string,
    position: Point,
    shape: ShapeSpec,
    material: MaterialKind,
    options: Detail = {},
  ) {
    const opening = options.opening ?? defaults.opening
    const explode: Point = opening
      ? opening === 'left'
        ? [0, 0, -0.33]
        : opening === 'right'
          ? [0, 0, 0.33]
          : opening === 'seat'
            ? [0, 0.32, 0]
            : opening === 'front'
              ? [-0.28, 0, 0]
              : [0, -0.23, 0]
      : [0, 0, 0]
    parts.push({
      name,
      label,
      systemGroup: group,
      position,
      shape,
      material,
      description: label + ' — ' + GROUP_LABELS[group],
      rotation: [0, 0, 0],
      exterior: true,
      explode,
      ...defaults,
      ...options,
    })
  }
  const box = (
    id: string,
    l: string,
    pos: Point,
    size: Point,
    m: MaterialKind,
    r = 0.004,
    o: Detail = {},
  ) => add(id, l, pos, { kind: 'box', size, radius: r }, m, o)
  const tube = (
    id: string,
    l: string,
    points: Point[],
    radius: number,
    m: MaterialKind,
    o: Detail = {},
  ) => add(id, l, [0, 0, 0], { kind: 'tube', points, radius }, m, o)
  const pin = (
    id: string,
    l: string,
    pos: Point,
    radius: number,
    height: number,
    m: MaterialKind,
    o: Detail = {},
  ) => add(id, l, pos, { kind: 'cylinder', radius, height }, m, o)
  const skin = (
    id: string,
    l: string,
    axis: 'x' | 'y',
    stations: Station[],
    m: MaterialKind,
    exponent: number,
    o: Detail = {},
    ridge = 0,
  ) => add(id, l, [0, 0, 0], { kind: 'skin', axis, stations, exponent, ridge }, m, o)
  return { add, box, tube, pin, skin }
}
