import { readFileSync } from 'node:fs'
import { crc32, deflateSync, gunzipSync } from 'node:zlib'
import { TEST } from '../../src/data/emails.ts'
import { longDate, parisNow } from '../../src/lib/booking.ts'
import { fmt } from '../../src/lib/openStatus.ts'
import { euros, type Order } from '../../src/lib/order.ts'

/**
 * Le ticket est une IMAGE : la même pour toutes les marques, chinois compris, quelles que soient les polices de l'imprimante.
 * Papier de 80 mm : 576 points de large. Police : scripts/make-ticket-font.mjs (Noto Sans SC, licence OFL).
 */
export const WIDTH = 576
export type TicketKind = 'order' | 'copy' | 'cancelled'
export type Bitmap = { height: number; /** 1 bit par point, 1 = noir, 72 octets par rangée. */ data: Buffer }

const LINE = 32
const font = gunzipSync(readFileSync(new URL('./ticket-font.bin', import.meta.url)))
const count = font.readUInt16BE(0)
const glyphs = new Map(Array.from({ length: count }, (_, i) => [font.readUInt16BE(2 + i * 3), { width: font[4 + i * 3], at: 2 + count * 3 + i * 96 }]))
/** Signe absent de la police (emoji, caractère rare) : un carré, plutôt qu'un trou. */
const glyph = (c: string) => glyphs.get(c.codePointAt(0) ?? 0) ?? glyphs.get(0x25a1)!
const measure = (s: string) => [...s].reduce((w, c) => w + glyph(c).width, 0)

/** Coupe entre les mots, ou entre deux caractères chinois ; un mot trop long est coupé. */
export function wrap(text: string, max: number): string[] {
  const clean = text.normalize('NFC').replace(/[\u202f\u2009]/g, '\u00a0').replace(/’/g, "'") // l'apostrophe courbe de la police est large comme un caractère chinois
    .replace(/[\u200b-\u200f]|[\ufe00-\ufe0f]/g, '').replace(/[ \t\r\n]+/g, ' ').trim()
  const lines: string[] = []
  let line = ''
  const put = (part: string) => {
    if (measure((line + part).trimEnd()) > max) {
      if (line) lines.push(line.trimEnd())
      line = ''
    }
    line += part
  }
  for (const part of clean.match(/[\u2e80-\uffef]|[^ \u2e80-\uffef]+ ?| /g) ?? []) {
    if (measure(part.trimEnd()) > max) for (const c of part) put(c)
    else put(part)
  }
  return line.trim() ? [...lines, line.trimEnd()] : lines
}

type Pixels = { w: number; h: number; on: Uint8Array }
/** Agrandit deux fois en lissant les diagonales (Scale2x) : net sur du papier, sans seconde police. */
function double({ w, h, on }: Pixels): Pixels {
  const out = new Uint8Array(w * h * 4)
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : on[y * w + x])
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [p, a, b, c, d] = [at(x, y), at(x, y - 1), at(x + 1, y), at(x - 1, y), at(x, y + 1)]
      const i = y * 4 * w + x * 2
      out[i] = c === a && c !== d && a !== b ? a : p
      out[i + 1] = a === b && a !== c && b !== d ? b : p
      out[i + 2 * w] = d === c && d !== b && c !== a ? c : p
      out[i + 2 * w + 1] = b === d && b !== a && d !== c ? d : p
    }
  return { w: w * 2, h: h * 2, on: out }
}

