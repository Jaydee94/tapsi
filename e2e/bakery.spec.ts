import { expect, test, type Locator, type Page } from '@playwright/test'

/** Länger als jede Pause zwischen zwei Schritten */
const NEXT = 2000

async function start(page: Page, mode: string, bake: string) {
  await page.clock.install()
  await page.route('/api/stars', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: {} }) : route.fulfill({ status: 204 }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Tapsis Backstube' }).tap()
  await page.getByRole('button', { name: mode }).tap()
  await page.getByRole('button', { name: bake }).tap()
  // Kurz nach jedem Wechsel zählen Tipps noch nicht, siehe `settle()`
  await expect(page.locator('.settling')).toHaveCount(0)
}

/** Was zum Verzieren bereitliegt, wechselt. Die Reihenfolge nicht: vier Glasuren, zwei Streuer, sechs zum Aufsetzen. */
const icing = (page: Page, i: number) => page.locator('.tool').nth(i)
const topping = (page: Page) => page.locator('.tool').nth(8)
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
/** Fertig braucht zwei Tipps, dazwischen eine kurze Pause. */
async function finish(page: Page) {
  const done = page.getByRole('button', { name: 'Fertig verziert' })
  await done.tap()
  await page.clock.runFor(500)
  await done.tap()
  await page.clock.runFor(NEXT)
}
async function decorate(page: Page) {
  while ((await phase(page)) === 'decorate') {
    await pastry(page).tap()
    await finish(page)
  }
}
/** Backt bis zu einem bestimmten Schritt. */
async function bakeUntil(page: Page, goal: string) {
  for (let i = 0; i < 20; i++) {
    const now = await phase(page)
    if (now === goal) return
    if (now === 'mix') await fill(page)
    else if (now === 'work') await work(page)
    else if (now === 'oven') await heat(page)
    else if (now === 'decorate') await decorate(page)
    else if (now === 'candles') {
      for (let n = await page.locator('.candle').count(); n > 0; n--) await page.locator('.blow').tap()
      await page.clock.runFor(NEXT)
    } else if (now === 'unmold') {
      await page.locator('.unmold').tap()
      await page.clock.runFor(NEXT * 1.5)
    } else if (now === 'slice') {
      await page.locator('.blow').tap()
      await page.clock.runFor(NEXT * 3)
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

for (const [mode, bake, guests] of [
  ['Normal', 'Plätzchen', 3],
  ['Normal', 'Brot und Brezeln', 3],
  ['Normal', 'Waffeln', 3],
  ['Normal', 'Turmtorte', 3],
  ['Schwierig', 'Muffins', 4],
  ['Schwierig', 'Geburtstagstorte', 4],
  ['Schwierig', 'Plätzchen', 4],
  ['Schwierig', 'Donuts', 4],
  ['Schwierig', 'Croissants und Brötchen', 4],
  ['Normal', 'Schokoherz', 3],
  ['Schwierig', 'Windbeutel', 4],
  ['Normal', 'Zahlenkuchen', 3],
  ['Schwierig', 'Gugelhupf', 4],
  ['Normal', 'Schichttorte', 3],
  ['Schwierig', 'Biskuitrolle', 4],
] as const) {
  test(`${mode}, ${bake}: backen, verzieren und an alle Gäste verteilen`, async ({ page }) => {
    await start(page, mode, bake)
    await bakeUntil(page, 'serve')
    await expect(page.locator('[data-spot=guests] .guest')).toHaveCount(guests)
    for (let i = 0; i < guests; i++) await page.locator('.piece:not(.given)').first().tap()
    await page.clock.runFor(4000)
    // Erst wenn alle Gesichter sauber sind, wird gefeiert
    const smears = page.getByRole('button', { name: 'Gesicht abwischen' })
    await expect(smears).toHaveCount(guests)
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toHaveCount(0)
    for (let i = 0; i < guests; i++) await smears.first().tap()
    await page.clock.runFor(NEXT)
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  })
}

test('mehr als bestellt geht nicht, Eier brauchen zwei Tipps', async ({ page }) => {
  // Auf Schwierig sind es immer mindestens zwei Eier
  await start(page, 'Schwierig', 'Geburtstagstorte')
  const egg = page.getByRole('button', { name: 'Ei', exact: true })
  await egg.tap()
  await expect(page.locator('.place.got')).toHaveCount(0)
  await egg.tap()
  await expect(page.locator('.place.got')).toHaveCount(1)
  // Gezogen geht es in einem
  await swipe(page, [await point(egg, 50, 50), await point(page.locator('[data-spot=table] .bakery-object'), 40, 60), await point(page.locator('[data-spot=table] .bakery-object'), 50, 50)])
  await expect(page.locator('.place.got')).toHaveCount(2)
  for (let i = 0; i < 8; i++) await egg.tap()
  const eggs = page.locator('.group').first()
  await expect(eggs.locator('.place:not(.got)')).toHaveCount(0)
  await expect(page.locator('.place.got')).toHaveCount(await eggs.locator('.place').count())
})

test('Rühren geht auch mit Kreisen', async ({ page }) => {
  await start(page, 'Normal', 'Muffins')
  await fill(page)
  const bowl = page.locator('.work')
  const circle = await Promise.all(Array.from({ length: 40 }, (_, i) => point(bowl, 50 + 25 * Math.cos(i / 2), 50 + 25 * Math.sin(i / 2))))
  await swipe(page, circle)
  await page.clock.runFor(NEXT)
  expect(await phase(page)).toBe('cut')
})

test('Verzieren: Tipp überzieht, Wischen malt, daneben bleibt frei, Deko lässt sich verschieben', async ({ page }) => {
  await start(page, 'Normal', 'Geburtstagstorte')
  await bakeUntil(page, 'decorate')
  const cake = pastry(page)
  const plain = await color(page, 50, 50)
  await cake.tap()
  const pink = await color(page, 50, 50)
  expect(pink).not.toBe(plain)
  expect(await color(page, 3, 3)).toBe('0,0,0,0')

  await icing(page, 1).tap()
  await swipe(page, await Promise.all([20, 35, 50, 65, 80].map((x) => point(cake, x, 50))))
  expect(await color(page, 50, 50)).not.toBe(pink)
  expect(await color(page, 50, 75)).toBe(pink)

  await topping(page).tap()
  await cake.tap()
  const cherry = cake.locator('.topping')
  await expect(cherry).toHaveCount(1)
  const before = (await cherry.boundingBox())!
  await swipe(page, await Promise.all([50, 60, 75].map((x) => point(cake, x, 50))))
  await expect(cherry).toHaveCount(1)
  expect((await cherry.boundingBox())!.x).toBeGreaterThan(before.x + 20)
})

test('Rückgängig nimmt Glasur, Strich und Deko einzeln zurück', async ({ page }) => {
  await start(page, 'Normal', 'Geburtstagstorte')
  await bakeUntil(page, 'decorate')
  const cake = pastry(page)
  const undo = page.getByRole('button', { name: 'Rückgängig' })
  const plain = await color(page, 50, 50)
  await expect(undo).toBeHidden()
  await icing(page, 1).tap()
  await swipe(page, await Promise.all([20, 35, 50, 65, 80].map((x) => point(cake, x, 50))))
  const striped = await color(page, 50, 50)
  await topping(page).tap()
  await cake.tap()
  await icing(page, 0).tap()
  await cake.tap({ position: { x: 60, y: 90 } })
  expect(await color(page, 50, 50)).not.toBe(striped)
  await undo.tap()
  expect(await color(page, 50, 50)).toBe(striped)
  await expect(cake.locator('.topping')).toHaveCount(1)
  await undo.tap()
  await expect(cake.locator('.topping')).toHaveCount(0)
  await undo.tap()
  expect(await color(page, 50, 50)).toBe(plain)
  await expect(undo).toBeHidden()
})

test('Fertig: ein Doppeltipp reicht nicht, Weitermalen nimmt die Frage zurück', async ({ page }) => {
  await start(page, 'Normal', 'Geburtstagstorte')
  await bakeUntil(page, 'decorate')
  const done = page.getByRole('button', { name: 'Fertig verziert' })
  // Auch Hämmern beantwortet die Frage nicht
  for (let i = 0; i < 6; i++) {
    await done.dispatchEvent('pointerdown', { button: 0 })
    await page.clock.runFor(150)
  }
  await page.clock.runFor(NEXT)
  expect(await phase(page)).toBe('decorate')
  await expect(done).toHaveClass(/sure/)
  await pastry(page).tap()
  await expect(done).not.toHaveClass(/sure/)
  await finish(page)
  expect(await phase(page)).toBe('candles')
})

test('Torte: Auf Schwierig sechs Kerzen, jeder Tipp pustet die nächste am Finger aus', async ({ page }) => {
  await start(page, 'Schwierig', 'Geburtstagstorte')
  await bakeUntil(page, 'candles')
  await expect(page.locator('.candle')).toHaveCount(6)
  const last = await point(page.locator('.candle').last(), 50, 50)
  await page.touchscreen.tap(last.x, last.y)
  await expect(page.locator('.candle.out')).toHaveCount(1)
  await expect(page.locator('.candle').last()).toHaveClass(/out/)
  // Aus ist aus: Der zweite Tipp nimmt die nebenan
  await page.touchscreen.tap(last.x, last.y)
  await expect(page.locator('.candle.out')).toHaveCount(2)
  await expect(page.locator('.candle').nth(4)).toHaveClass(/out/)
})

test('das Kind bestimmt beim Verteilen durch Ziehen, wer das Stück bekommt', async ({ page }) => {
  await start(page, 'Normal', 'Plätzchen')
  await bakeUntil(page, 'serve')
  const last = page.locator('[data-spot=guests] .guest').last()
  const from = await point(page.locator('.piece').first(), 50, 50)
  const to = await point(last, 50, 50)
  await swipe(page, [from, { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }, to])
  await page.clock.runFor(1600)
  await expect(last).toHaveClass(/happy|yucky/)
  // Wischen über das Gesicht reicht, um es sauber zu machen
  await expect(last.locator('.smear')).toBeVisible()
  await swipe(page, await Promise.all([-40, 20, 50, 80].map((x) => point(last, x, 45))))
  await expect(last.locator('.smear')).toHaveCount(0)
})

test('Gäste schauen dem Essen nach und machen den Mund auf', async ({ page }) => {
  await start(page, 'Normal', 'Plätzchen')
  await bakeUntil(page, 'serve')
  const guest = page.locator('[data-spot=guests] .guest').first()
  const touch = await page.context().newCDPSession(page)
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  const piece = await point(page.locator('.piece').first(), 50, 50)
  const mouth = await point(guest, 50, 60)
  await send('touchStart', [piece])
  await send('touchMove', [{ x: (piece.x + mouth.x) / 2, y: (piece.y + mouth.y) / 2 }])
  await send('touchMove', [mouth])
  await expect(guest).toHaveClass(/hungry/)
  await expect(guest.locator('.maw')).toBeVisible()
  await send('touchEnd', [])
})

test('Kulisse: Ein Tipp ans Fenster holt Besuch, der Ablauf bleibt gleich', async ({ page }) => {
  await start(page, 'Normal', 'Plätzchen')
  const window = page.locator('.window')
  const before = await phase(page)
  await page.evaluate(() => {
    const { left, top, width, height } = document.querySelector('.window')!.getBoundingClientRect()
    // Eine freie Stelle im Fenster suchen, davor steht je nach Format Verschiedenes
    for (let y = 0.05; y < 1; y += 0.1)
      for (let x = 0.05; x < 1; x += 0.1) {
        const at = { clientX: left + width * x, clientY: top + height * y }
        const el = document.elementFromPoint(at.clientX, at.clientY)
        el?.dispatchEvent(new PointerEvent('pointerdown', { ...at, bubbles: true }))
        if (document.querySelector('.window.poke')) return
      }
  })
  await expect(window).toHaveClass(/poke/)
  await page.clock.runFor(3000)
  await expect(window).not.toHaveClass(/poke/)
  expect(await phase(page)).toBe(before)
})

test('die Hand zeigt den nächsten Schritt und verschwindet beim Tippen', async ({ page }) => {
  await start(page, 'Normal', 'Brot und Brezeln')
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
  const steps = {
    Plätzchen: ['mix', 'work', 'cut', 'oven', 'decorate', 'serve'],
    Geburtstagstorte: ['mix', 'work', 'oven', 'decorate', 'candles', 'serve'],
    Zahlenkuchen: ['cut', 'work', 'decorate', 'candles', 'serve'],
    Gugelhupf: ['oven', 'unmold', 'decorate', 'slice'],
    Schichttorte: ['fill', 'slice', 'serve'],
    Windbeutel: ['cut', 'fill', 'serve'],
  }
  for (const bake of ['Plätzchen', 'Geburtstagstorte', 'Zahlenkuchen', 'Gugelhupf', 'Schichttorte', 'Windbeutel'] as const) {
    if (bake === 'Plätzchen') await start(page, 'Schwierig', bake)
    else {
      await page.getByRole('button', { name: 'Zur Startseite' }).tap()
      await page.getByRole('button', { name: 'Tapsis Backstube' }).tap()
      await page.getByRole('button', { name: bake }).tap()
    }
    for (const step of steps[bake]) {
      await bakeUntil(page, step)
      await check(`${bake}, ${step}`)
    }
  }
})

test('mit allen Effekten: Teig bis zum Ausstechen ohne Fehler', async ({ browser }) => {
  const page = await (await browser.newContext({ hasTouch: true, reducedMotion: 'no-preference', viewport: { width: 900, height: 700 } })).newPage()
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await start(page, 'Normal', 'Plätzchen')
  const tap = async (l: Locator) => {
    const b = await point(l, 50, 50)
    await page.touchscreen.tap(b.x, b.y)
    await page.clock.runFor(300)
  }
  // Die Zutaten wechseln, ein Ei braucht zwei Tipps
  const items = await tray(page).count()
  for (let i = 0; (await page.locator('.place.got').count()) < (await places(page).count()); i++) await tap(tray(page).nth(i % items))
  await page.clock.runFor(NEXT)
  await expect(page.locator('.work')).toBeVisible()
  for (let i = 0; i < 3; i++) await tap(page.locator('.work'))
  await page.clock.runFor(NEXT)
  // Ausrollen
  for (let i = 0; i < 3; i++) await tap(page.locator('.work'))
  await page.clock.runFor(NEXT)
  expect(await phase(page)).toBe('cut')
  expect(errors).toEqual([])
})

test('Verzieren: Deko neben dem Teig rückt auf den Teig, Glasur geht auch auf der Deko', async ({ page }) => {
  await start(page, 'Normal', 'Donuts')
  await bakeUntil(page, 'decorate')
  await topping(page).tap()
  for (const [x, y] of [[3, 3], [50, 50], [97, 60]] as const) {
    const p = await point(pastry(page), x, y)
    await page.touchscreen.tap(p.x, p.y)
  }
  const tops = pastry(page).locator('.topping')
  await expect(tops).toHaveCount(3)
  for (const top of await tops.all()) {
    const [x, y] = await top.evaluate((el: HTMLElement) => [parseFloat(el.style.left), parseFloat(el.style.top)])
    expect(await color(page, x!, y!)).not.toBe('0,0,0,0')
  }
  const [x, y] = await tops.first().evaluate((el: HTMLElement) => [parseFloat(el.style.left), parseFloat(el.style.top)])
  const plain = await color(page, x!, y!)
  await icing(page, 0).tap()
  await tops.first().tap()
  await expect.poll(() => color(page, 50, 20)).not.toBe(plain)
  await expect(tops).toHaveCount(3)
})

test('ein aufliegender Finger sperrt das Kneten nicht', async ({ page }) => {
  await start(page, 'Normal', 'Brot und Brezeln')
  await bakeUntil(page, 'work')
  const touch = await page.context().newCDPSession(page)
  const palm = { ...(await point(page.locator('.work'), 30, 70)), id: 1 }
  const finger = { ...(await point(page.locator('.work'), 60, 50)), id: 2 }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [palm] })
  for (let i = 0; i < 3; i++) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [palm, finger] })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [palm] })
  }
  await page.clock.runFor(NEXT)
  expect(await phase(page)).toBe('cut')
})

