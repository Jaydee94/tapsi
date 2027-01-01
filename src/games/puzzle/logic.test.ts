import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cutOf, deal, H, measure, outlines, SIZES, touches, W } from './logic.ts'

const ALL = [...SIZES.normal, ...SIZES.hard].map(cutOf)

test('Normal hat 4, 6 und 9 Teile, Schwierig 12, 16 und 24', () => {
  assert.deepEqual(ALL.map((c) => c.cols * c.rows), [4, 6, 9, 12, 16, 24])
})

test('benachbarte Teile teilen sich dieselbe Kante, außen ist alles gerade', () => {
  for (const cut of ALL) {
    // Eckpunkte der Kurven ohne Richtung, jede innere Nase kommt so genau zweimal vor
    const ends = outlines(cut).flatMap((d) => [...d.matchAll(/C([^CLZ]+)/g)].map(([, c]) => c!.split(' ').slice(4).join(' ')))
    const count = new Map<string, number>()
    for (const e of ends) count.set(e, (count.get(e) ?? 0) + 1)
    const inner = (cut.cols - 1) * cut.rows + cut.cols * (cut.rows - 1)
    // Je Nase vier Punkte auf beiden Seiten gleich, der fünfte ist die Ecke
    assert.equal([...count.values()].filter((n) => n === 2).length >= inner * 4, true, `${cut.cols}x${cut.rows}`)
    assert.equal(outlines(cut).join('').split('L').length - 1, 2 * (cut.cols + cut.rows))
  }
})

test('eine Figur gehört zu den Teilen unter ihr', () => {
  const cut = cutOf([2, 2])
  assert.deepEqual([0, 1, 2, 3].filter((i) => touches(cut, i, [100, 100, 200, 200], 0)), [0])
  assert.deepEqual([0, 1, 2, 3].filter((i) => touches(cut, i, [500, 100, 200, 200], 30)), [0, 1])
  // Ragt sie nur mit dem Rand hinüber, zählt das nicht
  assert.deepEqual([0, 1, 2, 3].filter((i) => touches(cut, i, [420, 100, 200, 200], 30)), [0])
})

test('Ablage: füllt nach, behält Plätze und verliert beim Drehen nichts', () => {
  assert.deepEqual(deal([], [4, 1, 3, 2], 3), { slots: [4, 1, 3], rest: [2] })
  assert.deepEqual(deal([4, undefined, 3], [2], 3), { slots: [4, 2, 3], rest: [] })
  assert.deepEqual(deal([4, undefined, 3], [], 3), { slots: [4, undefined, 3], rest: [] })
  const wide = deal([1, undefined, 2, 3], [5, 6, 7, 8, 9, 10], 8)
  assert.deepEqual(wide, { slots: [1, 2, 3, 5, 6, 7, 8, 9], rest: [10] })
  assert.deepEqual(deal(wide.slots, wide.rest, 4), { slots: [1, 2, 3, 5], rest: [6, 7, 8, 9, 10] })
})

test('auf jedem Gerät passt alles hin und jedes Teil ist groß genug', () => {
  for (const [a, b] of [[810, 1080], [744, 1133], [768, 1024], [1024, 1366], [375, 667], [320, 568], [430, 932]] as const)
    for (const [w, h] of [[a, b], [b, a]] as const)
      for (const cut of ALL) {
        const where = `${w}x${h}, ${cut.cols * cut.rows} Teile`
        const phone = w <= 600 || h <= 500
        const [edge, touch] = phone ? [8, 44] : [20, 104]
        const s = measure(w, h, cut)
        const [tx, ty, tw, th] = s.tray
        // Brett, Ablage und Haus-Knopf überlappen nicht
        assert.ok(s.x - s.pad >= edge && s.y - s.pad >= edge, where)
        assert.ok(w < h ? s.y + H * s.k + s.pad < ty : s.x + W * s.k + s.pad < tx, where)
        assert.ok(tx + tw <= w - edge && ty + th <= h - edge, where)
        for (const side of [(cut.w + 2 * cut.m) * s.k * s.small, (cut.h + 2 * cut.m) * s.k * s.small]) assert.ok(side >= touch, `${where}: ${side}`)
        // Getippt werden auch die Felder auf dem Brett
        assert.ok(Math.min(cut.w, cut.h) * s.k >= touch, `${where}: Feld ${Math.min(cut.w, cut.h) * s.k}`)
      }
})
