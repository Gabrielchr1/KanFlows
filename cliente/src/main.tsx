// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext' // <-- IMPORTE AQUI

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider> {/* <-- ADICIONE AQUI */}
        <App />
      </AuthProvider> {/* <-- E AQUI */}
    </BrowserRouter>
  </React.StrictMode>,
)