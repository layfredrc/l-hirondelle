import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { receipt, staffHome } from '../../src/data/content'
import { TEST } from '../../src/data/emails'
import { restaurant } from '../../src/data/hours'
import { formatDate } from '../../src/lib/booking'
import { fmt } from '../../src/lib/openStatus'
import { euros, type PlacedLine } from '../../src/lib/order'

/** Ce qui sort du navigateur à l'impression, et rien d'autre (gestion.css). */
export const PrintArea = ({ children }: { children: ReactNode }) => createPortal(<div id="impression">{children}</div>, document.body)

/** Largeur utile d'un rouleau de 80 mm ; noir sur blanc, sans aplat (gestion.css pour l'impression). */
function Slip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="ticket-client w-full max-w-[72mm] bg-white p-4 text-[13px] leading-snug text-black">
      <header className="grid gap-0.5 text-center">
        {(TEST || import.meta.env.VITE_BOOKING !== 'api') && <p className="font-semibold">{receipt.test}</p>}
        <p className="text-lg font-semibold">{staffHome.brand}</p>
        <p>{restaurant.street}, {restaurant.city}</p>
        <p>{restaurant.phone.display}</p>
      </header>
      <h3 className="mt-3 border-y border-black py-1.5 text-center text-base font-semibold">{title}</h3>
      {children}
      <p className="mt-3 text-center text-xs">{receipt.legal}</p>
    </article>
  )
}
const Line = ({ label, children }: { label: string; children: ReactNode }) => <div className="flex justify-between gap-3"><dt>{label}</dt><dd className="min-w-0 text-right break-words">{children}</dd></div>
const Total = ({ total }: { total: number | null }) => <p className="mt-2 flex justify-between gap-3 border-t border-black pt-2 text-base font-semibold"><span>{receipt.total}</span><span className="tabular-nums">{total === null ? '–' : euros(total)}</span></p>
const fullDate = (date: string) => formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' })

export function Dishes({ title, number, date, time, name, lines, total }: { title: string; number: number; date: string; time?: number; name: string; lines: PlacedLine[]; total: number | null }) {
  return (
    <Slip title={title}>
      <p className="mt-2">{number > 0 && <span className="block">{receipt.number(number)}</span>}<span className="block">{date ? fullDate(date) : '–'}{time !== undefined && `, ${fmt(time)}`}</span><span className="block break-words">{name}</span></p>
      <ul className="mt-2 grid gap-1.5 border-t border-black pt-2">
        {lines.map((l, i) => (
          <li key={i} className="grid grid-cols-[1.5rem_1fr_auto] gap-1.5">
            <span className="tabular-nums">{l.qty}×</span>
            <span className="min-w-0 break-words">{l.name}{l.cn && <span lang="zh-Hans" className="block">{l.cn}</span>}{l.choices.map((c) => <span key={c} className="block text-xs">{c}</span>)}{l.note && <span className="block text-xs">{l.note}</span>}</span>
            <span className="tabular-nums">{euros(l.unit * l.qty)}</span>
          </li>
        ))}
      </ul>
      <Total total={total} />
    </Slip>
  )
}

export function MealNote({ date, place, number, name, count, total }: { date: string; place: string; number: number; name: string; count: string; total: number | null }) {
  return (
    <Slip title={receipt.mealTitle}>
      <dl className="mt-2 grid gap-1">
        <Line label="Date">{date ? fullDate(date) : '–'}</Line>
        {number > 0 && <Line label="Commande">n° {number}</Line>}
        {name.trim() && <Line label={receipt.name}>{name}</Line>}
        <Line label={place}>{count || '–'}{place !== receipt.meals && ' repas'}</Line>
      </dl>
      <Total total={total} />
    </Slip>
  )
}
