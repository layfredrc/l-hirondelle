import { type ReactNode, useState } from 'react'
import { CheckIcon, ChevronDownIcon, GlobeIcon, MoreHorizontalIcon, PhoneIcon, StickyNoteIcon } from 'lucide-react'
import { booking, staff } from '../../src/data/content'
import { isActive, type Reservation } from '../../src/lib/booking'
import { fmt } from '../../src/lib/openStatus'
import { Phone } from './Phone'
import { changeStatus, sourceOf } from './reservationActions'
import { BookingStatus } from './Status'
import { Button } from './ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { covers, tables } from './words'

const SOURCE_ICON = { site: GlobeIcon, telephone: PhoneIcon }
const COLUMNS = 7
/** À partir de ce retard (minutes), « Pas venus » s'affiche sur la ligne. */
const NO_SHOW = 15

/** `left` : minutes avant l'heure prévue, négatif en retard ; absent quand l'heure n'a pas de sens (autre jour, service fini). */
function Row({ r, left, offerNoShow = false, future = false, onOpen }: { r: Reservation; left?: number; offerNoShow?: boolean; future?: boolean; onOpen: () => void }) {
  const off = isActive(r) ? '' : 'text-muted-foreground line-through'
  const waiting = r.status === 'confirmed'
  const Source = SOURCE_ICON[r.source]
  const source = sourceOf(r)
  const who = `${r.name}, ${fmt(r.time)}`
  return (
    // toute la ligne ouvre la fiche ; au clavier, c'est le bouton « ... »
    <TableRow className="cursor-pointer" onClick={(e) => !(e.target as Element).closest('a, button') && onOpen()}>
      <TableCell className="w-16 tabular-nums">
        <span className={`text-base font-semibold ${off}`}>{fmt(r.time)}</span>
        {left !== undefined && left <= 60 && (
          <span className={`block text-xs font-medium whitespace-nowrap ${left >= 0 ? 'text-muted-foreground' : left <= -NO_SHOW ? 'text-red-700' : 'text-amber-700'}`}>
            {left < 0 ? <><span aria-hidden className="sm:hidden">+{-left} min</span><span className="max-sm:sr-only">{staff.lateBy(-left)}</span></> : staff.inMin(left)}
          </span>
        )}
      </TableCell>
      <TableCell className="w-full min-w-0 whitespace-normal">
        <p className={`text-base font-medium break-words ${off}`}>{r.name}</p>
        {r.note && <p className="flex items-start gap-1.5 break-words text-muted-foreground"><StickyNoteIcon className="mt-0.5 size-3.5 shrink-0" />{r.note}</p>}
        {r.phone && <Phone phone={r.phone} className="inline-flex min-h-8 items-center text-muted-foreground md:hidden" />}
        {r.mailFailed && <p className="font-medium text-destructive">{staff.mailFailed}</p>}
        {!waiting && <BookingStatus status={r.status} className="mt-1 flex sm:hidden" />}
      </TableCell>
      <TableCell className={`text-right text-base tabular-nums ${off}`}>{r.party}</TableCell>
      <TableCell className="pl-6 max-md:hidden">{r.phone && <Phone phone={r.phone} />}</TableCell>
      <TableCell className="text-muted-foreground max-xl:hidden">{source && <span title={source}><Source aria-hidden className="size-4" /><span className="sr-only">{source}</span></span>}</TableCell>
      <TableCell className="max-sm:hidden">{!waiting && <BookingStatus status={r.status} />}</TableCell>
      <TableCell className="w-px">
        <div className="flex items-center justify-end sm:gap-1">
          {waiting && offerNoShow && <Button variant="ghost" className="h-11 px-3 text-muted-foreground max-sm:hidden" onClick={() => changeStatus(r, 'noshow')} aria-label={`${staff.actions.noshow} : ${who}`}>{staff.actions.noshow}</Button>}
          {waiting && !future && (
            <Button variant="outline" className="h-11 max-sm:px-2.5" onClick={() => changeStatus(r, 'seated')} aria-label={`${staff.actions.seated} : ${who}`}>
              <CheckIcon />
              <span className="max-sm:hidden">{staff.actions.seated}</span>
            </Button>
          )}
          <Button variant="ghost" size="icon" className="max-sm:w-8" onClick={onOpen} aria-label={`${staff.openCard} : ${who}`}><MoreHorizontalIcon /></Button>
        </div>
      </TableCell>
    </TableRow>
  )
}

