import type { PoolClient } from 'pg'
import { transaction } from '../../server/db.ts'
import { compose, houseAddress, mailReady, send, type Subject } from '../../server/mail.ts'
import { enqueue, later, type Ref } from '../../server/outbox.ts'
import type { Kind } from '../../src/data/emails.ts'
import { parisNow, type Reservation } from '../../src/lib/booking.ts'
import type { Order } from '../../src/lib/order.ts'

/** Délai avant d'écrire au client après un clic de la maison : « Défaire » a le temps de servir. */
const UNDO = 20
const TRIES = 5
const BATCH = 10

/** E-mail au client après une action de la maison. Le même, encore en attente, est remplacé. */
export async function notify(db: PoolClient, kind: Kind, ref: Ref) {
  if (!mailReady()) return
  const [column, id] = 'order' in ref ? ['order_id', ref.order] : ['reservation', ref.reservation]
  await db.query(`delete from emails where ${column} = $1 and kind = $2 and status = 'pending'`, [id, kind])
  await enqueue(db, [kind], ref, UNDO)
}
/** Cet e-mail est-il déjà parti ? */
export async function wasSent(db: PoolClient, kind: Kind, ref: Ref) {
  const [column, id] = 'order' in ref ? ['order_id', ref.order] : ['reservation', ref.reservation]
  return !!(await db.query(`select 1 from emails where ${column} = $1 and kind = $2 and status = 'sent' limit 1`, [id, kind])).rowCount
}

/** À l'instant de l'envoi, dit-il encore vrai ? Annulation défaite, table déjà passée : on n'écrit pas. */
function stillTrue(kind: Kind, s: Reservation | Order) {
  const now = parisNow()
  if (s.date < now.date) return false
  if ('lines' in s) {
    if (kind === 'ready') return s.status === 'ready'
    if (kind === 'order-cancelled') return s.status === 'cancelled'
    return s.status !== 'cancelled' && s.status !== 'collected'
  }
  if (s.date === now.date && s.time < now.min) return false
  return kind === 'cancelled' ? s.status === 'cancelled' : s.status === 'confirmed'
}

type Row = { id: string; kind: Kind; attempts: number; reservation: string | null; order_id: string | null }

/** Envoie ce qui est dû. Réservé d'abord, envoyé ensuite, hors transaction : deux passages simultanés ne prennent pas les mêmes lignes. */
export async function sweep(): Promise<number> {
  if (!mailReady()) return 0
  const { rows } = await transaction((db) =>
    db.query<Row>(
      `update emails set attempts = attempts + 1, next_at = now() + make_interval(mins => 2 * (attempts + 1) * (attempts + 1))
       where id in (select id from emails where status = 'pending' and next_at <= now() order by next_at limit ${BATCH} for update skip locked)
       returning id, kind, attempts, reservation, order_id`,
    ),
  )
  await Promise.all(
    rows.map(async ({ id, kind, attempts, reservation, order_id }) => {
      const s = await transaction(async (db): Promise<Reservation | Order | undefined> =>
        reservation
          ? (await db.query<Reservation>('select id, date::text, time, party, name, phone, email, note, status, source from reservations where id = $1', [reservation])).rows[0]
          : (await db.query<Order>('select id, number, date::text, time, name, phone, email, lines, total, status from orders where id = $1', [order_id])).rows[0],
      )
      const settle = (status: 'pending' | 'sent' | 'failed' | 'dropped', error = '') =>
        transaction((db) => db.query(`update emails set status = $2, error = $3, sent_at = case when $2 = 'sent' then now() end where id = $1`, [id, status, error]))
      const to = kind.startsWith('house-') ? houseAddress() : s?.email
      if (!s || !to || !stillTrue(kind, s)) return settle('dropped')
      const result = await send(id, compose(kind, s as Subject))
      if (result.ok) return settle('sent')
      console.error(`E-mail ${kind} pas parti (essai ${attempts}) : ${result.error}`)
      return settle(result.final || attempts >= TRIES ? 'failed' : 'pending', result.error)
    }),
  )
  return rows.length
}

/** Après un clic : attend la fin du délai « Défaire », puis envoie, même si l'écran est refermé entre-temps. */
export const sweepSoon = () => {
  if (mailReady()) later(new Promise((r) => setTimeout(r, UNDO * 1000 + 500)).then(sweep))
}

/** Rappels de la veille : une fois par réservation, sauf celles prises aujourd'hui (leur confirmation suffit). */
export const queueReminders = (tomorrow: string) =>
  transaction(async (db) => {
    const { rowCount } = await db.query(
      `insert into emails (id, kind, reservation, next_at)
       select gen_random_uuid(), 'reminder', r.id, now() from reservations r
       where r.date = $1 and r.status = 'confirmed' and r.email <> ''
         and (r.created_at at time zone 'Europe/Paris')::date < (now() at time zone 'Europe/Paris')::date
         and not exists (select from emails e where e.reservation = r.id and e.kind = 'reminder' and e.created_at > now() - interval '20 hours')`,
      [tomorrow],
    )
    await db.query(`delete from emails where created_at < now() - interval '30 days'`)
    return rowCount ?? 0
  }, 'rappels')
