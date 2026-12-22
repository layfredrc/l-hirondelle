// Auto-vérification : node --experimental-strip-types scripts/check-open-status.ts
import assert from 'node:assert/strict'
import { openStatus } from '../src/lib/openStatus.ts'

const hours = [
  { days: 'Mardi – Dimanche', slots: ['12h00 – 14h30', '19h00 – 22h30'] },
  { days: 'Lundi', slots: ['Fermé'] },
]
// heures de Paris en hiver (UTC+1) : 2026-12-15 est un mardi
const at = (iso: string) => openStatus(hours, new Date(iso))
assert.equal(at('2026-12-15T12:30:00+01:00'), "Ouvert · jusqu'à 14h30")
assert.equal(at('2026-12-15T16:00:00+01:00'), 'Ouvre à 19h00')
assert.equal(at('2026-12-15T09:00:00+01:00'), 'Ouvre à 12h00')
assert.equal(at('2026-12-15T22:30:00+01:00'), 'Fermé · ouvre demain à 12h00')
assert.equal(at('2026-12-14T20:00:00+01:00'), 'Fermé le lundi')
assert.equal(at('2026-12-13T23:00:00+01:00'), 'Fermé · fermé demain (lundi)')
// chinois : mêmes cas, mêmes horaires (français), autre phrase
const zh = (iso: string) => openStatus(hours, new Date(iso), 'zh')
assert.equal(zh('2026-12-15T12:30:00+01:00'), '营业中 · 至 14:30')
assert.equal(zh('2026-12-15T16:00:00+01:00'), '19:00 开门')
assert.equal(zh('2026-12-15T22:30:00+01:00'), '已打烊 · 明天 12:00 开门')
assert.equal(zh('2026-12-14T20:00:00+01:00'), '星期一休息')
assert.equal(zh('2026-12-13T23:00:00+01:00'), '已打烊 · 明天（星期一）休息')
console.log('openStatus OK')
