import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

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

/** `npm run dev:api` : sert api/*.ts comme le fait Vercel, avec les variables de .env.local (jamais commité). */
function localApi(env: Record<string, string>): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      for (const key of ['VITE_BOOKING', 'DATABASE_URL', 'STAFF_PASSWORD', 'SESSION_SECRET']) if (env[key]) process.env[key] ??= env[key]
      server.middlewares.use((req, res, next) => {
        const name = /^\/api\/([a-z]+)$/.exec(req.url ?? '')?.[1]
        if (!name) return next()
        void (async () => {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const method = req.method ?? 'GET'
          const module = (await server.ssrLoadModule(`/api/${name}.ts`)) as Record<string, ((r: Request) => Promise<Response>) | undefined>
          const headers = Object.entries(req.headers).map(([k, v]): [string, string] => [k, String(v)])
          const request = new Request(`http://${req.headers.host}${req.url}`, { method, headers, body: method === 'GET' ? undefined : Buffer.concat(chunks) })
          const response = (await module[method]?.(request)) ?? new Response(null, { status: 405 })
          res.writeHead(response.status, Object.fromEntries(response.headers))
          res.end(await response.text())
        })().catch(next)
      })
    },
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
    // la réservation en ligne et sa gestion ne sortent qu'avec VITE_BOOKING ('demo' ou 'api'), jamais du site publié
    build: {
      rollupOptions: {
        input: ['index.html', 'carte/index.html', 'a-propos/index.html', ...(booking ? ['reservation/index.html', 'gestion/index.html'] : [])],
      },
    },
  }
})
