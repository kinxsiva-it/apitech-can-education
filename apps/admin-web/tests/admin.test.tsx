import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Session } from '@supabase/supabase-js'
import type { ContentState } from '@apitech/contracts'
const auth = vi.hoisted(() => ({
  session: null as Session | null,
  listener: null as ((event: string, session: Session | null) => void) | null,
  signIn: vi.fn(),
  signOut: vi.fn(),
}))
vi.mock('../src/lib/supabase', () => ({
  ADMIN_AUTH_KEY: 'admin-test-auth',
  supabase: {
    auth: {
      getSession: () =>
        Promise.resolve({ data: { session: auth.session }, error: null }),
      onAuthStateChange: (callback: typeof auth.listener) => {
        auth.listener = callback
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                auth.listener = null
              },
            },
          },
        }
      },
      signInWithPassword: auth.signIn,
      signOut: auth.signOut,
    },
  },
}))
import App from '../src/app/App'
import { createAdminRouter } from '../src/app/router'
const routers: ReturnType<typeof createAdminRouter>[] = []
function renderApp() {
  const router = createAdminRouter()
  routers.push(router)
  return render(<App router={router} />)
}
import { ContentBody } from '@apitech/content-ui'
const adminId = '00000000-0000-4000-8000-000000000001',
  userId = '00000000-0000-4000-8000-000000000002',
  requestId = '10000000-0000-4000-8000-000000000001'
let role = 'admin',
  status = 'approved',
  failed = false
let calls: { path: string; body?: Record<string, unknown> }[]
let state: ContentState
let hasNotification = false,
  notificationRead = false
beforeEach(() => {
  window.history.replaceState({}, '', '/')
  auth.session = null
  role = 'admin'
  status = 'approved'
  failed = false
  calls = []
  hasNotification = false
  notificationRead = false
  state = { key: 'education', version: 1, draft: null, published: null }
  auth.signIn.mockReset().mockImplementation(async () => {
    auth.listener?.('SIGNED_IN', {
      access_token: 'admin-token',
      user: { id: adminId, email: 'admin@example.test' },
    } as Session)
    return { error: null }
  })
  auth.signOut.mockReset().mockImplementation(async () => ({ error: null }))
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string, init?: RequestInit) => {
      const url = new URL(path, 'http://localhost'),
        body =
          typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
      calls.push({ path: url.pathname, body })
      if (url.pathname === '/api/members/me')
        return Response.json(
          failed
            ? {}
            : {
                user_id: adminId,
                role,
                status,
                version: 1,
                email_confirmed: true,
                can_access_education: status === 'approved',
                latest_request: null,
              },
          { status: failed ? 503 : 200 },
        )
      if (url.pathname === '/api/admin/notifications')
        return Response.json({
          items: hasNotification
            ? [
                {
                  id: requestId,
                  request_id: requestId,
                  created_at: '2026-11-14T00:00:00Z',
                  read_at: notificationRead ? '2026-11-14T01:00:00Z' : null,
                },
              ]
            : [],
          total: hasNotification ? 1 : 0,
          unread: hasNotification && !notificationRead ? 1 : 0,
          limit: 20,
          offset: 0,
        })
      if (url.pathname === `/api/admin/notifications/${requestId}/read`) {
        notificationRead = true
        return Response.json(true)
      }
      if (url.pathname === '/api/admin/members')
        return Response.json({
          items: [
            {
              user_id: userId,
              full_name: 'Teacher',
              email: 'teacher@example.test',
              email_confirmed: true,
              institution_name: 'Institute',
              status: 'pending',
              access_version: 2,
              profile_revision: 1,
              latest_request: {
                id: requestId,
                status: 'pending',
                version: 1,
                round_no: 1,
                reason: null,
                profile_snapshot: {
                  full_name: 'Teacher',
                  institution_name: 'Institute',
                },
              },
            },
          ],
          total: 1,
          limit: 20,
          offset: 0,
        })
      if (
        url.pathname.endsWith('/history') ||
        url.pathname.endsWith('/versions')
      )
        return Response.json({ items: [], total: 0, limit: 20, offset: 0 })
      if (url.pathname.includes('/membership-requests/'))
        return Response.json({ ok: true })
      if (url.pathname === '/api/admin/content/education')
        return Response.json(state)
      if (url.pathname.endsWith('/draft')) {
        state = {
          ...state,
          version: 2,
          draft: {
            id: 1,
            collection_key: 'education',
            document: body.document,
            created_by: adminId,
            created_at: '2026-11-13T00:00:00Z',
          },
        }
        return Response.json(state)
      }
      if (url.pathname.endsWith('/publish')) {
        state = { ...state, version: 3, published: state.draft }
        return Response.json(state)
      }
      throw new Error(`Unexpected API path ${url.pathname}`)
    }),
  )
})
afterEach(() => {
  cleanup()
  routers.splice(0).forEach(router => router.dispose())
  vi.unstubAllGlobals()
})

