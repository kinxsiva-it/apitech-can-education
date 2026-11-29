import { useEffect, useId } from 'react'
import { useBlocker } from 'react-router-dom'
import { Modal } from './ui'

/** Route changes use our dialog; document exits use the browser's native warning. */
export function UnsavedChangesGuard({ dirty, busy }: { dirty: boolean; busy: boolean }) {
  const descriptionId = useId()
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    dirty && (currentLocation.pathname !== nextLocation.pathname ||
      currentLocation.search !== nextLocation.search || currentLocation.hash !== nextLocation.hash),
  )
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  useEffect(() => {
    if (!dirty && blocker.state === 'blocked') blocker.reset()
  }, [dirty, blocker])
  if (blocker.state !== 'blocked') return null
  return (
    <Modal title="มีการแก้ไขที่ยังไม่บันทึก" onClose={() => blocker.reset()}
      className="cms-unsaved-dialog" role="alertdialog" descriptionId={descriptionId}>
      <div className="cms-unsaved-symbol" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="m10.3 4-8 14a2 2 0 0 0 1.7 3h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4m0 4h.01" />
        </svg>
      </div>
      <p id={descriptionId}>หากออกจากหน้านี้ การแก้ไขที่ยังไม่บันทึกจะหายไป คุณสามารถกลับไปแก้ไขและบันทึกร่างก่อนได้</p>
      <div className="cms-unsaved-note">ฉบับที่บันทึกและเผยแพร่ไว้แล้วจะไม่เปลี่ยนแปลง</div>
      {busy && <p role="status">กำลังบันทึก กรุณารอให้เสร็จก่อนออกจากหน้า</p>}
      <div className="cms-inline cms-unsaved-actions">
        <button className="cms-discard-button" disabled={busy} onClick={() => blocker.proceed()}>ออกโดยไม่บันทึก</button>
        <button className="primary" autoFocus onClick={() => blocker.reset()}>กลับไปแก้ไข</button>
      </div>
    </Modal>
  )
}
