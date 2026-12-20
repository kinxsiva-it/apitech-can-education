import { PairLabelOrder } from '../PairLabelOrder'
import { SceneFloor } from '../../shared/graphics/SceneFloor'
import { AdaptiveCanvas } from '../../shared/graphics/AdaptiveCanvas'
import { Component, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import type { OrbitControls as Orbit } from 'three-stdlib'
import * as T from 'three'
import { buildMotor, createMotorPool } from './motorGeometry'
import type { MotorPresentation } from './motorGeometry'
import { MOTOR_TYPES, motorById } from './motorTypes'
import type { MotorId, MotorPart } from './motorTypes'

export interface MotorSceneProps {
  display: 'gallery' | 'detail' | 'compare'
  selected: MotorId
  comparison: MotorId
  presentation: MotorPresentation
  playing: boolean
  speed: number
  field: boolean
  endView: boolean
  reset: number
  onPick(id: MotorId, part: MotorPart | null): void
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div className="motors-fallback" role="alert">
        เปิดโมเดล 3D ไม่สำเร็จ ลองรีเฟรชหน้าหรือตรวจการเปิดใช้ WebGL
        รายละเอียดประเภทมอเตอร์ยังอ่านได้ด้านล่าง
      </div>
    ) : (
      this.props.children
    )
  }
}
function Camera({
  props,
  controls,
}: {
  props: MotorSceneProps
  controls: RefObject<Orbit | null>
}) {
  const { camera, invalidate, size } = useThree(),
    goal = useRef<{ target: T.Vector3; eye: T.Vector3 } | null>(null)
  useEffect(() => {
    const gallery = props.display === 'gallery',
      compare = props.display === 'compare',
      exploded = props.presentation === 'exploded'
    const target = new T.Vector3(0, gallery ? 0.45 : 0, 0)
    const eye = gallery
      ? new T.Vector3(1, 9.5, 13.3)
      : exploded
        ? new T.Vector3(compare ? 11 : 8, 4, 9)
        : compare
          ? new T.Vector3(0, 1.5, 9)
          : props.endView
            ? new T.Vector3(0, 0, 5)
            : new T.Vector3(3, 1.9, 4.5)
    if (size.width / Math.max(1, size.height) < 1.15)
      eye.multiplyScalar(gallery ? 1.8 : compare ? 1.5 : 1.15)
    goal.current = { target, eye }
    invalidate()
  }, [
    props.display,
    props.presentation,
    props.endView,
    props.reset,
    size.width,
    size.height,
    invalidate,
  ])
  useEffect(() => {
    const c = controls.current,
      stop = () => {
        goal.current = null
      }
    c?.addEventListener('start', stop)
    return () => c?.removeEventListener('start', stop)
  }, [controls])
  useFrame((_, dt) => {
    const g = goal.current,
      c = controls.current
    if (!g || !c) return
    const a = 1 - Math.exp(-6 * Math.min(dt, 0.1))
    camera.position.lerp(g.eye, a)
    c.target.lerp(g.target, a)
    c.update()
    if (
      camera.position.distanceTo(g.eye) < 0.003 &&
      c.target.distanceTo(g.target) < 0.003
    )
      goal.current = null
    else invalidate()
  })
  return null
}
/* oxlint-disable react/immutability -- Only owned Three.js scene resources are mutated by the animation loop. */
function World({ props }: { props: MotorSceneProps }) {
  const pool = useMemo(() => createMotorPool(), []),
    controls = useRef<Orbit>(null),
    angle = useRef(0)
  const ids = useMemo(
    () =>
      props.display === 'gallery'
        ? MOTOR_TYPES.map((t) => t.id)
        : props.display === 'compare'
          ? [props.selected, props.comparison]
          : [props.selected],
    [props.display, props.selected, props.comparison],
  )
  const models = useMemo(
      () => ids.map((id) => buildMotor(id, pool)),
      [ids, pool],
    ),
    owned = useRef(models)
  const { invalidate, setFrameloop } = useThree(),
    [visible, setVisible] = useState(
      () => document.visibilityState !== 'hidden',
    )
  const animated =
    props.playing &&
    props.display !== 'gallery' &&
    props.presentation !== 'exploded'
  useEffect(() => {
    owned.current = models
    return () => models.forEach((m) => m.dispose())
  }, [models])
  useEffect(() => () => pool.dispose(), [pool])
  useEffect(() => {
    const change = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  useEffect(() => {
    setFrameloop(!visible ? 'never' : animated ? 'always' : 'demand')
    if (visible) invalidate()
  }, [visible, animated, setFrameloop, invalidate])
  useEffect(() => {
    const presentation =
      props.display === 'gallery' ? 'cutaway' : props.presentation
    owned.current.forEach((m) => {
      m.setPresentation(presentation)
      m.update(
        angle.current,
        presentation,
        0,
        props.display !== 'gallery' && props.field,
      )
    })
    invalidate()
  }, [props.display, props.presentation, props.field, models, invalidate])
  useEffect(() => {
    angle.current = 0
    invalidate()
  }, [props.reset, invalidate])
  useFrame((_, dt) => {
    if (animated && visible) angle.current += Math.min(dt, 0.1) * props.speed
    const p = props.display === 'gallery' ? 'cutaway' : props.presentation
    let moving = false
    owned.current.forEach((m) => {
      moving =
        m.update(
          angle.current,
          p,
          dt,
          props.display !== 'gallery' && props.field,
        ) || moving
    })
    if (moving) invalidate()
  })
  return (
    <>
      <color attach="background" args={['#101e26']} />
      <fog attach="fog" args={['#101e26', 20, 45]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[-4, 8, 6]} intensity={3} color="#fff0d8" />
      <directionalLight position={[5, 3, -5]} intensity={2} color="#9bcddd" />
      <Environment resolution={128} frames={1}>
        <Lightformer
          intensity={3}
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 5, 1]}
        />
        <Lightformer
          intensity={2}
          position={[-5, 2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 5, 1]}
        />
      </Environment>
      {models.map((model, i) => {
        const gallery = props.display === 'gallery',
          position: [number, number, number] = gallery
            ? [((i % 4) - 1.5) * 2.8, 0.82, (1 - Math.floor(i / 4)) * 2.8]
            : props.display === 'compare'
              ? [i === 0 ? -2 : 2, 0, 0]
              : [0, 0, 0]
        return (
          <group key={`${model.id}-${i}`} position={position}>
            <group scale={gallery ? 0.62 : 1}>
              <primitive
                object={model.root}
                dispose={null}
                onClick={(event: {
                  delta: number
                  object: T.Object3D
                  instanceId?: number
                  stopPropagation(): void
                }) => {
                  if (event.delta > 4) return
                  const part = model.partFor(event.object, event.instanceId)
                  if (part || gallery) {
                    event.stopPropagation()
                    props.onPick(model.id, part)
                  }
                }}
              />
            </group>
            {gallery && (
              <>
                <mesh position={[0, -0.78, 0]}>
                  <boxGeometry args={[2.55, 0.08, 2.45]} />
                  <meshStandardMaterial color="#223641" roughness={0.75} />
                </mesh>
              </>
            )}
          </group>
        )
      })}
      <SceneFloor height={props.display === 'gallery' ? -0.005 : -1.345}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, props.display === 'gallery' ? -0.01 : -1.35, 0]}
        >
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial color="#162b35" roughness={0.8} metalness={0.1} />
        </mesh>
        <gridHelper
          args={[30, 60, '#2d4a58', '#1c3440']}
          position={[0, props.display === 'gallery' ? -0.005 : -1.345, 0]}
        />
      </SceneFloor>
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={2}
        maxDistance={40}
      />
      <Camera props={props} controls={controls} />
    </>
  )
}
/* oxlint-enable react/immutability */
// Project into one React-owned DOM overlay. Keeping labels outside nested Html
// roots avoids removal races when eleven gallery models become a single model.
function GalleryLabels({ refs }: { refs: RefObject<Map<MotorId, HTMLElement>> }) {
  const { camera, size } = useThree()
  const points = useMemo(() => MOTOR_TYPES.map(({ id }, i) => ({
    id,
    point: new T.Vector3(((i % 4) - 1.5) * 2.8, 0.12, (1 - Math.floor(i / 4)) * 2.8 + 1.13),
  })), [])
  const screen = useMemo(() => new T.Vector3(), [])
  useFrame(() => {
    camera.updateMatrixWorld()
    for (const { id, point } of points) {
      const label = refs.current.get(id)
      if (!label) continue
      screen.copy(point).project(camera)
      label.style.visibility =
        screen.z < 1 && screen.z > -1 ? 'visible' : 'hidden'
      label.style.transform = `translate3d(${((screen.x + 1) * size.width) / 2}px,${((1 - screen.y) * size.height) / 2}px,0) translate(-50%,-50%)`
    }
  })
  return null
}
export default function MotorLibraryScene(props: MotorSceneProps) {
  const refs = useRef(new Map<MotorId, HTMLElement>())
  return (
    <div className="motors-scene">
      <Boundary>
        <AdaptiveCanvas
          maxDpr={1.25}
          camera={{ position: [1.5, 8, 10.5], fov: 40, near: 0.02, far: 70 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: T.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
          }}
          fallback={
            <div className="motors-fallback">
              อุปกรณ์ไม่พร้อมแสดง WebGL เลือกอ่านรายละเอียดจากรายการมอเตอร์ได้
            </div>
          }
        >
          <World props={props} />
          {props.display === 'gallery' && <GalleryLabels refs={refs} />}
          {props.display === 'compare' && <PairLabelOrder />}
        </AdaptiveCanvas>
      </Boundary>
      {props.display === 'gallery' && (
        <div className="motors-scene-labels">
          {MOTOR_TYPES.map(({ id }, i) => (
            <button
              key={id}
              ref={(el) => {
                if (el) refs.current.set(id, el)
                else refs.current.delete(id)
              }}
              className="motors-tile-label"
              onClick={() => props.onPick(id, null)}
            >
              <span>{String(i + 1).padStart(2, '0')}</span>
              {motorById(id).short}
              <i>↗</i>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
