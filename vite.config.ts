import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { localApi } from './vite/local-api.ts'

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
export default defineConfig(({ mode }) => {
  const booking = loadEnv(mode, process.cwd()).VITE_BOOKING ?? ''
  return {
    plugins: [react(), tailwindcss(), cnFontSubset(), ...(booking === 'api' ? [localApi(loadEnv(mode, process.cwd(), ''))] : [])],
    // toujours défini, même vide : le code de la réservation en ligne disparaît du build publié
    define: { 'import.meta.env.VITE_BOOKING': JSON.stringify(booking) },
    // trois pages : l'accueil, la carte (/carte/) et « À propos » (/a-propos/) ;
    // la réservation en ligne ne sort qu'avec VITE_BOOKING ('demo' ou 'api'), jamais du site publié ;
    // la gestion est une application à part (gestion/vite.config.ts), jointe ici pour la démo seulement, comme la commande à emporter (/commander/)
    build: {
      rollupOptions: {
        input: ['index.html', 'carte/index.html', 'a-propos/index.html', ...(booking ? ['reservation/index.html'] : []), ...(booking === 'demo' ? ['commander/index.html', 'gestion/index.html'] : [])],
      },
    },
  }
})
