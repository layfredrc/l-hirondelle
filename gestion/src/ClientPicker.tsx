import { type KeyboardEvent, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { receipt } from '../../src/data/content'
import { readablePhone } from '../../src/lib/customers'
import { loadCustomers } from '../../src/lib/historyStore'
import { useSettled } from './paging'
import { Input } from './ui/input'
import { cn } from './ui/utils'

const SHOWN = 5

/** Un nom, tapé à la main ou pris dans le répertoire. Sans frappe, les clients récents ; répertoire injoignable, le champ reste libre. */
export function ClientPicker({ id, value, onChange, open, onOpen }: { id: string; value: string; onChange: (name: string) => void; open: boolean; onOpen: (open: boolean) => void }) {
  const [active, setActive] = useState(-1)
  const q = useSettled(value).trim()
  const query = { page: 0, q, sort: 'recent' as const }
  const { data } = useQuery({ queryKey: ['historique', 'clients', query], queryFn: () => loadCustomers(query), enabled: open })
  // tant que la frappe n'est pas cherchée, pas de liste : elle répondrait à l'ancienne
  const rows = q === value.trim() ? (data?.rows.filter((c) => c.name).slice(0, SHOWN) ?? []) : []
  const shown = open && rows.length > 0
  const show = (on: boolean) => {
    onOpen(on)
    setActive(-1)
  }
  const pick = (name: string) => {
    onChange(name)
    show(false)
  }
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!shown) show(true)
      else setActive((active + (e.key === 'ArrowDown' ? 1 : active < 0 ? 0 : -1) + rows.length) % rows.length)
    } else if (e.key === 'Enter' && shown && rows[active]) {
      e.preventDefault()
      pick(rows[active].name)
    }
  }
  return (
    <div className="relative">
      <Input
        id={id} role="combobox" aria-autocomplete="list" aria-expanded={shown} aria-controls={`${id}-list`} aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined}
        autoComplete="off" maxLength={80} placeholder={receipt.pick} value={value}
        onChange={(e) => { onChange(e.target.value); show(true) }} onClick={() => show(true)} onKeyDown={keys} onBlur={() => show(false)}
      />
      <ul id={`${id}-list`} role="listbox" aria-label={receipt.known} hidden={!shown} className="absolute inset-x-0 top-full z-10 mt-1 rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
        {rows.map((c, i) => (
          // au doigt comme à la souris, le champ garde le focus jusqu'au choix
          <li key={c.key} id={`${id}-${i}`} role="option" aria-selected={i === active} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(c.name)} className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-sm px-2 text-sm hover:bg-accent', i === active && 'bg-accent')}>
            <span className="min-w-0 truncate font-medium">{c.name}</span>
            <span className="max-w-1/2 shrink-0 truncate text-muted-foreground tabular-nums">{readablePhone(c.phone) || c.email}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
