import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { addDays, addMonths, formatDate, longDate, weekIndex } from '../../lib/booking'

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
const arrowClass = 'grid size-11 cursor-pointer place-items-center focus-visible:outline-2 focus-visible:outline-current disabled:cursor-default disabled:opacity-30'

type Props = {
  value: string
  onChange: (date: string) => void
  today: string
  isDisabled?: (date: string) => boolean
  min?: string
  max?: string
  tone: 'cobalt' | 'paper'
  /** Prend le focus à l'ouverture (calendrier en popover). */
  autoFocus?: boolean
  /** Petit chiffre sous le jour (couverts du jour, côté restaurant). */
  badge?: (date: string) => number
}

/** Calendrier mensuel de Fleur. Clavier : flèches (jour, semaine), Page haut / bas (mois), Début / Fin (semaine). */
export function Calendar({ value, onChange, today, isDisabled = () => false, min, max, tone, autoFocus = false, badge }: Props) {
  const [cursor, setCursor] = useState(value)
  const [shown, setShown] = useState(value)
  const moveFocus = useRef(autoFocus)
  const grid = useRef<HTMLTableElement>(null)

  // la valeur a changé de l'extérieur (jour suivant…) : le mois affiché suit
  if (value !== shown) {
    setShown(value)
    setCursor(value)
  }

  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus()
  }, [cursor])

  const clamp = (d: string) => (min && d < min ? min : max && d > max ? max : d)
  const first = `${cursor.slice(0, 8)}01`
  const last = addDays(addMonths(first, 1), -1)
  const cells = [...Array<null>(weekIndex(first)).fill(null), ...Array.from({ length: Number(last.slice(8)) }, (_, i) => addDays(first, i))]
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, w) => Array.from({ length: 7 }, (_, d) => cells[w * 7 + d] ?? null))

  const onKeyDown = (e: KeyboardEvent) => {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(cursor, -1),
      ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => addDays(cursor, -weekIndex(cursor)),
      End: () => addDays(cursor, 6 - weekIndex(cursor)),
      PageUp: () => addMonths(cursor, -1),
      PageDown: () => addMonths(cursor, 1),
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    const next = clamp(move())
    if (next === cursor) return
    moveFocus.current = true
    setCursor(next)
  }

  const selectedClass = tone === 'cobalt' ? 'bg-paper text-cobalt' : 'bg-cobalt text-paper'

  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Mois précédent" disabled={!!min && first <= min} onClick={() => setCursor(clamp(addMonths(cursor, -1)))} className={arrowClass}>
          <svg viewBox="0 0 8 14" className="h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true"><path d="M7 1L1 7l6 6" /></svg>
        </button>
        <p aria-live="polite" className="first-letter:uppercase">{formatDate(first, { month: 'long', year: 'numeric' })}</p>
        <button type="button" aria-label="Mois suivant" disabled={!!max && last >= max} onClick={() => setCursor(clamp(addMonths(cursor, 1)))} className={arrowClass}>
          <svg viewBox="0 0 8 14" className="h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true"><path d="M1 1l6 6-6 6" /></svg>
        </button>
      </div>
      <table ref={grid} onKeyDown={onKeyDown} className="w-full table-fixed text-center tabular-nums">
        <thead>
          <tr>
            {WEEKDAYS.map((d) => (
              <th key={d} scope="col" className="h-9 text-sm font-normal">{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((date, i) => {
                if (!date) return <td key={i} />
                const disabled = (!!min && date < min) || (!!max && date > max) || isDisabled(date)
                const count = badge?.(date) ?? 0
                return (
                  <td key={i}>
                    <button
                      type="button"
                      tabIndex={date === cursor ? 0 : -1}
                      aria-disabled={disabled}
                      aria-pressed={date === value}
                      aria-current={date === today ? 'date' : undefined}
                      aria-label={`${longDate(date)}${count ? `, ${count} couverts` : ''}`}
                      onClick={() => {
                        if (disabled) return
                        setCursor(date)
                        onChange(date)
                      }}
                      className={`flex h-11 w-full flex-col items-center justify-center leading-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current ${
                        date === value ? selectedClass : disabled ? 'cursor-default line-through opacity-45' : 'cursor-pointer hover:bg-current/10'
                      }`}
                    >
                      <span className={date === today ? 'border-b border-current pb-px' : ''}>{Number(date.slice(8))}</span>
                      {badge && <span aria-hidden="true" className="mt-1 h-3 text-xs">{count || ''}</span>}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
