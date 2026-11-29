import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import type { ReactNode } from 'react'
import type { MemberAccess } from '@apitech/contracts'

const mock = vi.hoisted(() => ({
  session: null as Session | null,
  listener: null as ((event: string, session: Session | null) => void) | null,
  link: { error: null as string | null, recovery: false },
  signUp: vi.fn(), signIn: vi.fn(), signOut: vi.fn(), updateUser: vi.fn(), resend: vi.fn(), reset: vi.fn(),
}))
vi.mock('../src/lib/supabase/client', () => ({
  initialAuthLink: mock.link, AUTH_STORAGE_KEY: 'test-auth',
  supabase: { auth: {
    getSession: () => Promise.resolve({ data: { session: mock.session }, error: null }),
    onAuthStateChange: (listener: typeof mock.listener) => {
      mock.listener = listener
      return { data: { subscription: { unsubscribe: () => { mock.listener = null } } } }
    },
    signUp: mock.signUp, signInWithPassword: mock.signIn, signOut: mock.signOut,
    updateUser: mock.updateUser, resend: mock.resend, resetPasswordForEmail: mock.reset,
  } },
}))
vi.mock('../src/ui/workspace/EducationWorkspace', () => ({
  EducationWorkspace: ({ accountActions }: { accountActions: ReactNode }) => <main data-testid="workspace">Lesson workspace{accountActions}<input aria-label="Lesson notes" /></main>,
}))
import { AuthProvider } from '../src/features/auth/AuthProvider'
import { AuthRoutes } from '../src/app/AuthRoutes'
import { parseMemberAccess } from '../src/features/auth/membership-api'
import { readAuthLink } from '../src/features/auth/auth-links'

const userId = 'test-member'
const session = (id = userId, token = 'token-one') => ({ access_token: token, user: { id, email: 'teacher@example.test' } }) as Session
const access = (status: MemberAccess['status'] = 'approved', id = userId): MemberAccess => ({
  user_id: id, role: 'instructor', status, version: 1, email_confirmed: true,
  can_access_education: status === 'approved',
  latest_request: { id: 'request-one', status: status === 'rejected' ? 'rejected' : status === 'pending' ? 'pending' : 'approved', round_no: 1, version: 1, reason: status === 'rejected' ? 'กรุณาตรวจชื่อสถาบัน' : null },
})
let currentAccess: MemberAccess
let apiFailure = false
let deferAccess: Promise<Response> | null = null
let profileRevision = 2
let requests: { url: string; init?: RequestInit }[]

function mount(path = '/learn') {
  return render(<MemoryRouter initialEntries={[path]}><AuthProvider><AuthRoutes /></AuthProvider></MemoryRouter>)
}
beforeEach(() => {
  mock.session = null; mock.listener = null; mock.link.error = null; mock.link.recovery = false
  for (const fn of [mock.signUp, mock.signIn, mock.signOut, mock.updateUser, mock.resend, mock.reset]) fn.mockReset().mockResolvedValue({ error: null })
  currentAccess = access(); apiFailure = false; deferAccess = null; profileRevision = 2; requests = []
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    requests.push({ url, init })
    if (url.endsWith('/members/me')) {
      if (deferAccess) return deferAccess
      return Response.json(apiFailure ? {} : currentAccess, { status: apiFailure ? 503 : 200 })
    }
    if (url.includes('/institutions?')) return Response.json([{ id: 'school-one', name: 'วิทยาลัยตัวอย่าง' }])
    if (url.endsWith('/profile')) {
      if (init?.method === 'PATCH') profileRevision += 1
      return Response.json({ user_id: userId, full_name: 'อาจารย์ตัวอย่าง', institution_id: null, institution_other: null, revision: profileRevision })
    }
    if (url.endsWith('/requests')) { currentAccess = access('pending'); return Response.json('request-two') }
    throw new Error(`Unexpected request: ${url}`)
  }))
})
afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear() })

