import { createContext, useContext, useState, useSyncExternalStore } from 'react'
import { createBmsStore } from '../../../simulator/bms/bmsStore'
import type { BmsStore } from '../../../simulator/bms/bmsStore'
export const PackContext = createContext<BmsStore | null>(null)
export function usePackSession(explicit?: BmsStore) {
  const shared = useContext(PackContext)
  const [local] = useState(() => explicit ?? shared ?? createBmsStore())
  return explicit ?? shared ?? local
}
const ignore = () => () => {}
export function usePackSnapshot(store: BmsStore, enabled = true) {
  return useSyncExternalStore(
    enabled ? store.subscribe : ignore,
    store.getSnapshot,
    store.getSnapshot,
  )
}
