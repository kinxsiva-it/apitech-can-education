import { SceneFloor } from '../../../shared/graphics/SceneFloor'
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { SceneLabel } from '../../../shared/graphics/SceneLabel'
import { useGraphicsLevel } from '../../../shared/graphics/contexts'
import { OrbitControls, Grid, Line } from '@react-three/drei'
import type { OrbitControls as Orbit } from 'three-stdlib'
import { moves, tourMotion } from '../../../../simulator/battery/labTimeline'
import { createAssembly, instancePart } from './assembly'
import type { Lab } from './useLab'

const Transport = lazy(() => import('./Transport'))
const mm = 0.001
function shadowMode(renderer: T.WebGLRenderer, value: boolean) {
  renderer.shadowMap.enabled = value
}
function clipping(renderer: T.WebGLRenderer, value: boolean) {
  renderer.localClippingEnabled = value
}
const axes: Record<string, number[]> = {
  บน: [0, 1, 0.001],
  หน้า: [0, 0, 1],
  ข้าง: [1, 0, 0.001],
}
function cameraFor(ortho: boolean) {
  return ortho
    ? new T.OrthographicCamera(-1, 1, 1, -1, 0.001, 20)
    : new T.PerspectiveCamera(32, 1, 0.001, 20)
}
function setCameraZoom(camera: ReturnType<typeof cameraFor>, zoom: number) {
  camera.zoom = zoom
  camera.updateProjectionMatrix()
}
const toWorld = (v: T.Vector3) => v.multiplyScalar(mm)
type CameraPose = { eye: T.Vector3; target: T.Vector3 }