function Group({ title, count, tone = '', folds = false, children }: { title: string; count: string; tone?: string; folds?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(!folds)
  return (
    <TableBody className="border-b last:border-0">
      <tr>
        <th scope="rowgroup" colSpan={COLUMNS} className={`px-2 text-left font-semibold ${folds ? 'py-1' : 'pt-4 pb-1'} ${tone}`}>
          {folds ? (
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              {title}<span className="font-normal text-muted-foreground tabular-nums">{count}</span>
              <ChevronDownIcon aria-hidden className={`ml-auto size-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          ) : <>{title}, <span className="tabular-nums">{count}</span></>}
        </th>
      </tr>
      {open && children}
    </TableBody>
  )
}

/** Les réservations d'un service. `now` : l'heure qu'il est si c'est aujourd'hui, sinon la liste reste simple. `over` : le service est fini. `future` : un autre jour, personne n'est encore attendu. */
export function ServiceList({ list, now, over, future, onOpen }: { list: Reservation[]; now: number | null; over: boolean; future: boolean; onOpen: (r: Reservation) => void }) {
  const row = (r: Reservation, late = false) => <Row key={r.id} r={r} left={now === null || over || r.status !== 'confirmed' ? undefined : r.time - now} offerNoShow={late && now !== null && now - r.time >= NO_SHOW} future={future} onOpen={() => onOpen(r)} />
  const head = (
    <TableHeader className={now === null ? 'max-sm:sr-only' : 'sr-only'}>
      <TableRow className="hover:bg-transparent">
        <TableHead>{booking.time}</TableHead>
        <TableHead>{booking.name}</TableHead>
        <TableHead className="text-right">{booking.party}</TableHead>
        <TableHead className="pl-6 max-md:hidden">{booking.phone}</TableHead>
        <TableHead className="max-xl:hidden"><span className="sr-only">{staff.sourceLabel}</span></TableHead>
        <TableHead className="max-sm:hidden"><span className="sr-only">{staff.statusLabel}</span></TableHead>
        <TableHead><span className="sr-only">{staff.more}</span></TableHead>
      </TableRow>
    </TableHeader>
  )
  if (now === null) return <Table>{head}<TableBody>{list.map((r) => row(r))}</TableBody></Table>

  const waiting = list.filter((r) => r.status === 'confirmed')
  const late = waiting.filter((r) => over || r.time < now)
  const coming = waiting.filter((r) => !late.includes(r))
  const seated = list.filter((r) => r.status === 'seated')
  const off = list.filter((r) => !isActive(r))
  return (
    <>
      {waiting.length === 0 && seated.length > 0 && !over && <p className="px-2 pb-2 text-muted-foreground">{staff.allIn}</p>}
      <Table>
        {head}
        {late.length > 0 && <Group title={over ? staff.groups.unanswered : staff.groups.late} count={tables(late.length)} tone="text-amber-700">{late.map((r) => row(r, true))}</Group>}
        {coming.length > 0 && <Group title={staff.groups.coming} count={tables(coming.length)}>{coming.map((r) => row(r))}</Group>}
        {seated.length > 0 && <Group folds title={staff.groups.seated} count={`${tables(seated.length)}, ${covers(seated.reduce((n, r) => n + r.party, 0))}`}>{seated.map((r) => row(r))}</Group>}
        {off.length > 0 && <Group folds title={staff.groups.off} count={tables(off.length)}>{off.map((r) => row(r))}</Group>}
      </Table>
    </>
  )
}
