import { LION_EV } from '../src/ui/ev-system-explorer-v2/lion/installation.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { advanceMotion, initialMotion, relativePhases } from '../src/ui/ev-system-explorer-v2/motion.ts'
import { PROCEDURAL_EV, GROUP_LABELS, WHEEL_CENTERS, ATTACHMENTS } from '../src/ui/ev-system-explorer-v2/model.ts'
import { createMotorcycle } from '../src/ui/ev-system-explorer-v2/proceduralGeometry.ts'
import * as THREE from 'three'
import { createTelemetryStore } from '../src/ui/ev-system-explorer-v2/telemetryStore.ts'
import { SUBSYSTEM_ORDER } from '../src/ui/ev-system-explorer-v2/explodedLayout.ts'
import { createFrameMonitor, graphicsDpr, type GraphicsLevel } from '../src/ui/shared/graphics/quality.ts'
import { samplePath } from '../src/ui/shared/graphics/motionPath.ts'

test('adaptive graphics requires sustained load, holds through jitter and recovers gradually', () => {
  const monitor = createFrameMonitor()
  let level: GraphicsLevel = 'balanced'
  function run(fps: number, seconds: number) {
    for (let i = 0; i < fps * seconds; i++) level = monitor.sample(level, 1 / fps, false)
    return level
  }
  assert.equal(run(20, 1), 'balanced')
  assert.equal(run(45, 2), 'balanced')
  assert.equal(run(20, 3), 'low')
  assert.equal(run(60, 6), 'low')
  assert.equal(run(60, 7), 'balanced')
  assert.equal(run(60, 5), 'high')
  assert.equal(run(28, 3), 'balanced')
})

test('idle demand frames and hidden-tab pauses do not trigger a downgrade', () => {
  const monitor = createFrameMonitor()
  for (const dt of [0.1, 0.25, 1, 20, NaN]) {
    for (let i = 0; i < 80; i++) assert.equal(monitor.sample('balanced', dt, true), 'balanced')
  }
  for (let i = 0; i < 35; i++) monitor.sample('high', 0.05, false)
  monitor.reset()
  for (let i = 0; i < 35; i++) assert.equal(monitor.sample('high', 0.05, false), 'high')
})

test('resolution stays bounded on high-density screens', () => {
  assert.equal(graphicsDpr('low', 3, 1.5), 0.75)
  assert.equal(graphicsDpr('balanced', 3, 1.5), 1)
  assert.equal(graphicsDpr('high', 3, 1.25), 1.25)
  assert.equal(graphicsDpr('high', 1, 1.5), 1)
})

test('cached visual route follows the curve, including endpoints and direction', () => {
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0),
  ])
  const position = new THREE.Vector3(), tangent = new THREE.Vector3()
  for (let i = 0; i <= 100; i++) {
    const t = i / 100
    samplePath(path, t, position, tangent)
    assert.ok(position.distanceTo(path.getPointAt(t)) < 0.0002)
    assert.ok(tangent.dot(path.getTangentAt(t)) > 0.999)
  }
})

