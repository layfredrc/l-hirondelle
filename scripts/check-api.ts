// Vérification du serveur de réservation sur une VRAIE base Postgres vide et jetable (les tables y sont effacées) :
// TEST_DATABASE_URL=postgres://… node --experimental-strip-types scripts/check-api.ts
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Pool } from 'pg'
import * as booking from '../api/booking.ts'
import * as session from '../gestion/api/session.ts'
import * as staff from '../gestion/api/staff.ts'
import { hours } from '../src/data/hours.ts'
import { addDays, type BookingState, type Details, nextFreeDay, parisNow } from '../src/lib/booking.ts'

const url = process.env.TEST_DATABASE_URL
// jamais la base du restaurant : seulement une base locale
assert.ok(url && ['localhost', '127.0.0.1'].includes(new URL(url).hostname), 'TEST_DATABASE_URL doit viser une base locale')
Object.assign(process.env, { STAFF_PASSWORD: 'mot de passe de test', SESSION_SECRET: 's'.repeat(40), VITE_BOOKING: 'api' })

const db = new Pool({ connectionString: url })
await db.query('drop view if exists occupancy; drop table if exists reservations, closures, settings, attempts')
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
for (const sql of ['select name from reservations', 'select * from reservations', "update reservations set status = 'cancelled'", 'delete from reservations', 'select * from attempts', 'delete from attempts', 'update settings set seats = 1', `insert into closures values ('2030-01-01', 'soir')`, `insert into reservations (id, date, time, party, name, source) values (gen_random_uuid(), '2030-01-01', 1200, 2, 'x', 'telephone')`, 'drop table reservations', 'set role hirondelle_gestion']) await denied('site', sql)
for (const sql of ['delete from reservations', 'select * from attempts', 'drop table reservations']) await denied('gestion', sql)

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

await db.end()
console.log('api OK')
process.exit(0)
