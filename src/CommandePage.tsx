import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Act5Footer } from './components/acts/Act5Footer'
import { borderedInk, Field, fieldClass } from './components/booking/fields'
import { Nav } from './components/Nav'
import { CartPanel } from './components/order/CartPanel'
import { DishDialog } from './components/order/DishDialog'
import { Credit, DishMark, Icon, link, solid, square, Stepper } from './components/order/parts'
import { PickupDialog } from './components/order/PickupDialog'
import { ShopGate } from './components/order/ShopGate'
import { SmoothScroll } from './components/SmoothScroll'
import { SpiceGauge } from './components/SpiceGauge'
import { booking, contact, invitation, order, type SpiceLevel } from './data/content'
import { takeaway } from './data/takeaway'
import { parisNow } from './lib/booking'
import { closedToday } from './lib/closures'
import { fmt } from './lib/openStatus'
import { addLine, cartCount, cartTotal, euros, findItem, firstPickup, type Line, MAX_QTY, NOTE_MAX, type Order, type OrderItem, pickupTimes } from './lib/order'
import { type Pickup, pickupLabel } from './lib/pickup'
import { placeOrder, useProgress, useShop } from './lib/orderStore'

const CART_KEY = 'hirondelle:panier-demo'
/** Le panier survit à un rechargement ; une ligne que la carte ne connaît plus est oubliée. */
function savedCart(): Line[] {
  try {
    const lines = JSON.parse(sessionStorage.getItem(CART_KEY) ?? '[]') as Line[]
    return lines.filter((l) => {
      const item = findItem(takeaway, l.item)
      return item && l.qty >= 1 && l.qty <= MAX_QTY && l.note.length <= NOTE_MAX && l.choices.length === item.courses.length && item.courses.every((c, i) => c.choices[l.choices[i]])
    })
  } catch {
    return []
  }
}

const DONE_KEY = 'hirondelle:commande'
/** La commande passée reste suivie après un rechargement, jusqu'au jour du retrait compris. */
function savedOrder(): Order | null {
  try {
    const o = JSON.parse(sessionStorage.getItem(DONE_KEY) ?? 'null') as Order | null
    return o && o.date >= parisNow().date ? o : null
  } catch {
    return null
  }
}

const credits = takeaway.flatMap((s) => s.items).filter((i) => i.photo)

const PhoneLink = () => contact.phone && <a href={`tel:${contact.phone.tel}`} className={`${link} whitespace-nowrap tabular-nums`}>{contact.phone.display}</a>

