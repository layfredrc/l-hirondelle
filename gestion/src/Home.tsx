import { type ReactNode, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ArrowRightIcon, BellRingIcon, CalendarDaysIcon, CircleCheckIcon, EuroIcon, type LucideIcon, ShoppingBagIcon, TrendingDownIcon, TrendingUpIcon, UsersIcon } from 'lucide-react'
import { invitation, staff, staffHome } from '../../src/data/content'
import { addDays, formatDate, isActive, isOver, longDate, serviceOf } from '../../src/lib/booking'
import { useBooking } from '../../src/lib/bookingStore'
import { add, buckets, NONE, type Totals } from '../../src/lib/history'
import { loadDays } from '../../src/lib/historyStore'
import { fmt } from '../../src/lib/openStatus'
import { euros } from '../../src/lib/order'
import { useBoard } from '../../src/lib/orderStore'
import { Chart } from './Chart'
import { Due } from './Due'
import { useNow } from './now'
import { PageHeader } from './PageHeader'
import { OrderStatusBadge } from './Status'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Segmented } from './ui/segmented'
import { plural } from './words'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'


function Panel({ title, href, empty, children }: { title: string; href: string; empty: string | null; children: ReactNode }) {
  return (
    <Card className="gap-2">
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle>{title}</CardTitle>
        <Button variant="ghost" size="sm" asChild><a href={href}>{staffHome.seeAll}<span className="sr-only"> : {title}</span><ArrowRightIcon /></a></Button>
      </CardHeader>
      <CardContent>{empty ? <p className="py-3 text-muted-foreground">{empty}</p> : <ul className="divide-y">{children}</ul>}</CardContent>
    </Card>
  )
}

/** Ce qu'il faut savoir maintenant, puis les chiffres. */
export default function Home() {
  const now = useNow()
  const { date: today, min } = now
  const { orders } = useBoard()
  const { reservations } = useBooking()

  const waiting = orders.filter((o) => o.status === 'new').length
  const open = orders.filter((o) => o.status !== 'collected' && o.status !== 'cancelled').sort((a, b) => a.date.localeCompare(b.date) || a.time - b.time)
  const sold = orders.filter((o) => o.date === today && o.status !== 'cancelled')
  const tables = reservations.filter((r) => r.date === today && isActive(r))
  const next = tables.filter((r) => r.status === 'confirmed' && !isOver(invitation.hours, r.date, serviceOf(r.time), now)).sort((a, b) => a.time - b.time)

  return (
    <>
      <PageHeader title={staffHome.title}><p className="text-muted-foreground first-letter:uppercase">{longDate(today)}</p></PageHeader>
      <div className="grid gap-6">
        <section aria-label={staff.today} className="grid divide-y rounded-xl border bg-card shadow-sm md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className={`flex items-center gap-4 p-5 max-md:rounded-t-xl md:rounded-l-xl ${waiting > 0 ? 'bg-amber-50' : ''}`}>
            {waiting > 0 ? <BellRingIcon className="size-6 shrink-0 text-amber-700" /> : <CircleCheckIcon className="size-6 shrink-0 text-green-700" />}
            <div className="grid gap-0.5">
              <p className="text-lg font-semibold">{waiting > 0 ? `${plural(waiting, 'commande')} à accepter` : staffHome.allAccepted}</p>
              <a href="#commandes" className="text-sm font-medium text-primary underline-offset-4 hover:underline">{staffHome.acceptNow}</a>
            </div>
          </div>
          <div className="flex items-center gap-4 p-5">
            <ShoppingBagIcon className="size-6 shrink-0 text-muted-foreground" />
            <div className="grid gap-0.5">
              <p className="text-lg font-semibold tabular-nums">{plural(sold.length, 'commande')}, {euros(sold.reduce((sum, o) => sum + o.total, 0))}</p>
              <p className="text-sm text-muted-foreground">{staffHome.ordersToday}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-5">
            <CalendarDaysIcon className="size-6 shrink-0 text-muted-foreground" />
            <div className="grid gap-0.5">
              <p className="text-lg font-semibold tabular-nums">{plural(tables.length, 'table')}, {plural(tables.reduce((n, r) => n + r.party, 0), 'couvert')}</p>
              <p className="text-sm text-muted-foreground">{staffHome.bookingsToday}</p>
            </div>
          </div>
        </section>

        <div className="grid items-start gap-6 xl:grid-cols-2">
          <Panel title={staffHome.current} href="#commandes" empty={open.length === 0 ? staffHome.noCurrent : null}>
            {open.slice(0, 5).map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                <span className="w-14 text-base font-semibold tabular-nums">{fmt(o.time)}</span>
                <span className="min-w-0 grow break-words">N° {o.number}, {o.name}{o.date !== today && <span className="block text-sm text-muted-foreground">{longDate(o.date)}</span>}</span>
                {o.date === today && o.status !== 'ready' && <Due time={o.time} now={min} />}
                <OrderStatusBadge status={o.status} />
              </li>
            ))}
          </Panel>
          <Panel title={staffHome.next} href="#reservations" empty={next.length === 0 ? staffHome.noNext : null}>
            {next.slice(0, 5).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                <span className="w-14 text-base font-semibold tabular-nums">{fmt(r.time)}</span>
                <span className="min-w-0 grow break-words">{r.name}{r.note && <span className="block text-sm text-muted-foreground">{r.note}</span>}</span>
                <Due time={r.time} now={min} />
                <Badge variant="secondary"><UsersIcon />{r.party}<span className="sr-only"> couverts</span></Badge>
              </li>
            ))}
          </Panel>
        </div>

        <Activity today={today} />
      </div>
    </>
  )
}

