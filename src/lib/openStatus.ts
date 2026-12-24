export const WEEK = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
export const toMin = (t: string) => {
  const [h, m] = t.split('h').map(Number)
  return h * 60 + (m || 0)
}
export const fmt = (min: number) => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`

export type HoursRow = { days: string; slots: string[] }

/** Jours fermés et services (minutes depuis minuit), lus dans les horaires de content.ts. */
export function openingHours(hours: HoursRow[]) {
  // shortcut: créneaux de la première ligne ouverte supposés valables tous les jours non fermés ; à revoir si les horaires varient selon le jour
  return {
    closedDays: hours.filter((r) => r.slots[0] === 'Fermé').map((r) => r.days.toLowerCase()),
    slots: (hours.find((r) => r.slots[0] !== 'Fermé')?.slots ?? []).map((s) => s.split(/\s*–\s*/).map(toMin)),
  }
}

/** Statut du moment, à l'heure de Bordeaux : « Ouvert · jusqu'à 22h30 », « Ouvre à 19h00 », « Fermé le lundi »… */
export function openStatus(hours: HoursRow[], now = new Date()): string {
  const { closedDays, slots } = openingHours(hours)
  const parts = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const day = get('weekday')
  const min = Number(get('hour')) * 60 + Number(get('minute'))
  const isClosed = (d: string) => closedDays.includes(d)

  if (isClosed(day)) return `Fermé le ${day}`
  const current = slots.find(([a, b]) => min >= a && min < b)
  if (current) return `Ouvert · jusqu'à ${fmt(current[1])}`
  const next = slots.find(([a]) => min < a)
  if (next) return `Ouvre à ${fmt(next[0])}`
  const tomorrow = WEEK[(WEEK.indexOf(day) + 1) % 7]
  const first = slots[0] ? fmt(slots[0][0]) : ''
  return isClosed(tomorrow) ? `Fermé · fermé demain (${tomorrow})` : `Fermé · ouvre demain à ${first}`
}
