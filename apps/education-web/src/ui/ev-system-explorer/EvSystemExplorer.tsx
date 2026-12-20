import { lazy, Suspense } from 'react'
import { PackSession } from '../ev-system-explorer-v2/bms/PackSession'

const Explorer = lazy(() =>
  import('../ev-system-explorer-v2/EvSystemExplorerV2').then(({ EvSystemExplorerV2 }) => ({
    default: EvSystemExplorerV2,
  })),
)

export function EvSystemExplorer() {
  return (
    <PackSession>
      <header className="page-heading page-heading--explorer">
        <div>
          <div className="eyebrow">APITECH LEARNING WORKSPACE</div>
          <h1>EV SYSTEM EXPLORER<span> / สำรวจโครงสร้างระบบ EV</span></h1>
        </div>
      </header>
      <Suspense fallback={<p role="status">กำลังเปิด EV System Explorer…</p>}>
        <Explorer />
      </Suspense>
    </PackSession>
  )
}