describe('membership route boundaries', () => {
  it('opens the public landing page and navigates to login from its header', async () => {
    mount('/')
    expect(await screen.findByRole('heading', { name: /เปิดมุมมองใหม่/ })).toBeTruthy()
    const header = screen.getByRole('banner')
    const login = header.querySelector('a[href="/login"]')
    expect(login).toBeTruthy()
    await userEvent.click(login as HTMLAnchorElement)
    expect(await screen.findByRole('heading', { name: 'ยินดีต้อนรับกลับ' })).toBeTruthy()
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
  it('keeps the landing page public for approved members with a classroom link', async () => {
    mock.session = session(); mount('/')
    expect(await screen.findByRole('heading', { name: /เปิดมุมมองใหม่/ })).toBeTruthy()
    await waitFor(() => expect(screen.getAllByRole('link', { name: 'เข้าสู่ห้องเรียน' }).length).toBeGreaterThan(0))
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
  it('preserves expired email handling when Auth redirects to the site root', async () => {
    mock.link.error = 'expired'; mount('/')
    expect(await screen.findByRole('heading', { name: 'ลิงก์หมดอายุหรือถูกใช้แล้ว' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: /เปิดมุมมองใหม่/ })).toBeNull()
  })
  it('opens recovery instead of the landing page for a recovery session at root', async () => {
    mock.session = session(); mock.link.recovery = true; mount('/')
    expect(await screen.findByRole('heading', { name: 'ตั้งรหัสผ่านใหม่' })).toBeTruthy()
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
  it('redirects a guest who opens a protected URL to login', async () => {
    mount()
    expect(await screen.findByRole('heading', { name: 'ยินดีต้อนรับกลับ' })).toBeTruthy()
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
  it.each(['pending', 'rejected', 'suspended'] as const)('blocks a %s member', async (status) => {
    mock.session = session(); currentAccess = access(status); mount()
    const titles = { pending: 'รอผู้ดูแลอนุมัติ', rejected: 'คำขอยังไม่ผ่านการอนุมัติ', suspended: 'บัญชีถูกระงับสิทธิ์' }
    expect(await screen.findByRole('heading', { name: titles[status] })).toBeTruthy()
    expect(screen.queryByTestId('workspace')).toBeNull()
    if (status === 'suspended') expect(screen.queryByRole('button', { name: 'บันทึกข้อมูลและส่งคำขอพิจารณา' })).toBeNull()
  })
  it('allows only server-confirmed access, forwarding the session bearer token', async () => {
    mock.session = session(); mount()
    expect(await screen.findByTestId('workspace')).toBeTruthy()
    expect(requests[0].init?.headers).toEqual({ Authorization: 'Bearer token-one' })
  })
  it('fails closed when the Members API is unavailable', async () => {
    mock.session = session(); apiFailure = true; mount()
    expect(await screen.findByRole('heading', { name: 'ตรวจสอบสิทธิ์ไม่ได้' })).toBeTruthy()
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
  it('does not reuse approval across users or accept an identity mismatch', async () => {
    mock.session = session(); mount(); await screen.findByTestId('workspace')
    await act(async () => { mock.listener?.('SIGNED_IN', session('another-user', 'another-token')) })
    expect(screen.queryByTestId('workspace')).toBeNull()
    expect(await screen.findByRole('heading', { name: 'ตรวจสอบสิทธิ์ไม่ได้' })).toBeTruthy()
  })
  it('preserves lesson state during a refresh and removes access when suspended', async () => {
    mock.session = session(); mount(); await screen.findByTestId('workspace')
    fireEvent.change(screen.getByLabelText('Lesson notes'), { target: { value: 'keep this lesson state' } })
    let resolve!: (value: Response) => void
    deferAccess = new Promise((done) => { resolve = done })
    fireEvent.focus(window)
    await waitFor(() => expect(requests.filter((r) => r.url.endsWith('/members/me')).length).toBe(2))
    expect((screen.getByLabelText('Lesson notes') as HTMLInputElement).value).toBe('keep this lesson state')
    await act(async () => resolve(Response.json(access('suspended'))))
    expect(await screen.findByRole('heading', { name: 'บัญชีถูกระงับสิทธิ์' })).toBeTruthy()
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
  it('removes protected UI and cached session even if remote logout fails', async () => {
    mock.session = session(); mock.signOut.mockRejectedValue(new Error('offline')); localStorage.setItem('test-auth', 'session-placeholder')
    mount(); await screen.findByTestId('workspace')
    await userEvent.click(screen.getByRole('button', { name: 'ออกจากระบบ' }))
    expect(await screen.findByRole('heading', { name: 'ยินดีต้อนรับกลับ' })).toBeTruthy()
    await waitFor(() => expect(localStorage.getItem('test-auth')).toBeNull())
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
})

describe('forms and email links', () => {
  it('signs in through Auth, then waits for API approval before opening lessons', async () => {
    mock.signIn.mockImplementation(async () => {
      mock.listener?.('SIGNED_IN', session())
      return { error: null }
    })
    mount('/login'); await screen.findByRole('heading', { name: 'ยินดีต้อนรับกลับ' })
    fireEvent.change(screen.getByLabelText('อีเมล'), { target: { value: 'teacher@example.test' } })
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'example-password' } })
    await userEvent.click(screen.getByRole('button', { name: 'เข้าสู่ระบบ' }))
    expect(await screen.findByTestId('workspace')).toBeTruthy()
    expect(mock.signIn).toHaveBeenCalledWith({ email: 'teacher@example.test', password: 'example-password' })
  })
  it('shows a safe login error without displaying the server message', async () => {
    mock.signIn.mockResolvedValue({ error: { code: 'invalid_credentials', message: 'internal-server-details' } })
    mount('/login'); await screen.findByRole('heading', { name: 'ยินดีต้อนรับกลับ' })
    fireEvent.change(screen.getByLabelText('อีเมล'), { target: { value: 'teacher@example.test' } })
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'wrong-password' } })
    await userEvent.click(screen.getByRole('button', { name: 'เข้าสู่ระบบ' }))
    expect((await screen.findByRole('alert')).textContent).toContain('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
    expect(screen.queryByText('internal-server-details')).toBeNull()
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
  it.each(['/verify-email', '/forgot-password'])('requests the correct email link from %s', async (path) => {
    mount(path); const email = await screen.findByLabelText('อีเมล')
    fireEvent.change(email, { target: { value: 'teacher@example.test' } })
    const recovery = path === '/forgot-password'
    await userEvent.click(screen.getByRole('button', { name: recovery ? 'ส่งลิงก์ตั้งรหัสผ่านใหม่' : 'ส่งอีเมลยืนยันอีกครั้ง' }))
    if (recovery) expect(mock.reset).toHaveBeenCalledWith('teacher@example.test', { redirectTo: `${window.location.origin}/reset-password` })
    else expect(mock.resend).toHaveBeenCalledWith({ type: 'signup', email: 'teacher@example.test', options: { emailRedirectTo: `${window.location.origin}/auth/callback` } })
    expect(await screen.findByRole('status')).toBeTruthy()
  })
  it('rejects mismatching passwords without sending a signup request', async () => {
    mount('/register')
    await screen.findByRole('heading', { name: 'สมัครบัญชีอาจารย์' })
    fireEvent.change(screen.getByLabelText('ชื่อ–นามสกุล'), { target: { value: 'Teacher' } })
    fireEvent.change(screen.getByLabelText('อีเมล'), { target: { value: 'teacher@example.test' } })
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'example-password' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่าน'), { target: { value: 'different-password' } })
    await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
    expect(await screen.findByRole('alert')).toBeTruthy(); expect(mock.signUp).not.toHaveBeenCalled()
  })
  it('submits only profile metadata with the email callback URL', async () => {
    mount('/register'); await screen.findByRole('heading', { name: 'สมัครบัญชีอาจารย์' })
    fireEvent.change(screen.getByLabelText('ชื่อ–นามสกุล'), { target: { value: 'Teacher' } })
    fireEvent.change(screen.getByLabelText('อีเมล'), { target: { value: 'teacher@example.test' } })
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'example-password' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่าน'), { target: { value: 'example-password' } })
    await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
    await waitFor(() => expect(mock.signUp).toHaveBeenCalledOnce())
    expect(mock.signUp.mock.calls[0][0].options).toEqual({ emailRedirectTo: `${window.location.origin}/auth/callback`, data: { full_name: 'Teacher', institution_id: null, institution_other: null } })
  })
  it('saves the profile before resubmitting with the returned revision', async () => {
    mock.session = session(); currentAccess = access('rejected'); mount('/membership')
    const submit = await screen.findByRole('button', { name: 'บันทึกข้อมูลและส่งคำขอพิจารณา' })
    await userEvent.click(submit)
    expect(await screen.findByRole('heading', { name: 'รอผู้ดูแลอนุมัติ' })).toBeTruthy()
    const writes = requests.filter((r) => r.init?.method !== 'GET')
    expect(writes.map((r) => r.init?.method)).toEqual(['PATCH', 'POST'])
    expect(JSON.parse(writes[0].init?.body as string).expectedRevision).toBe(2)
    expect(JSON.parse(writes[1].init?.body as string).expectedRevision).toBe(3)
  })
  it('shows an expired link without rendering its raw error description', async () => {
    mock.link.error = 'expired'; mount('/auth/callback')
    expect(await screen.findByRole('heading', { name: 'ลิงก์หมดอายุหรือถูกใช้แล้ว' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'ขออีเมลยืนยันใหม่' })).toBeTruthy()
  })
  it('does not allow a normal signed-in session to use recovery form', async () => {
    mock.session = session(); mount('/reset-password')
    expect(await screen.findByRole('heading', { name: 'กรุณาเปิดลิงก์ตั้งรหัสผ่านล่าสุด' })).toBeTruthy()
    expect(mock.updateUser).not.toHaveBeenCalled()
  })
  it('allows a recovery session to set its own password then requires login', async () => {
    mock.session = session(); mock.link.recovery = true; mount('/reset-password')
    await screen.findByRole('heading', { name: 'ตั้งรหัสผ่านใหม่' })
    fireEvent.change(screen.getByLabelText('รหัสผ่านใหม่'), { target: { value: 'new-example-password' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่านใหม่'), { target: { value: 'new-example-password' } })
    await userEvent.click(screen.getByRole('button', { name: 'บันทึกรหัสผ่านใหม่' }))
    expect(await screen.findByRole('heading', { name: 'ยินดีต้อนรับกลับ' })).toBeTruthy()
    expect(mock.updateUser).toHaveBeenCalledWith({ password: 'new-example-password' })
    expect(mock.signOut).toHaveBeenCalledWith({ scope: 'local' })
  })
})

describe('P1 recovery and token refresh regressions', () => {
  it('keeps the exact workspace and input while a new token is verified for the same user', async () => {
    mock.session = session(); mount(); await screen.findByTestId('workspace')
    const input = screen.getByLabelText('Lesson notes')
    fireEvent.change(input, { target: { value: 'keep my lesson' } })
    let resolve!: (response: Response) => void
    deferAccess = new Promise(done => { resolve = done })
    await act(async () => { mock.listener?.('TOKEN_REFRESHED', session(userId, 'refreshed-token')) })
    expect(screen.getByLabelText('Lesson notes')).toBe(input)
    await act(async () => { resolve(Response.json(access())) })
    expect(screen.getByLabelText('Lesson notes')).toBe(input)
    expect((input as HTMLInputElement).value).toBe('keep my lesson')
    expect(requests.some(r => new Headers(r.init?.headers).get('Authorization') === 'Bearer refreshed-token')).toBe(true)
  })

  it.each(['revoked', 'unavailable'] as const)('closes the workspace when new-token authorization is %s', async failure => {
    mock.session = session(); mount(); await screen.findByTestId('workspace')
    if (failure === 'revoked') currentAccess = access('suspended')
    else apiFailure = true
    await act(async () => { mock.listener?.('TOKEN_REFRESHED', session(userId, 'refreshed-token')) })
    await screen.findByRole('heading', { name: failure === 'revoked' ? 'บัญชีถูกระงับสิทธิ์' : 'ตรวจสอบสิทธิ์ไม่ได้' })
    expect(screen.queryByTestId('workspace')).toBeNull()
  })

  it('does not treat a new sign-in as automatic refresh, even for the same user', async () => {
    mock.session = session(); mount(); await screen.findByTestId('workspace')
    let resolve!: (response: Response) => void
    deferAccess = new Promise(done => { resolve = done })
    await act(async () => { mock.listener?.('SIGNED_IN', session(userId, 'new-signin-token')) })
    expect(screen.queryByTestId('workspace')).toBeNull()
    await act(async () => { resolve(Response.json(access())) })
    await screen.findByTestId('workspace')
  })

  it('ignores an old refresh response after a newer token is denied', async () => {
    mock.session = session(); mount(); await screen.findByTestId('workspace')
    let resolveOld!: (response: Response) => void
    deferAccess = new Promise(done => { resolveOld = done })
    await act(async () => { mock.listener?.('TOKEN_REFRESHED', session(userId, 'older-token')) })
    deferAccess = null; currentAccess = access('suspended')
    await act(async () => { mock.listener?.('TOKEN_REFRESHED', session(userId, 'newer-token')) })
    await screen.findByRole('heading', { name: 'บัญชีถูกระงับสิทธิ์' })
    await act(async () => { resolveOld(Response.json(access())) })
    expect(screen.queryByTestId('workspace')).toBeNull()
  })

  it('retains profile edits and saves using the refreshed token and original profile revision', async () => {
    mock.session = session(); currentAccess = access('rejected'); mount('/membership')
    const input = await screen.findByLabelText('ชื่อ–นามสกุล')
    fireEvent.change(input, { target: { value: 'Updated instructor' } })
    await act(async () => { mock.listener?.('TOKEN_REFRESHED', session(userId, 'profile-new-token')) })
    expect(screen.getByLabelText('ชื่อ–นามสกุล')).toBe(input)
    expect((input as HTMLInputElement).value).toBe('Updated instructor')
    expect(requests.filter(r => r.url.endsWith('/profile') && r.init?.method === 'GET')).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'บันทึกข้อมูลและส่งคำขอพิจารณา' }))
    await screen.findByRole('heading', { name: 'รอผู้ดูแลอนุมัติ' })
    const patch = requests.find(r => r.init?.method === 'PATCH')!
    expect(new Headers(patch.init?.headers).get('Authorization')).toBe('Bearer profile-new-token')
    expect(JSON.parse(String(patch.init?.body))).toMatchObject({ fullName: 'Updated instructor', expectedRevision: 2 })
  })

  it('keeps profile edits after a conflict and reloads only on explicit request', async () => {
    mock.session = session(); currentAccess = access('rejected'); mount('/membership')
    const input = await screen.findByLabelText('ชื่อ–นามสกุล')
    fireEvent.change(input, { target: { value: 'Unsaved instructor' } })
    profileRevision = 9
    const previousFetch = fetch
    vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => {
      if (init?.method === 'PATCH') {
        expect(JSON.parse(String(init.body)).expectedRevision).toBe(2)
        return Promise.resolve(Response.json({}, { status: 409 }))
      }
      return previousFetch(url, init)
    }))
    await act(async () => { mock.listener?.('TOKEN_REFRESHED', session(userId, 'conflict-token')) })
    await userEvent.click(screen.getByRole('button', { name: 'บันทึกข้อมูลและส่งคำขอพิจารณา' }))
    await screen.findByText('ข้อมูลหรือสถานะเปลี่ยนแล้ว กรุณาโหลดข้อมูลล่าสุดก่อนลองใหม่')
    expect((screen.getByLabelText('ชื่อ–นามสกุล') as HTMLInputElement).value).toBe('Unsaved instructor')
    await userEvent.click(screen.getByRole('button', { name: 'โหลดข้อมูลล่าสุด' }))
    await waitFor(() => expect((screen.getByLabelText('ชื่อ–นามสกุล') as HTMLInputElement).value).toBe('อาจารย์ตัวอย่าง'))
  })

  it('never reuses a rejected member draft for another account', async () => {
    mock.session = session(); currentAccess = access('rejected'); mount('/membership')
    fireEvent.change(await screen.findByLabelText('ชื่อ–นามสกุล'), { target: { value: 'Private draft A' } })
    currentAccess = access('rejected', 'member-b')
    const previousFetch = fetch
    vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => url.endsWith('/profile')
      ? Promise.resolve(Response.json({user_id:'member-b',full_name:'Member B',institution_id:null,institution_other:null,revision:1}))
      : previousFetch(url, init)))
    await act(async () => { mock.listener?.('SIGNED_IN', session('member-b', 'member-b-token')) })
    expect(await screen.findByDisplayValue('Member B')).toBeTruthy()
    expect(screen.queryByDisplayValue('Private draft A')).toBeNull()
  })

  it('clears recovery and typed passwords on an ordinary sign-in for a different account', async () => {
    mock.session = session(); mock.link.recovery = true; mount('/reset-password')
    fireEvent.change(await screen.findByLabelText('รหัสผ่านใหม่'), { target: { value: 'dummy-new-password' } })
    currentAccess = access('approved', 'member-b')
    await act(async () => { mock.listener?.('SIGNED_IN', session('member-b', 'member-b-token')) })
    await screen.findByRole('heading', { name: 'กรุณาเปิดลิงก์ตั้งรหัสผ่านล่าสุด' })
    expect(screen.queryByLabelText('รหัสผ่านใหม่')).toBeNull()
    expect(mock.updateUser).not.toHaveBeenCalled()
  })

  it('starts a fresh empty recovery form when a new recovery grant belongs to another account', async () => {
    mock.session = session(); mock.link.recovery = true; mount('/reset-password')
    fireEvent.change(await screen.findByLabelText('รหัสผ่านใหม่'), { target: { value: 'dummy-new-password' } })
    currentAccess = access('approved', 'member-b')
    await act(async () => { mock.listener?.('PASSWORD_RECOVERY', session('member-b', 'recovery-b-token')) })
    expect((await screen.findByLabelText('รหัสผ่านใหม่') as HTMLInputElement).value).toBe('')
    expect(mock.updateUser).not.toHaveBeenCalled()
  })

  it('preserves a valid recovery form during same-owner automatic token refresh', async () => {
    mock.session = session(); mock.link.recovery = true; mount('/reset-password')
    const input = await screen.findByLabelText('รหัสผ่านใหม่')
    fireEvent.change(input, { target: { value: 'dummy-new-password' } })
    await act(async () => { mock.listener?.('TOKEN_REFRESHED', session(userId, 'recovery-refresh-token')) })
    expect(screen.getByLabelText('รหัสผ่านใหม่')).toBe(input)
    expect((input as HTMLInputElement).value).toBe('dummy-new-password')
  })

  it('does not log out a new account when an abandoned password update resolves', async () => {
    mock.session = session(); mock.link.recovery = true; mount('/reset-password')
    let resolve!: (result: { error: null }) => void
    mock.updateUser.mockImplementation(() => new Promise(done => { resolve = done }))
    fireEvent.change(await screen.findByLabelText('รหัสผ่านใหม่'), { target: { value: 'dummy-new-password' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่านใหม่'), { target: { value: 'dummy-new-password' } })
    await userEvent.click(screen.getByRole('button', { name: 'บันทึกรหัสผ่านใหม่' }))
    expect(mock.updateUser).toHaveBeenCalledOnce()
    currentAccess = access('approved', 'member-b')
    await act(async () => { mock.listener?.('SIGNED_IN', session('member-b', 'member-b-token')) })
    await act(async () => { resolve({ error: null }) })
    expect(mock.signOut).not.toHaveBeenCalled()
    expect(screen.queryByLabelText('รหัสผ่านใหม่')).toBeNull()
  })

  it('clears recovery on sign-out and does not restore it on the next ordinary sign-in', async () => {
    mock.session = session(); mock.link.recovery = true; mount('/reset-password')
    await screen.findByLabelText('รหัสผ่านใหม่')
    await act(async () => { mock.listener?.('SIGNED_OUT', null) })
    await act(async () => { mock.listener?.('SIGNED_IN', session()) })
    expect(screen.queryByLabelText('รหัสผ่านใหม่')).toBeNull()
  })
})

it('searching institutions with Enter does not submit signup, and explicit signup sends the selected ID', async () => {
  mount('/register')
  fireEvent.change(await screen.findByLabelText('ชื่อ–นามสกุล'), { target: { value: 'Test Instructor' } })
  fireEvent.change(screen.getByLabelText('อีเมล'), { target: { value: 'teacher@example.test' } })
  fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'test-password-only' } })
  fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่าน'), { target: { value: 'test-password-only' } })
  const combo = screen.getByRole('combobox', { name: 'เลือกสถาบัน' })
  await userEvent.type(combo, 'วิทยาลัย{Enter}')
  expect(mock.signUp).not.toHaveBeenCalled()
  await userEvent.click(await screen.findByRole('option', { name: 'วิทยาลัยตัวอย่าง' }))
  await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
  await waitFor(() => expect(mock.signUp).toHaveBeenCalledOnce())
  expect(mock.signUp.mock.calls[0][0].options.data.institution_id).toBe('school-one')
})

describe('registration error prevention', () => {
  it('routes an auto-confirmed signup to pending membership without sending a confirmation email', async () => {
    currentAccess = access('pending')
    mock.signUp.mockImplementation(async () => {
      const next = session()
      mock.session = next
      mock.listener?.('SIGNED_IN', next)
      return { data: { session: next }, error: null }
    })
    await fillValidRegistration()
    await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
    expect(await screen.findByRole('heading', { name: 'รอผู้ดูแลอนุมัติ' })).toBeTruthy()
    expect(screen.queryByTestId('workspace')).toBeNull()
    expect(screen.queryByRole('heading', { name: 'ยืนยันอีเมลของคุณ' })).toBeNull()
    expect(mock.resend).not.toHaveBeenCalled()
    expect(requests.some(request => request.url.endsWith('/members/me'))).toBe(true)
  })

  it('fails closed if access checking fails after an auto-confirmed signup', async () => {
    apiFailure = true
    mock.signUp.mockImplementation(async () => {
      const next = session()
      mock.listener?.('SIGNED_IN', next)
      return { data: { session: next }, error: null }
    })
    await fillValidRegistration()
    await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
    expect(await screen.findByRole('heading', { name: 'ตรวจสอบสิทธิ์ไม่ได้' })).toBeTruthy()
    expect(screen.queryByTestId('workspace')).toBeNull()
  })

  async function fillValidRegistration() {
    mount('/register')
    fireEvent.change(await screen.findByLabelText('ชื่อ–นามสกุล'), { target: { value: 'Test Instructor' } })
    fireEvent.change(screen.getByLabelText('อีเมล'), { target: { value: 'teacher@example.test' } })
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'test-password-only' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่าน'), { target: { value: 'test-password-only' } })
  }

  it('shows field errors and focuses the first invalid field without contacting Auth', async () => {
    mount('/register')
    await userEvent.click(await screen.findByRole('button', { name: 'สมัครสมาชิก' }))
    expect(document.activeElement).toBe(screen.getByLabelText('ชื่อ–นามสกุล'))
    expect(screen.getByLabelText('ชื่อ–นามสกุล').getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('กรุณากรอกชื่อ–นามสกุล')).toBeTruthy()
    expect(mock.signUp).not.toHaveBeenCalled()
  })

  it('rejects short passwords and removes mismatch errors as the user corrects the fields', async () => {
    await fillValidRegistration()
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'short' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่าน'), { target: { value: 'different' } })
    await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
    expect(screen.getByText('ใช้รหัสผ่านอย่างน้อย 8 ตัวอักษร')).toBeTruthy()
    expect(screen.getByText('รหัสผ่านทั้งสองช่องไม่ตรงกัน')).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByLabelText('รหัสผ่าน'))
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'valid-password' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่าน'), { target: { value: 'valid-password' } })
    expect(screen.queryByText('รหัสผ่านทั้งสองช่องไม่ตรงกัน')).toBeNull()
    expect(screen.getByLabelText('รหัสผ่าน').getAttribute('aria-invalid')).toBe('false')
    expect(mock.signUp).not.toHaveBeenCalled()
  })

  it('rejects whitespace-only Other names and focuses that field before signup', async () => {
    await fillValidRegistration()
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByRole('option', { name: 'อื่น ๆ — ระบุชื่อเอง' }))
    fireEvent.change(screen.getByLabelText('ชื่อสถาบัน / หน่วยงาน'), { target: { value: '   ' } })
    await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
    expect(document.activeElement).toBe(screen.getByLabelText('ชื่อสถาบัน / หน่วยงาน'))
    expect(screen.getByText('กรุณาระบุชื่อสถาบัน / หน่วยงาน')).toBeTruthy()
    expect(mock.signUp).not.toHaveBeenCalled()
  })

  it('rejects a password longer than 72 UTF-8 bytes without sending it to Auth', async () => {
    await fillValidRegistration()
    const password = 'ก'.repeat(25)
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: password } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่าน'), { target: { value: password } })
    await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
    expect(screen.getByText('รหัสผ่านยาวเกิน 72 ไบต์ กรุณาลดความยาว')).toBeTruthy()
    expect(mock.signUp).not.toHaveBeenCalled()
  })

  it('locks the submitted email on verification and returns to registration with no password retained', async () => {
    await fillValidRegistration()
    expect(screen.getByText('teacher@example.test')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'สมัครสมาชิก' }))
    await screen.findByRole('heading', { name: 'ยืนยันอีเมลของคุณ' })
    expect((screen.getByLabelText('อีเมล') as HTMLInputElement).readOnly).toBe(true)
    expect((screen.getByLabelText('อีเมล') as HTMLInputElement).value).toBe('teacher@example.test')
    expect(screen.getByRole('list', { name: 'ขั้นตอนเริ่มใช้งาน' })).toBeTruthy()
    expect((screen.getByRole('button', { name: /ส่งอีกครั้งได้ใน/ }) as HTMLButtonElement).disabled).toBe(true)
    await userEvent.click(screen.getByRole('link', { name: 'อีเมลไม่ถูกต้อง? กลับไปสมัครด้วยอีเมลที่ถูกต้อง' }))
    await screen.findByRole('heading', { name: 'สมัครบัญชีอาจารย์' })
    expect((screen.getByLabelText('อีเมล') as HTMLInputElement).value).toBe('teacher@example.test')
    expect((screen.getByLabelText('รหัสผ่าน') as HTMLInputElement).value).toBe('')
    expect(mock.signUp).toHaveBeenCalledOnce()
  })

  it('prevents repeat email sends during the local cooldown and enables retry at its deadline', async () => {
    mount('/verify-email')
    const email = await screen.findByLabelText('อีเมล')
    fireEvent.change(email, { target: { value: 'teacher@example.test' } })
    vi.useFakeTimers()
    try {
      await act(async () => { fireEvent.submit(email.closest('form')!) })
      expect(mock.resend).toHaveBeenCalledOnce()
      expect((screen.getByRole('button', { name: 'ส่งอีกครั้งได้ใน 60 วินาที' }) as HTMLButtonElement).disabled).toBe(true)
      await act(async () => { fireEvent.submit(email.closest('form')!) })
      expect(mock.resend).toHaveBeenCalledOnce()
      await act(async () => { vi.advanceTimersByTime(60000) })
      expect((screen.getByRole('button', { name: 'ส่งอีเมลยืนยันอีกครั้ง' }) as HTMLButtonElement).disabled).toBe(false)
    } finally { vi.useRealTimers() }
  })
})

describe('P1 acceptance cases supplied by the owner', () => {
  async function registerFields(overrides: { name?: string; email?: string; password?: string; confirmation?: string } = {}) {
    mount('/register')
    fireEvent.change(await screen.findByLabelText('ชื่อ–นามสกุล'), { target: { value: overrides.name ?? 'Test Instructor' } })
    fireEvent.change(screen.getByLabelText('อีเมล'), { target: { value: overrides.email ?? 'teacher@example.test' } })
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: overrides.password ?? 'test-password-only' } })
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่าน'), { target: { value: overrides.confirmation ?? overrides.password ?? 'test-password-only' } })
  }
  async function loginFields(email = 'teacher@example.test', password = 'test-password-only') {
    mount('/login')
    fireEvent.change(await screen.findByLabelText('อีเมล'), { target: { value: email } })
    fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: password } })
  }
  it.each([
    ['REG-003', {email:''}, 'กรุณากรอกอีเมล'],
    ['REG-004', {password:''}, 'กรุณากรอกรหัสผ่าน'],
    ['REG-005', {email:'invalid-email'}, 'กรุณาตรวจรูปแบบอีเมล เช่น name@example.com'],
    ['REG-011-name', {name:'   '}, 'กรุณากรอกชื่อ–นามสกุล'],
    ['REG-011-password', {password:'        '}, 'กรุณากรอกรหัสผ่าน'],
  ] as const)('%s blocks invalid input before Auth', async (_id, input, message) => {
    await registerFields(input)
    await userEvent.click(screen.getByRole('button', {name:'สมัครสมาชิก'}))
    expect(mock.signUp).not.toHaveBeenCalled()
    expect(screen.getByText(message)).toBeTruthy()
  })
  it('REG-006 displays a safe error when Auth explicitly reports an existing account', async () => {
    mock.signUp.mockResolvedValue({error:{code:'user_already_exists',message:'private-provider-detail'}})
    await registerFields()
    await userEvent.click(screen.getByRole('button',{name:'สมัครสมาชิก'}))
    expect(await screen.findByText('กรุณาลองเข้าสู่ระบบหรือใช้เมนูลืมรหัสผ่าน')).toBeTruthy()
    expect(screen.queryByText('private-provider-detail')).toBeNull()
  })
  it('REG-009 REG-010 preserves password characters and sends trimmed mixed-case email to Auth', async () => {
    await registerFields({email:'Teacher.Mixed@Example.test',password:'Ab!@# $%123xy'})
    await userEvent.click(screen.getByRole('button',{name:'สมัครสมาชิก'}))
    await waitFor(()=>expect(mock.signUp).toHaveBeenCalledOnce())
    expect(mock.signUp.mock.calls[0][0]).toMatchObject({email:'Teacher.Mixed@Example.test',password:'Ab!@# $%123xy'})
  })
  it('REG-012 UI-010 issues one signup request while submission is pending', async () => {
    let resolve!: (result:{error:null})=>void
    mock.signUp.mockImplementation(()=>new Promise(done=>{resolve=done}))
    await registerFields()
    await userEvent.dblClick(screen.getByRole('button',{name:'สมัครสมาชิก'}))
    expect(mock.signUp).toHaveBeenCalledOnce()
    expect((screen.getByRole('button',{name:'กำลังดำเนินการ…'}) as HTMLButtonElement).disabled).toBe(true)
    await act(async()=>{resolve({error:null})})
    await screen.findByRole('heading',{name:'ยืนยันอีเมลของคุณ'})
  })
  it('REG-013 does not force navigation after the user leaves a pending signup', async () => {
    let resolve!: (result:{error:null})=>void
    mock.signUp.mockImplementation(()=>new Promise(done=>{resolve=done}))
    await registerFields()
    await userEvent.click(screen.getByRole('button',{name:'สมัครสมาชิก'}))
    await userEvent.click(screen.getByRole('link',{name:'เข้าสู่ระบบ'}))
    await screen.findByRole('heading',{name:'ยินดีต้อนรับกลับ'})
    await act(async()=>{resolve({error:null})})
    expect(screen.getByRole('heading',{name:'ยินดีต้อนรับกลับ'})).toBeTruthy()
  })
  it.each([
    ['LOG-004','','test-password-only'],
    ['LOG-005','teacher@example.test',''],
    ['LOG-006','invalid-email','test-password-only'],
  ])('%s uses browser validity to block invalid login submission',async(_id,email,password)=>{
    await loginFields(email,password)
    await userEvent.click(screen.getByRole('button',{name:'เข้าสู่ระบบ'}))
    expect(mock.signIn).not.toHaveBeenCalled()
    expect(screen.getByLabelText(!email||!email.includes('@')?'อีเมล':'รหัสผ่าน').matches(':invalid')).toBe(true)
  })
  it('LOG-007 UI-004 submits login with Enter without changing password case', async () => {
    await loginFields('Teacher.Mixed@Example.test','ExactCase!123')
    await userEvent.click(screen.getByLabelText('รหัสผ่าน'))
    await userEvent.keyboard('{Enter}')
    expect(mock.signIn).toHaveBeenCalledWith({email:'Teacher.Mixed@Example.test',password:'ExactCase!123'})
  })
  it('LOG-009 UI-005 blocks duplicate login requests and displays loading',async()=>{
    let resolve!: (result:{error:{code:string}})=>void
    mock.signIn.mockImplementation(()=>new Promise(done=>{resolve=done}))
    await loginFields()
    await userEvent.dblClick(screen.getByRole('button',{name:'เข้าสู่ระบบ'}))
    expect(mock.signIn).toHaveBeenCalledOnce()
    expect((screen.getByRole('button',{name:'กำลังดำเนินการ…'}) as HTMLButtonElement).disabled).toBe(true)
    await act(async()=>{resolve({error:{code:'invalid_credentials'}})})
    await screen.findByRole('alert')
  })
  it('LOG-011 redirects an unconfirmed login to email verification', async()=>{
    mock.signIn.mockResolvedValue({error:{code:'email_not_confirmed'}})
    await loginFields()
    await userEvent.click(screen.getByRole('button',{name:'เข้าสู่ระบบ'}))
    await screen.findByRole('heading',{name:'ยืนยันอีเมลของคุณ'})
    expect(screen.queryByTestId('workspace')).toBeNull()
  })
  it('UI-003 toggles password visibility without changing its value',async()=>{
    await loginFields()
    const input=screen.getByLabelText('รหัสผ่าน') as HTMLInputElement
    expect(input.type).toBe('password')
    await userEvent.click(screen.getByRole('button',{name:'แสดง'}))
    expect(input.type).toBe('text');expect(input.value).toBe('test-password-only')
    await userEvent.click(screen.getByRole('button',{name:'ซ่อน'}))
    expect(input.type).toBe('password')
  })
  it('PWD-007 rejects mismatched recovery passwords without calling Auth',async()=>{
    mock.session=session();mock.link.recovery=true;mount('/reset-password')
    fireEvent.change(await screen.findByLabelText('รหัสผ่านใหม่'),{target:{value:'new-password-123'}})
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่านใหม่'),{target:{value:'other-password-123'}})
    await userEvent.click(screen.getByRole('button',{name:'บันทึกรหัสผ่านใหม่'}))
    expect(mock.updateUser).not.toHaveBeenCalled()
    expect(screen.getByText('รหัสผ่านทั้งสองช่องไม่ตรงกัน')).toBeTruthy()
  })
  it.each([['short','ใช้รหัสผ่านอย่างน้อย 8 ตัวอักษร'],['        ','กรุณากรอกรหัสผ่านใหม่']])('PWD-006 rejects invalid recovery password policy: %s',async(password,message)=>{
    mock.session=session();mock.link.recovery=true;mount('/reset-password')
    const input=await screen.findByLabelText('รหัสผ่านใหม่')
    fireEvent.change(input,{target:{value:password}})
    fireEvent.change(screen.getByLabelText('ยืนยันรหัสผ่านใหม่'),{target:{value:password}})
    fireEvent.submit(input.closest('form')!)
    expect(mock.updateUser).not.toHaveBeenCalled()
    expect(screen.getByText(message)).toBeTruthy()
  })
})

describe('untrusted responses', () => {
  it('rejects inconsistent access flags', () => {
    expect(() => parseMemberAccess({ ...access('pending'), can_access_education: true })).toThrow()
    expect(() => parseMemberAccess({ ...access(), email_confirmed: false })).toThrow()
  })
  it('extracts only normalized email-link state', () => {
    expect(readAuthLink({ hash: '#error=access_denied&error_code=otp_expired&error_description=untrusted-text', search: '' })).toEqual({ error: 'expired', recovery: false })
    expect(readAuthLink({ hash: '#type=recovery&access_token=not-a-real-token', search: '' })).toEqual({ error: null, recovery: true })
  })
})
