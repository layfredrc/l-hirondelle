// Auto-vérification : node --experimental-strip-types scripts/check-open-status.ts
import assert from 'node:assert/strict'
import { closedToday, closureLines, openStatus } from '../src/lib/closures.ts'

const hours = [
  { days: 'Mardi – Dimanche', slots: ['12h00 – 14h30', '19h00 – 22h30'] },
  { days: 'Lundi', slots: ['Fermé'] },
]
// heures de Paris en hiver (UTC+1) : 2026-12-15 est un mardi
const at = (iso: string, closures: string[] = []) => openStatus(closures, hours, new Date(iso))
assert.equal(at('2026-12-15T12:30:00+01:00'), "Ouvert · jusqu'à 14h30")
assert.equal(at('2026-12-15T16:00:00+01:00'), 'Ouvre à 19h00')
assert.equal(at('2026-12-15T09:00:00+01:00'), 'Ouvre à 12h00')
assert.equal(at('2026-12-15T22:30:00+01:00'), 'Fermé · ouvre demain à 12h00')
assert.equal(at('2026-12-14T20:00:00+01:00'), 'Fermé le lundi')
assert.equal(at('2026-12-13T23:00:00+01:00'), 'Fermé · fermé demain (lundi)')

// fermetures décidées par la maison
const day = (date: string) => [`${date}:midi`, `${date}:soir`]
const tuesday = day('2026-12-15')
assert.equal(at('2026-12-15T09:00:00+01:00', tuesday), "Fermé aujourd'hui · ouvre demain à 12h00")
assert.equal(at('2026-12-15T12:30:00+01:00', tuesday), "Fermé aujourd'hui · ouvre demain à 12h00")
assert.equal(at('2026-12-15T16:00:00+01:00', tuesday), 'Fermé ce soir · ouvre demain à 12h00')
assert.equal(at('2026-12-15T23:00:00+01:00', tuesday), 'Fermé · ouvre demain à 12h00')
assert.equal(at('2026-12-15T09:00:00+01:00', [tuesday[0]]), 'Fermé ce midi · ouvre à 19h00')
assert.equal(at('2026-12-15T09:00:00+01:00', [tuesday[1]]), 'Ouvre à 12h00 · fermé ce soir')
assert.equal(at('2026-12-15T12:30:00+01:00', [tuesday[1]]), "Ouvert · jusqu'à 14h30 · fermé ce soir")
assert.equal(at('2026-12-15T23:00:00+01:00', day('2026-12-16')), 'Fermé · fermé demain (mercredi)')
assert.equal(at('2026-12-15T23:00:00+01:00', ['2026-12-16:midi']), 'Fermé · ouvre demain à 19h00')
assert.equal(at('2026-12-20T09:00:00+01:00', day('2026-12-20')), "Fermé aujourd'hui · fermé demain (lundi)")
const noon = { date: '2026-12-15', min: 720 }
assert.equal(closedToday([], hours, noon), null)
assert.deepEqual(closureLines([], hours, noon), [])
// passées : oubliées ; le lundi, déjà fermé, ne coupe pas une suite de jours
assert.deepEqual(closureLines([...day('2026-12-14'), '2026-12-16:soir', ...day('2026-12-18'), ...day('2026-12-20'), ...day('2026-12-22')], hours, noon), ['mercredi 16 décembre, soir', 'vendredi 18 décembre', 'du dimanche 20 décembre au mardi 22 décembre'])
assert.deepEqual(closureLines(tuesday, hours, { date: '2026-12-15', min: 23 * 60 }), [])
console.log('openStatus OK')
