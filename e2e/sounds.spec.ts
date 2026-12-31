import { expect, test, type Page } from '@playwright/test'

/** Länger als ein Laut, das Kopfschütteln und die Wiederholung eines kurzen Konzerts */
const NEXT = 3500

async function start(page: Page, mode: string, level: string, sound = true) {
  await page.clock.install()
  await page.addInitScript((on) => {
    if (!on) localStorage.setItem('tapsi.sound', 'off')
    // Zählt Aufnahmen, die wirklich abgespielt werden. Erzeugte Geräusche sind kürzer.
    const played: number[] = ((window as any).played = [])
    const original = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer!.duration > 0.75) played.push(this.buffer!.duration)
      return original.apply(this, args)
    }
  }, sound)
  await page.route('/api/stars', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: {} }) : route.fulfill({ status: 204 }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Tiergeräusche' }).tap()
  await page.getByRole('button', { name: mode }).tap()
  await page.getByRole('button', { name: level }).tap()
}

const animals = (page: Page) => page.locator('.herd .guest')
const open = (page: Page) => page.locator('.barn.open').count()

/** Tippt reihum, bis das Tor aufgeht, und sammelt dabei die Lösung. */
async function solve(page: Page) {
  for (let step = 0; step < 6 && !(await open(page)); step++)
    for (let i = 0; i < (await animals(page).count()) && !(await open(page)); i++) {
      const filled = await page.locator('.callers .filled').count()
      await animals(page).nth(i).tap()
      await page.clock.runFor(2050)
      if ((await page.locator('.callers .filled').count()) > filled) break
      // Ein anderes Tier kostet nichts
      if (!(await open(page))) await page.clock.runFor(1000)
      expect(await page.locator('.callers .filled').count()).toBe(filled)
    }
  await expect(page.locator('.barn.open .inside svg')).toBeVisible()
}

for (const [mode, level, choices, rounds] of [
  ['Normal', 1, 2, 4],
  ['Normal', 3, 6, 5],
  ['Schwierig', 1, 4, 4],
  ['Schwierig', 3, 6, 4],
] as const) {
  test(`${mode}, Stufe ${level}: jede Runde lösen bis zur Feier`, async ({ page }) => {
    await start(page, mode, `Stufe ${level}`)
    for (let i = 0; i < rounds; i++) {
      await page.clock.runFor(950)
      await expect(animals(page)).toHaveCount(choices)
      await solve(page)
      await page.clock.runFor(2300)
    }
    // Ein echter Tipp: Der Stall darf nicht über der Feier liegen
    await page.getByRole('button', { name: 'Noch einmal', exact: true }).tap()
    await expect(page.locator('.celebrate')).toHaveCount(0)
    await expect(animals(page)).toHaveCount(choices)
  })
}

test('der Stall ruft, und ein Tipp auf ihn wiederholt den Laut', async ({ page }) => {
  await start(page, 'Normal', 'Stufe 1')
  const played = () => page.evaluate(() => (window as any).played as number[])
  await page.waitForLoadState('networkidle')
  await page.clock.runFor(NEXT)
  const barn = page.getByRole('button', { name: 'Noch einmal hören' })
  // Die gestellte Uhr überholt das Laden, bis dahin ruft der Stall stumm
  await expect
    .poll(async () => {
      await page.clock.runFor(NEXT)
      await barn.tap()
      return (await played()).length
    })
    .toBeGreaterThan(0)
  await expect(page.locator('.barn.calling')).toBeVisible()
  // Hämmern unterbricht den Ruf nicht
  const before = await played()
  await barn.tap()
  expect(await played()).toEqual(before)
  await page.clock.runFor(NEXT)
  await barn.tap()
  await expect.poll(played).toEqual([...before, before[before.length - 1]])
})

test('ohne Ton zeigt das Fenster gleich den Schatten', async ({ page }) => {
  await start(page, 'Schwierig', 'Stufe 1', false)
  await page.clock.runFor(1000)
  await expect(page.locator('.shadow')).toHaveClass(/shown/)
  expect(await page.evaluate(() => (window as any).played.length)).toBe(0)
})

test('wer nicht weiterkommt, bekommt erst den Schatten, dann zeigt die Hand das Tier', async ({ page }) => {
  await start(page, 'Normal', 'Stufe 3')
  await page.clock.runFor(NEXT + 5000)
  await expect(page.locator('.barn .hand')).toBeVisible()
  await page.locator('.barn').tap()
  await page.clock.runFor(NEXT)
  await page.locator('.barn').tap()
  await page.clock.runFor(100)
  await expect(page.locator('.shadow')).toHaveClass(/shown/)
  await page.clock.runFor(9000)
  await page.locator('.herd .guest:has(.hand)').tap()
  await page.clock.runFor(2050)
  await expect(page.locator('.barn')).toHaveClass(/open/)
})

test('alle Tippflächen sind groß genug, sichtbar und frei', async ({ page }) => {
  const { width, height } = page.viewportSize()!
  const phone = Math.min(width, height) < 500
  for (const [mode, level] of [['Normal', 1], ['Schwierig', 2], ['Schwierig', 3]] as const) {
    if (mode === 'Normal') await start(page, mode, `Stufe ${level}`)
    else {
      await page.getByRole('button', { name: 'Zur Startseite' }).tap()
      await page.getByRole('button', { name: 'Tiergeräusche' }).tap()
      await page.getByRole('button', { name: mode }).tap()
      await page.getByRole('button', { name: `Stufe ${level}` }).tap()
    }
    await page.clock.runFor(NEXT * 4)
    const boxes = []
    for (const el of await page.locator('button:visible').all()) boxes.push((await el.boundingBox())!)
    for (const b of boxes) {
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(phone ? 44 : 104)
      expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height)).toBeGreaterThanOrEqual(phone ? 7 : 19)
    }
    for (const [i, a] of boxes.entries())
      for (const b of boxes.slice(i + 1))
        expect(a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1).toBe(true)
  }
})

test('im Konzert zählt ein Doppeltipp auf das richtige Tier nicht als Fehler, und der Schatten zeigt das gesuchte', async ({ page }) => {
  await start(page, 'Schwierig', 'Stufe 1', false)
  await page.clock.runFor(1000)
  await expect(page.locator('.shadow')).toHaveClass(/shown/)
  const filled = page.locator('.callers .filled')
  for (let i = 0; !(await filled.count()); i++) {
    const el = animals(page).nth(i)
    await el.tap()
    await el.tap()
    if (await filled.count()) await page.clock.runFor(2050)
    else await page.clock.runFor(NEXT * 2)
  }
  await expect(page.locator('.herd .guest.no')).toHaveCount(0)
  await expect(filled).toHaveCount(1)
})
