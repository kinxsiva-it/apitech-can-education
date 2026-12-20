import type { ReactNode } from 'react'
import { PackContext, usePackSession } from './usePackSession'
export function PackSession({ children }: { children: ReactNode }) {
  const store = usePackSession()
  return <PackContext.Provider value={store}>{children}</PackContext.Provider>
}
