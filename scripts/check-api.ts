// Vérification du serveur de réservation sur une VRAIE base Postgres vide et jetable (les tables y sont effacées) :
// TEST_DATABASE_URL=postgres://… node --experimental-strip-types scripts/check-api.ts
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { mock } from 'node:test'
import { Pool } from 'pg'
import * as booking from '../api/booking.ts'
import * as order from '../api/order.ts'
import * as customers from '../gestion/api/customers.ts'
import * as history from '../gestion/api/history.ts'
import * as orders from '../gestion/api/orders.ts'
import * as printer from '../gestion/api/printer.ts'
import * as reminders from '../gestion/api/reminders.ts'
import * as session from '../gestion/api/session.ts'
import * as staff from '../gestion/api/staff.ts'
import { compose } from '../server/mail.ts'
import { hours, orderDefaults } from '../src/data/hours.ts'
import { takeaway } from '../src/data/takeaway.ts'
import { addDays, type BookingState, type Details, nextFreeDay, parisNow } from '../src/lib/booking.ts'
import { type Contact, type Customer, customerKey, type CustomerVisits } from '../src/lib/customers.ts'
import type { HistoryPage } from '../src/lib/history.ts'
import { cartTotal, firstPickup, type Line, type OrderState, pickupTimes } from '../src/lib/order.ts'

const url = process.env.TEST_DATABASE_URL
// jamais la base du restaurant : seulement une base locale
assert.ok(url && ['localhost', '127.0.0.1'].includes(new URL(url).hostname), 'TEST_DATABASE_URL doit viser une base locale')
Object.assign(process.env, { STAFF_PASSWORD: 'mot de passe de test', SESSION_SECRET: 's'.repeat(40) })

const db = new Pool({ connectionString: url })
await db.query('drop view if exists occupancy, pickups; drop table if exists customers, tickets, printer, emails, reservations, closures, settings, attempts, orders, order_settings, sold_out')
const schema = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8')
await db.query(schema)
await db.query(schema) // rejouable

await db.query(`alter role hirondelle_site password 'site-local'; alter role hirondelle_gestion password 'gestion-local'`)
const as = (role: string, password: string) => Object.assign(new URL(url), { username: role, password }).href
const urls = { site: as('hirondelle_site', 'site-local'), gestion: as('hirondelle_gestion', 'gestion-local') }
/** Chaque projet n'a que son propre accès : on bascule comme si l'on changeait de serveur. */
const on = (side: keyof typeof urls) => (process.env.DATABASE_URL = urls[side])

// ce que chaque accès peut faire dans la base, même si son serveur était compromis
const denied = async (side: keyof typeof urls, sql: string) => {
  const pool = new Pool({ connectionString: urls[side] })
  await assert.rejects(pool.query(sql), /permission denied|must be owner/, `${side} : ${sql}`)
  await pool.end()
}
for (const sql of ['select name from reservations', 'select * from reservations', "update reservations set status = 'cancelled'", 'delete from reservations', 'select * from attempts', 'delete from attempts', 'update settings set seats = 1', `insert into closures values ('2030-01-01', 'soir')`, `insert into reservations (id, date, time, party, name, source) values (gen_random_uuid(), '2030-01-01', 1200, 2, 'x', 'telephone')`, 'drop table reservations', 'set role hirondelle_gestion', 'select * from orders', 'select phone from orders', 'select email from orders', 'select email from reservations', 'select * from emails', 'select * from customers', 'delete from emails', 'select * from tickets', 'insert into printer default values', "update emails set status = 'sent'", "update orders set status = 'ready'", 'delete from orders', 'update order_settings set paused = true', 'delete from sold_out', `insert into orders (id, date, time, name, phone, lines, total, status) values (gen_random_uuid(), '2030-01-01', 1200, 'x', '', '[1]', 1, 'collected')`]) await denied('site', sql)
for (const sql of ['delete from reservations', 'select * from attempts', 'drop table reservations', 'delete from orders', 'update orders set total = 0']) await denied('gestion', sql)

