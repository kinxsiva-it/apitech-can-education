import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { samplePath } from '../../shared/graphics/motionPath'
import { buildMotor, createMotorPool } from '../motor-library/motorGeometry'
import { CONTROLLER_POLE_PAIRS, controllerSample } from '../../../simulator/motor/controllerLesson'
import type { ControllerKind, ControllerStore } from '../../../simulator/motor/controllerLesson'

import { controllerUnit, phaseColors as colors } from './controllerUnit'

type Point = [number, number, number]
function createAssemblies(pairs: number) {
  const pool = createMotorPool(),
    root = new T.Group(),
    geometries: T.BufferGeometry[] = [],
    materials: T.Material[] = []
  root.name = 'Controller comparison'
  const box = new T.BoxGeometry(1, 1, 1),
    sphere = new T.SphereGeometry(1, 8, 6)
  geometries.push(box, sphere)
  const material = (color: string, metalness = 0.4) => {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness: 0.4 })
    materials.push(m)
    return m
  }
  const alloy = material('#899fa7', 0.8),
    dark = material('#1c2a33'),
    copper = material('#ba9159', 0.7),
    black = material('#202225'),
    blue = material('#6092b9')
  const assemblies = (['square', 'sine'] as const).map((kind, index) => {
    const group = new T.Group()
    group.name = kind
    group.position.x = index ? 0.85 : -0.85
    root.add(group)
    const block = (name: string, at: Point, size: Point, mat: T.MeshStandardMaterial) => {
      const mesh = new T.Mesh(box, mat)
      mesh.name = `${kind} / ${name}`
      mesh.position.set(...at)
      mesh.scale.set(...size)
      group.add(mesh)
      return mesh
    }
    const wire = (name: string, points: Point[], mat: T.MeshStandardMaterial, radius = 0.008) => {
      const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        geo = new T.TubeGeometry(curve, 24, radius, 5, false)
      geometries.push(geo)
      const mesh = new T.Mesh(geo, mat)
      mesh.name = `${kind} / ${name}`
      group.add(mesh)
      return curve
    }
    const motor = buildMotor('spm', pool, pairs)
    motor.root.position.set(0, 0.58, 0)
    motor.root.scale.setScalar(0.2)
    motor.setPresentation('cutaway')
    group.add(motor.root)
    block('Motor mount', [0, 0.12, 0], [0.36, 0.24, 0.23], alloy)
    const unit = controllerUnit(kind)
    group.add(unit.root)
    const { switches } = unit
    block('DC battery', [-0.5, 0.28, 0.56], [0.23, 0.45, 0.34], dark)
    block('Battery positive', [-0.5, 0.52, 0.48], [0.07, 0.035, 0.07], copper)
    block('Battery negative', [-0.5, 0.52, 0.65], [0.07, 0.035, 0.07], alloy)
    const paths = colors.map((color, phase) =>
      wire(
        `Motor Phase ${['U', 'V', 'W'][phase]}`,
        [
          [-0.17 + phase * 0.17, 0.21, 0.4],
          [-0.17 + phase * 0.17, 0.4, 0.34],
          [phase * 0.05 - 0.05, 0.58, 0.26],
        ],
        material(color),
        0.01,
      ),
    )
    paths.push(
      wire(
        'DC positive',
        [
          [-0.5, 0.52, 0.48],
          [-0.37, 0.54, 0.43],
          [-0.26, 0.23, 0.42],
        ],
        material('#cd795c'),
        0.012,
      ),
    )
    paths.push(
      wire(
        'DC negative',
        [
          [-0.26, 0.2, 0.8],
          [-0.39, 0.23, 0.89],
          [-0.5, 0.52, 0.65],
        ],
        black,
        0.012,
      ),
    )
    const hallPath = wire(
      'Hall feedback / thin signal cable',
      [
        [0.2, 0.56, 0.15],
        [0.35, 0.4, 0.31],
        [0.24, 0.22, 0.6],
      ],
      blue,
      0.006,
    )
    const phaseArcs = colors.map((color, i) => {
      const geo = new T.TorusGeometry(0.26, 0.008, 5, 16, Math.PI * 0.46)
      geometries.push(geo)
      const mat = material(color),
        arc = new T.Mesh(geo, mat)
      arc.position.set(0, 0.58, 0.29)
      arc.rotation.z = (i * Math.PI * 2) / 3
      arc.name = `${kind} / ${['U', 'V', 'W'][i]} current indicator`
      group.add(arc)
      return mat
    })
    const dotsMat = new T.MeshBasicMaterial({ toneMapped: false })
    materials.push(dotsMat)
    const dots = new T.InstancedMesh(sphere, dotsMat, 30)
    dots.frustumCulled = false
    dots.name = `${kind}-current-markers`
    group.add(dots)
    for (let path = 0; path < 6; path++)
      for (let i = 0; i < 5; i++)
        dots.setColorAt(
          path * 5 + i,
          new T.Color(path < 3 ? colors[path]! : path === 5 ? '#7aaddb' : '#f0d59a'),
        )
    return {
      kind: kind as ControllerKind,
      group,
      motor,
      unit,
      switches,
      phaseArcs,
      paths: [...paths, hallPath],
      dots,
    }
  })
  return {
    root,
    assemblies,
    dispose() {
      assemblies.forEach((a) => {
        a.unit.dispose()
        a.motor.dispose()
        a.dots.dispose()
      })
      pool.dispose()
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}

/* oxlint-disable react/immutability -- Mutations are confined to owned Three.js resources. */
export function ControllerAssembly({ store, orbit }: { store: ControllerStore; orbit: boolean }) {
  const pairs = useSyncExternalStore(store.subscribe, () => store.getSnapshot().settings.polePairs ?? CONTROLLER_POLE_PAIRS)
  const owned = useMemo(() => createAssemblies(pairs), [pairs]),
    dummy = useMemo(() => new T.Object3D(), [])
  const { invalidate, setFrameloop } = useThree()
  useEffect(() => () => owned.dispose(), [owned])
  useEffect(() => {
    let last: string | null = null
    const update = () => {
      const s = store.getFrame(),
        enabled = controllerSample('sine', s.angle, s.settings).enabled
      const mode =
        document.visibilityState === 'hidden'
          ? 'never'
          : orbit || (s.running && enabled)
            ? 'always'
            : 'demand'
      if (mode !== last) {
        last = mode
        setFrameloop(mode)
      }
      invalidate()
    }
    const unsub = store.subscribe(update)
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      unsub()
      document.removeEventListener('visibilitychange', update)
    }
  }, [store, orbit, invalidate, setFrameloop])
  useFrame((_, dt) => {
    if (document.visibilityState !== 'hidden') store.advance(Math.min(dt, 0.1))
    const s = store.getFrame()
    for (const scene of owned.assemblies) {
      const sample = controllerSample(scene.kind, s.angle, s.settings)
      // The SPM mesh starts with a red sector at 0°, whereas the cutaway
      // marks the centre of S at -120° electrical at the Hall 001 reference.
      scene.motor.update(s.rotation - (2 * Math.PI / 3 + 1.5 * Math.PI) / pairs, 'cutaway', dt, false)
      scene.switches.forEach(({ high, low }, phase) => {
        const duty = sample.duties[phase] ?? null
        high.emissive.copy(high.color)
        high.emissiveIntensity = duty === null ? 0 : duty * 0.7
        low.emissive.copy(low.color)
        low.emissiveIntensity =
          duty === null ? 0 : scene.kind === 'square' ? (duty === 0 ? 0.7 : 0) : (1 - duty!) * 0.7
        scene.phaseArcs[phase]!.emissive.copy(scene.phaseArcs[phase]!.color)
        scene.phaseArcs[phase]!.emissiveIntensity =
          sample.peakA > 0 ? (Math.abs(sample.currents[phase]!) / sample.peakA) * 0.9 : 0
      })
      scene.dots.visible = sample.enabled
      if (!sample.enabled) continue
      scene.paths.forEach((path, index) => {
        const a = index < 3 ? sample.currents[index]! : index === 5 ? 1 : sample.rms
        for (let i = 0; i < 5; i++) {
          const t = ((s.settings.reverse ? 2 * Math.PI - s.angle : s.angle) / (2 * Math.PI) + i / 5) % 1
          samplePath(path, a < 0 ? 1 - t : t, dummy.position)
          dummy.scale.setScalar(
            sample.enabled && (index === 5 || Math.abs(a) > 0.001)
              ? index === 5
                ? 0.005
                : 0.009
              : 0,
          )
          dummy.updateMatrix()
          scene.dots.setMatrixAt(index * 5 + i, dummy.matrix)
        }
      })
      scene.dots.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <primitive
      object={owned.root}
      dispose={null}
      onClick={(e: { delta: number; object: T.Object3D; stopPropagation(): void }) => {
        e.stopPropagation()
        if (e.delta > 4) return
        store.inspect(e.object.name || 'มอเตอร์ PM ตัวอย่าง · ใช้โครงสร้างเหมือนกันทั้งสองชุด')
      }}
    />
  )
}
/* oxlint-enable react/immutability */
