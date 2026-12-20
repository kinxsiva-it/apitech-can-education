import { useContext, useId, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useFrame, useThree } from '@react-three/fiber'
import { Group, PerspectiveCamera, Raycaster, Vector2, Vector3, type Object3D } from 'three'

import { LabelContext, type Labels } from './contexts'

export function LabelLayer({ labels }: { labels: Labels }) {
  return useSyncExternalStore(labels.subscribe, labels.snapshot)
}

interface Props {
  children: ReactNode
  position?: [number, number, number]
  center?: boolean
  distanceFactor?: number
  className?: string
  style?: CSSProperties
  zIndexRange?: [number, number]
  occlude?: RefObject<Object3D>[]
}

export function SceneLabel({ children, position, center, distanceFactor, className, style, zIndexRange, occlude }: Props) {
  const labels = useContext(LabelContext)
  const id = useId()
  const anchor = useRef<Group>(null)
  const element = useRef<HTMLDivElement>(null)
  const target = useThree((s) => s.gl.domElement.parentElement)
  const invalidate = useThree((s) => s.invalidate)
  const point = useMemo(() => new Vector3(), [])
  const ray = useRef<Raycaster | null>(null)
  const world = useMemo(() => new Vector3(), [])
  const lastProjection = useRef('')
  const screen = useMemo(() => new Vector2(), [])
  const zIndex = zIndexRange?.[0] ?? 2
  useLayoutEffect(() => {
    if (!labels || !target) return
    const remove = labels.attach(id, createPortal(
      <div ref={element} className={className} style={{
        position: 'absolute', top: 0, left: 0, zIndex, transformOrigin: '0 0', ...style,
      }}>{children}</div>, target, id))
    lastProjection.current = ''
    invalidate()
    return remove
  }, [children, className, id, invalidate, labels, style, target, zIndex])

  useFrame(({ camera, size }) => {
    const el = element.current
    if (!anchor.current || !el) return
    camera.updateMatrixWorld()
    anchor.current.getWorldPosition(world)
    const distance = camera.position.distanceTo(world)
    const scale = distanceFactor && camera instanceof PerspectiveCamera
      ? distanceFactor / (2 * Math.tan(camera.fov * Math.PI / 360) * distance) : 1
    point.copy(world).project(camera)
    // No occlusion raycast while only the current markers are moving.
    const projection = [point.x, point.y, point.z, distance, size.width, size.height].join('/')
    if (projection === lastProjection.current) return
    lastProjection.current = projection
    let hidden = point.z < -1 || point.z > 1
    if (!hidden && occlude) {
      const probe = ray.current ??= new Raycaster()
      probe.setFromCamera(screen.set(point.x, point.y), camera)
      probe.far = probe.ray.origin.distanceTo(world)
      hidden = occlude.some((ref) => probe.intersectObject(ref.current, true).length > 0)
    }
    if (el.hidden !== hidden) el.hidden = hidden
    if (hidden) return
    const x = (point.x + 1) * size.width / 2
    const y = (1 - point.y) * size.height / 2
    const transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')' +
      (center ? ' translate(-50%,-50%)' : '')
    if (el.style.transform !== transform) el.style.transform = transform
  })
  return <group ref={anchor} position={position} />
}
