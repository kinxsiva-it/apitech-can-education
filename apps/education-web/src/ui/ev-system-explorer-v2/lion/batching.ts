import * as T from 'three'
import type { ModelPart } from '../model'

interface BakeRecord {
  part: ModelPart
  matrix: T.Matrix4
  mesh: T.InstancedMesh
}
type Packet = {
  mesh: T.Mesh
  source: BakeRecord[]
  levels: Map<number, { geometry: T.BufferGeometry; ends: number[] }>
}
// Bake only static combinations in the road view. The exploration view retains
// independent transforms. Grouping by parent keeps front/rear wheel pivots live.
export function streetBatches(records: BakeRecord[]) {
  const table = new Map<string, Packet>(),
    repeated = new Set<T.InstancedMesh>()
  let active = -1
  for (const r of records) {
    if (!r.part.exterior) continue
    if (r.mesh.count >= 6 && r.mesh.userData.partNames.length === r.mesh.userData.outsideCount) {
      repeated.add(r.mesh)
      continue
    }
    const material = r.mesh.material as T.Material
    const key = material.uuid + ':' + r.mesh.parent!.uuid
    let packet = table.get(key)
    if (!packet) {
      const mesh = new T.Mesh(new T.BufferGeometry(), material)
      mesh.name = 'road-' + r.part.material + '-' + (r.part.rotationGroup ?? 'static')
      mesh.visible = false
      mesh.matrixAutoUpdate = false
      mesh.castShadow = true
      mesh.receiveShadow = r.mesh.receiveShadow
      mesh.userData.partNames = []
      const entry: Packet = { mesh, source: [], levels: new Map() }
      // faceIndex identifies the particular source part inside the material batch.
      mesh.raycast = function (ray, hits) {
        if (!this.visible || !this.parent?.visible) return
        const first = hits.length
        T.Mesh.prototype.raycast.call(this, ray, hits)
        const ends = entry.levels.get(active)!.ends
        for (let i = first; i < hits.length; i++) {
          const hit = hits[i]!
          hit.instanceId = ends.findIndex((end) => hit.faceIndex! < end)
        }
      }
      packet = entry
      table.set(key, entry)
      r.mesh.parent!.add(mesh)
    }
    packet.source.push(r)
    packet.mesh.userData.partNames.push(r.part.name)
  }
  function bake(source: BakeRecord[]) {
    const ends: number[] = [],
      p = new T.Vector3(),
      normal = new T.Matrix3()
    let count = 0,
      indexCount = 0
    for (const { mesh } of source) {
      const g = mesh.geometry
      count += g.getAttribute('position').count
      indexCount += g.index?.count ?? g.getAttribute('position').count
    }
    const positions = new Float32Array(count * 3),
      normals = new Float32Array(count * 3),
      uv = new Float32Array(count * 2)
    const indices = count > 65535 ? new Uint32Array(indexCount) : new Uint16Array(indexCount)
    let offset = 0,
      index = 0
    for (const { matrix, mesh } of source) {
      const g = mesh.geometry,
        position = g.getAttribute('position'),
        n = g.getAttribute('normal'),
        tex = g.getAttribute('uv')
      normal.getNormalMatrix(matrix)
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i)
          .applyMatrix4(matrix)
          .toArray(positions, 3 * (offset + i))
        p.fromBufferAttribute(n, i)
          .applyNormalMatrix(normal)
          .toArray(normals, 3 * (offset + i))
        uv[2 * (offset + i)] = tex.getX(i)
        uv[2 * (offset + i) + 1] = tex.getY(i)
      }
      const len = g.index?.count ?? position.count
      for (let i = 0; i < len; i++) indices[index++] = offset + (g.index ? g.index.getX(i) : i)
      ends.push(index / 3)
      offset += position.count
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
    geometry.setAttribute('normal', new T.BufferAttribute(normals, 3))
    geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
    geometry.setIndex(new T.BufferAttribute(indices, 1))
    geometry.computeBoundingSphere()
    return { geometry, ends }
  }
  function detail(level: number) {
    if (level === active) return
    for (const packet of table.values()) {
      if (!packet.levels.has(level)) packet.levels.set(level, bake(packet.source))
      packet.mesh.geometry = packet.levels.get(level)!.geometry
    }
    active = level
  }
  return {
    detail,
    show(value: boolean) {
      for (const { mesh } of table.values()) mesh.visible = value
      if (value)
        for (const mesh of repeated) {
          mesh.visible = true
          mesh.computeBoundingSphere()
        }
    },
    dispose() {
      for (const { levels } of table.values())
        for (const item of levels.values()) item.geometry.dispose()
    },
  }
}
