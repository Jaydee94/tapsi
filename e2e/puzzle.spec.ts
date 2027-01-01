import { expect, test, type Page } from '@playwright/test'
import { freeze, through } from './open.ts'

const HINT = 7000
/** Vorhang, Vorstellung, Vorhang, Feier: Die längste braucht keine 20 Sekunden */
const SHOW = 20_000
/** So viele wachen in jedem Bild auf */
const FIGURES = 6

async function start(page: Page, mode: string, picture: string, count: number) {
  await page.clock.install()
  await page.route('/api/**', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: route.request().url().endsWith('stickers') ? [] : {} }) : route.fulfill({ status: 204 }),
  )
  await page.goto('/')
  await freeze(page)
  await through(page, 'Tapsis Puzzle', mode, picture)
  // Mit Animationen geht vor dem Spiel noch der Vorhang zu
  await page.clock.runFor(300)
  await choose(page, count)
}

async function choose(page: Page, count: number) {
  await page.getByRole('button', { name: `${count} Teile`, exact: true }).tap()
  await expect(page.locator('.puzzle-piece')).toHaveCount(count)
  await page.clock.runFor(500)
}

const waiting = (page: Page) => page.locator('.puzzle-piece:not(.waiting):not(.placed)')
const placed = (page: Page) => page.locator('.puzzle-piece.placed')
const again = (page: Page) => page.getByRole('button', { name: 'Noch einmal' })
const numberOf = async (page: Page) => (await waiting(page).first().getAttribute('aria-label'))!.replace('Teil ', '')
const middle = async (page: Page, name: string) => {
  const b = (await page.getByRole('button', { name, exact: true }).boundingBox())!
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}

/** Legt alles durch Antippen: erst das Teil, dann seinen Platz. */
async function solve(page: Page, count: number) {
  while ((await placed(page).count()) < count) {
    const n = await numberOf(page)
    await page.getByRole('button', { name: `Teil ${n}`, exact: true }).tap()
    await page.getByRole('button', { name: `Platz ${n}`, exact: true }).tap()
    await page.clock.runFor(300)
  }
}

for (const [mode, picture, count] of [
  ['Normal', 'Drachenburg', 4],
  ['Schwierig', 'Zirkus', 12],
] as const) {
  test(`${mode}, ${picture}: Wer der Hand folgt, legt alle ${count} Teile`, async ({ page }) => {
    await start(page, mode, picture, count)
    for (let i = 1; i <= count; i++) {
      // Die Hand zeigt erst auf ein Teil, dann auf seinen Platz
      await page.clock.runFor(HINT)
      await page.locator('.puzzle-piece:has(.hand)').tap()
      await page.clock.runFor(HINT)
      await page.locator('.puzzle-cell:has(.hand)').tap()
      await expect(placed(page)).toHaveCount(i)
    }
    await expect(page.locator('.puzzle-figure')).toHaveCount(FIGURES)
    await page.clock.runFor(SHOW)
    await expect(again(page)).toBeVisible()
  })
}

test('Ziehen: daneben gleitet das Teil zurück, am Platz rastet es ein', async ({ page }) => {
  await start(page, 'Normal', 'Piratenschiff', 9)
  const n = await numberOf(page)
  const name = `Teil ${n}`
  const from = await middle(page, name)
  const drop = async (x: number, y: number) => {
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(x, y, { steps: 5 })
    await page.mouse.up()
    await page.clock.runFor(1000)
  }
  // Der Platz wird erst sichtbar, wenn ein Teil gewählt ist, hat aber schon seine Maße
  const home = (await page.locator(`[aria-label="Platz ${n}"]`).boundingBox())!
  const wrong = (await page.locator(`[aria-label="Platz ${Number(n) > 5 ? 1 : 9}"]`).boundingBox())!
  await drop(wrong.x + wrong.width / 2, wrong.y + wrong.height / 2)
  await expect(placed(page)).toHaveCount(0)
  const back = await middle(page, name)
  expect(Math.hypot(back.x - from.x, back.y - from.y)).toBeLessThan(3)
  await drop(home.x + home.width / 2, home.y + home.height / 2)
  await expect(placed(page)).toHaveCount(1)
  const there = await middle(page, name)
  expect(Math.hypot(there.x - home.x - home.width / 2, there.y - home.y - home.height / 2)).toBeLessThan(3)
})

