import assert from 'node:assert/strict'
import test from 'node:test'
import { pathSize, shade } from './shade.ts'

test('misst Pfade mit relativen und absoluten Befehlen', () => {
  assert.equal(pathSize('M10 10h40v20H10z'), 20)
  assert.equal(pathSize('M0 0l30 5-.5 50'), 30)
  assert.equal(pathSize('M172 222a26 26 0 1 1-52 0 26 26 0 1 1 52 0M172 196v52'), 52)
})

test('große Formen bekommen Schatten, Kante und Schnitt, kleine bleiben flach', () => {
  assert.equal(shade('<circle r="20" fill="#ff0000"/>').match(/<circle/g)!.length, 3)
  assert.equal(shade('<circle r="2" fill="#ff0000"/>').match(/<circle/g)!.length, 1)
  assert.equal(shade('<circle r="20" fill="#ff0000"/>', 10).match(/<circle/g)!.length, 1)
})

test('Farben einer Gruppe zählen, Papier wird nicht doppelt gefaltet', () => {
  const once = shade('<g fill="#00ff00"><g><rect width="30" height="30"/></g></g><rect width="30" height="30"/>')
  assert.equal(once.match(/<rect/g)!.length, 4)
  assert.equal(shade(`<svg viewBox="0 0 9 9">${once}</svg>`), `<svg viewBox="0 0 9 9">${once}</svg>`)
})
