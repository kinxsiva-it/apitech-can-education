import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGraphicsLevel } from '../shared/graphics/contexts'
import * as T from 'three'
import { samplePath } from '../shared/graphics/motionPath'
import { PART_LABELS } from './motor-library/motorTypes'
import { motorLessonValues } from '../../simulator/motor/motorLesson'
import type { MotorInstallation, MotorParameterSets } from '../../simulator/motor/motorLesson'
import type { MotionState, DriveMode } from './motion'
import type { Presentation } from './model'
import { createMotorInstallations, CURRENT_COLORS } from './motorInstallations'

/* oxlint-disable react/immutability -- Only owned Three.js resources and refs are changed in the frame loop. */
export function MotorPair({
  motions,
  parameters,
  detail,
  presentation,
  mode,
  showCurrent,
  high = false,
  onFocus,
  onInspect,
}: {
  motions: RefObject<Record<MotorInstallation, MotionState>>
  parameters: MotorParameterSets
  detail: MotorInstallation | null
  presentation: Presentation
  mode: DriveMode
  showCurrent: boolean
  high?: boolean
  onFocus?(id: MotorInstallation): void
  onInspect?(name: string): void
}) {
  const low = useGraphicsLevel() === 'low'
  const owned = useMemo(() => createMotorInstallations(high), [high]),
    particles = useRef<T.InstancedMesh>(null),
    dummy = useMemo(() => new T.Object3D(), [])
  const { invalidate } = useThree()
  useEffect(() => () => owned.dispose(), [owned])
  useEffect(() => {
    owned.mid.setRatio(parameters.mid.reduction)
    for (const id of ['hub', 'mid'] as const) owned[id].motor.setPresentation(presentation)
    for (let assembly = 0; assembly < 2; assembly++)
      for (let path = 0; path < 5; path++)
        for (let i = 0; i < 5; i++)
          particles.current?.setColorAt(
            assembly * 25 + path * 5 + i,
            new T.Color(CURRENT_COLORS[path]),
          )
    if (particles.current?.instanceColor) particles.current.instanceColor.needsUpdate = true
    invalidate()
  }, [owned, presentation, detail, parameters, mode, showCurrent, invalidate])
  useFrame(({ camera }, dt) => {
    for (const [assembly, id] of (['hub', 'mid'] as const).entries()) {
      const scene = owned[id]
      scene.root.visible = detail === null || detail === id
      if (!scene.root.visible) continue
      const motion = motions.current[id],
        p = parameters[id],
        values = motorLessonValues(p, motion, mode)
      scene.motor.detail(
        high ||
          Math.hypot(
            camera.position.x - scene.root.position.x,
            camera.position.y - 0.45,
            camera.position.z,
          ) < (low ? 0.85 : 1.31),
      )
      if (
        scene.motor.update(
          motion.angle,
          presentation,
          dt,
          showCurrent,
          values.currents,
          values.peakA,
        )
      )
        invalidate()
      scene.extras.visible = presentation !== 'exploded' && !scene.motor.transitioning
      scene.transmission.visible = presentation === 'assembled'
      scene.input.rotation.z = motion.angle
      scene.output.rotation.z = motion.angle / p.reduction
      if (scene.transmission.visible) scene.runBelt(motion.angle)
      if (!showCurrent || presentation === 'exploded') continue
      for (let path = 0; path < 5; path++)
        for (let i = 0; i < 5; i++) {
          const a =
            path >= 3 ? (mode === 'regen' ? -values.peakA : values.peakA) : values.currents[path]!
          const t = (motion.time * 4 + i / 5) % 1
          samplePath(scene.paths[path]!, a < 0 ? 1 - t : t, dummy.position)
          dummy.position.add(scene.root.position)
          dummy.scale.setScalar(
            scene.extras.visible && Math.abs(a) > 0.01
              ? 0.005 + 0.004 * Math.min(1, Math.abs(a) / Math.max(1, p.phasePeakA))
              : 0,
          )
          dummy.updateMatrix()
          particles.current?.setMatrixAt((detail ? 0 : assembly * 25) + path * 5 + i, dummy.matrix)
        }
    }
    if (particles.current) {
      particles.current.count = !showCurrent || presentation === 'exploded' ? 0 : detail ? 25 : 50
      if (particles.current.count) particles.current.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <group>
      {(['hub', 'mid'] as const).map((id) => (
        <primitive
          key={id}
          object={owned[id].root}
          dispose={null}
          onClick={(event: {
            delta: number
            object: T.Object3D
            instanceId?: number
            stopPropagation(): void
          }) => {
            if (event.delta > 4 || (detail && detail !== id)) return
            event.stopPropagation()
            onFocus?.(id)
            const part = owned[id].motor.partFor(event.object, event.instanceId)
            if (part)
              onInspect?.(`${id === 'hub' ? 'Hub Motor' : 'Mid-drive'} · ${PART_LABELS[part]}`)
          }}
        />
      ))}
      <instancedMesh
        ref={particles}
        args={[undefined, undefined, 50]}
        frustumCulled={false}
        raycast={() => {}}
      >
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
