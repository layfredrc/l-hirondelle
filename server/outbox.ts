import { randomUUID } from 'node:crypto'
import { waitUntil } from '@vercel/functions'
import type { PoolClient } from 'pg'
import type { Kind } from '../src/data/emails.ts'
import { transaction } from './db.ts'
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

/** Les deux e-mails d'une demande faite sur le site : au client, et à la maison si elle a donné son adresse. Deux minutes d'avance sur la reprise. */
export const enqueueFromSite = (db: PoolClient, kinds: { client: Kind; house: Kind }, ref: Ref) =>
  mailReady() ? enqueue(db, [kinds.client, ...(houseAddress() ? [kinds.house] : [])], ref, 120) : Promise.resolve([])

export async function sendFromSite(queued: Queued[], s: Subject) {
  await Promise.all(
    queued.map(async ({ id, kind }) => {
      const result = await send(id, compose(kind, s))
      if (result.ok) await transaction((db) => db.query('select email_sent($1)', [id]))
      else console.error(`E-mail ${kind} pas parti, repris plus tard : ${result.error}`)
    }),
  )
}
