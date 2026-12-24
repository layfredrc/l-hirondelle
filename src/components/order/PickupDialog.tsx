import { useState, type FormEvent } from 'react'
import { invitation, order } from '../../data/content'
import { longDate, type Now } from '../../lib/booking'
import { fmt } from '../../lib/openStatus'
import { type OrderState, pickupDays, pickupTimes } from '../../lib/order'
import { type Pickup, pickupLabel } from '../../lib/pickup'
import { useDialog } from '../../lib/useDialog'
import { Field, Select } from '../booking/fields'
import { CloseButton, solid } from './parts'


/** Heure de retrait : dès que possible, ou un jour et une heure encore libres. */
export function PickupDialog({ state, now, first, chosen, onSave, onClose }: { state: OrderState; now: Now; first: Pickup; chosen: Pickup | null; onSave: (p: Pickup | null) => void; onClose: () => void }) {
  const { ref, onBackdrop } = useDialog(true, onClose)
  const [later, setLater] = useState(chosen !== null)
  const [date, setDate] = useState((chosen ?? first).date)
  const [wanted, setWanted] = useState((chosen ?? first).time)
  const times = pickupTimes(state, invitation.hours, date, now)
  const time = times.includes(wanted) ? wanted : times[0]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSave(later && time !== undefined ? { date, time } : null)
  }
  const radio = 'flex min-h-11 cursor-pointer items-center gap-3'
  return (
    <dialog ref={ref} data-lenis-prevent aria-labelledby="retrait-titre" onClose={onClose} onClick={onBackdrop} className="m-auto w-[calc(100%-2rem)] max-w-lg bg-paper text-ink backdrop:bg-ink/60">
      <form onSubmit={submit} className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="retrait-titre" className="pt-1.5 text-2xl leading-tight uppercase">{order.pickupTitle}</h2>
          <CloseButton onClick={onClose} className="-mt-1 -mr-2" />
        </div>
        <p className="mt-3">{invitation.address.street}, {invitation.address.city}</p>
        <fieldset className="mt-5">
          <legend className="sr-only">{order.pickupTitle}</legend>
          <label className={radio}>
            <input type="radio" name="quand" checked={!later} onChange={() => setLater(false)} className="size-5 accent-cobalt" />
            <span>{order.asap} ({pickupLabel(first, now.date)})</span>
          </label>
          <label className={radio}>
            <input type="radio" name="quand" checked={later} onChange={() => setLater(true)} className="size-5 accent-cobalt" />
            <span>{order.later}</span>
          </label>
        </fieldset>
        {later && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={order.day}>
              <Select value={date} onChange={(e) => setDate(e.target.value)}>
                {pickupDays(state, invitation.hours, now).map((d) => <option key={d} value={d}>{d === now.date ? invitation.todayLabel : longDate(d)}</option>)}
              </Select>
            </Field>
            <Field label={order.time}>
              <Select value={time} onChange={(e) => setWanted(Number(e.target.value))}>
                {times.map((t) => <option key={t} value={t}>{fmt(t)}</option>)}
              </Select>
            </Field>
          </div>
        )}
        <button type="submit" className={`${solid} mt-7 w-full`}>{order.save}</button>
      </form>
    </dialog>
  )
}
