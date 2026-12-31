import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ANIMAL_IDS } from '../../art/animals.ts'
import { closeOpen, createDeck, fitGrid, flip, isDone, LEVELS, type Card } from './logic.ts'

const ALL = Object.values(LEVELS).flat()
const key = (c: Card) => c.motif.animal + c.motif.variant
const deckOf = (...ids: ('cat' | 'dog')[]): Card[] =>
  ids.map((animal) => ({ motif: { animal, variant: 'a' }, state: 'down' }))

test('jede Stufe enthält jedes Motiv genau zweimal', () => {
  for (const level of ALL) {
    const counts = new Map<string, number>()
    for (const card of createDeck(level, ANIMAL_IDS)) counts.set(key(card), (counts.get(key(card)) ?? 0) + 1)
    assert.equal(counts.size, level.pairs)
    assert.ok([...counts.values()].every((n) => n === 2))
  }
})

test('ähnliche Tiere kommen nur in den Stufen vor, die sie vorsehen', () => {
  for (const level of ALL) {
    const animals = new Set(createDeck(level, ANIMAL_IDS).map((c) => c.motif.animal))
    assert.equal(animals.size, level.lookalikes ? level.pairs / 2 : level.pairs)
  }
})

test('ein Paar bleibt offen und die Runde endet', () => {
  const deck = deckOf('cat', 'cat')
  assert.equal(flip(deck, 0), 'opened')
  assert.equal(isDone(deck), false)
  assert.equal(flip(deck, 1), 'match')
  assert.equal(isDone(deck), true)
})

test('dieselbe Karte zweimal antippen ergibt kein Paar', () => {
  const deck = deckOf('cat', 'cat')
  flip(deck, 0)
  assert.equal(flip(deck, 0), 'ignored')
})

test('bei zwei ungleichen offenen Karten ist gesperrt, bis sie umgedreht sind', () => {
  const deck = deckOf('cat', 'dog', 'cat', 'dog')
  flip(deck, 0)
  assert.equal(flip(deck, 1), 'mismatch')
  assert.equal(flip(deck, 2), 'ignored')
  closeOpen(deck)
  assert.equal(flip(deck, 2), 'opened')
})

test('verschiedene Varianten eines Tiers sind kein Paar', () => {
  const deck = deckOf('cat', 'cat')
  deck[1]!.motif.variant = 'b'
  flip(deck, 0)
  assert.equal(flip(deck, 1), 'mismatch')
})

test('das Raster hat volle Reihen und passt in die Fläche', () => {
  assert.deepEqual(fitGrid(860, 650, 20, 16), { cols: 5, size: 150 })
  assert.equal(fitGrid(700, 900, 20, 16).cols, 4)
})
