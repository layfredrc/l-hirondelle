import { randomUUID } from 'node:crypto'
import { waitUntil } from '@vercel/functions'
import type { PoolClient } from 'pg'
import type { Kind } from '../src/data/emails.ts'
import { transaction } from './db.ts'
import { recipient } from './http.ts'
import { compose, houseAddress, mailReady, send, type Subject } from './mail.ts'

/**
 * File d'attente des e-mails (table `emails`) : la ligne est écrite dans la MÊME transaction que la réservation ou la commande,
 * donc jamais d'e-mail pour une demande refusée, ni de demande enregistrée dont l'e-mail serait oublié.
 * Le site essaie aussitôt. Ce qui n'est pas parti est repris par la gestion (gestion/server/sweep.ts), seule à pouvoir lire les adresses.
 */
export type Ref = { reservation: string } | { order: string }
export type Queued = { id: string; kind: Kind }

/** Travail qui continue après la réponse : le client n'attend jamais l'e-mail. */
export const later = (work: Promise<unknown>) => waitUntil(work.catch((e: unknown) => console.error('E-mail :', e instanceof Error ? e.message : e)))

/** Inscrit ces e-mails ; `delay` (secondes) : avant que la gestion ne s'en occupe. */
export async function enqueue(db: PoolClient, kinds: Kind[], ref: Ref, delay: number): Promise<Queued[]> {
  const queued = kinds.map((kind) => ({ id: randomUUID(), kind }))
  for (const { id, kind } of queued)
    await db.query('insert into emails (id, kind, reservation, order_id, next_at) values ($1, $2, $3, $4, now() + make_interval(secs => $5))', [id, kind, 'reservation' in ref ? ref.reservation : null, 'order' in ref ? ref.order : null, delay])
  return queued
}

/**
 * E-mails d'une demande faite sur le site : au client, et à la maison si elle a donné son adresse. Deux minutes d'avance sur la reprise.
 * Au-delà de 10 par jour vers une même adresse, la demande passe mais le client n'est plus écrit : le site ne sert pas à inonder une boîte.
 * Compté ici seulement : une demande refusée ou répétée ne bloque personne.
 */
export async function enqueueFromSite(db: PoolClient, client: Kind, house: Kind | null, ref: Ref, address: string): Promise<Queued[]> {
  if (!mailReady()) return []
  const { rows } = await db.query<{ n: number }>('select count_attempt($1, 1440) as n', [recipient(address)])
  return enqueue(db, [...(rows[0].n <= 10 ? [client] : []), ...(house && houseAddress() ? [house] : [])], ref, 120)
}

/** La même demande renvoyée avec une autre adresse : elle remplace la première, et reçoit la confirmation. */
export async function correctAddress(db: PoolClient, id: string, client: Kind, ref: Ref, address: string): Promise<Queued[]> {
  const { rows } = await db.query<{ changed: boolean }>('select correct_email($1, $2) as changed', [id, address])
  return rows[0].changed ? enqueueFromSite(db, client, null, ref, address) : []
}

export async function sendFromSite(queued: Queued[], s: Subject) {
  await Promise.all(
    queued.map(async ({ id, kind }) => {
      const result = await send(id, compose(kind, s))
      if (result.ok) await transaction((db) => db.query('select email_sent($1)', [id]))
      else console.error(`E-mail ${kind} pas parti, repris plus tard : ${result.error}`)
    }),
  )
}
