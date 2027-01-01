import { expect, test, type Page } from '@playwright/test'
import { freeze, through } from './open.ts'

const card = (page: Page, i: number) => page.locator('.memory-card').nth(i)
const openCards = (page: Page) => page.locator('.memory-card.open:not(.matched)')

async function startLevel(page: Page, mode: string, level: number) {
  await page.clock.install()
  await page.goto('/')
  await freeze(page)
  await through(page, 'Memory', mode, `Stufe ${level}`)
  // Die Vorschau zu Beginn abwarten
  await expect(page.locator('.memory-card').first()).toBeVisible()
  while (await page.locator('.memory-card.open').count()) await page.clock.runFor(500)
}

async function solve(page: Page) {
  const faces = await motifs(page)
  for (const face of new Set(faces)) {
    await card(page, faces.indexOf(face)).tap()
    await card(page, faces.lastIndexOf(face)).tap()
  }
  // Bis die Feier da ist und Tipps annimmt
  await page.clock.runFor(4000)
}

async function startGrill(page: Page, mode: string, level: string) {
  await page.clock.install()
  await page.goto('/')
  await freeze(page)
  await through(page, 'Tapsis Grillfest', mode, level)
}

// Der Server hat eigene Tests mit echtem Postgres. Hier merkt sich ein Ersatz die Sterne je Test.
test.beforeEach(async ({ page }) => {
  const stars: Record<string, number> = {}
  await page.route('/api/stars', async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: stars })
    const { game, age, level } = route.request().postDataJSON()
    const key = `${game}.${age}.${level}`
    stars[key] = (stars[key] ?? 0) + 1
    return route.fulfill({ status: 204 })
  })
  await page.route('/api/stickers', (route) => (route.request().method() === 'GET' ? route.fulfill({ json: [] }) : route.fulfill({ status: 204 })))
})

/** Motiv je Karte, direkt aus der Zeichnung gelesen */
const motifs = (page: Page) => page.locator('.memory-front').evaluateAll((els) => els.map((el) => el.innerHTML))

for (const [mode, sizes] of [
  ['Normal', [4, 10, 12]],
  ['Schwierig', [16, 16, 20]],
] as const) {
  test(`${mode}: jede Stufe lässt sich zu Ende spielen und neu starten`, async ({ page }) => {
    for (const [i, cards] of sizes.entries()) {
      await startLevel(page, mode, i + 1)
      await expect(page.locator('.memory-card')).toHaveCount(cards)
      await solve(page)
      await expect(page.locator('.memory-card.matched')).toHaveCount(cards)
      await page.getByRole('button', { name: 'Noch einmal' }).tap()
      await expect(page.locator('.memory-card')).toHaveCount(cards)
      await expect(page.locator('.memory-card.matched')).toHaveCount(0)
    }
  })
}

