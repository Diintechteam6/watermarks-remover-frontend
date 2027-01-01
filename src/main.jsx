import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#ffffff',
            color: '#000000',
            border: '1px solid rgba(0, 0, 0, 0.12)',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#000000', secondary: '#FAEBAA' } },
          error: { iconTheme: { primary: '#EB3E1B', secondary: '#ffffff' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
)
