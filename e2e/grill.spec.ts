import { expect, test, type Locator, type Page } from '@playwright/test'

const COOKING = 2600
/** Bis die Kamera nach dem letzten Schritt beim Gast ist, und bis er gegessen hat */
const TO_GUEST = 1500
const EATEN = 6800
/** Bis er gekaut hat und man die Reaktion sieht */
const REACTED = 1600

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

const guest = (page: Page) => page.locator('.guest').first()
const dish = (page: Page) => page.locator('.dish')
const table = (page: Page, name: string) => page.locator('.tray.shown').getByRole('button', { name, exact: true })

/** Rezept des ersten Gastes in der richtigen Reihenfolge */
const recipe = async (page: Page) => (await guest(page).locator('.bubble').getAttribute('aria-label'))!.split(', ')
/** Was der erste Gast vom Grill braucht */
const wants = (page: Page) => guest(page).locator('.want').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.want!))

/** Grillt alles für den ersten Gast, danach steht der Teller bereit. */
async function grillAll(page: Page) {
  const ids = await wants(page)
  for (const id of ids) await page.locator(`.raw[data-id=${id}]`).tap()
  await expect(page.locator('.piece')).toHaveCount(ids.length)
  await page.clock.runFor(COOKING)
  for (const piece of await page.locator('.piece').all()) await piece.tap()
  await page.clock.runFor(COOKING)
  for (const _ of ids) await page.locator('.piece').first().tap()
  await page.clock.runFor(700)
  await expect(dish(page)).toBeVisible()
}

async function drag(page: Page, from: Locator, to: Locator) {
  const middle = async (l: Locator) => {
    const b = (await l.boundingBox())!
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  }
  const a = await middle(from)
  const b = await middle(to)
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
  ['4 Jahre', 2, 3],
  ['5 Jahre', 3, 3],
  ['6 Jahre', 3, 3],
] as const) {
  test(`${age}, Stufe ${level}: alle Rezepte nachkochen, alle Gäste werden satt`, async ({ page }) => {
    await start(page, age, `Stufe ${level}`)
    for (let i = 0; i < guests; i++) {
      const steps = await recipe(page)
      await grillAll(page)
      for (const [n, name] of steps.entries()) {
        await table(page, name).tap()
        await expect(page.locator('.step.got')).toHaveCount(n + 1)
      }
      await page.clock.runFor(TO_GUEST)
      await dish(page).tap()
      await page.clock.runFor(EATEN)
    }
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  })
}

test('auf den Grill kommt nur, was ein Gast braucht', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 3')
  const ids = await wants(page)
  for (const raw of await page.locator('.raw').all()) await raw.tap()
  await expect(page.locator('.piece')).toHaveCount(ids.length)
})

test('falsche Reihenfolge und zu frühes Servieren: Das Rezept bleibt stehen', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  const steps = await recipe(page)
  await grillAll(page)
  // Beim zweiten Schritt liegen alle Zutaten noch auf dem Tisch
  await table(page, steps[1]!).tap()
  await expect(page.locator('.step.got')).toHaveCount(0)
  await dish(page).tap()
  await expect(dish(page)).toBeVisible()
  await table(page, steps[0]!).tap()
  await expect(page.locator('.step.got')).toHaveCount(1)
})

test('andere Soße: lustige Reaktion, danach ist nur die Soße noch einmal dran', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 2')
  const steps = await recipe(page)
  await grillAll(page)
  const sauce = steps.find((s) => ['Ketchup', 'Senf', 'Joghurtsoße'].includes(s))!
  for (const name of steps) {
    if (name !== sauce) await table(page, name).tap()
    else await page.locator(`.tray.shown .sauce:not([aria-label="${sauce}"])`).tap()
  }
  await page.clock.runFor(TO_GUEST)
  await dish(page).tap()
  await page.clock.runFor(REACTED)
  await expect(guest(page)).toHaveClass(/yucky/)
  await page.clock.runFor(EATEN - REACTED)
  await expect(page.locator('.step:not(.got)')).toHaveCount(1)
  await table(page, sauce).tap()
  await page.clock.runFor(TO_GUEST)
  await dish(page).tap()
  await page.clock.runFor(REACTED)
  await expect(guest(page)).toHaveClass(/happy/)
})

test('alles geht auch mit Ziehen, daneben Losgelassenes gleitet zurück', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  const steps = await recipe(page)
  const raw = page.locator(`.raw[data-id=${(await wants(page))[0]}]`)
  await drag(page, raw, page.locator('.guest .head'))
  await expect(page.locator('.piece')).toHaveCount(0)
  await drag(page, raw, page.locator('.grill-fire'))
  await expect(page.locator('.piece')).toHaveCount(1)
  await page.clock.runFor(COOKING)
  await page.locator('.piece').tap()
  await page.clock.runFor(COOKING)
  await drag(page, page.locator('.piece'), page.locator('.grill-foods'))
  await page.clock.runFor(700)
  await drag(page, table(page, steps[0]!), page.locator('.grill-card'))
  await expect(page.locator('.step.got')).toHaveCount(0)
  await drag(page, table(page, steps[0]!), page.locator('.grill-plate'))
  await expect(page.locator('.step.got')).toHaveCount(1)
  for (const name of steps.slice(1)) await table(page, name).tap()
  await page.clock.runFor(TO_GUEST)
  await drag(page, dish(page), page.locator('.grill-chef'))
  await expect(dish(page)).toBeVisible()
  await drag(page, dish(page), page.locator('.guest .head'))
  await expect(dish(page)).toHaveCount(0)
})