const HOST = 'test.local'
let ip = 0
const req = (method: string, body?: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://${HOST}/api/x`, { method, body: body === undefined ? undefined : JSON.stringify(body), headers: { host: HOST, origin: `https://${HOST}`, 'content-type': 'application/json', 'x-real-ip': `10.0.0.${++ip}`, ...headers } })
type Answer = { error?: string; state: BookingState; reservation: { id: string } }
const read = async (r: Response) => ({ status: r.status, body: (await r.json()) as Answer & BookingState })

const now = parisNow()
const empty: BookingState = { reservations: [], closures: [], settings: { seats: 24, duration: 90, lastArrival: 45, maxParty: 8, notice: 30 } }
const date = nextFreeDay(empty, hours, addDays(now.date, 1), 2, now)!
let box = 0 // une adresse par demande : la limite par destinataire a son propre essai
const d = (more: Partial<Details> = {}): Details => ({ date, time: 1200, party: 4, name: 'Exemple Test', phone: '06 39 98 00 01', email: `essai${++box}@exemple.fr`, note: 'secret', ...more })
const book = async (details: unknown, id: unknown = randomUUID(), headers = {}) => {
  on('site')
  return read(await booking.POST(req('POST', { id, details }, headers)))
}

// 40 clients demandent en même temps 4 couverts à 20h00 : 24 places, donc 6 tables, pas une de plus
const rush = await Promise.all(Array.from({ length: 40 }, () => book(d())))
assert.equal(rush.filter((r) => r.status === 200).length, 6)
assert.equal(rush.filter((r) => r.status === 409 && r.body.error === 'unavailable').length, 34)

// la même demande renvoyée (coupure réseau) n'ajoute rien ; un identifiant volé ne montre rien
const id = randomUUID()
const lunch = d({ time: 750, party: 2 })
const twice = await Promise.all([book(lunch, id), book(lunch, id), book(lunch, id)])
assert.deepEqual(twice.map((r) => r.status), [200, 200, 200])
assert.equal((await db.query('select 1 from reservations where id = $1', [id])).rowCount, 1)
assert.equal((await book(d({ time: 750, party: 2, name: 'Autre' }), id)).status, 400)

on('site')
// côté client : aucune donnée personnelle
const open = await booking.GET(req('GET'))
const seen = await open.text()
assert.ok(!/Exemple|0639|06 39|exemple\.fr|secret/.test(seen) && seen.includes('"party":24'))

// demandes invalides
for (const bad of [d({ name: ' ' }), d({ phone: '0' }), d({ email: '' }), d({ email: 'a@b' }), d({ email: 'a@b.fr, c@d.fr' }), d({ party: 9 }), d({ party: 1.5 }), d({ date: '2026-02-31' }), d({ name: 'x'.repeat(81) }), null, 'x']) assert.equal((await book(bad)).status, 400)
assert.equal((await book(d({ time: 1207 }))).status, 409)
assert.equal((await book(d({ date: addDays(now.date, -1) }))).status, 409)
assert.equal((await book(d({ time: 750, name: "O'Brien'); drop table reservations;--" }))).status, 200)
assert.equal((await book(d(), 'pas-un-uuid')).status, 400)
assert.equal((await book(d(), randomUUID(), { origin: 'https://ailleurs.example' })).status, 403)
assert.equal((await booking.POST(req('POST', {}, { 'content-type': 'text/plain' }))).status, 415)

// un visiteur est arrêté après 10 demandes dans l'heure
const flood = []
for (let i = 0; i < 12; i++) flood.push((await book(d(), randomUUID(), { 'x-real-ip': '9.9.9.9' })).status)
assert.deepEqual(flood.slice(-2), [429, 429])
assert.equal((await db.query(`select 1 from attempts where key like '%9.9.9.9%'`)).rowCount, 0)

on('gestion')
// la maison : rien sans connexion, ni avec un jeton faux ou expiré
assert.equal((await staff.GET(req('GET'))).status, 401)
assert.equal((await staff.POST(req('POST', { action: 'status' }))).status, 401)
assert.equal((await staff.GET(req('GET', undefined, { cookie: `__Host-gestion=${Date.now() + 1e9}.${'0'.repeat(64)}` }))).status, 401)
assert.equal((await session.POST(req('POST', { password: 'faux' }))).status, 401)
const logged = await session.POST(req('POST', { password: 'mot de passe de test' }))
const setCookie = logged.headers.get('set-cookie')!
assert.ok(logged.status === 200 && /HttpOnly; Secure; SameSite=Strict/.test(setCookie))
const cookie = { cookie: setCookie.split(';')[0] }
assert.equal((await staff.GET(req('GET', undefined, { cookie: cookie.cookie.replace(/=\d/, '=9') }))).status, 401)
const act = async (body: unknown) => {
  on('gestion')
  return read(await staff.POST(req('POST', body, cookie)))
}
const agenda = (await read(await staff.GET(req('GET', undefined, cookie)))).body.state
assert.ok(agenda.reservations.some((r) => r.phone === '06 39 98 00 01' && r.date === date && r.time === 1200))
for (let i = 0; i < 10; i++) await session.POST(req('POST', { password: 'faux' }, { 'x-real-ip': '8.8.8.8' }))
assert.equal((await session.POST(req('POST', { password: 'mot de passe de test' }, { 'x-real-ip': '8.8.8.8' }))).status, 429)

// annuler libère la place, la maison peut dépasser la capacité, fermer un service, régler
const evening = agenda.reservations.filter((r) => r.time === 1200)
assert.equal((await book(d())).status, 409)
assert.equal((await act({ action: 'status', id: evening[0].id, date, status: 'cancelled' })).status, 200)
assert.equal((await book(d())).status, 200)
assert.equal((await act({ action: 'add', id: randomUUID(), details: d({ party: 12, phone: '' }) })).status, 200)
const edited = await act({ action: 'edit', id: evening[1].id, details: d({ party: 3, name: 'Modifiée' }) })
assert.equal(edited.body.state.reservations.find((r) => r.id === evening[1].id)?.name, 'Modifiée')
assert.equal((await act({ action: 'edit', id: randomUUID(), details: d() })).status, 404)
// client de passage : à table tout de suite, une seule fois même renvoyé ; retard : l'heure change, rien d'autre
const walkIn = randomUUID()
for (let i = 0; i < 2; i++) await act({ action: 'add', id: walkIn, details: d({ party: 1, name: 'Sans réservation', phone: '', email: '' }), seated: true })
const moved = (await act({ action: 'move', id: walkIn, date, time: 1230 })).body.state.reservations.filter((r) => r.id === walkIn)
assert.deepEqual(moved.map((r) => [r.status, r.time, r.party, r.name]), [['seated', 1230, 1, 'Sans réservation']])
await act({ action: 'status', id: walkIn, date, status: 'cancelled' })
assert.equal((await act({ action: 'move', id: randomUUID(), date, time: 1230 })).status, 404)
assert.equal((await act({ action: 'move', id: walkIn, date, time: 1440 })).status, 400)
assert.equal((await act({ action: 'closed', date, service: 'midi', closed: true })).status, 200)
assert.equal((await book(d({ time: 780, party: 1 }))).status, 409)
assert.deepEqual((await act({ action: 'closed', date, service: 'midi', closed: false })).body.state.closures, [])
const settings = { seats: 100, duration: 90, lastArrival: 45, maxParty: 5, notice: 30 }
assert.deepEqual((await act({ action: 'settings', settings })).body.state.settings, settings)
assert.equal((await book(d({ party: 6 }))).status, 400)
assert.equal((await act({ action: 'settings', settings: { ...settings, seats: 0 } })).status, 400)
assert.equal((await act({ action: 'supprimer' })).status, 400)

// --- commandes à emporter
const items = takeaway.flatMap((x) => x.items)
const mapo: Line = { item: items.find((i) => i.name === 'Mapo Tofu')!.id, choices: [], note: '', qty: 2 }
const menu: Line = { item: items.find((i) => i.courses.length > 0)!.id, choices: [0, 3, 0], note: 'Sans coriandre', qty: 1 }
type ShopAnswer = { error?: string; state: OrderState; progress: { number: number; status: string; date: string; time: number } | null }
const readShop = async (r: Response) => ({ status: r.status, body: (await r.json()) as ShopAnswer })
const later = { date: addDays(now.date, 1), min: 0 }
const pickup = firstPickup({ orders: [], paused: false, soldOut: [], closures: [], settings: orderDefaults }, hours, later)!
const cart = (more = {}) => ({ ...pickup, name: 'Client Essai', phone: '06 39 98 00 02', email: `essai${++box}@exemple.fr`, lines: [mapo, menu], ...more })
const buy = async (details: { lines?: unknown } = cart(), oid: string = randomUUID(), total: unknown = Array.isArray(details.lines) ? cartTotal(takeaway, details.lines as Line[]) : 0, headers = {}) => {
  on('site')
  return readShop(await order.POST(req('POST', { id: oid, details, total }, headers)))
}
const track = async (oid: string) => {
  on('site')
  return readShop(await order.GET(new Request(`https://${HOST}/api/order?id=${oid}`)))
}
const manage = async (body: unknown) => {
  on('gestion')
  return readShop(await orders.POST(req('POST', body, cookie)))
}

// 20 clients visent le même quart d'heure : 4 commandes, pas une de plus, et 4 numéros différents
const rushed = await Promise.all(Array.from({ length: 20 }, () => buy()))
const won = rushed.filter((r) => r.status === 200)
assert.equal(won.length, orderDefaults.perSlot)
assert.equal(new Set(won.map((r) => r.body.progress!.number)).size, won.length)
assert.ok(rushed.filter((r) => r.status !== 200).every((r) => r.status === 409 && r.body.error === 'unavailable'))
const nextTime = pickupTimes({ orders: [], paused: false, soldOut: [], closures: [], settings: orderDefaults }, hours, pickup.date, later)[1]

// renvoyée après une coupure, même avec une autre heure : la première compte, une seule fois
const oid = randomUUID()
const first = await buy(cart({ time: nextTime }), oid)
const again = await Promise.all([buy(cart({ time: nextTime }), oid), buy(cart({ time: nextTime + 15 }), oid)])
assert.ok(first.status === 200 && again.every((r) => r.status === 200 && r.body.progress!.number === first.body.progress!.number && r.body.progress!.time === nextTime))
assert.equal((await buy(cart({ time: nextTime, name: 'Autre' }), oid)).status, 400)

// le prix vient du serveur : page périmée ou prix trafiqué, refusé
const saved = (await db.query<{ total: number; lines: { unit: number; choices: string[]; cn?: string }[] }>('select total, lines from orders where id = $1', [oid])).rows[0]
assert.ok(saved.total === 2 * 1450 + 2290 && saved.lines[0].unit === 1450 && saved.lines[0].cn === '麻婆豆腐' && saved.lines[1].choices.length === 3)
assert.equal((await buy(cart({ time: nextTime }), randomUUID(), 1)).body.error, 'changed')
assert.equal((await buy(cart({ lines: [{ ...mapo, item: 'plat-disparu' }] }))).body.error, 'changed')
for (const bad of [cart({ lines: [] }), cart({ lines: 'x' }), cart({ lines: [{ ...mapo, qty: 0 }] }), cart({ lines: [{ ...mapo, qty: 1.5 }] }), cart({ lines: [{ ...mapo, note: 'x'.repeat(201) }] }), cart({ lines: Array(41).fill(mapo) }), cart({ phone: '1' }), cart({ email: '' }), cart({ name: ' ' }), cart({ date: 'demain' })]) assert.equal((await buy(bad)).status, 400)
assert.equal((await buy(cart(), randomUUID(), undefined, { origin: 'https://ailleurs.example' })).status, 403)
const spam = []
for (let i = 0; i < 11; i++) spam.push((await buy(cart(), randomUUID(), undefined, { 'x-real-ip': '7.7.7.7' })).status)
assert.equal(spam.at(-1), 429)

// côté client : rien de personnel, ni dans la boutique ni dans le suivi
const followed = await track(oid)
assert.equal(followed.body.progress?.status, 'new')
assert.ok(!/Client|0639|06 39|exemple\.fr|coriandre|麻婆/.test(JSON.stringify(followed.body)))
assert.equal((await track(randomUUID())).body.progress, null)
assert.equal((await track('1')).status, 400)

// la maison : connexion exigée, puis tout ce qu'elle fait se voit côté client
on('gestion')
assert.equal((await orders.GET(req('GET'))).status, 401)
assert.equal((await orders.POST(req('POST', { action: 'paused', paused: true }))).status, 401)
const list = (await readShop(await orders.GET(req('GET', undefined, cookie)))).body.state.orders
assert.ok(list.length === 5 && list.some((o) => o.id === oid && o.phone === '06 39 98 00 02' && o.lines[1].note === 'Sans coriandre'))
assert.equal((await manage({ action: 'status', id: oid, status: 'preparing' })).status, 200)
assert.equal((await track(oid)).body.progress?.status, 'preparing')
assert.equal((await manage({ action: 'status', id: randomUUID(), status: 'ready' })).status, 404)
assert.equal((await manage({ action: 'status', id: oid, status: 'perdue' })).status, 400)
await manage({ action: 'soldout', item: mapo.item, soldOut: true })
assert.equal((await buy(cart({ time: nextTime }))).body.error, 'soldout')
assert.deepEqual((await manage({ action: 'soldout', item: mapo.item, soldOut: false })).body.state.soldOut, [])
assert.equal((await manage({ action: 'soldout', item: 'x', soldOut: true })).status, 400)
// service fermé par la maison : plus de Click & Collect à cette heure-là, et la boutique le sait
const service = nextTime < 16 * 60 ? 'midi' : 'soir'
await act({ action: 'closed', date: pickup.date, service, closed: true })
assert.equal((await buy(cart({ time: nextTime }))).body.error, 'unavailable')
on('site')
assert.deepEqual((await readShop(await order.GET(req('GET')))).body.state.closures, [`${pickup.date}:${service}`])
await act({ action: 'closed', date: pickup.date, service, closed: false })
await manage({ action: 'paused', paused: true })
assert.equal((await buy(cart({ time: nextTime }))).body.error, 'paused')
const rules = { prep: 20, perSlot: 1, minimum: 60 }
const ruled = (await manage({ action: 'settings', settings: rules })).body.state
assert.ok(ruled.paused) // changer un réglage ne rouvre pas les commandes
assert.deepEqual(ruled.settings, rules)
await manage({ action: 'paused', paused: false })
assert.equal((await buy(cart({ time: nextTime }))).body.error, 'minimum')
await manage({ action: 'settings', settings: { ...rules, minimum: 0 } })
assert.equal((await buy(cart({ time: nextTime }))).body.error, 'unavailable')
await manage({ action: 'status', id: oid, status: 'cancelled' }) // annuler rend le créneau
assert.equal((await buy(cart({ time: nextTime }))).status, 200)
assert.equal((await manage({ action: 'settings', settings: { ...rules, prep: 1 } })).status, 400)
// remise hier, elle quitte l'écran ; oubliée hier, elle y reste
await db.query(`update orders set date = date - 30, status = 'collected' where id = $1`, [oid])
const lost = won[0].body.progress!.number
await db.query('update orders set date = date - 30 where number = $1', [lost])
on('gestion')
const seenNow = (await readShop(await orders.GET(req('GET', undefined, cookie)))).body.state.orders
assert.ok(!seenNow.some((o) => o.id === oid) && seenNow.some((o) => o.number === lost))

// --- e-mails : Brevo est simulé, aucun message ne sort d'ici
assert.equal((await db.query('select 1 from emails')).rowCount, 0) // sans clé : rien n'est inscrit, et tout ce qui précède a marché
type Sent = { sender: { email: string }; to: { email: string }[]; replyTo?: { email: string }; subject: string; htmlContent: string; textContent: string; headers: { IdempotencyKey: string } }
let sent: Sent[] = []
let brevo = 201
let refusal = 'invalid_parameter'
let slow: Promise<void> | null = null // Brevo met du temps à répondre
globalThis.fetch = async (url, init) => {
  assert.equal(String(url), 'https://api.brevo.com/v3/smtp/email')
  assert.equal(new Headers(init?.headers).get('api-key'), 'cle-de-test')
  await slow
  if (brevo === 0) throw new TypeError('fetch failed')
  if (brevo === 201) sent.push(JSON.parse(String(init?.body)) as Sent)
  return Response.json(brevo === 201 ? { messageId: 'x' } : { code: refusal, message: 'x' }, { status: brevo })
}
Object.assign(process.env, { BREVO_API_KEY: 'cle-de-test', MAIL_FROM: 'envoi@exemple.fr', MAIL_HOUSE: 'maison@exemple.fr', CRON_SECRET: 'c'.repeat(32) })
await db.query('delete from orders; delete from reservations; delete from attempts; delete from settings; delete from order_settings')
const queue = async () => (await db.query<{ kind: string; status: string; attempts: number; error: string }>('select kind, status, attempts, error from emails order by created_at, kind')).rows
/** L'envoi suit la réponse : on attend qu'il soit noté. */
const until = async (ok: () => Promise<boolean> | boolean) => {
  for (let i = 0; i < 100; i++) {
    if (await ok()) return
    await new Promise((r) => setTimeout(r, 20))
  }
  assert.fail(`e-mails : ${JSON.stringify(await queue())}`)
}
const settled = () => until(async () => (await queue()).every((m) => !['pending', 'sending'].includes(m.status)))
/** Le délai est passé, puis l'écran du restaurant se met à jour. L'erreur est effacée : la voir revenir dit que l'essai est fini. */
const due = async () => {
  await db.query(`update emails set next_at = now(), error = ''`)
  on('gestion')
  await orders.GET(req('GET', undefined, cookie))
}
const clear = async () => {
  sent = []
  await db.query('delete from emails')
}

// réservation : le client et la maison, une seule fois même si la demande est renvoyée
const mid = randomUUID()
const ask = d({ party: 2, name: '<b>Cliquez http://piege.example</b>' })
assert.equal((await book(ask, mid)).body.reservation.id, mid)
await settled()
assert.equal((await book(ask, mid)).status, 200)
assert.equal(sent.length, 2)
const toClient = sent.find((m) => m.to[0].email === ask.email)!
const toHouse = sent.find((m) => m.to[0].email === 'maison@exemple.fr')!
assert.ok(toClient.sender.email === 'envoi@exemple.fr' && toClient.htmlContent.includes('20h00') && toClient.textContent.includes('2 personnes'))
// rien de ce qu'un visiteur a tapé ne part vers une adresse qu'il a choisie ; la maison reçoit tout, neutralisé
assert.ok(!/piege|secret|06 39/.test(JSON.stringify(toClient)))
assert.ok(toHouse.replyTo?.email === ask.email && toHouse.textContent.includes('secret') && toHouse.htmlContent.includes('piege') && !toHouse.htmlContent.includes('<b>'))
assert.equal((await book(d({ party: 20 }))).status, 400) // refusée : aucun e-mail
assert.equal((await queue()).length, 2)

// Brevo en panne : la réservation passe, l'e-mail part au passage suivant
await clear()
brevo = 0
const lateId = randomUUID()
assert.equal((await book(d({ party: 2 }), lateId)).status, 200)
await new Promise((r) => setTimeout(r, 100))
assert.deepEqual((await queue()).map((m) => m.status), ['pending', 'pending'])
await due()
await until(async () => (await queue()).every((m) => m.attempts === 1 && m.error === 'TypeError'))
brevo = 201
on('gestion')
await orders.GET(req('GET', undefined, cookie)) // trop tôt pour réessayer
await new Promise((r) => setTimeout(r, 100))
assert.equal(sent.length, 0)
await Promise.all([due(), due(), due()]) // trois écrans ouverts : un seul envoi
await settled()
assert.equal(sent.length, 2)

// adresse refusée : la maison le voit sur la réservation ; clé refusée : on réessaie cinq fois
await clear()
brevo = 400
const wrongId = randomUUID()
await book(d({ party: 2 }), wrongId)
await due()
await settled()
on('gestion')
const flagged = (await read(await staff.GET(req('GET', undefined, cookie)))).body.state.reservations.filter((r) => r.mailFailed)
assert.deepEqual(flagged.map((r) => r.id), [wrongId])
assert.ok((await queue()).every((m) => m.error === '400 invalid_parameter'))
await clear()
brevo = 401
await book(d({ party: 2 }))
for (let i = 1; i <= 5; i++) {
  await due()
  await until(async () => (await queue()).every((m) => m.attempts === i && m.error !== '' && (i < 5 || m.status === 'failed')))
}
brevo = 201

// annuler puis « Défaire » : silence ; annuler pour de bon : le client est prévenu ; rétablir ensuite : aussi
await clear()
await act({ action: 'status', id: mid, date, status: 'cancelled' })
await act({ action: 'status', id: mid, date, status: 'confirmed' })
await due()
await settled()
assert.deepEqual([sent.length, (await queue())[0].status], [0, 'dropped'])
await act({ action: 'status', id: mid, date, status: 'cancelled' })
await due()
await settled()
await act({ action: 'status', id: mid, date, status: 'confirmed' })
await due()
await settled()
assert.deepEqual(sent.map((m) => /annulée|mise à jour/.exec(m.subject)?.[0]), ['annulée', 'mise à jour'])
// changer l'heure prévient (une fois, la dernière version) ; corriger la note, non ; sans adresse, rien
await clear()
await act({ action: 'edit', id: mid, details: { ...ask, note: 'autre' } })
assert.equal((await queue()).length, 0)
await act({ action: 'edit', id: mid, details: { ...ask, time: 1215 } })
await act({ action: 'edit', id: mid, details: { ...ask, time: 1230 } })
await act({ action: 'add', id: randomUUID(), details: d({ email: '', phone: '' }) })
await due()
await settled()
assert.ok(sent.length === 1 && sent[0].textContent.includes('20h30'))

// commande : reçue, prête (une seule fois), annulée ; la maison lit le chinois et la précision, pas le client
await clear()
const mailOrder = randomUUID()
assert.equal((await buy(cart(), mailOrder)).status, 200)
await settled()
const [forClient, forHouse] = ['essai', 'maison'].map((x) => sent.find((m) => m.to[0].email.startsWith(x))!)
assert.ok(forClient.textContent.includes('51,90') && !/coriandre|Client Essai/.test(JSON.stringify(forClient)))
assert.ok(forHouse.textContent.includes('麻婆豆腐') && forHouse.textContent.includes('Sans coriandre'))
sent = []
for (const status of ['ready', 'preparing', 'ready']) {
  await manage({ action: 'status', id: mailOrder, status })
  await due()
  await settled()
}
assert.deepEqual(sent.map((m) => m.subject.includes('est prête')), [true])
const readySent = async () => (await manage({ action: 'status', id: mailOrder, status: 'preparing' })).body.state.orders.find((o) => o.id === mailOrder)?.readySent
assert.equal(await readySent(), true) // revenue en arrière après l'e-mail : l'écran dit de prévenir le client
await db.query(`delete from emails where kind = 'ready'`)
sent = []
await manage({ action: 'status', id: mailOrder, status: 'ready' })
assert.equal(await readySent(), false) // dans les 20 s : rien ne part
await due()
await settled()
assert.deepEqual(sent.map((m) => m.subject), [])
await manage({ action: 'status', id: mailOrder, status: 'collected' })
await manage({ action: 'status', id: mailOrder, status: 'ready' }) // remise par erreur : elle est bien prête
await due()
await settled()
assert.deepEqual(sent.map((m) => m.subject.includes('est prête')), [true])
await manage({ action: 'status', id: mailOrder, status: 'cancelled' })
await due()
await settled()
assert.ok(sent.length === 2 && sent[1].subject.includes('annulée'))

// rappel de la veille : tâche planifiée protégée, une fois, jamais pour une réservation du jour même ou annulée
await clear()
await db.query('delete from reservations')
const remind = async (authorization: string) => {
  on('gestion')
  return (await reminders.GET(req('GET', undefined, { authorization }))).status
}
const old = [randomUUID(), randomUUID(), randomUUID(), randomUUID()]
for (const [i, more] of [`now() - interval '3 days', 'confirmed', 'veille@exemple.fr'`, `now(), 'confirmed', 'jour@exemple.fr'`, `now() - interval '3 days', 'cancelled', 'annule@exemple.fr'`, `now() - interval '3 days', 'confirmed', ''`].entries())
  await db.query(`insert into reservations (id, date, time, party, name, created_at, status, email) values ($1, $2, 1200, 2, 'x', ${more})`, [old[i], addDays(now.date, 1)])
for (const bad of ['', 'Bearer ', 'Bearer undefined', 'Bearer faux']) assert.equal(await remind(bad), 401)
// service fermé : pas de « À demain »
await db.query("insert into closures (date, service) values ($1, 'soir')", [addDays(now.date, 1)])
assert.equal(await remind(`Bearer ${process.env.CRON_SECRET}`), 200)
assert.equal(sent.length, 0)
await db.query('delete from closures')
assert.equal(await remind(`Bearer ${process.env.CRON_SECRET}`), 200)
assert.equal(await remind(`Bearer ${process.env.CRON_SECRET}`), 200)
assert.deepEqual(sent.map((m) => m.to[0].email), ['veille@exemple.fr'])
delete process.env.CRON_SECRET
assert.equal(await remind('Bearer undefined'), 401)

// rappel resté en attente jusqu'au lendemain : « À demain » serait faux, il est abandonné
await clear()
await db.query(`update reservations set date = $2, time = 1439 where id = $1`, [old[0], now.date])
await db.query(`insert into emails (id, kind, reservation) values (gen_random_uuid(), 'reminder', $1)`, [old[0]])
await due()
await settled()
assert.deepEqual([sent.length, (await queue())[0].status], [0, 'dropped'])

// réponse perdue, adresse corrigée, demande renvoyée : une seule réservation, une seule commande, la bonne adresse est écrite
for (const kind of ['reservation', 'commande']) {
  await clear()
  await db.query('delete from orders; delete from reservations; delete from attempts')
  brevo = kind === 'commande' ? 0 : 201 // à la commande, le premier e-mail n'a même pas pu partir
  const rid = randomUUID()
  const wrong = { email: 'fotue@exemple.fr' }
  const right = { email: 'juste@exemple.fr' }
  const again = kind === 'reservation' ? (x: object) => book({ ...ask, ...x }, rid) : (x: object) => buy(cart(x), rid)
  assert.equal((await again(wrong)).status, 200)
  await new Promise((r) => setTimeout(r, 100))
  brevo = 201
  assert.equal((await again(right)).status, 200)
  assert.equal((await again(right)).status, 200)
  await due()
  await settled()
  const table = kind === 'reservation' ? 'reservations' : 'orders'
  assert.deepEqual((await db.query(`select email from ${table}`)).rows, [right])
  assert.equal(sent.filter((m) => m.to[0].email === right.email).length, 1)
  assert.equal(sent.filter((m) => m.to[0].email === 'maison@exemple.fr').length, 1)
}

// rétablie PENDANT que l'annulation part : le client reçoit aussi la correction
await clear()
await db.query('delete from orders; delete from reservations; delete from attempts')
const race = randomUUID()
await book(ask, race)
await settled()
sent = []
await act({ action: 'status', id: race, date, status: 'cancelled' })
let release = () => {}
slow = new Promise((r) => (release = r))
await due()
await until(async () => (await queue()).some((m) => m.status === 'sending'))
await act({ action: 'status', id: race, date, status: 'confirmed' })
release()
slow = null
await until(() => sent.length === 1)
await due()
await settled()
assert.deepEqual(sent.map((m) => /annulée|mise à jour/.exec(m.subject)?.[0]), ['annulée', 'mise à jour'])

// adresse refusée puis corrigée par la maison : l'alerte s'efface
await clear()
brevo = 400
await act({ action: 'edit', id: race, details: { ...ask, email: 'fausse@exemple.fr' } })
await due()
await settled()
const alerted = async () => {
  on('gestion')
  return (await read(await staff.GET(req('GET', undefined, cookie)))).body.state.reservations.find((r) => r.id === race)?.mailFailed
}
assert.equal(await alerted(), true)
brevo = 201
await act({ action: 'edit', id: race, details: ask })
await due()
await settled()
assert.equal(await alerted(), false)

// déjà accepté par Brevo, réponse perdue : le second essai répond « doublon », c'est parti, pas un échec
await clear()
brevo = 400
refusal = 'duplicate_parameter'
await act({ action: 'edit', id: race, details: { ...ask, time: 1215 } })
await due()
await settled()
assert.equal((await queue())[0].status, 'sent')
brevo = 201

// vers une même adresse, 10 confirmations par jour au plus ; la demande passe quand même, la page n'annonce rien, et un refus ne compte pas
await clear()
await db.query('delete from reservations; delete from attempts')
const target = (i: number) => (i % 2 ? 'Cible@exemple.fr' : 'cible@exemple.fr')
for (let i = 0; i < 12; i++) assert.equal((await book(d({ time: 1207, email: target(i) }))).status, 409)
const told = []
for (let i = 0; i < 11; i++) {
  const r = await book(d({ party: 1, email: target(i) }))
  assert.equal(r.status, 200)
  told.push(!!(r.body.reservation as { email?: string }).email)
}
await settled()
assert.deepEqual([told.filter(Boolean).length, told.at(-1)], [10, false])
assert.equal(sent.filter((m) => /cible/i.test(m.to[0].email)).length, 10)
assert.equal((await db.query(`select 1 from attempts where key ilike '%cible%'`)).rowCount, 0)
// --- imprimante : Star et Epson simulées, à 12h30 le jour du retrait
const KEY = 'k'.repeat(32)
const at = async (time: string, run: () => Promise<void>) => {
  mock.timers.enable({ apis: ['Date'], now: new Date(`${pickup.date}T${time}Z`) })
  try {
    await run()
  } finally {
    mock.timers.reset()
  }
}
const noon = parisNow(new Date(`${pickup.date}T12:00Z`)).min === 840 ? '10:30' : '11:30' // 12h30 à Bordeaux, été comme hiver
const ask4 = (method: 'GET' | 'POST' | 'DELETE', query = '', body?: string, type = 'application/json', key = KEY) => {
  on('gestion')
  return printer[method](new Request(`https://${HOST}/api/printer?key=${key}${query}`, { method, body, headers: { host: HOST, 'content-type': type } }))
}
type Offer = { jobReady: boolean; jobToken?: string }
const poll = async (statusCode = '200%20OK') => (await (await ask4('POST', '', JSON.stringify({ statusCode }))).json()) as Offer
const fetchTicket = (t = '') => ask4('GET', `&type=image/png&mac=x&token=${t}`)
const confirm = (t = '', code = '200%20OK') => ask4('DELETE', `&token=${t}&code=${code}`)
const form = (data: Record<string, string>) => ask4('POST', '', new URLSearchParams(data).toString(), 'application/x-www-form-urlencoded').then((r) => r.text())
const tickets = async () => (await db.query<{ kind: string; status: string; attempts: number; unsure: boolean }>('select kind, status, attempts, unsure from tickets order by job')).rows
const states = async () => (await tickets()).map((t) => `${t.kind} ${t.status}`)
const soon = () => db.query(`update tickets set next_at = now() where status in ('pending', 'sending')`)
const place = async () => {
  const id = randomUUID()
  assert.equal((await buy(cart({ time: 795 }), id)).status, 200) // 13h15, encore libre à 12h30
  return id
}
const reset = async () => void (await db.query('delete from orders; delete from attempts; delete from printer'))
const screen = async () => {
  on('gestion')
  return (await readShop(await orders.GET(req('GET', undefined, cookie)))).body.state
}
await reset()
await db.query('delete from order_settings')
delete process.env.PRINTER_KEY
assert.equal((await ask4('POST', '', '{}')).status, 404)
assert.equal((await screen()).printer, undefined)
process.env.PRINTER_KEY = 'courte'
assert.equal((await ask4('POST', '', '{}', 'application/json', 'courte')).status, 404)
process.env.PRINTER_KEY = KEY
for (const m of ['GET', 'POST', 'DELETE'] as const) assert.equal((await ask4(m, '', m === 'POST' ? '{}' : undefined, 'application/json', 'fausse')).status, 401)
await place()
await place()
await at('02:00', async () => assert.deepEqual([await poll(), await form({ ConnectionType: 'GetRequest' })], [{ jobReady: false }, ''])) // la nuit : rien, et la base dort
assert.equal((await tickets()).length + (await db.query('select from printer')).rowCount!, 0)

await at(noon, async () => {
  // Star : proposé, pris, confirmé ; chacun une seule fois
  assert.equal((await screen()).printer, 'unknown')
  const [one, twin] = await Promise.all([poll(), poll()])
  assert.ok(one.jobReady && one.jobToken === twin.jobToken)
  const image = await fetchTicket(one.jobToken)
  const bytes = Buffer.from(await image.arrayBuffer())
  assert.ok(image.headers.get('content-type') === 'image/png' && bytes.toString('latin1', 1, 4) === 'PNG' && bytes.readUInt32BE(16) === 576)
  assert.equal((await fetchTicket(one.jobToken)).status, 200) // téléchargement coupé, redemandé
  const two = await poll()
  assert.notEqual(two.jobToken, one.jobToken)
  await confirm(one.jobToken)
  await fetchTicket(two.jobToken)
  await confirm(two.jobToken, '200') // certaines disent juste « 200 »
  assert.deepEqual(await poll(), { jobReady: false })
  assert.deepEqual(await states(), ['order printed', 'order printed'])
  assert.equal((await screen()).printer, 'ok')
  assert.equal((await fetchTicket(one.jobToken)).status, 404)
  assert.equal((await fetchTicket("t1a1' or 1=1")).status, 404)
  assert.equal((await ask4('POST', '', 'pas du json')).status, 400)

  // plus de papier : rien n'est proposé, l'écran le dit ; papier remis, le ticket sort sans mention « en double »
  await reset()
  await place()
  assert.deepEqual(await poll('410%20Out%20of%20Paper'), { jobReady: false })
  assert.equal((await screen()).printer, 'paper')
  const cut = await poll()
  await fetchTicket(cut.jobToken)
  await confirm(cut.jobToken, '410%20Out%20of%20Paper')
  assert.deepEqual(await poll(), { jobReady: false }) // courte attente
  await soon()
  const back = await poll()
  assert.notEqual(back.jobToken, cut.jobToken)
  await fetchTicket(back.jobToken)
  await confirm(cut.jobToken, '410') // vieille réponse : ignorée
  await confirm(back.jobToken)
  assert.deepEqual(await tickets(), [{ kind: 'order', status: 'printed', attempts: 2, unsure: false }])

  // sans réponse : il repart, marqué ; la réponse en retard du premier essai suffit alors
  await reset()
  const silent = await place()
  const lost1 = await poll()
  await fetchTicket(lost1.jobToken)
  assert.deepEqual(await poll(), { jobReady: false })
  await db.query(`update tickets set created_at = now() - interval '2 minutes'`)
  assert.equal((await screen()).orders.find((o) => o.id === silent)?.ticketLate, true)
  await soon()
  const lost2 = await poll()
  await fetchTicket(lost2.jobToken)
  assert.equal((await tickets())[0].unsure, true)
  await confirm(lost1.jobToken)
  assert.equal((await tickets())[0].status, 'printed')
  assert.equal((await screen()).orders.find((o) => o.id === silent)?.ticketLate, false)

  // annulée avant l'impression : rien ne sort ; rétablie : le ticket sort
  await reset()
  const undone = await place()
  const early = await poll()
  await manage({ action: 'status', id: undone, status: 'cancelled' })
  assert.equal((await fetchTicket(early.jobToken)).status, 404)
  assert.deepEqual(await poll(), { jobReady: false })
  await manage({ action: 'status', id: undone, status: 'new' })
  const again = await poll()
  await fetchTicket(again.jobToken)
  await confirm(again.jobToken)
  // annulée après : ticket « ANNULÉE », sauf si l'on défait ; rétablie ensuite : réimprimée ; et le bouton « Réimprimer »
  await manage({ action: 'status', id: undone, status: 'cancelled' })
  assert.deepEqual(await poll(), { jobReady: false }) // délai « Défaire »
  await manage({ action: 'status', id: undone, status: 'new' })
  await soon()
  assert.deepEqual(await poll(), { jobReady: false })
  assert.equal((await states()).at(-1), 'cancelled dropped')
  for (const step of [{ action: 'status', status: 'cancelled' }, { action: 'status', status: 'new' }, { action: 'reprint' }]) {
    assert.equal((await manage({ ...step, id: undone })).status, 200)
    await soon()
    const t = await poll()
    assert.equal((await fetchTicket(t.jobToken)).status, 200)
    await confirm(t.jobToken)
  }
  assert.deepEqual((await states()).slice(-3), ['cancelled printed', 'copy printed', 'copy printed'])
  assert.equal((await manage({ action: 'reprint', id: randomUUID() })).status, 404)

  // Epson : le ticket est dans la réponse ; échec puis succès, avec ou sans « URL Encode »
  await reset()
  await place()
  const xml = await form({ ConnectionType: 'GetRequest', ID: 'cuisine' })
  const name = /<printjobid>(t\d+a1)</.exec(xml)![1]
  const [, w, h, b64] = /<image width="(\d+)" height="(\d+)"[^>]*>([^<]+)</.exec(xml)!
  assert.equal(Buffer.from(b64, 'base64').length, (Number(w) / 8) * Number(h))
  assert.equal(await form({ ConnectionType: 'GetRequest' }), '')
  const answer = (id: string, success: boolean, code: string) => `<?xml version="1.0"?><PrintResponseInfo Version="2.00"><ePOSPrint><Parameter><devid>local_printer</devid><printjobid>${id}</printjobid></Parameter><PrintResponse><response success="${success}" code="${code}" status="0" battery="0" xmlns="x"/></PrintResponse></ePOSPrint></PrintResponseInfo>`
  await form({ ConnectionType: 'SetResponse', ResponseFile: answer(name, false, 'EPTR_REC_EMPTY') })
  assert.equal((await screen()).printer, 'paper')
  await soon()
  const retry = /<printjobid>(t\d+a2)</.exec(await form({ ConnectionType: 'GetRequest' }))![1]
  await form({ ConnectionType: 'SetResponse', ResponseFile: encodeURIComponent(answer(retry, true, '')) })
  assert.equal((await screen()).printer, 'ok')
  assert.deepEqual(await tickets(), [{ kind: 'order', status: 'printed', attempts: 2, unsure: false }])
  assert.equal(await form({ ConnectionType: 'SetStatus' }), '')
  await db.query(`update printer set seen_at = now() - interval '5 minutes'`)
  assert.equal((await screen()).printer, 'offline')
})
delete process.env.PRINTER_KEY

// chaque e-mail se compose, avec son sujet et sa version texte
for (const kind of ['booked', 'changed', 'cancelled', 'reminder', 'house-booked'] as const) assert.ok(compose(kind, d()).text.length > 80)

// chiffres et historique : comparés à la base, page par page
on('gestion')
type Past = { days: { date: string; orders: number; revenue: number; reservations: number; covers: number; noshow: number; cancelled: number }[]; rows: { id: string; name: string; number: number; date: string; status: string }[]; total: number; error?: string }
const past = async (body: unknown, headers: Record<string, string> = cookie) => {
  const r = await history.POST(req('POST', body, headers))
  return { status: r.status, body: (await r.json()) as Past }
}
assert.equal((await past({ view: 'days', from: now.date, to: now.date }, {})).status, 401)
const longAgo = addDays(now.date, -10)
await db.query(`insert into reservations (id, date, time, party, name, phone, status) select gen_random_uuid(), $1::date - (i % 3), 1200, 2, case when i = 7 then 'Zoé 100%_' else 'Passée ' || i end, '06 11 22 33 ' || lpad(i::text, 2, '0'), case when i <= 5 then 'noshow' when i <= 8 then 'cancelled' else 'seated' end from generate_series(1, 45) i`, [longAgo])
await db.query(`insert into orders (id, date, time, name, phone, lines, total, status) select gen_random_uuid(), $1::date, 1200, 'Emporté ' || i, '+33 6 99 88 77 ' || lpad(i::text, 2, '0'), '[{"name":"Riz","choices":[],"note":"","qty":1,"unit":250}]', 250, case when i <= 2 then 'cancelled' else 'collected' end from generate_series(1, 23) i`, [longAgo])
const { days } = (await past({ view: 'days', from: addDays(longAgo, -3), to: longAgo })).body
const all = (k: 'orders' | 'revenue' | 'reservations' | 'covers' | 'noshow' | 'cancelled') => days.reduce((n, x) => n + x[k], 0)
assert.deepEqual([all('orders'), all('revenue'), all('cancelled'), all('reservations'), all('covers'), all('noshow')], [21, 21 * 250, 2, 37, 74, 5])
const seenIds = new Set<string>()
let count = 0
for (let page = 0; ; page++) {
  const { rows, total } = (await past({ view: 'reservations', page, q: 'passée', status: '' })).body
  assert.equal(total, 44)
  if (rows.length === 0) break
  count += rows.length
  rows.forEach((r) => seenIds.add(r.id))
}
assert.deepEqual([count, seenIds.size], [44, 44]) // ni trou ni doublon entre les pages
const find = async (view: string, q: string, status = '') => (await past({ view, page: 0, q, status })).body
assert.equal((await find('reservations', '100%_')).total, 1) // pris au mot, pas comme un motif
assert.equal((await find('reservations', '0611223307')).rows[0].name, 'Zoé 100%_')
assert.equal((await find('reservations', 'passée', 'noshow')).total, 5)
const [parcel] = (await find('orders', '06 99 88 77 03')).rows // enregistré en +33
assert.equal(parcel.name, 'Emporté 3')
assert.ok((await find('orders', `n° ${parcel.number}`)).rows.some((r) => r.id === parcel.id))
assert.ok((await find('reservations', '')).rows.every((r) => r.date <= now.date))
for (const bad of [{ view: 'x' }, { view: 'orders', page: -1, q: '', status: '' }, { view: 'orders', page: 0, q: '', status: "x' or 1=1" }, { view: 'days', from: 'x', to: longAgo }]) assert.equal((await past(bad)).status, 400)

// répertoire : un client par téléphone, quelle que soit l'écriture, sinon par e-mail
const client = (table: string, more: string, phone: string, email: string, on: string, status: string, name = 'Répertoire Un') =>
  db.query(`insert into ${table} (id, date, time, name, phone, email, status, created_at, ${more.split('|')[0]}) values (gen_random_uuid(), $1, 1200, $2, $3, $4, $5, $1::date, ${more.split('|')[1]})`, [on, name, phone, email, status])
const [dish, two] = [`lines, total|'[{"name":"Riz","choices":[],"note":"","qty":1,"unit":250}]', 250`, 'party|2']
await client('orders', dish, '+33 7 55 44 33 22', '', longAgo, 'collected')
await client('orders', dish, '07 55 44 33 22', '', longAgo, 'cancelled')
await client('reservations', two, '0033755443322', 'un@exemple.fr', addDays(longAgo, 1), 'seated', 'Répertoire Nouveau')
await client('reservations', two, '07.55.44.33.22', '', addDays(longAgo, -1), 'noshow')
await client('reservations', two, '0755443322', '', addDays(now.date, 5), 'confirmed', 'Répertoire Nouveau')
await client('reservations', two, '', 'Deux@Exemple.fr', longAgo, 'seated', 'Répertoire Deux')
await client('reservations', two, '', '', longAgo, 'seated', 'Répertoire Inconnu')
const clients = async (q: string, sort = 'recent', page = 0) => (await past({ view: 'customers', page, q, sort })).body as unknown as HistoryPage<Customer>
const one: Customer = { key: customerKey('07 55 44 33 22', ''), name: 'Répertoire Nouveau', phone: '0755443322', email: 'un@exemple.fr', note: '', imported: false, orders: 1, spent: 250, bookings: 2, noshow: 1, last: addDays(longAgo, 1), next: addDays(now.date, 5) }
assert.deepEqual(await clients('+33 7 55 44'), { rows: [one], total: 1 })
assert.deepEqual((await clients('répertoire', 'name')).rows.map((c) => [c.name, c.key]), [['Répertoire Deux', customerKey('', 'Deux@Exemple.fr')], ['Répertoire Nouveau', one.key]]) // sans coordonnées : pas de fiche
assert.equal((await clients('UN@exemple')).total, 1)
const loyal = (await clients('', 'loyal')).rows.map((c) => c.orders + c.bookings)
assert.ok(loyal[0] > 1 && loyal.every((n, i) => i === 0 || n <= loyal[i - 1]))
assert.equal(new Set([...(await clients('passée', 'name')).rows, ...(await clients('passée', 'name', 1)).rows].map((c) => c.key)).size, 40)
const sheet = (await past({ view: 'customer', key: one.key })).body as unknown as CustomerVisits
assert.deepEqual([sheet.orders.length, sheet.orders[0].lines[0].name, sheet.reservations.map((r) => r.date)], [2, 'Riz', [addDays(now.date, 5), addDays(longAgo, 1), addDays(longAgo, -1)]])
assert.equal((await past({ view: 'customers', page: 0, q: '', sort: 'recent' }, {})).status, 401)
assert.equal((await past({ view: 'customer', key: one.key }, {})).status, 401)
for (const bad of [{ view: 'customers', page: 0, q: '', sort: 'name; drop' }, { view: 'customers', page: -1, q: '', sort: 'name' }, { view: 'customer', key: '' }]) assert.equal((await past(bad)).status, 400)
// import : complète un client connu, en ajoute un autre, se rejoue sans doublon ; l'export voit tout
const people = async (body: unknown, headers: Record<string, string> = cookie) => (await customers.POST(req('POST', body, headers))).status
const file: Contact[] = [{ name: '', phone: '+33755443322', email: '', note: 'Table près de la vitre' }, { name: 'Répertoire Fichier', phone: '', email: 'Fichier@exemple.fr', note: "l'été" }]
assert.equal(await people({ action: 'import', contacts: file }, {}), 401)
assert.deepEqual([await people({ action: 'import', contacts: file }), await people({ action: 'import', contacts: [...file, file[1]] })], [200, 200])
assert.deepEqual((await clients('0755443322')).rows, [{ ...one, note: 'Table près de la vitre', imported: true }])
await people({ action: 'import', contacts: [{ name: 'Répertoire Corrigé', phone: '', email: 'fichier@EXEMPLE.fr', note: '' }] }) // case vide : la note reste
const directory = (await past({ view: 'directory', page: 0 })).body as unknown as HistoryPage<Customer>
assert.equal(directory.rows.length, directory.total)
assert.deepEqual(directory.rows.filter((c) => c.key === 'fichier@exemple.fr').map((c) => [c.name, c.note, c.orders, c.last]), [['Répertoire Corrigé', "l'été", 0, null]])
for (const bad of [{ action: 'import', contacts: [] }, { action: 'import', contacts: [{ ...file[0], phone: '12' }] }, { action: 'import', contacts: [{ ...file[0], phone: '' }] }, { action: 'import', contacts: Array(501).fill(file[1]) }, { action: 'remove', keys: 'x' }, { action: 'vider' }]) assert.equal(await people(bad), 400)
assert.equal(await people({ action: 'remove', keys: [one.key, 'fichier@exemple.fr'] }), 200)
assert.deepEqual((await clients('0755443322')).rows, [one]) // retiré du fichier, ses réservations restent
assert.equal((await clients('fichier')).total, 0)
await db.query(`delete from orders where name like 'Répertoire%'`)
await db.query(`delete from reservations where name like 'Répertoire%'`)
await db.query(`delete from orders where name like 'Emporté%'`)
await db.query(`delete from reservations where date <= $1`, [longAgo])

// changer le mot de passe déconnecte
on('gestion')
process.env.STAFF_PASSWORD = 'nouveau'
assert.equal((await staff.GET(req('GET', undefined, cookie))).status, 401)
// mauvais branchement : un serveur refuse l'accès de l'autre, et celui du propriétaire
assert.equal((await booking.GET(req('GET'))).status, 503)
on('site')
assert.equal((await staff.GET(req('GET'))).status, 503)
process.env.DATABASE_URL = url
assert.equal((await booking.GET(req('GET'))).status, 503)

await db.end()
console.log('api OK')
process.exit(0)
