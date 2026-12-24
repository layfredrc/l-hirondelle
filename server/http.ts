import { createHmac, timingSafeEqual } from 'node:crypto'
import { type Details, isDate } from '../src/lib/booking.ts'

/** Refus prévu, avec son code pour l'écran ; toute autre erreur devient un 500 sans détail. */
export class Refused extends Error {
  readonly status: number
  constructor(status: number, code: string) {
    super(code)
    this.status = status
  }
}

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

/** Enveloppe commune : serveur éteint hors de la version de test, requêtes d'un autre site refusées, erreurs sans détail. */
export const handler = (run: (request: Request) => Promise<Response>) => async (request: Request) => {
  try {
    // même interrupteur que l'écran : sans VITE_BOOKING=api (le site public), l'API n'existe pas
    if (process.env.VITE_BOOKING !== 'api') throw new Refused(404, 'off')
    if (!process.env.DATABASE_URL || !process.env.STAFF_PASSWORD || (process.env.SESSION_SECRET ?? '').length < 32) {
      console.error('Réservation : DATABASE_URL, STAFF_PASSWORD ou SESSION_SECRET (32 caractères minimum) manquant')
      throw new Refused(503, 'config')
    }
    if (request.method !== 'GET') {
      const origin = request.headers.get('origin')
      if (!origin || new URL(origin).host !== request.headers.get('host')) throw new Refused(403, 'origin')
    }
    return await run(request)
  } catch (e) {
    if (e instanceof Refused) return json({ error: e.message }, e.status)
    console.error('Réservation :', e instanceof Error ? e.message : e)
    return json({ error: 'server' }, 500)
  }
}

export async function readBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Refused(415, 'invalid')
  const text = await request.text()
  if (text.length > 5000) throw new Refused(413, 'invalid')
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
const text = (v: unknown, max: number) => {
  // eslint-disable-next-line no-control-regex -- Postgres refuse le caractère nul, et les autres n'ont rien à faire dans un nom
  const s = typeof v === 'string' ? v.replace(/[\u0000-\u001f]+/g, ' ').trim() : null
  if (s === null || s.length > max) throw new Refused(400, 'invalid')
  return s
}
export function details(v: unknown): Details {
  if (!v || typeof v !== 'object') throw new Refused(400, 'invalid')
  const d = v as Record<string, unknown>
  const name = text(d.name, 80)
  if (!name) throw new Refused(400, 'invalid')
  return { date: day(d.date), time: whole(d.time, 0, 1439), party: whole(d.party, 1, 99), name, phone: text(d.phone, 24), note: text(d.note, 300) }
}

// --- connexion de la maison ---
const COOKIE = '__Host-gestion'
const DAYS = 30
// le mot de passe entre dans la clé : le changer déconnecte tous les appareils
const sign = (s: string) => createHmac('sha256', `${process.env.SESSION_SECRET}\n${process.env.STAFF_PASSWORD}`).update(s).digest('hex')
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)))

export const isPassword = (v: unknown) => typeof v === 'string' && same(v, process.env.STAFF_PASSWORD ?? '')
export function openSession() {
  const until = String(Date.now() + DAYS * 86_400_000)
  return { 'Set-Cookie': `${COOKIE}=${until}.${sign(until)}; Path=/; Max-Age=${DAYS * 86_400}; HttpOnly; Secure; SameSite=Strict` }
}
export const closeSession = () => ({ 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` })
export function requireStaff(request: Request) {
  const token = request.headers.get('cookie')?.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? ''
  const [until, mac] = token.split('.')
  if (!until || !mac || !same(mac, sign(until)) || Number(until) < Date.now()) throw new Refused(401, 'login')
}

/** Clé d'essais par visiteur : l'IP y est hachée. x-real-ip est posée par Vercel, le visiteur ne peut pas la choisir. */
export const visitor = (request: Request, kind: string) => `${kind}:${sign(request.headers.get('x-real-ip') ?? 'local').slice(0, 32)}`
