import { useRef, useState, type FormEvent } from 'react'
import { CalendarIcon } from 'lucide-react'
import { booking, invitation, staff } from '../../src/data/content'
import { type Details, isOver, longDate, parisNow, type Reservation, servicesOn, slotsOn, STEP } from '../../src/lib/booking'
import { saveByStaff, useBooking } from '../../src/lib/bookingStore'
import { attempt } from './attempt'
import { fmt } from '../../src/lib/openStatus'
import { fromDate, toDate } from './dates'
import { Button } from './ui/button'
import { Calendar } from './ui/calendar'
import { Choice } from './ui/choice'
import { Dialog, DialogContent, DialogFooter, DialogTitle } from './ui/dialog'
import { Input, Label } from './ui/input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'

/**
 * Ajout (appel, passage) ou modification par la maison. Tout le service est proposé, même complet ou passé :
 * c'est elle qui décide, les heures complètes sont seulement signalées. Couverts puis heure : deux touches, sans clavier.
 */
export function ReservationDialog({ date, reservation, onClose }: { date: string; reservation?: Reservation; onClose: (saved?: string) => void }) {
  const state = useBooking()
  const [saving, setSaving] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [typed, setTyped] = useState<string | null>(null) // saisie en cours dans « Plus de 8 »
  const [d, setD] = useState<Details>(() => {
    const now = parisNow()
    const day = servicesOn(invitation.hours, date).length ? date : now.date
    if (!reservation) return { date: day, time: -1, party: 2, name: '', phone: '', email: '', note: '' }
    const { time, party, name, phone, email = '', note } = reservation
    return { date, time, party, name, phone, email, note }
  })

  // now à 0 : aucune heure n'est « passée » côté restaurant
  const full = new Set(slotsOn(state, invitation.hours, d.date, d.party, { date: '', min: 0 }, reservation?.id).filter((s) => s.state === 'full').map((s) => s.time))
  const now = parisNow()
  const services = servicesOn(invitation.hours, d.date).map((s) => ({ id: s.id, times: Array.from({ length: (s.end - s.start) / STEP }, (_, i) => s.start + i * STEP) }))
  const shown = reservation ? services : services.filter((s) => !isOver(invitation.hours, d.date, s.id, now))
  const times = services.flatMap((s) => s.times)
  const isPast = (t: number) => d.date === now.date && t < now.min
  const form = useRef<HTMLFormElement>(null)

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
      <DialogContent
        aria-describedby={undefined}
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          form.current?.querySelector<HTMLInputElement>('input[name=party]:checked, #r-party')?.focus() // pas de clavier qui surgit
        }}
      >
        <DialogTitle>{reservation ? staff.editTitle : staff.addTitle}</DialogTitle>
        <form ref={form} onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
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
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm leading-none font-medium">{booking.party}</legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-[repeat(8,minmax(0,1fr))_6rem]">
              {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => <Choice key={n} name="party" checked={d.party === n} onChange={() => setD({ ...d, party: n })}>{n}</Choice>)}
              <Input id="r-party" type="number" inputMode="numeric" min={1} max={99} required={d.party < 1 || d.party > 8} aria-label={staff.partyMore} placeholder="9 +" value={typed ?? (d.party > 8 ? d.party : '')} onFocus={() => setTyped(d.party > 8 ? String(d.party) : '')} onBlur={() => setTyped(null)} onChange={(e) => { setTyped(e.target.value); setD({ ...d, party: Number(e.target.value) }) }} className="max-sm:col-span-4" />
            </div>
          </fieldset>
          <fieldset className="grid gap-3 sm:col-span-2">
            <legend className="mb-2 text-sm leading-none font-medium">{booking.time}</legend>
            {shown.map((s) => (
              <div key={s.id} role="group" aria-label={booking.services[s.id]} className="grid gap-2">
                <p aria-hidden className="text-sm text-muted-foreground">{booking.services[s.id]}</p>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                  {s.times.map((t) => (
                    <Choice key={t} name="time" required checked={d.time === t} onChange={() => setD({ ...d, time: t })} className={full.has(t) ? 'border-amber-300 bg-amber-50 text-amber-900' : isPast(t) ? 'text-muted-foreground opacity-60' : ''}>
                      <span>{fmt(t)}{full.has(t) && <span className="block text-center text-[0.6875rem] leading-none font-normal">{booking.full}</span>}{isPast(t) && <span className="sr-only"> ({staff.pastSlot})</span>}</span>
                    </Choice>
                  ))}
                </div>
              </div>
            ))}
          </fieldset>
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