test('zu lange auf dem Grill: Es qualmt kurz, das Essen bleibt gut', async ({ page }) => {
  await start(page, '3 Jahre', 'Freies Spiel')
  await page.locator('.raw').first().tap()
  await page.clock.runFor(COOKING + 7100)
  await expect(page.locator('.piece')).toHaveClass(/smoky/)
  await expect(page.locator('.grill-chef')).toHaveClass(/fanning/)
  await page.clock.runFor(3000)
  await expect(page.locator('.piece')).not.toHaveClass(/smoky/)
  await expect(page.locator('.grill-chef')).not.toHaveClass(/fanning/)
  await expect(page.getByRole('button', { name: /wenden/ })).toBeVisible()
})

test('wer nichts tut, dem zeigt die Hand jeden Schritt', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  const steps = await recipe(page)
  // Auflegen, wenden, herunternehmen, dann das ganze Rezept und servieren
  for (let i = 0; i < 3 + steps.length + 1; i++) {
    await page.clock.runFor(COOKING + 3500)
    await expect(page.locator('.hint .hand')).toBeVisible()
    await page.locator('.hint').tap()
    await expect(page.locator('.hand')).toHaveCount(0)
  }
  await expect(dish(page)).toHaveCount(0)
})

test('die Kamera fährt vom Grill zum Teller, zum Gast und zurück', async ({ page }) => {
  await start(page, '3 Jahre', 'Stufe 1')
  const steps = await recipe(page)
  const { width, height } = page.viewportSize()!
  // Was gebraucht wird, ist im Bild und groß genug, alles andere ist nicht bedienbar
  const check = async (visible: string, hidden: string[]) => {
    for (const el of await page.locator(visible).all()) {
      const b = (await el.boundingBox())!
      const tappable = await el.evaluate((e) => e.tagName === 'BUTTON')
      if (tappable) expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(Math.min(width, height) < 500 ? 44 : 104)
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height).toBe(true)
    }
    for (const h of hidden) await expect(page.locator(h).first()).toBeHidden()
  }
  await check('.raw, .guest .head, .bubble', ['.grill-plate', '.spice', '.grill-card'])
  await grillAll(page)
  await check('.dish, .grill-card, .step', ['.raw', '.grill-fire', '.spice', '.guest .head'])
  for (const name of steps) {
    await check('.tray.shown button', ['.raw'])
    await table(page, name).tap()
  }
  await page.clock.runFor(TO_GUEST)
  await check('.dish, .guest .head, .bubble', ['.spice', '.raw', '.grill-card'])
  await dish(page).tap()
  await page.clock.runFor(EATEN)
  await check('.raw, .guest .head', ['.grill-plate', '.spice'])
})

test('freie Grillwiese: ohne Rezepte, Soße nur wer mag, Gäste wechseln', async ({ page }) => {
  await start(page, '3 Jahre', 'Freies Spiel')
  await expect(page.locator('.raw')).toHaveCount(8)
  await expect(page.locator('.bubble')).toHaveCount(0)
  for (let i = 0; i < 4; i++) {
    await page.locator('.raw[data-id=corn]').tap()
    await page.clock.runFor(COOKING)
    await page.getByRole('button', { name: 'Mais wenden' }).tap()
    await page.clock.runFor(COOKING)
    await page.getByRole('button', { name: 'Mais fertig' }).tap()
    if (i % 2) await table(page, 'Senf').tap()
    await dish(page).tap()
    await page.clock.runFor(EATEN)
  }
  await expect(page.locator('.guest')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toHaveCount(0)
})

test('für zwei Gäste zugleich grillen: Das zweite Gericht ist gleich danach dran', async ({ page }) => {
  // Fester Zufall: Der erste Gast möchte einen Hotdog, der zweite einen Taco
  await page.addInitScript(() => (Math.random = () => 0.51))
  await start(page, '6 Jahre', 'Stufe 1')
  const orders = (await page.locator('.guest .bubble').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!))).map((o) => o.split(', '))
  await page.locator('.raw[data-id=sausage]').tap()
  await page.locator('.raw[data-id=tortilla]').tap()
  await page.clock.runFor(COOKING)
  for (const piece of await page.locator('.piece').all()) await piece.tap()
  await page.clock.runFor(COOKING)
  // Beide herunter, bevor die Kamera losfährt
  await page.locator('.piece').first().tap()
  await page.locator('.piece').first().tap()
  await page.clock.runFor(700)
  for (const steps of orders) {
    for (const name of steps) await table(page, name).tap()
    await page.clock.runFor(TO_GUEST)
    await dish(page).tap()
    await page.clock.runFor(EATEN)
  }
  await expect(page.locator('.grill-fire')).toBeVisible()
  await expect(page.locator('.guest')).toHaveCount(1)
})
