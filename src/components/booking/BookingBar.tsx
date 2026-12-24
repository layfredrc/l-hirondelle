import { useState } from 'react'
import { booking, bookingHref, invitation } from '../../data/content'
import { addDays, HORIZON, isBookableDay, nextFreeDay, parisNow, slotsOn } from '../../lib/booking'
import { useBooking } from '../../lib/bookingStore'
import { fmt } from '../../lib/openStatus'
import { BookingGate } from './BookingGate'
import { DateField } from './DateField'
import { borderedInk, Field, Select } from './fields'

/** Version compacte de l'accueil (section 7 de Fleur) : couverts, date, heure, puis la page de réservation, déjà remplie. */
export default function BookingBar() {
  return (
    <BookingGate fallback={(message) => <div className="mt-14 grid h-80 place-items-center text-center md:h-20">{message}</div>}>
      <Bar />
    </BookingGate>
  )
}

function Bar() {
  const state = useBooking()
  const [now] = useState(parisNow)
  const [party, setParty] = useState(2)
  const [picked, setPicked] = useState<string | null>(null)
  const [wanted, setWanted] = useState(20 * 60)

  const date = picked ?? nextFreeDay(state, invitation.hours, now.date, party, now) ?? now.date
  const slots = slotsOn(state, invitation.hours, date, party, now).filter((s) => s.state !== 'past')
  const free = slots.filter((s) => s.state === 'free')
  // l'heure voulue si elle est libre, sinon la plus proche
  const time = [...free].sort((a, b) => Math.abs(a.time - wanted) - Math.abs(b.time - wanted))[0]?.time

  const query = new URLSearchParams({ couverts: String(party), date, ...(time === undefined ? {} : { heure: fmt(time) }) })

  return (
    <div className="mx-auto mt-14 grid max-w-[1120px] gap-6 md:grid-cols-[1fr_1.2fr_1fr_auto] md:items-end">
      <Field label={booking.party}>
        <Select value={party} onChange={(e) => setParty(Number(e.target.value))}>
          {Array.from({ length: state.settings.maxParty }, (_, i) => (
            <option key={i} value={i + 1}>{booking.guests(i + 1)}</option>
          ))}
        </Select>
      </Field>
      <DateField label={booking.date} value={date} onChange={setPicked} today={now.date} min={now.date} max={addDays(now.date, HORIZON)} isDisabled={(d) => !isBookableDay(state, invitation.hours, d, now)} tone="paper" />
      <Field label={booking.time}>
        <Select value={time ?? ''} disabled={time === undefined} onChange={(e) => setWanted(Number(e.target.value))}>
          {time === undefined && <option value="">{booking.full}</option>}
          {slots.map((s) => (
            <option key={s.time} value={s.time} disabled={s.state === 'full'}>
              {fmt(s.time)}
              {s.state === 'full' && ` (${booking.full})`}
            </option>
          ))}
        </Select>
      </Field>
      <a href={`${bookingHref}?${query}`} className={borderedInk}>
        {booking.find}
        <span aria-hidden="true">→</span>
      </a>
    </div>
  )
}
