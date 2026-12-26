import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Nav } from './components/Nav'
import { SmoothScroll } from './components/SmoothScroll'
import { Act5Footer } from './components/acts/Act5Footer'
import { BookingGate } from './components/booking/BookingGate'
import { DateField } from './components/booking/DateField'
import { borderedPaper, Field, fieldClass, Select } from './components/booking/fields'
import { booking, contact, invitation } from './data/content'
import { addDays, HORIZON, isBookableDay, isDate, longDate, nextFreeDay, parisNow, type Reservation, slotsOn } from './lib/booking'
import { book, resetDemo, useBooking } from './lib/bookingStore'
import { closedToday } from './lib/closures'
import { fmt, toMin } from './lib/openStatus'

const textLink = 'inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'

function PhoneLink() {
  return contact.phone && <a href={`tel:${contact.phone.tel}`} className={`${textLink} whitespace-nowrap tabular-nums`}>{contact.phone.display}</a>
}

/**
 * Réservation en ligne (/reservation/, démo) : la page Reservations de Fleur, son jaune devenu bleu.
 * 1. couverts, date, créneaux ; 2. coordonnées ; 3. confirmation. Une seule page, les choix sont gardés d'une étape à l'autre.
 */
export function ReservationPage(props: { search?: string }) {
  return (
    <BookingGate
      fallback={(message) => (
        <SmoothScroll>
          <Nav page="reservation" />
          <main className="grid min-h-[70svh] place-items-center bg-cobalt px-6 pt-16 text-center text-paper">{message}</main>
          <Act5Footer page="reservation" />
        </SmoothScroll>
      )}
    >
      <Booking {...props} />
    </BookingGate>
  )
}

