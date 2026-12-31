import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './sections.css'

// Start each visit with the introduction, even after reloading a section link.
history.scrollRestoration = 'manual'
if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
window.scrollTo({ top: 0, behavior: 'instant' })

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
