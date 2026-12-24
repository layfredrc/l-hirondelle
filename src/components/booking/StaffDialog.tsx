import { useState, type FormEvent } from 'react'
import { booking, invitation, staff } from '../../data/content'
import { type Details, parisNow, type Reservation, servicesOn, slotsOn, STEP } from '../../lib/booking'
import { saveByStaff, useBooking } from '../../lib/bookingStore'
import { fmt } from '../../lib/openStatus'
import { useDialog } from '../../lib/useDialog'
import { DateField } from './DateField'
import { borderedInk, Field, fieldClass, Select } from './fields'

/**
 * Ajout (appel, passage) ou modification d'une réservation par la maison. Tout le service est proposé, même complet ou passé :
 * c'est elle qui décide, le menu signale seulement les heures complètes.
 */
export function StaffDialog({ date, reservation, onClose }: { date: string; reservation?: Reservation; onClose: (date?: string) => void }) {
  const { ref, onBackdrop } = useDialog(true, onClose)
  const state = useBooking()
  const [today] = useState(() => parisNow().date)
  const [d, setD] = useState<Details>(() => {
    if (reservation) {
      const { time, party, name, phone, note } = reservation
      return { date, time, party, name, phone, note }
    }
    return { date, time: 20 * 60, party: 2, name: '', phone: '', note: '' }
  })

  // now à 0 : aucune heure n'est « passée » côté restaurant
  const full = new Set(slotsOn(state, invitation.hours, d.date, d.party, { date: '', min: 0 }, reservation?.id).filter((s) => s.state === 'full').map((s) => s.time))
  const times = servicesOn(invitation.hours, d.date).flatMap((s) => Array.from({ length: (s.end - s.start) / STEP }, (_, i) => s.start + i * STEP))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    await saveByStaff({ ...d, name: d.name.trim(), phone: d.phone.trim(), note: d.note.trim() }, reservation?.id)
    onClose(d.date)
  }

  return (
    <dialog ref={ref} onClick={onBackdrop} onClose={() => onClose()} aria-labelledby="staff-dialog-title" className="m-auto max-h-[92dvh] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto border border-ink bg-paper text-ink backdrop:bg-night/60">
      <form onSubmit={submit} className="p-6 md:p-8">
        <h2 id="staff-dialog-title" className="text-xl uppercase md:text-2xl">{reservation ? staff.editTitle : staff.addTitle}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <DateField label={booking.date} className="sm:col-span-2" value={d.date} onChange={(v) => setD({ ...d, date: v })} today={today} isDisabled={(v) => servicesOn(invitation.hours, v).length === 0} tone="paper" />
          <Field label={booking.time}>
            <Select required value={times.includes(d.time) ? d.time : ''} onChange={(e) => setD({ ...d, time: Number(e.target.value) })}>
              {!times.includes(d.time) && <option value="">—</option>}
              {times.map((t) => (
                <option key={t} value={t}>
                  {fmt(t)}
                  {full.has(t) && ` (${booking.full})`}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={booking.party}>
            <input type="number" min={1} max={99} required value={d.party || ''} onChange={(e) => setD({ ...d, party: Number(e.target.value) })} className={fieldClass} />
          </Field>
          <Field label={booking.name}>
            <input required maxLength={80} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className={fieldClass} />
          </Field>
          <Field label={booking.phone}>
            <input type="tel" maxLength={24} value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} className={fieldClass} />
          </Field>
          <Field label={staff.note} className="sm:col-span-2">
            <input maxLength={300} value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} className={fieldClass} />
          </Field>
        </div>
        <div className="mt-8 flex items-center justify-between gap-4">
          <button type="button" onClick={() => onClose()} className="min-h-11 cursor-pointer uppercase tracking-[0.06em] hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt">{staff.close}</button>
          <button type="submit" className={borderedInk}>
            {staff.save}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </dialog>
  )
}