test('overview trays separate all subsystems and preserve selectable geometry within each tray', () => {
  const model = createMotorcycle(PROCEDURAL_EV)
  try {
    assert.deepEqual(model.overviewLayout.map(tray => tray.id), [...SUBSYSTEM_ORDER])
    for (let i = 0; i < model.overviewLayout.length; i++) {
      const tray = model.overviewLayout[i]!
      for (const other of model.overviewLayout.slice(i + 1)) assert.equal(tray.bounds.intersectsBox(other.bounds), false, `${tray.id} overlaps ${other.id}`)
    }
    model.updatePresentation(1, null, 'exploded', false, false, null)
    model.root.updateMatrixWorld(true)
    for (const record of model.records) {
      assert.equal(record.visible, true)
      const matrix = new THREE.Matrix4()
      record.mesh.getMatrixAt(record.instance, matrix)
      matrix.premultiply(record.mesh.matrixWorld)
      const box = record.mesh.geometry.boundingBox!.clone().applyMatrix4(matrix)
      assert.ok(box.min.distanceTo(record.overviewBounds.min) < 1e-5, record.part.name)
      assert.ok(box.max.distanceTo(record.overviewBounds.max) < 1e-5, record.part.name)
    }
    const cap = model.records.find(record => record.part.name === 'hub-cover-1')!
    const matrix = new THREE.Matrix4()
    cap.mesh.getMatrixAt(cap.instance, matrix)
    const target = new THREE.Vector3(0.1, 0, 0).applyMatrix4(matrix.premultiply(cap.mesh.matrixWorld))
    const ray = new THREE.Raycaster(target.clone().add(new THREE.Vector3(0, 0, 1)), new THREE.Vector3(0, 0, -1))
    assert.ok(ray.intersectObject(cap.mesh, false).some(hit => model.partNameFor(hit.object, hit.instanceId) === cap.part.name))
  } finally { model.dispose() }
})

test('inertial rotation is independent of display frame rate', () => {
  function run(fps: number) {
    let state = initialMotion()
    for (let frame = 0; frame < fps * 8; frame++) state = advanceMotion(state, 1 / fps, 'drive', 65, true, 0.25)
    return state
  }
  const a = run(30), b = run(120)
  assert.ok(Math.abs(a.angle - b.angle) < 1e-9)
  assert.ok(Math.abs(a.rpm - b.rpm) < 1e-9)
})

test('throttle changes preserve angle continuity and regen slows rather than reversing the wheel', () => {
  let state = initialMotion()
  for (let i = 0; i < 120; i++) state = advanceMotion(state, 1 / 60, 'drive', 80, true, 1)
  const before = state
  state = advanceMotion(state, 1 / 60, 'drive', 10, true, 1)
  assert.ok(state.angle > before.angle && state.angle - before.angle < 0.3)
  const regen = advanceMotion(state, 1 / 60, 'regen', 100, true, 1)
  assert.ok(regen.rpm < state.rpm && regen.rpm >= 0)
  assert.ok(regen.angle >= state.angle)
})

test('pause freezes the complete animation; charging parks the rotor without teleporting its angle', () => {
  const state = advanceMotion(initialMotion(), 0.1, 'drive', 75, true, 1)
  assert.deepEqual(advanceMotion(state, 0.1, 'regen', 0, false, 1), state)
  const charging = advanceMotion(state, 0.1, 'charge', 75, true, 1)
  assert.equal(charging.rpm, 0)
  assert.equal(charging.angle, state.angle)
  assert.ok(charging.travel > state.travel)
})

test('returning from a background tab cannot advance the model by a large elapsed interval', () => {
  assert.deepEqual(advanceMotion(initialMotion(), 10, 'drive', 80, true, 1), advanceMotion(initialMotion(), 0.1, 'drive', 80, true, 1))
})

test('three-phase wave is balanced and fixed axle/stator never join rotating bodies', () => {
  for (let angle = 0; angle < Math.PI * 2; angle += 0.1) assert.ok(Math.abs(relativePhases(angle, 0.7).reduce((sum, value) => sum + value, 0)) < 1e-12)
  const part = (name: string) => PROCEDURAL_EV.parts.find(item => item.name === name)!
  assert.equal(part('hub-fixed-axle').rotationGroup, undefined)
  assert.equal(part('hub-stator-core').rotationGroup, undefined)
  assert.equal(part('hub-rotor-shell').rotationGroup, 'rear')
  assert.equal(part('hub-magnet-0').rotationGroup, 'rear')
  assert.equal(part('front-tire').rotationGroup, 'front')
})

