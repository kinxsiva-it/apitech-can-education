import { useEffect, useId, useRef, useState } from 'react'
import type { InstitutionOption } from '@apitech/contracts'
import { getInstitutions } from '../membership-api'

export function InstitutionField({ value, onChange, other, onOtherChange, disabled = false, otherError, onOtherBlur }: {
  value: string; onChange(value: string): void; other: string; onOtherChange(value: string): void; disabled?: boolean
  otherError?: string; onOtherBlur?(): void
}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(false)
  const [highlight, setHighlight] = useState(-1)
  const [names, setNames] = useState<Record<string, string>>({})
  const [result, setResult] = useState<{ key: string; options: InstitutionOption[]; failed: boolean } | null>(null)
  const [retry, setRetry] = useState(0)
  const key = JSON.stringify([search, retry])
  const loading = result?.key !== key
  const failed = !loading && result?.failed
  const options = loading ? [] : result?.options ?? []
  const choices = [
    ...options.map(row => ({ value: row.id, label: row.name })),
    { value: 'other', label: 'อื่น ๆ — ระบุชื่อเอง' },
  ]
  const selectedLabel = value === 'other' ? 'อื่น ๆ — ระบุชื่อเอง'
    : value ? names[value] ?? 'สถาบันที่เคยเลือกไว้' : ''
  const expanded = open && !disabled
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timer = setTimeout(() => {
      getInstitutions(search, controller.signal).then((rows) => {
        if (active) {
          setHighlight(-1)
          setResult({ key, options: rows, failed: false })
          setNames(previous => ({ ...previous, ...Object.fromEntries(rows.map(row => [row.id, row.name])) }))
        }
      }).catch(() => { if (active) { setResult({ key, options: [], failed: true }); setHighlight(-1) } })
    }, 250)
    return () => { active = false; clearTimeout(timer); controller.abort() }
  }, [search, retry, key])
  useEffect(() => {
    if (expanded && highlight >= 0) list.current?.children[highlight]?.scrollIntoView?.({ block: 'nearest' })
  }, [expanded, highlight])
  function close() { setOpen(false); setEditing(false); setSearch(''); setHighlight(-1) }
  function choose(next: string) { onChange(next); close() }

  return <fieldset className="auth-institution" disabled={disabled}><legend>สถาบัน / หน่วยงาน <span>(ไม่บังคับ)</span></legend>
    <label className="auth-sr-only" htmlFor={id}>เลือกสถาบัน</label>
    <div className="auth-institution-picker" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close()
    }}>
      <div className="auth-institution-control">
        <input ref={input} id={id} role="combobox" autoComplete="off"
          aria-autocomplete="list" aria-expanded={expanded} aria-controls={expanded ? `${id}-list` : undefined}
          aria-activedescendant={expanded && highlight >= 0 && choices[highlight] ? `${id}-option-${highlight}` : undefined}
          aria-describedby={`${id}-hint`} placeholder="เลือกหรือพิมพ์ค้นหาสถาบัน" maxLength={200}
          value={editing ? search : selectedLabel} onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
          onChange={event => { setSearch(event.target.value); setEditing(true); setOpen(true); setHighlight(-1) }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Enter') {
              event.preventDefault()
              if (expanded && highlight >= 0 && choices[highlight]) choose(choices[highlight]!.value)
              else setOpen(true)
            } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault(); setOpen(true)
              setHighlight(previous => event.key === 'ArrowDown' ? Math.min(previous + 1, choices.length - 1)
                : previous < 0 ? choices.length - 1 : Math.max(previous - 1, 0))
            } else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close() }
            else if (event.key === 'Tab') close()
          }} />
        <button type="button" tabIndex={-1} aria-label="เปิดปิดรายการสถาบัน"
          onMouseDown={event => event.preventDefault()}
          onClick={() => { if (expanded) close(); else { input.current?.focus(); setOpen(true) } }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </div>
      {expanded && <div className="auth-institution-popup">
        {loading && <p className="auth-institution-status" role="status">กำลังโหลดรายชื่อ…</p>}
        {failed && <div className="auth-institution-status" role="status">โหลดรายชื่อไม่ได้ เลือก “อื่น ๆ” หรือเว้นว่างไว้ได้
          <button type="button" onClick={() => { setRetry(n => n + 1); setHighlight(-1) }}>ลองใหม่</button>
        </div>}
        {!loading && !failed && options.length === 0 && <p className="auth-institution-status" role="status">ไม่พบสถาบัน เลือก “อื่น ๆ” เพื่อระบุชื่อเองได้</p>}
        <ul ref={list} id={`${id}-list`} role="listbox" aria-label="รายชื่อสถาบัน">
          {choices.map((choice, index) => <li key={choice.value} id={`${id}-option-${index}`}
            role="option" aria-selected={value === choice.value} className={highlight === index ? 'is-highlighted' : undefined}
            onMouseDown={event => event.preventDefault()} onMouseMove={() => setHighlight(index)} onClick={() => choose(choice.value)}>
            <span>{choice.label}</span>{value === choice.value && <span aria-hidden="true">✓</span>}
          </li>)}
        </ul>
      </div>}
    </div>
    <small id={`${id}-hint`}>พิมพ์ค้นหาแล้วเลือกจากรายการ หรือเลือก “อื่น ๆ” หากไม่มีสถาบันของคุณ</small>
    {value === 'other' && <div className="auth-field"><label htmlFor={`${id}-other`}>ชื่อสถาบัน / หน่วยงาน</label>
      <input id={`${id}-other`} name="institutionOther" value={other} onChange={(event) => onOtherChange(event.target.value)} onBlur={onOtherBlur}
        aria-invalid={Boolean(otherError)} aria-describedby={otherError ? `${id}-other-error` : undefined}
        required maxLength={200} autoComplete="organization" />
      {otherError && <small id={`${id}-other-error`} className="auth-input-error" role="alert">{otherError}</small>}
    </div>}
  </fieldset>
}
