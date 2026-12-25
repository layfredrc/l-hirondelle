import { useState, type FormEvent, type ReactNode } from 'react'
import { BellIcon, BellOffIcon, MoreHorizontalIcon, PrinterIcon, SettingsIcon, UtensilsIcon, XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { orderHref, staff, staffOrders } from '../../src/data/content'
import { takeaway } from '../../src/data/takeaway'
import { longDate, parisNow } from '../../src/lib/booking'
import { fmt } from '../../src/lib/openStatus'
import { euros, type Order, type OrderSettings, type OrderStatus } from '../../src/lib/order'
import { reprintTicket, resetOrders, saveOrderSettings, setOrderStatus, setPaused, setSoldOut, useBoard, useBoardConnection } from '../../src/lib/orderStore'
import { attempt } from './attempt'
import { setSound, useSound } from './chime'
import { Phone } from './Phone'
import { Strip } from './Strip'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from './ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Input, Label } from './ui/input'
import { Switch } from './ui/switch'

const COLUMNS = ['new', 'preparing', 'ready'] as const
const NEXT = { new: 'preparing', preparing: 'ready', ready: 'collected' } as const
const LIMITS: Record<keyof OrderSettings, [number, number]> = { prep: [5, 180], perSlot: [1, 50], minimum: [0, 100] }
const KEYS = Object.keys(LIMITS) as (keyof OrderSettings)[]

/** Chaque changement se défait depuis le message, comme pour les réservations. */
async function move(o: Order, status: OrderStatus) {
  if (!(await attempt(() => setOrderStatus(o.id, status)))) return
  toast(`N° ${o.number}, ${o.name} : ${staffOrders.status[status].toLowerCase()}`, { action: { label: staff.undo, onClick: () => void attempt(() => setOrderStatus(o.id, o.status)) } })
}

async function reprint(o: Order) {
  if (await attempt(() => reprintTicket(o.id))) toast(staffOrders.reprinting(o.number))
}

/** Un ticket de cuisine : quantité, nom chinois en premier (la cuisine lit le chinois), précisions bien visibles. */
function Ticket({ o, today, printer }: { o: Order; today: string; printer: boolean }) {
  const status = o.status as keyof typeof NEXT
  return (
    <Card className="gap-3 py-4">
      <CardHeader className="flex items-start justify-between gap-2 md:px-4">
        <div className="min-w-0">
          <CardTitle className="text-2xl tabular-nums">{fmt(o.time)}</CardTitle>
          <p className="mt-1.5 text-sm break-words">
            <span className="font-medium">N° {o.number}, {o.name}</span>
            {o.date !== today && <span className="block text-muted-foreground first-letter:uppercase">{longDate(o.date)}</span>}
          </p>
          <Phone phone={o.phone} className="inline-flex min-h-8 items-center text-sm text-muted-foreground" />
          {o.ticketLate && <p className="text-sm font-medium text-destructive">{staffOrders.ticketLate}</p>}
          {o.mailFailed && <p className="text-sm font-medium text-destructive">{staff.mailFailed}</p>}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={`${staff.more} : n° ${o.number}`}><MoreHorizontalIcon /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {printer && <DropdownMenuItem onSelect={() => reprint(o)}><PrinterIcon />{staffOrders.reprint}</DropdownMenuItem>}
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
                {l.note && <p className="mt-1 w-fit rounded bg-amber-100 px-2 py-0.5 text-sm font-medium break-words text-amber-950">{l.note}</p>}
              </div>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold tabular-nums">{euros(o.total)}</span>
          <Button onClick={() => move(o, NEXT[status])} aria-label={`${staffOrders.next[status]} : n° ${o.number}`}>{staffOrders.next[status]}</Button>
        </div>
      </CardContent>
    </Card>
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
export default function Orders({ views }: { views: ReactNode }) {
  const state = useBoard()
  const connection = useBoardConnection()
  const sound = useSound()
  const today = parisNow().date
  if (connection === 'loading' || connection === 'offline')
    return <div className="grid min-h-svh place-content-center justify-items-center gap-4 p-4">{views}<p role="status">{connection === 'loading' ? '…' : staff.offline}</p></div>
  const sorted = [...state.orders].sort((a, b) => a.date.localeCompare(b.date) || a.time - b.time || a.number - b.number)
  const done = sorted.filter((o) => o.status === 'collected' || o.status === 'cancelled').reverse()
  return (
    <div className="min-h-svh">
      <Strip text={staffOrders.demo} onReset={resetOrders} site={orderHref} />
      {connection === 'stale' && <p role="alert" className="bg-destructive px-4 py-2 text-center text-sm font-medium text-white">{staff.stale}</p>}
      {state.printer && state.printer !== 'ok' && <p role="alert" className="bg-destructive px-4 py-2 text-center text-sm font-medium text-white">{staffOrders.printer[state.printer]}</p>}
      {sound === 'blocked' && <p role="status" className="bg-foreground px-4 py-2 text-center text-sm font-medium text-background">{staffOrders.soundBlocked}</p>}
      <header className="sticky top-0 z-20 border-b bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          {views}
          <h1 className="sr-only">{staffOrders.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <div className="mr-2 flex items-center gap-2">
              <Switch id="accept" checked={!state.paused} onCheckedChange={(on) => void attempt(() => setPaused(!on))} />
              <Label htmlFor="accept" className={state.paused ? 'text-destructive' : ''}>{state.paused ? staffOrders.pausedLabel : staffOrders.accepting}</Label>
            </div>
            <Button variant="outline" size="icon" aria-label={sound === 'off' ? staffOrders.soundOff : staffOrders.soundOn} onClick={() => setSound(sound === 'off')}>{sound === 'off' ? <BellOffIcon /> : <BellIcon />}</Button>
            <SoldOutDialog soldOut={state.soldOut} />
            <OrderSettingsDialog settings={state.settings} />
          </div>
        </div>
      </header>
      <main className="mx-auto grid max-w-7xl gap-8 px-4 py-6 md:px-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {COLUMNS.map((c) => {
            const list = sorted.filter((o) => o.status === c)
            return (
              <section key={c} aria-labelledby={`col-${c}`} className="grid gap-3">
                <h2 id={`col-${c}`} aria-live={c === 'new' ? 'polite' : undefined} className="flex items-center gap-2 text-lg font-semibold">{staffOrders.columns[c]} <Badge variant={c === 'new' && list.length > 0 ? 'warning' : 'secondary'}>{list.length}</Badge></h2>
                {list.length === 0 ? <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">{staffOrders.emptyColumn}</p> : list.map((o) => <Ticket key={o.id} o={o} today={today} printer={state.printer !== undefined} />)}
              </section>
            )
          })}
        </div>
        {done.length > 0 && (
          <section aria-labelledby="col-done" className="grid gap-2">
            <h2 id="col-done" className="text-lg font-semibold">{staffOrders.done}</h2>
            <ul className="divide-y rounded-xl border bg-card">
              {done.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <span className="font-semibold tabular-nums">{fmt(o.time)}</span>
                  <span className="grow">N° {o.number}, {o.name}{o.date !== today && ` (${longDate(o.date)})`}{o.mailFailed && <span className="block text-sm font-medium text-destructive">{staff.mailFailed}, <Phone phone={o.phone} /></span>}</span>
                  <span className="tabular-nums">{euros(o.total)}</span>
                  <Badge variant={o.status === 'cancelled' ? 'muted' : 'success'}>{staffOrders.status[o.status]}</Badge>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  )
}
