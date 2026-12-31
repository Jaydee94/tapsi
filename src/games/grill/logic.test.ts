import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRound, createSteps, isGrilled, LEVELS, nextStep, take, taste, toGrill, type Order } from './logic.ts'

const hotdog = (): Order => ({ recipe: 'hotdog', steps: createSteps(['hotdog', 'sausage'], 1, 'salt', 'ketchup') })

test('jedes Rezept lässt sich mit dem Angebot nachkochen', () => {
  for (const level of Object.values(LEVELS).flat()) {
    for (let n = 0; n < 200; n++) {
      const round = createRound(level)
      assert.equal(round.wishes.length, level.guests)
      assert.ok(round.foods.length <= 10)
      assert.equal(new Set(round.foods).size, round.foods.length)
      assert.equal(new Set(round.wishes.map((w) => w.animal + w.variant)).size, level.guests)
      for (const w of round.wishes) {
        assert.notEqual(w.animal, 'pig')
        assert.notEqual(w.animal, 'chick')
        assert.ok(w.tray.length <= 7)
        assert.equal(new Set(w.tray).size, w.tray.length)
        // Jede Runde hat alle Handgriffe: grillen, würzen, Soße
        for (const kind of ['grill', 'spice', 'sauce']) assert.ok(w.steps.some((s) => s.kind === kind))
        for (const id of toGrill([w], [])) assert.ok((round.foods as string[]).includes(id))
        for (const step of w.steps) {
          const offer: string[] = step.kind === 'spice' ? round.spices : step.kind === 'sauce' ? round.sauces : w.tray
          assert.ok(offer.includes(step.id))
          assert.ok(take(w, step.id))
        }
        assert.ok(taste(w))
      }
    }
  }
})

test('eine Runde bleibt kurz genug', () => {
  for (const level of Object.values(LEVELS).flat()) {
    const grilled = (o: Order) => o.steps.filter((s) => s.kind === 'grill').length
    // Auflegen, wenden, herunternehmen, dann jeder Schritt und servieren
    const taps = createRound(level).wishes.reduce((sum, w) => sum + 3 * grilled(w) + w.steps.length + 1, 0)
    assert.ok(taps <= 63, `${taps} Tipps`)
  }
})

test('Zutaten nur in der Reihenfolge des Rezepts', () => {
  const order = hotdog()
  assert.equal(take(order, 'sausage'), false)
  assert.equal(nextStep(order)?.id, 'bun')
  assert.ok(take(order, 'bun'))
  assert.ok(take(order, 'sausage'))
  assert.equal(nextStep(order)?.kind, 'spice')
})

test('nach anderer Soße ist nur die Soße wieder offen', () => {
  const order = hotdog()
  for (const id of ['bun', 'sausage', 'salt', 'mustard'] as const) assert.ok(take(order, id))
  assert.equal(taste(order), false)
  assert.equal(nextStep(order)?.id, 'ketchup')
  assert.ok(take(order, 'ketchup'))
  assert.ok(taste(order))
})

test('auf den Grill gehört nur, was noch fehlt', () => {
  const orders = [hotdog(), hotdog()]
  assert.deepEqual(toGrill(orders, []), ['sausage', 'sausage'])
  assert.deepEqual(toGrill(orders, ['sausage']), ['sausage'])
  orders[0]!.steps.find((s) => s.kind === 'grill')!.grilled = true
  assert.ok(isGrilled(orders[0]!))
  assert.deepEqual(toGrill(orders, ['sausage']), [])
})
