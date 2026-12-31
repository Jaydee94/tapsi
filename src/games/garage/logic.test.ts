import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MODES } from '../types.ts'
import { CAR_IDS, createRound, fits, SPOT_GAP, SPOTS } from './logic.ts'

/** Zufall: jede Prüfung über viele Runden */
const rounds = CAR_IDS.flatMap((car) => MODES.flatMap((mode) => Array.from({ length: 60 }, () => ({ car, mode, jobs: createRound(mode, car) }))))

test('vier Schäden, auf Schwierig ein fünfter hinter der Klappe, jeder nur einmal', () => {
  for (const { mode, jobs } of rounds) {
    assert.equal(jobs.length, mode === 'hard' ? 5 : 4)
    assert.equal(jobs.filter((j) => j.hidden).length, mode === 'hard' ? 1 : 0)
    assert.equal(new Set(jobs.map((j) => j.kind)).size, jobs.length)
  }
})

test('jede Kiste enthält das Passende, nichts doppelt und auf Schwierig mehr zur Wahl', () => {
  for (const { mode, jobs } of rounds)
    for (const { actions } of jobs) {
      const got: string[] = []
      for (const action of actions) {
        if (action === 'tap') continue
        assert.equal(action.tray.length, mode === 'hard' ? 4 : 3)
        assert.equal(new Set(action.tray).size, action.tray.length)
        const right = action.tray.find((id) => fits(action, id, got))
        assert.ok(right)
        got.push(right)
      }
    }
})

test('mit dem Schlüssel und dem Finden sind es normal etwa 17 und schwierig höchstens 26 Tipps', () => {
  for (const { mode, jobs } of rounds) {
    const taps = 1 + jobs.reduce((sum, j) => sum + 1 + (j.hidden ? 1 : 0) + j.actions.length, 0)
    assert.ok(mode === 'hard' ? taps >= 25 && taps <= 26 : taps === 17, `${taps}`)
  }
})

test('Kabel passen in jeder Reihenfolge, aber jedes nur einmal', () => {
  const step = { take: ['plug-star', 'plug-hex'], tray: [] }
  assert.ok(fits(step, 'plug-hex', []))
  assert.ok(!fits(step, 'plug-hex', ['plug-hex']))
  assert.ok(!fits('tap', 'plug-hex', []))
})

test('die Stellen am Fahrzeug liegen weit genug auseinander', () => {
  for (const car of CAR_IDS) {
    const spots = Object.entries(SPOTS[car])
    for (const [i, [a, p]] of spots.entries())
      for (const [b, q] of spots.slice(i + 1)) {
        const gap = Math.hypot(p[0] - q[0], p[1] - q[1])
        assert.ok(gap >= SPOT_GAP, `${car}: ${a} und ${b} nur ${gap.toFixed(0)}`)
      }
  }
})
