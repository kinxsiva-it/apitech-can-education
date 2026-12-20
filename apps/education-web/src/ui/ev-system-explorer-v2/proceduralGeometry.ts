import * as THREE from 'three'
import { streetBatches } from './lion/batching.ts'
import { hinge } from './lion/framing.ts'
import { roadSurface } from './lion/surfaces.ts'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { ModelPart, ProceduralModel, ShapeSpec } from './model'
import { WHEEL_CENTERS, GROUP_CENTERS } from './model.ts'
import { prepareOverviewModels, labGroups } from './overviewModels.ts'
import { pickVisible } from './motorMachining.ts'
import { arrangeSubsystems, displayRotation, ROW_RISE, floorY } from './explodedLayout.ts'
import type { Presentation } from './model'
import { createMicroSurface, createPartMaterial } from './proceduralMaterials.ts'

export function createPartGeometry(spec: ShapeSpec, level = 0): THREE.BufferGeometry {
  const sides = level === 2 ? 10 : level === 1 ? 20 : 40
  switch (spec.kind) {
    case 'tyre':
    case 'mudguard':
    case 'skin':
    case 'mark':
      return roadSurface(spec, level)
    case 'box':
      return spec.radius
        ? new RoundedBoxGeometry(...spec.size, 1, spec.radius)
        : new THREE.BoxGeometry(...spec.size)
    case 'cylinder':
      return new THREE.CylinderGeometry(
        spec.topRadius ?? spec.radius,
        spec.radius,
        spec.height,
        sides,
      )
    case 'torus':
      return new THREE.TorusGeometry(
        spec.radius,
        spec.tube,
        level === 2 ? 5 : level ? 7 : 12,
        level === 2 ? 22 : level ? 40 : 72,
        spec.arc,
      )
    case 'tube':
      return new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(spec.points.map((point) => new THREE.Vector3(...point))),
        Math.min(256, Math.max(16, spec.points.length * (level === 2 ? 3 : level ? 5 : 8))),
        spec.radius,
        level === 2 ? 5 : 8,
        false,
      )
    case 'panel': {
      const shape = new THREE.Shape(spec.profile.map((point) => new THREE.Vector2(...point)))
      shape.closePath()
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: spec.depth,
        steps: 1,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: spec.bevel,
        bevelThickness: spec.bevel,
        curveSegments: 32,
      })
      geometry.translate(0, 0, -spec.depth / 2)
      return geometry
    }
    case 'ring': {
      const shape = new THREE.Shape(),
        start = spec.start ?? 0,
        arc = spec.arc ?? Math.PI * 2
      if (arc < Math.PI * 2 - 0.001) {
        shape.moveTo(Math.cos(start) * spec.outer, Math.sin(start) * spec.outer)
        shape.absarc(0, 0, spec.outer, start, start + arc, false)
        shape.lineTo(Math.cos(start + arc) * spec.inner, Math.sin(start + arc) * spec.inner)
        shape.absarc(0, 0, spec.inner, start + arc, start, true)
        shape.closePath()
      } else {
        shape.absarc(0, 0, spec.outer, 0, Math.PI * 2, false)
        const hole = new THREE.Path()
        hole.absarc(0, 0, spec.inner, 0, Math.PI * 2, true)
        shape.holes.push(hole)
        for (let i = 0; i < (spec.holes ?? 0); i++) {
          const angle = (i * Math.PI * 2) / spec.holes!,
            radius = (spec.inner + spec.outer) * 0.5
          const vent = new THREE.Path()
          if (level) {
            const n = level === 1 ? 12 : 7
            for (let j = 0; j <= n; j++) {
              const x = Math.cos(angle) * radius + 0.008 * Math.cos((j * 2 * Math.PI) / n),
                y = Math.sin(angle) * radius - 0.008 * Math.sin((j * 2 * Math.PI) / n)
              if (j === 0) vent.moveTo(x, y)
              else vent.lineTo(x, y)
            }
          } else
            vent.absarc(
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              0.008,
              0,
              Math.PI * 2,
              true,
            )
          shape.holes.push(vent)
        }
      }
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: spec.depth,
        bevelEnabled: false,
        curveSegments: sides,
      })
      geometry.translate(0, 0, -spec.depth / 2)
      return geometry
    }
    case 'winding': {
      const points = Array.from({ length: spec.turns * 24 + 1 }, (_, i) => {
        const t = i / (spec.turns * 24),
          angle = t * spec.turns * Math.PI * 2
        return new THREE.Vector3(
          (t - 0.5) * spec.length,
          Math.cos(angle) * spec.radius,
          Math.sin(angle) * spec.radius * 2.1,
        )
      })
      return new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points),
        spec.turns * 24,
        0.0017,
        6,
        false,
      )
    }
  }
}

