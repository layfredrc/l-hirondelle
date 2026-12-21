import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Caractères chinois présents dans src/ (contenu, composants). */
function cjkChars(dir: string, found = new Set<string>()): Set<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) cjkChars(path, found)
    else if (/\.(tsx?|css)$/.test(entry.name))
      for (const c of readFileSync(path, 'utf8').match(/[㐀-鿿]/gu) ?? []) found.add(c)
  }
  return found
}

/**
 * Noto Serif SC réduite aux caractères du site (`text=` de Google Fonts) : ~30 glyphes au lieu
 * d'une douzaine de tranches de 70–100 Ko. La liste est recalculée à chaque build / démarrage du dev.
 */
function cnFontSubset(): Plugin {
  return {
    name: 'cn-font-subset',
    transformIndexHtml: (html) =>
      html.replaceAll('__CN_FONT_TEXT__', encodeURIComponent([...cjkChars('src')].sort().join(''))),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), cnFontSubset()],
  // trois pages : l'accueil, la carte (/carte/) et « À propos » (/a-propos/)
  build: { rollupOptions: { input: ['index.html', 'carte/index.html', 'a-propos/index.html'] } },
})