test('procedural motorcycle contains every subsystem with unique selectable parts and 16 independent cells', () => {
  assert.equal(new Set(PROCEDURAL_EV.parts.map(part => part.name)).size, PROCEDURAL_EV.parts.length)
  for (const group of Object.keys(GROUP_LABELS)) assert.ok(PROCEDURAL_EV.parts.some(part => part.systemGroup === group), group)
  assert.equal(PROCEDURAL_EV.parts.filter(part => /^cell-\d+-\d+$/.test(part.name)).length, 16)
  assert.equal(PROCEDURAL_EV.parts.filter(part => /^winding-/.test(part.name)).length, 12)
  assert.equal(PROCEDURAL_EV.parts.filter(part => /^hub-magnet-/.test(part.name)).length, 8)
  for (const part of PROCEDURAL_EV.parts) assert.ok([...part.position, ...part.rotation, ...part.explode].every(Number.isFinite), part.name)
})

test('all authored geometry is finite and wheel pivots preserve axle centres without rotating the stator', () => {
  const model = createMotorcycle(PROCEDURAL_EV)
  try {
    const checked = new Set<THREE.BufferGeometry>()
    for (const record of model.records) {
      const geometry = record.mesh.geometry
      if (checked.has(geometry)) continue
      checked.add(geometry)
      const positions = geometry.getAttribute('position')
      assert.ok(positions.count > 0, record.part.name)
      for (const value of positions.array) assert.ok(Number.isFinite(value), record.part.name)
      assert.ok(!record.bounds.isEmpty(), record.part.name)
    }
    function worldMatrix(record: typeof model.records[number]) {
      const matrix = new THREE.Matrix4()
      record.mesh.getMatrixAt(record.instance, matrix)
      return matrix.premultiply(record.mesh.matrixWorld)
    }
    const stator = model.records.find(record => record.part.name === 'hub-stator-core')!
    const before = new THREE.Vector3().setFromMatrixPosition(worldMatrix(stator))
    for (const wheel of ['front','rear'] as const) {
      model.wheels[wheel].rotation.z = Math.PI * 0.67
      model.root.updateMatrixWorld(true)
      const tire = model.records.find(record => record.part.name === `${wheel}-tire`)!
      const centre = tire.mesh.geometry.boundingBox!.clone().applyMatrix4(worldMatrix(tire)).getCenter(new THREE.Vector3())
      assert.ok(centre.distanceTo(new THREE.Vector3(...WHEEL_CENTERS[wheel])) < 1e-6)
    }
    assert.ok(new THREE.Vector3().setFromMatrixPosition(worldMatrix(stator)).distanceTo(before) < 1e-12)
  } finally { model.dispose() }
})

test('instancing reduces model draw groups while retaining every instance selection and exploded transform', () => {
  const model = createMotorcycle(PROCEDURAL_EV)
  try {
    assert.equal(model.records.length, PROCEDURAL_EV.parts.length)
    assert.ok(model.batches.length < PROCEDURAL_EV.parts.length * 0.3)
    assert.ok(model.stats.materials < 25)
    for (const record of model.records) assert.equal(model.partNameFor(record.mesh, record.instance), record.part.name)
    const cap = model.records.find(record => record.part.name === 'hub-cover-1')!
    model.updatePresentation(0, 'motor', 'cutaway', true, true, null)
    assert.equal(cap.visible, false)
    assert.equal(model.partNameFor(cap.mesh, cap.instance), null)
    model.updatePresentation(1, 'motor', 'exploded', true, true, cap.part.name)
    const matrix = new THREE.Matrix4()
    cap.mesh.getMatrixAt(cap.instance, matrix)
    assert.ok(new THREE.Vector3().setFromMatrixPosition(matrix).distanceTo(cap.origin.clone().add(new THREE.Vector3(...cap.part.explode))) < 1e-6)
    assert.equal(model.partNameFor(cap.mesh, cap.instance), cap.part.name)
    model.root.updateMatrixWorld(true)
    const target = new THREE.Vector3(0.1, 0, 0).applyMatrix4(matrix.clone().premultiply(cap.mesh.matrixWorld))
    const ray = new THREE.Raycaster(target.clone().add(new THREE.Vector3(0, 0, 0.5)), new THREE.Vector3(0, 0, -1))
    assert.ok(ray.intersectObject(cap.mesh, false).some(hit => model.partNameFor(hit.object, hit.instanceId) === cap.part.name), 'exploded instance must remain raycast-selectable')
    model.updatePresentation(0, null, 'assembled', true, true, null)
    cap.mesh.getMatrixAt(cap.instance, matrix)
    assert.ok(new THREE.Vector3().setFromMatrixPosition(matrix).distanceTo(cap.origin) < 1e-6)
  } finally { model.dispose() }
})

