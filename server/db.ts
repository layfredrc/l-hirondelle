import { attachDatabasePool } from '@vercel/functions'
import { Pool, type PoolClient } from 'pg'
import { bookingDefaults } from '../src/data/hours.ts'
import type { BookingState, Details, Reservation, Settings } from '../src/lib/booking.ts'

let pool: Pool | null = null
function getPool() {
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 })
    pool.on('error', (e) => console.error('pg', e.message)) // connexion coupée par la mise en veille : la suivante repart
    attachDatabasePool(pool)
  }
  return pool
}

/** Transaction. `date` : verrouille ce jour jusqu'à la fin, pour que deux réservations n'y soient jamais contrôlées en même temps. */
export async function transaction<T>(run: (db: PoolClient) => Promise<T>, date?: string): Promise<T> {
  const db = await getPool().connect()
  let broken: Error | undefined
  try {
    await db.query('begin')
    if (date) await db.query('select pg_advisory_xact_lock(hashtext($1))', [`reservations:${date}`])
    const result = await run(db)
    await db.query('commit')
    return result
  } catch (e) {
    await db.query('rollback').catch((r: Error) => (broken = r))
    throw e
  } finally {
    db.release(broken)
  }
}

export async function loadSettings(db: PoolClient): Promise<Settings> {
  const { rows } = await db.query<Settings>('select seats, duration, last_arrival as "lastArrival", max_party as "maxParty", notice from settings')
  return rows[0] ?? bookingDefaults
}
const loadClosures = async (db: PoolClient, from: string) =>
  (await db.query<{ key: string }>(`select date::text || ':' || service as key from closures where date >= $1`, [from])).rows.map((r) => r.key)

const COLUMNS = 'id, date::text, time, party, name, phone, note, status, source'

/** État complet, noms et téléphones compris : réservé à la maison. */
export async function staffState(db: PoolClient, from: string): Promise<BookingState> {
  const { rows } = await db.query<Reservation>(`select ${COLUMNS} from reservations where date >= $1 order by date, time, created_at`, [from])
  return { reservations: rows, closures: await loadClosures(db, from), settings: await loadSettings(db) }
}

/** Même forme pour les clients, sans rien de personnel : seulement les couverts pris, par jour et par heure. */
export async function publicState(db: PoolClient, from: string): Promise<BookingState> {
  const { rows } = await db.query<{ date: string; time: number; party: number }>(
    `select date::text, time, sum(party)::int as party from reservations where date >= $1 and status in ('confirmed', 'seated') group by date, time`,
    [from],
  )
  const reservations = rows.map((r): Reservation => ({ ...r, id: `${r.date}-${r.time}`, name: '', phone: '', note: '', status: 'confirmed', source: 'site' }))
  return { reservations, closures: await loadClosures(db, from), settings: await loadSettings(db) }
}

export const findReservation = async (db: PoolClient, id: string) => (await db.query<Reservation>(`select ${COLUMNS} from reservations where id = $1`, [id])).rows[0]

/** Le même identifiant renvoyé (réseau coupé, double clic) ne crée pas de doublon. */
export const insertReservation = (db: PoolClient, id: string, d: Details, source: Reservation['source']) =>
  db.query('insert into reservations (id, date, time, party, name, phone, note, source) values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict (id) do nothing', [id, d.date, d.time, d.party, d.name, d.phone, d.note, source])

/** Vrai si ce visiteur a dépassé `max` essais en `minutes`. L'essai est compté d'abord : des requêtes simultanées ne passent pas à côté. */
export const tooMany = (key: string, max: number, minutes: number) =>
  transaction(async (db) => {
    await db.query(`delete from attempts where at < now() - interval '1 day'`)
    await db.query('insert into attempts (key) values ($1)', [key])
    const { rows } = await db.query<{ n: number }>(`select count(*)::int as n from attempts where key = $1 and at > now() - make_interval(mins => $2)`, [key, minutes])
    return rows[0].n > max
  })
