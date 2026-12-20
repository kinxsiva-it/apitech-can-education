import * as T from 'three'
import { moves } from '../../../../simulator/battery/labTimeline.ts'
import type { Kit, Piece } from './parts.ts'
import { finish, geometry, surfaceTexture } from './materials.ts'
import type { Lab } from './useLab'

export function instancePart(mesh: T.Object3D, index = 0): string | undefined {
  return mesh.userData.ids?.[index]
}
export function pose(p: Piece, l: Lab, movement = moves(l.spread)) {
  let [x, y, z] = p.at
  const [a, b, c, d, e] = movement
  const height = l.t.depth + 92
  let scale = 1
  if (p.stage === 0) {
    y += a * 120 + b * 55 + c * 80 + d * 65
    z -= Math.max(0, (a - 0.25) / 0.75) * (height + 9)
  }
  if (p.stage === 1) {
    y += b * 56 + c * 78 + d * 65
    z -= Math.max(0, (b - 0.25) / 0.75) * (height + 8)
  }
  if (p.stage === 2) y += c * 109 + d * 190
  if (p.stage === 3) {
    const lateral = Math.max(0, (d - 0.84) / 0.16)
    x *= 1 + 0.09 * lateral
    z *= 1 + 0.08 * lateral
    y += d * 190
    if (p.part.cell === l.selected.id) y += l.extract * 240
  }
  if (p.stage === 4) y -= e * 74
  if (p.cut) {
    if (x < 0) x -= l.open * 65
    else z += l.open * 70
  }
  if (p.thin) {
    scale = l.thickness
    x = x * scale + (p.part.layer! - 2) * l.fan * 24
  }
  return { x, y, z, scale }
}

