import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createStore, parseRound } from './stars.ts'

test('nur gültige Runden kommen durch', () => {
  assert.deepEqual(parseRound('{"game":"memory","age":3,"level":1,"x":1}'), { game: 'memory', age: 3, level: 1 })
  for (const bad of [
    '',
    'null',
    '[]',
    '{"game":"memory","age":3}',
    '{"game":"memory","age":"3","level":1}',
    '{"game":"memory","age":7,"level":1}',
    '{"game":"memory","age":3,"level":1.5}',
    '{"game":"a.b","age":3,"level":1}',
  ]) {
    assert.equal(parseRound(bad), undefined, bad)
  }
})

test('Sterne überleben einen Neustart und enden bei drei', { skip: !process.env.PGHOST && 'PGHOST fehlt' }, async () => {
  const game = 'test-' + Array.from({ length: 8 }, () => 'abcdefgh'[Math.floor(Math.random() * 8)]).join('')
  const first = createStore()
  for (let i = 0; i < 4; i++) await first.add({ game, age: 4, level: 2 })
  await first.close()
  const second = createStore()
  const all = await second.all()
  await second.close()
  assert.equal(all[`${game}.4.2`], 3)
})
