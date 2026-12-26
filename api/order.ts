import type { PoolClient } from 'pg'
import { loadShop, tooMany, transaction } from '../server/db.ts'
import { mailReady } from '../server/mail.ts'
import { correctAddress, enqueueFromSite, later, type Queued, sendFromSite } from '../server/outbox.ts'
import { day, email, json, readBody, Refused, text, uuid, visitor, whole } from '../server/http.ts'
import { siteHandler } from '../server/site.ts'
import { hours } from '../src/data/hours.ts'
import { takeaway } from '../src/data/takeaway.ts'
import { parisNow } from '../src/lib/booking.ts'
import { cartTotal, checkOrder, type Line, MAX_LINES, MAX_QTY, NOTE_MAX, type OrderStatus, placedTotal, placeLines, type ShopState, validLine } from '../src/lib/order.ts'

type Progress = { number: number; status: OrderStatus; date: string; time: number }

/** Retraits pris, pause, plats épuisés : rien de personnel. */
async function shop(db: PoolClient, from: string): Promise<ShopState> {
  const { rows } = await db.query<{ date: string; time: number }>('select date::text, time from pickups where date >= $1', [from])
  return { ...(await loadShop(db, from)), orders: rows.map((r) => ({ ...r, status: 'new' })) }
}
const progress = async (db: PoolClient, id: string) =>
  (await db.query<Progress>('select number, status, date::text, time from order_progress($1)', [id])).rows[0] ?? null

function lines(v: unknown): Line[] {
  if (!Array.isArray(v) || v.length < 1 || v.length > MAX_LINES) throw new Refused(400, 'invalid')
  return v.map((l: unknown) => {
    if (!l || typeof l !== 'object') throw new Refused(400, 'invalid')
    const { item, choices, note, qty } = l as Record<string, unknown>
    if (!Array.isArray(choices) || choices.length > 10) throw new Refused(400, 'invalid')
    return { item: text(item, 200), choices: choices.map((c) => whole(c, 0, 99)), note: text(note, NOTE_MAX), qty: whole(qty, 1, MAX_QTY) }
  })
}

/** La boutique et, avec `?id=`, où en est cette commande. */
export const GET = siteHandler(async (request) => {
  const id = new URL(request.url).searchParams.get('id')
  const known = id === null ? null : uuid(id)
  return json(await transaction(async (db) => ({ state: await shop(db, parisNow().date), progress: known && (await progress(db, known)) })))
})

/** Commande : prix repris de la carte du serveur, contrôles refaits sous le verrou du jour. */
export const POST = siteHandler(async (request) => {
  const body = await readBody(request, 20_000)
  const id = uuid(body.id)
  const v = (body.details ?? {}) as Record<string, unknown>
  const d = { date: day(v.date), time: whole(v.time, 0, 1439), name: text(v.name, 80), phone: text(v.phone, 24), email: email(v.email), lines: lines(v.lines) }
  if (await tooMany(visitor(request, 'order'), 10, 60)) throw new Refused(429, 'busy')
  // page ouverte avant un changement de carte : le client doit revoir son panier, jamais payer un autre prix que celui affiché
  if (!d.lines.every((l) => validLine(takeaway, l)) || cartTotal(takeaway, d.lines) !== body.total) throw new Refused(409, 'changed')
  const placed = placeLines(takeaway, d.lines)
  const total = placedTotal(placed)
  let mails: Queued[] = []
  const ref = { order: id }
  const result = await transaction(async (db) => {
    const now = parisNow()
    // la même commande renvoyée après une coupure : même réponse, pas de doublon
    const { rows } = await db.query<{ same: boolean | null }>('select same_order($1, $2, $3, $4) as same', [id, d.name, d.phone, JSON.stringify(placed)])
    if (rows[0].same === false) throw new Refused(400, 'invalid')
    if (rows[0].same === null) {
      const reason = checkOrder(await shop(db, now.date), takeaway, hours, d, now)
      if (reason) throw new Refused(reason === 'invalid' ? 400 : 409, reason)
      await db.query('insert into orders (id, date, time, name, phone, email, lines, total) values ($1, $2, $3, $4, $5, $6, $7, $8)', [id, d.date, d.time, d.name, d.phone, d.email, JSON.stringify(placed), total])
      mails = await enqueueFromSite(db, 'ordered', 'house-ordered', ref, d.email)
    } else mails = await correctAddress(db, id, 'ordered', ref, d.email)
    // `mail` : un e-mail part, la page l'annonce
    return { progress: await progress(db, id), state: await shop(db, now.date), mail: mailReady() && (rows[0].same === true || mails.some((m) => m.kind === 'ordered')) }
  }, d.date, 'orders')
  if (result.progress) later(sendFromSite(mails, { ...d, number: result.progress.number, lines: placed, total }))
  return json(result)
})
