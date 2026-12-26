import { useState, type FormEvent } from 'react'
import { ArrowRightIcon, CheckIcon, HandCoinsIcon, MoreHorizontalIcon, PrinterIcon, ReceiptTextIcon, SettingsIcon, StickyNoteIcon, Undo2Icon, UtensilsIcon, XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { receipt, staff, staffOrders, staffPrint } from '../../src/data/content'
import { takeaway } from '../../src/data/takeaway'
import { longDate } from '../../src/lib/booking'
import { fmt } from '../../src/lib/openStatus'
import { euros, previousStatus, type Order, type OrderSettings, type OrderStatus } from '../../src/lib/order'
import { reprintTicket, saveOrderSettings, setOrderStatus, setPaused, setSoldOut, useBoard } from '../../src/lib/orderStore'
import { act, attempt } from './attempt'
import { printSlip, useAutoPrint } from './autoPrint'
import { AutoPrintDialog } from './AutoPrintDialog'
import { Due } from './Due'
import { useNow } from './now'
import { DragCard, DropColumn, OrderDrag } from './OrderDrag'
import { PageHeader } from './PageHeader'
import { Phone } from './Phone'
import { ReceiptDialog } from './ReceiptDialog'
import { ORDER_ICON, OrderStatusBadge } from './Status'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { CardContent, CardHeader, CardTitle } from './ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from './ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Input, Label } from './ui/input'
import { Switch } from './ui/switch'

const COLUMNS = ['new', 'preparing', 'ready'] as const
const NEXT = { new: 'preparing', preparing: 'ready', ready: 'collected' } as const
const NEXT_ICON = { new: CheckIcon, preparing: ArrowRightIcon, ready: HandCoinsIcon }
const LIMITS: Record<keyof OrderSettings, [number, number]> = { prep: [5, 180], perSlot: [1, 50], minimum: [0, 100] }
const KEYS = Object.keys(LIMITS) as (keyof OrderSettings)[]

/** Chaque changement se défait depuis le message, comme pour les réservations. */
const move = (o: Order, status: OrderStatus) =>
  void act(() => setOrderStatus(o.id, status), `N° ${o.number}, ${o.name} : ${staffOrders.status[status].toLowerCase()}`, () => setOrderStatus(o.id, o.status))

/** L'étape d'avant, à tout moment. `text` : le bouton écrit en toutes lettres (liste des terminées) ; sur un ticket, la flèche seule. */
function Back({ o, text = false }: { o: Order; text?: boolean }) {
  const to = previousStatus(o.status)
  if (!to) return null
  const label = o.status === 'cancelled' ? staffOrders.restore : staffOrders.back(staffOrders.status[to])
  return <Button variant={text ? 'ghost' : 'outline'} size={text ? 'sm' : 'icon'} title={text ? undefined : label} aria-label={`${label} : n° ${o.number}`} onClick={() => move(o, to)}><Undo2Icon />{text && label}</Button>
}

async function reprint(o: Order) {
  if (await attempt(() => reprintTicket(o.id))) toast(staffOrders.reprinting(o.number))
}

