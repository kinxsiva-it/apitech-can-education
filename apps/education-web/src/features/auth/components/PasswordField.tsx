import { useId, useState } from 'react'

export function PasswordField({ label, value, onChange, newPassword = false, disabled = false, name, error, hint, onBlur }: {
  label: string; value: string; onChange(value: string): void; newPassword?: boolean; disabled?: boolean
  name?: string; error?: string; hint?: string; onBlur?(): void
}) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return <div className="auth-field"><label htmlFor={id}>{label}</label><div className="auth-password">
    <input id={id} name={name} type={visible ? 'text' : 'password'} value={value} onChange={(event) => onChange(event.target.value)} onBlur={onBlur}
      aria-invalid={Boolean(error)} aria-describedby={[hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined}
      autoComplete={newPassword ? 'new-password' : 'current-password'} required minLength={newPassword ? 8 : undefined} disabled={disabled} />
    <button type="button" onClick={() => setVisible(!visible)} aria-controls={id} aria-pressed={visible} disabled={disabled}>
      {visible ? 'ซ่อน' : 'แสดง'}</button></div>
    {hint && <small id={`${id}-hint`} className="auth-field-hint">{hint}</small>}
    {error && <small id={`${id}-error`} className="auth-input-error" role="alert">{error}</small>}
  </div>
}
