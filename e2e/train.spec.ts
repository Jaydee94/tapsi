import { expect, test, type Page } from '@playwright/test'

/** Bis der Zug steht, der Tipp auf die Lok ihn zum Ort gebracht hat, und bis der Fahrgast sich gefreut hat */
const READY = 2400
const RIDE = 2900 + 6100
const OTHER_RIDE = 2900 + 3100 + 1000
const PARTY = 3500
const HINT = 7000

async function start(page: Page, mode: string, land: string, loco = 'Dampflok') {
  await page.clock.install()
  await page.route('/api/**', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: route.request().url().endsWith('stickers') ? [] : {} }) : route.fulfill({ status: 204 }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Tapsis Bimmelbahn' }).tap()
  await page.getByRole('button', { name: mode }).tap()
  await page.getByRole('button', { name: land }).tap()
  await page.clock.runFor(500)
  await page.getByRole('button', { name: loco }).tap()
  await page.clock.runFor(READY)
}

const loco = (page: Page) => page.locator('.train-loco')
const pieces = (page: Page) => page.locator('.train-option')
const hinted = (page: Page) => page.locator('.train button:has(.hand)')

/** Tippt, worauf die Hand zeigt, bis der Zug losfährt. */
async function follow(page: Page) {
  for (let i = 0; i < 6; i++) {
    await page.clock.runFor(HINT)
    const go = await hinted(page).evaluate((el) => el.classList.contains('train-loco'))
    await hinted(page).tap()
    if (go) return
    if (await pieces(page).count()) await page.clock.runFor(4200 + READY)
  }
  throw new Error('Der Zug fährt nicht los')
}

for (const [mode, land, kind, switches] of [
  ['Normal', 'Wiese', 'Holzeisenbahn', [1, 1, 2]],
  ['Normal', 'Weltall', 'Schnellzug', [1, 1, 2]],
  ['Schwierig', 'Strand', 'Diesellok', [2, 3, 3]],
  ['Schwierig', 'Schneeberge', 'Dampflok', [2, 3, 3]],
] as const) {
  test(`${mode}, ${land}: Wer der Hand folgt, bringt drei Fahrgäste ans Ziel`, async ({ page }) => {
    await start(page, mode, land, kind)
    for (const count of switches) {
      await follow(page)
      await expect(page.locator('.train-switch')).toHaveCount(count)
      await expect(page.locator('.train-bubble')).not.toHaveClass(/shown/)
      await page.clock.runFor(RIDE)
      await page.clock.runFor(1000)
      await expect(page.locator('.train-landing .happy')).toBeVisible()
      await page.clock.runFor(PARTY - 1000 + READY)
    }
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  })
}

test('falscher Ort: Die Bewohner staunen, durch den Tunnel geht es zurück und die Weichen bleiben gestellt', async ({ page }) => {
  await start(page, 'Schwierig', 'Wiese')
  const wish = await page.locator('.train-bubble').getAttribute('aria-label')
  // Eine Fahrt ist nie von allein richtig
  await loco(page).tap()
  await page.clock.runFor(OTHER_RIDE)
  await expect(page.locator('.train-landing .hungry')).toBeVisible()
  await expect(page.locator('.train-tunnel')).toHaveCount(2)
  await loco(page).tap()
  await page.clock.runFor(1800 + READY)
  await expect(page.locator('.train-switch')).toHaveCount(2)
  await expect(page.locator('.train-bubble')).toHaveAttribute('aria-label', wish!)
  await follow(page)
  await page.clock.runFor(RIDE + 1000)
  await expect(page.locator('.train-landing .happy')).toBeVisible()
})

test('Gleislücke: Ein falsches Stück bleibt liegen, das passende lässt sich auch hineinziehen', async ({ page }) => {
  await start(page, 'Normal', 'Strand')
  await follow(page)
  await page.clock.runFor(RIDE + PARTY + READY)
  await expect(pieces(page)).toHaveCount(3)
  // Alles liegt frei auf dem Bildschirm
  const { width, height } = page.viewportSize()!
  const phone = Math.min(width, height) < 500
  for (const piece of await pieces(page).all()) {
    const b = (await piece.boundingBox())!
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(phone ? 44 : 104)
    expect(Math.min(b.x, width - b.x - b.width, height - b.y - b.height)).toBeGreaterThanOrEqual(phone ? 8 : 20)
  }
  await page.clock.runFor(HINT)
  const right = await hinted(page).getAttribute('aria-label')
  for (const piece of await pieces(page).all()) if ((await piece.getAttribute('aria-label')) !== right) await piece.tap()
  await expect(page.locator('.train-piece')).toHaveCount(0)

  const from = (await page.getByRole('button', { name: right!, exact: true }).boundingBox())!
  const front = (await loco(page).boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(front.x + front.width * 1.4, front.y + front.height * 0.9, { steps: 5 })
  await page.mouse.up()
  await expect(page.locator('.train-piece')).toHaveCount(1)
  await page.clock.runFor(4200 + READY)
  await expect(page.locator('.train-switch')).toHaveCount(1)
})

test('Drehen des Geräts unterbricht nichts', async ({ page }) => {
  await start(page, 'Normal', 'Wiese')
  const { width, height } = page.viewportSize()!
  const turn = (sideways: boolean) => page.setViewportSize(sideways ? { width: height, height: width } : { width, height })
  await turn(true)
  await loco(page).tap()
  await page.clock.runFor(OTHER_RIDE)
  await turn(false)
  await page.clock.runFor(1000)
  await expect(page.locator('.train-landing .hungry')).toBeVisible()
  await loco(page).tap()
  await page.clock.runFor(1800 + READY)
  await turn(true)
  await follow(page)
  await page.clock.runFor(RIDE + 1000)
  await expect(page.locator('.train-landing .happy')).toBeVisible()
})

test('das Haus beendet die Fahrt und bringt die Wiese der Startseite zurück', async ({ page }) => {
  await start(page, 'Normal', 'Weltall')
  await expect(page.locator('.scene')).toBeHidden()
  await loco(page).tap()
  await page.getByRole('button', { name: 'Zur Startseite' }).tap()
  await expect(page.locator('.scene')).toBeVisible()
  await expect(page.locator('.train')).toHaveCount(0)
})
