// Police du ticket imprimé (gestion/server/ticket-font.bin) : Noto Sans SC Medium 24 px en noir et blanc, latin + les 6 763 caractères chinois de GB2312.
// À relancer seulement pour changer la police :
//   npm pack @fontsource/noto-sans-sc, l'extraire, puis : node scripts/make-ticket-font.mjs <dossier package> (Playwright requis)
// Format (gzip) : nombre de signes (u16), puis code (u16) + largeur (u8) par signe, puis 32 rangées de 3 octets par signe.
import { createRequire } from 'node:module'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'

const { chromium } = createRequire(import.meta.url)('playwright')
const dir = process.argv[2]
const gb = new TextDecoder('gb2312')
const chars = new Set()
const range = (a, b) => { for (let c = a; c <= b; c++) chars.add(String.fromCharCode(c)) }
range(0x20, 0x7e); range(0xa0, 0x17f) // latin, accents compris
for (const c of '–—‘’“”„…•€×□') chars.add(c)
for (let hi = 0xa1; hi <= 0xf7; hi++) for (let lo = 0xa1; lo <= 0xfe; lo++) {
  const c = gb.decode(Uint8Array.of(hi, lo))
  if (c.length === 1 && c !== '\ufffd' && !/[\ue000-\uf8ff]/.test(c)) chars.add(c)
}
const list = [...chars].sort()

const browser = await chromium.launch()
const page = await browser.newPage()
await page.route('http://font/**', (r) => {
  const file = normalize(join(dir, new URL(r.request().url()).pathname))
  return existsSync(file) && file.startsWith(normalize(dir)) ? r.fulfill({ body: readFileSync(file), contentType: file.endsWith('css') ? 'text/css' : 'font/woff2' }) : r.fulfill({ contentType: 'text/html', body: '<link rel=stylesheet href=500.css><canvas>' })
})
await page.goto('http://font/x', { waitUntil: 'load' })
const glyphs = await page.evaluate(async (list) => {
  await document.fonts.load("500 24px 'Noto Sans SC'", list.join(''))
  const canvas = document.querySelector('canvas')
  canvas.width = 24; canvas.height = 32
  const g = canvas.getContext('2d', { willReadFrequently: true })
  return list.map((c) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 24, 32)
    g.fillStyle = '#000'; g.font = "500 24px 'Noto Sans SC'"
    const w = Math.min(24, Math.max(1, Math.round(g.measureText(c).width)))
    g.fillText(c, 0, 25)
    const px = g.getImageData(0, 0, 24, 32).data
    const rows = Array(96).fill(0)
    for (let i = 0; i < 768; i++) if (px[i * 4] < 140) rows[i >> 3] |= 128 >> (i & 7)
    return [w, rows]
  })
}, list)
await browser.close()
const head = Buffer.alloc(2 + list.length * 3)
head.writeUInt16BE(list.length)
list.forEach((c, i) => { head.writeUInt16BE(c.charCodeAt(0), 2 + i * 3); head[4 + i * 3] = glyphs[i][0] })
const out = gzipSync(Buffer.concat([head, ...glyphs.map((g) => Buffer.from(g[1]))]), { level: 9 })
writeFileSync(new URL('../gestion/server/ticket-font.bin', import.meta.url), out)
console.log(`${list.length} signes, ${Math.round(out.length / 1024)} Ko`)
