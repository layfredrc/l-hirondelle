import type { PoolClient } from 'pg'
import { loadClosures, loadSettings, tooMany, transaction } from '../server/db.ts'
import { mailReady } from '../server/mail.ts'
import { correctAddress, enqueueFromSite, later, type Queued, sendFromSite } from '../server/outbox.ts'
import { details, json, readBody, Refused, uuid, visitor } from '../server/http.ts'
import { siteHandler } from '../server/site.ts'
import { hours } from '../src/data/hours.ts'
import { type BookingState, checkOnline, parisNow, type Reservation } from '../src/lib/booking.ts'

/** Même forme que l'agenda, sans rien de personnel : seulement les couverts pris, par jour et par heure. */
async function publicState(db: PoolClient, from: string): Promise<BookingState> {
  const { rows } = await db.query<{ date: string; time: number; party: number }>('select date::text, time, party from occupancy where date >= $1', [from])
  const reservations = rows.map((r): Reservation => ({ ...r, id: `${r.date}-${r.time}`, name: '', phone: '', email: '', note: '', status: 'confirmed', source: 'site' }))
  return { reservations, closures: await loadClosures(db, from), settings: await loadSettings(db) }
}

/** Disponibilités pour les clients : aucun nom, aucun téléphone. */
export const GET = siteHandler(async () => json(await transaction((db) => publicState(db, parisNow().date))))

/** Réservation en ligne : contrôle et enregistrement sous le verrou du jour, la dernière table ne part qu'une fois. */
export const POST = siteHandler(async (request) => {
  const body = await readBody(request)
  const id = uuid(body.id)
  const d = details(body.details)
  if (await tooMany(visitor(request, 'book'), 10, 60)) throw new Refused(429, 'busy')
  let mails: Queued[] = []
  const ref = { reservation: id }
  const result = await transaction(async (db) => {
    const now = parisNow()
    // la même demande renvoyée après une coupure : même réponse, pas de doublon
    const { rows } = await db.query<{ same: boolean | null }>('select same_request($1, $2, $3, $4, $5, $6) as same', [id, d.date, d.time, d.party, d.name, d.phone])
    if (rows[0].same === false) throw new Refused(400, 'invalid')
    if (rows[0].same === null) {
      const reason = checkOnline(await publicState(db, now.date), hours, d, now)
      if (reason) throw new Refused(reason === 'invalid' ? 400 : 409, reason)
      await db.query('insert into reservations (id, date, time, party, name, phone, email, note) values ($1, $2, $3, $4, $5, $6, $7, $8)', [id, d.date, d.time, d.party, d.name, d.phone, d.email, d.note])
      mails = await enqueueFromSite(db, 'booked', 'house-booked', ref, d.email)
    } else mails = await correctAddress(db, id, 'booked', ref, d.email)
    const announced = mailReady() && (rows[0].same === true || mails.some((m) => m.kind === 'booked'))
    return { reservation: { ...d, /** Rendue seulement si un e-mail part : la page l'annonce. */ email: announced ? d.email : '', id, status: 'confirmed', source: 'site' }, state: await publicState(db, now.date) }
  }, d.date)
  later(sendFromSite(mails, d))
  return json(result)
})
