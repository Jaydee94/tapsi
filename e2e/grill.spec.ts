import { expect, test, type Locator, type Page } from '@playwright/test'

const COOKING = 2600

async function start(page: Page, age: string, level: string) {
  await page.clock.install()
  await page.route('/api/stars', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: {} }) : route.fulfill({ status: 204 }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Tapsis Grillfest' }).tap()
  await page.getByRole('button', { name: age }).tap()
  await page.getByRole('button', { name: level }).tap()
}

const food = (page: Page, name: string) => page.locator('.raw').and(page.getByRole('button', { name, exact: true }))
const item = (page: Page, name: string) => page.locator('.grill-shakers').getByRole('button', { name, exact: true })

async function toPlate(page: Page, name: string) {
  await food(page, name).tap()
  await page.clock.runFor(COOKING)
  await page.getByRole('button', { name: `${name} wenden` }).tap()
  await page.clock.runFor(COOKING)
  await page.getByRole('button', { name: `${name} auf den Teller` }).tap()
}

/** Wunsch des Gastes: Speisen, Gewürz, Soße */
async function wish(guest: Locator) {
  const all = (await guest.locator('.bubble').getAttribute('aria-label'))!.split(', ')
  return { foods: all.slice(0, -2), spice: all.at(-2)!, sauce: all.at(-1)! }
}

async function drag(page: Page, from: Locator, to: Locator | { x: number; y: number }) {
  const middle = async (l: Locator) => {
    const b = (await l.boundingBox())!
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  }
  const a = await middle(from)
  const b = 'x' in to ? to : await middle(to)
  const touch = await page.context().newCDPSession(page)
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) =>
    touch.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  await send('touchStart', [a])
  await send('touchMove', [{ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }])
  await send('touchMove', [b])
  await send('touchEnd', [])
}

for (const [age, level, guests] of [
  ['3 Jahre', 1, 3],
  ['4 Jahre', 2, 4],
  ['5 Jahre', 3, 5],
  ['6 Jahre', 3, 5],
] as const) {
  test(`${age}, Stufe ${level}: alle Gäste werden satt`, async ({ page }) => {
    await start(page, age, `Stufe ${level}`)
    for (let i = 0; i < guests; i++) {
      const guest = page.locator('.guest').first()
      const { foods, spice, sauce } = await wish(guest)
      const waiting = await page.locator('.guest').count()
      // Ab 6 kann ein anderer Gast dasselbe wollen, daher gezielt auf den ersten ziehen
      for (const [n, name] of foods.entries()) {
        await toPlate(page, name)
        await item(page, spice).tap()
        await item(page, sauce).tap()
        await drag(page, page.locator('.dish'), guest.locator('.head'))
        await page.clock.runFor(500)
        await expect(guest.locator('.want.got')).toHaveCount(n + 1)
        await page.clock.runFor(1200)
      }
      await page.clock.runFor(1000)
      expect(await page.locator('.guest').count()).toBeLessThanOrEqual(waiting)
    }
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  })
}

test('nur mit Antippen, Gewürz und Soße gehören dazu', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  const guest = page.locator('.guest').first()
  const { foods, spice, sauce } = await wish(guest)
  await toPlate(page, foods[0]!)
  await page.locator('.dish').tap()
  await expect(page.locator('.dish')).toBeVisible()
  await item(page, spice).tap()
  await page.locator('.dish').tap()
  await expect(page.locator('.dish')).toBeVisible()
  await item(page, sauce).tap()
  await page.locator('.dish').tap()
  await expect(page.locator('.dish')).toHaveCount(0)
  await page.clock.runFor(500)
  await expect(guest.locator('.want.got')).toHaveCount(1)
})

