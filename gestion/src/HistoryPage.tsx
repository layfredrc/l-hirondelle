import { Fragment, type ReactNode, useDeferredValue, useEffect, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon, UsersIcon } from 'lucide-react'
import { booking, staff, staffHistory, staffOrders } from '../../src/data/content'
import { formatDate, parisNow } from '../../src/lib/booking'
import { type HistoryPage as Page, type HistoryQuery, ORDER_STATUSES, PAGE, STATUSES } from '../../src/lib/history'
import { loadOrders, loadReservations } from '../../src/lib/historyStore'
import { fmt } from '../../src/lib/openStatus'
import { euros } from '../../src/lib/order'
import { queries } from './attempt'
import { PageHeader } from './PageHeader'
import { Phone } from './Phone'
import { BookingStatus, OrderStatusBadge } from './Status'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Input } from './ui/input'
import { Segmented } from './ui/segmented'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

type Kind = 'orders' | 'reservations'
const ALL = 'all'
/** L'année seulement quand ce n'est pas la nôtre. */
const shortDate = (date: string) => formatDate(date, { weekday: 'short', day: 'numeric', month: 'short', ...(date.slice(0, 4) === parisNow().date.slice(0, 4) ? {} : { year: 'numeric' }) })

/** La frappe attend une courte pause avant d'interroger le serveur. */
function useSettled(value: string) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setSettled(value), 250)
    return () => clearTimeout(id)
  }, [value])
  return settled
}

/** Page affichée ; la suivante est déjà demandée, et l'ancienne reste visible en attendant. */
function usePage<T>(kind: Kind, load: (query: HistoryQuery) => Promise<Page<T>>, query: HistoryQuery) {
  const options = (page: number) => ({ queryKey: ['historique', kind, query.q, query.status, page], queryFn: () => load({ ...query, page }) })
  const result = useQuery({ ...options(query.page), placeholderData: keepPreviousData })
  const more = !!result.data && (query.page + 1) * PAGE < result.data.total
  const { q, status, page } = query
  useEffect(() => {
    if (more) void queries.prefetchQuery({ queryKey: ['historique', kind, q, status, page + 1], queryFn: () => load({ q, status, page: page + 1 }) })
  }, [more, kind, load, q, status, page])
  return result
}

/** Tout ce qui est passé, commandes ou réservations, du plus récent au plus ancien. */
export default function HistoryPage() {
  const [kind, setKind] = useState<Kind>('orders')
  const [status, setStatus] = useState(ALL)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const query: HistoryQuery = { page, q: useSettled(q).trim(), status: status === ALL ? '' : status }
  const statuses = kind === 'orders' ? ORDER_STATUSES.map((s) => ({ s, text: staffOrders.status[s] })) : STATUSES.map((s) => ({ s, text: staff.status[s] }))
  const from0 = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(0)
  }
  const list = { query, onPage: setPage, onClear: q || status !== ALL ? () => { setQ(''); setStatus(ALL); setPage(0) } : null }
  return (
    <>
      <PageHeader title={staffHistory.title}>
        <Segmented label={staffHistory.title} value={kind} onChange={(k) => { setKind(k); setStatus(ALL); setPage(0) }} options={(['orders', 'reservations'] as const).map((value) => ({ value, text: staffHistory.kinds[value] }))} />
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-60 grow sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
          <Input type="search" autoComplete="off" maxLength={80} aria-label={staffHistory.search[kind]} placeholder={staffHistory.search[kind]} value={q} onChange={(e) => from0(setQ)(e.target.value)} className="pl-9" />
        </div>
        <Select value={status} onValueChange={from0(setStatus)}>
          <SelectTrigger aria-label={staff.statusLabel} className="w-auto min-w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{staffHistory.allStatuses}</SelectItem>
            {statuses.map(({ s, text }) => <SelectItem key={s} value={s}>{text}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {kind === 'orders' ? <PastOrders key="orders" {...list} /> : <PastReservations key="reservations" {...list} />}
    </>
  )
}

type ListProps = { query: HistoryQuery; onPage: (page: number) => void; onClear: (() => void) | null }

/** Tableau, états vides et pagination, communs aux deux historiques. */
function Paged({ result, query, onPage, onClear, children }: ListProps & { result: { data?: { total: number }; isError: boolean; isPlaceholderData: boolean; refetch: () => unknown }; children: ReactNode }) {
  const total = result.data?.total
  const waiting = useDeferredValue(result.isPlaceholderData)
  if (total === undefined)
    return result.isError ? (
      <Card role="alert" className="items-start gap-3 px-6"><p>{staff.offline}</p><Button variant="outline" onClick={() => void result.refetch()}>{staff.retry}</Button></Card>
    ) : (
      <div role="status" className="h-96 rounded-xl bg-muted motion-safe:animate-pulse"><span className="sr-only">{staff.loading}</span></div>
    )
  if (total === 0) return <Card className="items-center gap-3 px-6 py-12 text-muted-foreground"><p role="status">{staffHistory.none}</p>{onClear && <Button variant="outline" onClick={onClear}>{staffHistory.clear}</Button>}</Card>
  const last = Math.ceil(total / PAGE) - 1
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div aria-busy={waiting} className={`px-2 transition-opacity ${waiting ? 'opacity-60' : ''}`}>{children}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
        <p role="status" className="text-sm text-muted-foreground tabular-nums">{staffHistory.range(query.page * PAGE + 1, Math.min(total, (query.page + 1) * PAGE), total)}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={query.page === 0} onClick={() => onPage(query.page - 1)}><ChevronLeftIcon />{staffHistory.prev}</Button>
          <Button variant="outline" size="sm" disabled={query.page >= last} onClick={() => onPage(query.page + 1)}>{staffHistory.next}<ChevronRightIcon /></Button>
        </div>
      </div>
    </Card>
  )
}

