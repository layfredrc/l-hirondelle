import { tooMany } from '../../server/db.ts'
import { json, readBody, Refused, visitor } from '../../server/http.ts'
import { closeSession, isPassword, openSession, staffHandler } from '../server/session.ts'

/** Connexion de la maison : un mot de passe commun, 10 essais par quart d'heure et par visiteur. */
export const POST = staffHandler(async (request) => {
  const { password } = await readBody(request)
  if (await tooMany(visitor(request, 'login'), 10, 15)) throw new Refused(429, 'busy')
  if (!isPassword(password)) throw new Refused(401, 'password')
  return json({ ok: true }, 200, openSession())
})

export const DELETE = staffHandler(async () => json({ ok: true }, 200, closeSession()))
