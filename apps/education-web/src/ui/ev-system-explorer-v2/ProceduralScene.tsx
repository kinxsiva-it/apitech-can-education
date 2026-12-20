import { PairLabelOrder } from './PairLabelOrder'
import { SceneFloor } from '../shared/graphics/SceneFloor'
import { AdaptiveCanvas } from '../shared/graphics/AdaptiveCanvas'
import { useGraphicsLevel } from '../shared/graphics/contexts'
import { SceneLabel } from '../shared/graphics/SceneLabel'
import { Component, memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ROW_RISE, TRAY_WIDTH, TRAY_DEPTH } from './explodedLayout'
import { assemblyLabel } from './model'
import type { Presentation, ProceduralModel } from './model'
import { frameScooter } from './lion/framing'
import { createMotorcycle } from './proceduralGeometry'
import type { MotorcycleResources } from './proceduralGeometry'
import { advanceMotion, initialMotion, relativePhases } from './motion'
import type { DriveMode, MotionState } from './motion'
import { FieldScene } from './magnetic-lab/FieldScene'
import type { FieldLab } from '../../simulator/motor/magneticLesson'
import { MotorPair } from './MotorPair'
import { advanceMotorLesson, createMotorParameterSets } from '../../simulator/motor/motorLesson'
import type { MotorInstallation, MotorParameterSets } from '../../simulator/motor/motorLesson'
import { INSTALLATION_X } from './motorInstallations'
import type { BmsStore } from '../../simulator/bms/bmsStore'
import BatteryScene from './battery-library/BatteryScene'
import type { BatterySceneProps } from './battery-library/BatteryScene'
import { BmsAssembly } from './bms/BmsAssembly'
import { ControllerAssembly } from './controller/ControllerAssembly'
import type { ControllerStore } from '../../simulator/motor/controllerLesson'

export type CameraView = 'hero' | 'top' | 'side'
export interface ExplorerSceneProps {
  model: ProceduralModel
  selected: string | null
  focus: string | null
  presentation: Presentation
  mode: DriveMode
  playing: boolean
  throttle: number
  playback: number
  power: boolean
  signals: boolean
  view: CameraView
  cameraRevision: number
  reset: number
  quality: 'auto' | 'balanced' | 'high'
  orbit: boolean
  motorParameters?: MotorParameterSets
  motorDetail?: MotorInstallation | null
  onMotorFocus?(id: MotorInstallation): void
  onMotorInspect?(name: string): void
  controllerStore?: ControllerStore
  fieldLab?: FieldLab | null
  batteryScene?: BatterySceneProps
  bmsStore?: BmsStore
  onSelect(name: string): void
  onOpenSubsystem(id: string): void
  onTelemetry(value: MotionState): void
}

class SceneBoundary extends Component<
  { children: ReactNode; onRetry(): void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div className="ev2-fallback" role="alert">
        <strong>เปิดพื้นที่ 3D ไม่สำเร็จ</strong>
        <p>ตรวจว่าอุปกรณ์เปิดใช้ WebGL แล้วลองอีกครั้ง</p>
        <button onClick={this.props.onRetry}>ลองอีกครั้ง</button>
      </div>
    ) : (
      this.props.children
    )
  }
}

