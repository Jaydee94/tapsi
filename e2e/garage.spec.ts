import { expect, test, type Page } from '@playwright/test'

/** Länger als jede Pause zwischen zwei Schritten */
const NEXT = 4500

async function start(page: Page, mode: string, car: string) {
  await page.clock.install()
  await page.route('/api/stars', (route) => (route.request().method() === 'GET' ? route.fulfill({ json: {} }) : route.fulfill({ status: 204 })))
  await page.route('/api/stickers', (route) => (route.request().method() === 'GET' ? route.fulfill({ json: [] }) : route.fulfill({ status: 204 })))
  await page.goto('/')
  await page.getByRole('button', { name: 'Tapsis Werkstatt' }).tap()
  await page.getByRole('button', { name: mode }).tap()
  await page.getByRole('button', { name: car }).tap()
  await expect(page.locator('.settling')).toHaveCount(0)
}

const spots = (page: Page) => page.locator('.garage-spot')
const tools = (page: Page) => page.locator('.garage-tool:not(.given)')
const near = (page: Page) => page.getByRole('button', { name: 'Reparieren' })

/** Alles Antippbare ist groß genug und liegt nicht am Rand. */
async function checkSizes(page: Page, where: string) {
  const { width, height } = page.viewportSize()!
  const phone = Math.min(width, height) < 500
  for (const el of await page.locator('button:visible').all()) {
    if (await el.evaluate((e) => getComputedStyle(e).pointerEvents === 'none')) continue
    const b = (await el.boundingBox())!
    const name = `${where}: ${await el.getAttribute('aria-label')}`
    expect(Math.min(b.width, b.height), name).toBeGreaterThanOrEqual(phone ? 44 : 104)
    expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height), name).toBeGreaterThanOrEqual(phone ? 8 : 20)
  }
}

/** Repariert die offene Stelle: tippt darauf und nimmt reihum, was in der Kiste liegt. Danach fährt die Kamera von selbst zurück. */
async function repair(page: Page) {
  const close = page.locator('.garage.close')
  for (let i = 0; i < 30 && (await close.count()); i++) {
    await near(page).tap()
    const n = await tools(page).count()
    if (n) await tools(page).nth(i % n).tap()
    await page.clock.runFor(700)
  }
  await expect(close).toHaveCount(0)
}

for (const [mode, car, damages] of [
  ['Normal', 'Feuerwehr', 4],
  ['Schwierig', 'Traktor', 5],
  ['Normal', 'Bagger', 4],
  ['Schwierig', 'Eiswagen', 5],
  ['Normal', 'Rennauto', 4],
  ['Schwierig', 'Rakete', 5],
] as const) {
  test(`${mode}, ${car}: reparieren, lackieren und Probe fahren`, async ({ page }) => {
    await start(page, mode, car)
    // Vor dem Probelauf ist noch nichts bekannt
    await expect(spots(page)).toHaveCount(0)
    await expect(page.locator('.garage-card .known')).toHaveCount(0)
    await checkSizes(page, 'Ankunft')
    await page.getByRole('button', { name: 'Motor starten' }).tap()
    await page.clock.runFor(NEXT)
    await expect(spots(page)).toHaveCount(damages)
    await expect(page.locator('.garage-card .known')).toHaveCount(damages)
    await checkSizes(page, 'Schäden')

    for (let fixed = 0; fixed < damages; fixed++) {
      const spot = spots(page).first()
      if ((await spot.getAttribute('aria-label')) === 'Klappe') {
        await spot.tap()
        await expect(page.locator('.garage.close')).toHaveCount(0)
      }
      await spot.tap()
      await page.clock.runFor(700)
      await expect(tools(page)).toHaveCount(mode === 'Schwierig' ? 4 : 3)
      await checkSizes(page, 'Nahaufnahme')
      await repair(page)
      await page.clock.runFor(NEXT)
      await expect(page.locator('.garage-card .fixed')).toHaveCount(fixed + 1)
    }

    await expect(page.getByRole('button', { name: 'Fertig lackiert' })).toBeVisible()
    await checkSizes(page, 'Lackieren')
    await page.getByRole('button', { name: 'Fertig lackiert' }).tap()
    await page.clock.runFor(500)
    await page.getByRole('button', { name: 'Fertig lackiert' }).tap()
    await page.clock.runFor(1500)
    // Tippen löst etwas am Wegrand aus, ankommen würde das Fahrzeug auch so
    await expect(page.locator('.garage-stop.on')).toHaveCount(0)
    await page.locator('.garage-go').tap()
    await expect(page.locator('.garage-stop.on')).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toHaveCount(0)
    await page.clock.runFor(18_000)
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  })
}

test('falsches Werkzeug ändert nichts, die Hand zeigt das richtige', async ({ page }) => {
  await start(page, 'Normal', 'Rakete')
  await page.getByRole('button', { name: 'Motor starten' }).tap()
  await page.clock.runFor(NEXT)
  await spots(page).first().tap()
  await page.clock.runFor(700)
  // Motor und Licht beginnen mit einem Tipp auf die Stelle, sonst bewirkt er nichts
  await near(page).tap()
  await page.clock.runFor(4000)
  const right = page.locator('.garage-tool.hint')
  await expect(right).toHaveCount(1)
  const before = await near(page).innerHTML()
  const wrong = page.locator('.garage-tool:not(.hint)').first()
  const name = await right.getAttribute('aria-label')
  await wrong.tap()
  await page.clock.runFor(700)
  expect(await near(page).innerHTML()).toBe(before)
  await page.getByRole('button', { name: name!, exact: true }).tap()
  await page.clock.runFor(700)
  expect(await near(page).innerHTML()).not.toBe(before)
})

test('lackieren: umfärben, Striche und Aufkleber lassen sich zurücknehmen', async ({ page }) => {
  test.setTimeout(90_000)
  await start(page, 'Normal', 'Rennauto')
  await page.getByRole('button', { name: 'Motor starten' }).tap()
  await page.clock.runFor(NEXT)
  while (await spots(page).count()) {
    await spots(page).first().tap()
    await page.clock.runFor(700)
    await repair(page)
    await page.clock.runFor(NEXT)
  }
  const coat = page.locator('.garage-lot .coat')
  const body = () => page.locator('.garage-lot').innerHTML()
  const clean = await body()
  const lot = (await page.locator('.garage-lot').boundingBox())!
  const at = (x: number, y: number) => ({ x: lot.x + lot.width * x, y: lot.y + lot.height * y })
  const tap = (x: number, y: number) => page.touchscreen.tap(at(x, y).x, at(x, y).y)

  await page.getByRole('button', { name: 'Lila' }).tap()
  await tap(0.45, 0.62)
  expect(await body()).not.toBe(clean)
  await page.getByRole('button', { name: 'Stern' }).tap()
  // Weit neben dem Auto: Der Aufkleber rutscht aufs Blech
  await tap(0.95, 0.05)
  const stuck = page.locator('.garage-lot .stuck > g')
  await expect(stuck).toHaveCount(1)
  await page.getByRole('button', { name: 'Gelb' }).tap()
  const touch = await page.context().newCDPSession(page)
  for (const [i, x] of [0.2, 0.3, 0.4, 0.5].entries()) await touch.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [at(x, 0.65)] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(coat.locator('> path')).toHaveCount(1)
  const back = page.getByRole('button', { name: 'Rückgängig' })
  for (let i = 0; i < 3; i++) await back.tap()
  await expect(back).toBeHidden()
  await expect(coat.locator('> *')).toHaveCount(0)
  await expect(stuck).toHaveCount(0)
})
