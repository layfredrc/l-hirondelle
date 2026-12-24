import { createHmac, timingSafeEqual } from 'node:crypto'
import { handler, Refused } from '../../server/http.ts'

/** Fonctions de la gestion : accès complet à l'agenda, mot de passe et clé obligatoires. */
export const staffHandler = (run: (request: Request) => Promise<Response>) => handler('hirondelle_gestion', () => !process.env.STAFF_PASSWORD || (process.env.SESSION_SECRET ?? '').length < 32, run)

const COOKIE = '__Host-gestion'
const DAYS = 30
// le mot de passe entre dans la clé : le changer déconnecte tous les appareils
const sign = (s: string) => createHmac('sha256', `${process.env.SESSION_SECRET}\n${process.env.STAFF_PASSWORD}`).update(s).digest('hex')
/** Comparaison à durée constante. */
export const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)))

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
