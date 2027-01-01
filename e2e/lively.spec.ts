// Fehler, die nur mit Animationen auftreten. Die übrigen Tests laufen ohne. CSS und WAAPI laufen auch bei angehaltener Uhr in
// echter Zeit weiter, deshalb hier kurze echte Messungen.
import { expect, test, type Locator, type Page } from '@playwright/test'
import { freeze, through } from './open.ts'

test.use({ contextOptions: { reducedMotion: 'no-preference' } })
// Ein Format reicht, es geht um Bewegung und nicht um Platz
test.beforeEach(({}, info) => test.skip(info.project.name !== 'iPad quer'))

async function open(page: Page, ...names: string[]) {
  await page.clock.install()
  await page.route('/api/**', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: route.request().url().endsWith('stickers') ? [] : {} }) : route.fulfill({ status: 204 }),
  )
  await page.goto('/')
  await freeze(page)
  await through(page, ...names)
  await page.clock.runFor(300)
}

/** Playwright wartet beim Tippen auf Stillstand, den gibt es hier nicht */
const poke = (l: Locator) => l.first().dispatchEvent('pointerdown', { button: 0, pointerId: 1, isPrimary: true })

test('Grillfest: Fertiges hüpft auf dem Rost und folgt beim Ziehen trotzdem dem Finger', async ({ page }) => {
  await open(page, 'Tapsis Grillfest', 'Normal', 'Hotdog')
  await poke(page.getByRole('button', { name: 'Gasgrill' }))
  await page.clock.runFor(1000)
  const knobs = page.locator('.grill-fuel button:not(.gone):not(.turned)')
  for (let left = await knobs.count(); left; left--) await poke(knobs)
  await page.clock.runFor(4000)
  await page.locator('.raw').first().evaluate((el: HTMLElement) => el.click())
  await page.clock.runFor(2600)
  const piece = page.locator('.cut').first()
  await piece.evaluate((el: HTMLElement) => el.click())
  await page.clock.runFor(2600)
  // Bis das Hüpfen läuft
  await page.waitForTimeout(900)
  const b = (await piece.boundingBox())!
  const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 200, y, { steps: 6 })
  for (let i = 0; i < 5; i++) {
    const at = (await piece.boundingBox())!
    expect(Math.abs(at.x + at.width / 2 - x - 200)).toBeLessThan(30)
    await page.waitForTimeout(90)
  }
  await page.mouse.up()
})

test('Memory: Nichts blendet Karten, die sich räumlich drehen', async ({ page }) => {
  await open(page, 'Memory', 'Normal')
  await poke(page.getByRole('button', { name: 'Stufe 1' }))
  await page.clock.runFor(400)
  const faded = await page.evaluate(() => {
    // Animierte Deckkraft hebt `preserve-3d` auf, dann zeigt die Karte beim Hereinfliegen die falsche Seite
    const spatial = document.getAnimations().filter((a) => getComputedStyle((a.effect as KeyframeEffect).target!).transformStyle === 'preserve-3d')
    return { count: spatial.length, faded: spatial.filter((a) => (a.effect as KeyframeEffect).getKeyframes().some((k) => 'opacity' in k)).length }
  })
  expect(faded.count).toBeGreaterThan(0)
  expect(faded.faded).toBe(0)
})

test('Feier: Angetippte Tiere tanzen weiter', async ({ page }) => {
  await open(page, 'Memory', 'Normal', 'Stufe 1')
  while (await page.locator('.memory-card.open').count()) await page.clock.runFor(500)
  const faces = await page.locator('.memory-front').evaluateAll((els) => els.map((el) => el.innerHTML))
  for (const face of new Set(faces)) for (const i of [faces.indexOf(face), faces.lastIndexOf(face)]) await poke(page.locator('.memory-card').nth(i))
  await page.clock.runFor(4000)
  await poke(page.locator('.dancer'))
  await page.clock.runFor(3000)
  await page.waitForTimeout(1500)
  // Alle vier: Die kurzen Freudentänze in common.css hängen an der Stelle in der Reihe
  const dancing = await page.locator('.dancer .head').evaluateAll((els) => els.map((el) => el.getAnimations().some((a) => a.effect?.getTiming().iterations === Infinity)))
  expect(dancing).toEqual([true, true, true, true])
})

test('Bimmelbahn: Der Zug bremst gleichmäßig und die Wiese dahinter ruht', async ({ page }) => {
  await open(page, 'Tapsis Bimmelbahn', 'Normal', 'Wiese')
  await poke(page.getByRole('button', { name: 'Dampflok' }))
  await page.clock.runFor(450)
  const { steps, meadow } = await page.evaluate(() => {
    const engine = document.querySelector('.train-loco')!.parentElement!
    const [drive] = engine.getAnimations()
    drive!.pause()
    const xs: number[] = []
    for (let t = 0; t < 1050; t += 1000 / 60) {
      drive!.currentTime = t
      xs.push(new DOMMatrix(getComputedStyle(engine).transform).e)
    }
    return { steps: xs.slice(1).map((x, i) => x - xs[i]!), meadow: document.querySelector('.scene')!.getAnimations({ subtree: true }).length }
  })
  expect(steps[0]).toBeGreaterThan(5)
  // Auf 8 px gerundete Punkte ließen das Tempo um bis zu 8 px je Bild springen
  for (const [i, step] of steps.slice(1).entries()) expect(step - steps[i]!).toBeLessThan(2)
  expect(meadow).toBe(0)
})
