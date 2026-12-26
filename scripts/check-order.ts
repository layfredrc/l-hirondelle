// node --experimental-strip-types scripts/check-order.ts
import assert from 'node:assert/strict'
import { hours, orderDefaults } from '../src/data/hours.ts'
import { amount } from '../src/lib/customers.ts'
import { addLine, cartTotal, cents, checkOrder, choice, firstPickup, type Line, type Order, type OrderSection, type OrderState, pickupDays, pickupTimes, placedTotal, placeLines } from '../src/lib/order.ts'

assert.deepEqual([cents('20,90 €'), cents('18,00 €'), cents('2 €'), cents(undefined), cents('Prix à venir')], [2090, 1800, 200, null, null])
assert.deepEqual(choice('Canard au curry rouge (+ 2 €)'), { label: 'Canard au curry rouge', extra: 200 })
assert.deepEqual(choice('Coupe de glace (deux parfums)'), { label: 'Coupe de glace (deux parfums)', extra: 0 })
// montant d'une note de repas, tapé à la main
assert.deepEqual(['42', '42,5', '42.50 €', '0', '4,567', 'abc', ''].map(amount), [4200, 4250, 4250, null, null, null, null])

const menu: OrderSection[] = [{ id: 's', label: 'S', items: [
  { id: 'riz', name: 'Riz', price: 220, courses: [] },
  { id: 'menu', name: 'Menu', price: 2090, courses: [{ label: 'Plat', choices: [choice('Porc'), choice('Canard (+ 2 €)')] }] },
] }]
const riz: Line = { item: 'riz', choices: [], note: '', qty: 2 }
const duck: Line = { item: 'menu', choices: [1], note: '', qty: 1 }
assert.equal(cartTotal(menu, [riz, duck]), 2730)
assert.equal(placedTotal(placeLines(menu, [riz, duck])), 2730)
assert.equal(addLine([riz], riz)[0].qty, 4)
assert.equal(addLine([duck], { ...duck, choices: [0] }).length, 2)
assert.equal(addLine([{ ...riz, qty: 19 }], riz)[0].qty, 20)

const state: OrderState = { orders: [], paused: false, soldOut: [], closures: [], settings: orderDefaults }
const thursday = { date: '2026-12-24', min: 12 * 60 + 5 }
assert.deepEqual(firstPickup(state, hours, thursday), { date: '2026-12-24', time: 765 }) // 12h45
assert.equal(pickupTimes(state, hours, '2026-12-24', thursday).at(-1), 22 * 60 + 30)
assert.deepEqual(firstPickup(state, hours, { date: '2026-12-27', min: 23 * 60 }), { date: '2026-12-29', time: 750 }) // lundi fermé
assert.ok(!pickupDays(state, hours, thursday).includes('2026-12-28'))

// fermé par la maison : plus de retrait à ce service, ni ce jour-là si les deux le sont
assert.deepEqual(firstPickup({ ...state, closures: ['2026-12-24:midi'] }, hours, thursday), { date: '2026-12-24', time: 1170 })
assert.equal(firstPickup({ ...state, closures: ['2026-12-24:midi', '2026-12-24:soir'] }, hours, thursday)?.date, '2026-12-25')

const d = { date: '2026-12-24', time: 765, name: 'Exemple', phone: '06 39 98 00 01', email: 'a@exemple.fr', lines: [duck] }
const check = (s: Partial<OrderState> = {}, more = {}) => checkOrder({ ...state, ...s }, menu, hours, { ...d, ...more }, thursday)
assert.equal(check(), null)
const full = Array.from({ length: 4 }, () => ({ date: d.date, time: d.time, status: 'new' }) as Order)
assert.equal(check({ orders: full }), 'unavailable')
assert.equal(check({ orders: full.map((o) => ({ ...o, status: 'cancelled' })) }), null)
assert.equal(check({ closures: ['2026-12-24:midi'] }), 'unavailable')
assert.equal(check({ paused: true }), 'paused')
assert.equal(check({ soldOut: ['menu'] }), 'soldout')
assert.equal(check({ settings: { ...orderDefaults, minimum: 25 } }), 'minimum')
assert.equal(check({ settings: { ...orderDefaults, minimum: 22 } }), null)
assert.equal(check({}, { time: 720 }), 'unavailable')
for (const bad of [{ lines: [] }, { lines: [{ ...duck, choices: [] }] }, { lines: [{ ...duck, choices: [9] }] }, { lines: [{ ...riz, qty: -1 }] }, { lines: [{ ...riz, item: 'x' }] }, { phone: '1' }, { email: 'a@b' }, { name: ' ' }]) assert.equal(check({}, bad), 'invalid')
console.log('order OK')