type Metric = keyof typeof staffHome.metrics
const METRICS: { id: Metric; Icon: LucideIcon }[] = [
  { id: 'revenue', Icon: EuroIcon },
  { id: 'orders', Icon: ShoppingBagIcon },
  { id: 'reservations', Icon: CalendarDaysIcon },
  { id: 'covers', Icon: UsersIcon },
]
const PERIODS = { 7: { step: 1, every: 1 }, 30: { step: 1, every: 7 }, 91: { step: 7, every: 3 } } as const
type Period = keyof typeof PERIODS
const whole = (cents: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(cents / 100)
const plain = (n: number) => n.toLocaleString('fr-FR')

function Change({ now, before }: { now: number; before: number }) {
  if (before === 0) return <span className="text-xs text-muted-foreground">{staffHome.noBefore}</span>
  const percent = Math.round(((now - before) / before) * 100)
  const Icon = percent < 0 ? TrendingDownIcon : TrendingUpIcon
  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
      {percent !== 0 && <Icon className={`size-3.5 ${percent < 0 ? 'text-red-700' : 'text-green-700'}`} />}
      {percent > 0 && '+'}{percent < 0 && '−'}{Math.abs(percent)} %
    </span>
  )
}

/** Totaux d'une période, comparés à la précédente ; toucher une mesure la montre en graphique. */
function Activity({ today }: { today: string }) {
  const [period, setPeriod] = useState<Period>(30)
  const [metric, setMetric] = useState<Metric>('revenue')
  // tout est lu d'un coup (la plus longue période et celle d'avant) : changer de période ne demande plus rien au serveur
  const { data, isError, refetch } = useQuery({ queryKey: ['jours', today], queryFn: () => loadDays(addDays(today, -181), today), refetchInterval: 60_000, placeholderData: keepPreviousData })

  const { step, every } = PERIODS[period]
  const sum = (list: { totals: Totals }[]) => list.reduce((total, b) => add(total, b.totals), NONE)
  const list = buckets(data ?? [], today, period, step)
  const total = sum(list)
  const before = sum(buckets(data ?? [], addDays(today, -period), period, step))
  const format = (n: number, m: Metric = metric) => (m === 'revenue' ? euros(n) : plain(n))
  const name = (b: { from: string }) => (step === 1 ? longDate(b.from) : `${staffHome.week} ${formatDate(b.from, { day: 'numeric', month: 'long' })}`)

  return (
    <Card aria-labelledby="activity">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-2">
          <CardTitle id="activity">{staffHome.activity}</CardTitle>
          <p className="text-sm text-muted-foreground">{staffHome.compared[period]}</p>
        </div>
        <Segmented label={staffHome.period} value={String(period)} onChange={(p) => setPeriod(Number(p) as Period)} options={Object.entries(staffHome.periods).map(([value, text]) => ({ value, text }))} />
      </CardHeader>
      <CardContent className="grid gap-6">
        {isError && !data ? (
          <div role="alert" className="grid justify-items-start gap-3 py-6"><p>{staff.offline}</p><Button variant="outline" onClick={() => void refetch()}>{staff.retry}</Button></div>
        ) : !data ? (
          <div role="status" className="h-80 rounded-lg bg-muted motion-safe:animate-pulse"><span className="sr-only">{staff.loading}</span></div>
        ) : (
          <>
            <div role="group" aria-label={staffHome.activity} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {METRICS.map(({ id, Icon }) => (
                <button key={id} type="button" aria-pressed={metric === id} onClick={() => setMetric(id)} className="grid cursor-pointer gap-1 rounded-lg border border-transparent p-3 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-primary/30 aria-pressed:bg-primary/5">
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Icon className="size-4 shrink-0" />{staffHome.metrics[id]}</span>
                  <span className="text-2xl font-semibold tracking-tight">{id === 'revenue' ? whole(total[id]) : plain(total[id])}</span>
                  <Change now={total[id]} before={before[id]} />
                </button>
              ))}
            </div>
            {total[metric] === 0 ? (
              <p className="grid h-40 place-items-center text-muted-foreground">{staffHome.noData}</p>
            ) : (
              <Chart
                every={every}
                format={(n) => (metric === 'revenue' ? whole(n * 100) : plain(n))}
                bars={list.map((b) => ({ key: b.from, value: metric === 'revenue' ? b.totals.revenue / 100 : b.totals[metric], label: name(b), short: formatDate(b.from, period === 7 ? { weekday: 'short', day: 'numeric' } : { day: 'numeric', month: 'short' }) }))}
              />
            )}
            <dl className="flex flex-wrap gap-x-8 gap-y-2 border-t pt-4 text-sm">
              {[
                { label: staffHome.basket, value: total.orders ? euros(Math.round(total.revenue / total.orders)) : '–' },
                { label: staffHome.noshow, value: plain(total.noshow) },
                { label: staffHome.cancelled, value: plain(total.cancelled) },
              ].map((x) => <div key={x.label} className="flex gap-2"><dt className="text-muted-foreground">{x.label}</dt><dd className="font-medium tabular-nums">{x.value}</dd></div>)}
            </dl>
            <p className="text-sm text-muted-foreground">{staffHome.revenueNote}</p>
            <details>
              <summary className="w-fit cursor-pointer text-sm font-medium text-primary underline-offset-4 hover:underline">{staffHome.table}</summary>
              <Table className="mt-3">
                <TableHeader><TableRow><TableHead>{step === 1 ? staffHome.day : staffHome.week}</TableHead>{METRICS.map(({ id }) => <TableHead key={id} className="text-right">{staffHome.metrics[id]}</TableHead>)}</TableRow></TableHeader>
                <TableBody>
                  {[...list].reverse().map((b) => (
                    <TableRow key={b.from}><TableCell className="whitespace-nowrap">{formatDate(b.from, { weekday: 'short', day: 'numeric', month: 'short' })}</TableCell>{METRICS.map(({ id }) => <TableCell key={id} className="text-right tabular-nums">{format(b.totals[id], id)}</TableCell>)}</TableRow>
                  ))}
                </TableBody>
              </Table>
            </details>
          </>
        )}
      </CardContent>
    </Card>
  )
}
