import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { initMode } from './utils/theme'
import App from './App.tsx'

// Apply the persisted color mode (system/light/dark) before first paint
initMode()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
