import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './lib/scribble'
import { CommandePage } from './CommandePage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CommandePage />
  </StrictMode>,
)
