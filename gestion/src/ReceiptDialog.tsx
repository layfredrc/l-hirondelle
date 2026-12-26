import { type FormEvent, type ReactNode, useState } from 'react'
import { createPortal } from 'react-dom'
import { PrinterIcon } from 'lucide-react'
import { receipt, staffHome } from '../../src/data/content'
import { TEST } from '../../src/data/emails'
import { restaurant } from '../../src/data/hours'
import { formatDate, parisNow } from '../../src/lib/booking'
import { amount } from '../../src/lib/customers'
import type { PastOrder, PastReservation } from '../../src/lib/history'
import { fmt } from '../../src/lib/openStatus'
import { euros } from '../../src/lib/order'
import { ClientPicker } from './ClientPicker'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from './ui/dialog'
import { Input, Label } from './ui/input'
import { Segmented } from './ui/segmented'

/** Une commande (plats et total connus), un repas en salle (la base n'en connaît que les couverts), ou une fiche repas remplie à la main, au nom d'un client ou vide. */
export type Meal = { order: PastOrder; reservation?: undefined } | { reservation: PastReservation; order?: undefined } | { client: string; order?: undefined; reservation?: undefined }
type Kind = keyof typeof receipt.kinds
const KINDS = Object.keys(receipt.kinds) as Kind[]

/** Ticket remis au client : détail des plats, note de repas, ou les deux. Imprimé par le navigateur, sur n'importe quelle imprimante de l'appareil. */
export function ReceiptDialog({ meal, onClose }: { meal: Meal; onClose: () => void }) {
  const { order, reservation } = meal
  const visit = order ?? reservation
  const today = parisNow().date
  const [chosen, setKind] = useState<Kind>('dishes')
  const [name, setName] = useState('client' in meal ? meal.client : (meal.order ?? meal.reservation).name)
  const [picking, setPicking] = useState(false)
  const [date, setDate] = useState(visit?.date ?? today)
  const [count, setCount] = useState(String(reservation?.party ?? 1))
  const [typed, setTyped] = useState('')
  const kind: Kind = order ? chosen : 'meal'
  const total = order ? order.total : amount(typed)
  const slips = (
    <>
      {order && kind !== 'meal' && <Dishes o={order} />}
      {kind !== 'dishes' && <MealNote date={date} place={order ? receipt.takeaway : reservation ? receipt.dineIn : receipt.meals} number={order?.number ?? 0} name={name} count={count} total={total} />}
    </>
  )
  const print = (e: FormEvent) => {
    e.preventDefault()
    window.print()
  }
  return (
    <Dialog open onOpenChange={(on) => { if (!on) onClose() }}>
      <DialogContent className="grid-cols-[minmax(0,1fr)]" onEscapeKeyDown={(e) => { if (picking) { e.preventDefault(); setPicking(false) } }}>
        <div className="grid gap-2">
          <DialogTitle>{visit ? receipt.action : receipt.create}</DialogTitle>
          <DialogDescription>{order ? receipt.text : reservation ? receipt.noDishes : receipt.createText}</DialogDescription>
        </div>
        <form onSubmit={print} className="grid gap-5">
          {order && <div className="w-fit max-w-full"><Segmented label={receipt.kind} value={kind} onChange={setKind} options={KINDS.map((value) => ({ value, text: receipt.kinds[value] }))} /></div>}
          {kind !== 'dishes' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 grid gap-2"><Label htmlFor="r-name">{receipt.name}</Label>{visit ? <Input id="r-name" autoComplete="off" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /> : <ClientPicker id="r-name" value={name} onChange={setName} open={picking} onOpen={setPicking} />}</div>
              {!visit && <div className="col-span-2 grid gap-2"><Label htmlFor="r-date">{receipt.date}</Label><Input id="r-date" type="date" required max={today} value={date} onChange={(e) => setDate(e.target.value)} /></div>}
              <div className="grid content-start gap-2"><Label htmlFor="r-count">{receipt.meals}</Label><Input id="r-count" type="number" required min={1} max={99} value={count} onChange={(e) => setCount(e.target.value)} /></div>
              {!order && <div className="grid content-start gap-2"><Label htmlFor="r-amount">{receipt.amount}</Label><Input id="r-amount" inputMode="decimal" autoComplete="off" required value={typed} onChange={(e) => setTyped(e.target.value)} aria-describedby="r-hint" /><p id="r-hint" className="text-xs text-muted-foreground">{receipt.amountHint}</p></div>}
            </div>
          )}
          <section aria-label={receipt.preview} className="grid justify-items-center gap-4 rounded-lg bg-muted p-4">{slips}</section>
          <DialogFooter className="sticky -bottom-6 -mx-6 -mb-6 border-t bg-card px-6 py-4"><Button type="submit" disabled={kind !== 'dishes' && total === null}><PrinterIcon />{receipt.print}</Button></DialogFooter>
        </form>
        {createPortal(<div id="impression">{slips}</div>, document.body)}
      </DialogContent>
    </Dialog>
  )
}

