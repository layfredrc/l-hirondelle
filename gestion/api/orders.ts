import type { PoolClient } from 'pg'
import { loadShop, transaction } from '../../server/db.ts'
import { json, oneOf, readBody, Refused, uuid, whole } from '../../server/http.ts'
import { orderDefaults } from '../../src/data/hours.ts'
import { takeaway } from '../../src/data/takeaway.ts'
import { parisNow } from '../../src/lib/booking.ts'
import { findItem, type Order, type OrderState } from '../../src/lib/order.ts'
import { later } from '../../server/outbox.ts'
import { printerOn, printerState, queueTicket, ticketFor, ticketLate } from '../server/printer.ts'
import { requireStaff, staffHandler } from '../server/session.ts'
import { mailFailed, notify, readySent, sweep, sweepSoon, wasSent } from '../server/sweep.ts'

/** Commandes d'aujourd'hui et des jours suivants, plus celles qu'on aurait oublié de clore. */
async function board(db: PoolClient): Promise<OrderState> {
  const today = parisNow().date
  const { rows } = await db.query<Order>(
    `select id, number, date::text, time, name, phone, email, lines, total, status, ${mailFailed('order_id', 'orders')}, ${readySent}, ${ticketLate()} from orders
     where date >= $1 or status in ('new', 'preparing', 'ready') order by date, time, number`,
    [today],
  )
  return { ...(await loadShop(db, today)), orders: rows, printer: await printerState(db) }
}

export const GET = staffHandler(async (request) => {
  requireStaff(request)
  later(sweep()) // l'écran relit toutes les 20 s : il reprend aussi les e-mails en attente
  return json({ state: await transaction(board) })
})

/** Actions de la maison ; chacune renvoie l'état à jour. */
export const POST = staffHandler(async (request) => {
  requireStaff(request)
  const body = await readBody(request)
  const run = async (sql: string, values: unknown[]) =>
    json({
      state: await transaction(async (db) => {
        await db.query(sql, values)
        return board(db)
      }),
    })
  const { prep, perSlot, minimum } = orderDefaults
  switch (body.action) {
    case 'status': {
      const id = uuid(body.id)
      const status = oneOf(body.status, ['new', 'preparing', 'ready', 'collected', 'cancelled'])
      const state = await transaction(async (db) => {
        const { rows } = await db.query<{ status: string; email: string }>('select status, email from orders where id = $1 for update', [id])
        const old = rows[0]
        if (!old) throw new Refused(404, 'missing')
        await db.query('update orders set status = $2 where id = $1', [id, status])
        await ticketFor(db, id, old.status, status)
        const ref = { order: id }
        if (old.email && old.status !== status) {
          if (status === 'cancelled') await notify(db, 'order-cancelled', ref)
          else if (status === 'ready' && !(await wasSent(db, 'ready', ref))) await notify(db, 'ready', ref)
          // rétablie après l'envoi de l'annulation : le client doit le savoir
          else if (old.status === 'cancelled' && status !== 'collected' && (await wasSent(db, 'order-cancelled', ref))) await notify(db, 'ordered', ref)
        }
        return board(db)
      })
      sweepSoon()
      return json({ state })
    }
    case 'reprint': {
      const id = uuid(body.id)
      if (!printerOn()) throw new Refused(400, 'invalid')
      return json({
        state: await transaction(async (db) => {
          const { rows } = await db.query<{ status: string }>('select status from orders where id = $1 for update', [id])
          if (!rows[0]) throw new Refused(404, 'missing')
          if (rows[0].status === 'cancelled') throw new Refused(400, 'invalid')
          await queueTicket(db, id, 'copy')
          return board(db)
        }),
      })
    }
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
