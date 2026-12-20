import type { ModelPart, FlowRoute, Point, ProceduralModel } from '../model'
import { PROCEDURAL_EV } from '../model.ts'
import { axles, fixtures, move, sides } from './fixtures.ts'
import { coachwork } from './coachwork.ts'
import { runningGear } from './runningGear.ts'
import { cockpit, bars } from './cockpit.ts'

// Rigid translations only. Retain the teaching assemblies in their native units.
// The real vehicle's internal layout is not documented in the reference photos.
const pack: Point = [0.395, 0, 0.059],
  ecu: Point = [-0.162, 0.061, 0],
  drive: Point = [0.418, 0.087, 0]
const motor: Point = [0.13, -0.06, 0],
  fuse: Point = [0.388, 0.038, 0],
  charger: Point = [-0.1, 0, 0]
const dc: Point = [-0.132, 0.073, 0],
  inlet: Point = [0.259, 0.073, 0]
const mounts: Record<string, Point> = {
  battery: pack,
  bms: pack,
  motor,
  protection: fuse,
  current: drive,
  inverter: drive,
  vcu: ecu,
}
const connected: Record<string, [Point, Point, Point[]]> = {
  'battery-fuse': [
    pack,
    fuse,
    [
      [0.545, 0.651, 0.125],
      [0.576, 0.674, 0.125],
      [0.58, 0.693, -0.107],
      [0.561, 0.719, -0.12],
    ],
  ],
  'fuse-contactor': [
    fuse,
    fuse,
    [
      [0.558, 0.74, -0.018],
      [0.558, 0.74, 0.02],
    ],
  ],
  'contactor-inverter': [
    fuse,
    drive,
    [
      [0.586, 0.725, 0.13],
      [0.596, 0.674, 0.184],
      [0.651, 0.628, 0.173],
      [0.678, 0.627, 0.16],
      [0.718, 0.627, 0.16],
      [0.755, 0.627, 0.16],
      [0.813, 0.641, 0.197],
    ],
  ],
  'dc-return': [
    drive,
    pack,
    [
      [0.74, 0.644, -0.192],
      [0.607, 0.534, -0.167],
      [0.576, 0.36, -0.155],
      [0.519, 0.308, -0.15],
      [0.069, 0.309, -0.151],
      [0.032, 0.34, -0.111],
    ],
  ],
  'can-bms-vcu': [
    pack,
    ecu,
    [
      [0.31, 0.417, -0.234],
      [0.17, 0.298, -0.217],
      [0.061, 0.243, -0.192],
      [-0.247, 0.242, -0.192],
      [-0.351, 0.27, -0.19],
      [-0.507, 0.59, -0.185],
      [-0.542, 0.733, -0.174],
    ],
  ],
  'can-vcu-inverter': [
    ecu,
    drive,
    [
      [-0.582, 0.749, -0.12],
      [-0.517, 0.521, -0.174],
      [-0.329, 0.227, -0.167],
      [-0.265, 0.193, -0.161],
      [0.26, 0.19, -0.161],
      [0.489, 0.274, -0.168],
      [0.607, 0.487, -0.176],
      [0.771, 0.601, -0.187],
    ],
  ],
  'throttle-vcu': [
    bars,
    ecu,
    [
      [-0.315, 1.32, 0.167],
      [-0.451, 1.235, 0.068],
      [-0.518, 0.978, -0.024],
      [-0.544, 0.838, -0.092],
    ],
  ],
  'hall-inverter': [
    motor,
    drive,
    [
      [0.85, 0.25, -0.197],
      [0.744, 0.291, -0.187],
      [0.667, 0.46, -0.179],
      [0.685, 0.535, -0.187],
      [0.812, 0.623, -0.179],
    ],
  ],
  'charge-input': [
    inlet,
    charger,
    [
      [0.869, 0.816, -0.184],
      [0.643, 0.808, -0.182],
      [0.328, 0.791, -0.171],
      [0.198, 0.758, -0.132],
    ],
  ],
  'charger-battery': [
    charger,
    pack,
    [
      [0.19, 0.723, 0.132],
      [0.323, 0.69, 0.174],
      [0.523, 0.66, 0.172],
      [0.545, 0.651, 0.125],
    ],
  ],
  'charge-return': [
    pack,
    charger,
    [
      [0.029, 0.418, -0.043],
      [0.033, 0.556, -0.108],
      [0.054, 0.681, -0.136],
      [0.227, 0.698, -0.133],
    ],
  ],
  'bms-contactor': [
    pack,
    fuse,
    [
      [0.337, 0.417, -0.236],
      [0.536, 0.441, -0.197],
      [0.572, 0.646, -0.184],
      [0.537, 0.78, -0.117],
      [0.489, 0.791, 0.038],
    ],
  ],
  'dcdc-low-voltage': [
    dc,
    bars,
    [
      [0.351, 0.68, 0.17],
      [0.111, 0.67, 0.231],
      [0.062, 0.347, 0.222],
      [0.018, 0.261, 0.203],
      [-0.318, 0.244, 0.196],
      [-0.441, 0.474, 0.18],
      [-0.503, 0.682, 0.18],
      [-0.496, 1.12, 0.102],
      [-0.43, 1.302, 0.094],
    ],
  ],
  'current-bms': [
    drive,
    pack,
    [
      [0.698, 0.57, 0.194],
      [0.518, 0.325, 0.226],
      [0.331, 0.308, 0.229],
      [0.283, 0.303, -0.189],
      [0.291, 0.431, -0.238],
    ],
  ],
}
function harness(route: FlowRoute): FlowRoute {
  const phase = route.id.startsWith('phase-') ? Number(route.id.at(-1)) : -1
  const z = 0.178 + phase * 0.012
  const [start, end, waypoints] =
    phase < 0
      ? connected[route.id]!
      : ([
          drive,
          motor,
          [
            [0.668 + phase * 0.065, 0.622, z],
            [0.7 + phase * 0.006, 0.495, z],
            [0.706 + phase * 0.006, 0.341, z],
            [0.764, 0.258, z],
            [0.839, 0.25, z],
          ] as Point[],
        ] as const)
  return {
    ...route,
    points: [move(route.points[0]!, start), ...waypoints, move(route.points.at(-1)!, end)],
  }
}
function install(): ProceduralModel {
  const parts: ModelPart[] = [],
    routes = PROCEDURAL_EV.routes.map(harness)
  for (const p of PROCEDURAL_EV.parts) {
    const g = p.systemGroup,
      id = p.name
    if (g === 'wheels' || g === 'chassis') continue
    if (g === 'wiring') {
      if (p.shape.kind !== 'tube') continue
      const route = routes.find((r) => id === 'harness-' + r.id || id.startsWith(r.id + '-boot-'))
      if (!route) continue
      let points = route.points
      if (id.includes('-boot-')) {
        const last = id.at(-2) === '1',
          outer = id.endsWith('1')
        const a = points[last ? points.length - 1 : 0]!,
          b = points[last ? points.length - 2 : 1]!
        points = (outer ? [0.12, 0.19] : [0.02, 0.12]).map(
          (t) => a.map((v, j) => v + (b[j]! - v) * t) as Point,
        )
      }
      parts.push({ ...p, shape: { ...p.shape, points } })
      continue
    }
    let delta = mounts[g]
    if (g === 'charging')
      delta = id.startsWith('dcdc-') ? dc : id.startsWith('charger-') ? charger : inlet
    if (g === 'controls') {
      if (/^(display-|mirror|headlight|lens-|tail-light)/.test(id)) continue
      delta = bars
    }
    if (!delta) continue
    const exterior =
      g === 'controls' ||
      (g === 'motor' &&
        /^(hub-cover|hub-rotor-shell|cover-bolt|hub-bearing|rear-axle|hub-fixed-axle)/.test(id))
    parts.push({
      ...p,
      position: move(p.position, delta),
      exterior,
      material: g === 'controls' && ['alloy', 'steel'].includes(p.material) ? 'black' : p.material,
    })
  }
  runningGear(parts)
  coachwork(parts)
  cockpit(parts)
  const { tube } = fixtures(parts, 'wiring')
  tube(
    'front-brake-line',
    'สายเบรกหน้า',
    [
      [-0.349, 1.37, -0.23],
      [-0.377, 1.32, -0.182],
      [-0.481, 1.225, -0.157],
      [-0.72, 0.622, -0.157],
      [-0.764, 0.415, -0.165],
      [-0.74, 0.353, -0.108],
    ],
    0.004,
    'rubber',
  )
  tube(
    'rear-brake-line',
    'สายเบรกหลัง',
    [
      [-0.349, 1.37, 0.23],
      [-0.327, 1.318, 0.183],
      [-0.46, 1.218, 0.138],
      [-0.52, 0.707, 0.127],
      [-0.34, 0.25, 0.11],
      [-0.188, 0.203, 0.087],
      [0.315, 0.21, -0.09],
      [0.48, 0.234, -0.15],
      [0.744, 0.257, -0.144],
      [0.946, 0.326, -0.109],
    ],
    0.004,
    'rubber',
  )
  const frame = fixtures(parts, 'chassis', { exterior: false })
  for (const s of sides) {
    frame.tube(
      'inverter-mount-' + s,
      'ฐานคอนโทรลเลอร์',
      [
        [0.614, 0.551, 0.141 * s],
        [0.764, 0.561, 0.115 * s],
        [0.914, 0.559, 0.14 * s],
      ],
      0.012,
      'steel',
    )
    frame.tube(
      'charger-mount-' + s,
      'รางรองระบบชาร์จ',
      [
        [0.06, 0.682, 0.14 * s],
        [0.151, 0.671, 0.072 * s],
        [0.322, 0.687, 0.063 * s],
        [0.432, 0.646, 0.14 * s],
      ],
      0.013,
      'steel',
    )
    frame.tube(
      'dcdc-mount-' + s,
      'ฐานรอง DC-DC',
      [
        [0.318, 0.676, 0.076 * s],
        [0.336, 0.711, 0.041 * s],
        [0.399, 0.711, 0.041 * s],
        [0.431, 0.67, 0.094 * s],
      ],
      0.008,
      'alloy',
    )
    frame.tube(
      'protection-mount-' + s,
      'ฐานฟิวส์',
      [
        [0.446, 0.668, 0.113 * s],
        [0.576, 0.666, 0.113 * s],
        [0.596, 0.66, 0.14 * s],
      ],
      0.012,
      'alloy',
    )
    frame.tube(
      'bms-mount-' + s,
      'ขายึด BMS',
      [
        [0.308 + 0.098 * s, 0.438, -0.095],
        [0.308 + 0.098 * s, 0.438, -0.18],
      ],
      0.007,
      'alloy',
    )
    frame.tube(
      'vcu-mount-' + s,
      'ขายึด VCU',
      [
        [-0.519, 0.779, 0.14 * s],
        [-0.551, 0.756, 0.063 * s],
      ],
      0.012,
      'alloy',
    )
  }
  frame.tube(
    'current-sensor-mount',
    'ฐานรองเซนเซอร์กระแส',
    [
      [0.686, 0.554, 0.116],
      [0.717, 0.562, 0.151],
      [0.717, 0.594, 0.152],
    ],
    0.008,
    'alloy',
  )
  return { parts, routes, axles }
}
export const LION_EV = install()
