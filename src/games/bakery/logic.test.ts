import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AGES } from '../types.ts'
import { BAKES, createRound, isFull, LEVELS, moodFor, take, type Phase, type Place } from './logic.ts'

const each = (check: (phases: Phase[], age: (typeof AGES)[number], bake: (typeof BAKES)[number], guests: number) => void) => {
  for (const age of AGES)
    for (const bake of BAKES)
      for (let i = 0; i < 30; i++) {
        const round = createRound(age, bake)
        check(round.phases, age, bake, round.guests.length)
      }
}
/** Tipps bis zum Verzieren, ab 4 Jahren braucht jedes Ei zwei */
const taps = (phases: Phase[], age: number) =>
  phases.reduce((sum, p) => {
    if (p.kind === 'mix') return sum + p.places.length + (age > 3 ? p.places.filter((x) => x.id === 'egg').length : 0)
    if (p.kind === 'cut') return sum + p.places.length
    return sum + (p.kind === 'work' ? p.times : p.kind === 'oven' ? p.logs : 0)
  }, 0)

test('jede Runde ist lösbar: Alles Gebrauchte liegt bereit, danach passt nichts mehr', () => {
  each((phases) => {
    for (const p of phases) {
      if (p.kind !== 'mix' && p.kind !== 'cut') continue
      const places = p.places as Place[]
      for (const place of places) assert.ok(take(places, place.id ?? p.tray[0]!))
      assert.ok(isFull(places))
      for (const id of p.tray) assert.equal(take(places, id), false)
    }
  })
})

test('kurz für die Jüngsten, länger für die Älteren', () => {
  each((phases, age) => {
    const n = taps(phases, age)
    assert.ok(age === 3 ? n >= 8 && n <= 13 : n <= 27, `${age} Jahre: ${n} Tipps`)
  })
})

test('verziert wird immer, Brot vor dem Backen, alles andere danach', () => {
  each((phases, _, bake) => {
    const at = (kind: Phase['kind']) => phases.findIndex((p) => p.kind === kind)
    assert.ok(at('decorate') > 0)
    assert.equal(at('decorate') < at('oven'), bake === 'bread')
    assert.equal(phases.at(-1)!.kind, 'serve')
  })
})

test('jeder Gast bekommt ein Stück, Bestellungen gibt es ab 5', () => {
  each((phases, age, bake, guests) => {
    assert.equal(guests, LEVELS[age].pieces)
    const cut = phases.find((p) => p.kind === 'cut')
    if (!cut || bake === 'bread') return
    assert.equal(cut.places.length, guests)
    assert.equal(cut.ordered, age >= 5)
  })
})

test('Tiere reagieren verschieden, Ungeliebtes gewinnt', () => {
  assert.equal(moodFor('dog', ['sprinkles']), 'love')
  assert.equal(moodFor('dog', ['sprinkles', 'chocolate']), 'yuck')
  assert.equal(moodFor('dog', ['blue', 'eye']), 'happy')
  assert.equal(moodFor('pig', ['choc', 'blue', 'berry', 'salt']), 'love')
  assert.equal(moodFor('cat', []), 'happy')
})
