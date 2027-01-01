import assert from 'node:assert/strict'
import { test } from 'node:test'
import { asleep, PICTURES } from './art.ts'

test('jede Figur schläft wirklich: mindestens ein Auge wird zum Lid', () => {
  for (const picture of PICTURES) for (const [name, { body }] of Object.entries(picture.figures)) assert.notEqual(asleep(body), body, name)
})
