import type { PoolClient } from 'pg'
import { loadShop, transaction } from '../../server/db.ts'
import { json, oneOf, readBody, Refused, uuid, whole } from '../../server/http.ts'
import { orderDefaults } from '../../src/data/hours.ts'
import { takeaway } from '../../src/data/takeaway.ts'
import { parisNow } from '../../src/lib/booking.ts'
import { findItem, type Order, type OrderState } from '../../src/lib/order.ts'
import { requireStaff, staffHandler } from '../server/session.ts'

/** Commandes d'aujourd'hui et des jours suivants, plus celles qu'on aurait oublié de clore. */
async function board(db: PoolClient): Promise<OrderState> {
  const { rows } = await db.query<Order>(
    `select id, number, date::text, time, name, phone, lines, total, status from orders
     where date >= $1 or status in ('new', 'preparing', 'ready') order by date, time, number`,
    [parisNow().date],
  )
  return { ...(await loadShop(db)), orders: rows }
}

export const GET = staffHandler(async (request) => {
  requireStaff(request)
  return json({ state: await transaction(board) })
})

/** Actions de la maison ; chacune renvoie l'état à jour. */
export const POST = staffHandler(async (request) => {
  requireStaff(request)
  const body = await readBody(request)
  const run = async (sql: string, values: unknown[]) =>
    json({
      state: await transaction(async (db) => {
        const { rowCount } = await db.query(sql, values)
        if (body.action === 'status' && !rowCount) throw new Refused(404, 'missing')
        return board(db)
      }),
    })
  const { prep, perSlot, minimum } = orderDefaults
  switch (body.action) {
    case 'status':
      return run('update orders set status = $2 where id = $1', [uuid(body.id), oneOf(body.status, ['new', 'preparing', 'ready', 'collected', 'cancelled'])])
    case 'paused':
      return run('insert into order_settings (paused, prep, per_slot, minimum) values ($1, $2, $3, $4) on conflict (only_row) do update set paused = $1', [body.paused === true, prep, perSlot, minimum])
    case 'soldout': {
      if (typeof body.item !== 'string' || !findItem(takeaway, body.item)) throw new Refused(400, 'invalid')
      return run(body.soldOut === true ? 'insert into sold_out (item) values ($1) on conflict do nothing' : 'delete from sold_out where item = $1', [body.item])
    }
    case 'settings': {
      const s = (body.settings ?? {}) as Record<string, unknown>
      return run(
        'insert into order_settings (prep, per_slot, minimum) values ($1, $2, $3) on conflict (only_row) do update set prep = $1, per_slot = $2, minimum = $3',
        [whole(s.prep, 5, 180), whole(s.perSlot, 1, 50), whole(s.minimum, 0, 100)],
      )
    }
    default:
      throw new Refused(400, 'invalid')
  }
})