test('telemetry keeps stable snapshots when paused and unsubscribes readers cleanly', () => {
  const store = createTelemetryStore(), original = store.getSnapshot()
  let notifications = 0
  const unsubscribe = store.subscribe(() => notifications++)
  store.publish({ ...original })
  assert.equal(store.getSnapshot(), original)
  assert.equal(notifications, 0)
  store.publish({ ...original, rpm: 60, time: 1 })
  assert.equal(notifications, 1)
  unsubscribe()
  store.publish({ ...original, rpm: 70, time: 2 })
  assert.equal(notifications, 1)
})

test('wheel supports and cockpit brackets form a connected assembly, with forks outside the brake rotor', () => {
  const model = createMotorcycle(PROCEDURAL_EV)
  try {
    const record = (id: string) => model.records.find(item => item.part.name === id)!
    const touches = (a: string, b: string) => assert.ok(record(a).bounds.clone().expandByScalar(0.001).intersectsBox(record(b).bounds), `${a} must attach to ${b}`)
    for (const side of [-1, 1]) {
      const index = side === -1 ? 0 : 1
      touches('front-fixed-axle', `front-dropout-${index}`)
      touches(`front-axle-spacer-${side}`, 'front-hub')
      touches(`front-axle-spacer-${side}`, `front-dropout-${index}`)
      touches('hub-fixed-axle', `rear-dropout-${index}`)
      touches(`rear-axle-spacer-${side}`, `hub-bearing-${side}`)
      touches(`rear-axle-spacer-${side}`, `rear-dropout-${index}`)
      touches(`bar-riser-${side}`, `upper-yoke-${index}`)
      touches(`bar-riser-${side}`, 'handlebar')
      touches(`bar-end-tube-${side}`, `grip-${side}`)
      touches(`brake-lever-${side}`, `lever-pivot-${side}`)
      touches(`display-mount-${side}`, 'display-housing')
      touches(`mirror-arm-${side}`, `mirror-${side}`)
      const fork = record(`fork-lower-${index}`).bounds, disc = record('front-brake-disc').bounds
      assert.ok(side === -1 ? fork.max.z < -disc.max.z : fork.min.z > disc.max.z, 'fork must not pass through the rotating brake disc')
    }
    touches('front-spoke-carrier', 'front-hub')
    touches('front-spoke-carrier', 'front-spoke-0')
    touches('hub-stator-carrier', 'hub-stator-core')
    touches('hub-cover-1', 'hub-rotor-shell')
    touches('protection-backplate', 'contactor-case')
    for (const mount of ['protection-mount', 'protection-mount-rear', 'protection-mount-upper']) touches('protection-backplate', mount)
    for (const id of ['fuse-left','fuse-right','relay','resistor-left','resistor-right']) touches('protection-backplate', `protection-standoff-${id}`)
    touches('protection-standoff-fuse-left', 'fuse-holder')
    touches('protection-standoff-relay', 'precharge-relay')
    touches('protection-standoff-resistor-left', 'precharge-resistor')
    model.updatePresentation(0, 'protection', 'cutaway', true, true, null)
    assert.equal(record('protection-backplate').visible, true, 'isolation must retain the mounting plate')
    assert.equal(record('contactor-case').visible, false)
    model.updatePresentation(0, null, 'assembled', true, true, null)
    // Unit-cylinder batching must still land both ends on the authored mounts.
    for (const item of model.records) {
      if (item.part.shape.kind !== 'tube' || item.part.shape.points.length !== 2) continue
      const matrix = new THREE.Matrix4(); item.mesh.getMatrixAt(item.instance, matrix); matrix.premultiply(item.mesh.matrixWorld)
      const base = new THREE.Vector3(...item.part.position), rotation = new THREE.Euler(...item.part.rotation)
      const expected = item.part.shape.points.map(point => new THREE.Vector3(...point).applyEuler(rotation).add(base))
      for (const [index, y] of [-0.5, 0.5].entries()) assert.ok(new THREE.Vector3(0, y, 0).applyMatrix4(matrix).distanceTo(expected[index]!) < 1e-6, item.part.name)
    }
  } finally { model.dispose() }
})

