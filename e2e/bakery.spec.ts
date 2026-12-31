import { expect, test, type Locator, type Page } from '@playwright/test'

type Bake = 'Plätzchen' | 'Geburtstagstorte' | 'Muffins' | 'Brot und Brezeln'
/** Länger als jede Pause zwischen zwei Schritten */
const NEXT = 2000

async function start(page: Page, age: string, bake: Bake) {
  await page.clock.install()
  await page.route('/api/stars', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: {} }) : route.fulfill({ status: 204 }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Tapsis Backstube' }).tap()
  await page.getByRole('button', { name: age }).tap()
  await page.getByRole('button', { name: bake }).tap()
}

const phase = (page: Page) => page.locator('.bakery').getAttribute('data-phase')
const tray = (page: Page) => page.locator('.bakery-tray .baking')
const places = (page: Page) => page.locator('.place')
const pastry = (page: Page) => page.locator('.board .pastry')

/** Tippt alles auf dem Tablett reihum an, bis die Karte voll ist. */
async function fill(page: Page) {
  const count = await places(page).count()
  for (let round = 0; round < 10 && (await page.locator('.place.got').count()) < count; round++)
    for (const item of await tray(page).all()) await item.tap()
  await expect(page.locator('.place.got')).toHaveCount(count)
  await page.clock.runFor(NEXT)
}
async function work(page: Page) {
  while ((await phase(page)) === 'work') {
    const move = await page.locator('.work').getAttribute('data-move')
    for (let i = 0; i < 6; i++) await page.locator('.work').tap()
    await page.clock.runFor(NEXT)
    if ((await page.locator('.work').count()) && (await phase(page)) === 'work') expect(await page.locator('.work').getAttribute('data-move')).not.toBe(move)
  }
}
async function heat(page: Page) {
  for (let i = 0; i < 4; i++) await tray(page).tap()
  await page.clock.runFor(NEXT * 2)
}
async function decorate(page: Page) {
  while ((await phase(page)) === 'decorate') {
    await pastry(page).tap()
    await page.getByRole('button', { name: 'Fertig verziert' }).tap()
    await page.clock.runFor(NEXT)
  }
}
/** Backt bis zu einem bestimmten Schritt. */
async function bakeUntil(page: Page, goal: string) {
  for (let i = 0; i < 12; i++) {
    const now = await phase(page)
    if (now === goal) return
    if (now === 'mix') await fill(page)
    else if (now === 'work') await work(page)
    else if (now === 'oven') await heat(page)
    else if (now === 'decorate') await decorate(page)
    else if (now === 'candles') {
      for (let n = await page.locator('.candle').count(); n > 0; n--) await page.locator('.blow').tap()
      await page.clock.runFor(NEXT)
    } else if (await places(page).count()) await fill(page)
    else {
      await tray(page).first().tap()
      await page.clock.runFor(NEXT)
    }
  }
  expect(await phase(page)).toBe(goal)
}
/** Farbe des Gebäcks an einer Stelle, in Prozent */
const color = (page: Page, x: number, y: number) =>
  pastry(page).locator('canvas').evaluate((c: HTMLCanvasElement, [x, y]) => [...c.getContext('2d')!.getImageData(x! * 6, y! * 6, 1, 1).data].join(), [x, y])
