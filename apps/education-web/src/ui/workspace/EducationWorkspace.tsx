import { PackSession } from '../ev-system-explorer-v2/bms/PackSession'
import { WorkspaceCanMonitor } from '../ev-system-explorer-v2/bms/BmsMonitor'
import { lazy, Suspense, useState } from 'react'
import { BrandLogo } from '@apitech/brand'
import type { ReactNode } from 'react'
import { CanEducation } from '../education/CanEducation'
import { educationTopics } from '../education/topics'
import { workspaceSections } from './navigation'
import { LabIcon } from '../shared/icons/LabIcon'
import { EvSimulation } from '../ev-simulation/EvSimulation'
import { EvSystemExplorer } from '../ev-system-explorer/EvSystemExplorer'
import { EvComponentLab } from '../components-lab/EvComponentLab'
import { PublishedContent } from '../education/PublishedContent'
import './workspace-brand.css'

const MotionMechanic = lazy(() => import('../motion-mechanic/MotionMechanic').then(module => ({ default: module.MotionMechanic })))

export function EducationWorkspace({ accountActions }: { accountActions?: ReactNode }) {
  const [active, setActive] = useState<string>('education')
  const [topic, setTopic] = useState<string | undefined>(educationTopics[0])
  const current = workspaceSections.find((section) => section.id === active) ?? workspaceSections[0]

  return (
    <PackSession><div className="lab-shell">
      <header className="lab-header">
        <a className="brand" href="./" aria-label="APITech CAN Studio home">
          <BrandLogo />
          <span className="brand-rule" />
          <span className="brand-title">CAN STUDIO<small>CAN BUS EDUCATION & SIMULATION</small></span>
        </a>
        <div className="header-meta"><span className="edition">EDUCATION EDITION</span>{accountActions ?? <span className="preview-label"><i /> UI PREVIEW</span>}</div>
      </header>

      <nav className="main-tabs" aria-label="พื้นที่การเรียนรู้">
        {workspaceSections.map((section) => (
          <button key={section.id} className={active === section.id ? 'main-tab active' : 'main-tab'}
            aria-current={active === section.id ? 'page' : undefined}
            onClick={() => setActive(section.id)}>
            <LabIcon name={section.icon} />{section.label}
          </button>
        ))}
      </nav>

      <main className={active === 'explorer' ? 'lab-main lab-main--explorer' : 'lab-main'}>
        {active !== 'explorer' && (
          <div className="page-heading">
            <div><div className="eyebrow">APITECH LEARNING WORKSPACE</div><h1>{current.title}<span> / {current.thai}</span></h1></div>
            <span className="outline-tag">{active === 'mechanic' ? 'INTERACTIVE ENGINE LAB' : active === 'monitor' ? 'VIRTUAL CAN BUS' : 'INTERFACE CONCEPT'}</span>
          </div>
        )}

        {active === 'mechanic' ? <Suspense fallback={<section className="panel" role="status">กำลังเปิดห้องเรียนกลไกเครื่องยนต์…</section>}><MotionMechanic /></Suspense> : active === 'components' ? <><EvComponentLab />{accountActions && <PublishedContent collection="components" />}</> : active === 'explorer' ? <EvSystemExplorer /> : active === 'simulation' ? <EvSimulation onNavigate={(section) => setActive(section)} /> : active === 'monitor' ? <WorkspaceCanMonitor /> : active !== 'education' ? (
          <section className="panel menu-placeholder" aria-labelledby="menu-placeholder-title">
            <div className="panel-heading"><LabIcon name={current.icon} /><h2 id="menu-placeholder-title">{current.label}</h2></div>
            <div className="workspace-canvas">
              <div className="empty-workspace">
                <div className="workspace-emblem"><LabIcon name={current.icon} /></div>
                <h3>{current.label}</h3>
                <span className="empty-label">พื้นที่สำหรับรายละเอียดที่จะกำหนดในขั้นตอนถัดไป</span>
              </div>
            </div>
          </section>
        ) : accountActions ? <PublishedContent collection="education" /> : <CanEducation topic={topic} onTopicChange={setTopic} />}
      </main>
      <footer className="lab-footer"><span><i /> APITECH CAN STUDIO</span><span>EDUCATION & SIMULATION PLATFORM</span><span>{active === 'mechanic' ? 'ENGINE TEACHING MODEL · 720° CYCLE' : active === 'monitor' ? 'VIRTUAL CAN · BMS 0x280' : active === 'explorer' ? 'EV SYSTEM EXPLORER' : 'UI CONCEPT · NO SIMULATION DATA'}</span></footer>
    </div></PackSession>
  )
}
