import type { Locale } from './locale'

const WEEK = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const toMin = (t: string) => {
  const [h, m] = t.split('h').map(Number)
  return h * 60 + (m || 0)
}

export type HoursRow = { days: string; slots: string[] }

const zhDay = (day: string) => `星期${'日一二三四五六'[WEEK.indexOf(day)]}`
const clock = (min: number, sep: string) => `${Math.floor(min / 60)}${sep}${String(min % 60).padStart(2, '0')}`

const words = {
  fr: {
    closedOn: (day: string) => `Fermé le ${day}`,
    openUntil: (min: number) => `Ouvert · jusqu'à ${clock(min, 'h')}`,
    opensAt: (min: number) => `Ouvre à ${clock(min, 'h')}`,
    closedTomorrow: (day: string) => `Fermé · fermé demain (${day})`,
    opensTomorrow: (min: number) => `Fermé · ouvre demain à ${clock(min, 'h')}`,
  },
  zh: {
    closedOn: (day: string) => `${zhDay(day)}休息`,
    openUntil: (min: number) => `营业中 · 至 ${clock(min, ':')}`,
    opensAt: (min: number) => `${clock(min, ':')} 开门`,
    closedTomorrow: (day: string) => `已打烊 · 明天（${zhDay(day)}）休息`,
    opensTomorrow: (min: number) => `已打烊 · 明天 ${clock(min, ':')} 开门`,
  },
}

/** Statut du moment, à l'heure de Bordeaux : « Ouvert · jusqu'à 22h30 », « Ouvre à 19h00 »… `hours` : toujours les horaires français (content.fr.ts), la langue ne change que la phrase. */
export function openStatus(hours: HoursRow[], now = new Date(), lang: Locale = 'fr'): string {
  // shortcut: créneaux de la première ligne ouverte supposés valables tous les jours non fermés ; à revoir si les horaires varient selon le jour
  const say = words[lang]
  const closedDays = hours.filter((r) => r.slots[0] === 'Fermé').map((r) => r.days.toLowerCase())
  const slots = (hours.find((r) => r.slots[0] !== 'Fermé')?.slots ?? []).map((s) => s.split(/\s*–\s*/).map(toMin))
  const parts = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const day = get('weekday')
  const min = Number(get('hour')) * 60 + Number(get('minute'))
  const isClosed = (d: string) => closedDays.includes(d)

  if (isClosed(day)) return say.closedOn(day)
  const current = slots.find(([a, b]) => min >= a && min < b)
  if (current) return say.openUntil(current[1])
  const next = slots.find(([a]) => min < a)
  if (next) return say.opensAt(next[0])
  const tomorrow = WEEK[(WEEK.indexOf(day) + 1) % 7]
  return isClosed(tomorrow) || !slots[0] ? say.closedTomorrow(tomorrow) : say.opensTomorrow(slots[0][0])
}
