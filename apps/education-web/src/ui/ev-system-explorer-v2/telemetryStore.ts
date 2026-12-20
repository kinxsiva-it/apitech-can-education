import { initialMotion } from './motion.ts'
import type { MotionState } from './motion'

// Only the small readouts subscribe. Publishing never rerenders the entire
// workspace or the Three.js Canvas parent.
export function createTelemetryStore() {
  let snapshot = initialMotion()
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener) } },
    publish(next: MotionState) {
      if (next.time === snapshot.time && next.angle === snapshot.angle && next.rpm === snapshot.rpm && next.travel === snapshot.travel) return
      snapshot = next
      listeners.forEach(listener => listener())
    },
  }
}
export type TelemetryStore = ReturnType<typeof createTelemetryStore>
