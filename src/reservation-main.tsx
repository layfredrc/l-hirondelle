import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './lib/scribble'
import { ReservationPage } from './ReservationPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ReservationPage />
  </StrictMode>,
)