it('renders pasted HTML as text and never creates script or javascript links', () => {
  const { container } = render(
    <ContentBody
      document={{
        lessons: [
          {
            id: 'lesson',
            title: 'Safe lesson',
            summary: '',
            topics: [
              {
                id: 'topic',
                title: 'Safe topic',
                blocks: [
                  {
                    id: 'block',
                    type: 'text',
                    text: '<script>bad()</script> [bad](javascript:alert(1)) **bold**',
                    assetId: null,
                    alt: '',
                  },
                ],
              },
            ],
          },
        ],
      }}
      renderImage={() => null}
    />,
  )
  expect(container.querySelector('script')).toBeNull()
  expect(container.querySelector('a')).toBeNull()
  expect(container.querySelector('strong')?.textContent).toBe('bold')
  expect(container.textContent).toContain('<script>bad()</script>')
})
function signedIn() {
  auth.session = {
    access_token: 'admin-token',
    user: { id: adminId, email: 'admin@example.test' },
  } as Session
}
it('shows Admin login to a guest and opens the workspace after API verification', async () => {
  renderApp()
  await screen.findByRole('heading', { name: 'เข้าสู่ระบบผู้ดูแล' })
  fireEvent.change(screen.getByLabelText('อีเมล'), {
    target: { value: 'admin@example.test' },
  })
  fireEvent.change(screen.getByLabelText('รหัสผ่าน'), {
    target: { value: 'example-password' },
  })
  await userEvent.click(screen.getByRole('button', { name: 'เข้าสู่ระบบ →' }))
  expect(
    await screen.findByRole('heading', { name: 'พร้อมดูแลห้องเรียนของคุณ' }),
  ).toBeTruthy()
})
it.each([
  ['instructor', 'approved'],
  ['admin', 'suspended'],
])('blocks %s with status %s', async (r, s) => {
  signedIn()
  role = r
  status = s
  renderApp()
  expect(
    await screen.findByRole('heading', { name: 'บัญชีนี้ไม่มีสิทธิ์ผู้ดูแล' }),
  ).toBeTruthy()
  expect(calls.filter((c) => c.path.startsWith('/api/admin/'))).toHaveLength(0)
})
it('fails closed when account authorization is unavailable', async () => {
  signedIn()
  failed = true
  renderApp()
  expect(
    await screen.findByRole('heading', { name: 'ตรวจสอบสิทธิ์ไม่ได้' }),
  ).toBeTruthy()
})
it('submits an approval with the request version, not a client role', async () => {
  signedIn()
  window.history.replaceState({}, '', '/requests')
  renderApp()
  await userEvent.click(await screen.findByRole('button', { name: 'ดูคำขอ' }))
  await userEvent.selectOptions(
    screen.getByLabelText('การดำเนินการ'),
    'approved',
  )
  await userEvent.click(
    screen.getByRole('button', { name: 'ยืนยันการดำเนินการ' }),
  )
  await waitFor(() =>
    expect(
      calls.find((c) => c.path.includes('/membership-requests/'))?.body,
    ).toEqual({ decision: 'approved', reason: null, expectedVersion: 1 }),
  )
})
it('requires a rejection reason before sending the mutation', async () => {
  signedIn()
  window.history.replaceState({}, '', '/requests')
  renderApp()
  await userEvent.click(await screen.findByRole('button', { name: 'ดูคำขอ' }))
  await userEvent.selectOptions(
    screen.getByLabelText('การดำเนินการ'),
    'rejected',
  )
  await userEvent.click(
    screen.getByRole('button', { name: 'ยืนยันการดำเนินการ' }),
  )
  expect(
    calls.find((c) => c.path.includes('/membership-requests/')),
  ).toBeUndefined()
})
it('reading notifications clears unread count while pending requests remain outstanding', async () => {
  signedIn()
  hasNotification = true
  window.history.replaceState({}, '', '/notifications')
  renderApp()
  await screen.findByRole('heading', { name: 'การแจ้งเตือน' })
  await waitFor(() => expect(notificationRead).toBe(true))
  expect(
    await screen.findByRole('link', {
      name: 'การแจ้งเตือน 0 รายการที่ยังไม่อ่าน',
    }),
  ).toBeTruthy()
  expect(
    await screen.findByRole('link', { name: 'คำขอใช้งาน รออนุมัติ 1 รายการ' }),
  ).toBeTruthy()
  expect(
    calls.some((call) => call.path.includes('/membership-requests/')),
  ).toBe(false)
  expect(
    screen.getByRole('link', { name: 'ดูคิวคำขอใช้งาน' }).getAttribute('href'),
  ).toBe('/requests')
})
it('a pending account in the directory directs review to the separate requests page', async () => {
  signedIn()
  window.history.replaceState({}, '', '/members?status=all')
  renderApp()
  await userEvent.click(await screen.findByRole('button', { name: 'ดูสมาชิก' }))
  expect(screen.queryByLabelText('การดำเนินการ')).toBeNull()
  expect(
    screen.getByRole('link', { name: 'ไปหน้าคำขอใช้งาน' }).getAttribute('href'),
  ).toBe('/requests')
})
it('requires saved preview before publication and passes the preview version', async () => {
  signedIn()
  window.history.replaceState({}, '', '/content/education')
  renderApp()
  const add = await screen.findByRole('button', { name: '+ เพิ่มรายการ' })
  expect(
    (
      screen.getByRole('button', {
        name: 'ดูตัวอย่างก่อนเผยแพร่',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true)
  await userEvent.click(add)
  await userEvent.click(screen.getByRole('button', { name: 'บันทึกร่าง' }))
  const preview = await screen.findByRole('button', {
    name: 'ดูตัวอย่างก่อนเผยแพร่',
  })
  await waitFor(() =>
    expect((preview as HTMLButtonElement).disabled).toBe(false),
  )
  await userEvent.click(preview)
  expect(await screen.findByRole('dialog')).toBeTruthy()
  await userEvent.click(
    screen.getByRole('button', { name: 'ยืนยันเผยแพร่เวอร์ชันนี้' }),
  )
  await waitFor(() =>
    expect(calls.find((c) => c.path.endsWith('/publish'))?.body).toEqual({
      expectedVersion: 2,
      previewVersion: 1,
    }),
  )
})

async function openUnsavedEditor() {
  signedIn()
  window.history.replaceState({}, '', '/content/education')
  renderApp()
  await userEvent.click(await screen.findByRole('button', { name: '+ เพิ่มรายการ' }))
  fireEvent.change(screen.getByLabelText('ชื่อรายการ'), { target: { value: 'UNSAVED LESSON' } })
  return screen.getByDisplayValue('UNSAVED LESSON')
}

it('preserves the same editor and unsaved content while a refreshed token is verified, then saves with the new token', async () => {
  await openUnsavedEditor()
  const input = screen.getByDisplayValue('UNSAVED LESSON')
  const priorFetch = fetch
  let verify!: (response: Response) => void
  const verification = new Promise<Response>(resolve => { verify = resolve })
  vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => {
    if (path === '/api/members/me' && new Headers(init?.headers).get('Authorization') === 'Bearer refreshed-token') return verification
    return priorFetch(path, init)
  }))
  await act(async () => { auth.listener?.('TOKEN_REFRESHED', { ...auth.session, access_token: 'refreshed-token' } as Session) })
  expect(screen.getByDisplayValue('UNSAVED LESSON')).toBe(input)
  await act(async () => { verify(Response.json({ user_id: adminId, role: 'admin', status: 'approved', version: 1, email_confirmed: true, can_access_education: true, latest_request: null })) })
  expect(screen.getByDisplayValue('UNSAVED LESSON')).toBe(input)
  await userEvent.click(screen.getByRole('button', { name: 'บันทึกร่าง' }))
  await waitFor(() => expect(calls.some(call => call.path.endsWith('/draft'))).toBe(true))
  const saved = vi.mocked(fetch).mock.calls.find(([path]) => String(path).endsWith('/draft'))
  expect(new Headers(saved?.[1]?.headers).get('Authorization')).toBe('Bearer refreshed-token')
  expect(state.draft?.document.lessons[0]?.title).toBe('UNSAVED LESSON')
})
it('keeps a dirty editor through a content refresh failure and retry', async () => {
  const input = await openUnsavedEditor()
  const priorFetch = fetch
  let unavailable = true
  vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => {
    if (path === '/api/admin/content/education' && unavailable) return Promise.resolve(Response.json({}, { status: 503 }))
    return priorFetch(path, init)
  }))
  await act(async () => { auth.listener?.('TOKEN_REFRESHED', { ...auth.session, access_token: 'refreshed-token' } as Session) })
  const retry = await screen.findByRole('button', { name: 'ลองโหลดอีกครั้ง' })
  expect(screen.getByDisplayValue('UNSAVED LESSON')).toBe(input)
  unavailable = false
  await userEvent.click(retry)
  await waitFor(() => expect(screen.queryByRole('button', { name: 'ลองโหลดอีกครั้ง' })).toBeNull())
  expect(screen.getByDisplayValue('UNSAVED LESSON')).toBe(input)
})