function Booking({ search = window.location.search }: { search?: string }) {
  const state = useBooking()
  const [now, setNow] = useState(parisNow)
  const [query] = useState(() => new URLSearchParams(search))
  const [party, setParty] = useState(() => {
    const n = Number(query.get('couverts'))
    return Number.isInteger(n) && n >= 1 && n <= state.settings.maxParty ? n : 2
  })
  const [date, setDate] = useState(() => {
    const d = query.get('date')
    return isDate(d) && isBookableDay(state, invitation.hours, d, now) ? d : (nextFreeDay(state, invitation.hours, now.date, party, now) ?? now.date)
  })
  const [time, setTime] = useState<number | null>(() => {
    const t = query.get('heure')
    return t ? toMin(t) : null
  })
  const [step, setStep] = useState<'slot' | 'details' | 'done'>('slot')
  const [who, setWho] = useState({ name: '', phone: '', email: '', note: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<Reservation | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const lastStep = useRef(step)

  // la page reste ouverte : les heures passées se grisent toutes seules
  useEffect(() => {
    const id = setInterval(() => setNow(parisNow()), 30_000)
    return () => clearInterval(id)
  }, [])

  // changement d'étape : le lecteur d'écran et le regard repartent du titre
  useEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [step])

  const slots = slotsOn(state, invitation.hours, date, party, now).filter((s) => s.state !== 'past')
  const selected = slots.find((s) => s.time === time && s.state === 'free')?.time ?? null
  const nextDay = slots.some((s) => s.state === 'free') ? null : nextFreeDay(state, invitation.hours, addDays(date, 1), party, now)

  const toDetails = (e: FormEvent) => {
    e.preventDefault()
    if (selected === null) return
    setError('')
    setStep('details')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending || time === null) return
    setSending(true)
    const result = await book({ ...who, email: who.email.trim(), date, party, time })
    setSending(false)
    if (result.ok) {
      setDone(result.reservation)
      setError('')
      setStep('done')
    } else if (result.reason === 'unavailable') {
      setNow(parisNow())
      setTime(null)
      setError(booking.unavailable)
      setStep('slot')
    } else setError(result.reason === 'network' ? booking.failed : booking.invalid)
  }

  const restart = () => {
    setDone(null)
    setTime(null)
    setStep('slot')
  }

  const title = { slot: booking.title, details: booking.detailsTitle, done: booking.doneTitle }[step]

  return (
    <SmoothScroll>
      <Nav page="reservation" />
      <main className="bg-cobalt pt-14 text-paper md:pt-16">
        <p className="flex flex-wrap items-center justify-center gap-x-4 bg-mist px-5 py-1 text-center text-sm text-ink">
          <span>
            {booking.demo} <PhoneLink />
          </span>
          {resetDemo && (
            <a href="/gestion/" target="_blank" className={`${textLink} text-cobalt`}>
              {booking.toStaff}&nbsp;<span aria-hidden="true">↗</span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          )}
        </p>

        <div className="mx-auto min-h-[46rem] max-w-[1168px] px-6 pt-14 pb-20 md:pt-20 md:pb-28">
          <h1 ref={heading} tabIndex={-1} className="text-center text-[28px] leading-[1.15] uppercase outline-none md:text-[37px]">
            {title}
          </h1>

          <p role="alert" className="mx-auto max-w-xl text-center">
            {error && <span className="mt-6 block border border-paper px-4 py-3">{error}</span>}
          </p>

          {step === 'slot' && (
            <form onSubmit={toDetails}>
              <p className="mt-4 text-center">{booking.text}</p>
              <p role="status" className="mt-2 text-center font-bold empty:hidden">{closedToday(state.closures, invitation.hours, now)}</p>
              <div className="mt-10 grid gap-6 md:grid-cols-2 md:gap-4">
                <Field label={booking.party}>
                  <Select value={party} onChange={(e) => setParty(Number(e.target.value))}>
                    {Array.from({ length: state.settings.maxParty }, (_, i) => (
                      <option key={i} value={i + 1}>{booking.guests(i + 1)}</option>
                    ))}
                  </Select>
                </Field>
                <DateField label={booking.date} value={date} onChange={setDate} today={now.date} min={now.date} max={addDays(now.date, HORIZON)} isDisabled={(d) => !isBookableDay(state, invitation.hours, d, now)} tone="cobalt" />
              </div>
              <p className="mt-2 text-sm">
                {booking.bigParty(state.settings.maxParty)} <PhoneLink />
              </p>

              <fieldset className="mt-6 border-t border-paper/60 pt-6">
                <legend className="sr-only">{booking.slotsTitle}</legend>
                <p aria-hidden="true">{booking.slotsTitle}</p>
                {nextDay && (
                  <p aria-live="polite" className="mt-4">
                    {booking.noSlots}{' '}
                    <button type="button" onClick={() => setDate(nextDay)} className={textLink}>
                      {booking.nextDay} : {longDate(nextDay)}
                    </button>
                  </p>
                )}
                {(['midi', 'soir'] as const).map((service) => {
                  const list = slots.filter((s) => s.service === service)
                  return (
                    list.length > 0 && (
                      <div key={service} role="group" aria-label={booking.services[service]} className="mt-6">
                        <p aria-hidden="true" className="text-sm uppercase tracking-[0.08em]">{booking.services[service]}</p>
                        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                          {list.map((s) => (
                            <label
                              key={s.time}
                              className={`relative flex h-12 items-center justify-center border text-base tabular-nums has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-paper ${
                                s.state === 'full'
                                  ? 'border-paper/30 text-paper/70 line-through'
                                  : 'cursor-pointer border-paper/60 transition-colors duration-200 ease-in-out hover:bg-paper/15 has-checked:border-paper has-checked:bg-paper has-checked:text-cobalt'
                              }`}
                            >
                              {/* dans la boîte, pas hors écran : le message « choisissez une option » du navigateur se place au bon endroit */}
                              <input type="radio" name="heure" value={s.time} required checked={selected === s.time} disabled={s.state === 'full'} onChange={() => setTime(s.time)} className="absolute inset-0 cursor-[inherit] opacity-0" />
                              {fmt(s.time)}
                              {s.state === 'full' && <span className="sr-only"> ({booking.full})</span>}
                            </label>
                          ))}
                        </div>
                      </div>
                    )
                  )
                })}
              </fieldset>
              {!nextDay && (
                <div className="mt-10 text-center">
                  <button type="submit" className={`${borderedPaper} max-md:w-full`}>
                    {booking.next}
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </form>
          )}

          {step === 'details' && time !== null && (
            <form onSubmit={submit} className="mx-auto max-w-xl">
              <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 text-center text-lg">
                <span>
                  {longDate(date)}, {fmt(time)}, {booking.guests(party)}
                </span>
                <button type="button" onClick={() => setStep('slot')} className={`${textLink} text-base`}>{booking.back}</button>
              </p>
              <div className="mt-8 grid gap-6">
                <Field label={booking.name}>
                  <input value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} required maxLength={80} autoComplete="name" className={fieldClass} />
                </Field>
                <Field label={booking.phone}>
                  <input type="tel" value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} required maxLength={24} autoComplete="tel" className={fieldClass} />
                </Field>
                <Field label={booking.email}>
                  <input type="email" value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} required maxLength={254} autoComplete="email" className={fieldClass} />
                </Field>
                <Field label={booking.note}>
                  <textarea value={who.note} onChange={(e) => setWho({ ...who, note: e.target.value })} rows={3} maxLength={300} className={`${fieldClass} h-auto resize-y py-3`} />
                </Field>
              </div>
              <p className="mt-4 text-sm">{booking.privacy}</p>
              <button type="submit" disabled={sending} className={`${borderedPaper} mt-8 w-full`}>
                {booking.submit}
                <span aria-hidden="true">→</span>
              </button>
            </form>
          )}

          {step === 'done' && done && (
            <div className="mx-auto max-w-xl text-center">
              <p className="mt-8 font-display text-2xl font-light first-letter:uppercase md:text-3xl">{longDate(done.date)}</p>
              <p className="mt-2 font-display text-6xl font-light tabular-nums md:text-7xl">{fmt(done.time)}</p>
              <p className="mt-6 text-lg">
                {booking.guests(done.party)}, {done.name}
              </p>
              <p className="mt-1">
                {invitation.address.street}, {invitation.address.city}
              </p>
              {done.email && <p className="mt-8 break-words">{booking.mailTo(done.email)}</p>}
              <p className={done.email ? 'mt-2' : 'mt-8'}>
                {booking.doneText} <PhoneLink />
              </p>
              <button type="button" onClick={restart} className={`${borderedPaper} mt-8`}>
                {booking.another}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </div>
      </main>
      <Act5Footer page="reservation" />
    </SmoothScroll>
  )
}
