import * as T from 'three'
import type { FieldLab, fieldValues } from '../../../simulator/motor/magneticLesson'
import { samplePath } from '../../shared/graphics/motionPath'

const tau = 2 * Math.PI
const north = '#e14547',
  south = '#337dde',
  mint = '#68ffe0'
const phaseColors = ['#ffbf58', '#5de2ac', '#bfa3ff']
type Values = ReturnType<typeof fieldValues>

// A section through the air gap. All circular parts share the local Z shaft.
export function makeFieldModel(page: FieldLab['page'], hub: boolean, pairs: number, ratio: number) {
  const root = new T.Group()
  const resources = new Set<{ dispose(): void }>()
  function own<A extends { dispose(): void }>(a: A) {
    resources.add(a)
    return a
  }
  const metal = (color: string, metalness = 0.55) =>
    own(new T.MeshStandardMaterial({ color, metalness, roughness: 0.34 }))
  const flat = (color: string) => own(new T.MeshBasicMaterial({ color, toneMapped: false }))
  const iron = metal('#566877'),
    dark = metal('#21333e'),
    alloy = metal('#afc2cf', 0.72)
  const copper = metal('#ee8949', 0.38),
    rubber = metal('#17222a', 0.1)
  const red = metal(north, 0.13),
    blue = metal(south, 0.13),
    light = flat(mint)
  const phaseMats = phaseColors.map(flat)
  const box = own(new T.BoxGeometry()),
    sphere = own(new T.SphereGeometry(1, 10, 8))
  const cone = own(new T.ConeGeometry(1, 1, 12))
  const moving: ((v: Values, time: number) => void)[] = []
  const group = (parent: T.Object3D, angle = 0) => {
    const g = new T.Group()
    parent.add(g)
    g.rotation.z = angle
    return g
  }
  function mesh(parent: T.Object3D, geo: T.BufferGeometry, mat: T.Material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  const shapes = new Map<string, T.BufferGeometry>()
  function band(
    parent: T.Object3D,
    inner: number,
    outer: number,
    depth: number,
    mat: T.Material,
    z = 0,
    arc = tau,
  ) {
    const key = [inner, outer, depth, arc].join('/')
    let geometry = shapes.get(key)
    if (!geometry) {
      const shape = new T.Shape()
      shape.absarc(0, 0, outer, -arc / 2, arc / 2, false)
      shape.absarc(0, 0, inner, arc / 2, -arc / 2, true)
      shape.closePath()
      geometry = own(
        new T.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: true,
          bevelThickness: 0.006,
          bevelSize: 0.005,
          bevelSegments: 1,
          curveSegments: Math.ceil(arc * 7),
        }).translate(0, 0, -depth / 2),
      )
      shapes.set(key, geometry)
    }
    return mesh(parent, geometry, mat, 0, 0, z)
  }
  const badges = new Map<string, T.SpriteMaterial>()
  function label(text: string, color: string) {
    const key = color + text
    let mat = badges.get(key)
    if (!mat) {
      const c = document.createElement('canvas')
      c.width = c.height = 128
      const ctx = c.getContext('2d')!
      ctx.beginPath()
      ctx.arc(64, 64, 59, 0, tau)
      ctx.fillStyle = '#08161f'
      ctx.fill()
      ctx.lineWidth = 6
      ctx.strokeStyle = color
      ctx.stroke()
      ctx.font = 'bold 88px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = color
      ctx.fillText(text, 64, 69)
      const map = own(new T.CanvasTexture(c))
      map.colorSpace = T.SRGBColorSpace
      mat = own(new T.SpriteMaterial({ map, depthWrite: false, toneMapped: false }))
      badges.set(key, mat)
    }
    return mat
  }
  function badge(parent: T.Object3D, mat: T.SpriteMaterial, x: number, z: number, size: number) {
    const sprite = new T.Sprite(mat)
    sprite.position.set(x, 0, z)
    sprite.scale.setScalar(size)
    parent.add(sprite)
    return sprite
  }
  const N = label('N', '#ff7976'),
    S = label('S', '#79b6ff'),
    off = label('·', '#91a5ae')
  function tube(
    parent: T.Object3D,
    path: T.Curve<T.Vector3>,
    radius: number,
    mat: T.Material,
    segments = 40,
  ) {
    return mesh(parent, own(new T.TubeGeometry(path, segments, radius, 8, false)), mat)
  }
  function helix(length: number, radius: number, depth: number, turns: number) {
    const points = Array.from({ length: turns * 20 + 1 }, (_, i) => {
      const t = i / (turns * 20)
      return new T.Vector3(
        length * (t - 0.5),
        radius * Math.cos(t * turns * tau),
        depth * Math.sin(t * turns * tau),
      )
    })
    return new T.CatmullRomCurve3(points)
  }
  function trail(
    parent: T.Object3D,
    path: T.Curve<T.Vector3>,
    mat: T.Material,
    size: number,
    amps: (v: Values) => number,
    count = 1,
  ) {
    const dots = Array.from({ length: count }, () => mesh(parent, sphere, mat))
    moving.push((v, time) => {
      const current = amps(v)
      dots.forEach((dot, i) => {
        dot.visible = Math.abs(current) > 0.001
        if (!dot.visible) return
        const t = (time * 0.34 + i / count) % 1
        samplePath(path, current > 0 ? t : 1 - t, dot.position)
        dot.scale.setScalar(size)
      })
    })
  }

  function electromagnet() {
    const core = mesh(root, own(new T.CylinderGeometry(0.48, 0.48, 3.45, 48)), iron)
    core.rotation.z = Math.PI / 2
    const coil = helix(2.6, 0.61, 0.61, 12)
    tube(root, coil, 0.084, copper, 320)
    trail(root, coil, flat('#ffed9d'), 0.12, (v) => v.coilA, 17)
    const loops = group(root)
    for (const side of [-1, 1]) {
      const end = mesh(root, own(new T.CylinderGeometry(0.54, 0.54, 0.22, 48)), dark, side * 1.67)
      end.rotation.z = Math.PI / 2
      const tag = badge(root, off, side * 1.63, 0.65, 0.39)
      const lead = new T.CatmullRomCurve3([
        new T.Vector3(1.3 * side, 0.61, 0),
        new T.Vector3(1.49 * side, 0.75, 0),
        new T.Vector3(1.53 * side, 0.97, 0),
      ])
      tube(root, lead, 0.069, copper)
      const sign = badge(root, off, side * 1.53, 0.14, 0.25)
      sign.position.y = 0.99
      moving.push((v) => {
        const a = side * v.coilA
        end.material = a > 0 ? red : a < 0 ? blue : dark
        tag.material = a > 0 ? N : a < 0 ? S : off
        sign.material = a === 0 ? off : label(a < 0 ? '+' : '−', '#ffda93')
      })
    }
    const flux = flat(mint)
    flux.transparent = true
    for (let i = 0; i < 8; i++) {
      const ring = group(loops)
      ring.rotation.x = ((i + 0.5) * tau) / 8
      const curve = new T.CatmullRomCurve3(
        [
          [1.76, 0],
          [2.08, 0.22],
          [1.84, 0.78],
          [0, 1.26],
          [-1.84, 0.78],
          [-2.08, 0.22],
          [-1.76, 0],
        ].map(([x, y]) => new T.Vector3(x, y, 0)),
      )
      tube(ring, curve, 0.011, flux)
      const tip = mesh(ring, cone, flux, 0, 1.26)
      tip.scale.set(0.055, 0.18, 0.055)
      moving.push((v) => {
        tip.rotation.z = (Math.sign(v.coilA) * Math.PI) / 2
      })
    }
    moving.push((v) => {
      loops.visible = v.coilA !== 0
      flux.opacity = 0.25 + 0.75 * Math.sqrt(Math.abs(v.coilA) / 100)
      copper.emissive.set('#e35e0e').multiplyScalar(Math.abs(v.coilA) / 100)
    })
  }

  function machine(parent: T.Group) {
    const rotor = group(parent),
      isolated = page === 'permanent'
    const r = hub ? 1.29 : 0.79,
      gap = hub ? 1.215 : 1.105
    band(rotor, hub ? 1.55 : 0.21, hub ? 1.7 : 0.79, 0.52, iron)
    band(rotor, hub ? 1.65 : 0.67, hub ? 1.698 : 0.735, 0.024, alloy, 0.27)
    if (!hub) band(rotor, 0.045, 0.21, 0.94, alloy)
    for (let i = 0; i < pairs * 2; i++) {
      const a = (i * Math.PI) / pairs,
        piece = group(rotor, a)
      band(piece, r, r + 0.255, 0.48, i % 2 ? red : blue, 0, Math.PI / pairs - 0.028)
      badge(piece, i % 2 ? N : S, r + 0.128, 0.28, 0.21)
      mesh(piece, sphere, dark, hub ? 1.6 : 0.56, 0, 0.26).scale.setScalar(0.032)
      if (isolated && i % 2) {
        for (const sign of [-1, 1]) {
          const points = Array.from({ length: 25 }, (_, j) => {
            const t = j / 24,
              theta = (t * sign * Math.PI) / pairs
            const radius = (hub ? r : r + 0.255) + (hub ? -0.56 : 0.56) * Math.sin(Math.PI * t)
            return new T.Vector3(radius * Math.cos(theta), radius * Math.sin(theta), 0.08)
          })
          const arc = new T.CatmullRomCurve3(points)
          tube(piece, arc, 0.009, light)
          const tip = mesh(piece, cone, light)
          tip.position.copy(arc.getPoint(0.5))
          tip.scale.set(0.037, 0.11, 0.037)
          tip.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), arc.getTangent(0.5))
        }
      }
    }
    moving.push((v) => {
      rotor.rotation.z = isolated ? 0 : v.rotor
    })
    if (isolated) return
    // Gold arc denotes torque direction in the plane of the rotor.
    if (page === 'field') {
      const arrow = group(parent)
      const gold = flat('#ffbe62')
      const radius = 1.89
      const arc = 0.82
      const path = new T.CatmullRomCurve3(
        Array.from({ length: 32 }, (_, i) => {
          const t = (arc * i) / 31
          return new T.Vector3(radius * Math.cos(t), radius * Math.sin(t), 0.28)
        }),
      )
      tube(arrow, path, 0.018, gold)
      const head = mesh(arrow, cone, gold)
      head.position.copy(path.getPoint(1))
      head.rotation.z = arc
      head.scale.set(0.072, 0.17, 0.072)
      moving.push((v) => {
        arrow.visible = v.enabled
        arrow.scale.y = Math.sign(v.torque)
        arrow.rotation.z = v.rotor
      })
    }
    const stator = group(parent)
    band(stator, hub ? 0.35 : 1.61, hub ? 0.58 : 1.76, 0.56, iron)
    if (hub) band(stator, 0.07, 0.35, 0.72, alloy)
    for (let i = 0; i < 3; i++)
      band(
        stator,
        hub ? 0.39 + i * 0.05 : 1.63 + i * 0.04,
        hub ? 0.412 + i * 0.05 : 1.65 + i * 0.04,
        0.012,
        dark,
        0.289,
      )
    const tooth = hub ? 0.81 : 1.42
    const pitch = tau / (3 * pairs)
    const width = Math.min(0.155, tooth * pitch * 0.38)
    const coilPath = helix(hub ? 0.365 : 0.28, width, 0.35, 5)
    const winding = own(new T.TubeGeometry(coilPath, 94, 0.024, 7, false))
    const faces = phaseColors.map(() => metal('#657887', 0.28))
    for (let i = 0; i < 3 * pairs; i++) {
      const phase = i % 3
      const slot = group(stator, pitch * i)
      mesh(slot, box, iron, tooth).scale.set(hub ? 0.58 : 0.48, width, 0.52)
      const turn = group(slot)
      turn.position.x = tooth
      mesh(turn, winding, copper)
      trail(turn, coilPath, phaseMats[phase]!, 0.045, (v) => (hub ? 1 : -1) * v.currents[phase]!, 2)
      band(slot, hub ? 1.02 : 1.17, hub ? 1.14 : 1.28, 0.58, faces[phase]!, 0, pitch * 0.88)
      const size = Math.min(0.176, tooth * pitch * 0.79)
      badge(slot, label('UVW'[phase]!, phaseColors[phase]!), tooth, 0.42, size)
      const polarity = badge(slot, off, hub ? 1.075 : 1.235, 0.32, 0.152)
      moving.push((v) => {
        const a = v.currents[phase]!
        polarity.material = a > 0.001 ? N : a < -0.001 ? S : off
      })
    }
    const field = group(parent)
    for (let i = 0; i < pairs; i++) {
      const peak = group(field, (i * tau) / pairs)
      const tip = mesh(peak, cone, light, gap, 0, 0.325)
      tip.rotation.z = hub ? -Math.PI / 2 : Math.PI / 2
      tip.scale.set(0.074, 0.129, 0.074)
    }
    moving.push((v) => {
      field.visible = v.magnitude > 0.001
      field.rotation.z = v.axis / pairs
      faces.forEach((face, i) => {
        const a = v.currents[i]!
        face.color.set(Math.abs(a) < 0.001 ? '#40515f' : a > 0 ? north : south)
        face.emissive.copy(face.color).multiplyScalar(Math.min(1, Math.abs(a) / 45))
      })
    })
  }

  function wheel() {
    const rim = group(root),
      motor = group(root)
    const x = hub ? 0 : 1.45
    motor.position.x = -x
    rim.position.x = x
    machine(motor)
    if (!hub) {
      motor.scale.setScalar(0.62)
      rim.scale.setScalar(0.72)
      band(rim, 0.12, 0.45, 0.45, iron)
      for (let i = 0; i < 8; i++) {
        const spoke = group(rim, (tau * i) / 8)
        mesh(spoke, box, alloy, 1).scale.set(1.42, 0.094, 0.16)
      }
    }
    band(rim, 1.7, 1.79, 0.45, alloy)
    band(rim, 1.79, 2.04, 0.54, rubber)
    band(rim, 1.82, 1.84, 0.02, iron, 0.28)
    const marks = own(new T.InstancedMesh(box, dark, 60))
    rim.add(marks)
    const transform = new T.Object3D()
    for (let i = 0; i < 60; i++) {
      const a = (i * tau) / 60
      transform.position.set(2.044 * Math.cos(a), 2.044 * Math.sin(a), 0)
      transform.rotation.set(0, 0.23, a)
      transform.scale.set(0.023, 0.084, 0.52)
      transform.updateMatrix()
      marks.setMatrixAt(i, transform.matrix)
    }
    mesh(rim, box, light, 0, 1.92, 0.29).scale.set(0.088, 0.19, 0.015)
    const radius = 2.056 * rim.scale.x
    mesh(root, box, iron, 0, -radius - 0.073).scale.set(hub ? 5 : 6.2, 0.1, 0.85)
    // Force on the tyre and the opposing force on the road at contact.
    const force = group(root)
    const gold = flat('#ffbe62')
    for (const sign of [-1, 1]) {
      const arrow = group(force)
      arrow.position.y = sign < 0 ? -radius + 0.065 : -radius - 0.21
      mesh(arrow, box, sign < 0 ? gold : light, 0.46 * sign, 0, 0.48).scale.set(0.92, 0.033, 0.02)
      const head = mesh(arrow, cone, sign < 0 ? gold : light, sign, 0, 0.48)
      head.rotation.z = (-sign * Math.PI) / 2
      head.scale.set(0.073, 0.18, 0.073)
    }
    moving.push((v) => {
      force.visible = v.enabled
      force.position.x = x
      force.scale.x = v.rpm < 0 ? -1 : 1
    })
    const road = Array.from({ length: 10 }, () => mesh(root, box, light, 0, -radius - 0.067, 0.43))
    road.forEach((m) => m.scale.set(hub ? 0.23 : 0.28, 0.025, 0.012))
    moving.push((v) => {
      rim.rotation.z = v.wheelAngle
      const d = hub ? 0.49 : 0.61
      const offset = T.MathUtils.euclideanModulo(v.wheelAngle * radius, d)
      road.forEach((m, i) => {
        m.position.x = (i - 5) * d + offset
      })
    })
    if (!hub) {
      const input = group(root),
        output = group(root)
      input.position.set(-x, 0, 0.54)
      output.position.set(x, 0, 0.54)
      const big = 0.64
      band(output, 0.045, big, 0.14, iron)
      band(output, 0.51, 0.57, 0.025, alloy, 0.077)
      const small = big / ratio
      band(input, 0.025, small, 0.14, alloy)
      for (const [g, r] of [
        [input, small],
        [output, big],
      ] as const) {
        mesh(g, box, light, 0, r * 0.72, 0.077).scale.set(Math.min(0.055, r * 0.25), r * 0.48, 0.018)
        mesh(g, own(new T.CylinderGeometry(0.048, 0.048, 0.65, 24)), alloy, 0, 0, -0.36).rotation.x =
          Math.PI / 2
      }
      const a = Math.acos((small - big) / (2 * x))
      for (const side of [-1, 1]) {
        const from = new T.Vector3(-x + small * Math.cos(a), side * small * Math.sin(a), 0.54)
        const to = new T.Vector3(x + big * Math.cos(a), side * big * Math.sin(a), 0.54)
        const run = new T.LineCurve3(from, to)
        tube(root, run, 0.037, dark, 1)
        const ticks = Array.from({ length: 9 }, () => mesh(root, box, alloy))
        const length = from.distanceTo(to)
        ticks.forEach((tick) => {
          tick.rotation.z = side * (a - Math.PI / 2)
          tick.scale.set(0.063, 0.025, 0.018)
        })
        moving.push((v) => {
          ticks.forEach((tick, i) => {
            const t = T.MathUtils.euclideanModulo(
              i / ticks.length - (side * v.wheelAngle * big) / length,
              1,
            )
            run.getPoint(t, tick.position)
            tick.position.z += 0.038
          })
        })
      }
      band(input, small, small + 0.032, 0.119, dark)
      band(output, big, big + 0.032, 0.119, dark)
      moving.push((v) => {
        input.rotation.z = v.rotor
        output.rotation.z = v.wheelAngle
      })
    }
  }
  if (page === 'coil') electromagnet()
  else if (page === 'wheel') wheel()
  else machine(root)
  return {
    root,
    update(v: Values, time: number) {
      for (const fn of moving) fn(v, time)
    },
    dispose() {
      resources.forEach((r) => r.dispose())
    },
  }
}