it.each(['revoked', 'unavailable'] as const)('closes a dirty workspace when refreshed authorization is %s', async (failure) => {
  await openUnsavedEditor()
  if (failure === 'revoked') status = 'suspended'
  else failed = true
  await act(async () => { auth.listener?.('TOKEN_REFRESHED', { ...auth.session, access_token: 'refreshed-token' } as Session) })
  await screen.findByRole('heading', { name: failure === 'revoked' ? 'บัญชีนี้ไม่มีสิทธิ์ผู้ดูแล' : 'ตรวจสอบสิทธิ์ไม่ได้' })
  expect(screen.queryByDisplayValue('UNSAVED LESSON')).toBeNull()
})

it.each([401, 403])('does not retain content when its API responds %s', async (statusCode) => {
  await openUnsavedEditor()
  const priorFetch = fetch
  vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => path === '/api/admin/content/education'
    ? Promise.resolve(Response.json({}, { status: statusCode })) : priorFetch(path, init)))
  await act(async () => { auth.listener?.('TOKEN_REFRESHED', { ...auth.session, access_token: 'refreshed-token' } as Session) })
  await screen.findByRole('button', { name: 'ลองโหลดอีกครั้ง' })
  expect(screen.queryByDisplayValue('UNSAVED LESSON')).toBeNull()
})