export function createAssembly(
  kit: Kit,
  low: boolean,
  extractCell?: string,
  sharedSurface?: T.Texture,
) {
  const root = new T.Group()
  root.scale.setScalar(0.001)
  const groups = new Map<string, Piece[]>()
  const normal = sharedSurface ?? surfaceTexture()
  const mats = new Map<string, T.MeshStandardMaterial>()
  const shapes = new Map<string, T.BufferGeometry>()
  for (const p of kit.pieces) {
    const key = [
      extractCell && p.part.cell === extractCell ? 'selected' : 'shared',
      p.shape,
      p.finish,
      ...(['round', 'lid', 'rail'].includes(p.shape) ? p.size : []),
      p.points?.flat().join(','),
    ].join('/')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(p)
  }
  const batches = Array.from(groups, ([key, items]) => {
    const p = items[0]!
    const materialKey = key.split('/')[0] + '/' + p.finish
    if (!mats.has(materialKey)) mats.set(materialKey, finish(p.finish, normal))
    if (!shapes.has(key)) shapes.set(key, geometry(p, low))
    const mesh = new T.InstancedMesh(shapes.get(key)!, mats.get(materialKey)!, items.length)
    mesh.userData.ids = items.map((piece) => piece.part.id)
    mesh.castShadow = !low && p.finish !== 'glass'
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(mesh)
    return { mesh, items }
  })
  const obj = new T.Object3D(),
    color = new T.Color()
  // The static display uses the same instance groups, materials and millimetre coordinates
  // as the lab without binding to a student's live measurements or clipping plane.
  function install() {
    for (const { mesh, items } of batches) {
      items.forEach(({ at, size }, i) => {
        obj.position.set(...at)
        obj.scale.set(...size)
        obj.updateMatrix()
        mesh.setMatrixAt(i, obj.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingBox()
      mesh.computeBoundingSphere()
    }
  }
  const plane = new T.Plane()
  const bounds = new T.Box3()
  const point = new T.Vector3()
  function update(l: Lab) {
    const { tools, t } = l
    const axis = tools.axis
    plane.normal.set(+(axis === 'X'), +(axis === 'Y'), +(axis === 'Z'))
    const extents = l.level === 'pack' ? [t.width + 34, 210, t.depth + 92] : [140, 150, 130]
    plane.constant = (tools.plane / 100 - 0.5) * extents[Math.max(0, 'XYZ'.indexOf(axis))]! * 0.001
    for (const [key, mat] of mats) {
      mat.clippingPlanes = axis ? [plane] : null
      if (extractCell && key.startsWith('shared/')) {
        mat.transparent = l.extract > 0 || key.endsWith('/glass')
        mat.opacity = (key.endsWith('/glass') ? 0.7 : 1) * (1 - l.extract) ** 2
        mat.depthWrite = l.extract === 0
      }
    }
    const box = new T.Box3()
    const selected = new T.Box3()
    const movement = moves(l.spread)
    for (const { mesh, items } of batches) {
      let moved = false
      let recolored = false
      let visible = false
      items.forEach((p, i) => {
        const id = p.part.id,
          hit = id === l.part?.id
        const { x, y, z, scale } = pose(p, l, movement)
        const inspection =
          l.inspecting && !tools.isolated && p.stage >= 0 && p.stage <= 1 && l.part?.id !== id
        const hide =
          inspection ||
          tools.hidden.includes(id) ||
          (tools.isolated && !hit) ||
          (p.stage === 5 && l.spread > 40) ||
          (p.cut && l.open >= 0.99) ||
          (l.extract > 0.995 && !hit) ||
          (l.extract > 0 && p.stage === 2)
        const [w, h, d] = p.size
        obj.position.set(x, y, z)
        obj.scale.set(w * scale, h, d)
        if (hide) obj.scale.setScalar(0)
        // Instances only translate and scale. Compare at the buffer's Float32 precision.
        const m = mesh.instanceMatrix.array
        const j = i * 16
        if (
          m[j] !== Math.fround(obj.scale.x) ||
          m[j + 5] !== Math.fround(obj.scale.y) ||
          m[j + 10] !== Math.fround(obj.scale.z) ||
          m[j + 12] !== Math.fround(x) ||
          m[j + 13] !== Math.fround(y) ||
          m[j + 14] !== Math.fround(z)
        ) {
          obj.updateMatrix()
          mesh.setMatrixAt(i, obj.matrix)
          moved = true
        }
        const grouped = p.part.cell?.startsWith(l.group + '-')
        const linked = p.part.node !== undefined && p.part.node === l.part?.node
        const high = hit || linked || (grouped && (l.bmsView || l.touring || l.page === 'packing'))
        color.setRGB(1, 1, 1)
        if (high) color.setRGB(2.6, 1.2, 0.6)
        if (grouped && p.finish === 'sleeve') color.setRGB(4.4, 1.9, 1.15)

        if (l.page === 'bms') {
          if (p.finish === 'ivory' && (id === 'CHG' || id === 'DSG')) {
            const on = id === 'CHG' ? l.measurement.chargeAllowed : l.measurement.dischargeAllowed
            color.setHex(on ? 0x4dffc5 : 0xff3120)
          }
          if (id.startsWith('R') && l.balance.bleeding.includes(Number(id.slice(1)) - 1))
            color.setRGB(3, 0.38, 0.04)
        }
        if (l.bmsView && p.part.cell) {
          const group = Number(p.part.cell.slice(1, 3)) - 1
          if (l.balance.bleeding.includes(group) || l.balance.donor === group)
            color.setRGB(2.5, 0.53, 0.32)
          if (l.balance.receiver === group) color.setRGB(0.45, 2, 1)
          const v = l.measurement.voltages[group]!,
            settings = l.simulation.settings
          if (
            v >= settings.ovV ||
            v <= settings.uvV ||
            l.measurement.temperatures[group]! >=
              Math.min(settings.chargeOtC, settings.dischargeOtC)
          )
            color.setRGB(4, 0.18, 0.1)
        }
        const colors = mesh.instanceColor
        if (
          !colors ||
          colors.getX(i) !== Math.fround(color.r) ||
          colors.getY(i) !== Math.fround(color.g) ||
          colors.getZ(i) !== Math.fround(color.b)
        ) {
          mesh.setColorAt(i, color)
          recolored = true
        }
        if (hide) return
        visible = true
        if (p.points) {
          bounds.makeEmpty()
          for (const v of p.points) bounds.expandByPoint(point.set(...v))
        } else bounds.setFromCenterAndSize(obj.position, obj.scale)
        box.union(bounds)
        if (hit) selected.union(bounds)
      })
      mesh.count = visible ? items.length : 0
      if (moved) {
        mesh.instanceMatrix.needsUpdate = true
        mesh.computeBoundingSphere()
      }
      if (recolored) mesh.instanceColor!.needsUpdate = true
    }
    return { box, selected }
  }
  return {
    root,
    update,
    install,
    plane,
    dispose() {
      for (const b of batches) b.mesh.dispose()
      for (const mat of mats.values()) mat.dispose()
      for (const shape of shapes.values()) shape.dispose()
      if (!sharedSurface) normal.dispose()
    },
  }
}