// Mutations are confined to owned Three.js objects, never React state or props.
/* oxlint-disable react/immutability -- Mutable Three.js scene resources are intentionally updated through refs, outside React state. */
type Hit = { delta?: number; object: THREE.Object3D; instanceId?: number; stopPropagation(): void }
function tierHeight(view: CameraView, width: number) {
  if (view === 'side') return 1
  if (view === 'top') return 0
  return width < 560 ? 0.54 : 0.21
}
function Vehicle({
  resources,
  props,
  motion,
  rise,
  spread,
}: {
  resources: MotorcycleResources
  props: ExplorerSceneProps
  motion: RefObject<MotionState>
  rise: RefObject<number>
  spread: RefObject<number>
}) {
  const opening = useRef(0)
  const low = useGraphicsLevel() === 'low'
  const previousFocus = useRef(props.focus)
  const invalidate = useThree((state) => state.invalidate)
  const gallery = !props.focus && props.presentation === 'exploded'
  useLayoutEffect(() => {
    if (previousFocus.current !== props.focus) {
      opening.current = 0
      spread.current = gallery ? 1 : 0
      previousFocus.current = props.focus
    }
    if (gallery) resources.enableLabModels()
    if (props.focus) rise.current = 0
    resources.highlight(null)
    resources.updatePresentation(
      spread.current,
      props.focus,
      props.presentation,
      props.power,
      props.signals,
      props.selected,
      rise.current,
      opening.current,
    )
    invalidate()
  }, [
    gallery,
    props.focus,
    props.presentation,
    props.power,
    props.signals,
    props.selected,
    resources,
    rise,
    spread,
    invalidate,
  ])
  useFrame(({ camera, size }, delta) => {
    const target = props.presentation === 'exploded' ? 1 : 0
    const lift = gallery ? tierHeight(props.view, size.width) : 0
    const open = !props.focus && props.presentation === 'cutaway' ? 1 : 0
    if (open !== opening.current || spread.current !== target || lift !== rise.current) {
      const damp = (start: number, end: number) => {
        const next = THREE.MathUtils.damp(start, end, 6.3, Math.min(delta, 0.1))
        return Math.abs(end - next) < 0.001 ? end : next
      }
      opening.current = damp(opening.current, open)
      spread.current = damp(spread.current, target)
      rise.current = damp(rise.current, lift)
      resources.updatePresentation(
        spread.current,
        props.focus,
        props.presentation,
        props.power,
        props.signals,
        props.selected,
        rise.current,
        opening.current,
      )
      invalidate()
    }
    const pixels = size.height * (low ? 0.7 : 1)
    if (camera instanceof THREE.PerspectiveCamera)
      resources.roadDetail(camera, pixels, size.width)
    if (gallery && camera instanceof THREE.PerspectiveCamera) resources.detail(camera, pixels)
    if (!props.focus && props.presentation === 'assembled' && spread.current === 0) {
      resources.wheels.front.rotation.z = motion.current.angle
      resources.wheels.rear.rotation.z = motion.current.angle
      return
    }
    const angle =
      motion.current.angle -
      Math.atan2(Math.sin(motion.current.angle), Math.cos(motion.current.angle)) * spread.current
    resources.wheels.front.rotation.z = angle
    resources.wheels.rear.rotation.z = angle
    const phases = relativePhases(
      motion.current.angle,
      props.mode === 'charge' ? 0 : Math.min(1, motion.current.rpm / 100),
    )
    resources.phaseMaterials.forEach((material, phase) => {
      if (material) {
        material.emissive.set(phases[phase]! < 0 ? '#4c85bc' : '#d27f34')
        material.emissiveIntensity = Math.abs(phases[phase]!) * 0.4
      }
    })
  })
  return (
    <primitive
      object={resources.root}
      dispose={null}
      onPointerMove={gallery ? (event: Hit) => {
        const id = resources.groupFor(event.object, event.instanceId)
        if (id) {
          event.stopPropagation()
          resources.highlight(id)
          invalidate()
        }
      } : undefined}
      onPointerOut={gallery ? () => {
        resources.highlight(null)
        invalidate()
      } : undefined}
      onClick={(event: Hit) => {
        if ((event.delta ?? 0) > 4) return
        const name = resources.partNameFor(event.object, event.instanceId)
        const id = resources.groupFor(event.object, event.instanceId)
        if (name || id) event.stopPropagation()
        if (name) props.onSelect(name)
        else if (id) props.onOpenSubsystem(id)
      }}
    />
  )
}
/* oxlint-enable react/immutability */

