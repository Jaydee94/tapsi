import { expect, test, type Locator, type Page } from '@playwright/test'

interface Sticker {
  id: string
  art: string
  page: number | null
  x: number
  y: number
  turn: number
  dust?: number
}
const ID = (n: number) => `sticker0000${n}`
const ARTS = ['bee', 'fox', 'rex', 'moon', 'animal-cat-a', 'grill-2', 'gem', 'drum', 'garage-6']
const sticker = (n: number, change: Partial<Sticker> = {}): Sticker => ({ id: ID(n), art: 'animal-cat-a', page: null, x: 50, y: 50, turn: 0, ...change })

/** Ersatz für den Server, der die Sticker behält. Gibt den Stand zurück. */
async function server(page: Page, stickers: Sticker[] = []) {
  await page.route('/api/stars', (route) => (route.request().method() === 'GET' ? route.fulfill({ json: {} }) : route.fulfill({ status: 204 })))
  await page.route('/api/stickers', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: stickers })
    const changed: Sticker = route.request().postDataJSON()
    const old = stickers.findIndex((s) => s.id === changed.id)
    if (old >= 0) stickers.splice(old, 1)
    stickers.push(changed)
    return route.fulfill({ status: 204 })
  })
  return stickers
}
async function open(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Stickeralbum' }).tap()
  // Kurz nach jedem Wechsel zählen Tipps noch nicht, siehe `settle()`
  await expect(page.locator('.settling')).toHaveCount(0)
}
const loose = (page: Page) => page.getByRole('button', { name: 'Sticker aufkleben' })
const stuck = (page: Page) => page.getByRole('button', { name: 'Sticker drehen' })
/** Kommt gerade der Stand vom Server, wird der Sticker neu gezeichnet. Dann noch einmal messen. */
async function box(page: Page, selector: string) {
  let b: Awaited<ReturnType<Locator['boundingBox']>> = null
  await expect.poll(async () => (b = await page.locator(selector).first().boundingBox())).not.toBeNull()
  return b!
}

/** Finger 1 zieht von `from` nach `to`, danach drehen auf Wunsch zwei Finger um einen Viertelkreis. */
async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, twist = false) {
  const touch = await page.context().newCDPSession(page)
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: { x: number; y: number; id: number }[]) => touch.send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', [{ ...from, id: 1 }])
  await send('touchMove', [{ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2, id: 1 }])
  await send('touchMove', [{ ...to, id: 1 }])
  if (twist) {
    await send('touchStart', [{ ...to, id: 1 }, { x: to.x + 60, y: to.y, id: 2 }])
    await send('touchMove', [{ ...to, id: 1 }, { x: to.x + 42, y: to.y + 42, id: 2 }])
    await send('touchMove', [{ ...to, id: 1 }, { x: to.x, y: to.y + 60, id: 2 }])
  }
  await send('touchEnd', [])
}

