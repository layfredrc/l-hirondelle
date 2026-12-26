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
