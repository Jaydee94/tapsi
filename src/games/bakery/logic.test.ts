import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickTools } from '../../art/bakery.ts'
import { MODES } from '../types.ts'
import { BAKES, createRound, isFull, LEVELS, RECIPES, take, type Phase, type Place } from './logic.ts'

const each = (check: (phases: Phase[], mode: (typeof MODES)[number], bake: (typeof BAKES)[number], guests: number) => void) => {
  for (const mode of MODES)
    for (const bake of BAKES)
      for (let i = 0; i < 30; i++) {
        const round = createRound(mode, bake)
        check(round.phases, mode, bake, round.guests.length)
      }
}
/** Tipps bis zum Verzieren, jedes Ei braucht zwei */
const taps = (phases: Phase[]) =>
  phases.reduce((sum, p) => {
    if (p.kind === 'mix') return sum + p.places.length + p.places.filter((x) => x.id === 'egg').length
    if (p.kind === 'cut' || p.kind === 'fill') return sum + p.places.length
    if (p.kind === 'unmold') return sum + 1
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

test('normal ist kurz, schwierig länger', () => {
  each((phases, mode) => {
    const n = taps(phases)
    assert.ok(n >= 8 && n <= (mode === 'normal' ? 18 : 27), `${mode}: ${n} Tipps`)
  })
})

test('verziert wird immer, Brot vor dem Backen, alles andere danach', () => {
  each((phases, _, bake) => {
    const at = (kind: Phase['kind']) => phases.findIndex((p) => p.kind === kind)
    assert.ok(at('decorate') > 0)
    assert.equal(at('decorate') < at('oven'), RECIPES[bake].kind === 'bread')
    assert.equal(phases.at(-1)!.kind, 'serve')
  })
})

test('jeder Gast bekommt ein Stück, Bestellungen gibt es nur auf schwierig', () => {
  each((phases, mode, bake, guests) => {
    assert.equal(guests, LEVELS[mode].pieces)
    const cut = phases.find((p) => p.kind === 'cut')
    if (!cut || ['bread', 'cake'].includes(RECIPES[bake].kind)) return
    assert.equal(cut.places.length, guests)
    assert.equal(cut.ordered, mode === 'hard')
  })
})

test('beim Obstkuchen liegt immer Obst bereit, nichts doppelt', () => {
  for (let i = 0; i < 50; i++) {
    const ids = pickTools('tart').map((t) => t.id)
    assert.ok(ids.filter((id) => ['cherry', 'berry', 'blueberry', 'slice'].includes(id)).length >= 3)
    assert.equal(new Set(ids).size, 12)
  }
})

test('neue Rezepte: was gefüllt wird, liegt bereit, angeschnitten wird nach dem Verzieren', () => {
  each((phases, _, bake, guests) => {
    const at = (kind: Phase['kind']) => phases.findIndex((p) => p.kind === kind)
    const fill = phases.find((p) => p.kind === 'fill')
    if (fill) {
      assert.equal(fill.places.length, { puffs: guests, layercake: 3, swissroll: 1 }[bake as string])
      assert.ok(at('fill') > at('oven') && at('fill') < at('decorate'))
      assert.ok(fill.tray.length >= 4)
    }
    assert.equal(at('slice') > at('decorate'), ['bundt', 'layercake', 'swissroll'].includes(bake))
  })
})
