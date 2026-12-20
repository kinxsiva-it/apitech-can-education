import { SceneFloor } from '../shared/graphics/SceneFloor'
import { AdaptiveCanvas } from '../shared/graphics/AdaptiveCanvas'
import { useGraphicsLevel } from '../shared/graphics/contexts'
import { SceneLabel } from '../shared/graphics/SceneLabel'
import { Component, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  Environment,
  Lightformer,
  OrbitControls,
} from '@react-three/drei'
import type { OrbitControls as Controls } from 'three-stdlib'
import * as T from 'three'
import {
  advanceEngine,
  engineSample,
  wrap,
} from '../../simulator/engine/fourStroke'
import type {
  EngineClock,
  EngineSettings,
  EngineReadouts,
} from '../../simulator/engine/fourStroke'
import { createTeachingEngine } from './engineModel'
import { SENSORS } from './sensors'
import type { SensorId } from './sensors'

export type EngineView =
  'assembly' | 'front' | 'combustion' | 'timing' | 'fuel' | 'sensor'
export interface EngineSceneProps {
  settings: EngineSettings
  clock: RefObject<EngineClock>
  readouts: EngineReadouts
  playing: boolean
  playback: number
  revision: number
  cameraRevision: number
  cutaway: boolean
  labels: boolean
  selected: SensorId
  view: EngineView
  onSensor(id: SensorId): void
}
class EngineBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div className="mechanic-fallback" role="alert">
        <strong>เปิดพื้นที่ 3D ไม่สำเร็จ</strong>
        <span>
          ลองโหลดหน้าใหม่หรือตรวจการเปิดใช้ WebGL ข้อมูลจังหวะและเซนเซอร์ยังอ่านได้ด้านล่าง
        </span>
      </div>
    ) : (
      this.props.children
    )
  }
}
function EngineCamera({
  props,
  controls,
}: {
  props: EngineSceneProps
  controls: RefObject<Controls | null>
}) {
  const { camera, invalidate, size } = useThree(),
    destination = useRef<{ eye: T.Vector3; target: T.Vector3 } | null>(null)
  useEffect(() => {
    let target = new T.Vector3(-0.25, 1.55, 0),
      offset = new T.Vector3(5, 3.5, 10)
    if (props.view === 'front') offset.set(0, 0.2, 11)
    if (props.view === 'combustion') {
      target.set(0, 2.7, 0)
      offset.set(2, 1.3, 5)
    }
    if (props.view === 'timing') {
      target.set(0, 1.8, -0.5)
      offset.set(2.5, 0.8, -7.8)
    }
    if (props.view === 'fuel') {
      target.set(-1.8, 3.25, 0)
      offset.set(1.3, 1.5, 6.4)
    }
    if (props.view === 'sensor') {
      const sensor = SENSORS.find((s) => s.id === props.selected)!
      target.set(...sensor.position)
      offset.set(2, 1.1, 4.5)
    }
    if (size.width / Math.max(1, size.height) < 1.2) offset.multiplyScalar(1.3)
    destination.current = { target, eye: target.clone().add(offset) }
    invalidate()
  }, [
    props.view,
    props.selected,
    props.cameraRevision,
    size.width,
    size.height,
    invalidate,
  ])
  useEffect(() => {
    const control = controls.current,
      cancel = () => {
        destination.current = null
      }
    control?.addEventListener('start', cancel)
    return () => control?.removeEventListener('start', cancel)
  }, [controls])
  useFrame((_, dt) => {
    const goal = destination.current,
      control = controls.current
    if (!goal || !control) return
    const alpha = 1 - Math.exp(-5 * Math.min(dt, 0.1))
    camera.position.lerp(goal.eye, alpha)
    control.target.lerp(goal.target, alpha)
    control.update()
    if (
      camera.position.distanceTo(goal.eye) < 0.003 &&
      control.target.distanceTo(goal.target) < 0.003
    )
      destination.current = null
    else invalidate()
  })
  return null
}
/* oxlint-disable react/immutability -- Three.js resources and the explicitly shared imperative animation clock are mutable refs, not React state. */
function EngineWorld({ props }: { props: EngineSceneProps }) {
  const low = useGraphicsLevel() === 'low'
  const resources = useMemo(() => createTeachingEngine(), []),
    owned = useRef(resources),
    controls = useRef<Controls>(null)
  const publishTime = useRef(0),
    flash = useRef(0),
    lastAngle = useRef(props.clock.current.angle)
  const { invalidate, setFrameloop } = useThree()
  const [visible, setVisible] = useState(
    () => document.visibilityState !== 'hidden',
  )
  useEffect(() => () => resources.dispose(), [resources])
  useEffect(() => {
    const change = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  useEffect(() => {
    setFrameloop(!visible ? 'never' : props.playing ? 'always' : 'demand')
    if (visible) invalidate()
  }, [visible, props.playing, setFrameloop, invalidate])
  useEffect(() => {
    const sample = engineSample(props.clock.current.angle, props.settings)
    owned.current.update(
      sample,
      props.clock.current.physicalSeconds * 10,
      props.cutaway,
      props.selected,
    )
    props.readouts.publish(sample)
    lastAngle.current = sample.cycle
    flash.current = 0
    invalidate()
  }, [
    props.settings,
    props.clock,
    props.cutaway,
    props.selected,
    props.readouts,
    props.revision,
    props.playing,
    invalidate,
  ])
  useFrame((_, dt) => {
    props.clock.current = advanceEngine(
      props.clock.current,
      dt,
      props.settings.rpm,
      props.playing && visible,
      props.playback,
    )
    const sample = engineSample(props.clock.current.angle, props.settings),
      distance = wrap(sample.cycle - lastAngle.current)
    const previousFlash = flash.current > 0
    if (distance > 0 && wrap(sample.op.sparkDeg - lastAngle.current) < distance)
      flash.current = 0.075
    else flash.current = Math.max(0, flash.current - Math.min(0.1, dt))
    lastAngle.current = sample.cycle
    if (distance > 0 || previousFlash || flash.current > 0)
      owned.current.update(
        sample,
        props.clock.current.physicalSeconds * 10,
        props.cutaway,
        props.selected,
        sample.spark || flash.current > 0,
        low,
      )
    publishTime.current += dt
    if (publishTime.current >= (low ? 0.12 : 0.075) && props.playing && visible) {
      props.readouts.publish(sample)
      publishTime.current = 0
    }
  })
  return (
    <>
      <color attach="background" args={['#101d26']} />
      <fog attach="fog" args={['#101d26', 17, 35]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[-4, 7, 5]} intensity={3.1} color="#fff0d8" />
      <directionalLight position={[5, 3, -3]} intensity={2.1} color="#89c9ea" />
      <Environment frames={1} resolution={128}>
        <Lightformer
          position={[0, 7, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          intensity={3}
          scale={[8, 4, 1]}
        />
        <Lightformer
          position={[-5, 2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          intensity={2.5}
          scale={[3, 5, 1]}
        />
      </Environment>
      <primitive
        object={resources.root}
        dispose={null}
        onClick={(event: {
          delta: number
          object: T.Object3D
          instanceId?: number
          stopPropagation(): void
        }) => {
          if (event.delta > 4) return
          const id = resources.sensorFor(event.object, event.instanceId)
          if (id) {
            event.stopPropagation()
            props.onSensor(id)
          }
        }}
      />
      {props.labels &&
        SENSORS.map((sensor) => (
          <SceneLabel
            key={sensor.id}
            position={[
              sensor.position[0],
              sensor.position[1] + 0.24,
              sensor.position[2],
            ]}
            center
            zIndexRange={[15, 0]}
          >
            <button
              className={`mechanic-hotspot${props.selected === sensor.id ? ' is-selected' : ''}`}
              style={{ '--sensor': sensor.color } as CSSProperties}
              aria-label={`ดูตำแหน่ง ${sensor.code}`}
              onClick={() => props.onSensor(sensor.id)}
            >
              <i />
              {sensor.code}
            </button>
          </SceneLabel>
        ))}
      <SceneFloor height={-1.315}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.32, 0]}>
          <planeGeometry args={[45, 45]} />
          <meshStandardMaterial
            color="#172933"
            roughness={0.7}
            metalness={0.15}
          />
        </mesh>
        <gridHelper
          args={[24, 48, '#2b4857', '#1b333f']}
          position={[0, -1.315, 0]}
        />
      </SceneFloor>
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={2}
        maxDistance={24}
      />
      <EngineCamera props={props} controls={controls} />
    </>
  )
}
/* oxlint-enable react/immutability */
export default function EngineScene(props: EngineSceneProps) {
  return (
    <EngineBoundary>
      <AdaptiveCanvas
        maxDpr={1.25}
        camera={{ position: [5, 5, 12], fov: 40, near: 0.02, far: 60 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          localClippingEnabled: true,
          toneMapping: T.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        fallback={
          <div className="mechanic-fallback">อุปกรณ์นี้ไม่พร้อมแสดง WebGL</div>
        }
      >
        <EngineWorld props={props} />
      </AdaptiveCanvas>
    </EngineBoundary>
  )
}