test('jede Runde gibt eine Tüte mit drei Stickern, die nach dem Neuladen noch kleben', async ({ page }) => {
  const saved = await server(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Memory' }).tap()
  await page.getByRole('button', { name: 'Stufe 1' }).tap()
  await expect(page.locator('.memory-card').first()).toBeVisible()
  await expect(page.locator('.memory-card.open')).toHaveCount(0, { timeout: 8000 })
  const faces = await page.locator('.memory-front').evaluateAll((els) => els.map((el) => el.innerHTML))
  for (const face of new Set(faces)) for (const i of [faces.indexOf(face), faces.lastIndexOf(face)]) await page.locator('.memory-card').nth(i).tap()
  await page.getByRole('button', { name: 'Stickertüte öffnen' }).tap()
  // Schon gutgeschrieben, auch wenn das Kind die Tüte liegen lässt
  await expect.poll(() => saved.length).toBe(3)
  await page.getByRole('button', { name: 'Aufreißen' }).tap()
  await expect(page.getByRole('button', { name: 'Sticker ansehen' })).toHaveCount(3)
  await page.getByRole('button', { name: 'Sticker einkleben' }).tap()
  await expect(page.locator('.settling')).toHaveCount(0)
  const piles = new Set(saved.map((s) => s.art)).size
  await expect(loose(page)).toHaveCount(piles)
  const before = saved.map((s) => s.id)
  await loose(page).first().tap()
  await expect(stuck(page)).toHaveCount(1)
  await expect.poll(() => saved.filter((s) => s.page === 0).length).toBe(1)
  expect(saved.map((s) => s.id).sort()).toEqual(before.sort())
  await open(page)
  await expect(stuck(page)).toHaveCount(1)
})

test('ziehen, antippen und zwei Finger: verschieben und drehen', async ({ page }) => {
  const saved = await server(page, [sticker(1)])
  await open(page)
  const tray = await box(page, '.album-loose .sticker')
  const sheet = await box(page, '.album-page')
  const spot = { x: sheet.x + sheet.width * 0.3, y: sheet.y + sheet.height * 0.4 }
  await drag(page, { x: tray.x + tray.width / 2, y: tray.y + tray.height / 2 }, spot)
  await expect.poll(() => saved[0]?.page).toBe(0)
  expect(saved[0]!.x).toBeCloseTo(30, 0)
  expect(saved[0]!.y).toBeCloseTo(40, 0)
  await stuck(page).tap()
  await expect.poll(() => saved[0]?.turn).toBe(30)
  await drag(page, spot, { x: spot.x + 80, y: spot.y + 20 }, true)
  await expect.poll(() => Math.round(saved[0]!.turn)).toBe(120)
  expect(saved[0]!.x).toBeGreaterThan(35)
  // Zurück auf den Tisch
  await drag(page, { x: spot.x + 80, y: spot.y + 20 }, { x: tray.x + tray.width / 2, y: tray.y + tray.height / 2 })
  await expect.poll(() => saved[0]?.page).toBe(null)
  await expect(loose(page)).toHaveCount(1)
})

test('jede Seite hat ihre eigenen Sticker', async ({ page }) => {
  await server(page, [sticker(1, { page: 0 }), sticker(2, { page: 1, art: 'grill-2' }), sticker(3, { page: 1, art: 'gibt-es-nicht' })])
  await open(page)
  await expect(page.locator(`[data-id="${ID(1)}"]`)).toBeVisible()
  await page.getByRole('button', { name: 'Nächste Seite' }).tap()
  await expect(page.locator(`[data-id="${ID(2)}"]`)).toBeVisible()
  await expect(stuck(page)).toHaveCount(1)
})

test('ohne Verbindung bleibt alles auf dem Gerät und wird nachgereicht', async ({ page }) => {
  await page.route('/api/stickers', (route) => route.abort())
  await page.addInitScript((s) => localStorage.getItem('tapsi.stickers') ?? localStorage.setItem('tapsi.stickers', s), JSON.stringify([sticker(1)]))
  await open(page)
  await loose(page).tap()
  await expect(stuck(page)).toHaveCount(1)
  await open(page)
  await expect(stuck(page)).toHaveCount(1)
  const saved = await server(page)
  await page.reload()
  await expect.poll(() => saved[0]?.page).toBe(0)
})

test('Album: alles ist groß genug, im Bild und überdeckt sich nicht', async ({ page }) => {
  await server(page, ARTS.map((art, i) => sticker(i, { art })))
  await open(page)
  const { width, height } = page.viewportSize()!
  const phone = Math.min(width, height) < 500
  await loose(page).first().tap()
  const sheet = await box(page, '.album-page')
  for (const el of await page.locator('button:visible').all()) {
    const b = (await el.boundingBox())!
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(phone ? 44 : 104)
    if (await el.evaluate((e) => !!e.closest('.album-page'))) continue
    expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height)).toBeGreaterThanOrEqual(phone ? 7 : 19)
    const apart = b.x >= sheet.x + sheet.width || b.y >= sheet.y + sheet.height || b.x + b.width <= sheet.x || b.y + b.height <= sheet.y
    expect(apart, (await el.getAttribute('aria-label'))!).toBe(true)
  }
})

test('Startseite: kein Spiel liegt unter den Knöpfen in den Ecken', async ({ page }) => {
  await server(page)
  await page.goto('/')
  for (const corner of ['.album-button', '.settings-button']) {
    const c = await box(page, corner)
    for (const game of await page.locator('.game').all()) {
      const g = (await game.boundingBox())!
      expect(g.x >= c.x + c.width || g.x + g.width <= c.x || g.y + g.height <= c.y, corner).toBe(true)
    }
  }
})

test('ein Doppeltipp klebt nur einen Sticker auf', async ({ page }) => {
  await server(page, [1, 2, 3].map((n) => sticker(n, { art: ARTS[n] })))
  await open(page)
  const b = await box(page, '.album-loose .sticker')
  for (let i = 0; i < 2; i++) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await expect(page.locator('.settling')).toHaveCount(0)
  await expect(stuck(page)).toHaveCount(1)
  await expect(loose(page)).toHaveCount(2)
})