export function createMotorcycle(model: ProceduralModel, highQuality = false, shellOnly = false) {
  const root = new THREE.Group(),
    grain = createMicroSurface()
  root.name = 'APITech-procedural-EV-v2'
  const centers = model.axles ?? WHEEL_CENTERS
  const wheels = { front: new THREE.Group(), rear: new THREE.Group() }
  for (const name of ['front', 'rear'] as const) {
    wheels[name].position.set(...centers[name])
    root.add(wheels[name])
  }
  const sleeveKinds = new Map(model.routes.map((route) => [route.id, route.kind]))
  type Record = {
    sleeve?: 'power' | 'signal' | undefined
    part: ModelPart
    mesh: THREE.InstancedMesh
    instance: number
    matrix: THREE.Matrix4
    origin: THREE.Vector3
    bounds: THREE.Box3
    phase: number
    visible: boolean
    overviewPosition: THREE.Vector3
    layout: THREE.Matrix4
    row: number
    turn: THREE.Quaternion
    pivot: THREE.Vector3
    finalPivot: THREE.Vector3
    overviewScale: number
    overviewBounds: THREE.Box3
  }
  const records: Record[] = []
  const geometries = new Map<string, THREE.BufferGeometry>()
  const materials = new Map<string, THREE.MeshStandardMaterial>()
  const buckets = new Map<
    string,
    {
      geometry: THREE.BufferGeometry
      material: THREE.MeshStandardMaterial
      parts: ModelPart[]
      rotationGroup: ModelPart['rotationGroup']
    }
  >()
  for (const part of model.parts) {
    if (shellOnly && !part.exterior) continue
    // Straight struts share a unit cylinder; length and orientation belong to
    // instance matrices. Adding attachment brackets must not add a draw per strut.
    const straight = part.shape.kind === 'tube' && part.shape.points.length === 2
    const key =
      straight && part.shape.kind === 'tube'
        ? `strut:${part.shape.radius}`
        : JSON.stringify(part.shape)
    let geometry = geometries.get(key)
    if (!geometry) {
      geometry =
        straight && part.shape.kind === 'tube'
          ? new THREE.CylinderGeometry(part.shape.radius, part.shape.radius, 1, 8)
          : createPartGeometry(part.shape)
      geometries.set(key, geometry)
    }
    const phaseName = /^winding-([uvw])-/.exec(part.name)?.[1]
    const materialKey = `${part.material}:${phaseName ?? ''}`
    let material = materials.get(materialKey)
    if (!material) {
      material = createPartMaterial(part.material, grain, highQuality)
      materials.set(materialKey, material)
    }
    const bucketKey = `${geometry.id}:${materialKey}:${part.rotationGroup ?? 'static'}:${part.systemGroup === 'wiring' ? 'loom' : ''}`
    let bucket = buckets.get(bucketKey)
    if (!bucket) {
      bucket = { geometry, material, parts: [], rotationGroup: part.rotationGroup }
      buckets.set(bucketKey, bucket)
    }
    bucket.parts.push(part)
  }
  const batches: THREE.InstancedMesh[] = []
  const variants: {
    mesh: THREE.InstancedMesh
    spec: ShapeSpec
    original: THREE.BufferGeometry
    levels: THREE.BufferGeometry[]
    loom: boolean
  }[] = []
  let currentLevel = 0
  function setLevel(level: number) {
    if (level === currentLevel) return
    currentLevel = level
    for (const v of variants) {
      if (level === 0) v.mesh.geometry = v.original
      else {
        // A minimum drawn cable width keeps the copper and CAN routes visible at subpixel size.
        const spec =
          !model.axles && v.loom && v.spec.kind === 'tube'
            ? { ...v.spec, radius: v.spec.radius * (level === 2 ? 4.2 : 2.6) }
            : v.spec
        v.levels[level] ??= createPartGeometry(spec, level)
        v.mesh.geometry = v.levels[level]!
      }
      v.mesh.computeBoundingSphere()
    }
  }
  const dummy = new THREE.Object3D(),
    world = new THREE.Matrix4()
  for (const bucket of buckets.values()) {
    const mesh = new THREE.InstancedMesh(bucket.geometry, bucket.material, bucket.parts.length)
    mesh.raycast = pickVisible
    mesh.name = `ev-batch-${batches.length}`
    mesh.userData.partNames = bucket.parts.map((part) => part.name)
    mesh.userData.outsideCount = bucket.parts.filter((p) => p.exterior).length
    mesh.userData.batchIndex = batches.length
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.castShadow = bucket.parts.some(
      (part) => part.systemGroup !== 'wiring' && part.shape.kind !== 'tube',
    )
    mesh.receiveShadow = highQuality
    // Exploded instances can leave their initial bounds. Do not recompute a
    // bounding sphere per frame; this is one compact vehicle, not a world map.
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = false
    ;(bucket.rotationGroup ? wheels[bucket.rotationGroup] : root).add(mesh)
    const spec = bucket.parts[0]!.shape
    if (
      spec.kind === 'skin' ||
      spec.kind === 'tyre' ||
      spec.kind === 'mudguard' ||
      spec.kind === 'torus' ||
      spec.kind === 'ring' ||
      spec.kind === 'cylinder' ||
      (spec.kind === 'tube' && spec.points.length > 2)
    ) {
      variants.push({
        mesh,
        spec,
        original: bucket.geometry,
        levels: [],
        loom: bucket.parts[0]!.systemGroup === 'wiring',
      })
    }
    batches.push(mesh)
    bucket.geometry.computeBoundingBox()
    bucket.parts.forEach((part, instance) => {
      dummy.position.set(...part.position)
      dummy.rotation.set(...part.rotation)
      dummy.scale.setScalar(1)
      if (part.shape.kind === 'tube' && part.shape.points.length === 2) {
        const start = new THREE.Vector3(...part.shape.points[0]!),
          end = new THREE.Vector3(...part.shape.points[1]!)
        const direction = end.clone().sub(start),
          midpoint = start.clone().add(end).multiplyScalar(0.5)
        midpoint.applyQuaternion(dummy.quaternion)
        dummy.position.add(midpoint)
        dummy.scale.y = direction.length()
        dummy.quaternion.multiply(
          new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.normalize(),
          ),
        )
      }
      if (part.rotationGroup) dummy.position.sub(wheels[part.rotationGroup].position)
      dummy.updateMatrix()
      mesh.setMatrixAt(instance, dummy.matrix)
      world.copy(dummy.matrix)
      if (part.rotationGroup)
        world.premultiply(new THREE.Matrix4().makeTranslation(...centers[part.rotationGroup]))
      const phaseName = /^winding-([uvw])-/.exec(part.name)?.[1]
      records.push({
        part,
        mesh,
        instance,
        matrix: dummy.matrix.clone(),
        origin: dummy.position.clone(),
        bounds: bucket.geometry.boundingBox!.clone().applyMatrix4(world),
        phase: phaseName ? ['u', 'v', 'w'].indexOf(phaseName) : -1,
        visible: true,
        layout: world.clone(),
        row: 0,
        turn: new THREE.Quaternion(),
        pivot: new THREE.Vector3(...GROUP_CENTERS[part.systemGroup]!),
        finalPivot: new THREE.Vector3(),
        overviewPosition: new THREE.Vector3(),
        sleeve:
          part.systemGroup === 'wiring' && part.name.includes('-boot-')
            ? sleeveKinds.get(part.name.split('-boot-')[0]!)
            : undefined,
        overviewScale: 1,
        overviewBounds: new THREE.Box3(),
      })
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  const groupBounds = new Map<string, THREE.Box3>()
  const orientations = new Map<string, THREE.Quaternion>()
  const rotated = new THREE.Matrix4(),
    pivot = new THREE.Vector3()
  const feet = new Map<string, number>()
  for (const record of records) {
    const { systemGroup: id, name } = record.part
    if (!orientations.has(id)) orientations.set(id, displayRotation(id))
    let box = groupBounds.get(id)
    if (!box) {
      box = new THREE.Box3()
      groupBounds.set(id, box)
    }
    // Bring the two wheels and the rear lamp onto their display fixtures.
    const m = record.layout
    record.turn.copy(orientations.get(id)!)
    if (id === 'wheels')
      m.elements[12]! += (name.startsWith('front-') ? 1 : -1) * (model.axles?.front ? 0.539 : 0.355)
    if (model.axles && name.startsWith('tail-') && id === 'controls')
      m.premultiply(rotated.makeTranslation(-1.35, 0.145, 0))
    else if (name === 'tail-light') m.setPosition(-0.4, 0.83, 0)
    if (model.axles && id === 'charging') {
      if (name.startsWith('dcdc-')) m.premultiply(rotated.makeTranslation(0.132, -0.073, 0))
      else if (name.startsWith('charger-')) m.elements[12]! += 0.1
      else m.premultiply(rotated.makeTranslation(-0.259, -0.073, 0))
    }
    if (id === 'charging' && name.startsWith('dcdc-')) {
      m.elements[13]! += 0.05
      m.elements[12]! -= 0.025
    }
    if (id === 'charging' && (name.startsWith('charge-') || name === 'socket-seal')) {
      // Put the inlet beside its converters with the five contact pins facing up.
      record.turn.multiply(
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 1.98),
      )
      m.premultiply(rotated.makeTranslation(-0.61, -0.73, 0.15))
        .premultiply(rotated.makeRotationX(1.98))
        .premultiply(rotated.makeTranslation(0.603, 0.72, 0.007))
    }
    m.premultiply(rotated.makeRotationFromQuaternion(orientations.get(id)!))
    box.union(record.overviewBounds.copy(record.mesh.geometry.boundingBox!).applyMatrix4(m))
    const component =
      id === 'charging'
        ? name.startsWith('dcdc-')
          ? 'dc'
          : name.startsWith('charger-')
            ? 'obc'
            : 'port'
        : id
    feet.set(component, Math.min(feet.get(component) ?? Infinity, floorY(record.mesh.geometry, m)))
  }
  for (const [id, box] of groupBounds) {
    if (id !== 'charging') box.min.y = feet.get(id)!
    else {
      const ground = Math.min(feet.get('obc')!, feet.get('dc')!, feet.get('port')!)
      box.min.y = ground
      for (const { part, layout } of records)
        if (part.systemGroup === id) {
          const key = part.name.startsWith('dcdc-')
            ? 'dc'
            : part.name.startsWith('charger-')
              ? 'obc'
              : 'port'
          layout.elements[13]! += ground - feet.get(key)!
        }
    }
  }
  const overviewLayout = arrangeSubsystems(groupBounds),
    trays = new Map(overviewLayout.map((tray) => [tray.id, tray]))
  for (const record of records) {
    const tray = trays.get(record.part.systemGroup)!
    record.row = Math.floor((tray.number - 1) / 4)
    record.overviewScale = tray.scale
    const m = record.layout
    record.overviewPosition.setFromMatrixPosition(m).multiplyScalar(tray.scale).add(tray.offset)
    m.scale(pivot.setScalar(tray.scale)).setPosition(record.overviewPosition)
    record.overviewBounds.copy(record.mesh.geometry.boundingBox!).applyMatrix4(m)
    if (record.part.rotationGroup) {
      record.pivot.sub(wheels[record.part.rotationGroup].position)
      record.overviewPosition.sub(wheels[record.part.rotationGroup].position)
    }
    record.finalPivot
      .copy(record.overviewPosition)
      .addScaledVector(
        pivot.subVectors(record.origin, record.pivot).applyQuaternion(record.turn),
        -record.overviewScale,
      )
  }
  const mounts = new Map<string, THREE.Vector3>()
  if (model.axles) {
    for (const id of labGroups) {
      const box = new THREE.Box3()
      for (const record of records) if (record.part.systemGroup === id) box.union(record.bounds)
      if (!box.isEmpty()) mounts.set(id, box.getCenter(new THREE.Vector3()))
    }
  }
  const stages = prepareOverviewModels(overviewLayout, highQuality, mounts)
  const discard: (() => void)[] = []
  let exhibits: ReturnType<typeof import('./overviewModels').createOverviewModels> | undefined
  function prepareStep() {
    if (!exhibits) {
      const step = stages.next()
      if (!step.done) {
        discard.push(step.value)
        return
      }
      discard.length = 0
      exhibits = step.value
      exhibits.place(0, 0)
      root.add(exhibits.root)
    }
    return exhibits
  }
  function enableLabModels() {
    let result = prepareStep()
    while (!result) result = prepareStep()
    return result
  }
  const identity = new THREE.Quaternion(),
    orientation = new THREE.Quaternion()
  let hover: string | null = null
  const tint = new THREE.Color()
  function highlight(id: string | null) {
    if (hover === id) return
    exhibits?.highlight(id)
    for (const record of records) {
      const group = record.part.systemGroup
      if (group !== id && group !== hover) continue
      if (group === id) tint.setRGB(1.45, 1.25, 1.08)
      else tint.setRGB(1, 1, 1)
      record.mesh.setColorAt(record.instance, tint)
      record.mesh.instanceColor!.needsUpdate = true
    }
    hover = id
  }
  const selectedMaterial = new THREE.MeshBasicMaterial({
    color: '#ffc07b',
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  })
  const selection = new THREE.Mesh(new THREE.BufferGeometry(), selectedMaterial)
  const emptySelectionGeometry = selection.geometry
  selection.visible = false
  selection.matrixAutoUpdate = false
  selection.raycast = () => {}
  root.add(selection)
  const phaseMaterials = ['u', 'v', 'w'].map((phase) => materials.get(`copper:${phase}`)!)
  const matrix = new THREE.Matrix4(),
    position = new THREE.Vector3(),
    scale = new THREE.Vector3(),
    zero = new THREE.Matrix4().makeScale(0, 0, 0)
  const visibleCounts = new Uint16Array(batches.length)
  const street = model.axles ? streetBatches(records) : null
  let onRoad = false
  const lid = new THREE.Matrix4(),
    hingeTranslation = new THREE.Matrix4().makeTranslation(-hinge.x, -hinge.y, 0)
  const lookup = new Map(records.map((record) => [record.part.name, record]))
  function updatePresentation(
    spread: number,
    focus: string | null,
    presentation: Presentation,
    power: boolean,
    signals: boolean,
    selected: string | null,
    rise = 0,
    opening = presentation === 'cutaway' ? 1 : 0,
  ) {
    onRoad = !!street && !focus && !spread && !opening && presentation === 'assembled'
    if (onRoad) {
      if (currentLevel === 0) setLevel(1)
      street!.detail(currentLevel)
      for (const record of records) {
        record.visible = !!record.part.exterior
        record.mesh.visible = false
        if (record.visible) record.mesh.setMatrixAt(record.instance, record.matrix)
      }
      for (const mesh of batches) mesh.instanceMatrix.needsUpdate = true
      street!.show(true)
      exhibits?.place(0, 0)
      selection.visible = false
      return
    }
    street?.show(false)
    if (focus || (!street && presentation !== 'exploded')) setLevel(0)
    else if (street && presentation !== 'exploded') setLevel(1)
    // Slide off service panels before moving the systems onto their stands.
    const unfold =
      street && !focus
        ? Math.max(
            opening,
            THREE.MathUtils.smoothstep(spread, 0, 0.27) *
              (1 - THREE.MathUtils.smoothstep(spread, 0.32, 0.96)),
          )
        : 0
    lid
      .makeRotationZ(unfold * 1.06)
      .setPosition(hinge)
      .multiply(hingeTranslation)
    const travel = street && !focus ? THREE.MathUtils.smoothstep(spread, 0.18, 1) : spread
    // Only the four lab cutaways change representation. Stow the installed
    // case first and reverse the same handoff when reassembling.
    const handoff = 0.18
    exhibits?.place(focus ? 0 : Math.max(0, (travel - handoff) / (1 - handoff)), rise)
    visibleCounts.fill(0)
    for (const record of records) {
      const part = record.part
      const sleeve = record.sleeve
      let visible =
        (!focus || part.systemGroup === focus) && !(presentation === 'cutaway' && part.cover)
      if (!focus && part.opening && part.opening !== 'seat' && opening > 0.94 && spread === 0)
        visible = false
      if (
        part.shape.kind === 'tube' &&
        !focus &&
        presentation !== 'exploded' &&
        (((part.material === 'orange' || sleeve === 'power') && !power) ||
          ((part.material === 'signal' || sleeve === 'signal') && !signals))
      )
        visible = false
      const stowing = !focus && exhibits && labGroups.has(part.systemGroup)
      if (stowing && travel >= handoff) visible = false
      record.visible = visible
      if (!visible) record.mesh.setMatrixAt(record.instance, zero)
      else {
        visibleCounts[record.mesh.userData.batchIndex as number]!++
        if (focus) {
          position.copy(record.origin).addScaledVector(dummy.position.set(...part.explode), spread)
          matrix.copy(record.matrix).setPosition(position)
        } else if (spread > 0) {
          const t = stowing ? 0 : travel
          const factor = stowing
            ? 1 - THREE.MathUtils.smoothstep(travel, 0, handoff)
            : 1 + (record.overviewScale - 1) * t
          orientation.slerpQuaternions(identity, record.turn, t)
          pivot.subVectors(record.origin, record.pivot).applyQuaternion(orientation)
          position.lerpVectors(record.pivot, record.finalPivot, t).addScaledVector(pivot, factor)
          position.y += rise * ROW_RISE * record.row * t
          matrix.copy(record.matrix).premultiply(rotated.makeRotationFromQuaternion(orientation))
          matrix.scale(scale.setScalar(factor)).setPosition(position)
        } else matrix.copy(record.matrix)
        if (unfold > 0 && part.opening) {
          if (part.opening === 'seat') matrix.premultiply(lid)
          else {
            position
              .setFromMatrixPosition(matrix)
              .addScaledVector(pivot.set(...part.explode), unfold)
            matrix.setPosition(position)
          }
        }
        record.mesh.setMatrixAt(record.instance, matrix)
      }
    }
    batches.forEach((mesh, index) => {
      mesh.visible = visibleCounts[index]! > 0
      mesh.instanceMatrix.needsUpdate = true
      // Raycasting has its own bounds even with frustumCulled=false. Refresh
      // only when presentation changes so exploded parts remain clickable.
      if (mesh.visible) mesh.computeBoundingSphere()
    })
    const chosen = selected ? lookup.get(selected) : null
    selection.visible = Boolean(chosen?.visible)
    if (chosen?.visible) {
      selection.geometry = chosen.mesh.geometry
      selection.parent?.remove(selection)
      chosen.mesh.parent!.add(selection)
      chosen.mesh.getMatrixAt(chosen.instance, selection.matrix)
    }
  }
  function partNameFor(mesh: THREE.Object3D, instance: number | undefined): string | null {
    const names: string[] | undefined = mesh.userData.partNames
    const name = names && instance !== undefined ? names[instance] : null
    return name && lookup.get(name)?.visible ? name : null
  }
  function groupFor(mesh: THREE.Object3D, instance?: number): string | null {
    for (let node: THREE.Object3D | null = mesh; node; node = node.parent)
      if (!node.visible) return null
    const name = partNameFor(mesh, instance)
    return name ? lookup.get(name)!.part.systemGroup : (mesh.userData.trayId ?? null)
  }
  root.updateMatrixWorld(true)
  return {
    root,
    wheels,
    records,
    batches,
    enableLabModels,
    prepareStep,
    highlight,
    detail(camera: THREE.PerspectiveCamera, height: number) {
      exhibits?.detail(camera, height)
      const px =
        (height * camera.projectionMatrix.elements[5]!) /
        (2 * Math.max(0.1, camera.position.length()))
      setLevel(px > 315 || highQuality ? 0 : px > 105 ? 1 : 2)
    },
    roadDetail(camera: THREE.PerspectiveCamera, height: number, width: number) {
      if (!street || !onRoad) return
      const projected =
        (height * camera.projectionMatrix.elements[5]!) /
        (2 * Math.max(0.01, camera.position.distanceTo(pivot.set(0, 0.78, 0))))
      const coarse = width < 600
      const near = coarse ? 495 : 430
      const next =
        projected > near * (currentLevel === 0 ? 0.85 : 1.1)
          ? 0
          : coarse && projected < (currentLevel === 2 ? 310 : 248)
            ? 2
            : 1
      if (currentLevel !== next) {
        setLevel(next)
        street.detail(next)
      }
    },
    phaseMaterials,
    overviewLayout,
    updatePresentation,
    partNameFor,
    groupFor,
    stats: { parts: records.length, batches: batches.length, materials: materials.size },
    dispose() {
      discard.reverse().forEach((release) => release())
      discard.length = 0
      street?.dispose()
      variants.forEach((v) => v.levels.forEach((g) => g.dispose()))
      exhibits?.dispose()
      materials.forEach((material) => material.dispose())
      selectedMaterial.dispose()
      emptySelectionGeometry.dispose()
      batches.forEach((mesh) => mesh.dispose())
      geometries.forEach((geometry) => geometry.dispose())
      grain.dispose()
    },
  }
}

export type MotorcycleResources = ReturnType<typeof createMotorcycle>