test('sampled cable curves clear tires, body panels and major enclosures between connector ends', () => {
  const model = createMotorcycle(PROCEDURAL_EV)
  try {
    const names = ['pack-tray', 'pack-lid', 'pack-end--1', 'pack-end-1', 'pack-side--1', 'pack-side-1', 'inverter-cover', 'vcu-case', 'charger-case', 'dcdc-case', 'bms-case', 'protection-backplate']
    const obstacles = model.records.filter(item => names.includes(item.part.name))
    const panels = PROCEDURAL_EV.parts.filter(part => part.shape.kind === 'panel')
    function inside(x: number, y: number, polygon: [number, number][]) {
      let result = false
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const a = polygon[i]!, b = polygon[j]!
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) result = !result
      }
      return result
    }
    for (const part of PROCEDURAL_EV.parts) {
      if (!['wiring', 'bms', 'battery'].includes(part.systemGroup) || part.shape.kind !== 'tube') continue
      const spec = part.shape, curve = new THREE.CatmullRomCurve3(spec.points.map(point => new THREE.Vector3(...point)))
      const ends = [curve.getPoint(0), curve.getPoint(1)]
      const boxes = obstacles.map(item => ({ name: item.part.name, box: item.bounds.clone().expandByScalar(spec.radius) }))
      for (let i = 0; i <= 600; i++) {
        const point = curve.getPoint(i / 600)
        // Feedthroughs deliberately enter enclosures near their own endpoints.
        if (ends.every(end => end.distanceTo(point) > 0.04)) for (const item of boxes) assert.equal(item.box.containsPoint(point), false, `${part.name} crosses ${item.name}`)
        for (const [id, center] of Object.entries(WHEEL_CENTERS)) {
          const radial = Math.hypot(point.x - center[0], point.y - center[1])
          assert.ok(Math.hypot(radial - 0.246, point.z) > 0.058 + spec.radius, `${part.name} crosses ${id} tire`)
        }
        if (part.systemGroup !== 'wiring') continue
        for (const panel of panels) {
          if (panel.shape.kind !== 'panel') continue
          const local = point.clone().sub(new THREE.Vector3(...panel.position))
          const crosses = Math.abs(local.z) < panel.shape.depth / 2 + panel.shape.bevel + spec.radius && inside(local.x, local.y, panel.shape.profile)
          assert.equal(crosses, false, `${part.name} crosses ${panel.name}`)
        }
      }
    }
    const shaft = PROCEDURAL_EV.parts.find(part => part.name === 'hub-fixed-axle')!
    assert.equal(shaft.shape.kind, 'ring')
    if (shaft.shape.kind === 'ring') for (const route of PROCEDURAL_EV.routes.filter(route => route.id.startsWith('phase-'))) {
      const end = route.points.at(-1)!
      assert.ok(Math.hypot(end[0] - WHEEL_CENTERS.rear[0], end[1] - WHEEL_CENTERS.rear[1]) + 0.003 < shaft.shape.inner, 'phase cables must fit inside the fixed shaft bore')
    }
  } finally { model.dispose() }
})

