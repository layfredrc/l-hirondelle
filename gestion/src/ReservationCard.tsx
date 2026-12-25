import { CheckIcon, PencilIcon, PhoneIcon, StickyNoteIcon, UndoIcon, UserXIcon, XIcon } from 'lucide-react'
import { invitation, staff } from '../../src/data/content'
import { longDate, type Reservation, servicesOn, serviceOf, type Status, STEP } from '../../src/lib/booking'
import { moveTime } from '../../src/lib/bookingStore'
import { fmt } from '../../src/lib/openStatus'
import { act } from './attempt'
import { useNow } from './now'
import { Phone } from './Phone'
import { BookingStatus } from './Status'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog'
import { changeStatus, sourceOf } from './reservationActions'
import { covers } from './words'

/** La fiche : tout ce qu'on fait d'une réservation, sans passer par le formulaire. */
export function ReservationCard({ r, onClose, onEdit }: { r: Reservation; onClose: () => void; onEdit: () => void }) {
  const now = useNow()
  const waiting = r.status === 'confirmed'
  const future = r.date > now.date // on n'arrive pas un autre jour
  const service = servicesOn(invitation.hours, r.date).find((s) => s.id === serviceOf(r.time))
  // les quatre prochains quarts d'heure, encore à venir et dans le service
  const first = Math.max(r.time + STEP, Math.ceil(now.min / STEP) * STEP)
  const later = waiting && r.date === now.date && service ? [0, 1, 2, 3].map((i) => first + i * STEP).filter((t) => t < service.end) : []
  const change = (status: Status) => {
    changeStatus(r, status)
    onClose()
  }
  const move = (time: number) => {
    void act(() => moveTime(r, time), staff.moved(r.name, fmt(time)), () => moveTime(r, r.time))
    onClose()
  }
  const source = sourceOf(r)
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      {/* aucun bouton choisi d'avance : « Entrée » décalerait la table */}
      <DialogContent onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus() }}>
        <div className="grid gap-2">
          <DialogTitle className="text-xl leading-tight break-words">{r.name}</DialogTitle>
          <DialogDescription className="text-base text-foreground"><span className="inline-block first-letter:uppercase">{longDate(r.date)}</span> à {fmt(r.time)}, {covers(r.party)}</DialogDescription>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><BookingStatus status={r.status} />{source}</div>
        </div>
        {(r.note || r.phone || r.email) && (
          <div className="grid gap-2">
            {r.note && <p className="flex items-start gap-2 break-words"><StickyNoteIcon className="mt-1 size-4 shrink-0 text-muted-foreground" />{r.note}</p>}
            {r.phone && <p className="flex min-h-8 items-center gap-2"><PhoneIcon className="size-4 shrink-0 text-muted-foreground" /><Phone phone={r.phone} className="text-primary" /></p>}
            {r.email && <p className="text-sm break-all text-muted-foreground">{r.email}</p>}
            {r.mailFailed && <p className="text-sm font-medium text-destructive">{staff.mailFailed}</p>}
          </div>
        )}
        {later.length > 0 && (
          <div role="group" aria-label={staff.moveTo} className="grid gap-2">
            <p className="text-sm font-medium">{staff.moveTo}</p>
            <div className="grid grid-cols-4 gap-2">{later.map((t) => <Button key={t} variant="outline" className="px-0 tabular-nums" onClick={() => move(t)}>{fmt(t)}</Button>)}</div>
            <p className="text-sm text-muted-foreground">{staff.moveHint}</p>
          </div>
        )}
        <div className="grid gap-2 border-t pt-5 sm:grid-cols-2">
          {waiting ? !future && (
            <>
              <Button className="h-11" onClick={() => change('seated')}><CheckIcon />{staff.actions.seated}</Button>
              <Button variant="outline" className="h-11" onClick={() => change('noshow')}><UserXIcon />{staff.actions.noshow}</Button>
            </>
          ) : (
            <Button variant="outline" className="h-11" onClick={() => change('confirmed')}><UndoIcon />{staff.actions.confirmed}</Button>
          )}
          <Button variant="outline" className="h-11" onClick={onEdit}><PencilIcon />{staff.edit}</Button>
          {waiting && <Button variant="ghost" className="h-11 text-destructive hover:text-destructive" onClick={() => change('cancelled')}><XIcon />{staff.actions.cancelled}</Button>}
        </div>
      </DialogContent>
    </Dialog>
  )
}
