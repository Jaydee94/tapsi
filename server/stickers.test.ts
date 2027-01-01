import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createStore } from './stars.ts'
import { parseSticker, type Sticker } from './stickers.ts'

const sticker = (change: Partial<Record<keyof Sticker, unknown>> = {}) => ({ id: 'abcdef012345', art: 'grill-2', page: 1, x: 12.5, y: 80, turn: 30, dust: 0, ...change }) as Sticker

test('nur gültige Sticker kommen durch', () => {
  assert.deepEqual(parseSticker(JSON.stringify(sticker())), sticker())
  assert.deepEqual(parseSticker(JSON.stringify(sticker({ page: null }))), sticker({ page: null }))
  for (const bad of [{ id: 'kurz' }, { art: '<svg>' }, { page: 1.5 }, { page: -1 }, { page: undefined }, { x: 101 }, { y: '5' }, { turn: null }, { dust: 1.5 }, { dust: 101 }, { dust: null }]) {
    assert.equal(parseSticker(JSON.stringify(sticker(bad))), undefined, JSON.stringify(bad))
  }
  // Von einer Seite, die noch keinen Staub kennt
  assert.deepEqual(parseSticker(JSON.stringify(sticker({ dust: undefined }))), sticker())
  for (const bad of ['', 'null', '[]']) assert.equal(parseSticker(bad), undefined)
})

test('Sticker überleben einen Neustart, der zuletzt bewegte liegt oben', { skip: !process.env.PGHOST && 'PGHOST fehlt' }, async () => {
  const id = () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 36).toString(36)).join('')
  const [a, b] = [sticker({ id: id(), page: null }), sticker({ id: id() })]
  const first = createStore()
  await first.saveSticker(a)
  await first.saveSticker(b)
  await first.saveSticker({ ...a, page: 2, x: 40 })
  await first.close()
  const second = createStore()
  const mine = (await second.stickers()).filter((s) => s.id === a.id || s.id === b.id)
  await second.close()
  assert.deepEqual(mine, [b, { ...a, page: 2, x: 40 }])
})

test('zu Staub geworden bleibt zu Staub geworden', { skip: !process.env.PGHOST && 'PGHOST fehlt' }, async () => {
  const s = sticker({ id: Array.from({ length: 12 }, () => Math.floor(Math.random() * 36).toString(36)).join(''), page: null })
  const store = createStore()
  await store.saveSticker(s)
  await store.saveSticker({ ...s, dust: 3 })
  await store.saveSticker({ ...s, page: 1 })
  const mine = (await store.stickers()).find((o) => o.id === s.id)
  await store.close()
  assert.equal(mine?.dust, 3)
})
