import { transaction } from '../../server/db.ts'
import { json, oneOf, readBody, Refused, text } from '../../server/http.ts'
import { BATCH, type Contact, validContact } from '../../src/lib/customers.ts'
import { importCustomers, removeCustomers } from '../server/customers.ts'
import { requireStaff, staffHandler } from '../server/session.ts'

const list = (v: unknown): unknown[] => {
  if (!Array.isArray(v) || v.length === 0 || v.length > BATCH) throw new Refused(400, 'invalid')
  return v
}
function contact(v: unknown): Contact {
  const c = (v ?? {}) as Record<string, unknown>
  const clean = { name: text(c.name, 80), phone: text(c.phone, 24), email: text(c.email, 254), note: text(c.note, 300) }
  if (!validContact(clean)) throw new Refused(400, 'invalid')
  return clean
}

/** Clients importés d'un fichier, par paquets de BATCH ; la lecture du répertoire est dans history.ts. */
export const POST = staffHandler(async (request) => {
  requireStaff(request)
  const body = await readBody(request, 1_000_000)
  if (oneOf(body.action, ['import', 'remove']) === 'import') {
    const contacts = list(body.contacts).map(contact)
    await transaction((db) => importCustomers(db, contacts))
  } else {
    const keys = list(body.keys).map((k) => text(k, 254))
    await transaction((db) => removeCustomers(db, keys))
  }
  return json({ ok: true })
})
