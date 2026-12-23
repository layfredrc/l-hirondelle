import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import subsetFont from 'subset-font'
import { defineConfig, type Plugin } from 'vite'

/** Les textes de /zh/ : inutiles aux pages françaises et au pinceau (noms de plats, enseigne : dans content.fr.ts). */
const ZH_CONTENT = 'content.zh.ts'

/** Caractères chinois présents dans src/ (contenu, composants). Avec `zh` : aussi les textes de /zh/ et la ponctuation pleine chasse. */
function cjkChars(zh: boolean, dir = 'src', found = new Set<string>()): Set<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) cjkChars(zh, path, found)
    else if (/\.(tsx?|css)$/.test(entry.name) && (zh || entry.name !== ZH_CONTENT))
      for (const c of readFileSync(path, 'utf8').match(zh ? /[\u3000-\u303f㐀-鿿\uff00-\uffef]/gu : /[㐀-鿿]/gu) ?? []) found.add(c)
  }
  return found
}
const charList = (zh: boolean) => [...cjkChars(zh)].sort().join('')

/**
 * Les polices chinoises réduites aux caractères du site, recalculés à chaque build / chargement en dev :
 * - `__CN_FONT_TEXT__` (toutes les pages) et `__ZH_FONT_TEXT__` (/zh/) : le paramètre `text=` de Google Fonts ;
 * - Zhuque Fangsong (OFL, absente de Google Fonts), le texte courant de /zh/ : taillée ici, servie par le site.
 */
function cnFonts(): Plugin {
  const source = 'node_modules/@fontpkg/zhuque-fangsong-technical-preview/ZhuqueFangsong-Regular.ttf'
  let cache: { text: string; font: Promise<Buffer> } | undefined
  const fangsong = () => {
    const text = charList(true)
    if (cache?.text !== text) cache = { text, font: subsetFont(readFileSync(source), text, { targetFormat: 'woff2' }) }
    return cache.font
  }
  const fileName = () => `fonts/zhuque-fangsong-${createHash('sha256').update(charList(true)).digest('hex').slice(0, 8)}.woff2`

  return {
    name: 'cn-fonts',
    transformIndexHtml: (html) => {
      const page = html
        .replaceAll('__CN_FONT_TEXT__', encodeURIComponent(charList(false)))
        .replaceAll('__ZH_FONT_TEXT__', encodeURIComponent(charList(true)))
      if (!html.includes('<html lang="zh')) return page
      const url = `/${fileName()}`
      return {
        html: page,
        tags: [
          { tag: 'link', attrs: { rel: 'preload', href: url, as: 'font', type: 'font/woff2', crossorigin: true }, injectTo: 'head' },
          { tag: 'style', children: `@font-face{font-family:'Zhuque Fangsong';src:url('${url}') format('woff2');font-weight:400;font-display:swap}`, injectTo: 'head' },
        ],
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/fonts/zhuque-fangsong-')) return next()
        fangsong().then((font) => res.setHeader('Content-Type', 'font/woff2').end(font), next)
      })
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: fileName(), source: await fangsong() })
    },
  }
}

const pages = ['index.html', 'carte/index.html', 'a-propos/index.html']

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), cnFonts()],
  // trois pages (l'accueil, la carte, « À propos »), en français à la racine et en chinois sous /zh/
  build: { rollupOptions: { input: [...pages, ...pages.map((page) => `zh/${page}`)] } },
})