it.each(['SIGNED_IN', 'TOKEN_REFRESHED'])('never carries a draft to another account on %s', async (event) => {
  await openUnsavedEditor()
  const priorFetch = fetch
  let verify!: (response: Response) => void
  const verification = new Promise<Response>(resolve => { verify = resolve })
  vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => path === '/api/members/me' ? verification : priorFetch(path, init)))
  await act(async () => { auth.listener?.(event, { access_token: 'other-token', user: { id: userId } } as Session) })
  expect(screen.queryByDisplayValue('UNSAVED LESSON')).toBeNull()
  await act(async () => { verify(Response.json({ user_id: userId, role: 'admin', status: 'approved', version: 1, email_confirmed: true, can_access_education: true, latest_request: null })) })
  await screen.findByRole('button', { name: '+ เพิ่มรายการ' })
  expect(screen.queryByDisplayValue('UNSAVED LESSON')).toBeNull()
})

it('keeps the original optimistic version when server content changes during refresh', async () => {
  const input = await openUnsavedEditor()
  state = { ...state, version: 8 }
  const priorFetch = fetch
  let submitted: Record<string, unknown> | undefined
  vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => {
    if (path.endsWith('/draft')) {
      submitted = JSON.parse(String(init?.body))
      return Promise.resolve(Response.json({}, { status: 409 }))
    }
    return priorFetch(path, init)
  }))
  await act(async () => { auth.listener?.('TOKEN_REFRESHED', { ...auth.session, access_token: 'refreshed-token' } as Session) })
  await userEvent.click(screen.getByRole('button', { name: 'บันทึกร่าง' }))
  await waitFor(() => expect(submitted?.expectedVersion).toBe(1))
  expect(screen.getByDisplayValue('UNSAVED LESSON')).toBe(input)
})

