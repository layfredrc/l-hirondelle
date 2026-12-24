import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './lib/scribble'
import { CartePage } from './CartePage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CartePage />
  </StrictMode>,
)