test('gleiche Sticker liegen als Stapel, am Tisch entlang wischen zeigt die übrigen', async ({ page }) => {
  await server(page, [...ARTS.map((art, i) => sticker(i, { art })), { ...sticker(0), id: 'doppelt00000', art: 'bee' }])
  await open(page)
  const wide = await page.locator('.album.wide').count()
  const shown = await loose(page).count()
  // Das Neueste vorn, und die Biene nur einmal
  const arts = () => page.locator('.album-loose .sticker').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.id))
  expect((await arts())[0]).toBe('doppelt00000')
  await expect(page.locator('.album-loose .copy')).toHaveCount(1)
  for (let i = 0; i < 6; i++) {
    const last = await loose(page).last().boundingBox()
    const at = { x: last!.x + last!.width / 2, y: last!.y + last!.height / 2 }
    await drag(page, at, wide ? { x: at.x, y: at.y - last!.height * 2 } : { x: at.x - last!.width * 2, y: at.y })
  }
  expect((await arts()).pop()).toBe(ID(1))
  await expect(loose(page)).toHaveCount(shown)
  await expect(stuck(page)).toHaveCount(0)
})

/** Blättert weiter, bis das Motiv zu sehen ist */
async function findInBook(page: Page, art: string) {
  const slot = page.locator(`.slot[data-art="${art}"]`)
  while (!(await slot.count())) await page.getByRole('button', { name: 'Nächste Seite' }).tap()
  return slot
}

test('Sammelbuch: 200 Plätze mit Bild, alles groß genug und im Bild', async ({ page }) => {
  await server(page, [sticker(1, { page: 0 }), sticker(2, { art: 'bee', dust: 8 }), sticker(3, { art: 'bee' })])
  await open(page)
  await page.getByRole('button', { name: 'Sammelbuch' }).tap()
  await expect(page.locator('.settling')).toHaveCount(0)
  const { width, height } = page.viewportSize()!
  const phone = Math.min(width, height) < 500
  const arts: string[] = []
  for (let i = 0; i < 10; i++) {
    for (const el of await page.locator('.slot').all()) {
      arts.push((await el.getAttribute('data-art'))!)
      const b = (await el.boundingBox())!
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(phone ? 44 : 104)
      expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height)).toBeGreaterThanOrEqual(phone ? 7 : 19)
      const bar = (await page.locator('.collection-bar').boundingBox())!
      expect(b.x + b.width <= bar.x || b.y + b.height <= bar.y).toBe(true)
    }
    await page.getByRole('button', { name: 'Nächste Seite' }).tap()
  }
  expect(new Set(arts).size).toBe(200)
  await expect(page.locator('.slot.found')).toHaveCount(1)
})

test('Doppelte werden zu Zauberstaub, der schaltet Fehlendes frei', async ({ page }) => {
  // Zwei lose Bienen und eine eingeklebte: beide losen dürfen weg, die Ziege ist die einzige und bleibt
  const saved = await server(page, [sticker(1, { art: 'bee', page: 0 }), sticker(2, { art: 'bee' }), sticker(3, { art: 'bee' }), sticker(4, { art: 'goat' })])
  await open(page)
  await page.getByRole('button', { name: 'Sammelbuch' }).tap()
  await expect(page.locator('.settling')).toHaveCount(0)
  const jar = page.getByRole('button', { name: /Zauberstaub verwandeln/ })
  await expect(page.getByRole('button', { name: 'Sticker mit Zauberstaub freischalten' })).toHaveCount(0)
  await jar.tap()
  await expect(jar).toHaveAccessibleName(/16 gesammelt/)
  await jar.tap()
  await expect(jar).toHaveAccessibleName(/16 gesammelt/)
  await expect.poll(() => saved.filter((s) => s.dust === 8).map((s) => s.id).sort()).toEqual([ID(2), ID(3)])
  // Selten kostet 12, danach reicht es noch für etwas Häufiges, aber nicht für das nächste Seltene
  await (await findInBook(page, 'barn')).tap()
  await expect(page.locator('.slot[data-art="barn"]')).toHaveClass(/found/)
  await expect(jar).toHaveAccessibleName(/, 4 gesammelt/)
  await expect.poll(() => saved.find((s) => s.art === 'barn')?.dust).toBe(-12)
  await expect(page.locator('.settling')).toHaveCount(0)
  await page.locator('.slot[data-art="scarecrow"]').tap()
  await expect(jar).toHaveAccessibleName(/, 4 gesammelt/)
  // Groß ansehen und wieder schließen
  await page.locator('.slot[data-art="bee"]').tap()
  await expect(page.locator('.enlarged')).toBeVisible()
  await expect(page.locator('.settling')).toHaveCount(0)
  await page.locator('.enlarged').tap()
  await expect(page.locator('.enlarged')).toHaveCount(0)
  // Was zu Staub wurde, liegt nicht mehr auf dem Tisch
  await page.getByRole('button', { name: 'Zum Aufkleben' }).tap()
  await expect(loose(page)).toHaveCount(2)
})
