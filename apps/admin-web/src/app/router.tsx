import { createBrowserRouter, createRoutesFromElements, Route, Outlet, Link } from 'react-router-dom'
import { AdminProvider } from '../auth/AdminProvider'
import { Login, Protected, Shell, Dashboard, Logout, Members, Institutions, Notifications, Audit, Emails, Content } from './App'

export function createAdminRouter() {
  return createBrowserRouter(createRoutesFromElements(
      <Route element={<AdminProvider><Outlet /></AdminProvider>}>
          <Route path="/login" element={<Login />} />
          <Route element={<Protected />}>
            <Route path="logout" element={<Logout />} />
            <Route element={<Shell />}>
              <Route index element={<Dashboard />} />
              <Route
                path="members"
                element={<Members key="members" mode="members" />}
              />
              <Route
                path="requests"
                element={<Members key="requests" mode="requests" />}
              />
              <Route path="institutions" element={<Institutions />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="audit" element={<Audit />} />
              <Route path="emails" element={<Emails />} />
              <Route
                path="content/education"
                element={<Content collection="education" />}
              />
              <Route
                path="content/components"
                element={<Content collection="components" />}
              />
              <Route
                path="*"
                element={
                  <>
                    <h1>ไม่พบหน้าที่ต้องการ</h1>
                    <Link to="/">กลับหน้าภาพรวม</Link>
                  </>
                }
              />
            </Route>
          </Route>
      </Route>,
  ))
}
