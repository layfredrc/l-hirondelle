import { type ReactNode, useState } from 'react'
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, DoorClosedIcon, DoorOpenIcon, MoonIcon, PlusIcon, SunIcon, UsersIcon } from 'lucide-react'
import { booking, invitation, staff } from '../../src/data/content'
import { addDays, closureKey, isActive, isDate, isOver, longDate, peak, type Reservation, type ServiceId, serviceOf, servicesOn } from '../../src/lib/booking'
import { setClosed, useBooking } from '../../src/lib/bookingStore'
import { fmt } from '../../src/lib/openStatus'
import { act } from './attempt'
import { ClosedNotice } from './ClosedNotice'
import { fromDate, toDate } from './dates'
import { useNow } from './now'
import { PageHeader } from './PageHeader'
import { ReservationCard } from './ReservationCard'
import { ReservationDialog } from './ReservationDialog'
import { ServiceList } from './ServiceList'
import { SettingsDialog } from './SettingsDialog'
import { Button } from './ui/button'
import { Calendar } from './ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Label } from './ui/input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Progress } from './ui/progress'
import { Switch } from './ui/switch'
import { SearchField, Upcoming } from './Upcoming'
import { WalkIn } from './WalkIn'
import { covers, tables } from './words'

const SERVICE_ICON = { midi: SunIcon, soir: MoonIcon }
const sum = (list: Reservation[]) => list.reduce((n, r) => n + r.party, 0)

