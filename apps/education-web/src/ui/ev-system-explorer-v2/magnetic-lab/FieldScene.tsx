import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as Orbit } from 'three-stdlib'
import * as T from 'three'
import { fieldValues, type FieldLab } from '../../../simulator/motor/magneticLesson'
import { makeFieldModel } from './fieldModel'
import type { CameraView } from '../ProceduralScene'

function frameSection(
  camera: T.Camera,
  control: Orbit,
  aspect: number,
  view: CameraView,
  lab: FieldLab,
) {
  if (!(camera instanceof T.PerspectiveCamera)) return
  const wide = lab.page === 'wheel' && lab.installation === 'mid'
  const coil = lab.page === 'coil'
  const halfHeight = wide ? 2.46 : coil ? 1.96 : lab.page === 'wheel' ? 3.04 : 2.55
  const halfWidth = wide ? 3.64 : lab.page === 'wheel' ? 2.82 : 2.42
  const clearance = aspect < 1.5 ? 1.22 : 1
  const dist =
    Math.max(halfHeight * clearance, halfWidth / aspect) / Math.tan((camera.fov * Math.PI) / 360) + 0.43
  const eye =
    view === 'top'
      ? new T.Vector3(0, 1, 0.005)
      : view === 'side'
        ? new T.Vector3(0, 0, 1)
        : new T.Vector3(coil ? 0.36 : 0.18, 0.14, 1)
  camera.zoom = 1
  camera.near = 0.025
  camera.position.copy(eye.normalize().multiplyScalar(dist))
  camera.updateProjectionMatrix()
  control.target.set(0, 0, 0)
  control.update()
}

export function FieldScene({
  lab,
  view,
  revision,
}: {
  lab: FieldLab
  view: CameraView
  revision: number
}) {
  const { store, page, installation, reduction } = lab
  const pairs = useSyncExternalStore(store.subscribe, () => store.getSnapshot().settings.polePairs ?? 4)
  const model = useMemo(
    () => makeFieldModel(page, installation === 'hub', pairs, reduction),
    [page, installation, pairs, reduction],
  )
  const { camera, invalidate, size, setFrameloop } = useThree()
  const controls = useRef<Orbit>(null),
    elapsed = useRef(0)
  useEffect(() => () => model.dispose(), [model])
  useLayoutEffect(() => {
    if (controls.current)
      frameSection(camera, controls.current, size.width / Math.max(1, size.height), view, lab)
    invalidate()
  }, [camera, size, view, revision, lab, invalidate])
  useEffect(() => {
    let last: string | undefined
    const update = () => {
      const frame = store.getFrame()
      const v = fieldValues(lab, frame)
      const animating = page === 'coil' ? v.coilA !== 0 : page !== 'permanent' && v.enabled
      const mode = document.hidden ? 'never' : animating && frame.running ? 'always' : 'demand'
      if (last !== mode) {
        setFrameloop(mode)
        last = mode
      }
      invalidate()
    }
    const stop = store.subscribe(update)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      stop()
      document.removeEventListener('visibilitychange', update)
    }
  }, [lab, page, store, invalidate, setFrameloop])
  useFrame((_, delta) => {
    const dt = Math.min(0.1, delta)
    if (!document.hidden && store.getFrame().running) {
      if (page === 'field' || page === 'wheel') store.advance(dt)
      elapsed.current += dt * (store.getFrame().slow ? 0.2 : 1)
    }
    model.update(fieldValues(lab, store.getFrame()), elapsed.current)
  })
  return (
    <>
      <color attach="background" args={['#0d1a23']} />
      <hemisphereLight args={['#e2f3ff', '#a4bbcf', 1.45]} />
      <directionalLight position={[3, 5, 5]} intensity={3.1} color="#ffedda" />
      <directionalLight position={[-4, 1, 2]} intensity={2.2} color="#acd9fd" />
      <directionalLight position={[1, -2, -3]} intensity={2.4} />
      <primitive object={model.root} dispose={null} />
      <OrbitControls ref={controls} makeDefault enableDamping minDistance={1.4} maxDistance={30} />
    </>
  )
}