it('ignores an older refresh response after the newest authorization denies access', async () => {
  await openUnsavedEditor()
  const priorFetch = fetch
  let oldResponse!: (response: Response) => void
  const pending = new Promise<Response>(resolve => { oldResponse = resolve })
  vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => {
    if (path === '/api/members/me' && new Headers(init?.headers).get('Authorization') === 'Bearer older-token') return pending
    return priorFetch(path, init)
  }))
  await act(async () => { auth.listener?.('TOKEN_REFRESHED', { ...auth.session, access_token: 'older-token' } as Session) })
  status = 'suspended'
  await act(async () => { auth.listener?.('TOKEN_REFRESHED', { ...auth.session, access_token: 'newest-token' } as Session) })
  await screen.findByRole('heading', { name: 'บัญชีนี้ไม่มีสิทธิ์ผู้ดูแล' })
  await act(async () => { oldResponse(Response.json({ user_id: adminId, role: 'admin', status: 'approved', version: 1, email_confirmed: true, can_access_education: true, latest_request: null })) })
  expect(screen.queryByDisplayValue('UNSAVED LESSON')).toBeNull()
  expect(screen.getByRole('heading', { name: 'บัญชีนี้ไม่มีสิทธิ์ผู้ดูแล' })).toBeTruthy()
})

it('uses the styled warning for menu navigation and preserves the draft on cancel', async () => {
  const input = await openUnsavedEditor()
  await userEvent.click(screen.getByRole('link', { name: 'สมาชิก' }))
  const dialog = await screen.findByRole('alertdialog', { name: 'มีการแก้ไขที่ยังไม่บันทึก' })
  expect(dialog.getAttribute('aria-describedby')).toBeTruthy()
  expect(window.location.pathname).toBe('/content/education')
  await userEvent.click(screen.getByRole('button', { name: 'กลับไปแก้ไข' }))
  expect(screen.queryByRole('alertdialog')).toBeNull()
  expect(screen.getByDisplayValue('UNSAVED LESSON')).toBe(input)
  await userEvent.click(screen.getByRole('link', { name: 'สมาชิก' }))
  await userEvent.click(screen.getByRole('button', { name: 'ออกโดยไม่บันทึก' }))
  await waitFor(() => expect(window.location.pathname).toBe('/members'))
  expect(calls.some(call => call.path.endsWith('/draft'))).toBe(false)
})

it.each(['back', 'forward'] as const)('blocks browser %s, restores the draft on cancel, and proceeds on discard', async (direction) => {
  signedIn()
  renderApp()
  await userEvent.click(await screen.findByRole('link', { name: 'จัดการ Education →' }))
  await screen.findByRole('button', { name: '+ เพิ่มรายการ' })
  // Establish a real forward entry, then return to the clean content route.
  await userEvent.click(screen.getByRole('link', { name: 'สมาชิก' }))
  await screen.findByRole('heading', { name: 'สมาชิก' })
  await act(async () => { window.history.back() })
  await screen.findByRole('button', { name: '+ เพิ่มรายการ' })
  await userEvent.click(screen.getByRole('button', { name: '+ เพิ่มรายการ' }))
  fireEvent.change(screen.getByLabelText('ชื่อรายการ'), { target: { value: 'HISTORY DRAFT' } })
  const input = screen.getByDisplayValue('HISTORY DRAFT')
  await act(async () => { window.history[direction]() })
  await screen.findByRole('alertdialog')
  await userEvent.click(screen.getByRole('button', { name: 'กลับไปแก้ไข' }))
  await waitFor(() => expect(window.location.pathname).toBe('/content/education'))
  expect(screen.getByDisplayValue('HISTORY DRAFT')).toBe(input)
  await act(async () => { window.history[direction]() })
  await screen.findByRole('alertdialog')
  await userEvent.click(screen.getByRole('button', { name: 'ออกโดยไม่บันทึก' }))
  await waitFor(() => expect(window.location.pathname).toBe(direction === 'back' ? '/' : '/members'))
  await waitFor(() => expect(screen.queryByDisplayValue('HISTORY DRAFT')).toBeNull())
})

