import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './gestion.css'
import { GestionPage } from './GestionPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GestionPage />
  </StrictMode>,
)