test('protection module fits inside the frame above the battery and keeps its harness attached', () => {
  const model = createMotorcycle(PROCEDURAL_EV)
  try {
    const record = (name: string) => model.records.find(item => item.part.name === name)!
    const bounds = new THREE.Box3()
    model.records.filter(item => item.part.systemGroup === 'protection').forEach(item => bounds.union(item.bounds))
    assert.ok(bounds.min.z >= -0.122 && bounds.max.z <= 0.122, 'module must stay between the frame rails, away from the footpegs')
    assert.ok(bounds.min.y - record('pack-lid').bounds.max.y >= 0.012, 'leave clearance above the battery lid')
    assert.ok(record('rider-seat').bounds.min.y - bounds.max.y >= 0.015, 'module must stay below the seat')
    for (const name of ['pack-lid','inverter-cover','charger-case','rider-seat']) assert.equal(bounds.intersectsBox(record(name).bounds), false, `module intersects ${name}`)
    for (const [name, point] of [
      ['main-fuse',ATTACHMENTS.fuseInput], ['main-fuse',ATTACHMENTS.fuseOutput],
      ['contactor-terminal--1',ATTACHMENTS.contactorInput], ['contactor-terminal-1',ATTACHMENTS.contactorOutput],
      ['contactor-control-plug',ATTACHMENTS.contactorControl],
    ] as const) assert.ok(record(name).bounds.clone().expandByScalar(1e-6).containsPoint(new THREE.Vector3(...point)), `${name} connector must follow the installed module`)
  } finally { model.dispose() }
})

test('live overview uses the four lesson assemblies and routes child hits to the owning station', () => {
  const res = createMotorcycle(PROCEDURAL_EV)
  try {
    const display = res.enableLabModels()
    assert.equal(res.enableLabModels(), display)
    res.updatePresentation(1, null, 'exploded', true, true, null)
    res.root.updateMatrixWorld(true)
    assert.deepEqual(display.stations.map(s => s.id).sort(), ['battery','bms','inverter','motor'])
    const trayBounds: THREE.Box3[] = []
    for (const tray of res.overviewLayout) {
      const station = display.stations.find(s => s.id === tray.id)
      const box = station?.fit.bounds ?? tray.bounds
      assert.ok(Math.abs(box.min.y - 0.052) < 1e-6)
      assert.ok(box.min.x >= tray.center.x - .58 && box.max.x <= tray.center.x + .58)
      assert.ok(box.min.z >= tray.center.z - .483 && box.max.z <= tray.center.z + .483)
      assert.ok(trayBounds.every(other => !other.intersectsBox(box)))
      trayBounds.push(box)
      const records = res.records.filter(r => r.part.systemGroup === tray.id)
      if (station) {
        assert.ok(records.every(record => !record.visible))
        assert.ok(station.meshes.length > 0)
        station.meshes.forEach(({mesh}) => assert.equal(res.groupFor(mesh,0), tray.id))
      } else {
        for (const record of records) assert.equal(res.groupFor(record.mesh,record.instance),tray.id)
      }
    }
    assert.ok(display.root.getObjectByName('Hub Motor'))
    assert.ok(display.root.getObjectByName('Mid-Drive Motor'))
    const labels = display.stations.find(s=>s.id==='battery')!.meshes.flatMap(({mesh})=>mesh.userData.ids as string[])
    assert.equal(new Set(labels.filter(id=>/^G\d\d-[AB]$/.test(id))).size,16)
    const board = display.stations.find(s=>s.id==='bms')!
    assert.ok(board.meshes.some(({mesh})=>mesh.userData.ids.includes('AFE')))
    assert.equal(display.stations.find(s=>s.id==='inverter')!.meshes.filter(({mesh})=>mesh.name.includes('MOSFET ') && mesh.name.endsWith('-side')).length,6)
  } finally { res.dispose() }
})

