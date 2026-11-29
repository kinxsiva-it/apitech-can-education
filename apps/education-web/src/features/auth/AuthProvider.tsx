import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { MemberAccess } from '@apitech/contracts'
import { AUTH_STORAGE_KEY, initialAuthLink, supabase } from '../../lib/supabase/client'
import { AuthContext } from './auth-context'
import { apiErrorMessage, getMemberAccess } from './membership-api'

interface AccessResult { token: string; userId: string; access: MemberAccess | null; error: string | null }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const sessionRef = useRef<Session | null>(null)
  const initialRecoveryPending = useRef(initialAuthLink.recovery)
  const [allowPreviousAccess, setAllowPreviousAccess] = useState(false)
  const [initialized, setInitialized] = useState(!supabase)
  const [result, setResult] = useState<AccessResult | null>(null)
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const [recoveryOwner, setRecoveryOwner] = useState<string | null>(null)
  const [linkError, setLinkError] = useState(initialAuthLink.error)
  const token = session?.access_token
  const userId = session?.user.id

  useEffect(() => {
    if (!supabase) return
    let active = true
    let eventSeen = false
    function acceptSession(event: string, next: Session | null) {
      const previous = sessionRef.current
      const sameUserRefresh = event === 'TOKEN_REFRESHED' && Boolean(
        previous && next && previous.user.id === next.user.id,
      )
      setAllowPreviousAccess(sameUserRefresh)
      if (!sameUserRefresh && (previous?.access_token !== next?.access_token || previous?.user.id !== next?.user.id)) setResult(null)
      if (event === 'PASSWORD_RECOVERY' && next) setRecoveryOwner(next.user.id)
      else if (!next || previous?.user.id !== next.user.id) {
        setRecoveryOwner(initialRecoveryPending.current && next ? next.user.id : null)
      }
      // A URL marker may bind once at bootstrap, never to a later account.
      initialRecoveryPending.current = false
      sessionRef.current = next
      setSession(next)
      setInitialized(true)
    }
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (!active) return
      eventSeen = true
      acceptSession(event, next)
    })
    supabase.auth.getSession().then(({ data: current, error }) => {
      if (!active || eventSeen) return
      acceptSession('INITIAL_SESSION', error ? null : current.session)
      if (error) setNotice('ไม่สามารถคืนค่าเซสชันได้ กรุณาเข้าสู่ระบบใหม่')
      setInitialized(true)
    }).catch(() => {
      if (active && !eventSeen) { setInitialized(true); setNotice('ติดต่อระบบเข้าสู่ระบบไม่ได้ กรุณาลองใหม่') }
    })
    return () => { active = false; data.subscription.unsubscribe() }
  }, [])

  const refreshAccess = useCallback(() => setRevision((value) => value + 1), [])
  useEffect(() => {
    if (!token || !userId) return
    const controller = new AbortController()
    let active = true
    getMemberAccess(token, controller.signal).then((access) => {
      if (access.user_id !== userId) throw new Error('Identity mismatch')
      if (active) setResult({ token, userId, access, error: null })
    }).catch((error: unknown) => {
      if (active) setResult({ token, userId, access: null, error: apiErrorMessage(error) })
    })
    return () => { active = false; controller.abort() }
  }, [token, userId, revision])

  useEffect(() => {
    if (!token) return
    const refreshWhenVisible = () => { if (document.visibilityState === 'visible') refreshAccess() }
    window.addEventListener('focus', refreshWhenVisible)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    const timer = setInterval(refreshWhenVisible, 30000)
    return () => { window.removeEventListener('focus', refreshWhenVisible); document.removeEventListener('visibilitychange', refreshWhenVisible); clearInterval(timer) }
  }, [token, refreshAccess])

  const signOut = useCallback(async () => {
    // Hide protected UI immediately, even if the Auth server is unreachable.
    sessionRef.current = null; initialRecoveryPending.current = false
    setSession(null); setResult(null); setRecoveryOwner(null); setAllowPreviousAccess(false); setLinkError(null)
    try {
      const response = await supabase?.auth.signOut({ scope: 'local' })
      setNotice(response?.error ? 'ออกจากระบบในเครื่องนี้แล้ว กรุณาตรวจการเชื่อมต่อก่อนเข้าสู่ระบบอีกครั้ง' : null)
    } catch { setNotice('ออกจากระบบในเครื่องนี้แล้ว กรุณาตรวจการเชื่อมต่อ') }
    finally {
      try { localStorage.removeItem(AUTH_STORAGE_KEY); localStorage.removeItem(`${AUTH_STORAGE_KEY}-code-verifier`) } catch { /* Persistence may be unavailable. */ }
    }
  }, [])

  // Only automatic refresh for the same owner may retain verified access while
  // the API rechecks permissions. Errors/revocation replace it; account changes clear it.
  const current = token && result && result.userId === userId &&
    (result.token === token || allowPreviousAccess) ? result : null
  const recovery = Boolean(userId && recoveryOwner === userId)
  return <AuthContext.Provider value={{ initialized, configured: Boolean(supabase), session,
    access: current?.access ?? null, accessLoading: Boolean(token) && (!current || current.token !== token), accessError: current?.error ?? null,
    notice, recovery, linkError, signOut, refreshAccess, clearLinkError: () => setLinkError(null) }}>{children}</AuthContext.Provider>
}
