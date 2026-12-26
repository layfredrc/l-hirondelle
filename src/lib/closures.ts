import { addDays, formatDate, HORIZON, longDate, type Now, openServices, parisNow, servicesOn } from './booking.ts'
import { fmt, type HoursRow } from './openStatus.ts'

/** Ce que le site dit des fermetures décidées par la maison (`closures` : « date:service »), en plus des horaires habituels. */
const PART = { midi: 'ce midi', soir: 'ce soir' }

/** « Fermé aujourd'hui », « Fermé ce soir »… ; null si tous les services qui restent sont assurés. */
export function closedToday(closures: string[], hours: HoursRow[], now: Now): string | null {
  const open = openServices(closures, hours, now.date)
  const all = servicesOn(hours, now.date)
  const ahead = all.filter((s) => s.end > now.min)
  const closed = ahead.filter((s) => !open.some((o) => o.id === s.id))
  if (closed.length === 0) return null
  return closed.length === all.length ? "Fermé aujourd'hui" : `Fermé ${PART[closed[0].id]}`
}

/** Statut du moment, à l'heure de Bordeaux : « Ouvert · jusqu'à 22h30 », « Ouvre à 19h00 », « Fermé le lundi », « Fermé aujourd'hui · ouvre demain à 12h00 »… */
export function openStatus(closures: string[], hours: HoursRow[], at = new Date()): string {
  const now = parisNow(at)
  const weekday = (date: string) => formatDate(date, { weekday: 'long' })
  if (servicesOn(hours, now.date).length === 0) return `Fermé le ${weekday(now.date)}`

  const open = openServices(closures, hours, now.date)
  const closed = closedToday(closures, hours, now)
  const service = open.find((s) => now.min < s.end)
  if (service) {
    if (now.min < service.start && closed && service.id === 'soir') return `${closed} · ouvre à ${fmt(service.start)}`
    const status = now.min >= service.start ? `Ouvert · jusqu'à ${fmt(service.end)}` : `Ouvre à ${fmt(service.start)}`
    return closed ? `${status} · ${closed.toLowerCase()}` : status
  }
  const tomorrow = addDays(now.date, 1)
  const first = openServices(closures, hours, tomorrow)[0]
  return `${closed ?? 'Fermé'} · ${first ? `ouvre demain à ${fmt(first.start)}` : `fermé demain (${weekday(tomorrow)})`}`
}

/** Fermetures à venir, une par ligne ; des jours qui se suivent n'en font qu'une (le jour de repos habituel ne la coupe pas). */
export function closureLines(closures: string[], hours: HoursRow[], now: Now): string[] {
  const runs: { from: string; to: string; part?: string }[] = []
  let current: (typeof runs)[number] | null = null
  for (let date = now.date; date <= addDays(now.date, HORIZON); date = addDays(date, 1)) {
    const all = servicesOn(hours, date)
    if (all.length === 0) continue
    const open = openServices(closures, hours, date)
    const closed = all.filter((s) => (date > now.date || s.end > now.min) && !open.some((o) => o.id === s.id))
    if (open.length > 0 || closed.length === 0) {
      current = null
      for (const s of closed) runs.push({ from: date, to: date, part: s.id })
    } else if (current) current.to = date
    else runs.push((current = { from: date, to: date }))
  }
  return runs.map(({ from, to, part }) => (from === to ? `${longDate(from)}${part ? `, ${part}` : ''}` : `du ${longDate(from)} au ${longDate(to)}`))
}
