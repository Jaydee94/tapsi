import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MODES } from '../types.ts'
import { measure, plan, route, TRAIN } from './layout.ts'
import { arrival, createTrips } from './logic.ts'

/** iPad, iPad mini und Smartphones, dazu das kleinste noch übliche */
const SCREENS = [[1080, 810], [1024, 768], [1366, 1024], [667, 375], [844, 390], [375, 667], [390, 844], [320, 568]].flatMap(([a, b]) => [[a!, b!], [b!, a!]])

test('Weichen überdecken weder einander noch den Zug noch die Orte', () => {
  for (const [w, h] of SCREENS)
    for (const mode of MODES)
      for (let i = 0; i < 40; i++)
        for (const { track } of createTrips(mode, 4)) {
          const size = measure(w!, h!)
          const { knobs, knob, spots, y } = plan(size, track)
          const where = `${w} × ${h}, ${JSON.stringify(track)}`
          knobs.forEach(([ax, ay], n) => {
            assert.ok(ax - knob / 2 >= size.left + TRAIN * size.train && ax + knob / 4 < Math.min(...spots.map((s) => s[0])), where)
            for (const [bx, by] of knobs.slice(n + 1)) assert.ok(Math.hypot(ax - bx, ay - by) >= knob * 0.94, `${where}: ${Math.hypot(ax - bx, ay - by)} < ${knob}`)
          })
          assert.ok(y > spots[0]![1] && y < h!, where)
        }
})

test('der Weg endet an dem Ort, zu dem die Weichen führen', () => {
  for (const mode of MODES)
    for (let i = 0; i < 50; i++)
      for (const { track } of createTrips(mode, 4)) {
        const map = plan(measure(1080, 810), track)
        assert.equal(route(track, map).at(-1)![3][1], map.spots[arrival(track)]![1])
      }
})
