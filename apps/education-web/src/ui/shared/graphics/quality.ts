export type GraphicsLevel = 'low' | 'balanced' | 'high'
export type GraphicsMode = 'auto' | 'balanced' | 'high'

export function graphicsDpr(level: GraphicsLevel, deviceRatio: number, ceiling: number) {
  if (level === 'low') return 0.75
  return Math.max(0.75, Math.min(deviceRatio, level === 'high' ? ceiling : 1))
}

// Evaluate complete windows, never an individual slow frame or time spent paused.
// Require sustained headroom for recovery, with a longer wait after a failed upgrade.
export function createFrameMonitor() {
  let elapsed = 0, frames = 0, slow = 0, fast = 0, cooldown = 0
  function reset() {
    elapsed = frames = slow = fast = 0
  }
  function sample(level: GraphicsLevel, dt: number, demand: boolean) {
    if (dt <= 0 || !Number.isFinite(dt) || dt > (demand ? 0.085 : 0.25)) {
      reset()
      return level
    }
    cooldown = Math.max(0, cooldown - dt)
    elapsed += dt
    frames++
    if (elapsed < 1) return level
    const fps = frames / elapsed
    elapsed = frames = 0
    slow = fps < 36 ? slow + 1 : 0
    fast = fps >= 54 && !cooldown ? fast + 1 : 0
    if (slow >= 2 && level !== 'low') {
      cooldown = 8
      reset()
      return level === 'high' ? 'balanced' : 'low'
    }
    if (fast >= 4 && level !== 'high') {
      reset()
      return level === 'low' ? 'balanced' : 'high'
    }
    return level
  }
  return { sample, reset }
}
