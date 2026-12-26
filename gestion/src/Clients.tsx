import { type ReactNode, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronRightIcon, MailIcon, ReceiptTextIcon, SearchIcon, Trash2Icon } from 'lucide-react'
import { receipt, staff, staffClients } from '../../src/data/content'
import { parisNow } from '../../src/lib/booking'
import { type Customer, type CustomerQuery, type CustomerSort, readablePhone, SORTS, VISITS } from '../../src/lib/customers'
import type { PastOrder } from '../../src/lib/history'
import { importCustomers, loadCustomer, loadCustomers, removeCustomers } from '../../src/lib/historyStore'
import { fmt } from '../../src/lib/openStatus'
import { euros } from '../../src/lib/order'
import { act } from './attempt'
import { ExportMenu } from './ExportMenu'
import { ImportDialog } from './ImportDialog'
import { PageHeader } from './PageHeader'
import { Paged } from './Paged'
import { shortDate, usePage, useSettled } from './paging'
import { Phone } from './Phone'
import { type Guest, MealBuilder } from './MealBuilder'
import { ReceiptDialog } from './ReceiptDialog'
import { BookingStatus, OrderStatusBadge } from './Status'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog'
import { Input } from './ui/input'
import { Segmented } from './ui/segmented'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

/** Répertoire : une ligne par client, déduite de ses commandes et réservations ou importée d'un fichier (src/lib/customers.ts). */
export default function Clients() {
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<CustomerSort>('recent')
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState<Customer | null>(null)
  const [meal, setMeal] = useState<Guest | null>(null)
  const query: CustomerQuery = { page, q: useSettled(q).trim(), sort }
  const result = usePage('clients', loadCustomers, query)
  if (meal) return <MealBuilder guest={meal} onClose={() => setMeal(null)} />
  return (
    <>
      <PageHeader title={staffClients.title}>
        <ExportMenu />
        <ImportDialog />
        <Button onClick={() => setMeal({ name: '' })}><ReceiptTextIcon />{receipt.create}</Button>
      </PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 grow sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
          <Input type="search" autoComplete="off" maxLength={80} aria-label={staffClients.search} placeholder={staffClients.search} value={q} onChange={(e) => { setQ(e.target.value); setPage(0) }} className="pl-9" />
        </div>
        <Segmented label={staffClients.sort} value={sort} onChange={(s) => { setSort(s); setPage(0) }} options={SORTS.map((value) => ({ value, text: staffClients.sorts[value] }))} />
      </div>
      <Paged page={page} onPage={setPage} onClear={q ? () => { setQ(''); setPage(0) } : null} result={result}>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>{staffClients.name}</TableHead>
              <TableHead className="max-md:hidden">{staffClients.contact}</TableHead>
              <TableHead>{staffClients.last}</TableHead>
              <TableHead className="text-right max-sm:hidden">{staffClients.orders}</TableHead>
              <TableHead className="text-right max-sm:hidden">{staffClients.bookings}</TableHead>
              <TableHead className="text-right max-lg:hidden">{staffClients.spent}</TableHead>
              <TableHead><span className="sr-only">{staffClients.open}</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.data?.rows.map((c) => (
              // toute la ligne ouvre la fiche au doigt ; le bouton au bout sert au clavier
              <TableRow key={c.key} className="h-14 cursor-pointer" onClick={(e) => { if (!(e.target as Element).closest('a')) setOpen(c) }}>
                <TableCell>
                  <p className="font-medium break-words">{c.name || '–'}</p>
                  {c.phone ? <Phone phone={c.phone} className="text-muted-foreground md:hidden" /> : <span className="break-all text-muted-foreground md:hidden">{c.email}</span>}
                </TableCell>
                <TableCell className="max-md:hidden">{c.phone ? <Phone phone={c.phone} /> : <span className="break-all">{c.email}</span>}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {c.last ? shortDate(c.last) : '–'}
                  {c.next && <span className="block text-muted-foreground">{staffClients.next(shortDate(c.next))}</span>}
                </TableCell>
                <TableCell className="text-right tabular-nums max-sm:hidden">{c.orders}</TableCell>
                <TableCell className="text-right tabular-nums max-sm:hidden">{c.bookings}</TableCell>
                <TableCell className="text-right font-medium tabular-nums max-lg:hidden">{euros(c.spent)}</TableCell>
                <TableCell className="w-px"><Button variant="ghost" size="icon-sm" aria-label={`${staffClients.open} : ${c.name || c.key}`}><ChevronRightIcon /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paged>
      <p className="mt-3 text-sm text-muted-foreground">{staffClients.note}</p>
      {open && <Sheet c={open} onClose={() => setOpen(null)} onMeal={(guest) => { setOpen(null); setMeal(guest) }} />}
    </>
  )
}

type Visit = { id: string; date: string; time: number; title: string; text: string; amount: string | null; badge: ReactNode; ticket: (() => void) | null }

function Sheet({ c, onClose, onMeal }: { c: Customer; onClose: () => void; onMeal: (guest: Guest) => void }) {
  const { data, isError, refetch } = useQuery({ queryKey: ['historique', 'client', c.key], queryFn: () => loadCustomer(c.key) })
  const [order, setOrder] = useState<PastOrder | null>(null)
  const remove = () => {
    void act(() => removeCustomers([c.key]), staffClients.removed, () => importCustomers([{ name: c.name, phone: c.phone, email: c.email, note: c.note }]))
    onClose()
  }
  const today = parisNow().date
  const visits: Visit[] = [
    ...(data?.orders ?? []).map((o) => ({
      id: o.id, date: o.date, time: o.time, title: staffClients.order(o.number), text: o.lines.map((l) => `${l.qty}× ${l.name}`).join(', '), amount: euros(o.total),
      badge: <OrderStatusBadge status={o.status} />, ticket: o.status === 'cancelled' ? null : () => setOrder(o),
    })),
    ...(data?.reservations ?? []).map((r) => ({
      id: r.id, date: r.date, time: r.time, title: staffClients.table(r.party), text: r.note, amount: null,
      // pas de note pour un repas qui n'a pas eu lieu
      badge: <BookingStatus status={r.status} />, ticket: (r.status === 'seated' || r.status === 'confirmed') && r.date <= today ? () => onMeal({ name: r.name, date: r.date, party: r.party }) : null,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date) || b.time - a.time)
  const facts = [
    { label: staffClients.orders, value: c.orders },
    { label: staffClients.bookings, value: c.bookings },
    { label: staffClients.spent, value: euros(c.spent) },
  ]
  return (
    <Dialog open onOpenChange={(on) => { if (!on) onClose() }}>
      <DialogContent className="sm:max-w-2xl">
        <div className="grid gap-2">
          <DialogTitle className="text-xl leading-tight break-words">{c.name || readablePhone(c.phone) || c.email}</DialogTitle>
          <DialogDescription className="sr-only">{staffClients.sheet}</DialogDescription>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            {c.phone && <Phone phone={c.phone} className="inline-flex min-h-8 items-center" />}
            {c.email && <a href={`mailto:${c.email}`} className="inline-flex min-h-8 items-center gap-1.5 break-all underline-offset-4 hover:underline"><MailIcon className="size-4 shrink-0 text-muted-foreground" />{c.email}</a>}
            {c.noshow > 0 && <Badge variant="warning">{staffClients.noshow(c.noshow)}</Badge>}
          </div>
          {c.note && <p className="text-sm break-words">{c.note}</p>}
        </div>
        <dl className="grid grid-cols-3 divide-x rounded-lg border">
          {facts.map((f) => <div key={f.label} className="grid content-between gap-0.5 p-2.5 sm:p-3"><dt className="text-xs text-muted-foreground sm:text-sm">{f.label}</dt><dd className="font-semibold tabular-nums sm:text-lg">{f.value}</dd></div>)}
        </dl>
        <section aria-labelledby="visits" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="visits" className="font-semibold">{staffClients.visits}</h3>
            <Button variant="outline" size="sm" onClick={() => onMeal({ name: c.name })}><ReceiptTextIcon />{receipt.create}</Button>
          </div>
          {isError && !data ? (
            <div role="alert" className="grid justify-items-start gap-3 py-4"><p>{staff.offline}</p><Button variant="outline" onClick={() => void refetch()}>{staff.retry}</Button></div>
          ) : !data ? (
            <div role="status" className="mt-3 h-48 rounded-lg bg-muted motion-safe:animate-pulse"><span className="sr-only">{staff.loading}</span></div>
          ) : (
            <ul className="divide-y">
              {visits.length === 0 && <li className="py-3 text-sm text-muted-foreground">{staffClients.noVisit}</li>}
              {visits.map((v) => (
                <li key={v.id} className="flex items-center gap-3 py-3 text-sm">
                  <div className="grid min-w-0 grow gap-1">
                    <p><span className="font-medium">{shortDate(v.date)}</span> <span className="text-muted-foreground tabular-nums">{fmt(v.time)}</span></p>
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1">{v.title}{v.amount && <span className="font-medium tabular-nums">{v.amount}</span>}{v.badge}</p>
                    {v.text && <p className="break-words text-muted-foreground">{v.text}</p>}
                  </div>
                  {v.ticket && <Button variant="outline" size="sm" aria-label={`${receipt.action} : ${v.title}, ${shortDate(v.date)}`} onClick={v.ticket}><ReceiptTextIcon /><span className="max-sm:sr-only">{receipt.action}</span></Button>}
                </li>
              ))}
            </ul>
          )}
          {data && Math.max(data.orders.length, data.reservations.length) === VISITS && <p className="border-t pt-3 text-sm text-muted-foreground">{staffClients.recentOnly}</p>}
        </section>
        {c.imported && <Button variant="ghost" size="sm" className="w-fit text-destructive" onClick={remove}><Trash2Icon />{staffClients.remove}</Button>}
        {order && <ReceiptDialog order={order} onClose={() => setOrder(null)} />}
      </DialogContent>
    </Dialog>
  )
}
