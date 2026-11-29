import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../../../lib/supabase/client'
import { useAuth } from '../auth-context'
import { authErrorCode, authErrorMessage } from '../auth-links'
import { AuthCard, Feedback } from '../components/AuthFrame'
import { PasswordField } from '../components/PasswordField'
import { InstitutionField } from '../components/InstitutionField'

function CredentialsPage({ register }: { register: boolean }) {
  const navigate = useNavigate()
  const location = useLocation()
  const flash: unknown = location.state?.message
  const { notice, clearLinkError } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState(register && typeof location.state?.email === 'string' ? location.state.email : '')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [institution, setInstitution] = useState('')
  const [other, setOther] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const form = useRef<HTMLFormElement>(null)
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [submitted, setSubmitted] = useState(false)
  const errors: Record<string, string> = register ? {
    fullName: !name.trim() ? 'กรุณากรอกชื่อ–นามสกุล' : '',
    email: !email.trim() ? 'กรุณากรอกอีเมล' : !/^[^\s@]+@[^\s@]+$/.test(email.trim()) ? 'กรุณาตรวจรูปแบบอีเมล เช่น name@example.com' : '',
    institutionOther: institution === 'other' && !other.trim() ? 'กรุณาระบุชื่อสถาบัน / หน่วยงาน' : '',
    password: !password.trim() ? 'กรุณากรอกรหัสผ่าน' : password.length < 8 ? 'ใช้รหัสผ่านอย่างน้อย 8 ตัวอักษร'
      : new TextEncoder().encode(password).length > 72 ? 'รหัสผ่านยาวเกิน 72 ไบต์ กรุณาลดความยาว' : '',
    confirmation: !confirmation ? 'กรุณายืนยันรหัสผ่าน' : password !== confirmation ? 'รหัสผ่านทั้งสองช่องไม่ตรงกัน' : '',
  } : {}
  const fieldError = (field: string) => (submitted || touched[field]) ? errors[field] || undefined : undefined
  const touch = (field: string) => setTouched(previous => ({ ...previous, [field]: true }))

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!supabase || busy) return
    setError(null)
    if (register) {
      setSubmitted(true)
      const invalidField = Object.keys(errors).find(field => errors[field])
      if (invalidField) {
        const element = form.current?.elements.namedItem(invalidField)
        if (element instanceof HTMLElement) element.focus()
        return
      }
    }
    setBusy(true)
    clearLinkError()
    try {
      if (register) {
        const { data, error: authError } = await supabase.auth.signUp({ email: email.trim(), password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback`, data: {
            full_name: name.trim(), institution_id: institution && institution !== 'other' ? institution : null,
            institution_other: institution === 'other' ? other.trim() : null,
          } } })
        if (!active.current) return
        if (authError) throw authError
        setPassword(''); setConfirmation('')
        // With confirmation disabled Auth creates a session. Route guards still
        // require API-confirmed membership approval before opening Education.
        // Keep the verification fallback for existing confirmation environments.
        navigate(data?.session ? '/membership' : '/verify-email', {
          state: { email: email.trim(), justRegistered: true }, replace: true,
        })
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (!active.current) return
        if (authError) throw authError
        setPassword('')
        // GuestGate redirects only after Members API confirms current access.
      }
    } catch (authError) {
      if (!active.current) return
      if (authErrorCode(authError) === 'email_not_confirmed') navigate('/verify-email', { state: { email: email.trim() } })
      else setError(authErrorMessage(authError))
    } finally { if (active.current) setBusy(false) }
  }

  return <AuthCard title={register ? 'สมัครบัญชีอาจารย์' : 'ยินดีต้อนรับกลับ'}
    subtitle={register ? 'สมัครบัญชีและรอผู้ดูแลอนุมัติ ก่อนเข้าถึงสื่อการสอนทุกหมวด' : 'เข้าสู่ระบบเพื่อใช้สื่อการสอนและพื้นที่สำรวจระบบ EV'}>
    {notice && <Feedback kind="success">{notice}</Feedback>}
    {typeof flash === 'string' && <Feedback kind="success">{flash}</Feedback>}
    {error && <Feedback>{error}</Feedback>}
    <form ref={form} onSubmit={submit} noValidate={register} className="auth-form" aria-busy={busy}>
      {register && <div className="auth-field"><label htmlFor="full-name">ชื่อ–นามสกุล</label>
        <input id="full-name" name="fullName" value={name} onChange={(event) => setName(event.target.value)} onBlur={() => touch('fullName')}
          aria-invalid={Boolean(fieldError('fullName'))} aria-describedby={fieldError('fullName') ? 'full-name-error' : undefined}
          autoComplete="name" required maxLength={200} disabled={busy} />
        {fieldError('fullName') && <small id="full-name-error" className="auth-input-error" role="alert">{fieldError('fullName')}</small>}
      </div>}
      <div className="auth-field"><label htmlFor="email">อีเมล</label>
        <input id="email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} onBlur={() => touch('email')}
          aria-invalid={Boolean(fieldError('email'))} aria-describedby={fieldError('email') ? 'email-error' : undefined}
          autoComplete="username" required maxLength={254} disabled={busy} />
        {fieldError('email') && <small id="email-error" className="auth-input-error" role="alert">{fieldError('email')}</small>}
      </div>
      {register && <InstitutionField value={institution} onChange={setInstitution} other={other} onOtherChange={setOther} disabled={busy}
        otherError={fieldError('institutionOther')} onOtherBlur={() => touch('institutionOther')} />}
      <PasswordField label="รหัสผ่าน" name="password" value={password} onChange={setPassword} newPassword={register} disabled={busy}
        error={fieldError('password')} onBlur={() => touch('password')}
        hint={register ? 'อย่างน้อย 8 ตัวอักษร ความยาวไม่เกิน 72 ไบต์ (ภาษาไทยใช้หลายไบต์ต่อตัว)' : undefined} />
      {register ? <>
        <PasswordField label="ยืนยันรหัสผ่าน" name="confirmation" value={confirmation} onChange={setConfirmation} newPassword disabled={busy}
          error={fieldError('confirmation')} onBlur={() => touch('confirmation')} />
        <div className="auth-email-review"><span>ตรวจอีเมลสำหรับเข้าสู่ระบบและกู้คืนรหัสผ่าน</span><strong>{email.trim() || 'กรอกอีเมลด้านบน'}</strong>
          <small>สมัคร → รอ Admin อนุมัติ → เข้าใช้งาน โดยไม่ต้องกดลิงก์ยืนยันอีเมล</small></div>
      </> : <Link to="/forgot-password" className="auth-forgot">ลืมรหัสผ่าน?</Link>}
      <button className="auth-primary" disabled={busy}>{busy ? 'กำลังดำเนินการ…' : register ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}</button>
    </form>
    <p className="auth-switch">{register ? 'มีบัญชีแล้ว?' : 'ยังไม่มีบัญชี?'} <Link to={register ? '/login' : '/register'}>{register ? 'เข้าสู่ระบบ' : 'สมัครบัญชีอาจารย์'}</Link></p>
  </AuthCard>
}
export function LoginPage() { return <CredentialsPage register={false} /> }
export function RegisterPage() { return <CredentialsPage register /> }