function EnergyFlow({
  props,
  motion,
  spread,
}: {
  props: ExplorerSceneProps
  motion: RefObject<MotionState>
  spread: RefObject<number>
}) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const lastTime = useRef(-1),
    dirty = useRef(true)
  const paths = useMemo(
    () =>
      props.model.routes
        .filter(
          (route) =>
            route.modes.includes(props.mode === 'charge' ? 'charge' : 'drive') &&
            (route.kind === 'power' ? props.power : props.signals),
        )
        .map((route) => ({
          route,
          curve: new THREE.CatmullRomCurve3(
            route.points.map((point) => new THREE.Vector3(...point)),
          ),
        })),
    [props.model, props.mode, props.power, props.signals],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    dirty.current = true
    paths.forEach((path, index) => {
      const color = new THREE.Color(
        path.route.kind === 'signal'
          ? '#8ccdea'
          : props.mode === 'regen'
            ? '#8ce8b4'
            : props.mode === 'charge'
              ? '#ada6f5'
              : '#ffd18d',
      )
      for (let j = 0; j < 5; j++) mesh.current?.setColorAt(index * 5 + j, color)
    })
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [paths, props.mode])
  useFrame(() => {
    // Markers use fixed vehicle coordinates and must wait for the loom to dock.
    const installed =
      !props.focus &&
      (props.model.axles ? props.presentation === 'cutaway' : props.presentation !== 'exploded') &&
      spread.current === 0
    if (mesh.current) mesh.current.visible = installed
    if (!installed || (!dirty.current && lastTime.current === motion.current.time)) return
    dirty.current = false
    lastTime.current = motion.current.time
    paths.forEach((path, i) => {
      const active =
        props.mode === 'charge' || path.route.kind === 'signal' || motion.current.rpm > 0.5
      for (let j = 0; j < 5; j++) {
        let t =
          ((path.route.kind === 'power' ? motion.current.travel : motion.current.time * 0.3) +
            j / 5) %
          1
        if (props.mode === 'regen' && path.route.kind === 'power') t = 1 - t
        path.curve.getPointAt(t, dummy.position)
        dummy.scale.setScalar(
          active ? (path.route.kind === 'power' ? 0.007 : 0.004) * (1 - j * 0.1) : 0,
        )
        dummy.updateMatrix()
        mesh.current?.setMatrixAt(i * 5 + j, dummy.matrix)
      }
    })
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      key={paths.map((path) => path.route.id).join(':')}
      ref={mesh}
      args={[undefined, undefined, paths.length * 5]}
      frustumCulled={false}
      visible={!props.focus && props.presentation !== 'exploded'}
    >
      <sphereGeometry args={[1, 8, 6]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}

function Camera({
  props,
  controls,
  resources,
  autoRotate,
}: {
  props: ExplorerSceneProps
  controls: RefObject<OrbitControlsImpl | null>
  resources: MotorcycleResources
  autoRotate: boolean
}) {
  const { camera, size, invalidate } = useThree()
  const resourceRef = useRef(resources)
  const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 42
  useEffect(() => {
    resourceRef.current = resources
  }, [resources])
  const destination = useRef<{ eye: THREE.Vector3; target: THREE.Vector3; zoom: number } | null>(
    null,
  )
  useEffect(() => {
    const resources = resourceRef.current
    const box = new THREE.Box3(),
      shift = new THREE.Vector3()
    const gallery = props.presentation === 'exploded' && !props.focus
    for (const record of resources.records) {
      if (props.focus && record.part.systemGroup !== props.focus) continue
      if (props.presentation === 'cutaway' && record.part.cover) continue
      shift.set(0, 0, 0)
      if (gallery) box.union(record.overviewBounds)
      else {
        if (props.presentation === 'exploded') shift.set(...record.part.explode)
        box.union(record.bounds.clone().translate(shift))
      }
    }
    if (props.focus === 'motor') {
      const x = props.motorDetail ? INSTALLATION_X[props.motorDetail] : 0
      box.set(
        new THREE.Vector3(
          props.motorDetail ? x - 0.43 : -1.07,
          0.02,
          props.presentation === 'exploded' ? -0.74 : -0.26,
        ),
        new THREE.Vector3(props.motorDetail ? x + 0.62 : 1.27, 0.9, 0.95),
      )
    }
    if (props.focus === 'inverter')
      box.set(new THREE.Vector3(-1.56, 0.02, -0.4), new THREE.Vector3(1.28, 1.02, 1.03))
    if (props.focus === 'bms')
      box.set(new THREE.Vector3(-1.3, 0.02, -0.8), new THREE.Vector3(2.04, 1.25, 0.85))
    if (gallery) {
      box.makeEmpty()
      for (const tray of resources.overviewLayout) {
        const base = tray.center.clone()
        base.y += tierHeight(props.view, size.width) * ROW_RISE * Math.floor((tray.number - 1) / 4)
        box.expandByPoint(base.clone().add(new THREE.Vector3(-TRAY_WIDTH / 2, 0, -TRAY_DEPTH / 2)))
        box.expandByPoint(base.clone().add(new THREE.Vector3(TRAY_WIDTH / 2, 0.48, TRAY_DEPTH / 2)))
      }
    }
    if (box.isEmpty()) box.set(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5))
    const target = box.getCenter(new THREE.Vector3())
    const installed = !!props.model.axles && !gallery && !props.focus
    const direction =
      props.view === 'top'
        ? new THREE.Vector3(0, 1, 0.001)
        : props.view === 'side'
          ? new THREE.Vector3(0, 0.12, 1)
          : installed
            ? props.presentation === 'cutaway'
              ? new THREE.Vector3(0.42, 0.37, 1)
              : new THREE.Vector3(-0.72, 0.145, 1)
            : gallery
              ? new THREE.Vector3(0.05, 1.11, 1)
              : props.focus === 'bms' || props.focus === 'inverter'
                ? new THREE.Vector3(0.25, 0.7, 1)
                : new THREE.Vector3(props.focus === 'motor' ? 0.18 : 0.65, 0.38, 1)
    direction.normalize()
    const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize(),
      up = direction.clone().cross(right)
    const zoom = gallery
      ? 2.8
      : installed
        ? props.view === 'hero' && !props.focus && props.presentation === 'assembled'
          ? 1.1
          : 1.32
        : 1
    const tanY = Math.tan((fov * Math.PI) / 360) / zoom
    const tanX = tanY * Math.max(0.2, size.width / Math.max(1, size.height))
    let distance = 0.2
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          const point = new THREE.Vector3(x, y, z).sub(target),
            depth = point.dot(direction)
          distance = Math.max(
            distance,
            depth + Math.abs(point.dot(right)) / tanX,
            depth + Math.abs(point.dot(up)) / tanY,
          )
        }
    distance *= gallery
      ? props.view === 'top'
        ? 1.3
        : props.view === 'hero' && size.width > 560
          ? 1.108
          : 1.065
      : 1.16
    // Leave room for the two label and camera rows on wide comparison views.
    const paired = (props.focus === 'motor' && !props.motorDetail) || props.focus === 'inverter'
    if (paired && size.width > 600) {
      distance *= 1.05
      target.addScaledVector(up, -distance * tanY * 0.1)
    }
    if (gallery)
      target.addScaledVector(
        up,
        props.view === 'top' ? 0.012 : props.view === 'hero' && size.width > 560 ? -0.115 : -0.065,
      )
    if (installed) {
      const frame = frameScooter(
        resources,
        direction,
        right,
        up,
        tanX,
        tanY,
        size.width,
        size.height,
        props.presentation === 'cutaway',
      )
      // Leave room for the wider side profile as the overview orbits on narrow screens.
      distance = props.view === 'hero' && size.width < 625 ? frame.distance * 1.18 : frame.distance
      target.copy(frame.target)
    }
    destination.current = {
      target,
      zoom,
      eye: target.clone().addScaledVector(direction.normalize(), distance),
    }
    invalidate()
  }, [
    props.view,
    props.cameraRevision,
    props.reset,
    props.focus,
    props.motorDetail,
    props.model.axles,
    props.presentation,
    size.width,
    size.height,
    fov,
    invalidate,
  ])
  useEffect(() => {
    const control = controls.current
    const cancel = () => {
      destination.current = null
    }
    control?.addEventListener('start', cancel)
    return () => {
      control?.removeEventListener('start', cancel)
    }
  }, [controls])
  useFrame(({ camera }, dt) => {
    const goal = destination.current
    const control = controls.current
    if (!control) return
    // OrbitControls handles pointer gestures and resumes rotation when the camera settles.
    // oxlint-disable-next-line react/immutability -- OrbitControls is an imperative Three.js object.
    control.autoRotate = autoRotate && goal === null
    if (!goal) return
    const alpha = 1 - Math.exp(-5 * Math.min(dt, 0.1))
    const near = goal.zoom > 1 ? 0.045 : 0.005
    if (camera.zoom !== goal.zoom || camera.near !== near) {
      camera.near = near
      camera.zoom = THREE.MathUtils.lerp(camera.zoom, goal.zoom, alpha)
      if (Math.abs(camera.zoom - goal.zoom) < 0.001) camera.zoom = goal.zoom
      camera.updateProjectionMatrix()
    }
    camera.position.lerp(goal.eye, alpha)
    control.target.lerp(goal.target, alpha)
    control.update()
    if (
      camera.zoom === goal.zoom &&
      camera.position.distanceTo(goal.eye) < 0.001 &&
      control.target.distanceTo(goal.target) < 0.001
    )
      destination.current = null
    else invalidate()
  })
  return null
}

