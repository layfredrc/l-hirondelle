import type { PoolClient } from 'pg'
import { parisNow } from '../../src/lib/booking.ts'
import { type Customer, type CustomerQuery, type CustomerVisits, VISITS } from '../../src/lib/customers.ts'
import { type HistoryPage, PAGE, type PastOrder, type PastReservation, searchTerms } from '../../src/lib/history.ts'

/** La règle de `customerKey` (src/lib/customers.ts), en SQL. */
const KEY = `coalesce(nullif(regexp_replace(regexp_replace(phone, '[^0-9]', '', 'g'), '^(00)?(33)?0?', ''), ''), lower(trim(email)))`

const DIRECTORY = `
  with visits as (
    select ${KEY} as key, name, phone, email, created_at, date, status <> 'cancelled' as active, true as takeaway, total, false as noshow from orders
    union all
    select ${KEY}, name, phone, email, created_at, date, status in ('confirmed', 'seated'), false, 0, status = 'noshow' from reservations
  ), directory as (
    select key,
      (array_agg(name order by created_at desc))[1] as name,
      coalesce((array_agg(phone order by created_at desc) filter (where phone <> ''))[1], '') as phone,
      coalesce((array_agg(email order by created_at desc) filter (where email <> ''))[1], '') as email,
      count(*) filter (where active and takeaway)::int as orders,
      coalesce(sum(total) filter (where active), 0)::int as spent,
      count(*) filter (where active and not takeaway)::int as bookings,
      count(*) filter (where noshow)::int as noshow,
      max(date) filter (where active and date <= $1)::text as last,
      min(date) filter (where active and date > $1)::text as next
    from visits where key <> '' group by key
  )`
const FOUND = `from directory where $2 = '' or strpos(lower(name), $2) > 0 or strpos(lower(email), $2) > 0 or ($3 <> '' and phone <> '' and strpos(key, $3) > 0)`
const ORDER = { recent: 'coalesce(last, next) desc nulls last', loyal: 'orders + bookings desc', name: 'lower(name)' }

export async function customers(db: PoolClient, { page, q, sort }: CustomerQuery): Promise<HistoryPage<Customer>> {
  const { name, phone } = searchTerms(q)
  const values = [parisNow().date, name, phone]
  const { rows } = await db.query<Customer>(`${DIRECTORY} select * ${FOUND} order by ${ORDER[sort]}, lower(name), key limit ${PAGE} offset ${page * PAGE}`, values)
  const count = await db.query<{ n: number }>(`${DIRECTORY} select count(*)::int as n ${FOUND}`, values)
  return { rows, total: count.rows[0].n }
}

export async function customer(db: PoolClient, key: string): Promise<CustomerVisits> {
  const visits = async <T extends object>(table: 'orders' | 'reservations', columns: string) =>
    (await db.query<T>(`select id, date::text, time, name, phone, status, ${columns} from ${table} where ${KEY} = $1 order by date desc, time desc, id limit ${VISITS}`, [key])).rows
  return { orders: await visits<PastOrder>('orders', 'number, lines, total'), reservations: await visits<PastReservation>('reservations', 'party, note, source') }
}