const point = async (l: Locator, x: number, y: number) => {
  const b = (await l.boundingBox())!
  return { x: b.x + (b.width * x) / 100, y: b.y + (b.height * y) / 100 }
}
async function swipe(page: Page, points: { x: number; y: number }[]) {
  const touch = await page.context().newCDPSession(page)
  for (const [i, p] of points.entries()) await touch.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [p] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

for (const [age, bake, guests] of [
  ['3 Jahre', 'Plätzchen', 2],
  ['4 Jahre', 'Brot und Brezeln', 3],
  ['5 Jahre', 'Muffins', 3],
  ['6 Jahre', 'Geburtstagstorte', 4],
  ['6 Jahre', 'Plätzchen', 4],
] as const) {
  test(`${age}, ${bake}: backen, verzieren und an alle Gäste verteilen`, async ({ page }) => {
    await start(page, age, bake)
    await bakeUntil(page, 'serve')
    await expect(page.locator('[data-spot=guests] .guest')).toHaveCount(guests)
    for (let i = 0; i < guests; i++) await page.locator('.piece:not(.given)').first().tap()
    await page.clock.runFor(4000)
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  })
}

test('mehr als bestellt geht nicht, Eier brauchen ab 4 Jahren zwei Tipps', async ({ page }) => {
  await start(page, '4 Jahre', 'Geburtstagstorte')
  const egg = page.getByRole('button', { name: 'Ei', exact: true })
  await egg.tap()
  await expect(page.locator('.place.got')).toHaveCount(0)
  await egg.tap()
  await expect(page.locator('.place.got')).toHaveCount(1)
  for (let i = 0; i < 8; i++) await egg.tap()
  const eggs = page.locator('.group').first()
  await expect(eggs.locator('.place:not(.got)')).toHaveCount(0)
  await expect(page.locator('.place.got')).toHaveCount(await eggs.locator('.place').count())
})

test('Rühren geht auch mit Kreisen', async ({ page }) => {
  await start(page, '3 Jahre', 'Muffins')
  await fill(page)
  const bowl = page.locator('.work')
  const circle = await Promise.all(Array.from({ length: 40 }, (_, i) => point(bowl, 50 + 25 * Math.cos(i / 2), 50 + 25 * Math.sin(i / 2))))
  await swipe(page, circle)
  await page.clock.runFor(NEXT)
  expect(await phase(page)).toBe('cut')
})

test('Verzieren: Tipp überzieht, Wischen malt, daneben bleibt frei, Deko lässt sich verschieben', async ({ page }) => {
  await start(page, '3 Jahre', 'Geburtstagstorte')
  await bakeUntil(page, 'decorate')
  const cake = pastry(page)
  const plain = await color(page, 50, 50)
  await cake.tap()
  const pink = await color(page, 50, 50)
  expect(pink).not.toBe(plain)
  expect(await color(page, 3, 3)).toBe('0,0,0,0')

  await page.getByRole('button', { name: 'Blauer Zuckerguss' }).tap()
  await swipe(page, await Promise.all([20, 35, 50, 65, 80].map((x) => point(cake, x, 50))))
  expect(await color(page, 50, 50)).not.toBe(pink)
  expect(await color(page, 50, 75)).toBe(pink)

  await page.getByRole('button', { name: 'Kirsche' }).tap()
  await cake.tap()
  const cherry = cake.locator('.topping')
  await expect(cherry).toHaveCount(1)
  const before = (await cherry.boundingBox())!
  await swipe(page, await Promise.all([50, 60, 75].map((x) => point(cake, x, 50))))
  await expect(cherry).toHaveCount(1)
  expect((await cherry.boundingBox())!.x).toBeGreaterThan(before.x + 20)
})

test('Torte: so viele Kerzen wie das Alter, jeder Tipp pustet eine aus', async ({ page }) => {
  await start(page, '5 Jahre', 'Geburtstagstorte')
  await bakeUntil(page, 'candles')
  await expect(page.locator('.candle')).toHaveCount(5)
  await page.locator('.blow').tap()
  await expect(page.locator('.candle.out')).toHaveCount(1)
})

test('das Kind bestimmt beim Verteilen durch Ziehen, wer das Stück bekommt', async ({ page }) => {
  await start(page, '3 Jahre', 'Plätzchen')
  await bakeUntil(page, 'serve')
  const last = page.locator('[data-spot=guests] .guest').last()
  const from = await point(page.locator('.piece').first(), 50, 50)
  const to = await point(last, 50, 50)
  await swipe(page, [from, { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }, to])
  await page.clock.runFor(700)
  await expect(last).toHaveClass(/happy/)
})

test('die Hand zeigt den nächsten Schritt und verschwindet beim Tippen', async ({ page }) => {
  await start(page, '3 Jahre', 'Brot und Brezeln')
  await page.clock.runFor(3000)
  await expect(page.locator('.hint .hand')).toBeVisible()
  await page.locator('.hint').tap()
  await expect(page.locator('.hand')).toHaveCount(0)
  await bakeUntil(page, 'decorate')
  await page.clock.runFor(7000)
  await expect(page.locator('.board .hint .hand')).toBeVisible()
})

test('alles Antippbare ist in jedem Schritt groß genug, sichtbar und nicht am Rand', async ({ page }) => {
  const { width, height } = page.viewportSize()!
  const phone = Math.min(width, height) < 500
  const check = async (where: string) => {
    for (const el of await page.locator('button:visible').all()) {
      const b = (await el.boundingBox())!
      expect(Math.min(b.width, b.height), where).toBeGreaterThanOrEqual(phone ? 44 : 104)
      expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height), where).toBeGreaterThanOrEqual(phone ? 8 : 20)
    }
    const card = page.locator('.bakery-card')
    if (!(await card.locator('*').count())) return
    const b = (await card.boundingBox())!
    const t = (await page.locator('.bakery-tray').boundingBox())!
    expect(b.y + b.height, `${where}: Karte über dem Tablett`).toBeLessThanOrEqual(t.y)
    expect(Math.min(b.x, width - b.x - b.width), `${where}: Karte im Bild`).toBeGreaterThanOrEqual(0)
  }
  for (const [age, bake] of [['6 Jahre', 'Plätzchen'], ['6 Jahre', 'Geburtstagstorte']] as const) {
    if (bake === 'Plätzchen') await start(page, age, bake)
    else {
      await page.getByRole('button', { name: 'Zur Startseite' }).tap()
      await page.getByRole('button', { name: 'Tapsis Backstube' }).tap()
      await page.getByRole('button', { name: bake }).tap()
    }
    for (const step of ['mix', 'work', 'cut', 'oven', 'decorate', 'candles', 'serve']) {
      if (step === (bake === 'Plätzchen' ? 'candles' : 'cut')) continue
      await bakeUntil(page, step)
      await check(`${bake}, ${step}`)
    }
  }
})

test('mit allen Effekten: ein ganzes Blech Plätzchen ohne Fehler', async ({ browser }) => {
  const page = await (await browser.newContext({ hasTouch: true, reducedMotion: 'no-preference', viewport: { width: 900, height: 700 } })).newPage()
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await start(page, '3 Jahre', 'Plätzchen')
  const tap = async (l: Locator) => {
    const b = await point(l, 50, 50)
    await page.touchscreen.tap(b.x, b.y)
    await page.clock.runFor(300)
  }
  for (let i = 0; i < 3; i++) for (const el of await tray(page).all()) await tap(el)
  await page.clock.runFor(NEXT)
  await expect(page.locator('.work')).toBeVisible()
  for (let i = 0; i < 3; i++) await tap(page.locator('.work'))
  await page.clock.runFor(NEXT)
  expect(await phase(page)).toBe('cut')
  expect(errors).toEqual([])
})
