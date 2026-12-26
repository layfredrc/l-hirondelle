import { attachDatabasePool } from '@vercel/functions'
import { Pool, type PoolClient } from 'pg'
import { bookingDefaults, orderDefaults } from '../src/data/hours.ts'
import type { Settings } from '../src/lib/booking.ts'
import type { OrderState } from '../src/lib/order.ts'

// Commun au site et à la gestion ; chacun se connecte avec son propre accès (db/schema.sql).
const pools = new Map<string, Pool>()
function getPool() {
  const url = process.env.DATABASE_URL ?? ''
  let pool = pools.get(url)
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 })
    pool.on('error', (e) => console.error('pg', e.message)) // connexion coupée par la mise en veille : la suivante repart
    attachDatabasePool(pool)
    pools.set(url, pool)
  }
  return pool
}

/** Transaction. `date` : verrouille ce jour jusqu'à la fin (site et gestion compris), pour que deux réservations (ou deux commandes) n'y soient jamais contrôlées en même temps. */
export async function transaction<T>(run: (db: PoolClient) => Promise<T>, date?: string, kind: 'reservations' | 'orders' = 'reservations'): Promise<T> {
  const db = await getPool().connect()
  let broken: Error | undefined
  try {
    await db.query('begin')
    if (date) await db.query('select pg_advisory_xact_lock(hashtext($1))', [`${kind}:${date}`])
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
export const loadClosures = async (db: PoolClient, from: string) =>
  (await db.query<{ key: string }>(`select date::text || ':' || service as key from closures where date >= $1`, [from])).rows.map((r) => r.key)

/** Pause, plats épuisés, fermetures et réglages des commandes à emporter. */
export async function loadShop(db: PoolClient, from: string): Promise<Omit<OrderState, 'orders'>> {
  const { rows } = await db.query<{ paused: boolean; prep: number; perSlot: number; minimum: number }>('select paused, prep, per_slot as "perSlot", minimum from order_settings')
  const { paused, ...settings } = rows[0] ?? { paused: false, ...orderDefaults }
  return { paused, settings, closures: await loadClosures(db, from), soldOut: (await db.query<{ item: string }>('select item from sold_out order by item')).rows.map((r) => r.item) }
}

/** Vrai si ce visiteur a dépassé `max` essais en `minutes`. L'essai est compté d'abord : des requêtes simultanées ne passent pas à côté. */
export const tooMany = (key: string, max: number, minutes: number) =>
  transaction(async (db) => (await db.query<{ n: number }>('select count_attempt($1, $2) as n', [key, minutes])).rows[0].n > max)
