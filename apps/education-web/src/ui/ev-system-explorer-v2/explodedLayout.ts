import * as THREE from 'three'

// A display layout, not a physical measurement view. Each subsystem retains
// its internal arrangement and gets its own non-overlapping presentation tray.
export const SUBSYSTEM_ORDER = [
  'chassis',
  'wheels',
  'controls',
  'motor',
  'battery',
  'protection',
  'current',
  'inverter',
  'bms',
  'vcu',
  'charging',
  'wiring',
] as const

export const TRAY_SURFACE = 0.052
export const TRAY_WIDTH = 1.16
export const TRAY_DEPTH = 0.965
export const ROW_RISE = 0.7

export function fitTray(box: THREE.Box3, center: THREE.Vector3) {
  const size = box.getSize(new THREE.Vector3())
  const scale = Math.min(
    0.976 / Math.max(size.x, 0.001),
    0.687 / Math.max(size.z, 0.001),
    0.513 / Math.max(size.y, 0.001),
  )
  const pivot = box.getCenter(new THREE.Vector3()).setY(box.min.y)
  const offset = center
    .clone()
    .add(new THREE.Vector3(0, TRAY_SURFACE, -0.004))
    .addScaledVector(pivot, -scale)
  const bounds = box
    .clone()
    .applyMatrix4(new THREE.Matrix4().makeScale(scale, scale, scale).setPosition(offset))
  return { scale, offset, bounds }
}

// A tilted tyre or round casting does not touch the floor at the corners
// of its bounding box. Measure vertex height once, outside the render loop.
export function floorY(g: THREE.BufferGeometry, transform: THREE.Matrix4) {
  const p = g.getAttribute('position'),
    e = transform.elements
  let y = Infinity
  for (let i = 0; i < p.count; i++)
    y = Math.min(y, e[1] * p.getX(i) + e[5] * p.getY(i) + e[9] * p.getZ(i) + e[13])
  return y
}

// Only transform the presentation. The bike and its axle pivots stay in metres.
export function displayRotation(group: string) {
  const angles: Record<string, [number, number, number]> = {
    chassis: [-0.56, -0.08, 0],
    wheels: [-0.78, 0.09, 0],
    controls: [0.24, Math.PI / 2, 0],
    protection: [0.19, 1.45, 0],
    current: [0.06, -0.32, 0],
    vcu: [0.24, -0.18, 0],
    charging: [0.1, -0.12, 0],
    wiring: [-0.58, -0.09, 0],
  }
  return new THREE.Quaternion().setFromEuler(
    new THREE.Euler(...(angles[group] ?? ([0, 0, 0] as const))),
  )
}

export interface OverviewTray {
  id: string
  number: number
  scale: number
  center: THREE.Vector3
  offset: THREE.Vector3
  bounds: THREE.Box3
}

export function arrangeSubsystems(bounds: Map<string, THREE.Box3>): OverviewTray[] {
  const order: string[] = [
    ...SUBSYSTEM_ORDER.filter((id) => bounds.has(id)),
    ...[...bounds.keys()].filter((id) => !(SUBSYSTEM_ORDER as readonly string[]).includes(id)),
  ]
  const columns = Math.min(4, order.length),
    rows = Math.ceil(order.length / Math.max(1, columns))
  return order.map((id, index) => {
    const center = new THREE.Vector3(
      ((index % columns) - (columns - 1) / 2) * 1.23,
      0,
      ((rows - 1) / 2 - Math.floor(index / columns)) * 1.08,
    )
    return { id, number: index + 1, center, ...fitTray(bounds.get(id)!, center) }
  })
}
