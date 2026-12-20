import { useEffect } from 'react'
import type { BmsStore } from '../../../simulator/bms/bmsStore'
export function BmsRuntime({ store, enabled }: { store: BmsStore; enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') store.tick()
    }, 250)
    return () => window.clearInterval(timer)
  }, [store, enabled])
  return null
}
