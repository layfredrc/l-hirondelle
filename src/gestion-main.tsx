import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { GestionPage } from './GestionPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GestionPage />
  </StrictMode>,
)
