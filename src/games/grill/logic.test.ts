import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Age } from '../types.ts'
import { createRound, FAVORITES, LEVELS, pickGuest, serve, type Wish } from './logic.ts'

const wish = (over: Partial<Wish> = {}): Wish => ({
  animal: 'dog', variant: 'a', items: ['sausage', 'sausage'], spice: 'salt', sauce: 'ketchup', ...over,
})

test('jeder Wunsch lässt sich mit dem Angebot erfüllen', () => {
  for (const [age, levels] of Object.entries(LEVELS)) {
    for (const level of levels) {
      for (let n = 0; n < 200; n++) {
        const round = createRound(level)
        assert.equal(round.foods.length, level.foods)
        assert.equal(new Set(round.foods).size, level.foods)
        assert.equal(round.wishes.length, level.guests)
        for (const w of round.wishes) {
          assert.ok(w.items.length >= level.items[0] && w.items.length <= level.items[1])
          assert.ok(w.items.every((f) => round.foods.includes(f)))
          assert.ok(round.spices.includes(w.spice) && round.sauces.includes(w.sauce))
          assert.notEqual(w.animal, 'pig')
          assert.notEqual(w.animal, 'chick')
          if (Number(age) < 5) assert.ok(w.items.includes(FAVORITES[w.animal]!))
          if (level.mix !== 'favorite') assert.equal(new Set(w.items).size, w.items.length)
        }
      }
    }
  }
})

test('drei, vier und fünf Gäste je nach Alter', () => {
  const guests = (age: Age) => LEVELS[age].map((l) => l.guests)
  assert.deepEqual([guests(3), guests(4), guests(5), guests(6)], [[3, 3, 3], [4, 4, 4], [5, 5, 5], [5, 5, 5]])
})

test('passendes Essen wird einzeln abgehakt', () => {
  const w = wish()
  const dish = { food: 'sausage', spice: 'salt', sauce: 'ketchup' } as const
  assert.equal(serve(w, dish), 0)
  assert.deepEqual(w.items, ['sausage'])
  serve(w, dish)
  assert.deepEqual(w.items, [])
})

test('andere Soße, anderes Gewürz oder anderes Essen lässt den Wunsch offen', () => {
  const w = wish()
  assert.equal(serve(w, { food: 'sausage', spice: 'salt', sauce: 'mustard' }), -1)
  assert.equal(serve(w, { food: 'sausage', spice: 'chili', sauce: 'ketchup' }), -1)
  assert.equal(serve(w, { food: 'corn', spice: 'salt', sauce: 'ketchup' }), -1)
  assert.equal(w.items.length, 2)
})

test('der Teller geht an den Gast, dem er am besten passt', () => {
  const guests = [wish({ items: ['corn'] }), wish({ sauce: 'mustard' }), wish()]
  assert.equal(pickGuest(guests, { food: 'sausage', spice: 'salt', sauce: 'ketchup' }), 2)
  assert.equal(pickGuest(guests, { food: 'sausage', spice: 'chili', sauce: 'ketchup' }), 1)
  assert.equal(pickGuest(guests, { food: 'fish', spice: 'salt', sauce: 'ketchup' }), 0)
})
