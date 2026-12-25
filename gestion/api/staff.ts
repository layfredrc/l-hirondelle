import type { PoolClient } from 'pg'
import { loadClosures, loadSettings, transaction } from '../../server/db.ts'
import { day, details, json, oneOf, readBody, Refused, uuid, whole } from '../../server/http.ts'
import { addDays, type BookingState, parisNow, type Reservation } from '../../src/lib/booking.ts'
import { requireStaff, staffHandler } from '../server/session.ts'
import { mailFailed, notify, sweepSoon, wasSent } from '../server/sweep.ts'

const HISTORY = 90
const since = () => addDays(parisNow().date, -HISTORY)

/** État complet, noms et téléphones compris. */
async function staffState(db: PoolClient, from: string): Promise<BookingState> {
  const { rows } = await db.query<Reservation>(`select id, date::text, time, party, name, phone, email, note, status, source, ${mailFailed('reservation', 'reservations')} from reservations where date >= $1 order by date, time, created_at`, [from])
  return { reservations: rows, closures: await loadClosures(db, from), settings: await loadSettings(db) }
}

export const GET = staffHandler(async (request) => {
  requireStaff(request)
  return json({ state: await transaction((db) => staffState(db, since())) })
})

/** L'e-mail au client éventuel part après la réponse, une fois passé le délai « Défaire ». */
export const POST = staffHandler(async (request) => {
  const response = await act(request)
  sweepSoon()
  return response
})

/** Actions de la maison ; chacune renvoie l'état à jour. Pas de contrôle de capacité : c'est elle qui décide. */
async function act(request: Request): Promise<Response> {
  requireStaff(request)
  const body = await readBody(request)
  switch (body.action) {
    case 'add': {
      const id = uuid(body.id)
      const d = details(body.details)
      const seated = body.seated === true // client de passage, déjà à table
      return json({
        state: await transaction(async (db) => {
          // le même identifiant renvoyé (réseau coupé, double clic) ne crée pas de doublon
          const { rowCount } = await db.query(`insert into reservations (id, date, time, party, name, phone, email, note, source, status) values ($1, $2, $3, $4, $5, $6, $7, $8, 'telephone', $9) on conflict (id) do nothing`, [id, d.date, d.time, d.party, d.name, d.phone, d.email, d.note, seated ? 'seated' : 'confirmed'])
          if (rowCount && d.email && !seated) await notify(db, 'booked', { reservation: id })
          return staffState(db, since())
        }, d.date),
      })
    }
    case 'edit': {
      const id = uuid(body.id)
      const d = details(body.details)
      return json({
        state: await transaction(async (db) => {
          const { rows } = await db.query<{ date: string; time: number; party: number; email: string; status: string }>('select date::text, time, party, email, status from reservations where id = $1 for update', [id])
          const old = rows[0]
          if (!old) throw new Refused(404, 'missing')
          await db.query('update reservations set date = $2, time = $3, party = $4, name = $5, phone = $6, email = $7, note = $8 where id = $1', [id, d.date, d.time, d.party, d.name, d.phone, d.email, d.note])
          // un nom ou une note corrigés ne regardent pas le client
          const moved = old.date !== d.date || old.time !== d.time || old.party !== d.party || old.email !== d.email
          if (d.email && moved && old.status === 'confirmed') await notify(db, 'changed', { reservation: id })
          return staffState(db, since())
        }, d.date),
      })
    }
    // client qui prévient de son retard : pas d'e-mail, il vient d'appeler
    case 'move': {
      const id = uuid(body.id)
      const time = whole(body.time, 0, 1439)
      return json({
        state: await transaction(async (db) => {
          const { rowCount } = await db.query('update reservations set time = $2 where id = $1', [id, time])
          if (!rowCount) throw new Refused(404, 'missing')
          return staffState(db, since())
        }, day(body.date)),
      })
    }
    case 'status': {
      const id = uuid(body.id)
      const status = oneOf(body.status, ['confirmed', 'seated', 'noshow', 'cancelled'])
      return json({
        state: await transaction(async (db) => {
          const { rows } = await db.query<{ status: string; email: string }>('select status, email from reservations where id = $1 for update', [id])
          const old = rows[0]
          if (!old) throw new Refused(404, 'missing')
          await db.query('update reservations set status = $2 where id = $1', [id, status])
          const ref = { reservation: id }
          if (old.email && old.status !== status) {
            if (status === 'cancelled') await notify(db, 'cancelled', ref)
            // rétablie après l'envoi de l'annulation : le client doit le savoir
            else if (old.status === 'cancelled' && status === 'confirmed' && (await wasSent(db, 'cancelled', ref))) await notify(db, 'changed', ref)
          }
          return staffState(db, since())
        }, day(body.date)),
      })
    }
    case 'closed': {
      const date = day(body.date)
      const service = oneOf(body.service, ['midi', 'soir'])
      return json({
        state: await transaction(async (db) => {
          await db.query(body.closed === true ? 'insert into closures (date, service) values ($1, $2) on conflict do nothing' : 'delete from closures where date = $1 and service = $2', [date, service])
          return staffState(db, since())
        }, date),
      })
    }
    case 'settings': {
      const s = (body.settings ?? {}) as Record<string, unknown>
      const values = [whole(s.seats, 1, 300), whole(s.duration, 15, 300), whole(s.lastArrival, 0, 120), whole(s.maxParty, 1, 30), whole(s.notice, 0, 1440)]
      return json({
        state: await transaction(async (db) => {
          await db.query(
            `insert into settings (seats, duration, last_arrival, max_party, notice) values ($1, $2, $3, $4, $5)
             on conflict (only_row) do update set seats = $1, duration = $2, last_arrival = $3, max_party = $4, notice = $5`,
            values,
          )
          return staffState(db, since())
        }),
      })
    }
    default:
      throw new Refused(400, 'invalid')
  }
}
