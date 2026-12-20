import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { BatteryPart, BatteryType, CellForm } from './batteryTypes'
export type BatteryView = 'assembled' | 'cutaway' | 'exploded'

/** Authored section diagrams, not manufacturer CAD. All resources belong to this model. */
export function buildBattery(
  type: BatteryType,
  form: CellForm,
  view: BatteryView,
) {
  const root = new T.Group(),
    geometries = new Set<T.BufferGeometry>(),
    materials = new Map<string, T.MeshStandardMaterial>()
  const add = (
    geometry: T.BufferGeometry,
    color: string,
    part: BatteryPart,
    position: [number, number, number] = [0, 0, 0],
  ) => {
    geometries.add(geometry)
    let material = materials.get(color)
    if (!material) {
      material = new T.MeshStandardMaterial({
        color,
        metalness: part === 'terminal' ? .84 : part === 'shell' ? .58 : .15,
        roughness: part === 'terminal' ? .24 : part === 'shell' ? .36 : .68,
        side: T.DoubleSide,
      })
      materials.set(color, material)
    }
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(...position)
    mesh.userData.part = part
    root.add(mesh)
    return mesh
  }
  const box = (
    size: [number, number, number],
    color: string,
    part: BatteryPart,
    pos?: [number, number, number],
  ) => add(
    part === 'terminal' || part === 'shell'
      ? new RoundedBoxGeometry(...size, 2, Math.min(.045, Math.min(...size)*.4))
      : new T.BoxGeometry(...size),
    color, part, pos,
  )
  const exploded = view === 'exploded',
    open = view !== 'assembled'
  const positive = type.color,
    negative =
      type.id === 'lead'
        ? '#68737b'
        : type.id === 'nimh'
          ? '#b4ad75'
          : '#424e63'
  if (form === 'cylindrical') {
    add(
      new T.CylinderGeometry(
        0.6,
        0.6,
        1.8,
        48,
        1,
        true,
        open ? Math.PI / 2 : 0,
        open ? Math.PI : Math.PI * 2,
      ),
      '#738b99',
      'shell',
      [exploded ? -1.25 : 0, 0, 0],
    )
    // Spiral bands represent the wound electrode sheets; separator bands sit between them.
    const spiral = (phase: number) => {
      const shapes: T.Shape[] = []
      const cut = view === 'cutaway'
      for (let turn = 0; turn < (cut ? 4 : 1); turn++) {
        const shape = new T.Shape(),
          points: [number, number][] = []
        for (let i = 0; i <= (cut ? 60 : 240); i++) {
          const angle = cut
            ? turn * 2 * Math.PI + Math.PI + (i / 60) * Math.PI
            : (i / 240) * Math.PI * 8
          const radius = 0.065 + angle * 0.018 + phase * 0.012
          points.push([Math.cos(angle) * radius, Math.sin(angle) * radius])
        }
        points.forEach(([x, y], i) =>
          i ? shape.lineTo(x, y) : shape.moveTo(x, y),
        )
        for (let i = points.length - 1; i >= 0; i--) {
          const [x, y] = points[i]!,
            r = Math.hypot(x, y)
          shape.lineTo((x * (r + 0.007)) / r, (y * (r + 0.007)) / r)
        }
        shape.closePath()
        shapes.push(shape)
      }
      const geometry = new T.ExtrudeGeometry(shapes, {
        depth: 1.5,
        bevelEnabled: false,
        steps: 1,
      })
      geometry.translate(0, 0, -0.75)
      geometry.rotateX(Math.PI / 2)
      return geometry
    }
    add(spiral(0), positive, 'positive', [exploded ? -0.4 : 0, 0, 0])
    add(spiral(1), '#ebe4ca', 'separator', [0, exploded ? 1.85 : 0, 0])
    add(spiral(2), negative, 'negative', [exploded ? 0.85 : 0, 0, 0])
    add(spiral(3), '#ebe4ca', 'separator', [0, exploded ? -1.85 : 0, 0])
    add(new T.CylinderGeometry(0.6, 0.6, 0.06, 40), '#9cabb1', 'shell', [
      0,
      exploded ? -2.7 : -0.93,
      0,
    ])
    if (view !== 'cutaway')
      add(new T.CylinderGeometry(0.6, 0.6, 0.08, 40), '#9cabb1', 'shell', [
        0,
        exploded ? 2.7 : 0.94,
        0,
      ])
    add(new T.CylinderGeometry(0.19, 0.19, 0.1, 24), '#e9b771', 'terminal', [
      0,
      exploded ? 2.8 : 1.03,
      0,
    ])
  } else {
    const pouch = form === 'pouch',
      depth = pouch ? 0.56 : 0.9,
      width = 1.5,
      height = 1.9
    box([width + 0.12, height + 0.12, 0.05], '#7894a2', 'shell', [
      exploded ? -1.7 : 0,
      0,
      -depth / 2 - 0.06,
    ])
    if (!open)
      box([width + 0.12, height + 0.12, 0.05], '#7894a2', 'shell', [
        0,
        0,
        depth / 2 + 0.06,
      ])
    if (!pouch) {
      box([0.05, height, depth + 0.1], '#7894a2', 'shell', [
        -width / 2 - 0.04,
        0,
        0,
      ])
      if (view !== 'cutaway')
        box([0.05, height, depth + 0.1], '#7894a2', 'shell', [
          width / 2 + 0.04,
          0,
          0,
        ])
    }
    const layers = type.id === 'lead' ? 7 : 16
    for (let i = 0; i < layers; i++) {
      const pos = (i / (layers - 1)) * depth - depth / 2,
        plus = i % 2 === 0
      // An oblique section exposes all electrode and separator edges at once.
      const cut = view === 'cutaway' ? (i / (layers - 1)) * 0.95 : 0
      box(
        [width - 0.12 - cut, height - 0.2, (depth / layers) * 0.55],
        plus ? positive : negative,
        plus ? 'positive' : 'negative',
        [
          exploded ? (plus ? -0.5 : 0.5) : -cut / 2,
          0,
          pos * (exploded ? 3 : 1),
        ],
      )
      if (i < layers - 1)
        box(
          [width - 0.08 - cut, height - 0.16, 0.009],
          '#ebe4ca',
          'separator',
          [-cut / 2, exploded ? -2.15 : 0, pos + (depth / (layers - 1)) * 0.5],
        )
    }
    box([width + 0.12, 0.08, depth + 0.16], '#7894a2', 'shell', [0, -1.02, 0])
    if (view !== 'cutaway')
      box([width + 0.12, 0.08, depth + 0.16], '#7894a2', 'shell', [
        0,
        exploded ? 2 : 1.02,
        0,
      ])
    box([0.26, pouch ? 0.4 : 0.2, 0.12], '#e4b572', 'terminal', [
      -0.48,
      exploded ? 2.18 : 1.17,
      0,
    ])
    box([0.26, pouch ? 0.4 : 0.2, 0.12], '#b8c9d2', 'terminal', [
      0.48,
      exploded ? 2.18 : 1.17,
      0,
    ])
  }
  // Product-style sleeves, insulating collars, rolled seams and electrode tabs.
  if (form === 'cylindrical') {
    add(
      new T.CylinderGeometry(
        0.607,
        0.607,
        1.65,
        48,
        1,
        true,
        open ? Math.PI / 2 : 0,
        open ? Math.PI : 2 * Math.PI,
      ),
      type.color,
      'shell',
      [exploded ? -1.25 : 0, -0.01, 0],
    )
    for (const y of [-0.86, 0.86]) {
      const seam = add(
        new T.TorusGeometry(0.59, 0.024, 8, 48, open ? Math.PI : Math.PI * 2),
        '#b8c6cc',
        'shell',
        [exploded ? -1.25 : 0, y, 0],
      )
      seam.rotation.x = -Math.PI / 2
    }
    box([0.055, 0.27, 0.025], '#c99962', 'terminal', [
      0,
      exploded ? 2.62 : 0.87,
      0,
    ])
    if (view !== 'cutaway') {
      const collar = add(
        new T.TorusGeometry(0.25, 0.045, 10, 40),
        '#dae4d0',
        'terminal',
        [0, exploded ? 2.76 : 1, 0],
      )
      collar.rotation.x = Math.PI / 2
      const vent = add(
        new T.TorusGeometry(0.43, 0.008, 6, 40),
        '#52626b',
        'shell',
        [0, exploded ? 2.745 : 0.986, 0],
      )
      vent.rotation.x = Math.PI / 2
    }
    box([0.055, 0.2, 0.025], '#adbcc1', 'terminal', [
      0,
      exploded ? -2.6 : -0.84,
      0,
    ])
  } else {
    const depth = form === 'pouch' ? 0.56 : 0.9
    box([1.55, 1.95, 0.025], type.color, 'shell', [
      exploded ? -1.7 : 0,
      0,
      -depth / 2 - 0.095,
    ])
    if (view === 'assembled') {
      box([1.5, 1.88, 0.022], type.color, 'shell', [0, 0, depth / 2 + 0.1])
      box([0.85, 0.05, 0.026], '#c9dce1', 'shell', [0, 0.35, depth / 2 + 0.12])
      box([0.55, 0.025, 0.026], '#9cb6c1', 'shell', [0, 0.24, depth / 2 + 0.12])
    }
    for (const side of [-1, 1]) {
      box([0.18, 0.25, 0.045], side < 0 ? '#d69c64' : '#a4b9c2', 'terminal', [
        side * 0.48,
        exploded ? 2 : 0.98,
        0,
      ])
      if (view !== 'cutaway')
        box([0.3, 0.055, 0.2], side < 0 ? '#a24e47' : '#32424d', 'terminal', [
          side * 0.48,
          exploded ? 2.08 : 1.07,
          0,
        ])
      if (form === 'prismatic' && view !== 'cutaway') {
        const y = exploded ? 2.18 : 1.17
        add(new T.CylinderGeometry(.092,.092,.036,32), '#a3aeb2','terminal',[side*.48,y+.11,0])
        add(new T.CylinderGeometry(.067,.067,.062,6), '#65747d','terminal',[side*.48,y+.152,0])
        add(new T.CylinderGeometry(.035,.035,.012,24), '#303c42','terminal',[side*.48,y+.186,0])
      }
      if (form === 'pouch')
        box([0.055, 2.02, depth + 0.15], '#a5b4bf', 'shell', [
          side * 0.81,
          0,
          0,
        ])
    }
    if (view !== 'cutaway' && form === 'prismatic')
      box([0.25, 0.02, 0.12], '#415761', 'shell', [
        0,
        exploded ? 2.06 : 1.075,
        0,
      ])
  }
  return {
    root,
    dispose() {
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}
