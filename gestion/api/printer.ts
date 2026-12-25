import { handler, Refused } from '../../server/http.ts'
import { nextTicket, openFor, printerOn, seen, takeTicket, ticketDone } from '../server/printer.ts'
import { same } from '../server/session.ts'
import { drawTicket, png, WIDTH } from '../server/ticket.ts'

/**
 * Adresse que l'imprimante du restaurant interroge toutes les quelques secondes (docs/impression.md) : /api/printer?key=PRINTER_KEY
 * - Star CloudPRNT : POST (json) « un ticket ? », GET le ticket, DELETE « imprimé » ou l'erreur.
 * - Epson Server Direct Print : POST (formulaire) GetRequest, la réponse contient le ticket ; puis SetResponse.
 * La clé ne donne accès qu'aux tickets en attente, jamais au reste du back-office.
 */
const printer = (run: (request: Request, query: URLSearchParams) => Promise<Response>) =>
  handler('hirondelle_gestion', () => !process.env.SESSION_SECRET, async (request) => {
    if (!printerOn()) throw new Refused(404, 'missing')
    const query = new URL(request.url).searchParams
    if (!same(query.get('key') ?? '', process.env.PRINTER_KEY ?? '')) throw new Refused(401, 'key')
    return run(request, query)
  }, true)

const reply = (body: string | Uint8Array<ArrayBuffer>, type: string, more = {}) => new Response(body, { headers: { 'Content-Type': type, 'Cache-Control': 'no-store', ...more } })

/** « 200%20OK », « 410 … » : codes de Star. */
const starProblem = (code: string) => (/^2/.test(code) ? '' : /^41/.test(code) ? 'paper' : /^42/.test(code) ? 'cover' : 'error')
const epsonProblem = (code: string) => (/REC_EMPTY/.test(code) ? 'paper' : /COVER_OPEN/.test(code) ? 'cover' : 'error')

async function star(text: string) {
  let code: unknown
  try {
    code = (JSON.parse(text) as { statusCode?: unknown } | null)?.statusCode
  } catch {
    throw new Refused(400, 'invalid')
  }
  const problem = typeof code === 'string' ? starProblem(code) : ''
  await seen(problem)
  const jobToken = problem ? null : await nextTicket()
  return Response.json(jobToken ? { jobReady: true, mediaTypes: ['image/png'], jobToken } : { jobReady: false }, { headers: { 'Cache-Control': 'no-store' } })
}

async function epson(form: URLSearchParams) {
  const type = form.get('ConnectionType')
  if (type === 'SetResponse') {
    let xml = form.get('ResponseFile') ?? ''
    if (/^\s*%3C/i.test(xml)) xml = decodeURIComponent(xml) // réglage « URL Encode » de l'imprimante
    const name = /<printjobid>\s*([\w.-]+)\s*<\/printjobid>/.exec(xml)?.[1]
    const response = /<response\b[^>]*>/.exec(xml)?.[0] ?? ''
    if (name && response) {
      const ok = /\bsuccess\s*=\s*["'](true|1)["']/.test(response)
      await ticketDone(name, ok)
      await seen(ok ? '' : epsonProblem(/\bcode\s*=\s*["']([^"']*)["']/.exec(response)?.[1] ?? ''))
    }
    return reply('', 'text/plain')
  }
  if (type !== 'GetRequest') return reply('', 'text/plain')
  await seen()
  const name = await nextTicket()
  const ticket = name && (await takeTicket(name))
  if (!ticket) return reply('', 'text/xml; charset=utf-8')
  const { height, data } = drawTicket(ticket.order, ticket.kind, ticket.unsure)
  return reply(
    `<?xml version="1.0" encoding="utf-8"?><PrintRequestInfo Version="2.00"><ePOSPrint><Parameter><devid>local_printer</devid><timeout>30000</timeout><printjobid>${name}</printjobid></Parameter><PrintData><epos-print xmlns="http://www.epson-pos.com/schemas/2011/03/epos-print"><image width="${WIDTH}" height="${height}" color="color_1" mode="mono">${data.toString('base64')}</image><cut type="feed"/></epos-print></PrintData></ePOSPrint></PrintRequestInfo>`,
    'text/xml; charset=utf-8',
  )
}

export const POST = printer(async (request) => {
  const text = await request.text()
  if (text.length > 20_000) throw new Refused(413, 'invalid')
  const isStar = request.headers.get('content-type')?.includes('json')
  const form = new URLSearchParams(isStar ? '' : text)
  // hors service : réponse vide sans toucher à la base, pour qu'elle s'endorme ; une réponse à un ticket passe toujours
  if (openFor() === null && form.get('ConnectionType') !== 'SetResponse') return isStar ? Response.json({ jobReady: false }) : reply('', 'text/xml; charset=utf-8')
  return isStar ? star(text) : epson(form)
})

export const GET = printer(async (_, query) => {
  const ticket = await takeTicket(query.get('token') ?? '')
  if (!ticket) throw new Refused(404, 'missing')
  return reply(new Uint8Array(png(drawTicket(ticket.order, ticket.kind, ticket.unsure))), 'image/png', { 'X-Star-Cut': 'partial; feed=true' })
})

export const DELETE = printer(async (_, query) => {
  const code = query.get('code') ?? ''
  await ticketDone(query.get('token') ?? '', /^2/.test(code))
  return reply('', 'text/plain')
})
