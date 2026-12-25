import { isEmail, isPhone } from './booking.ts'
import { type Contact, customerKey, validContact } from './customers.ts'

/** Fichiers de clients, à l'import et à l'export. Sans écran ni réseau : testé par scripts/check-customers.ts. */
export type Cell = string | number | boolean | Date | null | undefined
export type Field = 'name' | 'first' | 'phone' | 'email' | 'note'
export const FIELDS: Field[] = ['name', 'first', 'phone', 'email', 'note']
/** Colonne de chaque information, ou -1. */
export type Columns = Record<Field, number>
export type FileProblem = 'type' | 'unreadable' | 'empty' | 'size'
export class FileError extends Error {
  readonly problem: FileProblem
  constructor(problem: FileProblem) {
    super(problem)
    this.problem = problem
  }
}
export const MAX_ROWS = 10_000
const MAX_BYTES = 5_000_000

/** Excel en français enregistre ses CSV en Windows-1252, les autres logiciels en UTF-8. */
export function decode(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('windows-1252').decode(bytes)
  }
}

/** Point-virgule (Excel en français), virgule ou tabulation, selon la première ligne. Un texte entre guillemets peut contenir les trois, et des retours à la ligne. */
export function parseCsv(source: string): string[][] {
  let text = source.replace(/^\ufeff/, '')
  const forced = /^sep=(.)\r?\n/i.exec(text)
  if (forced) text = text.slice(forced[0].length)
  const head = (/^\s*(.*)/.exec(text)?.[1] ?? '').replace(/"[^"]*"/g, '')
  const count = (d: string) => head.split(d).length
  const delimiter = forced?.[1] ?? [';', ',', '\t'].reduce((a, b) => (count(b) > count(a) ? b : a))
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const endCell = () => {
    row.push(cell)
    cell = ''
  }
  const endRow = () => {
    endCell()
    rows.push(row)
    row = []
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (text[i + 1] === '"') cell += text[++i]
      else quoted = false
    } else if (c === '"' && cell === '') quoted = true
    else if (c === delimiter) endCell()
    else if (c === '\n') endRow()
    else if (c === '\r') {
      if (text[i + 1] !== '\n') endRow()
    } else cell += c
  }
  if (cell || row.length) endRow()
  return rows
}

