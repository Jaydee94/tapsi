import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MODES } from '../types.ts'
import { arrival, createTrips, flipped, misset, switches, TRIPS, type Dir } from './logic.ts'

const ROUNDS = Array.from({ length: 200 }, () => MODES.map((mode) => ({ mode, trips: createTrips(mode, 4) }))).flat()

test('drei Fahrten zu drei verschiedenen Orten, mit den Weichen aus der Tabelle', () => {
  for (const { mode, trips } of ROUNDS) {
    assert.equal(new Set(trips.map((t) => t.places[t.goal])).size, 3)
    trips.forEach((trip, i) => {
      const { places, gap } = TRIPS[mode][i]!
      assert.equal(new Set(trip.places).size, places)
      assert.equal(switches(trip.track).length, places - 1)
      assert.equal(!!trip.gap, gap)
    })
  }
})

test('am Anfang steht keine Fahrt schon richtig', () => {
  for (const { trips } of ROUNDS) for (const trip of trips) assert.notEqual(arrival(trip.track), trip.goal)
})

test('jeder Ort ist über die Weichen erreichbar', () => {
  for (const { trips } of ROUNDS)
    for (const { track, places } of trips) {
      const all = switches(track)
      const reached = new Set<number>()
      for (let bits = 0; bits < 2 ** all.length; bits++) {
        all.forEach((s, i) => (s.set = (['up', 'down'] as Dir[])[(bits >> i) & 1]!))
        reached.add(arrival(track))
      }
      assert.deepEqual([...reached].sort(), places.map((_, i) => i))
    }
})

test('wer immer die angezeigte Weiche umstellt, kommt ans Ziel', () => {
  for (const { trips } of ROUNDS)
    for (const { track, goal } of trips) {
      for (let wrong = misset(track, goal); wrong; wrong = misset(track, goal)) wrong.set = flipped(wrong.set)
      assert.equal(arrival(track), goal)
    }
})