function SubsystemTrays({
  props,
  resources,
  rise,
}: {
  props: ExplorerSceneProps
  resources: MotorcycleResources
  rise: RefObject<number>
}) {
  const { size, invalidate } = useThree()
  const rowGroups = useRef<(THREE.Group | null)[]>([])
  const labels = useRef<(HTMLButtonElement | null)[]>([])
  const shade = useMemo(() => contactTexture(), [])
  useEffect(() => () => shade.dispose(), [shade])
  const geometry = useMemo(() => new RoundedBoxGeometry(TRAY_WIDTH, 0.047, TRAY_DEPTH, 2, 0.02), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  const [active, setActive] = useState<string | null>(null)
  const hover = (id: string | null) => {
    setActive(id)
    resources.highlight(id)
    invalidate()
  }
  const px = Math.min(size.width * 0.195, size.height * (props.view === 'top' ? 0.232 : 0.272), 200)
  useFrame(({ camera }) => {
    const focal = size.height * 0.5 * camera.projectionMatrix.elements[5]!
    rowGroups.current.forEach((group, i) => {
      if (!group) return
      group.position.y = rise.current * ROW_RISE * Math.floor(i / 4)
      // SceneLabel projects the label before the render pass. Publish shelf elevation
      // even if a quality change rebuilds the tray while the camera is idle.
      group.updateWorldMatrix(true, false)
      const label = labels.current[i]
      if (label) {
        const projected = focal / Math.max(0.01, group.position.distanceTo(camera.position))
        const width = Math.min(px, Math.floor(projected * 1.05))
        if (label.style.width !== width + 'px') label.style.width = width + 'px'
      }
    })
  }, -0.5)
  return (
    <group>
      {resources.overviewLayout.map((tray, i) => {
        const hot = active === tray.id
        return (
          <group
            key={tray.id}
            ref={(group) => {
              rowGroups.current[i] = group
            }}
            position={tray.center}
            name={'tray-' + tray.id}
          >
            <mesh
              position={[0, 0.028, 0]}
              geometry={geometry}
              onClick={(event) => {
                event.stopPropagation()
                if (event.delta <= 4) props.onOpenSubsystem(tray.id)
              }}
              onPointerMove={(event) => {
                event.stopPropagation()
                hover(tray.id)
              }}
              onPointerOut={() => hover(null)}
              receiveShadow
            >
              <meshStandardMaterial
                color={hot ? '#37545a' : '#293e47'}
                roughness={0.62}
                metalness={0.28}
              />
            </mesh>
            <mesh position={[0, 0.053, 0.002]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => {}}>
              <planeGeometry args={[1.13, 0.78]} />
              <meshBasicMaterial map={shade} transparent opacity={0.84} depthWrite={false} />
            </mesh>
            {tray.id === 'controls' && (
              <group
                name="Cockpit display stand"
                onClick={(e) => {
                  e.stopPropagation()
                  if (e.delta <= 4) props.onOpenSubsystem(tray.id)
                }}
              >
                {[-1, 1].map((side) => (
                  <mesh key={side} position={[side * 0.06, 0.179, -0.021]}>
                    <cylinderGeometry args={[0.012, 0.017, 0.255, 16]} />
                    <meshStandardMaterial color="#34434b" roughness={0.42} metalness={0.67} />
                  </mesh>
                ))}
                <mesh position={[0, 0.117, -0.184]}>
                  <boxGeometry args={[0.12, 0.132, 0.021]} />
                  <meshStandardMaterial color="#263640" roughness={0.54} metalness={0.5} />
                </mesh>
              </group>
            )}
            <SceneLabel
              position={[0, props.view === 'side' ? -0.033 : 0.056, 0.401]}
              center
              zIndexRange={[2, 1]}
            >
              <button
                ref={(button) => {
                  labels.current[i] = button
                }}
                className="ev2-tray-label"
                style={{ width: px, fontSize: Math.min(12, Math.max(8, px * 0.07)) }}
                title={assemblyLabel(tray.id)}
                aria-label={`สำรวจ${assemblyLabel(tray.id)}`}
                onPointerEnter={() => hover(tray.id)}
                onPointerLeave={() => hover(null)}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation()
                  props.onOpenSubsystem(tray.id)
                }}
              >
                <span>{String(tray.number).padStart(2, '0')}</span>
                <strong>{assemblyLabel(tray.id)}</strong>
                <i>↗</i>
              </button>
            </SceneLabel>
          </group>
        )
      })}
    </group>
  )
}