test('andere Soße: lustige Reaktion, der Wunsch bleibt', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 2')
  const guest = page.locator('.guest').first()
  const { foods, spice, sauce } = await wish(guest)
  await toPlate(page, foods[0]!)
  await item(page, spice).tap()
  const other = await page.locator('.sauce').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!))
  await item(page, other.find((s) => s !== sauce)!).tap()
  await page.locator('.dish').tap()
  await page.clock.runFor(500)
  await expect(guest).toHaveClass(/silly/)
  await page.clock.runFor(2000)
  await expect(guest.locator('.want:not(.got)')).toHaveCount(1)
})

test('Ziehen: auf den Grill legen, daneben gleitet zurück', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  const raw = page.locator('.raw').first()
  await drag(page, raw, page.locator('.guest .head').first())
  await expect(page.locator('.piece')).toHaveCount(0)
  await drag(page, raw, page.locator('.grill-fire'))
  await expect(page.locator('.piece')).toHaveCount(1)
  await page.clock.runFor(COOKING)
  await page.locator('.piece').tap()
  await page.clock.runFor(COOKING)
  await drag(page, page.locator('.piece'), page.locator('.grill-foods'))
  await expect(page.locator('.dish')).toBeVisible()
})

test('zu lange auf dem Grill: Es qualmt kurz, das Essen bleibt gut', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  await page.locator('.raw').first().tap()
  await page.clock.runFor(COOKING + 7100)
  await expect(page.locator('.piece')).toHaveClass(/smoky/)
  await expect(page.locator('.grill-chef')).toHaveClass(/fanning/)
  await page.clock.runFor(3000)
  await expect(page.locator('.piece')).not.toHaveClass(/smoky/)
  await expect(page.locator('.grill-chef')).not.toHaveClass(/fanning/)
  await expect(page.getByRole('button', { name: /wenden/ })).toBeVisible()
})

test('wer nichts tut, sieht den nächsten Schritt', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  const { foods } = await wish(page.locator('.guest').first())
  await page.clock.runFor(3000)
  await expect(food(page, foods[0]!).locator('.hand')).toBeVisible()
  await food(page, foods[0]!).tap()
  await expect(page.locator('.hand')).toHaveCount(0)
  await page.clock.runFor(COOKING + 3000)
  await expect(page.locator('.piece .hand')).toBeVisible()
})

test('die Kamera fährt vom Grill zum Teller, zum Gast und zurück', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  const { foods, spice, sauce } = await wish(page.locator('.guest').first())
  const { width, height } = page.viewportSize()!
  // Was gebraucht wird, ist im Bild und nicht zu klein, alles andere ist nicht bedienbar
  const check = async (visible: string, hidden: string[]) => {
    for (const el of await page.locator(visible).all()) {
      const b = (await el.boundingBox())!
      const tappable = await el.evaluate((e) => e.tagName === 'BUTTON')
      if (tappable) expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(Math.min(width, height) < 500 ? 44 : 104)
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height).toBe(true)
    }
    for (const h of hidden) await expect(page.locator(h).first()).toBeHidden()
  }
  await check('.raw, .guest .head', ['.grill-plate', '.spice'])
  await toPlate(page, foods[0]!)
  await check('.dish, .spice, .sauce, .guest .head', ['.raw', '.grill-fire'])
  await item(page, spice).tap()
  await item(page, sauce).tap()
  await page.clock.runFor(1000)
  await check('.dish, .guest .head, .bubble', ['.spice', '.raw'])
  await page.locator('.dish').tap()
  await page.clock.runFor(3000)
  await check('.raw, .guest .head', ['.grill-plate', '.spice'])
})

test('freie Grillwiese: alles da, ohne Wünsche, auch ohne Soße, Gäste wechseln', async ({ page }) => {
  await start(page, '3 Jahre', 'Freies Spiel')
  await expect(page.locator('.raw')).toHaveCount(8)
  await expect(page.locator('.bubble')).toHaveCount(0)
  for (let i = 0; i < 4; i++) {
    await toPlate(page, 'Mais')
    await page.locator('.dish').tap()
    await page.clock.runFor(2500)
  }
  await expect(page.locator('.guest')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toHaveCount(0)
})
