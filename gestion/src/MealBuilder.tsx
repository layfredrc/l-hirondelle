import { type FormEvent, useEffect, useRef, useState } from 'react'
import { ArrowLeftIcon, MinusIcon, PlusIcon, PrinterIcon, SearchIcon, XIcon } from 'lucide-react'
import { receipt } from '../../src/data/content'
import { parisNow } from '../../src/lib/booking'
import { amount } from '../../src/lib/customers'
import { euros, MAX_QTY } from '../../src/lib/order'
import { ClientPicker } from './ClientPicker'
import { CARD, placed, plain, type Served, type Tile } from './mealCard'
import { PageHeader } from './PageHeader'
import { KINDS, type Kind } from './receiptKinds'
import { Dishes, MealNote, PrintArea } from './Slips'
import { Button } from './ui/button'
import { Input, Label } from './ui/input'
import { Segmented } from './ui/segmented'

/** Pour qui : un client du répertoire, une de ses réservations, ou personne encore. */
export type Guest = { name: string; date?: string; party?: number }

/** Fiche repas sans commande : les plats se touchent en tuiles, la fiche se remplit à côté, puis s'imprime. Rien n'est enregistré. */
export function MealBuilder({ guest, onClose }: { guest: Guest; onClose: () => void }) {
  const today = parisNow().date
  const [kind, setKind] = useState<Kind>('dishes')
  const [name, setName] = useState(guest.name)
  const [picking, setPicking] = useState(false)
  const [date, setDate] = useState(guest.date ?? today)
  const [count, setCount] = useState(String(guest.party ?? 1))
  const [typed, setTyped] = useState('')
  const [served, setServed] = useState<Served[]>([])
  const panel = useRef<HTMLFormElement>(null)
  useEffect(() => { window.scrollTo(0, 0) }, [])

  const withDishes = kind !== 'meal'
  const detail = placed(served)
  // plats détaillés : le total est leur somme ; sinon il est recopié de la caisse
  const total = withDishes ? (detail?.total ?? null) : amount(typed)
  const pieces = served.reduce((n, s) => n + s.qty, 0)
  const slips = (
    <>
      {withDishes && <Dishes title={receipt.servedTitle} number={0} date={date} name={name} lines={detail?.lines ?? []} total={total} />}
      {kind !== 'dishes' && <MealNote date={date} place={guest.party ? receipt.dineIn : receipt.meals} number={0} name={name} count={count} total={total} />}
    </>
  )
  const add = (t: Tile | null) => setServed((all) => {
    const same = t && all.find((s) => s.tile === t.key)
    if (same) return all.map((s) => (s === same ? { ...s, qty: Math.min(MAX_QTY, s.qty + 1) } : s))
    return [...all, { id: Math.max(0, ...all.map((s) => s.id)) + 1, tile: t?.key ?? '', name: t?.name ?? '', cn: t?.cn, price: t?.price ?? '', qty: 1 }]
  })
  const print = (e: FormEvent) => {
    e.preventDefault()
    window.print()
  }
  return (
    <>
      <Button variant="ghost" size="sm" className="mb-2 -ml-3" onClick={onClose}><ArrowLeftIcon />{receipt.back}</Button>
      <PageHeader title={receipt.create}><Segmented label={receipt.kind} value={kind} onChange={setKind} options={KINDS} /></PageHeader>
      <div className={`grid grid-cols-[minmax(0,1fr)] items-start gap-6 md:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem] ${withDishes ? 'max-md:pb-16' : ''}`}>
        {withDishes ? <Tiles served={served} onAdd={add} /> : <section aria-label={receipt.preview} className="grid justify-items-center rounded-xl bg-muted p-6 max-md:order-last">{slips}</section>}
        <form ref={panel} onSubmit={print} className="grid scroll-mt-20 gap-4 rounded-xl border bg-card p-4 shadow-xs md:sticky md:top-20 lg:top-6">
          <div className="grid gap-2"><Label htmlFor="r-name">{receipt.name}</Label><ClientPicker id="r-name" value={name} onChange={setName} open={picking} onOpen={setPicking} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className={`grid gap-2 ${kind === 'dishes' ? 'col-span-2' : ''}`}><Label htmlFor="r-date">{receipt.date}</Label><Input id="r-date" type="date" required max={today} value={date} onChange={(e) => setDate(e.target.value)} /></div>
            {kind !== 'dishes' && <div className="grid gap-2"><Label htmlFor="r-count">{receipt.meals}</Label><Input id="r-count" type="number" required min={1} max={99} value={count} onChange={(e) => setCount(e.target.value)} /></div>}
          </div>
          {withDishes ? <Lines served={served} onChange={setServed} /> : <div className="grid gap-2"><Label htmlFor="r-amount">{receipt.amount}</Label><Input id="r-amount" inputMode="decimal" autoComplete="off" required value={typed} onChange={(e) => setTyped(e.target.value)} aria-describedby="r-hint" /><p id="r-hint" className="text-xs text-muted-foreground">{receipt.amountHint}</p></div>}
          <p className="flex items-baseline justify-between gap-3 border-t pt-4 font-semibold"><span>{receipt.total}</span><span className="text-xl tabular-nums">{total === null ? '–' : euros(total)}</span></p>
          <Button type="submit" disabled={total === null}><PrinterIcon />{receipt.print}</Button>
        </form>
      </div>
      {/* téléphone : la fiche est sous les tuiles, son total reste en vue au-dessus des onglets */}
      {withDishes && pieces > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 border-t bg-card px-4 py-2 md:hidden">
          <Button type="button" className="w-full justify-between" onClick={() => panel.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}><span>{receipt.see} ({pieces})</span><span className="tabular-nums">{total === null ? '–' : euros(total)}</span></Button>
        </div>
      )}
      <PrintArea>{slips}</PrintArea>
    </>
  )
}

