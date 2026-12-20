import { useEffect, useState } from 'react'
import { Canvas, useFrame, useThree, type CanvasProps } from '@react-three/fiber'
import { createFrameMonitor, graphicsDpr, type GraphicsLevel, type GraphicsMode } from './quality'
import { LabelLayer } from './SceneLabel'
import { LabelContext, createLabels, Quality, useGraphicsLevel } from './contexts'

function Monitor({ change }: { change: (next: GraphicsLevel) => void }) {
  const level = useGraphicsLevel()
  const invalidate = useThree((s) => s.invalidate)
  const [monitor] = useState(createFrameMonitor)
  useEffect(() => {
    function sync() {
      monitor.reset()
      if (!document.hidden) invalidate()
    }
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [invalidate, monitor])
  useFrame(({ frameloop }, dt) => {
    if (document.hidden) return
    const next = monitor.sample(level, dt, frameloop === 'demand')
    if (next !== level) change(next)
  })
  return null
}

type Props = Omit<CanvasProps, 'dpr'> & { quality?: GraphicsMode; maxDpr?: number }

export function AdaptiveCanvas({ children, shadows, quality = 'auto', maxDpr = 1.5, ...props }: Props) {
  const [automatic, change] = useState<GraphicsLevel>('balanced')
  const [labels] = useState(createLabels)
  const level = quality === 'auto' ? automatic : quality
  const dpr = graphicsDpr(level, window.devicePixelRatio || 1, maxDpr)
  return (
    <>
      <Canvas {...props} dpr={dpr} shadows={level === 'low' ? false : shadows} data-graphics={level}>
        <Quality.Provider value={level}>
          {quality === 'auto' && <Monitor change={change} />}
          <LabelContext.Provider value={labels}>{children}</LabelContext.Provider>
        </Quality.Provider>
      </Canvas>
      <LabelLayer labels={labels} />
    </>
  )
}