/** Largeur utile d'un rouleau de 80 mm ; noir sur blanc, sans aplat (gestion.css pour l'impression). */
function Slip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="ticket-client w-full max-w-[72mm] bg-white p-4 text-[13px] leading-snug text-black">
      <header className="grid gap-0.5 text-center">
        {(TEST || import.meta.env.VITE_BOOKING !== 'api') && <p className="font-semibold">{receipt.test}</p>}
        <p className="text-lg font-semibold">{staffHome.brand}</p>
        <p>{restaurant.street}, {restaurant.city}</p>
        <p>{restaurant.phone.display}</p>
      </header>
      <h3 className="mt-3 border-y border-black py-1.5 text-center text-base font-semibold">{title}</h3>
      {children}
      <p className="mt-3 text-center text-xs">{receipt.legal}</p>
    </article>
  )
}
const Line = ({ label, children }: { label: string; children: ReactNode }) => <div className="flex justify-between gap-3"><dt>{label}</dt><dd className="min-w-0 text-right break-words">{children}</dd></div>
const Total = ({ total }: { total: number | null }) => <p className="mt-2 flex justify-between gap-3 border-t border-black pt-2 text-base font-semibold"><span>{receipt.total}</span><span className="tabular-nums">{total === null ? '–' : euros(total)}</span></p>
const fullDate = (date: string) => formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' })

function Dishes({ o }: { o: PastOrder }) {
  return (
    <Slip title={receipt.dishesTitle}>
      <p className="mt-2">{o.number > 0 && <span className="block">{receipt.number(o.number)}</span>}<span className="block">{fullDate(o.date)}, {fmt(o.time)}</span><span className="block break-words">{o.name}</span></p>
      <ul className="mt-2 grid gap-1.5 border-t border-black pt-2">
        {o.lines.map((l, i) => (
          <li key={i} className="grid grid-cols-[1.5rem_1fr_auto] gap-1.5">
            <span className="tabular-nums">{l.qty}×</span>
            <span className="min-w-0 break-words">{l.name}{l.cn && <span lang="zh-Hans" className="block">{l.cn}</span>}{l.choices.map((c) => <span key={c} className="block text-xs">{c}</span>)}{l.note && <span className="block text-xs">{l.note}</span>}</span>
            <span className="tabular-nums">{euros(l.unit * l.qty)}</span>
          </li>
        ))}
      </ul>
      <Total total={o.total} />
    </Slip>
  )
}

function MealNote({ date, place, number, name, count, total }: { date: string; place: string; number: number; name: string; count: string; total: number | null }) {
  return (
    <Slip title={receipt.mealTitle}>
      <dl className="mt-2 grid gap-1">
        <Line label="Date">{date ? fullDate(date) : '–'}</Line>
        {number > 0 && <Line label="Commande">n° {number}</Line>}
        {name.trim() && <Line label={receipt.name}>{name}</Line>}
        <Line label={place}>{count || '–'}{place !== receipt.meals && ' repas'}</Line>
      </dl>
      <Total total={total} />
    </Slip>
  )
}