/** Un ticket de cuisine : quantité, nom chinois en premier (la cuisine lit le chinois), précisions bien visibles. */
function Ticket({ o, today, min, printer, onReceipt }: { o: Order; today: string; min: number; printer: boolean; onReceipt: (o: Order) => void }) {
  const status = o.status as keyof typeof NEXT
  const NextIcon = NEXT_ICON[status]
  const auto = useAutoPrint()
  return (
    <DragCard order={o} className={`gap-3 py-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 ${status === 'new' ? 'border-amber-400 ring-2 ring-amber-200' : ''}`}>
      <CardHeader className="flex items-start justify-between gap-2 md:px-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-2xl tabular-nums">{fmt(o.time)}</CardTitle>
            {o.date === today && status !== 'ready' && <Due time={o.time} now={min} />}
          </div>
          <p className="mt-1.5 text-sm break-words">
            <span className="font-medium">N° {o.number}, {o.name}</span>
            {o.date !== today && <span className="block text-muted-foreground first-letter:uppercase">{longDate(o.date)}</span>}
          </p>
          <Phone phone={o.phone} className="inline-flex min-h-8 items-center text-sm text-muted-foreground" />
          {o.ticketLate && <p className="text-sm font-medium text-destructive">{staffOrders.ticketLate}</p>}
          {o.mailFailed && <p className="text-sm font-medium text-destructive">{staff.mailFailed}</p>}
          {o.readySent && status !== 'ready' && <p className="text-sm font-medium text-destructive">{staffOrders.readySent}</p>}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={`${staff.more} : n° ${o.number}`}><MoreHorizontalIcon /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onReceipt(o)}><ReceiptTextIcon />{receipt.action}</DropdownMenuItem>
            {printer && <DropdownMenuItem onSelect={() => reprint(o)}><PrinterIcon />{staffOrders.reprint}</DropdownMenuItem>}
            {auto && <DropdownMenuItem onSelect={() => printSlip({ order: o, copy: true })}><PrinterIcon />{staffPrint.reprint}</DropdownMenuItem>}
            <DropdownMenuItem variant="destructive" onSelect={() => move(o, 'cancelled')}><XIcon />{staffOrders.cancel}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="grid gap-3 md:px-4">
        <ul className="grid gap-2 border-y py-3">
          {o.lines.map((l, i) => (
            <li key={i} className="grid grid-cols-[2rem_1fr] gap-1">
              <span className="text-lg leading-snug font-semibold tabular-nums">{l.qty}×</span>
              <div className="min-w-0">
                {l.cn && <p lang="zh-Hans" className="text-lg leading-snug font-semibold">{l.cn}</p>}
                <p className={l.cn ? 'text-sm text-muted-foreground' : 'text-lg leading-snug font-semibold'}>{l.name}</p>
                {l.choices.map((c) => <p key={c} className="text-sm">{c}</p>)}
                {l.note && <p className="mt-1 flex w-fit items-start gap-1.5 rounded bg-amber-100 px-2 py-0.5 text-sm font-medium break-words text-amber-950"><StickyNoteIcon className="mt-0.5 size-4 shrink-0" />{l.note}</p>}
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-semibold tabular-nums">{euros(o.total)}</span>
          <div className="flex gap-2">
            <Back o={o} />
            <Button onClick={() => move(o, NEXT[status])} aria-label={`${staffOrders.next[status]} : n° ${o.number}`}><NextIcon className="md:max-lg:hidden" />{staffOrders.next[status]}</Button>
          </div>
        </div>
      </CardContent>
    </DragCard>
  )
}

function SoldOutDialog({ soldOut }: { soldOut: string[] }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline"><UtensilsIcon />{staffOrders.dishes}{soldOut.length > 0 && ` (${soldOut.length})`}</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85svh] overflow-y-auto">
        <div className="grid gap-2">
          <DialogTitle>{staffOrders.dishes}</DialogTitle>
          <DialogDescription>{staffOrders.dishesText}</DialogDescription>
        </div>
        {takeaway.map((s) => (
          <section key={s.id} className="grid gap-1">
            <h3 className="font-semibold">{s.label}</h3>
            {s.items.map((i) => (
              <div key={i.id} className="flex min-h-11 items-center justify-between gap-4 border-b last:border-0">
                <Label htmlFor={`d-${i.id}`} className="block py-2 leading-snug font-normal">{i.cn && <span lang="zh-Hans" className="font-semibold">{i.cn} </span>}{i.name}{i.courses.length > 0 && ` ${euros(i.price)}`}</Label>
                <Switch id={`d-${i.id}`} checked={soldOut.includes(i.id)} onCheckedChange={(on) => void attempt(() => setSoldOut(i.id, on))} className="data-[state=checked]:bg-destructive" />
              </div>
            ))}
          </section>
        ))}
      </DialogContent>
    </Dialog>
  )
}

function OrderSettingsDialog({ settings }: { settings: OrderSettings }) {
  const [open, setOpen] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const next = Object.fromEntries(KEYS.map((k) => [k, Number(data.get(k))])) as OrderSettings
    if (!(await attempt(() => saveOrderSettings(next)))) return
    setOpen(false)
    toast.success(staff.saved)
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" size="icon" aria-label={staff.settings}><SettingsIcon /></Button></DialogTrigger>
      <DialogContent>
        <div className="grid gap-2">
          <DialogTitle>{staff.settings}</DialogTitle>
          <DialogDescription>{staffOrders.settingsText}</DialogDescription>
        </div>
        <form onSubmit={submit} className="grid gap-4">
          {KEYS.map((k) => (
            <div key={k} className="grid grid-cols-[1fr_6rem] items-center gap-4">
              <Label htmlFor={`o-${k}`} className="leading-snug">{staffOrders.settingsLabels[k]}</Label>
              <Input id={`o-${k}`} name={k} type="number" required min={LIMITS[k][0]} max={LIMITS[k][1]} defaultValue={settings[k]} />
            </div>
          ))}
          <DialogFooter className="mt-2"><Button type="submit">{staff.save}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Commandes à emporter : trois colonnes qu'un ticket traverse, la pause, les plats épuisés, les réglages. */
export default function Orders() {
  const state = useBoard()
  const { date: today, min } = useNow()
  const [ticket, setTicket] = useState<Order | null>(null)
  const sorted = [...state.orders].sort((a, b) => a.date.localeCompare(b.date) || a.time - b.time || a.number - b.number)
  const done = sorted.filter((o) => o.status === 'collected' || o.status === 'cancelled').reverse()
  return (
    <>
      <PageHeader title={staffOrders.title}>
        <div className="mr-2 flex items-center gap-2 max-sm:w-full">
          <Switch id="accept" checked={!state.paused} onCheckedChange={(on) => void attempt(() => setPaused(!on))} />
          <Label htmlFor="accept" className={state.paused ? 'text-destructive' : ''}>{state.paused ? staffOrders.pausedLabel : staffOrders.accepting}</Label>
        </div>
        <AutoPrintDialog />
        <SoldOutDialog soldOut={state.soldOut} />
        <OrderSettingsDialog settings={state.settings} />
      </PageHeader>
      {ticket && <ReceiptDialog order={ticket} onClose={() => setTicket(null)} />}
      <div className="grid gap-8">
        <OrderDrag orders={state.orders} onMove={move}>
          <div className="grid gap-6 md:grid-cols-3">
            {COLUMNS.map((c) => {
              const list = sorted.filter((o) => o.status === c)
              const Icon = ORDER_ICON[c]
              return (
                <DropColumn key={c} step={c} aria-labelledby={`col-${c}`} className="grid grid-cols-[minmax(0,1fr)] content-start gap-3">
                  <h2 id={`col-${c}`} aria-live={c === 'new' ? 'polite' : undefined} className="flex items-center gap-2 text-lg font-semibold"><Icon className="size-5 text-muted-foreground" />{staffOrders.columns[c]} <Badge variant={c === 'new' && list.length > 0 ? 'warning' : 'secondary'}>{list.length}</Badge></h2>
                  {list.length === 0 ? <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">{staffOrders.emptyColumn}</p> : list.map((o) => <Ticket key={o.id} o={o} today={today} min={min} printer={state.printer !== undefined} onReceipt={setTicket} />)}
                </DropColumn>
              )
            })}
          </div>
        </OrderDrag>
        {done.length > 0 && (
          <section aria-labelledby="col-done" className="grid gap-2">
            <h2 id="col-done" className="text-lg font-semibold">{staffOrders.done}</h2>
            <ul className="divide-y rounded-xl border bg-card">
              {done.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <span className="font-semibold tabular-nums">{fmt(o.time)}</span>
                  <span className="grow">N° {o.number}, {o.name}{o.date !== today && ` (${longDate(o.date)})`}{o.mailFailed && <span className="block text-sm font-medium text-destructive">{staff.mailFailed}, <Phone phone={o.phone} /></span>}</span>
                  <span className="tabular-nums">{euros(o.total)}</span>
                  <OrderStatusBadge status={o.status} />
                  {o.status === 'collected' && <Button variant="ghost" size="sm" aria-label={`${receipt.action} : n° ${o.number}`} onClick={() => setTicket(o)}><ReceiptTextIcon />{receipt.action}</Button>}
                  <Back o={o} text />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