test('Sterne bleiben nach dem Neuladen erhalten', async ({ page }) => {
  await startLevel(page, 'Normal', 1)
  await solve(page)
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  await page.reload()
  await through(page, 'Memory')
  await expect(page.getByRole('button', { name: 'Stufe 1, 1 von 3 Sternen' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Stufe 2, 0 von 3 Sternen' })).toBeVisible()
})

test('Sterne aus der Zeit der Altersstufen zählen weiter', async ({ page }) => {
  await page.route('/api/stars', (route) => route.fulfill({ json: { 'memory.3.1': 1, 'memory.4.1': 1, 'memory.5.2': 3 } }))
  const loaded = page.waitForResponse('/api/stars')
  await page.goto('/')
  await loaded
  await page.getByRole('button', { name: 'Memory' }).tap()
  await expect(page.getByRole('button', { name: 'Stufe 1, 2 von 3 Sternen' })).toBeVisible()
  await page.getByRole('button', { name: 'Schwierig' }).tap()
  await expect(page.getByRole('button', { name: 'Stufe 2, 3 von 3 Sternen' })).toBeVisible()
})

test('Sterne ohne Verbindung werden später nachgereicht', async ({ page }) => {
  await page.route('/api/stars', (route) => route.abort())
  await startLevel(page, 'Normal', 1)
  await solve(page)
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('tapsi.pending'))).toContain('memory')
  await page.unrouteAll()
  const posted = page.waitForRequest((r) => r.method() === 'POST')
  await page.route('/api/stars', (route) =>
    route.request().method() === 'POST' ? route.fulfill({ status: 204 }) : route.fulfill({ json: { 'memory.3.1': 1 } }),
  )
  await page.reload()
  await posted
  await expect.poll(() => page.evaluate(() => localStorage.getItem('tapsi.pending'))).toBe('[]')
})

test('ungleiche Karten sperren weitere und drehen sich zurück', async ({ page }) => {
  await startLevel(page, 'Schwierig', 1)
  const faces = await motifs(page)
  const other = faces.findIndex((f) => f !== faces[0])
  const third = faces.findIndex((_, i) => i !== 0 && i !== other)
  await card(page, 0).tap()
  await card(page, other).tap()
  await card(page, third).tap()
  await expect(openCards(page)).toHaveCount(2)
  await page.clock.runFor(3000)
  await expect(openCards(page)).toHaveCount(0)
})

test('Wischen beim Tippen und ein aufliegender Handballen stören nicht', async ({ page }) => {
  await startLevel(page, 'Schwierig', 1)
  const box = (await card(page, 0).boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  const touch = await page.context().newCDPSession(page)
  const palm = { x: 4, y: page.viewportSize()!.height / 2, id: 1 }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [palm] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [palm, { x, y, id: 2 }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [palm, { x: x + 40, y: y + 30, id: 2 }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(card(page, 0)).toHaveClass(/open/)
})

test('alles Antippbare ist groß genug und liegt nicht am Rand', async ({ page }) => {
  const check = async (where: string) => {
    const { width, height } = page.viewportSize()!
    const phone = Math.min(width, height) < 500
    for (const el of await page.locator('button:visible').all()) {
      const b = (await el.boundingBox())!
      // Im Kochbuch schaut unten eine angeschnittene Reihe hervor, der Rest kommt beim Wischen
      if (b.y + b.height > height - 8 && (await el.evaluate((e) => !!e.closest('.swipe')))) continue
      expect(Math.min(b.width, b.height), where).toBeGreaterThanOrEqual(phone ? 44 : 104)
      expect(Math.min(b.x, b.y, width - b.x - b.width, height - b.y - b.height), where).toBeGreaterThanOrEqual(phone ? 8 : 20)
    }
  }
  await page.goto('/')
  await check('Startseite')
  await page.getByRole('button', { name: 'Memory' }).tap()
  await check('Stufenwahl')
  for (const [mode, level] of [['Normal', 1], ['Normal', 3], ['Schwierig', 3]] as const) {
    await startLevel(page, mode, level)
    await check(`${mode}, Stufe ${level}`)
  }
  await page.goto('/')
  await through(page, 'Tapsis Grillfest')
  await expect(page.getByRole('button', { name: 'Ofenkartoffel' })).toBeVisible()
  await check('Kochbuch')
  for (const [mode, level] of [['Normal', 'Hotdog'], ['Schwierig', 'Burger'], ['Schwierig', 'Freies Spiel']] as const) {
    await startGrill(page, mode, level)
    await check(`Grill, ${mode}, ${level}`)
  }
  await page.goto('/')
  await through(page, 'Tapsis Bimmelbahn')
  await expect(page.locator('.level')).toHaveCount(4)
  await check('Landschaften')
  await through(page, 'Strand')
  await expect(page.locator('.train-pick')).toHaveCount(4)
  await check('Loks')
  await page.locator('.train-pick').first().tap()
  await expect(page.locator('.train-switch').first()).toBeVisible()
  await check('Weichen')
  await page.goto('/')
  await through(page, 'Tapsis Puzzle')
  await expect(page.locator('.level')).toHaveCount(4)
  await check('Puzzlebilder')
  await through(page, 'Zirkus')
  await expect(page.locator('.puzzle-pick')).toHaveCount(3)
  await check('Puzzlegrößen')
})

test('Kochbuch: Wischen scrollt und startet nichts, Tippen startet das Gericht', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Tapsis Grillfest' }).tap()
  await expect(page.locator('.level')).toHaveCount(25)
  await expect(page.locator('.settling')).toHaveCount(0)
  const { height } = page.viewportSize()!
  // Unten ist eine Reihe angeschnitten, sonst sieht niemand, dass es weitergeht
  const cut = await page.locator('.level').evaluateAll((els, h) => els.filter((e) => e.getBoundingClientRect().top < h - 30 && e.getBoundingClientRect().bottom > h + 8).length, height)
  expect(cut).toBeGreaterThan(0)
  const b = (await page.getByRole('button', { name: 'Burger' }).boundingBox())!
  const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
  const touch = await page.context().newCDPSession(page)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let way = 20; way < y - 10; way += 20) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - way }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => page.locator('.swipe').evaluate((e) => e.scrollTop)).toBeGreaterThan(30)
  await expect(page.locator('.grill')).toHaveCount(0)
  await page.getByRole('button', { name: 'Stockbrot' }).tap()
  await expect(page.locator('.grill-kind')).toHaveCount(4)
})

test('das Haus beendet das Spiel, auch während der Feier', async ({ page }) => {
  await startLevel(page, 'Normal', 1)
  await solve(page)
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  await page.getByRole('button', { name: 'Zur Startseite' }).tap()
  await expect(page.getByRole('button', { name: 'Memory' })).toBeVisible()
})

test('Einstellungen öffnen sich nur durch langes Drücken und merken sich den Ton', async ({ page }) => {
  await page.goto('/')
  const gear = page.getByRole('button', { name: /Einstellungen/ })
  await gear.tap()
  await page.waitForTimeout(1800)
  await expect(page.getByText('Für Eltern')).toBeHidden()

  await gear.hover()
  await page.mouse.down()
  await expect(page.getByText('Für Eltern')).toBeVisible({ timeout: 3000 })
  await page.mouse.up()
  await page.getByRole('button', { name: 'Ton ist an' }).tap()
  await page.reload()
  await gear.hover()
  await page.mouse.down()
  await expect(page.getByRole('button', { name: 'Ton ist aus' })).toBeVisible({ timeout: 3000 })
  await page.mouse.up()
})

