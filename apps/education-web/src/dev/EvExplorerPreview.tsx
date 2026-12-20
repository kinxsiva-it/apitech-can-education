import { createRoot } from 'react-dom/client'
import { BrandLogo } from '@apitech/brand'
import { EvSystemExplorer } from '../ui/ev-system-explorer/EvSystemExplorer'
import '../index.css'

if (!import.meta.env.DEV) throw new Error('Local development preview only.')

createRoot(document.getElementById('root')!).render(
  <div className="lab-shell">
    <header className="lab-header">
      <div className="brand">
        <BrandLogo />
        <span className="brand-rule" />
        <span className="brand-title">CAN STUDIO</span>
      </div>
      <span className="edition">LOCAL DEVELOPMENT</span>
    </header>
    <main className="lab-main lab-main--explorer"><EvSystemExplorer /></main>
  </div>,
)
