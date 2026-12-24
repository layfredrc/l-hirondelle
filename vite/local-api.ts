import type { Plugin } from 'vite'

/** En local (`npm run dev:api`, `npm run dev:gestion`) : sert api/*.ts comme le fait Vercel, avec les variables du .env.local voisin (jamais commité). */
export function localApi(env: Record<string, string>): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      for (const key of ['VITE_BOOKING', 'DATABASE_URL', 'STAFF_PASSWORD', 'SESSION_SECRET', 'BREVO_API_KEY', 'MAIL_FROM', 'MAIL_HOUSE', 'CRON_SECRET']) if (env[key]) process.env[key] ??= env[key]
      server.middlewares.use((req, res, next) => {
        const name = /^\/api\/([a-z]+)(?:\?|$)/.exec(req.url ?? '')?.[1]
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
