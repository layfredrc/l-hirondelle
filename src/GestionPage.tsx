import { useEffect, useState, type FormEvent } from 'react'
import { Calendar } from './components/booking/Calendar'
import { StaffDialog } from './components/booking/StaffDialog'
import { borderedInk, Field, fieldClass } from './components/booking/fields'
import { booking, bookingHref, hero, invitation, staff } from './data/content'
import { addDays, closureKey, isActive, longDate, parisNow, peak, type Reservation, serviceOf, servicesOn, type Settings, type Status } from './lib/booking'
import { resetDemo, saveSettings, setClosed, setStatus, useBooking } from './lib/bookingStore'
import { fmt } from './lib/openStatus'

const actionClass = 'inline-flex min-h-11 cursor-pointer items-center text-cobalt underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt'
const covers = (list: Reservation[]) => list.reduce((n, r) => n + r.party, 0)
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`

function Row({ r, onEdit }: { r: Reservation; onEdit: () => void }) {
  const off = !isActive(r)
  const next: Status[] = r.status === 'confirmed' ? ['seated', 'noshow', 'cancelled'] : ['confirmed']
  return (
    <li className="grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 border-t border-ink/15 py-3 lg:grid-cols-[4.5rem_1fr_7rem_9.5rem]">
      <span className={`text-xl tabular-nums ${off ? 'text-ink-soft line-through' : ''}`}>{fmt(r.time)}</span>
      <div className="min-w-0">
        <p className={`text-lg break-words ${off ? 'text-ink-soft line-through' : ''}`}>{r.name}</p>
        {r.note && <p className="break-words">{r.note}</p>}
        <p className="text-sm text-ink-soft">
          {r.status !== 'confirmed' && <strong className="text-ink">{staff.status[r.status]} · </strong>}
          {staff.source[r.source]}
        </p>
      </div>
      <span className={`text-right text-lg tabular-nums lg:text-left ${off ? 'text-ink-soft line-through' : ''}`}>{r.party} couv.</span>
      <span className="max-lg:col-start-2">{r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className={`${actionClass} tabular-nums`}>{r.phone}</a>}</span>
      <div className="col-[2/-1] flex flex-wrap gap-x-6">
        {next.map((status) => (
          <button key={status} type="button" onClick={() => setStatus(r.id, status)} className={actionClass}>
            {staff.actions[status]}
            <span className="sr-only"> : {r.name}, {fmt(r.time)}</span>
          </button>
        ))}
        <button type="button" onClick={onEdit} className={actionClass}>
          {staff.edit}
          <span className="sr-only"> : {r.name}, {fmt(r.time)}</span>
        </button>
      </div>
    </li>
  )
}

function SettingsForm({ settings }: { settings: Settings }) {
  const [saved, setSaved] = useState(false)
  // plages larges : elles évitent seulement les réglages qui videraient ou bloqueraient l'agenda
  const limits: Record<keyof Settings, [number, number, number]> = { seats: [1, 300, 1], duration: [15, 300, 15], lastArrival: [0, 120, 15], maxParty: [1, 30, 1], notice: [0, 1440, 15] }
  const keys = Object.keys(limits) as (keyof Settings)[]
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    await saveSettings(Object.fromEntries(keys.map((k) => [k, Number(data.get(k))])) as Settings)
    setSaved(true)
  }
  return (
    <details className="mt-8 border-t border-ink/15 pt-4">
      <summary className="min-h-11 cursor-pointer content-center uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-cobalt">{staff.settings}</summary>
      <form key={JSON.stringify(settings)} onSubmit={submit} onChange={() => setSaved(false)} className="mt-3 grid gap-4">
        {keys.map((k) => (
          <Field key={k} label={staff.settingsLabels[k]}>
            <input name={k} type="number" required min={limits[k][0]} max={limits[k][1]} step={limits[k][2] === 1 ? 1 : 'any'} defaultValue={settings[k]} className={fieldClass} />
          </Field>
        ))}
        <button type="submit" className={borderedInk}>{staff.save}</button>
      </form>
      <p role="status" className="mt-3 min-h-6 text-sm">{saved && staff.saved}</p>
    </details>
  )
}

/** Côté restaurant (/gestion/, démo) : la journée service par service, l'ajout des appels, la fermeture d'un service, les réglages. */
export function GestionPage() {
  const state = useBooking()
  const [today, setToday] = useState(() => parisNow().date)
  const [date, setDate] = useState(today)
  const [dialog, setDialog] = useState<{ reservation?: Reservation } | null>(null)

  // l'écran reste allumé derrière le comptoir : « aujourd'hui » change à minuit
  useEffect(() => {
    const id = setInterval(() => setToday(parisNow().date), 60_000)
    return () => clearInterval(id)
  }, [])

  const dayList = state.reservations.filter((r) => r.date === date).sort((a, b) => a.time - b.time)
  const services = servicesOn(invitation.hours, date)

  return (
    <div className="min-h-svh bg-paper text-ink">
      <p className="flex flex-wrap items-center justify-center gap-x-5 bg-mist px-5 py-1 text-center text-sm">
        <span>{staff.demo}</span>
        <button type="button" onClick={() => resetDemo()} className={actionClass}>{staff.reset}</button>
        <a href={bookingHref} target="_blank" className={actionClass}>
          {staff.toSite}&nbsp;<span aria-hidden="true">↗</span>
          <span className="sr-only"> (nouvel onglet)</span>
        </a>
      </p>

      <header className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 border-b border-ink/15 px-5 py-4 md:px-10">
        <p className="font-display font-light tracking-[0.2em] uppercase max-sm:hidden">{hero.title}</p>
        <h1 className="text-xl uppercase md:text-2xl">{staff.title}</h1>
        <button type="button" onClick={() => setDialog({})} className={borderedInk}>
          {staff.add}
          <span aria-hidden="true">+</span>
        </button>
      </header>

      <div className="mx-auto grid max-w-[1280px] gap-x-14 gap-y-10 px-5 pt-6 pb-20 md:px-10 lg:grid-cols-[20rem_1fr] lg:pt-10">
        <main className="lg:order-last">
          <div className="flex items-center justify-between gap-2">
            <h2 aria-live="polite" className="text-2xl first-letter:uppercase md:text-3xl">{longDate(date)}</h2>
            <div className="flex shrink-0 items-center">
              <button type="button" onClick={() => setDate(addDays(date, -1))} aria-label={staff.prevDay} className={`${actionClass} w-11 justify-center text-xl`}>←</button>
              <button type="button" onClick={() => setDate(today)} className={`${actionClass} px-1 max-sm:hidden`}>{staff.today}</button>
              <button type="button" onClick={() => setDate(addDays(date, 1))} aria-label={staff.nextDay} className={`${actionClass} w-11 justify-center text-xl`}>→</button>
            </div>
          </div>

          {services.length === 0 && <p className="mt-8 text-lg">{staff.dayOff}</p>}
          {services.map((s) => {
            const list = dayList.filter((r) => serviceOf(r.time) === s.id)
            const active = list.filter(isActive)
            const top = peak(state, date, s.start, s.end)
            const closed = state.closures.includes(closureKey(date, s.id))
            return (
              <section key={s.id} aria-labelledby={`service-${s.id}`} className="mt-10">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <h3 id={`service-${s.id}`} className="text-xl uppercase">
                    {booking.services[s.id]} <span className="font-sans text-base normal-case">{fmt(s.start)} – {fmt(s.end)}</span>
                  </h3>
                  <button type="button" onClick={() => setClosed(date, s.id, !closed)} className={actionClass}>
                    {closed ? staff.openService : staff.closeService}
                    <span className="sr-only"> : {booking.services[s.id]}</span>
                  </button>
                </div>
                <p className="mb-3 text-ink-soft tabular-nums">
                  {closed && <strong className="text-ink first-letter:uppercase">{booking.services[s.id]} {staff.closed}. </strong>}
                  {active.length > 0
                    ? `${plural(active.length, 'table')}, ${plural(covers(active), 'couvert')}. Au plus fort\u00a0: ${top.covers} sur ${state.settings.seats}, à ${fmt(top.time)}.`
                    : staff.empty}
                </p>
                <ul>
                  {list.map((r) => (
                    <Row key={r.id} r={r} onEdit={() => setDialog({ reservation: r })} />
                  ))}
                </ul>
              </section>
            )
          })}
        </main>

        <aside>
          <Calendar
            value={date}
            onChange={setDate}
            today={today}
            tone="paper"
            badge={(d) => covers(state.reservations.filter((r) => r.date === d && isActive(r)))}
          />
          <SettingsForm settings={state.settings} />
        </aside>
      </div>

      {dialog && (
        <StaffDialog
          date={date}
          reservation={dialog.reservation}
          onClose={(saved) => {
            setDialog(null)
            if (saved) setDate(saved)
          }}
        />
      )}
    </div>
  )
}
