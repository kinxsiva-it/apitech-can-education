import * as T from 'three'
import { sample, topology } from '../../simulator/battery/labTopology.ts'
import { createAssembly } from './battery-library/lab/assembly.ts'
import { Kit, packKit } from './battery-library/lab/parts.ts'
import { surfaceTexture } from './battery-library/lab/materials.ts'
import { withBoard } from './bms/board.ts'
import { controllerUnit, phaseColors } from './controller/controllerUnit.ts'
import { fitTray, ROW_RISE, floorY } from './explodedLayout.ts'
import type { OverviewTray } from './explodedLayout.ts'
import { GROUP_CENTERS } from './model.ts'
import { buildDrive } from './motorDrive.ts'
import { machining, pickVisible, pipe } from './motorMachining.ts'
import type { XYZ } from './motorMachining.ts'

export const labGroups = new Set(['motor', 'battery', 'inverter', 'bms'])

// Compute bounds of the intended visible assembly only. Hidden covers, alternate
// surfaces and the field overlay cannot change a station's size when LOD changes.
export function visibleBounds(root: T.Object3D) {
  root.updateWorldMatrix(true, true)
  const result = new T.Box3(),
    m = new T.Matrix4(),
    box = new T.Box3()
  let bottom = Infinity
  root.traverseVisible((o) => {
    if (!(o instanceof T.Mesh)) return
    const g = o.geometry
    if (!g.boundingBox) g.computeBoundingBox()
    if (o instanceof T.InstancedMesh) {
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m)
        m.premultiply(o.matrixWorld)
        result.union(box.copy(g.boundingBox).applyMatrix4(m))
        bottom = Math.min(bottom, floorY(g, m))
      }
    } else {
      result.union(box.copy(g.boundingBox).applyMatrix4(o.matrixWorld))
      bottom = Math.min(bottom, floorY(g, o.matrixWorld))
    }
  })
  result.min.y = bottom
  return result
}

function drivePair(high: boolean) {
  const stock = machining(high),
    root = new T.Group()
  const jacket = phaseColors.map((c, i) => stock.metal('phase ' + i, c, 0.1, 0.5))
  const drives = [true, false].map((hub, i) => {
    const drive = buildDrive(hub, stock)
    drive.update(0, 'cutaway', 0, false)
    const display = new T.Group()
    display.name = hub ? 'Hub Motor' : 'Mid-Drive Motor'
    display.add(drive.root)
    for (const j of [-1, 0, 1]) {
      const tail: XYZ[] = hub
        ? [
            [j * 0.018, j === 0 ? 0.021 : -0.011, -0.85],
            [j * 0.018, j === 0 ? 0.021 : -0.011, -0.99],
            [j * 0.043, 0, -1.29],
            [j * 0.05 - 0.33, 0.16, -1.42],
            [j * 0.05 - 0.7, 0.23, -1.34],
          ]
        : [
            [j * 0.156, 1.125, -0.42],
            [j * 0.156, 1.125, -0.66],
            [j * 0.13 - 0.11, 0.98, -0.88],
            [j * 0.11 - 0.23, 0.8, -1.01],
          ]
      const wire = new T.Mesh(
        stock.geo('lead-' + i + j, () => pipe(tail, hub ? 0.014 : 0.023)),
        jacket[j + 1],
      )
      wire.name = 'UVW'
      display.add(wire)
    }
    display.rotation.set(-0.86, hub ? -0.2 : 0.25, 0)
    const box = visibleBounds(display),
      center = box.getCenter(new T.Vector3()),
      size = box.getSize(new T.Vector3())
    const scale = Math.min(0.468 / size.x, 0.5 / size.y, 0.61 / size.z)
    display.scale.setScalar(scale)
    display.position.set(
      (hub ? -0.246 : 0.246) - center.x * scale,
      -box.min.y * scale,
      -center.z * scale,
    )
    root.add(display)
    return drive
  })
  return {
    root,
    detail: (near: boolean) => drives.forEach((d) => d.detail(near)),
    dispose() {
      drives.forEach((d) => d.dispose())
      stock.dispose()
    },
  }
}

