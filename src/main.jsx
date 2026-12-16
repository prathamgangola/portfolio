import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/primitives.css'
import './styles/semantic.css'
import './styles/components.css'
import './styles/tokens.css'
import './styles/shadcn.css'
import './index.css'
import App from './App.jsx'

// LocatorJS runtime — Alt/Option+click any element to jump to its source. Dev only.
if (import.meta.env.DEV) {
  import('@locator/runtime').then(({ default: setupLocatorUI }) => setupLocatorUI())
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
