import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { pickVisible } from '../motorMachining.ts'

export const phaseColors = ['#efb86d', '#7cd7b5', '#aaa4f0']
type XYZ = [number, number, number]

// Same power stage in the gallery and on both teaching benches. Keep the six
// gate materials independent so square and sine duty cycles never cross-talk.
export function controllerUnit(kind: string) {
  const root = new T.Group()
  root.name = kind + ' / inverter'
  const geometries = new Map<string, T.BufferGeometry>()
  const materials: T.MeshStandardMaterial[] = []
  const batches = new Map<
    string,
    {
      name: string
      geometry: T.BufferGeometry
      material: T.MeshStandardMaterial
      matrices: T.Matrix4[]
    }
  >()
  function mat(color: string, metalness = 0.35, roughness = 0.42) {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness })
    materials.push(m)
    return m
  }
  const alloy = mat('#a0b3ba', 0.82, 0.32),
    black = mat('#222e38', 0.25),
    green = mat('#14715a', 0.18),
    nickel = mat('#c9d4d8', 0.9, 0.24),
    copper = mat('#e48a52', 0.8, 0.34),
    brass = mat('#e9bf71', 0.7),
    blue = mat('#497ba1'),
    ceramic = mat('#ebe4ca')
  function item(name: string, at: XYZ, size: XYZ, material: T.MeshStandardMaterial, sides = 0) {
    const key = sides ? 'c' + sides : size.join('/')
    if (!geometries.has(key))
      geometries.set(
        key,
        sides
          ? new T.CylinderGeometry(0.5, 0.5, 1, sides)
          : new RoundedBoxGeometry(...size, 1, Math.min(0.006, Math.min(...size) * 0.22)),
      )
    const batch = name + key + material.id
    if (!batches.has(batch))
      batches.set(batch, { name, geometry: geometries.get(key)!, material, matrices: [] })
    const m = new T.Matrix4().setPosition(...at)
    if (sides) m.scale(new T.Vector3(...size))
    batches.get(batch)!.matrices.push(m)
  }
  item('Controller heatsink', [0, 0.1, 0.62], [0.65, 0.08, 0.51], alloy)
  for (let i = 0; i < 10; i++)
    item('Cooling fin', [-0.29 + i * 0.065, 0.05, 0.62], [0.018, 0.085, 0.5], alloy)
  item('Thermal interface', [0, 0.145, 0.62], [0.58, 0.01, 0.43], ceramic)
  item('PCB', [0, 0.16, 0.62], [0.6, 0.025, 0.45], green)
  item('MCU / gate driver', [0.18, 0.205, 0.6], [0.15, 0.07, 0.12], black)
  for (const sign of [-1, 1]) {
    item('Aluminium side rail', [sign * 0.313, 0.18, 0.62], [0.024, 0.096, 0.51], alloy)
    item('Busbar', [0, 0.175, 0.62 + sign * 0.114], [0.46, 0.005, 0.016], copper)
    for (let i = 0; i < 11; i++)
      item(
        'Gate driver pin',
        [0.12 + 0.012 * i, 0.183, 0.6 + sign * 0.064],
        [0.006, 0.021, 0.02],
        nickel,
      )
    for (const z of [0.4, 0.84]) {
      item('Mounting collar', [sign * 0.311, 0.216, z], [0.035, 0.044, 0.035], black, 24)
      item('Cover screw', [sign * 0.311, 0.24, z], [0.023, 0.012, 0.023], nickel, 6)
    }
  }
  for (let n = 0; n < 2; n++) {
    const x = -0.218 + n * 0.092
    item('DC link capacitor', [x, 0.237, 0.601], [0.083, 0.133, 0.083], black, 32)
    item('Capacitor vent', [x, 0.305, 0.601], [0.076, 0.006, 0.076], nickel, 32)
    item('Capacitor insulation', [x, 0.292, 0.601], [0.084, 0.01, 0.084], blue, 32)
    const z = n ? 0.8 : 0.42
    item('DC terminal', [-0.26, 0.195, z], [0.057, 0.045, 0.051], copper)
    item('Terminal nut', [-0.26, 0.221, z], [0.032, 0.013, 0.032], nickel, 6)
  }
  item('Signal connector', [0.25, 0.183, 0.69], [0.116, 0.044, 0.054], black)
  for (let i = 0; i < 3; i++)
    item('Hall input ' + (i + 1), [0.225 + i * 0.025, 0.209, 0.68], [0.018, 0.025, 0.025], blue)
  const switches = phaseColors.map((color, i) => {
    const high = mat(color),
      low = mat(color),
      x = (i - 1) * 0.17
    for (const top of [true, false]) {
      const z = top ? 0.45 : 0.76
      item(
        'MOSFET ' + ['U', 'V', 'W'][i] + (top ? ' high-side' : ' low-side'),
        [x, 0.205, z],
        [0.1, 0.06, 0.085],
        top ? high : low,
      )
      for (let j = -1; j <= 1; j++)
        item(
          'MOSFET leg',
          [x + j * 0.024, 0.181, z + (top ? 0.05 : -0.05)],
          [0.009, 0.017, 0.034],
          nickel,
        )
      item('Gate resistor', [x, 0.178, z + (top ? 0.074 : -0.074)], [0.04, 0.011, 0.014], ceramic)
    }
    item('Phase terminal', [x, 0.19, 0.39], [0.066, 0.043, 0.046], brass)
    item('Cable gland', [x, 0.212, 0.394], [0.039, 0.019, 0.039], black, 18)
    return { high, low }
  })
  for (const { geometry, material, name, matrices } of batches.values()) {
    const batch = new T.InstancedMesh(geometry, material, matrices.length)
    matrices.forEach((m, i) => batch.setMatrixAt(i, m))
    batch.name = kind + ' / ' + name
    batch.raycast = pickVisible
    batch.castShadow = batch.receiveShadow = true
    root.add(batch)
  }
  return {
    root,
    switches,
    dispose() {
      root.children.forEach((m) => {
        if (m instanceof T.InstancedMesh) m.dispose()
      })
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}