test('view distance, shelf elevation and interrupted reassembly preserve part identity and installed transforms', () => {
  const res = createMotorcycle(PROCEDURAL_EV)
  try {
    const display=res.enableLabModels()
    const camera=new THREE.PerspectiveCamera(42,1,.01,40)
    const count=res.stats.parts
    const matrix=new THREE.Matrix4()
    const original=res.batches.map(mesh=>mesh.geometry)
    const steps=[1,.56,.27,.83,1,.3,0]
    for(const spread of steps){
      res.updatePresentation(spread,null,spread===0?'assembled':'exploded',true,true,null,spread)
      if(spread===0)break
      for(const distance of [30,5,1]) {
        camera.position.set(0,1,distance)
        res.detail(camera,680)
        assert.equal(res.stats.parts,count)
      }
    }
    assert.equal(display.root.visible,false)
    for (const r of res.records) {
      r.mesh.getMatrixAt(r.instance,matrix)
      assert.ok(matrix.elements.every((v,i)=>Math.abs(v-r.matrix.elements[i]!)<1e-6),r.part.name)
    }
    assert.ok(res.batches.every((mesh,i)=>mesh.geometry===original[i]))
    assert.equal(res.groupFor(display.stations[0]!.meshes[0]!.mesh,0),null)
  } finally { res.dispose() }
})

test('gallery highlights only the active subsystem and never mutate another model',()=>{
  const a=createMotorcycle(PROCEDURAL_EV), b=createMotorcycle(PROCEDURAL_EV)
  try {
    const board=(r:typeof a)=>[...r.enableLabModels().stations.find(s=>s.id==='bms')!.materials][0]!
    const target=board(a), independent=board(b)
    a.highlight('bms')
    assert.notEqual(target.emissive.getHex(),0)
    assert.equal(independent.emissive.getHex(),0)
    a.highlight('battery')
    assert.equal(target.emissive.getHex(),0)
    a.highlight(null)
  } finally { a.dispose(); b.dispose() }
})

test('LION installation keeps unscaled teaching parts, route endpoints and a clear step', () => {
  const model=createMotorcycle(LION_EV)
  try {
    const catalog=new Map(model.records.map(r=>[r.part.name,r]))
    assert.equal(catalog.size,LION_EV.parts.length)
    assert.deepEqual(LION_EV.routes.map(r=>r.id),PROCEDURAL_EV.routes.map(r=>r.id))
    assert.equal(model.overviewLayout.length,12)
    const step=new THREE.Box3(new THREE.Vector3(-.239,.39,-.203),new THREE.Vector3(-.045,.99,.203))
    for(const r of model.records) {
      const shape=r.part.shape
      if(shape.kind==='tube'){
        const curve=new THREE.CatmullRomCurve3(shape.points.map(p=>new THREE.Vector3(...p)))
        for(const p of curve.getPoints(48))assert.ok(!step.containsPoint(p.add(new THREE.Vector3(...r.part.position))),r.part.name)
      } else if(r.bounds.intersectsBox(step)) {
        const vertices=r.mesh.geometry.getAttribute('position')
        for(let i=0;i<vertices.count;i++)assert.ok(!step.containsPoint(new THREE.Vector3().fromBufferAttribute(vertices,i).applyMatrix4(r.matrix)),r.part.name)
      }
    }
    for(const r of LION_EV.routes){
      const shape=catalog.get('harness-'+r.id)!.part.shape
      assert.ok(shape.kind==='tube')
      assert.deepEqual(shape.points,r.points)
      for(const p of [r.points[0]!,r.points.at(-1)!]){
        const end=new THREE.Vector3(...p)
        assert.ok(model.records.some(r=>r.part.systemGroup!=='wiring'&&r.bounds.distanceToPoint(end)<.012),r.id)
      }
    }
    const cellParts=PROCEDURAL_EV.parts.filter(p=>['battery','bms','motor','inverter'].includes(p.systemGroup))
    for(const part of cellParts){
      assert.deepEqual(catalog.get(part.name)!.part.shape,part.shape,part.name)
      assert.deepEqual(catalog.get(part.name)!.part.rotation,part.rotation,part.name)
    }
    for(const [a,b] of [['charger-case','dcdc-case'],['protection-backplate','pack-lid'],['inverter-cover','dcdc-case'],['rear-tire','pack-tray']] as const) {
      assert.ok(!catalog.get(a)!.bounds.intersectsBox(catalog.get(b)!.bounds),a+' / '+b)
    }
    for(const id of ['front-tire','rear-tire','stand-foot-1','stand-foot--1'])assert.ok(Math.abs(catalog.get(id)!.bounds.min.y)<1e-6,id)
    assert.deepEqual(PROCEDURAL_EV.parts.find(p=>p.name==='pack-tray')!.position,[-.08,.36,0])
  }finally{model.dispose()}
})