// Each step owns its resources until the completed exhibit takes over.
// The caller can discard a partially prepared set without touching another scene.
export function* prepareOverviewModels(
  trays: OverviewTray[],
  high: boolean,
  mounts?: Map<string, T.Vector3>,
) {
  const root = new T.Group()
  root.name = 'EV lab exhibits'
  const t = topology(sample.s, sample.p)
  const kit = packKit(t, sample.chemistry)
  // The pack is exhibited with the service lid and terminal guards removed.
  kit.pieces = kit.pieces.filter((p) => p.stage !== 0 && p.stage !== 1)
  const board = withBoard(new Kit(), t)
  board.kit.pieces = board.kit.pieces
    .slice(0, board.boardEnd)
    .filter((p) => !p.part.id.startsWith('SIGNAL'))
  // Terminate the disconnected sense loom in its mating connector. The long
  // inter-bench paths in the BMS lesson belong to its external battery.
  const left = board.x - 101
  board.kit.add('LOOM', 'ปลั๊กสายวัด', 'ชุดสายวัดแรงดัน', 'PA')
  board.kit.put('ink', [left - 26, 12, -39], [12, 18, 126])
  t.nodes.forEach(({ id }) => {
    const z = -95 + (id * 112) / t.groups.length
    board.kit.line(
      'seal',
      [
        [left, 40, z],
        [left - 11, 49, z],
        [left - 26, 40, z],
        [left - 26, 19, z],
      ],
      1.55,
    )
  })
  const surface = surfaceTexture()
  yield () => surface.dispose()
  const battery = createAssembly(kit, false, undefined, surface)
  battery.install()
  yield () => battery.dispose()
  const bms = createAssembly(board.kit, false, undefined, surface)
  bms.install()
  yield () => bms.dispose()
  const motor = drivePair(high)
  yield () => motor.dispose()
  const inverter = controllerUnit('Motor Controller')
  yield () => inverter.dispose()
  const items = { motor, battery, bms, inverter }
  const stations = Object.entries(items).map(([id, item]) => {
    const tray = trays.find((t) => t.id === id)!
    const anchor = new T.Group()
    anchor.name = 'station-' + id
    anchor.add(item.root)
    const at = mounts?.get(id) ?? new T.Vector3(...GROUP_CENTERS[id]!)
    const angle = new T.Quaternion().setFromEuler(
      new T.Euler(
        id === 'motor' ? 0 : 0.12,
        id === 'motor' ? 0 : id === 'battery' ? -0.16 : -0.25,
        0,
      ),
    )
    anchor.quaternion.copy(angle)
    const box = visibleBounds(anchor)
    const fit = fitTray(box, tray.center)
    const pivot = box.getCenter(new T.Vector3()).applyQuaternion(angle.clone().invert())
    // Rotate about the actual centre of each component, not the coordinate
    // origin of the larger lesson (the board is offset from its battery).
    item.root.position.sub(pivot)
    const final = fit.bounds.getCenter(new T.Vector3())
    anchor.userData.trayId = id
    root.add(anchor)
    const meshes: { mesh: T.Mesh; diameter: number }[] = []
    const materials = new Set<T.MeshStandardMaterial>()
    anchor.traverseVisible((o) => {
      if (!(o instanceof T.Mesh)) return
      o.raycast = pickVisible
      o.userData.trayId = id
      if (o.material instanceof T.MeshStandardMaterial) materials.add(o.material)
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
      // Per-instance extents avoid treating a row of pins as a large panel.
      const m = new T.Matrix4()
      const worldScale = o.matrixWorld.getMaxScaleOnAxis() * fit.scale
      let localScale = 1
      if (o instanceof T.InstancedMesh) {
        localScale = 0
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m)
          localScale = Math.max(localScale, m.getMaxScaleOnAxis())
        }
      }
      meshes.push({
        mesh: o,
        diameter: 2 * o.geometry.boundingSphere.radius * worldScale * localScale,
      })
    })
    return {
      id,
      anchor,
      angle,
      final,
      fit,
      at,
      row: Math.floor((tray.number - 1) / 4),
      meshes,
      materials,
      level: -1,
    }
  })
  const identity = new T.Quaternion()
  function place(spread: number, rise: number) {
    root.visible = spread > 0
    if (!root.visible) return
    for (const s of stations) {
      s.anchor.position.lerpVectors(s.at, s.final, spread)
      s.anchor.position.y += rise * s.row * ROW_RISE * spread
      s.anchor.quaternion.slerpQuaternions(identity, s.angle, spread)
      s.anchor.scale.setScalar(s.fit.scale * spread)
    }
  }
  function detail(camera: T.PerspectiveCamera, height: number) {
    if (!root.visible) return
    const focal = height * 0.5 * camera.projectionMatrix.elements[5]!
    for (const station of stations) {
      const px = focal / Math.max(0.01, camera.position.distanceTo(station.anchor.position))
      const level = px > 300 ? 0 : px > 120 ? 1 : 2
      if (level === station.level) continue
      station.level = level
      if (station.id === 'motor') motor.detail(level === 0 || high)
      for (const { mesh, diameter } of station.meshes) {
        mesh.visible = level === 0 || diameter >= (level === 1 ? 0.006 : 0.02)
        mesh.frustumCulled = true
      }
    }
  }
  return {
    root,
    place,
    detail,
    stations,
    highlight(id: string | null) {
      for (const s of stations)
        for (const mat of s.materials) {
          mat.emissive.setHex(s.id === id ? 0x38200a : 0)
        }
    },
    dispose() {
      Object.values(items).forEach((item) => item.dispose())
      surface.dispose()
    },
  }
}

export function createOverviewModels(trays: OverviewTray[], high: boolean) {
  const job = prepareOverviewModels(trays, high)
  let step = job.next()
  while (!step.done) step = job.next()
  return step.value
}
