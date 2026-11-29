import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../../../lib/supabase/client'
import { useAuth } from '../auth-context'
import { authErrorMessage } from '../auth-links'
import { AuthCard, Feedback } from '../components/AuthFrame'

function EmailPage({ recovery }: { recovery: boolean }) {
  const location = useLocation()
  const { session } = useAuth()
  const initialEmail: unknown = location.state?.email
  const [email, setEmail] = useState(typeof initialEmail === 'string' ? initialEmail : session?.user.email ?? '')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lockedEmail = !recovery && typeof initialEmail === 'string' && Boolean(initialEmail)
  const [retryAt, setRetryAt] = useState(() => !recovery && location.state?.justRegistered ? Date.now() + 60000 : 0)
  const [now, setNow] = useState(() => Date.now())
  const remaining = Math.max(0, Math.ceil((retryAt - now) / 1000))
  useEffect(() => {
    if (retryAt <= Date.now()) return
    const timer = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= retryAt) clearInterval(timer)
    }, 1000)
    return () => clearTimeout(timer)
  }, [retryAt])
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!supabase || busy || remaining > 0) return
    setBusy(true); setError(null); setSent(false)
    try {
      const result = recovery
        ? await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` })
        : await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/auth/callback` } })
      if (result.error) throw result.error
      setSent(true)
      setNow(Date.now()); setRetryAt(Date.now() + 60000)
    } catch (authError) { setError(authErrorMessage(authError)) }
    finally { setBusy(false) }
  }
  return <AuthCard title={recovery ? 'ลืมรหัสผ่าน' : 'ยืนยันอีเมลของคุณ'}
    subtitle={recovery ? 'กรอกอีเมลของบัญชีเพื่อรับลิงก์ตั้งรหัสผ่านใหม่' : 'เปิดอีเมลที่ใช้สมัครและกดลิงก์ยืนยัน ตรวจโฟลเดอร์สแปมหากยังไม่พบ'}>
    {sent && <Feedback kind="success">หากบัญชีนี้สามารถรับอีเมลได้ ระบบจะส่งลิงก์ให้ กรุณาตรวจกล่องจดหมายและใช้ลิงก์ล่าสุด</Feedback>}
    {error && <Feedback>{error}</Feedback>}
    {!recovery && <ol className="auth-signup-steps" aria-label="ขั้นตอนเริ่มใช้งาน">
      <li aria-current="step">1. ยืนยันอีเมล</li><li>2. รอ Admin อนุมัติ</li><li>3. เข้าใช้งาน</li>
    </ol>}
    <form onSubmit={submit} className="auth-form" aria-busy={busy}>
      <div className="auth-field"><label htmlFor="recovery-email">อีเมล</label><input id="recovery-email" type="email" required autoComplete="email"
        value={email} readOnly={lockedEmail} onChange={(event) => { setEmail(event.target.value); setSent(false); setError(null) }} disabled={busy}
        aria-describedby={lockedEmail ? 'registered-email-note' : undefined} />
        {lockedEmail && <small id="registered-email-note" className="auth-field-hint">อีเมลที่ใช้สมัครบัญชีนี้</small>}
      </div>
      <button className="auth-primary" disabled={busy || remaining > 0}>{busy ? 'กำลังส่ง…' : remaining > 0 ? `ส่งอีกครั้งได้ใน ${remaining} วินาที` : recovery ? 'ส่งลิงก์ตั้งรหัสผ่านใหม่' : 'ส่งอีเมลยืนยันอีกครั้ง'}</button>
    </form>
    {lockedEmail && <div className="auth-email-correction">
      <Link to="/register" state={{ email }}>อีเมลไม่ถูกต้อง? กลับไปสมัครด้วยอีเมลที่ถูกต้อง</Link>
      <p>การสมัครใหม่ไม่เปลี่ยนอีเมลของบัญชีเดิม</p>
    </div>}
    <p className="auth-field-hint">ลิงก์ใช้ได้ครั้งเดียว หากเคยยืนยันอีเมลแล้วให้เข้าสู่ระบบได้เลย</p>
    <Link className="auth-back" to="/login">กลับไปเข้าสู่ระบบ</Link>
  </AuthCard>
}
export function VerifyEmailPage() { return <EmailPage recovery={false} /> }
export function ForgotPasswordPage() { return <EmailPage recovery /> }