/** L'apostrophe de tête force le texte dans un tableur (toCsv en pose une). */
const read = (v: Cell) => (v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v)).replace(/\s+/g, ' ').trim().replace(/^'(?=[=+\-@])/, '')

/** Premier numéro lisible de la case. Un tableur qui l'a pris pour un nombre lui a retiré son 0, ou son + devant 33. */
export function readPhone(v: Cell): string {
  for (const part of read(v).split(/[/;,|]|\bou\b/)) {
    const text = part.replace(/[^+\d\s.()-]/g, '').replace(/^[\s.()-]+/, '').trim()
    const digits = text.replace(/\D/g, '')
    const phone = /^[1-9]\d{8}$/.test(digits) ? `0${digits}` : /^33[1-9]\d{8}$/.test(digits) ? `+${digits}` : text
    if (phone.length <= 24 && isPhone(phone)) return phone
  }
  return ''
}
const readEmail = (v: Cell) => read(v).replace(/^mailto:/i, '').split(/[\s;,]+/).find(isEmail) ?? ''

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const NAMES: [Field, RegExp][] = [
  ['email', /mail|courriel/],
  ['phone', /tel|phone|mobile|portable|gsm/],
  ['first', /prenom|first ?name|given/],
  ['note', /^(note|commentaire|remarque|observation|memo|comment)s?\b/],
  ['name', /\bnoms?\b|^client|^contact$|\bname\b|surname/],
]
const letter = (i: number): string => (i < 26 ? '' : letter(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26))

export type Sheet = { headers: string[]; rows: Cell[][]; /** Numéro, dans le fichier, de la première ligne de `rows`. */ firstLine: number; columns: Columns }

/** Titres et colonnes reconnus par leur nom, sinon par leur contenu ; un fichier sans titres est accepté. */
export function readSheet(all: Cell[][]): Sheet {
  const filled = (r: Cell[]) => r.filter((c) => read(c) !== '').length
  const start = Math.max(0, all.slice(0, 10).findIndex((r) => filled(r) >= 2)) // un titre peut précéder le tableau
  const top = all[start] ?? []
  const titled = !top.some((c) => readPhone(c) || readEmail(c))
  const rows = all.slice(titled ? start + 1 : start)
  if (!rows.some((r) => filled(r) > 0)) throw new FileError('empty')
  if (rows.length > MAX_ROWS) throw new FileError('size')
  const width = [top, ...rows].reduce((n, r) => Math.max(n, r.length), 0)
  const headers = Array.from({ length: width }, (_, i) => (titled && read(top[i])) || `Colonne ${letter(i)}`)
  const columns: Columns = { name: -1, first: -1, phone: -1, email: -1, note: -1 }
  const free = (i: number) => !Object.values(columns).includes(i)
  if (titled)
    headers.forEach((h, i) => {
      const field = NAMES.find(([, name]) => name.test(plain(h)))?.[0]
      if (field && columns[field] < 0) columns[field] = i
    })
  const sample = rows.slice(0, 50)
  /** Première colonne libre dont la plupart des cases remplies passent le test. */
  const mostly = (test: (c: Cell) => unknown) =>
    headers.findIndex((_, i) => {
      const cells = sample.map((r) => r[i]).filter((c) => read(c) !== '')
      return free(i) && cells.length > 0 && cells.filter(test).length > cells.length / 2
    })
  if (columns.email < 0) columns.email = mostly(readEmail)
  if (columns.phone < 0) columns.phone = mostly(readPhone)
  if (!titled) columns.name = mostly((c) => /\p{L}{2}/u.test(read(c)))
  return { headers, rows, firstLine: (titled ? start + 1 : start) + 1, columns }
}

/** Clients prêts à enregistrer, un par téléphone ou e-mail ; la dernière ligne l'emporte, sans effacer ce que les autres disaient. */
export function toContacts({ rows, firstLine }: Sheet, columns: Columns) {
  const contacts = new Map<string, Contact>()
  const skipped: number[] = []
  rows.forEach((row, i) => {
    if (row.every((c) => read(c) === '')) return
    const at = (f: Field) => (columns[f] < 0 ? '' : row[columns[f]])
    const c: Contact = {
      name: `${read(at('first'))} ${read(at('name'))}`.trim().slice(0, 80).trim(),
      phone: readPhone(at('phone')),
      email: readEmail(at('email')),
      note: read(at('note')).slice(0, 300).trim(),
    }
    const key = customerKey(c.phone, c.email)
    if (!key || !validContact(c)) return void skipped.push(firstLine + i)
    const old = contacts.get(key)
    contacts.set(key, old ? { name: c.name || old.name, phone: c.phone || old.phone, email: c.email || old.email, note: c.note || old.note } : c)
  })
  return { contacts, skipped }
}

export async function openFile(file: File): Promise<Sheet> {
  if (file.size > MAX_BYTES) throw new FileError('size')
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (/\.(csv|tsv|txt)$/i.test(file.name)) return readSheet(parseCsv(decode(bytes)))
  if (!/\.xlsx$/i.test(file.name)) throw new FileError('type')
  // version sans « worker » : la CSP du back-office les interdit
  const excel = await import('read-excel-file/universal-single-thread')
  let rows: Cell[][]
  try {
    rows = (await excel.readSheet(bytes.buffer)) as Cell[][]
  } catch {
    throw new FileError('unreadable')
  }
  return readSheet(rows)
}

/** Lisible par Excel en français : point-virgule, UTF-8 annoncé. Un nom tapé par un visiteur et commençant par « = » ne doit pas devenir une formule. */
export const toCsv = (rows: (string | number)[][]) =>
  '\ufeff' + rows.map((r) => r.map((v) => {
    if (typeof v === 'number') return String(v).replace('.', ',')
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
    return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
  }).join(';')).join('\r\n')

export async function toExcel(rows: (string | number)[][]): Promise<Blob> {
  const { default: write } = await import('write-excel-file/universal-single-thread')
  const cells = rows.map((r, y) => r.map((value) => (typeof value === 'number' ? { value, type: Number } : { value, type: String, ...(y === 0 ? { fontWeight: 'bold' as const } : {}) })))
  return write(cells, { columns: rows[0].map((_, i) => ({ width: [28, 18, 30, 36][i] ?? 16 })), stickyRowsCount: 1 }).toBlob()
}
