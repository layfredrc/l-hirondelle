import { menu, secretMenu } from '../../src/data/menu'
import { amount } from '../../src/lib/customers'
import type { PlacedLine } from '../../src/lib/order'

/** Un plat de la carte, en tuile. `price` vide : la maison ne l'a pas encore confirmé. */
export type Tile = { key: string; name: string; cn?: string; price: string; find: string }
/** Un plat ajouté à la fiche. `tile` vide : saisi à la main. Le prix proposé se corrige (supplément d'un menu, prix du jour). */
export type Served = { id: number; tile: string; name: string; cn?: string; price: string; qty: number }

export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/’/g, "'")
const pinyin = (cn?: string) => secretMenu.dishes.find((d) => d.cn === cn)?.pinyin ?? ''
const tile = (name: string, cn?: string, price = ''): Tile => ({ key: `${name} ${price}`, name, cn, price: price.replace(/\s*€$/, ''), find: plain(`${name} ${cn ?? ''} ${pinyin(cn)}`) })

const sections = menu.sections.filter((s) => s.items.length > 0).map((s) => ({ id: s.id, label: s.label, tiles: s.items.map((i) => tile(i.courses ? `${i.name} à ${i.price}` : i.name, i.cn, i.price)) }))
const known = new Set(sections.flatMap((s) => s.tiles.map((t) => t.cn)))
/** La carte, puis les plats de la Carte Secrète qui n'y sont pas déjà. */
export const CARD = [...sections, { id: 'secrete', label: secretMenu.title, tiles: secretMenu.dishes.filter((d) => !known.has(d.cn)).map((d) => tile(d.name, d.cn)) }]

/** null tant qu'il manque un plat, un nom ou un prix. */
export function placed(served: Served[]): { lines: PlacedLine[]; total: number } | null {
  const lines = served.map((s) => ({ name: s.name.trim(), cn: s.cn, choices: [], note: '', qty: s.qty, unit: amount(s.price) ?? 0 }))
  return lines.length > 0 && lines.every((l) => l.name && l.unit > 0) ? { lines, total: lines.reduce((sum, l) => sum + l.unit * l.qty, 0) } : null
}