function PastOrders(props: ListProps) {
  const result = usePage('orders', loadOrders, props.query)
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Paged {...props} result={result}>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>{staffHistory.date}</TableHead>
            <TableHead className="max-sm:hidden">{staffHistory.number}</TableHead>
            <TableHead>{booking.name}</TableHead>
            <TableHead className="max-lg:hidden">{staffHistory.dishes}</TableHead>
            <TableHead className="max-sm:hidden">{staff.statusLabel}</TableHead>
            <TableHead className="text-right">{staffHistory.total}</TableHead>
            <TableHead><span className="sr-only">{staffHistory.details}</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {result.data?.rows.map((o) => (
            <Fragment key={o.id}>
              <TableRow>
                <TableCell className="whitespace-nowrap"><span className="font-medium">{shortDate(o.date)}</span> <span className="text-muted-foreground tabular-nums max-sm:block">{fmt(o.time)}</span></TableCell>
                <TableCell className="tabular-nums max-sm:hidden">{o.number || '–'}</TableCell>
                <TableCell>
                  <p className="font-medium break-words">{o.name}</p>
                  <Phone phone={o.phone} className="text-muted-foreground" />
                  <div className="mt-1 sm:hidden"><OrderStatusBadge status={o.status} /></div>
                </TableCell>
                <TableCell className="max-w-64 truncate text-muted-foreground max-lg:hidden">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')}</TableCell>
                <TableCell className="max-sm:hidden"><OrderStatusBadge status={o.status} /></TableCell>
                <TableCell className={`text-right font-medium tabular-nums ${o.status === 'cancelled' ? 'text-muted-foreground line-through' : ''}`}>{euros(o.total)}</TableCell>
                <TableCell className="w-px">
                  <Button variant="ghost" size="icon-sm" aria-expanded={open === o.id} aria-label={`${staffHistory.details} : ${o.name}, ${shortDate(o.date)}`} onClick={() => setOpen(open === o.id ? null : o.id)}><ChevronDownIcon className={`transition-transform motion-reduce:transition-none ${open === o.id ? 'rotate-180' : ''}`} /></Button>
                </TableCell>
              </TableRow>
              {open === o.id && (
                <TableRow className="bg-muted/50">
                  <TableCell colSpan={7} className="px-4 py-3">
                    <ul className="grid max-w-xl gap-2">
                      {o.lines.map((l, i) => (
                        <li key={i} className="grid grid-cols-[2rem_1fr_auto] gap-2">
                          <span className="tabular-nums">{l.qty}×</span>
                          <span className="min-w-0 break-words">{l.cn && <span lang="zh-Hans">{l.cn} </span>}{l.name}{[...l.choices, ...(l.note ? [l.note] : [])].map((x) => <span key={x} className="block text-muted-foreground">{x}</span>)}</span>
                          <span className="tabular-nums">{euros(l.unit * l.qty)}</span>
                        </li>
                      ))}
                    </ul>
                  </TableCell>
                </TableRow>
              )}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </Paged>
  )
}

function PastReservations(props: ListProps) {
  const result = usePage('reservations', loadReservations, props.query)
  return (
    <Paged {...props} result={result}>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>{staffHistory.date}</TableHead>
            <TableHead>{booking.name}</TableHead>
            <TableHead>{booking.party}</TableHead>
            <TableHead className="max-md:hidden">{booking.phone}</TableHead>
            <TableHead className="max-lg:hidden">{staff.sourceLabel}</TableHead>
            <TableHead className="max-sm:hidden">{staff.statusLabel}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {result.data?.rows.map((r) => (
            <TableRow key={r.id} className="h-13">
              <TableCell className="whitespace-nowrap"><span className="font-medium">{shortDate(r.date)}</span> <span className="text-muted-foreground tabular-nums max-sm:block">{fmt(r.time)}</span></TableCell>
              <TableCell>
                <p className="font-medium break-words">{r.name}</p>
                {r.note && <p className="break-words text-muted-foreground">{r.note}</p>}
                {r.phone && <Phone phone={r.phone} className="text-muted-foreground md:hidden" />}
                <div className="mt-1 sm:hidden"><BookingStatus status={r.status} /></div>
              </TableCell>
              <TableCell><span className="inline-flex items-center gap-1.5 tabular-nums"><UsersIcon className="size-4 text-muted-foreground" />{r.party}</span></TableCell>
              <TableCell className="max-md:hidden">{r.phone && <Phone phone={r.phone} />}</TableCell>
              <TableCell className="text-muted-foreground max-lg:hidden">{staff.source[r.source]}</TableCell>
              <TableCell className="max-sm:hidden"><BookingStatus status={r.status} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paged>
  )
}
