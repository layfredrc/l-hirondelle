import type { PoolClient } from 'pg'
import { transaction } from '../../server/db.ts'
import { hours } from '../../src/data/hours.ts'
import { type Now, parisNow, servicesOn } from '../../src/lib/booking.ts'
import type { Order, PrinterState } from '../../src/lib/order.ts'
import type { TicketKind } from './ticket.ts'

/**
 * File des tickets (table `tickets`). Elle se déduit des commandes à chaque question de l'imprimante : le site public n'a rien à faire, et aucune commande ne peut être oubliée.
 * Un ticket n'est « imprimé » que si l'imprimante le confirme. Sans réponse en une minute, il repart avec la mention « peut-être en double » :
 * mieux vaut deux tickets, dont un marqué, qu'une commande jamais préparée.
 */
export const printerOn = () => (process.env.PRINTER_KEY ?? '').length >= 24

const HOUR = 60
/** Minutes depuis l'ouverture de la file (une heure avant le service, jusqu'à une heure après), ou null en dehors : la base peut alors s'endormir. */
export function openFor(now: Now = parisNow()): number | null {
  const s = servicesOn(hours, now.date).find((x) => now.min >= x.start - HOUR && now.min <= x.end + HOUR)
  return s ? now.min - (s.start - HOUR) : null
}

/** Nom d'un essai, donné à l'imprimante qui le rend dans sa réponse. Neuf à chaque essai : une imprimante peut ignorer un nom déjà vu. */
const token = (job: number, attempt: number) => `t${job}a${attempt}`
const parse = (t: string) => {
  const m = /^t(\d{1,9})a(\d{1,4})$/.exec(t)
  return m ? { job: Number(m[1]), attempt: Number(m[2]) } : null
}

const LIVE = `status in ('pending', 'sending')`
type Ticket = { job: number; order_id: string; kind: TicketKind; status: string; attempts: number; unsure: boolean }

/** La commande est verrouillée D'ABORD, comme le fait une action de la maison (même ordre que les e-mails, sweep.ts). */
const lockOrder = async (db: PoolClient, id: string) =>
  (await db.query<Order>('select id, number, date::text, time, name, phone, email, lines, total, status from orders where id = $1 for share', [id])).rows[0]

/** Encore utile ? Une commande annulée ou remise ne s'imprime plus ; une annulation défaite non plus. */
const useful = (kind: TicketKind, o: Order) => (kind === 'cancelled' ? o.status === 'cancelled' : o.status !== 'cancelled' && (kind === 'copy' || o.status !== 'collected'))

/** Prochain essai à proposer, ou null. Rien n'est encore noté : une imprimante qui ne vient pas chercher son ticket ne perd rien. */
export async function nextTicket() {
  // à part : inscrire un ticket retient sa commande, et la reverrouiller ensuite pourrait se bloquer avec un clic de la maison
  await transaction((db) =>
    db.query(
      `insert into tickets (order_id, kind) select o.id, 'order' from orders o
       where o.status in ('new', 'preparing') and o.date >= $1 and not exists (select from tickets t where t.order_id = o.id and t.kind = 'order' and t.status <> 'dropped')
       order by o.number on conflict do nothing`,
      [parisNow().date],
    ),
  )
  return transaction(async (db) => {
    const { rows } = await db.query<Ticket>(`select job, order_id, kind, attempts from tickets where ${LIVE} and next_at <= now() order by job limit 20`)
    for (const t of rows) {
      const o = await lockOrder(db, t.order_id)
      if (o && useful(t.kind, o)) return token(t.job, t.attempts + 1)
      await db.query(`update tickets set status = 'dropped' where job = $1 and ${LIVE}`, [t.job])
    }
    return null
  })
}

