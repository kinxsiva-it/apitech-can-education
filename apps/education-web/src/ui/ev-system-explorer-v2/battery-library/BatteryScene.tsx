import { SceneFloor } from '../../shared/graphics/SceneFloor'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as Orbit } from 'three-stdlib'
import * as T from 'three'
import { buildBattery } from './batteryGeometry'
import type { BatteryView } from './batteryGeometry'
import { BATTERY_TYPES, batteryById } from './batteryTypes'
import type { BatteryPart, CellForm } from './batteryTypes'
import type { BalanceState } from '../../../simulator/battery/balancing'
import { CellInterior, PackModel } from './BatteryStudyScene'
import { PACK_DEFAULTS } from '../../../simulator/battery/packCalculator'
import type { PackInputs } from '../../../simulator/battery/packCalculator'
import { cellReadout, initialCellState } from '../../../simulator/battery/cellOperation'
import type { CellSettings, CellState } from '../../../simulator/battery/cellOperation'

import LabWorld from './lab/LabWorld'
import type { Lab } from './lab/useLab'

export interface BatterySceneProps {
  lab?: Lab
  labels: RefObject<Map<string, HTMLButtonElement>>
  display: 'gallery' | 'detail' | 'electrical' | 'compare' | 'operation' | 'packing'
  selected: string
  form: CellForm
  view: BatteryView
  state: BalanceState
  reset: number
  pack: PackInputs
  cellSettings?: CellSettings
  cellState: CellState
  cellPlaying?: boolean
  onPick(id: string, part: BatteryPart | null): void
}
// The shared perspective camera can still be zoomed in from the exploded vehicle view.
function resetStudyZoom(camera: T.Camera) {
  if (camera instanceof T.PerspectiveCamera && camera.zoom !== 1) {
    camera.zoom = 1
    camera.updateProjectionMatrix()
  }
}

