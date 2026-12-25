// Auto-vérification : node --experimental-strip-types scripts/check-booking.ts
import assert from 'node:assert/strict'
import { addMonths, type BookingState, checkOnline, isBookableDay, isOver, isPhone, nextFreeDay, parisNow, type Reservation, slotsOn } from '../src/lib/booking.ts'

const hours = [
  { days: 'Mardi – Dimanche', slots: ['12h00 – 14h30', '19h00 – 22h30'] },
  { days: 'Lundi', slots: ['Fermé'] },
]
const H = (h: number, m = 0) => h * 60 + m
const r = (time: number, party: number, more: Partial<Reservation> = {}): Reservation => ({ id: `${time}-${party}`, date: '2026-12-15', time, party, name: 'A', phone: '0639980000', email: '', note: '', status: 'confirmed', source: 'site', ...more })
const state = (reservations: Reservation[] = [], closures: string[] = []): BookingState => ({ reservations, closures, settings: { seats: 10, duration: 90, lastArrival: 45, maxParty: 8, notice: 30 } })
const now = { date: '2026-12-15', min: H(9) } // mardi
const free = (s: BookingState, party = 2, date = '2026-12-15', n = now) => slotsOn(s, hours, date, party, n).filter((x) => x.state === 'free').map((x) => x.time)

// horaires : 12h00–13h45 et 19h00–21h45 par quarts d'heure, rien le lundi
assert.deepEqual(free(state()), [...Array.from({ length: 8 }, (_, i) => H(12) + i * 15), ...Array.from({ length: 12 }, (_, i) => H(19) + i * 15)])
assert.deepEqual(free(state(), 2, '2026-12-21'), [])
// le midi laisse la place au soir, qui reste en cours jusqu'à minuit
assert.deepEqual([H(14), H(14, 30), H(23)].map((min) => (['midi', 'soir'] as const).map((s) => isOver(hours, now.date, s, { ...now, min }))), [[false, false], [true, false], [true, false]])
assert.equal(isOver(hours, '2026-12-16', 'midi', { ...now, min: H(23) }), false)
// heure passée + délai de 30 min
assert.equal(free(state(), 2, now.date, { ...now, min: H(12, 1) })[0], H(12, 45))
assert.equal(isBookableDay(state(), hours, now.date, { ...now, min: H(23) }), false)
// capacité : 9 couverts à 20h00 bloquent toute arrivée dont le repas chevauche (18h45–21h15), pas 21h30
const busy = state([r(H(20), 9)])
assert.deepEqual(free(busy).filter((t) => t >= H(19)), [H(21, 30), H(21, 45)])
assert.ok(free(busy, 1).includes(H(20)))
// deux tables qui ne se chevauchent pas ne s'additionnent pas
assert.ok(free(state([r(H(19), 6), r(H(20, 30), 6)]), 4).includes(H(20)))
// annulée ou absente : la place revient
assert.ok(free(state([r(H(20), 10, { status: 'cancelled' }), r(H(20), 10, { status: 'noshow' })])).includes(H(20)))
// service fermé par la maison
assert.ok(free(state([], ['2026-12-15:soir'])).every((t) => t < H(16)))
// prochain jour libre : saute le lundi
assert.equal(nextFreeDay(state(), hours, '2026-12-21', 2, now), '2026-12-22')
// contrôle à l'enregistrement
const ask = { date: '2026-12-15', time: H(20), party: 2, name: 'A', phone: '06 39 98 00 00', email: 'a@exemple.fr', note: '' }
assert.equal(checkOnline(state(), hours, ask, now), null)
assert.equal(checkOnline(busy, hours, ask, now), 'unavailable')
assert.equal(checkOnline(state(), hours, { ...ask, time: H(20, 7) }, now), 'unavailable')
assert.equal(checkOnline(state(), hours, { ...ask, date: '2027-06-15' }, now), 'unavailable')
assert.equal(checkOnline(state(), hours, { ...ask, party: 9 }, now), 'invalid')
assert.equal(checkOnline(state(), hours, { ...ask, name: ' ' }, now), 'invalid')
assert.ok(isPhone('+33 6 39 98 00 00') && !isPhone('0639') && !isPhone('abc0639980000'))
// dates : fin de mois, et minuit à Bordeaux (pas en UTC)
assert.equal(addMonths('2027-01-31', 1), '2027-02-28')
assert.deepEqual(parisNow(new Date('2026-12-15T23:30:00Z')), { date: '2026-12-16', min: 30 })
console.log('booking OK')