type Style = { x?: number; size?: 1 | 2 | 4; align?: 'center' | 'right'; /** Blanc sur noir. */ bar?: boolean }
class Paper {
  private rows: Uint8Array[] = []
  private blank = (n: number, on = 0) => Array.from({ length: n }, () => new Uint8Array(WIDTH).fill(on))
  gap(n: number) {
    this.rows.push(...this.blank(n))
  }
  rule() {
    this.rows.push(...this.blank(10), ...this.blank(3, 1), ...this.blank(10))
  }
  /** Écrit et passe à la ligne ; rend le nombre de rangées. */
  text(value: string, { x = 0, size = 1, align, bar = false }: Style = {}) {
    const start = this.rows.length
    const pad = bar ? 12 : 0
    for (const line of wrap(value, Math.floor((WIDTH - x - 2 * pad) / size))) {
      let px: Pixels = { w: measure(line), h: LINE, on: new Uint8Array(measure(line) * LINE) }
      let left = 0
      for (const c of line) {
        const { width, at } = glyph(c)
        for (let y = 0; y < LINE; y++) for (let i = 0; i < width; i++) if (font[at + y * 3 + (i >> 3)] & (128 >> (i & 7))) px.on[y * px.w + left + i] = 1
        left += width
      }
      for (let s: number = size; s > 1; s /= 2) px = double(px)
      const rows = this.blank(px.h)
      if (bar) for (const r of rows) r.fill(1, x)
      const from = align === 'center' ? x + ((WIDTH - x - px.w) >> 1) : align === 'right' ? WIDTH - px.w - pad : x + pad
      for (let y = 0; y < px.h; y++) for (let i = 0; i < px.w; i++) if (px.on[y * px.w + i]) rows[y][from + i] = bar ? 0 : 1
      this.rows.push(...rows)
    }
    return this.rows.length - start
  }
  /** Le bloc suivant part de la même hauteur (quantité à gauche, plat à droite). */
  beside(height: number, draw: () => void) {
    const top = this.rows.splice(this.rows.length - height)
    const start = this.rows.length
    draw()
    if (this.rows.length < start + height) this.gap(start + height - this.rows.length)
    top.forEach((r, y) => r.forEach((on, i) => { if (on) this.rows[start + y][i] = 1 }))
  }
  bitmap(): Bitmap {
    const data = Buffer.alloc(this.rows.length * (WIDTH / 8))
    this.rows.forEach((r, y) => r.forEach((on, i) => { if (on) data[y * (WIDTH / 8) + (i >> 3)] |= 128 >> (i & 7) }))
    return { height: this.rows.length, data }
  }
}

/** Ticket de cuisine : l'heure et le numéro d'abord, le nom chinois en grand, les précisions en blanc sur noir. `unsure` : l'essai d'avant est resté sans réponse. */
export function drawTicket(o: Order, kind: TicketKind, unsure = false): Bitmap {
  const p = new Paper()
  if (TEST) p.text('ESSAI', { align: 'center' })
  if (kind === 'cancelled') {
    p.text('ANNULÉE', { size: 2, align: 'center', bar: true })
    p.text('Ne pas préparer', { align: 'center', bar: true })
  } else if (kind === 'copy') p.text('COPIE, déjà imprimée', { align: 'center', bar: true })
  else if (unsure) p.text(`PEUT-ÊTRE EN DOUBLE : vérifier le n° ${o.number}`, { align: 'center', bar: true })
  p.gap(8)
  p.text(`À EMPORTER n° ${o.number}`, { size: 2, align: 'center' })
  p.text(fmt(o.time), { size: 4, align: 'center' })
  const date = longDate(o.date)
  p.text(o.date === parisNow().date ? `Aujourd'hui, ${date}` : date.toUpperCase(), { align: 'center', bar: o.date !== parisNow().date })
  p.rule()
  p.text(o.name, { size: 2 })
  p.text(o.phone)
  p.rule()
  for (const l of o.lines) {
    p.beside(p.text(`${l.qty}×`, { size: 2 }), () => {
      if (l.cn) p.text(l.cn, { x: 92, size: 2 })
      p.text(l.name, { x: 92, size: l.cn ? 1 : 2 })
      for (const c of l.choices) p.text(`• ${c}`, { x: 92 })
      if (l.note) p.text(l.note, { x: 92, bar: true })
    })
    p.gap(14)
  }
  p.rule()
  p.beside(p.text('Total'), () => p.text(euros(o.total), { size: 2, align: 'right' }))
  p.text('À régler au retrait. Bon de commande, pas un ticket de caisse.')
  p.gap(24)
  return p.bitmap()
}

/** PNG en noir et blanc, 1 bit par point. */
export function png({ height, data }: Bitmap): Buffer {
  const row = WIDTH / 8
  const raw = Buffer.alloc(height * (row + 1))
  for (let y = 0; y < height; y++) for (let i = 0; i < row; i++) raw[y * (row + 1) + 1 + i] = data[y * row + i] ^ 255
  const chunk = (type: string, body: Buffer) => {
    const named = Buffer.concat([Buffer.from(type, 'latin1'), body])
    const out = Buffer.alloc(named.length + 8)
    out.writeUInt32BE(body.length)
    named.copy(out, 4)
    out.writeUInt32BE(crc32(named), named.length + 4)
    return out
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(WIDTH)
  head.writeUInt32BE(height, 4)
  head[8] = 1
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