test('falscher Platz: Das Teil bleibt liegen und lässt sich gleich wieder wählen', async ({ page }) => {
  await start(page, 'Normal', 'Zirkus', 4)
  const n = await numberOf(page)
  await page.getByRole('button', { name: `Teil ${n}` }).tap()
  await page.getByRole('button', { name: `Platz ${n === '1' ? 2 : 1}` }).tap()
  await expect(placed(page)).toHaveCount(0)
  await expect(page.locator('.chosen')).toHaveCount(0)
  await solve(page, 4)
})

test('Schwierig: 24 Teile sind groß genug, auch nach dem Drehen, und die Vorlage wird groß und wieder klein', async ({ page }) => {
  await start(page, 'Schwierig', 'Unterwasserwelt', 24)
  const check = async () => {
    const { width, height } = page.viewportSize()!
    const phone = Math.min(width, height) < 500
    // Alle auf einmal: Nach dem Drehen wechselt, was in der Ablage liegt, und ein einzeln gesuchtes Teil kann schon weg sein
    const boxes = await page.locator('.puzzle-piece:not(.waiting):not(.placed), .puzzle-poster, .puzzle-cell').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect))
    expect(boxes.length).toBeGreaterThan(20)
    for (const b of boxes) {
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(phone ? 44 : 104)
      expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height)).toBeGreaterThanOrEqual(phone ? 8 : 20)
    }
  }
  await check()
  const poster = page.getByRole('button', { name: 'Vorlage ansehen' })
  const small = (await poster.boundingBox())!.width
  await poster.tap()
  await page.clock.runFor(500)
  expect((await poster.boundingBox())!.width).toBeGreaterThan(small * 2)
  await waiting(page).first().tap()
  await page.clock.runFor(500)
  expect((await poster.boundingBox())!.width).toBeCloseTo(small, 0)

  await page.getByRole('button', { name: `Platz ${(await page.locator('.chosen').getAttribute('aria-label'))!.slice(5)}`, exact: true }).tap()
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: height, height: width })
  await expect(placed(page)).toHaveCount(1)
  await expect(check).toPass({ timeout: 5000 })
  await solve(page, 24)
})

for (const picture of ['Drachenburg', 'Piratenschiff', 'Unterwasserwelt', 'Zirkus']) {
  test(`${picture}: Alle drei Vorstellungen laufen bis zur Feier, mit allen Effekten`, async ({ page }) => {
    const errors: Error[] = []
    page.on('pageerror', (e) => errors.push(e))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await start(page, 'Normal', picture, 4)
    for (let show = 0; show < 3; show++) {
      if (show) {
        await again(page).tap()
        await page.clock.runFor(1000)
        await choose(page, 4)
      }
      await solve(page, 4)
      await expect(page.locator('.puzzle-figure')).toHaveCount(FIGURES)
      await page.clock.runFor(3500)
      expect(await page.locator('.puzzle-actor:visible').count()).toBeGreaterThan(4)
      await page.clock.runFor(SHOW)
      await expect(again(page)).toBeVisible()
    }
    expect(errors).toEqual([])
  })
}

test('das Haus beendet die Vorstellung und bringt die Wiese der Startseite zurück', async ({ page }) => {
  await start(page, 'Normal', 'Zirkus', 4)
  await expect(page.locator('.scene')).toBeHidden()
  await solve(page, 4)
  await page.clock.runFor(4000)
  await page.getByRole('button', { name: 'Zur Startseite' }).tap()
  await page.clock.runFor(SHOW)
  await expect(page.locator('.scene')).toBeVisible()
  await expect(page.locator('.puzzle')).toHaveCount(0)
  await expect(again(page)).toHaveCount(0)
})
