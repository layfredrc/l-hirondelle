import { findReservation, insertReservation, publicState, tooMany, transaction } from '../server/db.ts'
import { details, handler, json, readBody, Refused, uuid, visitor } from '../server/http.ts'
import { hours } from '../src/data/hours.ts'
import { checkOnline, parisNow } from '../src/lib/booking.ts'

/** Disponibilités pour les clients : aucun nom, aucun téléphone. */
export const GET = handler(async () => json(await transaction((db) => publicState(db, parisNow().date))))

/** Réservation en ligne : contrôle et enregistrement sous le verrou du jour, la dernière table ne part qu'une fois. */
export const POST = handler(async (request) => {
  const body = await readBody(request)
  const id = uuid(body.id)
  const d = details(body.details)
  if (await tooMany(visitor(request, 'book'), 10, 60)) throw new Refused(429, 'busy')
  const result = await transaction(async (db) => {
    const now = parisNow()
    const known = await findReservation(db, id)
    if (known) {
      // même demande renvoyée : on redonne la réponse, sans statut ni autre donnée
      if (known.date !== d.date || known.time !== d.time || known.party !== d.party || known.name !== d.name || known.phone !== d.phone) throw new Refused(400, 'invalid')
    } else {
      const reason = checkOnline(await publicState(db, now.date), hours, d, now)
      if (reason) throw new Refused(reason === 'invalid' ? 400 : 409, reason)
      await insertReservation(db, id, d, 'site')
    }
    return { reservation: { ...d, id, status: 'confirmed', source: 'site' }, state: await publicState(db, now.date) }
  }, d.date)
  return json(result)
})
