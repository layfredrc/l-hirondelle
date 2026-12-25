import type { PoolClient } from 'pg'
import { parisNow } from '../../src/lib/booking.ts'
import { type Customer, type CustomerQuery, type Contact, customerKey, type CustomerVisits, VISITS } from '../../src/lib/customers.ts'
import { type HistoryPage, PAGE, type PastOrder, type PastReservation, searchTerms } from '../../src/lib/history.ts'

/** La règle de `customerKey` (src/lib/customers.ts), en SQL. */
const KEY = `coalesce(nullif(regexp_replace(regexp_replace(phone, '[^0-9]', '', 'g'), '^(00)?(33)?0?', ''), ''), lower(trim(email)))`

const DIRECTORY = `
  with visits as (
    select ${KEY} as key, name, phone, email, created_at, date, status <> 'cancelled' as active, true as takeaway, total, false as noshow, '' as note, false as imported from orders
    union all
    select ${KEY}, name, phone, email, created_at, date, status in ('confirmed', 'seated'), false, 0, status = 'noshow', '', false from reservations
    union all
    select key, name, phone, email, updated_at, null, false, false, 0, false, note, true from customers
  ), directory as (
    select key,
      coalesce((array_agg(name order by created_at desc) filter (where name <> ''))[1], '') as name,
      coalesce((array_agg(phone order by created_at desc) filter (where phone <> ''))[1], '') as phone,
      coalesce((array_agg(email order by created_at desc) filter (where email <> ''))[1], '') as email,
      max(note) as note,
      bool_or(imported) as imported,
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

export async function customers(db: PoolClient, { page, q, sort }: CustomerQuery, size = PAGE): Promise<HistoryPage<Customer>> {
  const { name, phone } = searchTerms(q)
  const values = [parisNow().date, name, phone]
  const { rows } = await db.query<Customer>(`${DIRECTORY} select * ${FOUND} order by ${ORDER[sort]}, lower(name), key limit ${size} offset ${page * size}`, values)
  const count = await db.query<{ n: number }>(`${DIRECTORY} select count(*)::int as n ${FOUND}`, values)
  return { rows, total: count.rows[0].n }
}

export async function customer(db: PoolClient, key: string): Promise<CustomerVisits> {
  const visits = async <T extends object>(table: 'orders' | 'reservations', columns: string) =>
    (await db.query<T>(`select id, date::text, time, name, phone, status, ${columns} from ${table} where ${KEY} = $1 order by date desc, time desc, id limit ${VISITS}`, [key])).rows
  return { orders: await visits<PastOrder>('orders', 'number, lines, total'), reservations: await visits<PastReservation>('reservations', 'party, note, source') }
}

/** Ajoute ou complète des clients : une case vide du fichier n'efface jamais ce qu'on savait. Rejouable sans doublon. */
export async function importCustomers(db: PoolClient, contacts: Contact[]) {
  const unique = new Map(contacts.map((c) => [customerKey(c.phone, c.email), c]))
  await db.query(
    `insert into customers (key, name, phone, email, note)
     select * from jsonb_to_recordset($1::jsonb) as x(key text, name text, phone text, email text, note text) order by key
     on conflict (key) do update set updated_at = now(),
       name = coalesce(nullif(excluded.name, ''), customers.name), phone = coalesce(nullif(excluded.phone, ''), customers.phone),
       email = coalesce(nullif(excluded.email, ''), customers.email), note = coalesce(nullif(excluded.note, ''), customers.note)`,
    [JSON.stringify([...unique].map(([key, c]) => ({ key, ...c })))],
  )
}

/** Retire les informations importées ; les commandes et réservations du client restent. */
export const removeCustomers = (db: PoolClient, keys: string[]) => db.query('delete from customers where key = any($1)', [keys])
