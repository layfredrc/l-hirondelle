// Vérification du serveur de réservation sur une VRAIE base Postgres vide et jetable (les tables y sont effacées) :
// TEST_DATABASE_URL=postgres://… node --experimental-strip-types scripts/check-api.ts
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Pool } from 'pg'
import * as booking from '../api/booking.ts'
import * as order from '../api/order.ts'
import * as orders from '../gestion/api/orders.ts'
import * as session from '../gestion/api/session.ts'
import * as staff from '../gestion/api/staff.ts'
import { hours, orderDefaults } from '../src/data/hours.ts'
import { takeaway } from '../src/data/takeaway.ts'
import { addDays, type BookingState, type Details, nextFreeDay, parisNow } from '../src/lib/booking.ts'
import { cartTotal, firstPickup, type Line, type OrderState, pickupTimes } from '../src/lib/order.ts'

const url = process.env.TEST_DATABASE_URL
// jamais la base du restaurant : seulement une base locale
assert.ok(url && ['localhost', '127.0.0.1'].includes(new URL(url).hostname), 'TEST_DATABASE_URL doit viser une base locale')
Object.assign(process.env, { STAFF_PASSWORD: 'mot de passe de test', SESSION_SECRET: 's'.repeat(40), VITE_BOOKING: 'api' })

const db = new Pool({ connectionString: url })
await db.query('drop view if exists occupancy, pickups; drop table if exists reservations, closures, settings, attempts, orders, order_settings, sold_out')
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
for (const sql of ['select name from reservations', 'select * from reservations', "update reservations set status = 'cancelled'", 'delete from reservations', 'select * from attempts', 'delete from attempts', 'update settings set seats = 1', `insert into closures values ('2030-01-01', 'soir')`, `insert into reservations (id, date, time, party, name, source) values (gen_random_uuid(), '2030-01-01', 1200, 2, 'x', 'telephone')`, 'drop table reservations', 'set role hirondelle_gestion', 'select * from orders', 'select phone from orders', "update orders set status = 'ready'", 'delete from orders', 'update order_settings set paused = true', 'delete from sold_out', `insert into orders (id, date, time, name, phone, lines, total, status) values (gen_random_uuid(), '2030-01-01', 1200, 'x', '', '[1]', 1, 'collected')`]) await denied('site', sql)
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
const d = (more: Partial<Details> = {}): Details => ({ date, time: 1200, party: 4, name: 'Exemple Test', phone: '06 39 98 00 01', note: 'secret', ...more })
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
assert.ok(!/Exemple|0639|06 39|secret/.test(seen) && seen.includes('"party":24'))

// demandes invalides
for (const bad of [d({ name: ' ' }), d({ phone: '0' }), d({ party: 9 }), d({ party: 1.5 }), d({ date: '2026-02-31' }), d({ name: 'x'.repeat(81) }), null, 'x']) assert.equal((await book(bad)).status, 400)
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
const pickup = firstPickup({ orders: [], paused: false, soldOut: [], settings: orderDefaults }, hours, later)!
const cart = (more = {}) => ({ ...pickup, name: 'Client Essai', phone: '06 39 98 00 02', lines: [mapo, menu], ...more })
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
const nextTime = pickupTimes({ orders: [], paused: false, soldOut: [], settings: orderDefaults }, hours, pickup.date, later)[1]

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
for (const bad of [cart({ lines: [] }), cart({ lines: 'x' }), cart({ lines: [{ ...mapo, qty: 0 }] }), cart({ lines: [{ ...mapo, qty: 1.5 }] }), cart({ lines: [{ ...mapo, note: 'x'.repeat(201) }] }), cart({ lines: Array(41).fill(mapo) }), cart({ phone: '1' }), cart({ name: ' ' }), cart({ date: 'demain' })]) assert.equal((await buy(bad)).status, 400)
assert.equal((await buy(cart(), randomUUID(), undefined, { origin: 'https://ailleurs.example' })).status, 403)
const spam = []
for (let i = 0; i < 11; i++) spam.push((await buy(cart(), randomUUID(), undefined, { 'x-real-ip': '7.7.7.7' })).status)
assert.equal(spam.at(-1), 429)

// côté client : rien de personnel, ni dans la boutique ni dans le suivi
const followed = await track(oid)
assert.equal(followed.body.progress?.status, 'new')
assert.ok(!/Client|0639|06 39|coriandre|麻婆/.test(JSON.stringify(followed.body)))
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
// sans l'interrupteur (site publié), la fonction du site n'existe pas
on('site')
delete process.env.VITE_BOOKING
assert.equal((await booking.GET(req('GET'))).status, 404)
assert.equal((await order.GET(req('GET'))).status, 404)

await db.end()
console.log('api OK')
process.exit(0)