const tileClass = 'relative flex min-h-24 cursor-pointer flex-col gap-1 rounded-lg border bg-card p-3 text-left text-sm shadow-xs outline-none transition-colors hover:border-primary/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:bg-primary/10 motion-reduce:transition-none'
const tileGrid = 'grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

function Tiles({ served, onAdd }: { served: Served[]; onAdd: (tile: Tile | null) => void }) {
  const [q, setQ] = useState('')
  const words = plain(q.trim()).split(/\s+/)
  const found = CARD.map((s) => ({ ...s, tiles: s.tiles.filter((t) => words.every((w) => t.find.includes(w))) })).filter((s) => s.tiles.length > 0)
  return (
    <div className="grid gap-6">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
        <Input type="search" autoComplete="off" maxLength={80} aria-label={receipt.dishPick} placeholder={receipt.dishPick} value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>
      {found.length === 0 && <p role="status" className="text-sm text-muted-foreground">{receipt.noDish}</p>}
      {found.map((s) => (
        <section key={s.id} aria-labelledby={`s-${s.id}`}>
          <h2 id={`s-${s.id}`} className="mb-2 font-semibold">{s.label}</h2>
          <div className={tileGrid}>
            {s.tiles.map((t) => {
              const qty = served.find((x) => x.tile === t.key)?.qty ?? 0
              return (
                <button key={t.key} type="button" aria-label={`${receipt.add(t.name)}${qty ? ` (${qty})` : ''}`} onClick={() => onAdd(t)} className={`${tileClass} ${qty ? 'border-primary ring-1 ring-primary' : ''}`}>
                  <span className={`leading-snug font-medium break-words ${qty ? 'pr-7' : ''}`}>{t.name}</span>
                  {t.cn && <span lang="zh-Hans" className="text-muted-foreground">{t.cn}</span>}
                  <span className="mt-auto pt-1 text-muted-foreground tabular-nums">{t.price ? `${t.price} €` : receipt.setPrice}</span>
                  {qty > 0 && <span className="absolute top-2 right-2 grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums">{qty}</span>}
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <div className={tileGrid}>
        <button type="button" onClick={() => onAdd(null)} className={`${tileClass} border-dashed`}><span className="flex items-center gap-1.5 font-medium"><PlusIcon className="size-4" />{receipt.other}</span><span className="text-muted-foreground">{receipt.otherHint}</span></button>
      </div>
    </div>
  )
}

function Lines({ served, onChange }: { served: Served[]; onChange: (served: Served[]) => void }) {
  if (served.length === 0) return <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">{receipt.empty}</p>
  const change = (id: number, patch: Partial<Served>) => onChange(served.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  return (
    <ul className="divide-y border-t md:max-h-[max(12rem,calc(100svh-27rem))] md:overflow-y-auto" aria-label={receipt.dishes}>
      {served.map((s) => {
        const label = s.name || receipt.other
        return (
          <li key={s.id} className="grid gap-2 px-1 py-3 text-sm">
            <div className="flex items-center gap-2">
              {s.tile ? <p className="min-w-0 grow font-medium break-words">{s.name}</p> : <Input autoFocus required maxLength={80} autoComplete="off" aria-label={receipt.otherName} placeholder={receipt.otherHint} value={s.name} onChange={(e) => change(s.id, { name: e.target.value })} />}
              <Button type="button" variant="ghost" size="icon-sm" className="shrink-0" aria-label={`${receipt.drop} : ${label}`} onClick={() => onChange(served.filter((x) => x !== s))}><XIcon /></Button>
            </div>
            <div className="flex items-center gap-1">
              <Button type="button" variant="outline" size="icon-sm" aria-label={`${receipt.less} : ${label}`} disabled={s.qty <= 1} onClick={() => change(s.id, { qty: s.qty - 1 })}><MinusIcon /></Button>
              <span className="w-8 text-center font-medium tabular-nums" aria-live="polite">{s.qty}</span>
              <Button type="button" variant="outline" size="icon-sm" aria-label={`${receipt.more} : ${label}`} disabled={s.qty >= MAX_QTY} onClick={() => change(s.id, { qty: s.qty + 1 })}><PlusIcon /></Button>
              <Input inputMode="decimal" autoComplete="off" required aria-label={`${receipt.unit} : ${label}`} aria-invalid={amount(s.price) === null} placeholder={receipt.unit} value={s.price} onChange={(e) => change(s.id, { price: e.target.value })} className="ml-auto w-24 text-right tabular-nums aria-invalid:border-destructive" />
              <span className="w-4 text-muted-foreground" aria-hidden>€</span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