test('LION exterior LOD preserves axle and part picking, hides internals and stays within draw budgets',()=>{
  const model=createMotorcycle(LION_EV,false,true)
  try {
    assert.ok(model.records.every(r=>r.part.exterior&&!/^cell-|^winding-|^bms-board/.test(r.part.name)))
    model.updatePresentation(0,null,'assembled',true,true,null)
    const camera=new THREE.PerspectiveCamera(42,1,.005,40)
    camera.position.set(-1.7,1.24,2.4)
    for(const [w,h,budget,calls] of [[356,430,80000,80],[1019,585,180000,130],[356,430,80000,80]] as const){
      model.roadDetail(camera,h,w)
      model.root.updateMatrixWorld(true)
      let draws=0,triangles=0
      model.root.traverseVisible(o=>{
        if(!(o instanceof THREE.Mesh))return
        draws++
        triangles+=(o instanceof THREE.InstancedMesh?o.count:1)*(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3
      })
      assert.ok(draws>1&&draws+8<=calls)
      assert.ok(triangles>15000&&triangles+12<=budget)
      for(const [origin,id] of [[[ -.85,.033,2],'front-tire'],[[.85,.033,2],'rear-tire'],[[.249,1.46,0],'rider-seat']] as const){
        const ray=new THREE.Raycaster(new THREE.Vector3(...origin),id==='rider-seat'?new THREE.Vector3(0,-1,0):new THREE.Vector3(0,0,-1))
        const hit=ray.intersectObject(model.root,true)[0]!
        assert.equal(model.partNameFor(hit.object,hit.instanceId),id)
      }
    }
  }finally{model.dispose()}
})

test('LION hinges, moving panels and wheel pivots return to their installed matrices after interruption',()=>{
  const model=createMotorcycle(LION_EV)
  try {
    const byId=(name:string)=>model.records.find(r=>r.part.name===name)!
    const matrix=(name:string)=>{const r=byId(name),m=new THREE.Matrix4();r.mesh.getMatrixAt(r.instance,m);return m}
    model.updatePresentation(0,null,'assembled',true,false,null)
    const ids=['front-tire','rear-tire','rider-seat','side-panel-1','headlight-case','hub-cover-1']
    const before=ids.map(matrix)
    for(let n=0;n<10;n++){
      model.updatePresentation(0,null,'cutaway',true,true,null)
      assert.ok(!byId('side-panel-1').visible && byId('rider-seat').visible)
      assert.ok(!matrix('rider-seat').equals(before[2]!))
      assert.ok(byId('bms-board').visible && byId('cell-1-1').visible)
      model.updatePresentation(.19,null,'exploded',true,false,null,0,.35)
      model.updatePresentation(1,null,'exploded',true,false,null)
      model.updatePresentation(.6,null,'assembled',true,false,null)
      model.updatePresentation(0,null,'assembled',true,false,null)
      assert.deepEqual(ids.map(matrix),before)
    }
  } finally {model.dispose()}
})
