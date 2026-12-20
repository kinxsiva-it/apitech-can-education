import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'

// Keep the grid and contact shadows out of the way when inspecting the underside.
export function SceneFloor({ height, children }: { height: number; children: ReactNode }) {
  const floor = useRef<Group>(null)
  useFrame(({ camera }) => {
    if (floor.current) floor.current.visible = camera.position.y > height
  })
  return <group ref={floor}>{children}</group>
}
