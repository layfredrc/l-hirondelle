import { emails, type Kind, TEST } from '../src/data/emails.ts'
import { restaurant } from '../src/data/hours.ts'
import { type Details, longDate } from '../src/lib/booking.ts'
import { fmt } from '../src/lib/openStatus.ts'
import { euros, type Order } from '../src/lib/order.ts'

/** Mise en forme et envoi d'un e-mail (Brevo). Sans BREVO_API_KEY et MAIL_FROM, rien ne part et rien ne casse. */
export type Subject = ({ party: number } & Details) | Omit<Order, 'id' | 'status'>
export type Message = { to: string; replyTo?: string; subject: string; html: string; text: string }

export const mailReady = () => !!process.env.BREVO_API_KEY && !!process.env.MAIL_FROM
/** La boîte du restaurant ; vide, la maison n'est prévenue que par son écran. */
export const houseAddress = () => process.env.MAIL_HOUSE ?? ''

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const MONO = `'Courier Prime','Courier New',Courier,monospace`
const LIGHT = `'Helvetica Neue',Helvetica,Arial,sans-serif`
const COBALT = '#2238A8'
const INK = '#1B1E27'

/**
 * Les e-mails aux clients ne reprennent NI le nom NI les précisions saisis : n'importe qui peut donner l'adresse d'un autre,
 * et le restaurant ne doit pas transporter son message. La maison, elle, reçoit tout.
 */
export function compose(kind: Kind, s: Subject): Message {
  const forHouse = kind === 'house-booked' || kind === 'house-ordered'
  const isOrder = 'lines' in s
  const day = longDate(s.date)
  const when = `${day} à ${fmt(s.time)}`
  const what = isOrder ? emails.number(s.number) : emails.guests(s.party)
  const copy = forHouse ? { ...emails.house[kind === 'house-booked' ? 'booked' : 'ordered'], text: '' } : emails.client[kind]
  const subject = (TEST ? emails.testSubject : '') + copy.subject(when, `${what}, ${s.name}`)
  const lines = isOrder
    ? s.lines.map((l) => ({
        name: `${l.qty} × ${forHouse && l.cn ? `${l.cn} ` : ''}${l.name}`,
        more: [l.choices.join(', '), forHouse && l.note ? `« ${l.note} »` : ''].filter(Boolean),
        price: euros(l.unit * l.qty),
      }))
    : []
  const who = forHouse ? [s.name, s.phone, s.email, isOrder ? '' : s.note].filter(Boolean) : []
  const place = forHouse ? '' : `${restaurant.street}, ${restaurant.city}`
  const test = TEST ? (isOrder ? emails.testOrder : emails.testBooking) : ''

  const p = (html: string, style = '') => `<p style="margin:0 0 12px;${style}">${html}</p>`
  const row = (left: string, right: string, style = '') => `<tr><td style="padding:10px 0;border-bottom:1px solid #d1d2d4;${style}">${left}</td><td align="right" valign="top" style="padding:10px 0 10px 16px;border-bottom:1px solid #d1d2d4;white-space:nowrap;${style}">${right}</td></tr>`
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light only"><title>${esc(subject)}</title></head>
<body style="margin:0;background:#ffffff;color:${INK};font-family:${MONO};font-size:16px;line-height:1.5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;text-align:left"><tr><td>
<p style="margin:0 0 28px;text-align:center;font-family:${LIGHT};font-size:20px;letter-spacing:4px"><span style="border-bottom:1px solid ${INK};padding-bottom:4px">L’HIRONDELLE</span></p>
${test ? p(esc(test), 'background:#F8F8F8;padding:10px 14px;font-size:14px;text-align:center') : ''}
<h1 style="margin:24px 0 20px;font-family:${LIGHT};font-size:30px;line-height:1.15;font-weight:300;text-transform:uppercase">${esc(copy.title)}</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="${COBALT}" style="background:${COBALT};color:#ffffff;padding:24px">
<div>${esc(day.charAt(0).toUpperCase() + day.slice(1))}</div>
<div style="font-family:${LIGHT};font-size:52px;line-height:1.2;font-weight:300">${fmt(s.time)}</div>
<div>${esc(what)}</div>
</td></tr></table>
<div style="padding-top:20px">
${who.length ? p(who.map(esc).join('<br>')) : ''}
${lines.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;font-size:16px">${lines.map((l) => row([esc(l.name), ...l.more.map((m) => `<span style="font-size:14px;color:#3D4150">${esc(m)}</span>`)].join('<br>'), l.price)).join('')}${isOrder ? row(emails.total, euros(s.total), 'font-weight:bold') : ''}</table>` : ''}
${copy.text ? p(`${esc(copy.text)} <a href="tel:${restaurant.phone.tel}" style="color:${COBALT};white-space:nowrap">${restaurant.phone.display}</a>`) : ''}
${place ? p(`${place}<br><a href="${esc(restaurant.mapsHref)}" style="color:${COBALT}">${emails.directions}</a>`) : ''}
${forHouse ? '' : p(esc(emails.why), 'margin-top:28px;font-size:13px;color:#3D4150')}
</div></td></tr></table></td></tr></table></body></html>`

  const text = [
    test,
    copy.title,
    `${when}\n${what}`,
    who.join('\n'),
    [...lines.map((l) => [`${l.name}, ${l.price}`, ...l.more.map((m) => `  ${m}`)].join('\n')), isOrder ? `${emails.total} : ${euros(s.total)}` : ''].filter(Boolean).join('\n'),
    copy.text && `${copy.text} ${restaurant.phone.display}`,
    place,
    forHouse ? '' : emails.why,
  ].filter(Boolean).join('\n\n')

  // la maison répond directement au client ; le client répond à l'adresse d'envoi
  return { to: forHouse ? houseAddress() : s.email, replyTo: forHouse ? s.email || undefined : process.env.MAIL_FROM, subject, html, text }
}

/** `final` : inutile de réessayer (adresse refusée). Le code ne contient jamais l'adresse : il est gardé en base. */
export type Outcome = { ok: true } | { ok: false; final: boolean; error: string }

/** `id` : celui de la file d'attente, pour que Brevo reconnaisse un message envoyé deux fois. */
export async function send(id: string, m: Message): Promise<Outcome> {
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': process.env.BREVO_API_KEY ?? '', 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ sender: { name: emails.from, email: process.env.MAIL_FROM }, to: [{ email: m.to }], replyTo: m.replyTo ? { email: m.replyTo } : undefined, subject: m.subject, htmlContent: m.html, textContent: m.text, headers: { IdempotencyKey: id } }),
      signal: AbortSignal.timeout(10_000),
    })
    if (response.ok) return { ok: true }
    const { code } = (await response.json().catch(() => ({}))) as { code?: unknown }
    // déjà accepté lors d'un essai dont la réponse s'est perdue (IdempotencyKey) : c'est parti
    if (code === 'duplicate_parameter') return { ok: true }
    // clé refusée, quota atteint, panne : ça peut revenir. Une demande invalide, non.
    return { ok: false, final: response.status === 400, error: `${response.status} ${typeof code === 'string' ? code.slice(0, 60) : ''}`.trim() }
  } catch (e) {
    return { ok: false, final: false, error: e instanceof Error ? e.name : 'réseau' }
  }
}