function fit(camera: ReturnType<typeof cameraFor>, box: T.Box3, l: Lab, aspect: number) {
  if (box.isEmpty()) return
  const center = toWorld(box.getCenter(new T.Vector3()))
  const dir =
    l.level === 'micro'
      ? [0, 0, 1]
      : (axes[l.tools.view] ??
        (l.level === 'pack'
          ? [0.28, 1.36, 1]
          : l.level === 'layers'
            ? [0.56, 0.33, 1]
            : [-0.82, 0.48, 1]))
  const z = new T.Vector3().fromArray(dir).normalize()
  const x = new T.Vector3().crossVectors(camera.up, z).normalize()
  const y = new T.Vector3().crossVectors(z, x)
  let half = 0
  const tangent = Math.tan((16 * Math.PI) / 180)
  const pad = aspect < 0.95 ? (l.touring ? 1.24 : 1.14) : l.level === 'pack' ? 1.19 : 1.36
  for (const u of [box.min.x, box.max.x])
    for (const v of [box.min.y, box.max.y])
      for (const w of [box.min.z, box.max.z]) {
        const p = toWorld(new T.Vector3(u, v, w)).sub(center)
        const reach = Math.max(
          Math.abs(x.dot(p)) / aspect,
          Math.abs(y.dot(p)) * (aspect < 0.95 ? 1.22 : 1),
        )
        half = Math.max(
          half,
          reach * pad + (camera instanceof T.PerspectiveCamera ? z.dot(p) * tangent : 0),
        )
      }
  const distance = Math.max(0.03, half / tangent)
  if (camera instanceof T.PerspectiveCamera) camera.aspect = aspect
  else {
    camera.left = -aspect * half
    camera.right = aspect * half
    camera.top = half
    camera.bottom = -half
  }
  return { eye: center.clone().addScaledVector(z, distance), target: center }
}
export default function LabWorld({
  lab: l,
  orbit: auto = false,
  children,
}: {
  lab: Lab
  orbit?: boolean
  children?: React.ReactNode
}) {
  const { size, set, get, gl, setFrameloop, invalidate } = useThree()
  const { tools, kit, low, level } = l
  const shadows = useGraphicsLevel() !== 'low' && !low
  const micro = level === 'micro'
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const orbit = useRef<Orbit>(null)
  const camera = useMemo(() => cameraFor(tools.ortho || level === 'micro'), [tools.ortho, level])
  const extraction = l.tour !== null && l.tour >= 13 && l.tour < 16 ? l.selected.id : undefined
  const assembly = useMemo(() => createAssembly(kit, low, extraction), [kit, low, extraction])
  const last = useRef(''),
    manual = useRef(false)
  const entryComplete = useRef(false)
  const entryDestination = useRef<CameraPose | null>(null)
  const tag = useRef<T.Group>(null)
  const rim = useRef<T.DirectionalLight>(null)
  useLayoutEffect(() => {
    const original = get().camera
    const previous = gl.localClippingEnabled
    const control = orbit.current
    entryDestination.current = null
    if (
      !entryComplete.current &&
      !reduced &&
      control &&
      camera instanceof T.PerspectiveCamera &&
      original instanceof T.PerspectiveCamera
    ) {
      // Match the outgoing view before moving in toward the lab model.
      camera.position.copy(original.position)
      const zoom =
        Math.tan(T.MathUtils.degToRad(camera.fov / 2)) /
        Math.tan(T.MathUtils.degToRad(original.getEffectiveFOV() / 2))
      control.target
        .copy(original.position)
        .addScaledVector(original.getWorldDirection(new T.Vector3()), original.position.length())
      setCameraZoom(camera, zoom)
      control.update()
    } else entryComplete.current = true
    clipping(gl, true)
    set({ camera })
    return () => {
      set({ camera: original })
      clipping(gl, previous)
    }
  }, [camera, get, gl, reduced, set])
  useLayoutEffect(() => {
    const prev = gl.shadowMap.enabled
    shadowMode(gl, shadows && !micro)
    return () => shadowMode(gl, prev)
  }, [gl, shadows, micro])
  useEffect(() => () => assembly.dispose(), [assembly])
  const dirty = useRef(true)
  useLayoutEffect(() => {
    dirty.current = true
    invalidate()
  }, [assembly, camera, invalidate, l, size])
  function updateView(state: Lab) {
    const { box, selected } = assembly.update(state)
    const focus = tools.focus && !selected.isEmpty()
    const request = [
      size.width,
      size.height,
      tools.reset,
      tools.view,
      tools.ortho,
      level,
      tools.focus,
      tools.isolated,
      l.c.s,
      l.c.p,
    ].join('/')
    if (request !== last.current) {
      manual.current = false
      last.current = request
    }
    if (!manual.current) {
      const target = focus ? selected : box
      if (state.extract > 0 && !selected.isEmpty()) {
        target.min.lerp(selected.min, state.extract)
        target.max.lerp(selected.max, state.extract)
      }
      const pose = fit(camera, target, l, size.width / Math.max(1, size.height))
      if (pose && !entryComplete.current) {
        entryDestination.current = pose
        camera.updateProjectionMatrix()
      } else if (pose) {
        setCameraZoom(camera, 1)
        camera.position.copy(pose.eye)
        camera.lookAt(pose.target)
        if (orbit.current) {
          orbit.current.target.copy(pose.target)
          orbit.current.update()
        }
      }
    }
    if (tag.current) {
      tag.current.visible = !selected.isEmpty()
      tag.current.position.copy(toWorld(selected.getCenter(new T.Vector3())))
      tag.current.position.y = selected.max.y * mm + 0.001
    }
    if (rim.current)
      rim.current.position.x = state.tour !== null && state.tour < 6 ? -2 + state.tour * 0.7 : 1
  }
  useEffect(() => {
    setFrameloop('demand')
    invalidate()
  }, [setFrameloop, invalidate])
  useFrame((_, dt) => {
    const t = l.tour
    if (
      l.moving && t !== null && !reduced &&
      (t < 6 || (t >= 13 && t < 18) || (t >= 20 && t < 24))
    ) {
      const time = l.tourClock.current
      // Hold the extracted cell until the cell-only model mounts at 16 s.
      if (t >= 16 || time < 16) {
        const { progress, extract, open, fan } = tourMotion(time)
        updateView({ ...l, tour: time, spread: progress, extract, open, fan })
      }
      invalidate()
    } else if (dirty.current) updateView(l)
    dirty.current = false
    const pose = entryDestination.current
    const control = orbit.current
    if (pose && control) {
      const alpha = 1 - Math.exp(-5 * Math.min(dt, 0.1))
      camera.position.lerp(pose.eye, alpha)
      control.target.lerp(pose.target, alpha)
      let zoom = T.MathUtils.lerp(camera.zoom, 1, alpha)
      if (
        camera.position.distanceTo(pose.eye) < 0.001 &&
        control.target.distanceTo(pose.target) < 0.001 &&
        Math.abs(zoom - 1) < 0.001
      ) {
        camera.position.copy(pose.eye)
        control.target.copy(pose.target)
        zoom = 1
        entryDestination.current = null
        entryComplete.current = true
      }
      setCameraZoom(camera, zoom)
      control.update()
      invalidate()
    }
    if (
      !reduced &&
      (auto ||
        (l.moving && (micro || (l.page === 'bms' && (l.data.i !== 0 || l.balance.donor !== null)))))
    )
      invalidate()
  })
  const floor =
    level === 'pack' ? -0.0766 - moves(l.spread)[4] * 0.074 : level === 'layers' ? -0.055 : -0.0575
  const allowLabel =
    (size.width > 500 || (level === 'pack' && !l.touring)) &&
    !tools.isolated &&
    !!l.part &&
    !tools.hidden.includes(l.part.id) &&
    !micro &&
    !tools.axis &&
    (!l.touring || level === 'layers' || l.extract > 0)
  return (
    <>
      <color attach="background" args={['#101e27']} />
      <hemisphereLight intensity={1.18} color="#e5f5ff" groundColor="#7394a1" />
      <directionalLight
        shadow-bias={-0.00015}
        shadow-camera-near={0.05}
        shadow-camera-far={3}
        position={[-0.6, 1, 0.5]}
        intensity={2.6}
        color="#fff2de"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-0.6}
        shadow-camera-right={0.6}
        shadow-camera-top={0.7}
        shadow-camera-bottom={-0.7}
        shadow-normalBias={0.0006}
      />
      <directionalLight ref={rim} position={[1, 0.8, -1]} intensity={3.1} color="#a3daff" />
      <OrbitControls
        ref={orbit}
        autoRotate={auto && !reduced}
        camera={camera}
        enableDamping={!reduced}
        minDistance={0.012}
        maxDistance={6}
        onStart={() => {
          manual.current = true
          entryDestination.current = null
          entryComplete.current = true
        }}
        onChange={() => invalidate()}
      />
      {!micro && (
        <SceneFloor height={floor}>
          <Grid
            args={[5, 5]}
            position={[0, floor, 0]}
            cellSize={0.025}
            sectionSize={0.1}
            cellThickness={0.45}
            sectionThickness={0.85}
            cellColor="#263d47"
            sectionColor="#324d59"
            fadeDistance={2.5}
            fadeStrength={1.4}
          />
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, floor - 0.0002, 0]}>
            <planeGeometry args={[4, 4]} />
            <shadowMaterial opacity={0.24} transparent />
          </mesh>
        </SceneFloor>
      )}
      {children}
      <primitive
        object={assembly.root}
        onClick={(e: import('@react-three/fiber').ThreeEvent<MouseEvent>) => {
          if (
            tools.locked ||
            e.delta > 5 ||
            (tools.axis && assembly.plane.distanceToPoint(e.point) < 0)
          )
            return
          const id = instancePart(e.object, e.instanceId)
          if (id) {
            e.stopPropagation()
            l.select(id)
          }
        }}
      />
      {level === 'pack' && l.inspecting && !tools.isolated && !tools.axis && <Highlight l={l} />}
      <group ref={tag}>
        {allowLabel && (
          <SceneLabel
            className="bl-pin"
            occlude={[{ current: assembly.root }]}
            style={{ pointerEvents: 'none' }}
            zIndexRange={[2, 1]}
          >
            <div className="lab-leader">
              {l.part?.id} · {l.part?.name.split(' · ')[0]}
            </div>
          </SceneLabel>
        )}
      </group>
      {micro && !tools.isolated && (
        <Suspense fallback={null}>
          <Transport lab={l} />
        </Suspense>
      )}
    </>
  )
}

function Highlight({ l }: { l: Lab }) {
  const group = l.t.groups[l.g]!
  const pair = l.bmsView || l.touring || l.page === 'packing'
  const x = group.cells[0]!.x,
    z = pair ? 0 : l.selected.z
  const b = pair ? l.t.depth / 2 : 53
  const path = useMemo(
    () =>
      [
        [-34, -b],
        [34, -b],
        [34, b],
        [-34, b],
        [-34, -b],
      ].map(([a, d]) => new T.Vector3((a! + x) * mm, 0.078, (z + d!) * mm)),
    [x, z, b],
  )
  if (!l.part?.cell || l.tools.hidden.includes(l.part.id)) return null
  return <Line points={path} color="#ffad49" lineWidth={2.4} raycast={() => null} />
}