it('Escape and close cancel navigation without losing edits', async () => {
  const input = await openUnsavedEditor()
  for (const action of ['escape', 'close']) {
    await userEvent.click(screen.getByRole('link', { name: 'สมาชิก' }))
    const dialog = await screen.findByRole('alertdialog')
    if (action === 'escape') fireEvent(dialog, new Event('cancel', { cancelable: true }))
    else await userEvent.click(screen.getByRole('button', { name: 'ปิดหน้าต่าง' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(screen.getByDisplayValue('UNSAVED LESSON')).toBe(input)
    expect(window.location.pathname).toBe('/content/education')
  }
})

it('guards reload only while dirty and removes route warnings after saving', async () => {
  await openUnsavedEditor()
  const beforeSave = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(beforeSave)
  expect(beforeSave.defaultPrevented).toBe(true)
  await userEvent.click(screen.getByRole('button', { name: 'บันทึกร่าง' }))
  await waitFor(() => expect((screen.getByRole('button', { name: 'บันทึกร่าง' }) as HTMLButtonElement).disabled).toBe(true))
  const afterSave = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(afterSave)
  expect(afterSave.defaultPrevented).toBe(false)
  await userEvent.click(screen.getByRole('link', { name: 'สมาชิก' }))
  await waitFor(() => expect(window.location.pathname).toBe('/members'))
  expect(screen.queryByRole('alertdialog')).toBeNull()
})

it('asks before explicit logout and only signs out after discard confirmation', async () => {
  const input = await openUnsavedEditor()
  await userEvent.click(screen.getByRole('button', { name: 'ออกจากระบบ' }))
  await screen.findByRole('alertdialog')
  expect(auth.signOut).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: 'กลับไปแก้ไข' }))
  expect(screen.getByDisplayValue('UNSAVED LESSON')).toBe(input)
  await userEvent.click(screen.getByRole('button', { name: 'ออกจากระบบ' }))
  await userEvent.click(await screen.findByRole('button', { name: 'ออกโดยไม่บันทึก' }))
  await screen.findByRole('heading', { name: 'เข้าสู่ระบบผู้ดูแล' })
  expect(auth.signOut).toHaveBeenCalled()
})

it('retains the last successful pending count on a refresh outage and recovers on retry', async () => {
  signedIn()
  renderApp()
  await screen.findByRole('link', { name: 'คำขอใช้งาน รออนุมัติ 1 รายการ' })
  const priorFetch = fetch
  let unavailable = true
  vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => path.startsWith('/api/admin/members?status=pending')
    ? Promise.resolve(unavailable ? Response.json({}, { status: 503 }) : Response.json({items:[],total:0,limit:1,offset:0})) : priorFetch(path, init)))
  await act(async () => { window.dispatchEvent(new Event('cms:mutated')) })
  await screen.findByRole('button', { name: 'ลองอัปเดตจำนวนอีกครั้ง' })
  expect(screen.getByRole('link', { name: 'คำขอใช้งาน รออนุมัติ 1 รายการ' })).toBeTruthy()
  await act(async () => { auth.listener?.('TOKEN_REFRESHED', { ...auth.session, access_token: 'refreshed-token' } as Session) })
  await screen.findByRole('button', { name: 'ลองอัปเดตจำนวนอีกครั้ง' })
  expect(screen.getByRole('link', { name: 'คำขอใช้งาน รออนุมัติ 1 รายการ' })).toBeTruthy()
  unavailable = false
  await userEvent.click(screen.getByRole('button', { name: 'ลองอัปเดตจำนวนอีกครั้ง' }))
  await waitFor(() => expect(screen.queryByRole('button', { name: 'ลองอัปเดตจำนวนอีกครั้ง' })).toBeNull())
  expect(screen.queryByRole('link', { name: 'คำขอใช้งาน รออนุมัติ 1 รายการ' })).toBeNull()
  expect(screen.getByRole('link', { name: 'คำขอใช้งาน' })).toBeTruthy()
})

it('reports unknown counts on the first failure rather than reporting zero unread', async () => {
  signedIn()
  const priorFetch = fetch
  vi.stubGlobal('fetch', vi.fn((path: string, init?: RequestInit) => path.startsWith('/api/admin/notifications') || path.startsWith('/api/admin/members?status=pending')
    ? Promise.resolve(Response.json({}, { status: 503 })) : priorFetch(path, init)))
  renderApp()
  await screen.findByText(/ยังไม่ทราบจำนวนคำขอ/)
  expect(screen.getByRole('link', { name: 'การแจ้งเตือน ยังไม่ทราบจำนวนที่ยังไม่อ่าน' })).toBeTruthy()
  expect(screen.queryByRole('link', { name: 'การแจ้งเตือน 0 รายการที่ยังไม่อ่าน' })).toBeNull()
})

it('hides the workspace immediately on local logout failure', async () => {
  signedIn()
  auth.signOut.mockRejectedValue(new Error('offline'))
  renderApp()
  await screen.findByRole('heading', { name: 'พร้อมดูแลห้องเรียนของคุณ' })
  await act(async () => {
    await userEvent.click(screen.getByRole('button', { name: 'ออกจากระบบ' }))
  })
  expect(
    await screen.findByRole('heading', { name: 'เข้าสู่ระบบผู้ดูแล' }),
  ).toBeTruthy()
})
