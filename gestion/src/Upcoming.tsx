import { SearchIcon } from 'lucide-react'
import { staff } from '../../src/data/content'
import { formatDate, type Reservation } from '../../src/lib/booking'
import { searchTerms } from '../../src/lib/history'
import { fmt } from '../../src/lib/openStatus'
import { BookingStatus } from './Status'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { covers } from './words'

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const MAX = 30

export const SearchField = ({ value, onChange, className }: { value: string; onChange: (q: string) => void; className: string }) => (
  <div className={`relative ${className}`}>
    <SearchIcon className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
    <Input type="search" autoComplete="off" maxLength={80} aria-label={staff.search} placeholder={staff.search} value={value} onChange={(e) => onChange(e.target.value)} className="pl-9" />
  </div>
)

/** Un client rappelle : ses réservations d'aujourd'hui et des jours suivants, sans chercher le jour. Le passé est dans l'historique. */
export function Upcoming({ q, today, reservations, onPick }: { q: string; today: string; reservations: Reservation[]; onPick: (r: Reservation) => void }) {
  const { name, phone } = searchTerms(q)
  const found = reservations
    .filter((r) => r.date >= today && (plain(r.name).includes(plain(name)) || (phone !== '' && r.phone.replace(/\D/g, '').includes(phone))))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time - b.time)
  return (
    <Card>
      <CardHeader><CardTitle>{staff.results}</CardTitle></CardHeader>
      <CardContent className="grid gap-3">
        {found.length === 0 ? <p aria-live="polite" className="text-muted-foreground">{staff.noResult}</p> : (
          <ul className="divide-y">
            {found.slice(0, MAX).map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => onPick(r)} className="flex min-h-14 w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 rounded-md px-2 py-2 text-left outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50">
                  <span className="w-44 font-medium first-letter:uppercase tabular-nums">{formatDate(r.date, { weekday: 'short', day: 'numeric', month: 'short' })} à {fmt(r.time)}</span>
                  <span className="min-w-0 grow break-words">{r.name}</span>
                  <span className="text-muted-foreground tabular-nums">{covers(r.party)}</span>
                  <BookingStatus status={r.status} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button variant="link" className="justify-self-start px-2" asChild><a href="#historique">{staff.inHistory}</a></Button>
      </CardContent>
    </Card>
  )
}