test('mit allen Effekten: keine Fehler, nichts von fremden Servern, Teilchen verschwinden', async ({ page }) => {
  const problems: string[] = []
  page.on('request', (r) => new URL(r.url()).hostname !== 'localhost' && problems.push(r.url()))
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.touchscreen.tap(60, 60)
  await expect(page.locator('.effects i')).not.toHaveCount(0)
  await startLevel(page, 'Normal', 1)
  await solve(page)
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  // Antippen der tanzenden Tiere beendet die Feier nicht
  await expect(page.locator('.dancer')).toHaveCount(4)
  await page.locator('.dancer').first().dispatchEvent('pointerdown')
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  // Alle Teilchen räumen sich wieder weg
  await expect(page.locator('.effects i')).toHaveCount(0)
  expect(problems).toEqual([])
})

test('Memory: Wer nicht weiterweiß, dem zeigt die Hand die passende Karte', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'Memory' }).tap()
  await page.getByRole('button', { name: 'Normal' }).tap()
  await page.getByRole('button', { name: 'Stufe 3' }).tap()
  await page.clock.runFor(5000)
  await page.clock.runFor(8000)
  await expect(page.locator('.memory-card .hand')).toBeVisible()
  await page.locator('.memory-card:has(.hand)').tap()
  await expect(page.locator('.hand')).toHaveCount(0)
  await page.clock.runFor(8000)
  await page.locator('.memory-card:has(.hand)').tap()
  await page.clock.runFor(1000)
  await expect(page.locator('.memory-card.happy')).toHaveCount(2)
})

test('ein Doppeltipp auf ein Spiel startet nicht gleich die Stufe darunter', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await freeze(page)
  const b = (await page.getByRole('button', { name: 'Tapsis Grillfest' }).boundingBox())!
  for (let i = 0; i < 3; i++) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await expect(page.getByRole('button', { name: 'Hotdog' })).toBeVisible()
  await expect(page.locator('.grill')).toHaveCount(0)
})

test('Sterne, die spät eintreffen, erscheinen auch auf der offenen Stufenwahl', async ({ page }) => {
  let answer = () => {}
  const slow = new Promise<void>((ok) => (answer = ok))
  await page.route('/api/stars', async (route) => {
    await slow
    await route.fulfill({ json: { 'memory.4.1': 2 } })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Memory' }).tap()
  await expect(page.getByRole('button', { name: 'Stufe 1, 0 von 3 Sternen' })).toBeVisible()
  answer()
  await expect(page.getByRole('button', { name: 'Stufe 1, 2 von 3 Sternen' })).toBeVisible()
})

test('Memory: Jede verdeckte Karte nimmt Tipps auf ihrer ganzen Fläche an', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await startLevel(page, 'Normal', 3)
  const hits = () => page.locator('.memory-card').evaluateAll((cards) =>
    cards.map((card) => {
      const r = card.getBoundingClientRect()
      const spots = [0.2, 0.5, 0.8].flatMap((x) => [0.2, 0.5, 0.8].map((y) => [r.left + r.width * x, r.top + r.height * y] as const))
      return spots.filter(([x, y]) => card.contains(document.elementFromPoint(x, y))).length
    }),
  )
  // Das Umdrehen läuft in echter Zeit aus
  await expect.poll(hits).toEqual(Array(12).fill(9))
})

test('Sterne: ein zweiter Tab und eine verlorene Antwort bringen nichts durcheinander', async ({ page }) => {
  const posted: { game: string; id: string }[] = []
  await page.route('/api/stars', (route) => {
    if (route.request().method() === 'POST') posted.push(route.request().postDataJSON())
    return route.abort()
  })
  await startLevel(page, 'Normal', 1)
  // So sieht es aus, wenn ein anderer Tab inzwischen ohne Verbindung einen Stern bekommt
  const other = { game: 'grill', age: 4, level: 2, id: 'andererrtab1' }
  await page.evaluate((r) => localStorage.setItem('tapsi.pending', JSON.stringify([r])), other)
  await solve(page)
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  const waiting = () => page.evaluate(() => JSON.parse(localStorage.getItem('tapsi.pending')!) as { game: string; id: string }[])
  expect((await waiting()).map((r) => r.game)).toEqual(['grill', 'memory'])
  // Kam die Anfrage an, aber die Antwort nicht, erkennt der Server die Wiederholung an der Kennung
  const before = posted.length
  await through(page, 'Zur Startseite', 'Memory')
  await expect.poll(() => posted.length).toBeGreaterThan(before)
  expect(new Set(posted.map((r) => r.id))).toEqual(new Set([other.id]))
})
