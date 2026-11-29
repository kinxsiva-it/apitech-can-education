import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import { createAdminRouter } from './app/router'
import './styles.css'

const router = createAdminRouter()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App router={router} />
  </StrictMode>,
)
