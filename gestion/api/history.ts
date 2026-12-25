import type { PoolClient } from 'pg'
import { transaction } from '../../server/db.ts'
import { day, json, oneOf, readBody, Refused, text, whole } from '../../server/http.ts'
import { parisNow } from '../../src/lib/booking.ts'
import { EXPORT_PAGE, SORTS } from '../../src/lib/customers.ts'
import { type Day, NONE, ORDER_STATUSES, PAGE, type PastOrder, type PastReservation, searchTerms, STATUSES } from '../../src/lib/history.ts'
import { customer, customers } from '../server/customers.ts'
import { requireStaff, staffHandler } from '../server/session.ts'

type Row = Partial<Day> & { date: string }

/** Activité par jour ; les jours vides manquent, l'écran les complète. */
async function days(db: PoolClient, from: string, to: string): Promise<Day[]> {
  const orders = await db.query<Row>(
    `select date::text, count(*) filter (where status <> 'cancelled')::int as orders, coalesce(sum(total) filter (where status <> 'cancelled'), 0)::int as revenue,
       count(*) filter (where status = 'cancelled')::int as cancelled
     from orders where date between $1 and $2 group by date`, [from, to])
  const reservations = await db.query<Row>(
    `select date::text, count(*) filter (where status in ('confirmed', 'seated'))::int as reservations, coalesce(sum(party) filter (where status in ('confirmed', 'seated')), 0)::int as covers,
       count(*) filter (where status = 'noshow')::int as noshow
     from reservations where date between $1 and $2 group by date`, [from, to])
  const all = new Map<string, Day>()
  for (const row of [...orders.rows, ...reservations.rows]) all.set(row.date, { ...NONE, ...all.get(row.date), ...row })
  return [...all.values()]
}

/** Une page de l'historique, du plus récent au plus ancien, jusqu'à aujourd'hui compris. `table` et `columns` : jamais saisis. */
async function page<T extends object>(table: 'orders' | 'reservations', columns: string, statuses: readonly string[], body: Record<string, unknown>) {
  const { name, phone, number } = searchTerms(text(body.q, 80))
  const status = body.status === '' ? '' : oneOf(body.status, statuses)
  const offset = whole(body.page, 0, 100_000) * PAGE
  const where = `date <= $1 and ($2 = '' or status = $2) and ($3 = '' or strpos(lower(name), $3) > 0 or ($4 <> '' and strpos(regexp_replace(phone, '[^0-9]', '', 'g'), $4) > 0) or ${table === 'orders' ? 'number = $5' : '$5::int < 0'})`
  const values = [parisNow().date, status, name, phone, number]
  return transaction(async (db) => {
    const { rows } = await db.query<T>(`select id, date::text, time, name, phone, status, ${columns} from ${table} where ${where} order by date desc, time desc, created_at desc, id limit ${PAGE} offset ${offset}`, values)
    const count = await db.query<{ n: number }>(`select count(*)::int as n from ${table} where ${where}`, values)
    return { rows, total: count.rows[0].n }
  })
}

/** Chiffres, historique et répertoire client. En POST pour que les noms cherchés ne finissent pas dans les journaux ; ne modifie rien. */
export const POST = staffHandler(async (request) => {
  requireStaff(request)
  const body = await readBody(request)
  switch (body.view) {
    case 'days': {
      const from = day(body.from)
      const to = day(body.to)
      return json({ days: await transaction((db) => days(db, from, to)) })
    }
    case 'orders':
      return json(await page<PastOrder>('orders', 'number, lines, total', ORDER_STATUSES, body))
    case 'reservations':
      return json(await page<PastReservation>('reservations', 'party, note, source', STATUSES, body))
    case 'customers': {
      const query = { page: whole(body.page, 0, 100_000), q: text(body.q, 80), sort: oneOf(body.sort, SORTS) }
      return json(await transaction((db) => customers(db, query)))
    }
    case 'directory': {
      const page = whole(body.page, 0, 1000)
      return json(await transaction((db) => customers(db, { page, q: '', sort: 'name' }, EXPORT_PAGE)))
    }
    case 'customer': {
      const key = text(body.key, 254)
      if (!key) throw new Refused(400, 'invalid')
      return json(await transaction((db) => customer(db, key)))
    }
    default:
      throw new Refused(400, 'invalid')
  }
})
