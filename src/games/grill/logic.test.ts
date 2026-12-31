import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MODES } from '../types.ts'
import { createRound, GROWN, LEVELS, nextStep, RECIPES, take, type Order } from './logic.ts'

test('jedes Gericht lässt sich in jeder Schwierigkeit mit dem Angebot nachkochen', () => {
  for (const mode of MODES)
    for (const recipe of RECIPES)
      for (let n = 0; n < 60; n++) {
        const round = createRound(mode, recipe)
        assert.equal(round.guests.length, LEVELS[mode].guests)
        assert.ok(!round.guests.some((a) => a === 'pig' || a === 'chick'))
        if (recipe === 'chicken') assert.ok(!round.guests.some((a) => a === 'rooster' || a === 'duck' || a === 'owl'))
        for (const list of [round.foods, round.tray, round.guests] as string[][]) {
          assert.ok(list.length <= 8, `${recipe}: ${list.length}`)
          assert.equal(new Set(list).size, list.length)
        }
        // Jede Runde hat alle Handgriffe: grillen, würzen, Soße
        for (const kind of ['grill', 'spice', 'sauce']) assert.equal(round.steps.some((s) => s.kind === kind), true)
        assert.ok(round.spices.length > 1 && round.sauces.length > 1)
        assert.ok(round.toGrill.length <= 4 || recipe === 'platter', 'alles passt auf einmal auf den Grill')
        for (const id of round.toGrill) assert.ok(round.foods.includes(id))
        for (const step of round.steps) {
          if (step.kind === 'spice') assert.ok(take(round, 'spice', round.spices[0]!))
          else if (step.kind === 'sauce') assert.ok(take(round, 'sauce', round.sauces[0]!))
          else {
            assert.ok(round.tray.includes(step.id!))
            assert.ok(take(round, 'food', step.id!))
          }
        }
        assert.equal(nextStep(round), undefined)
      }
})

test('eine Runde bleibt kurz genug', () => {
  for (const mode of MODES)
    for (const recipe of RECIPES) {
      const { toGrill, wash, chop, steps, guests } = createRound(mode, recipe)
      // Grill wählen und anheizen, waschen und schneiden, dann auflegen, wenden, herunternehmen, jeder Schritt und verteilen
      const taps = 6 + (chop ? 2 : 1) * wash.length + 3 * toGrill.length + steps.length + guests.length
      assert.ok(taps <= (mode === 'normal' ? 29 : 36), `${recipe}, ${mode}: ${taps} Tipps`)
    }
})

test('Zutaten nur in der Reihenfolge des Rezepts, Gewürz und Soße nach Wahl', () => {
  const order: Order = { recipe: 'hotdog', steps: [{ kind: 'fresh', id: 'bun' }, { kind: 'grill', id: 'sausage' }, { kind: 'spice' }, { kind: 'sauce' }] }
  assert.equal(take(order, 'food', 'sausage'), false)
  assert.equal(take(order, 'spice', 'chili'), false, 'kein Gewürz an Stelle einer Zutat')
  assert.ok(take(order, 'food', 'bun'))
  assert.ok(take(order, 'food', 'sausage'))
  assert.equal(take(order, 'sauce', 'ketchup'), false)
  assert.ok(take(order, 'spice', 'chili'))
  assert.ok(take(order, 'sauce', 'mustard'))
  assert.equal(nextStep(order), undefined)
})

test('gewaschen wird nur Gemüse und Obst vom Grill, manches bleibt danach am Stück', () => {
  for (const recipe of RECIPES) {
    const { wash, chop, toGrill } = createRound('hard', recipe)
    assert.ok(wash.every((f) => toGrill.includes(f) && GROWN.includes(f)), recipe)
    assert.equal(new Set(wash).size, wash.length)
    if (!wash.length) assert.equal(chop, false)
  }
  assert.deepEqual(createRound('normal', 'cob').wash, ['corn'])
  assert.equal(createRound('normal', 'cob').chop, false)
  assert.equal(createRound('normal', 'fruit', () => 0.4).chop, true)
  assert.deepEqual(createRound('normal', 'burger').wash, [])
})
