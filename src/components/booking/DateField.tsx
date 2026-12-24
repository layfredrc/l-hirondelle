import { useEffect, useId, useRef, useState, type ComponentProps } from 'react'
import { formatDate } from '../../lib/booking'
import { Calendar } from './Calendar'
import { fieldClass } from './fields'

/** Champ date de Fleur : une boîte qui ouvre le calendrier juste dessous. Échap, clic dehors ou choix : il se referme. */
export function DateField({ label, className = '', ...calendar }: { label: string; className?: string } & Omit<ComponentProps<typeof Calendar>, 'autoFocus'>) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    button.current?.focus()
  }

  return (
    <div
      ref={root}
      className={`relative ${className}`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        e.preventDefault() // ne ferme pas aussi la modale autour
        e.stopPropagation()
        close()
      }}
    >
      <span id={`${id}-label`} className="mb-2 block text-base">{label}</span>
      <button
        ref={button}
        id={`${id}-value`}
        type="button"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${fieldClass} flex cursor-pointer items-center justify-between text-left`}
      >
        <span className="first-letter:uppercase">{formatDate(calendar.value, { weekday: 'short', day: 'numeric', month: 'long' })}</span>
        <svg viewBox="0 0 16 16" className="w-4 shrink-0" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M1.5 3.5h13v11h-13zM1.5 6.5h13M4.5 1v3.5M11.5 1v3.5" />
        </svg>
      </button>
      {open && (
        <div role="dialog" aria-labelledby={`${id}-label`} className={`absolute top-full left-0 z-30 -mt-px w-full min-w-[19.5rem] border border-current p-2 ${calendar.tone === 'cobalt' ? 'bg-cobalt' : 'bg-paper'}`}>
          <Calendar
            {...calendar}
            autoFocus
            onChange={(d) => {
              calendar.onChange(d)
              close()
            }}
          />
        </div>
      )}
    </div>
  )
}
