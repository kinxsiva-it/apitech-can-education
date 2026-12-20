import { createContext, useContext, type ReactNode } from 'react'
import type { GraphicsLevel } from './quality'

export const Quality = createContext<GraphicsLevel>('balanced')
export const useGraphicsLevel = () => useContext(Quality)

// All labels share the DOM renderer and one event target per canvas. Independent
// React roots on short-lived labels can outlive a tray or a Suspense fallback.
export function createLabels() {
  const entries = new Map<string, ReactNode>()
  const listeners = new Set<() => void>()
  let snapshot: ReactNode[] = []
  function publish() {
    snapshot = Array.from(entries.values())
    listeners.forEach((notify) => notify())
  }
  return {
    subscribe(notify: () => void) {
      listeners.add(notify)
      return () => { listeners.delete(notify) }
    },
    snapshot: () => snapshot,
    attach(id: string, node: ReactNode) {
      entries.set(id, node)
      publish()
      return () => {
        entries.delete(id)
        publish()
      }
    },
  }
}
export type Labels = ReturnType<typeof createLabels>
export const LabelContext = createContext<Labels | null>(null)

