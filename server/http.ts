import { createHmac } from 'node:crypto'
import { type Details, isDate, isEmail } from '../src/lib/booking.ts'

/** Refus prévu, avec son code pour l'écran ; toute autre erreur devient un 500 sans détail. */
export class Refused extends Error {
  readonly status: number
  constructor(status: number, code: string) {
    super(code)
    this.status = status
  }
}

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

/**
 * Enveloppe commune : réglages contrôlés, requêtes d'un autre site refusées, erreurs sans détail.
 * `machine` : l'appelant n'est pas un navigateur (imprimante) ; il n'a pas d'origine, et doit prouver qui il est autrement.
 * `role` : l'accès à la base attendu. Le site branché par erreur avec l'accès du propriétaire refuse de démarrer.
 */
export const handler = (role: string, missing: () => boolean, run: (request: Request) => Promise<Response>, machine = false) => async (request: Request) => {
  try {
    const url = process.env.DATABASE_URL
    if (!url || missing() || !URL.canParse(url) || new URL(url).username !== role) {
      console.error(`Serveur : variables à vérifier (docs/reservation-serveur.md) ; DATABASE_URL doit utiliser l'accès « ${role} »`)
      throw new Refused(503, 'config')
    }
    if (request.method !== 'GET' && !machine) {
      const origin = request.headers.get('origin')
      if (!origin || new URL(origin).host !== request.headers.get('host')) throw new Refused(403, 'origin')
    }
    return await run(request)
  } catch (e) {
    if (e instanceof Refused) return json({ error: e.message }, e.status)
    console.error('Serveur :', e instanceof Error ? e.message : e)
    return json({ error: 'server' }, 500)
  }
}

export async function readBody(request: Request, max = 5000): Promise<Record<string, unknown>> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Refused(415, 'invalid')
  const text = await request.text()
  if (text.length > max) throw new Refused(413, 'invalid')
  try {
    const body: unknown = JSON.parse(text)
    if (body && typeof body === 'object' && !Array.isArray(body)) return body as Record<string, unknown>
  } catch {
    // JSON illisible : refusé ci-dessous
  }
  throw new Refused(400, 'invalid')
}

export const whole = (v: unknown, min: number, max: number) => {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) throw new Refused(400, 'invalid')
  return v
}
export const oneOf = <T extends string>(v: unknown, values: readonly T[]) => {
  const found = values.find((x) => x === v)
  if (!found) throw new Refused(400, 'invalid')
  return found
}
export const day = (v: unknown) => {
  if (typeof v !== 'string' || !isDate(v)) throw new Refused(400, 'invalid')
  return v
}
export const uuid = (v: unknown) => {
  if (typeof v !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v)) throw new Refused(400, 'invalid')
  return v
}
export const text = (v: unknown, max: number) => {
  // eslint-disable-next-line no-control-regex -- Postgres refuse le caractère nul, et les autres n'ont rien à faire dans un nom
  const s = typeof v === 'string' ? v.replace(/[\u0000-\u001f]+/g, ' ').trim() : null
  if (s === null || s.length > max) throw new Refused(400, 'invalid')
  return s
}
/** Adresse facultative ici ; le site l'exige (checkOnline, checkOrder). */
export const email = (v: unknown) => {
  const s = text(v ?? '', 254)
  if (s && !isEmail(s)) throw new Refused(400, 'invalid')
  return s
}
export function details(v: unknown): Details {
  if (!v || typeof v !== 'object') throw new Refused(400, 'invalid')
  const d = v as Record<string, unknown>
  const name = text(d.name, 80)
  if (!name) throw new Refused(400, 'invalid')
  return { date: day(d.date), time: whole(d.time, 0, 1439), party: whole(d.party, 1, 99), name, phone: text(d.phone, 24), email: email(d.email), note: text(d.note, 300) }
}

const hashed = (kind: string, value: string) => `${kind}:${createHmac('sha256', process.env.DATABASE_URL ?? '').update(value).digest('hex').slice(0, 32)}`
/** Clé d'essais par visiteur : l'IP y est hachée. x-real-ip est posée par Vercel, le visiteur ne peut pas la choisir. */
export const visitor = (request: Request, kind: string) => hashed(kind, request.headers.get('x-real-ip') ?? 'local')
/** Clé d'essais par destinataire, hachée aussi : le site ne doit pas servir à inonder la boîte de quelqu'un. */
export const recipient = (address: string) => hashed('mail', address.toLowerCase())
