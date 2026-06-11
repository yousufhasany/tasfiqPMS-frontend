import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import ErrorBoundary from './components/ErrorBoundary'

const root = createRoot(document.getElementById('root'))

try {
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  )
} catch (err) {
  console.error('Render error:', err)
  document.getElementById('root').innerHTML = `<pre style="color: red; white-space: pre-wrap;">${String(err)}</pre>`
}