test('Zahlenkuchen: so viele Kerzen wie die Zahl, alle stehen auf dem Teig', async ({ page }) => {
  await start(page, 'Normal', 'Zahlenkuchen')
  await bakeUntil(page, 'cut')
  await expect(tray(page)).toHaveCount(9)
  await page.getByRole('button', { name: 'Zahl 7' }).tap()
  await page.clock.runFor(NEXT)
  await bakeUntil(page, 'decorate')
  const board = pastry(page)
  await expect(board).toHaveAttribute('data-shape', 'n7')
  await bakeUntil(page, 'candles')
  await expect(page.locator('.candle')).toHaveCount(7)
  for (const candle of await page.locator('.candle').all()) {
    const [x, y] = await candle.evaluate((el: HTMLElement) => [parseFloat(el.style.left), parseFloat(el.style.top)])
    const alpha = await page.locator('.blow canvas').evaluate((c: HTMLCanvasElement, [x, y]) => c.getContext('2d')!.getImageData(x! * 6, y! * 6, 1, 1).data[3], [x, y])
    expect(alpha).toBe(255)
  }
})

test('Windbeutel: jeder bekommt seine Creme und behält sie auch unter der Glasur', async ({ page }) => {
  await start(page, 'Normal', 'Windbeutel')
  await bakeUntil(page, 'cut')
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Eclair' }).tap()
  await page.clock.runFor(NEXT)
  await bakeUntil(page, 'fill')
  await expect(page.locator('.thin')).toHaveCount(3)
  await page.getByRole('button', { name: 'Schokocreme' }).tap()
  await page.clock.runFor(700)
  await expect(page.locator('.thin')).toHaveCount(2)
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Schokocreme' }).tap()
  await page.clock.runFor(NEXT)
  const cream = await color(page, 50, 55)
  const dough = await color(page, 50, 38)
  // Die Glasuren wechseln. Schokoguss hätte dieselbe Farbe wie die Creme, dann fiele Überdecken nicht auf.
  await page.locator('.tool:not([data-id=choc])').first().tap()
  await pastry(page).tap()
  expect(await color(page, 50, 55)).toBe(cream)
  expect(await color(page, 50, 38)).not.toBe(dough)
})
