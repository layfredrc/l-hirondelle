import { type KeyboardEvent, useState } from 'react'
import { Input } from './input'
import { cn } from './utils'

export type Option = { key: string; text: string; detail?: string }

/** Champ libre avec des propositions : souris, doigt, ou flèches et Entrée. Entrée n'envoie jamais le formulaire. */
export function Combobox<T extends Option>({ id, label, placeholder, value, onChange, options, onPick, open, onOpen }: {
  id: string; label: string; placeholder: string; value: string; onChange: (value: string) => void
  options: T[]; onPick: (option: T) => void; open: boolean; onOpen: (open: boolean) => void
}) {
  const [active, setActive] = useState(-1)
  const shown = open && options.length > 0
  const at = Math.min(active, options.length - 1)
  const show = (on: boolean) => {
    onOpen(on)
    setActive(-1)
  }
  const pick = (o: T) => {
    onPick(o)
    show(false)
  }
  const move = (to: number) => {
    setActive(to)
    document.getElementById(`${id}-${to}`)?.scrollIntoView({ block: 'nearest' })
  }
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!shown) show(true)
      else move((at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1) + options.length) % options.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (shown && at >= 0) pick(options[at])
    }
  }
  return (
    <div className="relative">
      <Input
        id={id} role="combobox" aria-autocomplete="list" aria-expanded={shown} aria-controls={`${id}-list`} aria-activedescendant={shown && at >= 0 ? `${id}-${at}` : undefined}
        autoComplete="off" maxLength={80} placeholder={placeholder} value={value}
        onChange={(e) => { onChange(e.target.value); show(true) }} onClick={() => show(true)} onKeyDown={keys} onBlur={() => show(false)}
      />
      {/* appuyer dans la liste (ou la faire défiler) ne fait pas perdre le focus au champ */}
      <ul id={`${id}-list`} role="listbox" aria-label={label} hidden={!shown} onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 top-full z-10 mt-1 max-h-60 overflow-y-auto overscroll-contain rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
        {options.map((o, i) => (
          <li key={o.key} id={`${id}-${i}`} role="option" aria-selected={i === at} onClick={() => pick(o)} className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-sm px-2 py-1 text-sm hover:bg-accent', i === at && 'bg-accent')}>
            <span className="min-w-0 font-medium break-words">{o.text}</span>
            {o.detail && <span className="max-w-1/2 shrink-0 truncate text-muted-foreground tabular-nums">{o.detail}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
