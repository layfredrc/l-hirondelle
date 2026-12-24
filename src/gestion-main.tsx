import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './gestion/gestion.css'
import { GestionPage } from './gestion/GestionPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GestionPage />
  </StrictMode>,
)
