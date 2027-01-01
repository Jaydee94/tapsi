import { expect, test, type Locator, type Page } from '@playwright/test'
import { freeze, through } from './open.ts'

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
  await page.clock.install()
  await page.goto('/')
  await freeze(page)
  await through(page, 'Stickeralbum')
}
const found = (page: Page) => page.getByRole('button', { name: 'Sticker ansehen', exact: true })
/** Die offene Seite, daneben liegen schon die Nachbarn bereit */
const openPage = (page: Page) => page.locator('.collection-pages').evaluate((el) => el.scrollLeft / el.clientWidth)
/** Kommt gerade der Stand vom Server, wird der Sticker neu gezeichnet. Dann noch einmal messen. */
async function box(page: Page, selector: string) {
  let b: Awaited<ReturnType<Locator['boundingBox']>> = null
  await expect.poll(async () => (b = await page.locator(selector).first().boundingBox())).not.toBeNull()
  return b!
}

/** Wischt waagerecht, `way` ist der Anteil der Bildschirmbreite. Über die Hälfte, damit das Tempo keine Rolle spielt. */
async function swipe(page: Page, way: number) {
  const { width, height } = page.viewportSize()!
  const touch = await page.context().newCDPSession(page)
  const at = (part: number) => [{ x: width * (0.5 + (part - 0.5) * way), y: height / 2, id: 1 }]
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) })
  for (let i = 1; i <= 8; i++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i / 8) })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

test('jede Runde gibt eine Tüte mit drei Stickern, die das Kind im Album festklebt', async ({ page }) => {
  const saved = await server(page)
  await page.clock.install()
  await page.goto('/')
  await freeze(page)
  await through(page, 'Memory', 'Stufe 1')
  await expect(page.locator('.memory-card').first()).toBeVisible()
  while (await page.locator('.memory-card.open').count()) await page.clock.runFor(500)
  const faces = await page.locator('.memory-front').evaluateAll((els) => els.map((el) => el.innerHTML))
  for (const face of new Set(faces)) for (const i of [faces.indexOf(face), faces.lastIndexOf(face)]) await page.locator('.memory-card').nth(i).tap()
  await page.clock.runFor(3000)
  await through(page, 'Stickertüte öffnen')
  // Schon gutgeschrieben, auch wenn das Kind die Tüte liegen lässt
  await expect.poll(() => saved.length).toBe(3)
  await through(page, 'Aufreißen')
  await expect(page.getByRole('button', { name: 'Sticker ansehen' })).toHaveCount(3)
  await through(page, 'Stickeralbum')
  // Aufgeschlagen ist die Seite mit dem ersten neuen Sticker, er wartet grau auf seinen Tipp
  const arts = [...new Set(saved.map((s) => s.art))]
  await expect(found(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Zur Startseite' }).tap()
  await expect(page.locator('.album-button')).toHaveClass(/waiting/)
  await through(page, 'Stickeralbum')
  for (let left = arts.length; left; left--) {
    // Ist die Seite fertig, blättert das Album selbst zum nächsten neuen
    const at = await openPage(page)
    const loose = page.locator(`.collection-leaf:nth-child(${at + 1}) .to-stick`).first()
    const art = await loose.getAttribute('data-art')
    await loose.tap()
    await expect(page.locator(`.slot[data-art="${art}"]`)).toHaveClass(/found/)
    await page.clock.runFor(1500)
  }
  await expect(page.locator('.enlarged')).toHaveCount(0)
  await page.reload()
  await through(page, 'Stickeralbum')
  await expect(page.locator('.to-stick')).toHaveCount(0)
  for (const art of arts) await expect(await findInBook(page, art)).toHaveClass(/found/)
})

test('ein Doppeltipp klebt nur fest und öffnet nichts', async ({ page }) => {
  await server(page, [sticker(1, { art: 'bee' }), sticker(2, { art: 'goat' })])
  await page.addInitScript(() => localStorage.setItem('tapsi.unstuck', '["bee","goat"]'))
  await open(page)
  const b = await box(page, '.slot[data-art="bee"]')
  for (let i = 0; i < 2; i++) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await expect(found(page)).toHaveCount(1)
  await expect(page.locator('.to-stick')).toHaveCount(1)
  await expect(page.locator('.enlarged')).toHaveCount(0)
})

test('wischen blättert weiter und zurück, ohne einen Sticker zu öffnen', async ({ page }) => {
  await server(page, [sticker(1), sticker(2, { art: 'bee' })])
  await open(page)
  await expect(page.getByRole('button', { name: 'Vorige Seite' })).toBeHidden()
  for (const to of [1, 2]) {
    await swipe(page, -0.6)
    await expect.poll(() => openPage(page)).toBe(to)
  }
  await swipe(page, 0.6)
  await expect.poll(() => openPage(page)).toBe(1)
  await expect(page.locator('.enlarged')).toHaveCount(0)
  // Gedreht bleibt dieselbe Seite offen
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: height, height: width })
  await expect.poll(() => openPage(page)).toBe(1)
  for (let i = 1; i < 9; i++) await page.getByRole('button', { name: 'Nächste Seite' }).tap()
  await expect(page.getByRole('button', { name: 'Nächste Seite' })).toBeHidden()
})