function DishTile({ item, count, plain, soldOut, closed, onOpen, onQty }: { item: OrderItem; count: number; plain: number; soldOut: boolean; closed: boolean; onOpen: () => void; onQty: (qty: number) => void }) {
  const off = soldOut || closed
  const withChoices = item.courses.length > 0
  return (
    <li className={`relative flex min-h-44 gap-4 border p-4 transition-colors duration-200 ${off ? 'border-ink/20' : 'border-ink/40 hover:border-cobalt'}`}>
      <div className="flex min-w-0 grow flex-col">
        <h3 className="font-sans text-base leading-snug font-normal uppercase">
          {/* toute la case ouvre la fiche ; le « + » reste au-dessus */}
          <button type="button" disabled={off} onClick={onOpen} className="cursor-pointer text-left uppercase after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-cobalt disabled:cursor-default">
            {item.name}
          </button>
        </h3>
        {item.note && <p className="mt-2 line-clamp-2 text-sm leading-normal text-ink-soft">{item.note}</p>}
        {!!item.spice && <div className="mt-2"><SpiceGauge level={item.spice as SpiceLevel} className="h-5" /></div>}
        <p className="mt-auto pt-3 tabular-nums">
          {euros(item.price)}
          {soldOut && <span className="font-bold"> · {order.soldOut}</span>}
          {count > 0 && <span className="text-sm text-cobalt"> · {order.inCart(count)}</span>}
        </p>
      </div>
      <div className={`relative flex shrink-0 flex-col items-end justify-between gap-2 ${soldOut ? 'opacity-50' : ''}`}>
        <DishMark cn={item.cn} photo={item.photo} />
        {!off && (
          <div className="relative z-10">
            {plain > 0 ? (
              <Stepper name={item.name} qty={plain} onChange={onQty} />
            ) : (
              <button type="button" aria-label={withChoices ? order.choose(item.name) : order.add(item.name)} onClick={() => (withChoices ? onOpen() : onQty(1))} className={square}><Icon name="plus" /></button>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

/** Rubriques collées sous le header ; celle qu'on lit est soulignée, le panier reste à portée. */
function Tabs({ action }: { action: ReactNode }) {
  const [current, setCurrent] = useState(takeaway[0].id)
  const strip = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const read = () => setCurrent(takeaway.findLast((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) <= 200)?.id ?? takeaway[0].id)
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  // mobile : la rubrique courante revient dans la bande (jamais scrollIntoView, qui bougerait la page)
  useEffect(() => {
    const tab = strip.current?.querySelector<HTMLElement>('[aria-current]')
    if (strip.current && tab) strip.current.scrollTo({ left: tab.offsetLeft - 24 })
  }, [current])
  return (
    <div className="sticky top-14 z-30 border-b border-ink/20 bg-paper md:top-16">
      <nav aria-label={order.sections} className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 md:px-6">
        <ul ref={strip} className="relative flex overflow-x-auto [scrollbar-width:none] max-md:px-2">
          {takeaway.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={s.id === current ? 'true' : undefined} className="flex h-14 items-center border-b-2 border-transparent px-4 whitespace-nowrap hover:text-cobalt focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cobalt aria-[current]:border-cobalt aria-[current]:text-cobalt">{s.label}</a>
            </li>
          ))}
        </ul>
        <div className="max-md:hidden">{action}</div>
      </nav>
    </div>
  )
}

/**
 * Commande à emporter (/commander/, démo ou serveur de test) : le parcours de Wix Restaurants (docs/commande-poc.md) dans la DA du site.
 * 1. la carte et le panier ; 2. nom et téléphone ; 3. numéro de commande et suivi. Une seule page.
 */
export function CommandePage() {
  return (
    <SmoothScroll>
      <Nav page="commander" />
      <ShopGate><Commande /></ShopGate>
      <Act5Footer page="commander" />
    </SmoothScroll>
  )
}

function Commande() {
  const state = useShop()
  const [now, setNow] = useState(parisNow)
  const [lines, setLines] = useState(savedCart)
  const [chosen, setChosen] = useState<Pickup | null>(null)
  const [dialog, setDialog] = useState<'pickup' | 'cart' | { item: OrderItem; index?: number } | null>(null)
  const [step, setStep] = useState<'menu' | 'details' | 'done'>(() => (savedOrder() ? 'done' : 'menu'))
  const [who, setWho] = useState({ name: '', phone: '', email: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [placed, setPlaced] = useState(savedOrder)
  const progress = useProgress(placed?.id ?? null)
  const heading = useRef<HTMLHeadingElement>(null)
  const lastStep = useRef(step)

  useEffect(() => {
    const id = setInterval(() => setNow(parisNow()), 30_000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    try {
      sessionStorage.setItem(CART_KEY, JSON.stringify(lines))
    } catch {
      // stockage bloqué : le panier vit le temps de la page
    }
  }, [lines])
  useEffect(() => {
    try {
      if (placed) sessionStorage.setItem(DONE_KEY, JSON.stringify(placed))
      else sessionStorage.removeItem(DONE_KEY)
    } catch {
      // stockage bloqué : le suivi vit le temps de la page
    }
  }, [placed])
  useEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    window.scrollTo({ top: 0 })
    heading.current?.focus({ preventScroll: true })
  }, [step])

  const first = firstPickup(state, invitation.hours, now)
  const kept = chosen && pickupTimes(state, invitation.hours, chosen.date, now).includes(chosen.time) ? chosen : null
  const pickup = kept ?? first
  const timeGone = chosen !== null && kept === null
  const closed = pickup === null
  const closedNow = closedToday(state.closures, invitation.hours, now)
  const count = cartCount(lines)
  const total = cartTotal(takeaway, lines)
  const missing = state.settings.minimum * 100 - total
  const problem = closed ? order.paused : lines.some((l) => state.soldOut.includes(l.item)) ? order.removeSoldOut : missing > 0 ? order.missing(euros(missing)) : ''

  const setQty = (index: number, qty: number) => setLines(qty < 1 ? lines.filter((_, i) => i !== index) : lines.map((l, i) => (i === index ? { ...l, qty } : l)))
  const plainIndex = (id: string) => lines.findIndex((l) => l.item === id && l.note === '' && l.choices.length === 0)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending || !pickup) return
    setSending(true)
    const result = await placeOrder({ ...who, email: who.email.trim(), ...pickup, lines })
    setSending(false)
    setNow(parisNow())
    if (result.ok) {
      setPlaced(result.order)
      setLines([])
      setChosen(null)
      setError('')
      setStep('done')
    } else setError({ invalid: booking.invalid, unavailable: order.timeGone, soldout: order.removeSoldOut, paused: order.paused, minimum: problem, changed: order.changed, network: order.failed }[result.reason])
  }

  const pickupRow = pickup && (
    <p className="flex items-center gap-x-3">
      <Icon name="clock" />
      <span>{order.pickup} : <span className="tabular-nums">{pickupLabel(pickup, now.date)}</span></span>
      <button type="button" onClick={() => setDialog('pickup')} aria-label={`${order.change} : ${order.pickup}`} className={link}>{order.change}</button>
    </p>
  )
  const cartButton = count > 0 && step === 'menu' && (
    <button type="button" onClick={() => setDialog('cart')} className={`${solid} whitespace-nowrap max-md:h-14 max-md:w-full`}>
      {order.viewCart} ({count})<span className="tabular-nums">{euros(total)}</span>
    </button>
  )
  const title = 'text-[34px] leading-[1.1] uppercase outline-none md:text-[48px]'

  return (
    <>
      <main className="bg-paper pt-14 text-ink md:pt-16">
        <p className="flex flex-wrap items-center justify-center gap-x-4 bg-mist px-5 py-1 text-center text-sm">
          <span>{order.demo} <PhoneLink /></span>
          {/* la gestion n'est liée que dans la démo, jamais depuis un site en ligne */}
          {import.meta.env.VITE_BOOKING === 'demo' && <a href="/gestion/#commandes" target="_blank" className={link}>{booking.toStaff}&nbsp;<span aria-hidden="true">↗</span><span className="sr-only"> (nouvel onglet)</span></a>}
        </p>

        {step === 'menu' && (
          <>
            <img src="/photos/terrasse-soir.webp" alt="" className="h-44 w-full object-cover object-[50%_12%] md:h-80" />
            <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-6 md:pt-10">
              <h1 ref={heading} tabIndex={-1} className={title}>{order.title}</h1>
              <p className="mt-3">{order.text}</p>
              {closed ? (
                <p role="status" className="mt-5 border border-ink px-4 py-3">{state.paused ? order.paused : order.noPickup} <PhoneLink /></p>
              ) : (
                <>
                  <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
                    <span className="flex items-center gap-2">{closedNow ? <strong>{closedNow}</strong> : <><span aria-hidden="true" className="size-2.5 rounded-full bg-cobalt" />{order.open}</>}</span>
                    {state.settings.minimum > 0 && <span className="tabular-nums">{order.minimum(euros(state.settings.minimum * 100))}</span>}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-10">
                    {pickupRow}
                    <p className="flex min-h-11 items-center gap-3"><Icon name="pin" />{invitation.address.street}, {invitation.address.city}</p>
                  </div>
                  <p role="status" className="font-bold empty:hidden">{timeGone ? order.timeGone : ''}</p>
                </>
              )}
            </div>
            <Tabs action={cartButton} />
            <div className="mx-auto max-w-[1440px] px-4 pt-4 pb-24 md:px-6">
              {takeaway.map((s) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titre`} className="scroll-mt-12 pt-10">
                  <h2 id={`${s.id}-titre`} className="text-[26px] leading-tight uppercase md:text-[32px]">{s.label}</h2>
                  <ul className="mt-5 grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
                    {s.items.map((item) => {
                      const at = plainIndex(item.id)
                      return (
                        <DishTile
                          key={item.id}
                          item={item}
                          count={cartCount(lines.filter((l) => l.item === item.id))}
                          plain={at < 0 ? 0 : lines[at].qty}
                          soldOut={state.soldOut.includes(item.id)}
                          closed={closed}
                          onOpen={() => setDialog({ item })}
                          onQty={(qty) => (at < 0 ? setLines(addLine(lines, { item: item.id, choices: [], note: '', qty })) : setQty(at, qty))}
                        />
                      )
                    })}
                  </ul>
                </section>
              ))}
              {credits.length > 0 && <p className="mt-12 text-xs leading-relaxed text-ink-soft">{order.credits} {credits.map((i, n) => <Fragment key={i.id}>{n > 0 && ', '}{i.name}, <Credit photo={i.photo!} /></Fragment>)}.</p>}
            </div>
            {cartButton && <div className="sticky bottom-0 z-30 border-t border-ink/20 bg-paper p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">{cartButton}</div>}
          </>
        )}

        {step === 'details' && (
          <form onSubmit={submit} className="mx-auto min-h-[46rem] max-w-xl px-6 pt-12 pb-20 md:pt-20">
            <h1 ref={heading} tabIndex={-1} className={title}>{order.detailsTitle}</h1>
            <p role="alert" className="mt-6 border border-ink px-4 py-3 empty:hidden">{error || (timeGone ? order.timeGone : '')}</p>
            <div className="mt-6">{pickupRow ?? <p>{order.noPickup} <PhoneLink /></p>}</div>
            <div className="mt-5 grid gap-6">
              <Field label={booking.name}><input value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} required maxLength={80} autoComplete="name" className={fieldClass} /></Field>
              <Field label={booking.phone}><input type="tel" value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} required maxLength={24} autoComplete="tel" className={fieldClass} /></Field>
              <Field label={booking.email}><input type="email" value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} required maxLength={254} autoComplete="email" className={fieldClass} /></Field>
            </div>
            <p className="mt-4 text-sm">{order.privacy}</p>
            <p className="mt-8 flex justify-between border-t border-ink pt-4 text-xl"><span>{order.total}</span><span className="tabular-nums">{euros(total)}</span></p>
            <p className="mt-1 text-sm">{order.payOnSite}</p>
            <button type="submit" disabled={sending || !!problem || count === 0} className={`${solid} mt-6 w-full`}>{order.submit}<span aria-hidden="true">→</span></button>
            <p className="mt-3 font-bold empty:hidden">{problem}</p>
            <button type="button" onClick={() => { setError(''); setStep('menu'); setDialog('cart') }} className={`${link} mt-2`}>{order.back}</button>
          </form>
        )}

        {step === 'done' && placed && (
          <div className="mx-auto min-h-[46rem] max-w-xl px-6 pt-12 pb-20 md:pt-20">
            <h1 ref={heading} tabIndex={-1} className={title}>{order.doneTitle}</h1>
            <div className="mt-8 bg-cobalt p-6 text-paper">
              <p>{order.number(placed.number)}, {placed.name}</p>
              <p className="mt-4 font-display text-6xl font-light tabular-nums">{fmt(placed.time)}</p>
              <p className="mt-2 first-letter:uppercase">{pickupLabel(placed, now.date).split(',')[0]}, {invitation.address.street}</p>
              <p role="status" className="mt-5 border-t border-paper/60 pt-4 text-xl">{order.status[progress ?? placed.status]}</p>
            </div>
            <ul className="mt-6">
              {placed.lines.map((l, i) => (
                <li key={i} className="flex justify-between gap-4 border-b border-ink/20 py-3">
                  <span>{l.qty} × {l.name}{l.choices.length > 0 && <span className="block text-sm text-ink-soft">{l.choices.join(', ')}</span>}{l.note && <span className="block text-sm break-words text-ink-soft">« {l.note} »</span>}</span>
                  <span className="whitespace-nowrap tabular-nums">{euros(l.unit * l.qty)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex justify-between text-xl"><span>{order.total}</span><span className="tabular-nums">{euros(placed.total)}</span></p>
            <p className="mt-1 text-sm">{order.payOnSite}</p>
            {placed.email && <p className="mt-6 break-words">{booking.mailTo(placed.email)}</p>}
            <p className={placed.email ? 'mt-2' : 'mt-6'}>{order.problem} <PhoneLink /></p>
            <button type="button" onClick={() => { setPlaced(null); setStep('menu') }} className={`${borderedInk} mt-6`}>{order.another}<span aria-hidden="true">→</span></button>
          </div>
        )}
      </main>

      {dialog === 'cart' && (
        <CartPanel
          lines={lines}
          soldOut={state.soldOut}
          pickup={pickupRow}
          problem={problem}
          onQty={setQty}
          onEdit={(index) => {
            const item = findItem(takeaway, lines[index].item)
            if (item) setDialog({ item, index })
          }}
          onCheckout={() => { setDialog(null); setStep('details') }}
          onClose={() => setDialog((d) => (d === 'cart' ? null : d))}
        />
      )}
      {dialog === 'pickup' && first && <PickupDialog state={state} now={now} first={first} chosen={kept} onSave={(p) => { setChosen(p); setError(''); setDialog(null) }} onClose={() => setDialog((d) => (d === 'pickup' ? null : d))} />}
      {dialog && typeof dialog === 'object' && (
        <DishDialog
          item={dialog.item}
          line={dialog.index === undefined ? undefined : lines[dialog.index]}
          onSave={(line) => {
            const editing = dialog.index
            setLines(addLine(editing === undefined ? lines : lines.filter((_, i) => i !== editing), line))
            setDialog(editing === undefined ? null : 'cart')
          }}
          onClose={() => setDialog((d) => (d && typeof d === 'object' ? (d.index === undefined ? null : 'cart') : d))}
        />
      )}
    </>
  )
}
