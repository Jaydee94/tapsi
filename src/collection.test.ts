import assert from 'node:assert/strict'
import { test } from 'node:test'
import { motif } from './art/stickers.ts'
import { BOOK, drawPack, dustOf, ODDS, pageArts, RARITIES, rarityOf, spares } from './collection.ts'
import type { Sticker } from './stickers.ts'

const sticker = (id: string, change: Partial<Sticker> = {}): Sticker => ({ id, art: 'bee', page: null, x: 50, y: 50, turn: 0, ...change })

test('208 verschiedene Sticker, jeder mit Bild', () => {
  const all = BOOK.flatMap((_, page) => pageArts(page))
  assert.equal(new Set(all).size, 208)
  assert.equal(all.length, 208)
  assert.deepEqual(RARITIES.map((r) => all.filter((art) => rarityOf(art) === r).length), [118, 55, 25, 10])
  // Die Bilder der Spiele hängen an deren CSS, die prüft `e2e/album.spec.ts`
  for (const art of all.filter((a) => !/^(animal|grill|bakery|garage|train|puzzle)-/.test(a))) assert.ok(motif(art), art)
})

test('eine Tüte hat drei Sticker, die Seltenheit folgt den Chancen', () => {
  assert.ok(Math.abs(RARITIES.reduce((sum, r) => sum + ODDS[r].chance, 0) - 1) < 1e-9)
  assert.deepEqual(drawPack(() => 0), ['animal-cow-a', 'animal-cow-a', 'animal-cow-a'])
  assert.deepEqual(drawPack(() => 0.9999999), ['disco', 'disco', 'disco'])
  // Selten zuletzt
  const rolls = [0.99, 0, 0.5, 0, 0.95, 0]
  assert.deepEqual(drawPack(() => rolls.shift()!).map(rarityOf), ['common', 'holo', 'legendary'])
})

test('nur Doppelte werden zu Staub, einer bleibt immer', () => {
  assert.deepEqual(spares([sticker('a')], 'bee'), [])
  assert.deepEqual(spares([sticker('a'), sticker('b')], 'bee').map((s) => s.id), ['b'])
  assert.deepEqual(spares([sticker('a', { page: 1 }), sticker('b')], 'bee').map((s) => s.id), ['b'])
  // Früher frei aufgeklebt zählt wie jeder andere
  assert.deepEqual(spares([sticker('a', { page: 1 }), sticker('b', { page: 0 })], 'bee').map((s) => s.id), ['b'])
  assert.deepEqual(spares([sticker('a', { dust: 8 }), sticker('b')], 'bee'), [])
  // Freigeschaltetes bringt keinen Staub zurück
  assert.deepEqual(spares([sticker('a', { dust: -30 }), sticker('b')], 'bee').map((s) => s.id), ['b'])
})

test('Staub: verdient minus ausgegeben, nie unter null', () => {
  assert.equal(dustOf([sticker('a', { dust: 8 }), sticker('b', { dust: -3 }), sticker('c')]), 5)
  assert.equal(dustOf([sticker('a', { dust: -30 })]), 0)
})
