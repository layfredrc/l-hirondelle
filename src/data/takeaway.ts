import { menu } from './menu.ts'
import { dishPhotos } from './dishPhotos.ts'
import { cents, choice, type OrderSection } from '../lib/order.ts'

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/**
 * Carte à emporter : celle de /carte/, plats au prix confirmé seulement, sans les sections servies en salle (`dineIn`).
 * TODO(client) : quels plats partent à emporter (plaque chauffante, bar entier vapeur ?), et au même prix ?
 */
export const takeaway: OrderSection[] = menu.sections
  .filter((s) => !s.dineIn)
  .map((s) => ({
    id: s.id,
    label: s.label,
    items: s.items.flatMap((i) => {
      const price = cents(i.price)
      if (price === null) return []
      return [{ id: slug(`${s.id} ${i.name} ${i.courses ? price : ''}`), name: i.name, cn: i.cn, photo: i.cn ? dishPhotos[i.cn] : undefined, note: i.note, spice: i.spice, price, courses: (i.courses ?? []).map((c) => ({ label: c.label, choices: c.choices.map(choice) })) }]
    }),
  }))
  .filter((s) => s.items.length > 0)
