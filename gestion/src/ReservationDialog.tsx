import { useState, type FormEvent } from 'react'
import { CalendarIcon } from 'lucide-react'
import { booking, invitation, staff } from '../../src/data/content'
import { type Details, longDate, parisNow, type Reservation, servicesOn, slotsOn, STEP } from '../../src/lib/booking'
import { saveByStaff, useBooking } from '../../src/lib/bookingStore'
import { attempt } from './attempt'
import { fmt } from '../../src/lib/openStatus'
import { fromDate, toDate } from './dates'
import { Button } from './ui/button'
import { Calendar } from './ui/calendar'
import { Dialog, DialogContent, DialogFooter, DialogTitle } from './ui/dialog'
import { Input, Label } from './ui/input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

/**
 * Ajout (appel, passage) ou modification par la maison. Tout le service est proposé, même complet ou passé :
 * c'est elle qui décide, le menu signale seulement les heures complètes.
 */
export function ReservationDialog({ date, reservation, onClose }: { date: string; reservation?: Reservation; onClose: (saved?: string) => void }) {
  const state = useBooking()
  const [saving, setSaving] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [d, setD] = useState<Details>(() => {
    const now = parisNow()
    const day = servicesOn(invitation.hours, date).length ? date : now.date
    if (!reservation) return { date: day, time: 20 * 60, party: 2, name: '', phone: '', email: '', note: '' }
    const { time, party, name, phone, email = '', note } = reservation
    return { date, time, party, name, phone, email, note }
  })

  // now à 0 : aucune heure n'est « passée » côté restaurant
  const full = new Set(slotsOn(state, invitation.hours, d.date, d.party, { date: '', min: 0 }, reservation?.id).filter((s) => s.state === 'full').map((s) => s.time))
  const times = servicesOn(invitation.hours, d.date).flatMap((s) => Array.from({ length: (s.end - s.start) / STEP }, (_, i) => s.start + i * STEP))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!times.includes(d.time)) return
    if (saving) return
    setSaving(true)
    const ok = await attempt(() => saveByStaff({ ...d, name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim(), note: d.note.trim() }, reservation?.id))
    setSaving(false)
    if (ok) onClose(d.date) // sinon la saisie reste à l'écran
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>{reservation ? staff.editTitle : staff.addTitle}</DialogTitle>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="r-date">{booking.date}</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button id="r-date" variant="outline" className="justify-between font-normal">
                  <span className="first-letter:uppercase">{longDate(d.date)}</span>
                  <CalendarIcon className="opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent>
                <Calendar
                  mode="single"
                  required
                  autoFocus
                  selected={toDate(d.date)}
                  defaultMonth={toDate(d.date)}
                  disabled={(day) => servicesOn(invitation.hours, fromDate(day)).length === 0}
                  onSelect={(day: Date) => {
                    setD({ ...d, date: fromDate(day) })
                    setCalendarOpen(false)
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="r-time">{booking.time}</Label>
            <Select value={times.includes(d.time) ? String(d.time) : ''} onValueChange={(v) => v && setD({ ...d, time: Number(v) })}>
              <SelectTrigger id="r-time">
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                {times.map((t) => (
                  <SelectItem key={t} value={String(t)}>
                    {fmt(t)}
                    {full.has(t) && ` (${booking.full})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="r-party">{booking.party}</Label>
            <Input id="r-party" type="number" min={1} max={99} required value={d.party || ''} onChange={(e) => setD({ ...d, party: Number(e.target.value) })} />
          </div>
          {full.has(d.time) && <p role="status" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 sm:col-span-2">{staff.overbook}</p>}
          <div className="grid gap-2">
            <Label htmlFor="r-name">{booking.name}</Label>
            <Input id="r-name" required maxLength={80} autoComplete="off" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="r-phone">{booking.phone}</Label>
            <Input id="r-phone" type="tel" maxLength={24} autoComplete="off" value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="r-email">{staff.emailOptional}</Label>
            <Input id="r-email" type="email" maxLength={254} autoComplete="off" value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="r-note">{staff.note}</Label>
            <Input id="r-note" maxLength={300} autoComplete="off" value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} />
          </div>
          <DialogFooter className="mt-2 sm:col-span-2">
            <Button variant="outline" onClick={() => onClose()}>{staff.cancel}</Button>
            <Button type="submit" disabled={saving}>{staff.save}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
