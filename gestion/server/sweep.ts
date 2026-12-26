import type { PoolClient } from 'pg'
import { transaction } from '../../server/db.ts'
import { compose, houseAddress, mailReady, send, type Subject } from '../../server/mail.ts'
import { enqueue, later, type Ref } from '../../server/outbox.ts'
import type { Kind } from '../../src/data/emails.ts'
import { addDays, parisNow, type Reservation } from '../../src/lib/booking.ts'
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
/** Vrai si le dernier e-mail au client a échoué : une adresse corrigée puis un nouvel envoi effacent l'alerte. */
export const mailFailed = (column: 'reservation' | 'order_id', table: 'reservations' | 'orders') =>
  `${table}.email <> '' and coalesce((select m.status = 'failed' from emails m where m.${column} = ${table}.id and m.status <> 'dropped' and m.kind not like 'house-%' order by m.created_at desc limit 1), false) as "mailFailed"`

/** Cet e-mail est-il parti, en route, ou peut-être parti (essai resté sans réponse) ? */
export async function wasSent(db: PoolClient, kind: Kind, ref: Ref) {
  const [column, id] = 'order' in ref ? ['order_id', ref.order] : ['reservation', ref.reservation]
  return !!(await db.query(`select 1 from emails where ${column} = $1 and kind = $2 and (status in ('sent', 'sending') or (status = 'pending' and attempts > 0)) limit 1`, [id, kind])).rowCount
}

/** Le client croit sa commande prête : à savoir si la maison revient en arrière. */
export const readySent = `exists (select from emails m where m.order_id = orders.id and m.kind = 'ready' and m.status in ('sent', 'sending')) as "readySent"`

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
  if (kind === 'reminder' && s.date !== addDays(now.date, 1)) return false // repris trop tard, « À demain » serait faux
  return kind === 'cancelled' ? s.status === 'cancelled' : s.status === 'confirmed'
}

type Row = { id: string; kind: Kind; reservation: string | null; order_id: string | null }
type Claim = Row & { attempts: number; subject: Reservation | Order }

/**
 * Prend un e-mail dû, ou l'abandonne s'il ne dit plus vrai. La réservation est verrouillée D'ABORD, comme le fait une action de la maison :
 * soit l'e-mail voit l'action, soit l'action voit l'e-mail « en route » et prévient le client (toujours cet ordre, sinon les deux se bloquent).
 */
const claim = ({ id, kind, reservation, order_id }: Row) =>
  transaction(async (db): Promise<Claim | null> => {
    const subject: Reservation | Order | undefined = reservation
      ? (await db.query<Reservation>('select id, date::text, time, party, name, phone, email, note, status, source from reservations where id = $1 for share', [reservation])).rows[0]
      : (await db.query<Order>('select id, number, date::text, time, name, phone, email, lines, total, status from orders where id = $1 for share', [order_id])).rows[0]
    const due = await db.query<{ attempts: number }>(`select attempts + 1 as attempts from emails where id = $1 and status in ('pending', 'sending') and next_at <= now() for update skip locked`, [id])
    if (!due.rowCount) return null // un autre passage s'en occupe
    const { attempts } = due.rows[0]
    const to = kind.startsWith('house-') ? houseAddress() : subject?.email
    const send = !!subject && !!to && stillTrue(kind, subject)
    // un envoi interrompu (« sending ») redevient dû au prochain essai
    await db.query('update emails set status = $2, attempts = $3, next_at = now() + make_interval(mins => $4) where id = $1', [id, send ? 'sending' : 'dropped', attempts, 2 * attempts * attempts])
    return send ? { id, kind, reservation, order_id, attempts, subject } : null
  })

/** Envoie ce qui est dû ; rend le nombre d'e-mails examinés. L'envoi se fait hors transaction. */
export async function sweep(): Promise<number> {
  if (!mailReady()) return 0
  const { rows } = await transaction((db) => db.query<Row>(`select id, kind, reservation, order_id from emails where status in ('pending', 'sending') and next_at <= now() order by next_at limit ${BATCH}`))
  await Promise.all(
    rows.map(async (row) => {
      const mail = await claim(row)
      if (!mail) return
      const { id, kind, attempts, subject } = mail
      const result = await send(id, compose(kind, subject as Subject))
      const status = result.ok ? 'sent' : result.final || attempts >= TRIES ? 'failed' : 'pending'
      if (!result.ok) console.error(`E-mail ${kind} pas parti (essai ${attempts}) : ${result.error}`)
      await transaction((db) => db.query(`update emails set status = $2, error = $3, sent_at = case when $2 = 'sent' then now() end where id = $1`, [id, status, result.ok ? '' : result.error]))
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
         and not exists (select from closures c where c.date = r.date and c.service = case when r.time < 16 * 60 then 'midi' else 'soir' end) -- fermé : pas de « À demain »
         and (r.created_at at time zone 'Europe/Paris')::date < (now() at time zone 'Europe/Paris')::date
         and not exists (select from emails e where e.reservation = r.id and e.kind = 'reminder' and e.created_at > now() - interval '20 hours')`,
      [tomorrow],
    )
    await db.query(`delete from emails where created_at < now() - interval '30 days'`)
    return rowCount ?? 0
  }, 'rappels')
