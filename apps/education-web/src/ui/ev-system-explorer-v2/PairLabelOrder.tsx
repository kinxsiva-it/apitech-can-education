import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

/** Comparison models are arranged along world X. Keep their labels on the same screen side. */
export function PairLabelOrder() {
  const canvas = useThree(state => state.gl.domElement)
  const reversed = useRef(false)
  const stage = useRef<Element | null>(null)
  useEffect(() => {
    const frame = canvas.closest('.ev2-scene-frame, .motors-stage')
    stage.current = frame
    return () => {
      frame?.classList.remove('ev2-pair-reversed')
      reversed.current = false
      stage.current = null
    }
  }, [canvas])

  useFrame(({ camera }) => {
    // X component of camera right. A small dead zone avoids jitter edge-on.
    const rightX = camera.matrixWorld.elements[0]
    if (Math.abs(rightX) <= 0.02 || reversed.current === (rightX < 0) || !stage.current) return
    reversed.current = rightX < 0
    stage.current.classList.toggle('ev2-pair-reversed', reversed.current)
  })
  return null
}