function Camera({
  display,
  view,
  reset,
  pack,
}: Pick<BatterySceneProps, 'display' | 'view' | 'reset' | 'pack'>) {
  const { camera, size, invalidate } = useThree(),
    controls = useRef<Orbit>(null),
    goal = useRef<{ eye: T.Vector3; target: T.Vector3 } | null>(null)
  useEffect(() => {
    resetStudyZoom(camera)
    const gallery = display === 'gallery',
      exploded = view === 'exploded'
    const span =
      Math.max(Math.min(pack?.series ?? 23, 32), Math.min(pack?.parallel ?? 9, 16)) * 0.27 + 1
    const eye =
      display === 'packing'
        ? new T.Vector3(span * 0.55, span * 1.2, span * 1.4)
        : display === 'operation'
          ? new T.Vector3(2.3, 2.2, 7.4)
          : display === 'compare'
            ? new T.Vector3(1.2, 2.8, exploded ? 11.6 : 8.5)
            : gallery
              ? new T.Vector3(0.55, 14, 9)
              : new T.Vector3(3.7, 2.4, exploded ? 8.5 : 4.5)
    const aspect = size.width / Math.max(1, size.height)
    eye.multiplyScalar(Math.max(1, (gallery ? 1.07 : display === 'detail' ? 1 : 1.25) / aspect))
    eye.clampLength(2, 35)
    const target = new T.Vector3(0, display === 'operation' ? 0.5 : 0, 0)
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      camera.position.copy(eye)
      controls.current?.target.copy(target)
      controls.current?.update()
      goal.current = null
    } else goal.current = { eye, target }
    invalidate()
  }, [
    camera,
    size.width,
    size.height,
    display,
    view,
    reset,
    pack?.series,
    pack?.parallel,
    invalidate,
  ])
  useFrame((_, dt) => {
    if (!goal.current || !controls.current) return
    const { eye, target } = goal.current
    const alpha = 1 - Math.exp(-7 * Math.min(0.1, dt))
    camera.position.lerp(eye, alpha)
    controls.current.target.lerp(target, alpha)
    controls.current.update()
    if (camera.position.distanceTo(eye) + controls.current.target.distanceTo(target) < 0.002)
      goal.current = null
    else invalidate()
  })
  return (
    <OrbitControls
      onStart={() => {
        goal.current = null
      }}
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.12}
      minDistance={2}
      maxDistance={36}
    />
  )
}
function CellModel({
  id,
  form,
  view,
  position,
  onPick,
}: {
  id: string
  form: CellForm
  view: BatteryView
  position: [number, number, number]
  onPick: BatterySceneProps['onPick']
}) {
  const model = useMemo(() => buildBattery(batteryById(id), form, view), [id, form, view])
  const invalidate = useThree((state) => state.invalidate)
  const moving = useRef<{ mesh: T.Object3D; end: T.Vector3 }[]>([])
  useEffect(() => {
    if (view === 'exploded' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      moving.current = model.root.children.map((mesh) => {
        const end = mesh.position.clone()
        mesh.position.x = Math.abs(end.x) > 1 ? 0 : end.x
        mesh.position.y =
          Math.abs(end.y) > 1.5
            ? mesh.userData.part === 'separator'
              ? 0
              : Math.sign(end.y)
            : end.y
        if (mesh.userData.part === 'positive' || mesh.userData.part === 'negative')
          mesh.position.set(0, 0, end.z / 3)
        return { mesh, end }
      })
      invalidate()
    }
    return () => {
      moving.current = []
      model.dispose()
    }
  }, [model, view, invalidate])
  useFrame((_, dt) => {
    if (!moving.current.length) return
    const alpha = 1 - Math.exp(-6 * Math.min(dt, 0.1))
    let done = true
    for (const { mesh, end } of moving.current) {
      mesh.position.lerp(end, alpha)
      if (mesh.position.distanceTo(end) > 0.001) done = false
      else mesh.position.copy(end)
    }
    if (done) moving.current = []
    else invalidate()
  })
  return (
    <group
      position={position}
      onClick={(event) => {
        event.stopPropagation()
        if (event.delta > 4) return
        onPick(id, (event.object.userData.part as BatteryPart | undefined) ?? null)
      }}
    >
      <primitive object={model.root} dispose={null} />
    </group>
  )
}
function Labels({ elements }: { elements: RefObject<Map<string, HTMLButtonElement>> }) {
  const { camera, size } = useThree(),
    point = useMemo(() => new T.Vector3(), [])
  useFrame(() => {
    BATTERY_TYPES.forEach((type, i) => {
      const element = elements.current.get(type.id)
      if (!element) return
      point.set(((i % 3) - 1) * 3.1, -1.05, (Math.floor(i / 3) - 1) * 3 + 0.48).project(camera)
      element.style.transform = `translate(-50%, -50%) translate(${((point.x + 1) * size.width) / 2}px, ${((-point.y + 1) * size.height) / 2}px)`
      element.style.visibility =
        Math.abs(point.x) < 0.96 && Math.abs(point.y) < 0.88 && Math.abs(point.z) < 1
          ? 'visible'
          : 'hidden'
    })
  })
  return null
}
export default function BatteryScene(props: BatterySceneProps) {
  return props.lab ? <LabWorld lab={props.lab} /> : <StudyWorld {...props} />
}
function StudyWorld(props: BatterySceneProps) {
  const { setFrameloop, invalidate } = useThree()
  const floor =
    props.display === 'packing'
      ? -0.81
      : props.view === 'exploded' && ['detail', 'compare'].includes(props.display)
        ? -3.1
        : -1.08
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden')
  useEffect(() => {
    const change = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  const cellSettings: CellSettings = props.cellSettings ?? {
    chemistry: 'lfp',
    capacityAh: 4.8,
    cRate: 1,
    mode: 'discharge',
  }
  const cellState = props.cellState ?? initialCellState()
  const animate =
    props.display === 'operation' &&
    props.cellPlaying &&
    cellSettings.mode !== 'rest' &&
    cellReadout(cellSettings, cellState).currentA > 0
  useEffect(() => {
    setFrameloop(!visible ? 'never' : animate ? 'always' : 'demand')
    invalidate()
  }, [visible, animate, setFrameloop, invalidate])
  return (
    <>
      <color attach="background" args={['#101c24']} />
      <ambientLight intensity={0.38} />
      <hemisphereLight args={['#cbe4ef', '#314046', 0.7]} />
      <directionalLight position={[4, 7, 5]} intensity={3} />
      <directionalLight position={[-4, 2, -2]} intensity={1.8} />
      {props.display === 'operation' ? (
        <CellInterior
          settings={cellSettings}
          state={cellState}
          playing={!!props.cellPlaying && visible}
        />
      ) : props.display === 'packing' ? (
        <PackModel inputs={props.pack ?? PACK_DEFAULTS} />
      ) : props.display === 'compare' ? (
        <>
          {(['nmc', 'lfp'] as const).map((id, i) => (
            <CellModel
              key={id}
              id={id}
              form={props.form}
              view={props.view}
              position={[i === 0 ? -1.7 : 1.7, 0, 0]}
              onPick={props.onPick}
            />
          ))}
        </>
      ) : props.display === 'gallery' ? (
        BATTERY_TYPES.map((type, i) => (
          <CellModel
            key={type.id}
            id={type.id}
            form={type.form}
            view="cutaway"
            position={[((i % 3) - 1) * 3.1, 0, (Math.floor(i / 3) - 1) * 3]}
            onPick={props.onPick}
          />
        ))
      ) : (
        <CellModel
          id={props.selected}
          form={props.form}
          view={props.view}
          position={[0, 0, 0]}
          onPick={props.onPick}
        />
      )}
      <fog attach="fog" args={['#101c24', 36, 40]} />
      <SceneFloor height={floor}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floor - 0.008, 0]}>
          <planeGeometry args={[130, 130]} />
          <meshStandardMaterial color="#182a31" roughness={0.75} metalness={0.2} />
        </mesh>
        <gridHelper args={[64, 64, '#354851', '#243942']} position={[0, floor, 0]} />
      </SceneFloor>
      <Camera
        key={props.form}
        display={props.display}
        view={props.view}
        reset={props.reset}
        pack={props.pack}
      />
      {props.display === 'gallery' && <Labels elements={props.labels} />}
    </>
  )
}
