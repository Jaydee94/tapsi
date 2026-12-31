import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { AGES } from '../types.ts'
import { CALLERS, createRounds, LEVELS } from './logic.ts'

test('jede Runde ist lösbar, gesuchte Tiere wiederholen sich nicht', () => {
  for (const age of AGES)
    for (const level of LEVELS[age])
      for (let i = 0; i < 200; i++) {
        const rounds = createRounds(level)
        assert.deepEqual(rounds.map((r) => r.calls.length), level.calls)
        assert.equal(new Set(rounds.map((r) => r.calls[0])).size, rounds.length)
        for (const { choices, calls } of rounds) {
          assert.equal(new Set(choices).size, level.choices)
          assert.ok(calls.every((c, n) => choices.includes(c) && c !== calls[n - 1]))
          if (!level.alike) assert.ok(!(choices.includes('mouse') && choices.includes('chick')))
        }
      }
})

test('zu jedem Tier gibt es einen Laut', () => {
  for (const id of CALLERS) assert.ok(existsSync(new URL(`../../sounds/${id}.mp3`, import.meta.url)), id)
})