function contactTexture() {
  const size = 64,
    pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const r = ((x / (size - 1) - 0.5) ** 2 + (y / (size - 1) - 0.5) ** 2) * 4
      pixels.set(
        [0, 0, 0, Math.round(Math.max(0, Math.exp(-r * 4) - Math.exp(-4)) * 200)],
        (y * size + x) * 4,
      )
    }
  const result = new THREE.DataTexture(pixels, size, size)
  result.needsUpdate = true
  return result
}

function ContactShade() {
  const texture = useMemo(() => contactTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <>
      {(
        [
          [-0.85, 0.4, 0.23, 0],
          [0.85, 0.4, 0.23, 0],
          [0, 2.48, 0.89, 0],
          [0.4, 0.19, 0.15, 0.17],
          [0.4, 0.19, 0.15, -0.17],
        ] as const
      ).map(([x, width, depth, z], i) => (
        <mesh key={i} position={[x, -0.003, z]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => {}}>
          <planeGeometry args={[width, depth]} />
          <meshBasicMaterial
            map={texture}
            transparent
            opacity={i === 2 ? 0.4 : 0.8}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  )
}

// Drei captures the cube map again when the Environment children change identity.
const StudioLighting = memo(function StudioLighting({ motor }: { motor: boolean }) {
  return (
    <Environment resolution={128} frames={1}>
      {!motor && (
        <>
          <Lightformer
            intensity={4.1}
            color="#f5f8ff"
            position={[-2.1, 1.9, 2]}
            rotation={[0, -0.78, 0.22]}
            scale={[0.38, 3.3, 1]}
          />
          <Lightformer
            intensity={2.5}
            color="#d8e3ff"
            position={[0.45, 0.8, 3]}
            rotation={[0, 0.13, -0.1]}
            scale={[3.6, 0.32, 1]}
          />
          <Lightformer
            intensity={3.5}
            position={[-1.8, 1.4, -2]}
            rotation={[0, Math.PI + 0.7, 0.12]}
            scale={[0.56, 3.1, 1]}
          />
        </>
      )}
      {motor && (
        <>
          <Lightformer
            intensity={0.88}
            color="#fff2dc"
            position={[-0.86, 0.49, 3]}
            rotation={[0, -0.24, 0]}
            scale={[1.41, 2.4, 1]}
          />
          <Lightformer
            intensity={1.75}
            position={[-2.2, 1.9, 3]}
            rotation={[0, -0.52, 0]}
            scale={[1.18, 3.6, 1]}
          />
          <Lightformer
            intensity={2.1}
            color="#ebf3ff"
            position={[2, 0.7, 2]}
            rotation={[0, 0.65, 0]}
            scale={[0.57, 5, 1]}
          />
          <Lightformer
            intensity={0.38}
            position={[0, -1.9, 2]}
            rotation={[-0.69, 0, 0]}
            scale={[6, 1.8, 1]}
          />
          <Lightformer
            intensity={1.45}
            position={[0, 2, -3]}
            rotation={[0.6, 0, 0]}
            scale={[4, 2, 1]}
          />
        </>
      )}
      <Lightformer
        intensity={3}
        position={[0, 3, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[5, 2, 1]}
      />
      <Lightformer
        intensity={2}
        color="#c5e9f6"
        position={[-3, 1, 1]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[1, 3, 1]}
      />
      <Lightformer
        intensity={1.5}
        color="#ffe4bf"
        position={[3, 1, -1]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[2, 2, 1]}
      />
    </Environment>
  )
})

function World({ props }: { props: ExplorerSceneProps }) {
  const gallery = !props.focus && props.presentation === 'exploded'
  // The first paint only needs road geometry. Idle work warms the detailed
  // installation without changing the camera or mounting a second vehicle.
  const [prepared, setPrepared] = useState(false)
  const inspecting = !!props.focus || props.presentation !== 'assembled'
  useEffect(() => {
    if (prepared) return
    const warm = () => setPrepared(true)
    if (inspecting) {
      const id = requestAnimationFrame(warm)
      return () => cancelAnimationFrame(id)
    }
    if (navigator.hardwareConcurrency <= 4) return
    let idle: number | undefined
    const id = window.setTimeout(() => {
      if (window.requestIdleCallback) idle = window.requestIdleCallback(warm)
      else warm()
    }, 1800)
    return () => {
      window.clearTimeout(id)
      if (idle !== undefined) window.cancelIdleCallback(idle)
    }
  }, [prepared, inspecting])
  const shell = !!props.model.axles && !prepared && !inspecting
  const resources = useMemo(
    () => createMotorcycle(props.model, props.quality === 'high', shell),
    [props.model, props.quality, shell],
  )
  useEffect(() => () => resources.dispose(), [resources])
  const { setFrameloop, invalidate, gl, camera, scene } = useThree()
  const warmed = useRef<MotorcycleResources | null>(null)
  useEffect(() => {
    if (
      warmed.current === resources ||
      shell ||
      inspecting ||
      !props.model.axles ||
      !window.requestIdleCallback ||
      navigator.hardwareConcurrency <= 4
    )
      return
    let idle = 0,
      active = true
    const next = () => {
      if (!active) return
      const exhibit = resources.prepareStep()
      if (!exhibit) {
        idle = window.requestIdleCallback(next)
        return
      }
      if (!gl.getContext().isContextLost()) {
        warmed.current = resources
        void gl.compileAsync(resources.root, camera, scene)
      }
    }
    idle = window.requestIdleCallback(next)
    return () => {
      active = false
      window.cancelIdleCallback(idle)
    }
  }, [camera, gl, scene, shell, inspecting, props.model.axles, resources])
  const shadowMap = useThree((state) => state.gl.shadowMap)
  const shadowMapRef = useRef(shadowMap)
  const motion = useRef(initialMotion()),
    publish = useRef(0),
    controls = useRef<OrbitControlsImpl>(null)
  const motorMotions = useRef<Record<MotorInstallation, MotionState>>({
    hub: initialMotion(),
    mid: initialMotion(),
  })
  const fallbackMotorParameters = useMemo(() => createMotorParameterSets(), [])
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden')
  useEffect(() => {
    const change = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  useEffect(() => {
    if (props.fieldLab || props.batteryScene || props.focus === 'bms' || props.focus === 'inverter') return
    setFrameloop(
      !visible
        ? 'never'
        : (props.playing && props.presentation !== 'exploded') || props.orbit
          ? 'always'
          : 'demand',
    )
    if (visible) invalidate()
  }, [
    visible,
    props.playing,
    props.presentation,
    props.orbit,
    props.focus,
    props.batteryScene,
    props.fieldLab,
    setFrameloop,
    invalidate,
  ])
  useEffect(() => {
    shadowMapRef.current.autoUpdate = false
    shadowMapRef.current.needsUpdate = true
  }, [resources, props.focus, props.presentation])
  const { reset, onTelemetry } = props
  const shadowTime = useRef(0),
    rise = useRef(0),
    spread = useRef(0)
  useEffect(() => {
    motion.current = initialMotion()
    motorMotions.current = { hub: initialMotion(), mid: initialMotion() }
    onTelemetry(motion.current)
  }, [reset, onTelemetry])
  useEffect(() => {
    onTelemetry(
      props.focus === 'motor'
        ? { ...motorMotions.current[props.motorDetail ?? 'hub'] }
        : { ...motion.current },
    )
  }, [props.focus, props.motorDetail, onTelemetry])
  useFrame((_, delta) => {
    if (props.fieldLab || props.batteryScene || props.focus === 'bms' || props.focus === 'inverter') return
    const animate = props.playing && visible && props.presentation !== 'exploded'
    if (props.focus === 'motor') {
      for (const id of ['hub', 'mid'] as const)
        motorMotions.current[id] = advanceMotorLesson(
          motorMotions.current[id],
          delta,
          props.mode,
          (props.motorParameters ?? fallbackMotorParameters)[id],
          animate,
          props.playback,
        )
    } else
      motion.current = advanceMotion(
        motion.current,
        delta,
        props.mode,
        props.throttle,
        animate,
        props.playback,
      )
    publish.current += delta
    if (publish.current >= 0.2) {
      onTelemetry({
        ...(props.focus === 'motor'
          ? motorMotions.current[props.motorDetail ?? 'hub']
          : motion.current),
      })
      publish.current = 0
    }
    shadowTime.current += delta
    if (props.quality === 'high' && (props.focus === 'motor' || shadowTime.current >= 0.12)) {
      shadowMapRef.current.needsUpdate = true
      shadowTime.current = 0
    }
  }, -1)
  if (props.fieldLab) return <FieldScene lab={props.fieldLab} view={props.view} revision={props.cameraRevision} />
  if (props.focus === 'bms' && props.bmsStore)
    return (
      <BmsAssembly
        store={props.bmsStore}
        view={props.view}
        orbit={props.orbit}
        reset={props.cameraRevision}
      />
    )
  if (props.batteryScene) return <BatteryScene {...props.batteryScene} />
  return (
    <>
      <color attach="background" args={['#101a20']} />
      <fog attach="fog" args={['#101a20', gallery ? 28 : 5, gallery ? 39 : 12]} />
      <ambientLight intensity={props.focus === 'motor' ? 0.27 : gallery ? 0.77 : 0.58} />
      {/* Keep the same light count while opening the trays so compiled programs remain reusable. */}
      {!props.focus && (
        <hemisphereLight intensity={gallery ? 0 : 0.75} color="#e0ecff" groundColor="#acb3c2" />
      )}
      {props.focus === 'motor' && (
        <directionalLight position={[2, 0.62, 3]} intensity={0.59} color="#e4f3ff" />
      )}
      <directionalLight
        position={[-1.5, 3, 2]}
        intensity={gallery ? 2.1 : 3}
        color={props.focus || gallery ? '#fff0da' : '#fffbf8'}
        castShadow={props.quality === 'high'}
        shadow-mapSize={gallery || props.focus === 'motor' ? [2048, 2048] : [1024, 1024]}
        shadow-camera-left={gallery ? -3.4 : -2}
        shadow-camera-right={gallery ? 3.4 : 2}
        shadow-camera-top={gallery ? 3.4 : 2}
        shadow-camera-bottom={gallery ? -3.4 : -2}
        shadow-camera-near={0.1}
        shadow-camera-far={8}
        shadow-bias={-0.00015}
        shadow-normalBias={0.002}
      />
      <directionalLight position={[2, 1.8, -2]} intensity={1.8} color="#9dcdd6" />

      {props.focus !== 'inverter' && props.focus !== 'motor' && props.focus !== 'bms' && (
        <Vehicle spread={spread} rise={rise} resources={resources} props={props} motion={motion} />
      )}
      <EnergyFlow spread={spread} props={props} motion={motion} />
      {props.focus === 'inverter' && props.controllerStore && (
        <ControllerAssembly store={props.controllerStore} orbit={props.orbit} />
      )}
      {props.focus === 'motor' && (
        <MotorPair
          high={props.quality === 'high'}
          motions={motorMotions}
          parameters={props.motorParameters ?? fallbackMotorParameters}
          detail={props.motorDetail ?? null}
          presentation={props.presentation}
          mode={props.mode}
          showCurrent={props.power}
          onFocus={props.onMotorFocus}
          onInspect={props.onMotorInspect}
        />
      )}
      {gallery && <SubsystemTrays rise={rise} resources={resources} props={props} />}
      <SceneFloor height={-0.005}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.006, 0]}
          receiveShadow
          visible={!gallery}
        >
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial
            color={gallery ? '#111e26' : props.focus ? '#1b292f' : '#121c24'}
            roughness={0.7}
            metalness={0.15}
          />
        </mesh>
        {!gallery &&
          props.focus !== 'inverter' &&
          props.focus !== 'motor' &&
          props.focus !== 'bms' && <ContactShade />}
        {!gallery && <gridHelper args={[10, 60, '#263a3f', '#28393d']} position={[0, -0.005, 0]} />}
      </SceneFloor>
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        autoRotateSpeed={0.35}
        minDistance={0.12}
        maxDistance={32}
      />
      <Camera props={props} controls={controls} resources={resources} autoRotate={props.orbit && visible} />
    </>
  )
}

export default function ProceduralScene(props: ExplorerSceneProps) {
  const [retry, setRetry] = useState(0)
  return (
    <SceneBoundary key={retry} onRetry={() => setRetry((value) => value + 1)}>
      <AdaptiveCanvas
        shadows={props.quality === 'high'}
        quality={props.quality}
        camera={{ position: [-1.93, 1.17, 2.53], fov: 42, near: 0.005, far: 40 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1,
        }}
        fallback={
          <div className="ev2-fallback" role="alert">
            อุปกรณ์นี้ไม่พร้อมแสดง WebGL
          </div>
        }
      >
        <StudioLighting
          motor={props.focus === 'motor'}
        />
        <World props={props} />
        {((props.focus === 'motor' && !props.motorDetail) ||
          props.focus === 'inverter' ||
          props.batteryScene?.display === 'compare') && <PairLabelOrder />}
      </AdaptiveCanvas>
    </SceneBoundary>
  )
}
