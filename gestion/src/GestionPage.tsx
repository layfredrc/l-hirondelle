import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { CalendarIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, ExternalLinkIcon, MoreHorizontalIcon, PencilIcon, PlusIcon, UndoIcon, UserXIcon, XIcon } from 'lucide-react'
import { toast, Toaster } from 'sonner'
import { booking, bookingHref, hero, invitation, staff, staffOrders } from '../../src/data/content'
import { addDays, closureKey, isActive, longDate, parisNow, peak, type Reservation, serviceOf, servicesOn, type Status } from '../../src/lib/booking'
import { logout, resetDemo, setClosed, setStatus, useBooking, useConnection } from '../../src/lib/bookingStore'
import { fmt } from '../../src/lib/openStatus'
import { attempt } from './attempt'
import { fromDate, toDate } from './dates'
import { StaffGate } from './StaffGate'
import { ReservationDialog } from './ReservationDialog'
import { SettingsDialog } from './SettingsDialog'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Calendar } from './ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Label } from './ui/input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Progress } from './ui/progress'
import { Switch } from './ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

const BADGE = { confirmed: 'outline', seated: 'success', noshow: 'warning', cancelled: 'muted' } as const
const covers = (list: Reservation[]) => list.reduce((n, r) => n + r.party, 0)
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`

/** Chaque changement se défait depuis le message : on clique vite pendant un service. */
async function changeStatus(r: Reservation, status: Status) {
  if (!(await attempt(() => setStatus(r, status)))) return
  if (status !== 'confirmed') toast(`${r.name} : ${staff.status[status].toLowerCase()}`, { action: { label: staff.undo, onClick: () => attempt(() => setStatus(r, r.status)) } })
}

/** « 0612345678 » se lit « 06 12 34 56 78 » ; les autres formats restent tels que saisis. */
const readable = (phone: string) => (/^0\d{9}$/.test(phone.replace(/[\s.-]/g, '')) ? phone.replace(/\D/g, '').replace(/(\d\d)(?=\d)/g, '$1 ') : phone)

function Phone({ phone, className = '' }: { phone: string; className?: string }) {
  return <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className={`whitespace-nowrap tabular-nums underline-offset-4 hover:underline ${className}`}>{readable(phone)}</a>
}

function Row({ r, onEdit }: { r: Reservation; onEdit: () => void }) {
  const off = isActive(r) ? '' : 'text-muted-foreground line-through'
  const waiting = r.status === 'confirmed'
  return (
    <TableRow>
      <TableCell className={`w-16 text-base font-semibold tabular-nums ${off}`}>{fmt(r.time)}</TableCell>
      <TableCell className="min-w-0 whitespace-normal">
        <p className={`text-base font-medium break-words ${off}`}>{r.name}</p>
        {r.note && <p className="break-words text-muted-foreground">{r.note}</p>}
        {r.phone && <Phone phone={r.phone} className="inline-flex min-h-8 items-center text-muted-foreground md:hidden" />}
        {!waiting && <Badge variant={BADGE[r.status]} className="mt-1 flex sm:hidden">{staff.status[r.status]}</Badge>}
      </TableCell>
      <TableCell className={`text-right text-base tabular-nums ${off}`}>{r.party}</TableCell>
      <TableCell className="pl-6 max-md:hidden">{r.phone && <Phone phone={r.phone} />}</TableCell>
      <TableCell className="text-muted-foreground max-xl:hidden">{staff.source[r.source]}</TableCell>
      <TableCell className="max-sm:hidden"><Badge variant={BADGE[r.status]}>{staff.status[r.status]}</Badge></TableCell>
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

// commandes à emporter : démo seulement ; ailleurs, l'écran n'est même pas embarqué
const Orders = import.meta.env.VITE_BOOKING === 'demo' ? lazy(() => import('./Orders')) : null
const ORDERS_HASH = '#commandes'

/** Côté restaurant (/gestion/, démo), en shadcn/ui : la journée service par service, l'ajout des appels, la fermeture d'un service, les réglages. */
export function GestionPage() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const read = () => setHash(window.location.hash)
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  const onOrders = Orders !== null && hash === ORDERS_HASH
  const views = Orders && (
    <nav aria-label={staffOrders.views} className="flex rounded-lg bg-muted p-1 text-sm font-medium">
      {[{ href: '#reservations', label: staff.title, on: !onOrders }, { href: ORDERS_HASH, label: staffOrders.title, on: onOrders }].map((v) => (
        <a key={v.href} href={v.href} aria-current={v.on ? 'page' : undefined} className="inline-flex h-9 items-center rounded-md px-3 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs">
          {v.label}
        </a>
      ))}
    </nav>
  )
  return (
    <>
      <StaffGate>{onOrders && Orders ? <Suspense><Orders views={views} /></Suspense> : <Agenda views={views} />}</StaffGate>
      <Toaster position="bottom-center" theme="light" />
    </>
  )
}

function Agenda({ views }: { views: ReactNode }) {
  const connection = useConnection()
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
    <div className="min-h-svh">
      <div className="flex flex-wrap items-center justify-center gap-x-2 border-b border-amber-200 bg-amber-50 px-4 py-1 text-center text-sm text-amber-950">
        <span>{staff.demo}</span>
        <span>
          {resetDemo && <Button variant="link" size="sm" onClick={() => resetDemo?.()}>{staff.reset}</Button>}
          {logout && <Button variant="link" size="sm" onClick={() => attempt(async () => logout?.())}>{staff.logout}</Button>}
          {resetDemo && (
            <Button variant="link" size="sm" asChild>
              <a href={bookingHref} target="_blank">{staff.toSite}<ExternalLinkIcon /><span className="sr-only"> (nouvel onglet)</span></a>
            </Button>
          )}
        </span>
      </div>

      {connection === 'stale' && <p role="alert" className="bg-destructive px-4 py-2 text-center text-sm font-medium text-white">{staff.stale}</p>}

      <header className="sticky top-0 z-20 border-b bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          {views}
          <div className={views ? 'sr-only' : ''}>
            <h1 className="text-lg leading-tight font-semibold">{staff.title}</h1>
            <p className="text-sm text-muted-foreground">{hero.title}</p>
          </div>
          <div className="flex gap-2">
            <SettingsDialog />
            <Button onClick={() => setDialog({})}><PlusIcon />{staff.add}</Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-6 md:px-6 lg:grid-cols-[1fr_21rem]">
        <main className="grid min-w-0 gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-2xl font-semibold tracking-tight first-letter:uppercase">{longDate(date)}</p>
            <div className="flex items-center gap-2">
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="icon" aria-label={staff.pickDay} className="lg:hidden"><CalendarIcon /></Button>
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
            return (
              <Card key={s.id} aria-labelledby={`service-${s.id}`}>
                <CardHeader className="grid gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                    <CardTitle id={`service-${s.id}`}>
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
                        <span className="font-medium">{plural(covers(active), 'couvert')}, {plural(active.length, 'table')}</span>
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
                          <TableHead className="max-xl:hidden">{staff.sourceLabel}</TableHead>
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
        </main>

        <aside className="max-lg:hidden">
          <Card className="sticky top-24 items-center px-3 py-4">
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
    </div>
  )
}