/** L'imprimante prend ce ticket : une minute pour confirmer. Le redemander sous le même nom rend le même ticket. */
export const takeTicket = (name: string) =>
  transaction(async (db) => {
    const t = parse(name)
    const found = t && (await db.query<Ticket>('select job, order_id, kind from tickets where job = $1', [t.job])).rows[0]
    const o = found && (await lockOrder(db, found.order_id))
    if (!t || !found || !o || !useful(found.kind, o)) return null
    const { rows } = await db.query<{ unsure: boolean }>(
      `update tickets set unsure = unsure or (status = 'sending' and attempts = $2 - 1), status = 'sending', attempts = $2, next_at = now() + interval '1 minute'
       where job = $1 and ${LIVE} and ((attempts = $2 - 1 and next_at <= now()) or (attempts = $2 and status = 'sending')) returning unsure`,
      [t.job, t.attempt],
    )
    return rows[0] ? { order: o, kind: found.kind, unsure: rows[0].unsure } : null
  })

/** Réponse de l'imprimante. Un succès compte même en retard ; un échec, seulement pour l'essai en cours, qui repart après une courte attente. */
export const ticketDone = (name: string, ok: boolean) =>
  transaction(async (db) => {
    const t = parse(name)
    if (!t) return
    if (ok) await db.query(`update tickets set status = 'printed', printed_at = now() where job = $1 and attempts >= $2 and ${LIVE}`, [t.job, t.attempt])
    else await db.query(`update tickets set status = 'pending', next_at = now() + make_interval(secs => least(60, 5 * attempts)) where job = $1 and attempts = $2 and status = 'sending'`, [t.job, t.attempt])
  })

type Problem = '' | 'paper' | 'cover' | 'error'
/** L'imprimante est là. `problem` absent : elle n'en dit rien (Epson, entre deux tickets) ; l'ancien problème s'efface quand plus rien n'attend. */
export const seen = (problem?: Problem) =>
  transaction((db) =>
    db.query(
      `insert into printer (problem) values (coalesce($1, '')) on conflict (only_row) do update
         set seen_at = now(), problem = coalesce($1, case when exists (select from tickets where ${LIVE}) then printer.problem else '' end)
         where printer.seen_at < now() - interval '20 seconds' or printer.problem <> coalesce($1, printer.problem)`,
      [problem ?? null],
    ),
  )

/** Après l'annulation d'une commande déjà imprimée : un ticket « ANNULÉE », passé le délai « Défaire ». Rétablie ensuite : elle se réimprime. */
export async function ticketFor(db: PoolClient, order: string, from: string, to: string) {
  if (!printerOn()) return
  const known = async (kinds: TicketKind[]) => !!(await db.query(`select from tickets where order_id = $1 and kind = any($2) and attempts > 0 and status <> 'dropped' limit 1`, [order, kinds])).rowCount
  if (to === 'cancelled' && from !== 'cancelled' && (await known(['order', 'copy']))) await queueTicket(db, order, 'cancelled', 20)
  else if (from === 'cancelled' && to !== 'cancelled' && to !== 'collected' && (await known(['cancelled']))) await queueTicket(db, order, 'copy')
}
/** Un seul ticket de chaque sorte en attente. */
export async function queueTicket(db: PoolClient, order: string, kind: 'copy' | 'cancelled', delay = 0) {
  await db.query(`delete from tickets where order_id = $1 and kind = $2 and status = 'pending' and attempts = 0`, [order, kind])
  await db.query('insert into tickets (order_id, kind, next_at) values ($1, $2, now() + make_interval(secs => $3))', [order, kind, delay])
}

/** Pour l'écran : ce ticket devrait être sorti depuis plus d'une minute. */
export const ticketLate = () =>
  printerOn() && (openFor() ?? 0) >= 2
    ? `(exists (select from tickets t where t.order_id = orders.id and t.${LIVE} and t.created_at < now() - interval '80 seconds')
        or (status in ('new', 'preparing') and created_at < now() - interval '80 seconds' and not exists (select from tickets t where t.order_id = orders.id and t.kind = 'order' and t.status <> 'dropped'))) as "ticketLate"`
    : `false as "ticketLate"`

export async function printerState(db: PoolClient): Promise<PrinterState | undefined> {
  if (!printerOn()) return undefined
  const { rows } = await db.query<{ problem: Problem; recent: boolean }>(`select problem, seen_at > now() - interval '90 seconds' as recent from printer`)
  if (!rows[0]) return 'unknown'
  if ((openFor() ?? 0) < 2) return 'ok' // hors service, elle n'est pas suivie
  return rows[0].recent ? rows[0].problem || 'ok' : 'offline'
}
