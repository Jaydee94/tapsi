import assert from 'node:assert/strict'
import { test } from 'node:test'
import { moodFor } from './taste.ts'

test('Tiere reagieren verschieden, Ungeliebtes gewinnt', () => {
  assert.equal(moodFor('dog', ['sprinkles']), 'love')
  assert.equal(moodFor('dog', ['sprinkles', 'chocolate']), 'yuck')
  assert.equal(moodFor('dog', ['blue', 'eye']), 'happy')
  assert.equal(moodFor('pig', ['choc', 'blue', 'berry', 'salt']), 'love')
  assert.equal(moodFor('cat', []), 'happy')
})
