import { json, Refused } from '../../server/http.ts'
import { mailReady } from '../../server/mail.ts'
import { addDays, parisNow } from '../../src/lib/booking.ts'
import { same, staffHandler } from '../server/session.ts'
import { queueReminders, sweep } from '../server/sweep.ts'

/** Tâche planifiée de Vercel, une fois par jour (gestion/vercel.json) : rappels de la veille, et reprise de tout e-mail en attente. */
export const GET = staffHandler(async (request) => {
  const secret = process.env.CRON_SECRET
  if (!secret || !same(request.headers.get('authorization') ?? '', `Bearer ${secret}`)) throw new Refused(401, 'login')
  if (!mailReady()) return json({ reminders: 0 })
  const reminders = await queueReminders(addDays(parisNow().date, 1))
  const until = Date.now() + 40_000
  while ((await sweep()) > 0 && Date.now() < until);
  return json({ reminders })
})