test('ohne Verbindung bleibt alles auf dem Gerät und wird nachgereicht', async ({ page }) => {
  await page.route('/api/stickers', (route) => route.abort())
  await page.addInitScript((s) => localStorage.getItem('tapsi.stickers') ?? localStorage.setItem('tapsi.stickers', s), JSON.stringify([sticker(1, { art: 'bee' })]))
  await open(page)
  await expect(found(page)).toHaveCount(1)
  const saved = await server(page)
  await page.reload()
  await expect.poll(() => saved[0]?.art).toBe('bee')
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

/** Blättert von vorn, bis die Seite mit dem Motiv offen ist */
async function findInBook(page: Page, art: string) {
  const slot = page.locator(`.slot[data-art="${art}"]`)
  const button = (name: string) => page.getByRole('button', { name })
  while (await button('Vorige Seite').isVisible()) await button('Vorige Seite').tap()
  const home = () => slot.evaluateAll((els) => els.map((el) => [...document.querySelectorAll('.collection-leaf')].indexOf(el.closest('.collection-leaf')!))[0])
  while ((await home()) !== (await openPage(page))) await button('Nächste Seite').tap()
  return slot
}

test('Album: 208 Plätze mit Bild, alles groß genug und im Bild', async ({ page }) => {
  await server(page, [sticker(1, { page: 0 }), sticker(2, { art: 'bee', dust: 8 }), sticker(3, { art: 'bee' })])
  await open(page)
  const { width, height } = page.viewportSize()!
  const phone = Math.min(width, height) < 500
  const arts: string[] = []
  for (let i = 0; i < 10; i++) {
    await expect.poll(() => openPage(page)).toBe(i)
    for (const el of await page.locator(`.collection-leaf:nth-child(${i + 1}) .slot`).all()) {
      arts.push((await el.getAttribute('data-art'))!)
      const b = (await el.boundingBox())!
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(phone ? 44 : 104)
      expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height)).toBeGreaterThanOrEqual(phone ? 7 : 19)
      const bar = (await page.locator('.collection-bar').boundingBox())!
      expect(b.x + b.width <= bar.x || b.y + b.height <= bar.y).toBe(true)
    }
    if (i < 9) await page.getByRole('button', { name: 'Nächste Seite' }).tap()
  }
  expect(new Set(arts).size).toBe(208)
})

test('Doppelte werden zu Zauberstaub, der schaltet Fehlendes frei', async ({ page }) => {
  // Drei Bienen, eine davon noch frei aufgeklebt: zwei dürfen weg, die Ziege ist die einzige und bleibt
  const saved = await server(page, [sticker(1, { art: 'bee', page: 0 }), sticker(2, { art: 'bee' }), sticker(3, { art: 'bee' }), sticker(4, { art: 'goat' })])
  await open(page)
  const jar = page.getByRole('button', { name: /Zauberstaub verwandeln/ })
  const unlock = page.getByRole('button', { name: 'Sticker mit Zauberstaub freischalten' })
  const close = async () => {
    await page.clock.runFor(500)
    await page.touchscreen.tap(page.viewportSize()!.width / 2, page.viewportSize()!.height / 2)
    await expect(page.locator('.enlarged')).toHaveCount(0)
    await page.clock.runFor(500)
  }
  const slot = (art: string) => page.locator(`.slot[data-art="${art}"]`)
  // Ohne Staub gibt es das Fehlende nur grau zu sehen
  await slot('barn').tap()
  await expect(page.locator('.enlarged .missing')).toBeVisible()
  await expect(unlock).toHaveCount(0)
  await close()
  await jar.tap()
  await expect(jar).toHaveAccessibleName(/16 gesammelt/)
  await jar.tap()
  await expect(jar).toHaveAccessibleName(/16 gesammelt/)
  await expect.poll(() => saved.filter((s) => s.dust === 8).map((s) => s.id).sort()).toEqual([ID(2), ID(3)])
  // Ansehen kostet nichts
  await slot('barn').tap()
  await expect(unlock).toBeVisible()
  const b = (await unlock.boundingBox())!
  const { width, height } = page.viewportSize()!
  const phone = Math.min(width, height) < 500
  expect(b.width).toBeGreaterThanOrEqual(phone ? 44 : 104)
  expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height)).toBeGreaterThanOrEqual(phone ? 7 : 19)
  await close()
  await expect(slot('barn')).not.toHaveClass(/found/)
  // Selten kostet 12, danach reicht es noch für etwas Häufiges, aber nicht für das nächste Seltene
  await slot('barn').tap()
  await page.clock.runFor(500)
  await unlock.tap()
  await expect(page.locator('.enlarged .rare')).toBeVisible()
  await close()
  await expect(slot('barn')).toHaveClass(/found/)
  await expect(jar).toHaveAccessibleName(/, 4 gesammelt/)
  await expect.poll(() => saved.find((s) => s.art === 'barn')?.dust).toBe(-12)
  await slot('scarecrow').tap()
  await expect(page.locator('.enlarged .missing')).toBeVisible()
  await expect(unlock).toHaveCount(0)
})
