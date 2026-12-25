import { useEffect, useState } from 'react'
import { CalendarIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, GlobeIcon, MoonIcon, MoreHorizontalIcon, PencilIcon, PhoneIcon, PlusIcon, StickyNoteIcon, SunIcon, UndoIcon, UsersIcon, UserXIcon, XIcon } from 'lucide-react'
import { booking, invitation, staff } from '../../src/data/content'
import { addDays, closureKey, isActive, longDate, parisNow, peak, type Reservation, serviceOf, servicesOn, type Status } from '../../src/lib/booking'
import { setClosed, setStatus, useBooking } from '../../src/lib/bookingStore'
import { fmt } from '../../src/lib/openStatus'
import { act, attempt } from './attempt'
import { fromDate, toDate } from './dates'
import { Phone } from './Phone'
import { PageHeader } from './PageHeader'
import { BookingStatus } from './Status'
import { ReservationDialog } from './ReservationDialog'
import { SettingsDialog } from './SettingsDialog'
import { Button } from './ui/button'
import { Calendar } from './ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Label } from './ui/input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Progress } from './ui/progress'
import { Switch } from './ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

const SERVICE_ICON = { midi: SunIcon, soir: MoonIcon }
const SOURCE_ICON = { site: GlobeIcon, telephone: PhoneIcon }
const covers = (list: Reservation[]) => list.reduce((n, r) => n + r.party, 0)
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`

/** Chaque changement se défait depuis le message : on clique vite pendant un service. */
const changeStatus = (r: Reservation, status: Status) =>
  void act(() => setStatus(r, status), status === 'confirmed' ? null : `${r.name} : ${staff.status[status].toLowerCase()}`, () => setStatus(r, r.status))

function Row({ r, onEdit }: { r: Reservation; onEdit: () => void }) {
  const off = isActive(r) ? '' : 'text-muted-foreground line-through'
  const waiting = r.status === 'confirmed'
  const Source = SOURCE_ICON[r.source]
  return (
    <TableRow>
      <TableCell className={`w-16 text-base font-semibold tabular-nums ${off}`}>{fmt(r.time)}</TableCell>
      <TableCell className="w-full min-w-0 whitespace-normal">
        <p className={`text-base font-medium break-words ${off}`}>{r.name}</p>
        {r.note && <p className="flex items-start gap-1.5 break-words text-muted-foreground"><StickyNoteIcon className="mt-0.5 size-3.5 shrink-0" />{r.note}</p>}
        {r.phone && <Phone phone={r.phone} className="inline-flex min-h-8 items-center text-muted-foreground md:hidden" />}
        {r.mailFailed && <p className="font-medium text-destructive">{staff.mailFailed}</p>}
        {!waiting && <BookingStatus status={r.status} className="mt-1 flex sm:hidden" />}
      </TableCell>
      <TableCell className={`text-right text-base tabular-nums ${off}`}>{r.party}</TableCell>
      <TableCell className="pl-6 max-md:hidden">{r.phone && <Phone phone={r.phone} />}</TableCell>
      <TableCell className="text-muted-foreground max-xl:hidden"><span title={staff.source[r.source]}><Source aria-hidden className="size-4" /><span className="sr-only">{staff.source[r.source]}</span></span></TableCell>
      <TableCell className="max-sm:hidden"><BookingStatus status={r.status} /></TableCell>
      <TableCell className="w-px">
        <div className="flex items-center justify-end gap-1">
          {waiting && (
            <Button variant="outline" size="sm" onClick={() => changeStatus(r, 'seated')} aria-label={`${staff.actions.seated} : ${r.name}, ${fmt(r.time)}`}>
              <CheckIcon />
              <span className="max-sm:hidden">{staff.actions.seated}</span>
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`${staff.more} : ${r.name}, ${fmt(r.time)}`}><MoreHorizontalIcon /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onEdit}><PencilIcon />{staff.edit}</DropdownMenuItem>
              <DropdownMenuSeparator />
              {waiting ? (
                <>
                  <DropdownMenuItem onSelect={() => changeStatus(r, 'noshow')}><UserXIcon />{staff.actions.noshow}</DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onSelect={() => changeStatus(r, 'cancelled')}><XIcon />{staff.actions.cancelled}</DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onSelect={() => changeStatus(r, 'confirmed')}><UndoIcon />{staff.actions.confirmed}</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  )
}

/** Les réservations, la journée service par service. */
export default function Agenda() {
  const state = useBooking()
  const [today, setToday] = useState(() => parisNow().date)
  const [date, setDate] = useState(today)
  const [month, setMonth] = useState(() => toDate(today))
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [dialog, setDialog] = useState<{ reservation?: Reservation } | null>(null)

  // l'écran reste allumé derrière le comptoir : « aujourd'hui » change à minuit
  useEffect(() => {
    const id = setInterval(() => setToday(parisNow().date), 60_000)
    return () => clearInterval(id)
  }, [])

  const goTo = (d: string) => {
    setDate(d)
    setMonth(toDate(d))
    setCalendarOpen(false)
  }

  const dayList = state.reservations.filter((r) => r.date === date).sort((a, b) => a.time - b.time)
  const services = servicesOn(invitation.hours, date)
  const calendar = (
    <Calendar
      mode="single"
      required
      selected={toDate(date)}
      today={toDate(today)}
      onSelect={(d: Date) => goTo(fromDate(d))}
      month={month}
      onMonthChange={setMonth}
      count={(d) => covers(state.reservations.filter((r) => r.date === fromDate(d) && isActive(r)))}
    />
  )

  return (
    <>
      <PageHeader title={staff.title}>
        <SettingsDialog />
        <Button onClick={() => setDialog({})}><PlusIcon />{staff.add}</Button>
      </PageHeader>

      <div className="grid items-start gap-6 min-[90rem]:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-2xl font-semibold tracking-tight first-letter:uppercase">{longDate(date)}</p>
            <div className="flex items-center gap-2">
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

          {services.map((s) => {
            const list = dayList.filter((r) => serviceOf(r.time) === s.id)
            const active = list.filter(isActive)
            const top = peak(state, date, s.start, s.end)
            const closed = state.closures.includes(closureKey(date, s.id))
            const ServiceIcon = SERVICE_ICON[s.id]
            return (
              <Card key={s.id} aria-labelledby={`service-${s.id}`}>
                <CardHeader className="grid gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                    <CardTitle id={`service-${s.id}`} className="flex items-center gap-2">
                      <ServiceIcon className="size-5 text-muted-foreground" />
                      {booking.services[s.id]} <span className="ml-1 text-sm font-normal text-muted-foreground tabular-nums">{fmt(s.start)} – {fmt(s.end)}</span>
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`open-${s.id}`} className="font-normal">{closed ? staff.closed : staff.open}</Label>
                      <Switch id={`open-${s.id}`} checked={!closed} onCheckedChange={(open) => attempt(() => setClosed(date, s.id, !open))} />
                    </div>
                  </div>
                  {active.length > 0 && (
                    <div className="grid gap-2">
                      <div className="flex flex-wrap justify-between gap-x-4 text-sm tabular-nums">
                        <span className="inline-flex items-center gap-1.5 font-medium"><UsersIcon className="size-4 text-muted-foreground" />{plural(covers(active), 'couvert')}, {plural(active.length, 'table')}</span>
                        <span className="text-muted-foreground">{staff.peak(top.covers, state.settings.seats, fmt(top.time))}</span>
                      </div>
                      <Progress aria-label={staff.peak(top.covers, state.settings.seats, fmt(top.time))} value={Math.min(100, (top.covers / state.settings.seats) * 100)} />
                    </div>
                  )}
                </CardHeader>
                <CardContent className="md:px-4">
                  {list.length === 0 ? (
                    <p className="px-2 pb-2 text-muted-foreground">{staff.empty}</p>
                  ) : (
                    <Table>
                      <TableHeader className="max-sm:sr-only">
                        <TableRow className="hover:bg-transparent">
                          <TableHead>{booking.time}</TableHead>
                          <TableHead>{booking.name}</TableHead>
                          <TableHead className="text-right">{booking.party}</TableHead>
                          <TableHead className="pl-6 max-md:hidden">{booking.phone}</TableHead>
                          <TableHead className="max-xl:hidden"><span className="sr-only">{staff.sourceLabel}</span></TableHead>
                          <TableHead className="max-sm:hidden">{staff.statusLabel}</TableHead>
                          <TableHead><span className="sr-only">{staff.more}</span></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {list.map((r) => <Row key={r.id} r={r} onEdit={() => setDialog({ reservation: r })} />)}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        <aside className="max-[90rem]:hidden">
          <Card className="sticky top-6 items-center px-3 py-4">
            {calendar}
            <p className="text-xs text-muted-foreground">{staff.calendarHint}</p>
          </Card>
        </aside>
      </div>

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