/** Service déjà passé : une ligne, qu'on déplie au besoin. */
function PastService({ id, title, summary, children }: { id: ServiceId; title: ReactNode; summary: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Card aria-labelledby={`service-${id}`} className="gap-2 py-2">
      <h2 id={`service-${id}`} className="px-4 md:px-6">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-11 w-full cursor-pointer flex-wrap items-center gap-x-3 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <span className="flex items-center gap-2 text-lg font-semibold">{title}</span>
          <span className="text-sm text-muted-foreground tabular-nums">{summary}</span>
          <ChevronDownIcon aria-hidden className={`ml-auto size-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </h2>
      {open && <CardContent className="md:px-4">{children}</CardContent>}
    </Card>
  )
}

/** Jour demandé par l'adresse (« #reservations/2026-12-28 »), sinon aujourd'hui. */
const dayInHash = () => {
  const day = window.location.hash.split('/')[1] ?? null
  return isDate(day) ? day : null
}

/** Les réservations, la journée service par service ; aujourd'hui, le service en cours passe devant. */
export default function Agenda() {
  const state = useBooking()
  const now = useNow()
  const { date: today, min } = now
  const [date, setDate] = useState(() => dayInHash() ?? today)
  const [month, setMonth] = useState(() => toDate(date))
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [q, setQ] = useState('')
  const [opened, setOpened] = useState<string | null>(null)
  const [dialog, setDialog] = useState<{ reservation?: Reservation } | null>(null)

  const goTo = (d: string) => {
    setDate(d)
    setMonth(toDate(d))
    setCalendarOpen(false)
    setQ('')
    window.history.replaceState(null, '', '#reservations') // le jour affiché n'est plus celui de l'adresse
  }

  const dayList = state.reservations.filter((r) => r.date === date).sort((a, b) => a.time - b.time)
  const all = servicesOn(invitation.hours, date)
  const services = [false, true].flatMap((over) => all.filter((s) => isOver(invitation.hours, date, s.id, now) === over))
  const isClosed = (id: ServiceId) => state.closures.includes(closureKey(date, id))
  // ce qu'on peut encore fermer : les services pas finis
  const ahead = date < today ? [] : all.filter((s) => date > today || s.end > min)
  const dayClosed = ahead.length > 0 && ahead.every((s) => isClosed(s.id))
  const close = (ids: ServiceId[], closed: boolean) => {
    const set = (to: boolean) => async () => void (await Promise.all(ids.map((id) => setClosed(date, id, to))))
    const what = `${longDate(date)}${ids.length < all.length ? `, ${ids.map((id) => booking.services[id].toLowerCase()).join(', ')}` : ''}`
    void act(set(closed), closed ? staff.closedDone(what) : staff.reopenedDone(what), set(!closed))
  }
  const card = state.reservations.find((r) => r.id === opened)
  const calendar = (
    <Calendar
      mode="single"
      required
      selected={toDate(date)}
      today={toDate(today)}
      onSelect={(d: Date) => goTo(fromDate(d))}
      month={month}
      onMonthChange={setMonth}
      count={(d) => sum(state.reservations.filter((r) => r.date === fromDate(d) && isActive(r)))}
    />
  )

  return (
    <>
      <PageHeader title={staff.title}>
        <SearchField value={q} onChange={setQ} className="w-56 max-sm:hidden" />
        <SettingsDialog />
        <Button onClick={() => setDialog({})}><PlusIcon />{staff.add}</Button>
      </PageHeader>
      <SearchField value={q} onChange={setQ} className="mb-6 sm:hidden" />

      <div className="grid items-start gap-6 min-[90rem]:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
          {q.trim() ? <Upcoming q={q} today={today} reservations={state.reservations} onPick={(r) => { goTo(r.date); setOpened(r.id) }} /> : <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-2xl font-semibold tracking-tight first-letter:uppercase">{longDate(date)}</p>
            <div className="flex flex-wrap items-center gap-2">
              {ahead.length > 0 && (
                <Button variant="outline" className="max-sm:w-full" onClick={() => close(ahead.filter((s) => isClosed(s.id) === dayClosed).map((s) => s.id), !dayClosed)}>
                  {dayClosed ? <DoorOpenIcon /> : <DoorClosedIcon />}{dayClosed ? staff.reopenDay : staff.closeDay}
                </Button>
              )}
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="icon" aria-label={staff.pickDay} className="min-[90rem]:hidden"><CalendarIcon /></Button>
                </PopoverTrigger>
                <PopoverContent>{calendar}</PopoverContent>
              </Popover>
              <Button variant="outline" size="icon" aria-label={staff.prevDay} onClick={() => goTo(addDays(date, -1))}><ChevronLeftIcon /></Button>
              <Button variant="outline" disabled={date === today} onClick={() => goTo(today)}>{staff.today}</Button>
              <Button variant="outline" size="icon" aria-label={staff.nextDay} onClick={() => goTo(addDays(date, 1))}><ChevronRightIcon /></Button>
            </div>
          </div>

          {services.length === 0 && <Card><CardContent className="py-8 text-center text-muted-foreground">{staff.dayOff}</CardContent></Card>}

          <ClosedNotice date={date} closed={ahead.filter((s) => isClosed(s.id)).map((s) => s.id)} whole={all.every((s) => isClosed(s.id))} />

          {services.map((s) => {
            const list = dayList.filter((r) => serviceOf(r.time) === s.id)
            const active = list.filter(isActive)
            const top = peak(state, date, s.start, s.end)
            const closed = isClosed(s.id)
            const ServiceIcon = SERVICE_ICON[s.id]
            const over = isOver(invitation.hours, date, s.id, now)
            const title = <><ServiceIcon className="size-5 text-muted-foreground" />{booking.services[s.id]}</>
            const content = list.length === 0
              ? <p className="px-2 pb-2 text-muted-foreground">{staff.empty}</p>
              : <ServiceList list={list} now={date === today ? min : null} future={date > today} over={over} onOpen={(r) => setOpened(r.id)} />
            if (over) {
              const unanswered = list.filter((r) => r.status === 'confirmed').length
              const summary = [active.length ? `${covers(sum(active))}, ${tables(active.length)}` : staff.empty, ...(unanswered ? [`${unanswered} ${staff.groups.unanswered.toLowerCase()}`] : [])].join(', ')
              return <PastService key={s.id} id={s.id} title={title} summary={summary}>{content}</PastService>
            }
            return (
              <Card key={s.id} aria-labelledby={`service-${s.id}`}>
                <CardHeader className="grid gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                    <CardTitle id={`service-${s.id}`} className="flex items-center gap-2">
                      {title} <span className="ml-1 text-sm font-normal text-muted-foreground tabular-nums">{fmt(s.start)} – {fmt(s.end)}</span>
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      {!closed && date === today && s.start <= min && min < s.end && <WalkIn date={date} now={min} />}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`open-${s.id}`} className={closed ? 'text-destructive' : 'font-normal'}>{closed ? staff.closed : staff.open}</Label>
                        <Switch id={`open-${s.id}`} checked={!closed} disabled={date < today} onCheckedChange={(open) => close([s.id], !open)} />
                      </div>
                    </div>
                  </div>
                  {active.length > 0 && (
                    <div className="grid gap-2">
                      <div className="flex flex-wrap justify-between gap-x-4 text-sm tabular-nums">
                        <span className="inline-flex items-center gap-1.5 font-medium"><UsersIcon className="size-4 text-muted-foreground" />{covers(sum(active))}, {tables(active.length)}</span>
                        <span className="text-muted-foreground">{staff.peak(top.covers, state.settings.seats, fmt(top.time))}</span>
                      </div>
                      <Progress aria-label={staff.peak(top.covers, state.settings.seats, fmt(top.time))} value={Math.min(100, (top.covers / state.settings.seats) * 100)} />
                    </div>
                  )}
                </CardHeader>
                <CardContent className="md:px-4">
                  {content}
                </CardContent>
              </Card>
            )
          })}
          </>}
        </div>

        <aside className="max-[90rem]:hidden">
          <Card className="sticky top-6 items-center px-3 py-4">
            {calendar}
            <p className="text-xs text-muted-foreground">{staff.calendarHint}</p>
          </Card>
        </aside>
      </div>

      {card && <ReservationCard r={card} onClose={() => setOpened(null)} onEdit={() => { setOpened(null); setDialog({ reservation: card }) }} />}
      {dialog && (
        <ReservationDialog
          date={date}
          reservation={dialog.reservation}
          onClose={(saved) => {
            setDialog(null)
            if (saved) goTo(saved)
          }}
        />
      )}
    </>
  )
}
