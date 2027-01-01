import { expect, test, type Locator, type Page } from '@playwright/test'
import { freeze, through } from './open.ts'

const COOKING = 2600
/** Bis nach dem letzten Schritt die Gäste da sind, und bis sie gegessen haben */
const TO_GUESTS = 2200
const EATEN = 3400
/** Kommt ein Tablett dazu, sind Tipps darauf kurz gesperrt. Zum Teller fährt vorher noch die Kamera. */
const TRAY = 600
const TO_PLATE = 700 + TRAY

/** Öffnet ein Gericht, davor steht die Auswahl der Grills. */
async function open(page: Page, mode: string, dish: string, rain = false) {
  await page.clock.install()
  await page.route('/api/stars', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: {} }) : route.fulfill({ status: 204 }),
  )
  await page.goto('/')
  await freeze(page)
  await through(page, 'Tapsis Grillfest', mode, dish)
  // Ob es regnet, ist sonst Zufall
  await page.evaluate((rain) => {
    const random = Math.random
    Math.random = () => (rain ? 0 : 0.5) + random() / 2
  }, rain)
}

const fuel = (page: Page) => page.locator('.grill-fuel button:not(.gone):not(.turned)')
/** Grill aussuchen und anheizen: Kohle, Holz oder Knöpfe, dann anfachen */
async function heat(page: Page, kind: string) {
  await page.getByRole('button', { name: kind }).tap()
  await page.clock.runFor(700)
  for (let left = await fuel(page).count(); left; left--) await fuel(page).first().tap()
  await page.clock.runFor(1300)
  if (kind !== 'Gasgrill') {
    await page.clock.runFor(700)
    for (let i = 0; i < 2; i++) await fuel(page).tap()
    await page.clock.runFor(1100)
  }
  await expect(page.locator('.lighting')).toHaveCount(0)
}
/** Waschen und, wenn das Gericht das braucht, schneiden */
async function prepare(page: Page) {
  await page.clock.runFor(700)
  for (const step of ['.dirty', '.whole']) {
    for (let left = await page.locator(`.prep-item${step}`).count(); left; left--) await page.locator(`.prep-item${step}`).first().tap()
    await page.clock.runFor(1300)
  }
  await expect(page.locator('.raw').first()).toBeVisible()
}
/** Bis an den heißen Grill */
async function start(page: Page, mode: string, dish: string, rain = false) {
  await open(page, mode, dish, rain)
  await heat(page, 'Gasgrill')
  await prepare(page)
}

const dish = (page: Page) => page.locator('.dish')
const portions = (page: Page) => page.locator('.portion:not(.given)')
const table = (page: Page, name: string) => page.locator('.tray.shown').getByRole('button', { name, exact: true })
const smears = (page: Page) => page.getByRole('button', { name: 'Gesicht abwischen' })

/** Was laut Karte auf den Grill muss */
const wants = (page: Page) => page.locator('.want').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.want!))

/** Grillt alles, danach steht der Teller bereit. */
async function grillAll(page: Page) {
  const ids = await wants(page)
  for (const id of ids) await page.locator(`.raw[data-id=${id}]`).tap()
  await expect(page.locator('.cut')).toHaveCount(ids.length)
  await page.clock.runFor(COOKING)
  for (const piece of await page.locator('.cut').all()) await piece.tap()
  await page.clock.runFor(COOKING)
  for (const _ of ids) await page.locator('.cut').first().tap()
  await page.clock.runFor(TO_PLATE)
  await expect(dish(page)).toBeVisible()
}
const got = (page: Page) => page.locator('.step.got').count()
/** Nimmt den nächsten Schritt: Die richtige Zutat bringt die Karte weiter, bei Gewürz und Soße passt alles. */
async function step(page: Page) {
  await page.clock.runFor(TRAY)
  const before = await got(page)
  for (const item of await page.locator('.tray.shown button:not(.gone)').all()) {
    await item.tap()
    if ((await got(page)) > before) break
  }
  await expect(page.locator('.step.got')).toHaveCount(before + 1)
}
async function cook(page: Page) {
  for (let i = await page.locator('.step').count(); i > 0; i--) await step(page)
  await page.clock.runFor(TO_GUESTS)
}

async function drag(page: Page, from: Locator, to: Locator) {
  await page.clock.runFor(TRAY)
  await expect(page.locator('.settling')).toHaveCount(0)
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

for (const [mode, name, guests] of [
  ['Normal', 'Hotdog', 3],
  ['Normal', 'Pizza', 3],
  ['Schwierig', 'Marshmallow-Keks', 4],
  ['Schwierig', 'Burger', 4],
  ['Schwierig', 'Grillteller', 4],
  ['Schwierig', 'Döner', 4],
  ['Normal', 'Bratapfel', 3],
] as const) {
  test(`${mode}, ${name}: grillen, nachkochen, alle Tiere essen`, async ({ page }) => {
    await start(page, mode, name)
    // Beim Kochen ist noch kein Gast da
    await expect(page.locator('.guest')).toHaveCount(0)
    await grillAll(page)
    await cook(page)
    await expect(page.locator('.guest')).toHaveCount(guests)
    for (let i = 0; i < guests; i++) await portions(page).first().tap()
    await page.clock.runFor(EATEN)
    // Erst wenn alle Gesichter sauber sind, wird gefeiert
    await expect(smears(page)).toHaveCount(guests)
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toHaveCount(0)
    for (let i = 0; i < guests; i++) await smears(page).first().tap()
    await page.clock.runFor(1000)
    await expect(page.getByRole('button', { name: 'Noch einmal' })).toBeVisible()
  })
}

for (const [kind, name] of [['Kohlegrill', 'Lachs'], ['Feuerschale', 'Waffel'], ['Steinofen', 'Flammkuchen']] as const) {
  test(`${kind}: auflegen, Tapsi zündet an, anfachen, dann geht es ans Grillen`, async ({ page }) => {
    await open(page, 'Normal', name)
    await expect(page.locator('.grill-kind')).toHaveCount(4)
    await expect(page.locator('.raw').first()).toBeHidden()
    await heat(page, kind)
    await expect(page.locator('.fuel')).toHaveCount(3)
    await expect(page.locator('.blaze > .on').first()).toBeVisible()
    // Hier gibt es nichts zu waschen
    await expect(page.locator('.raw').first()).toBeVisible()
    await grillAll(page)
  })
}

test('Gemüse wird gewaschen und geschnitten, erst danach geht es an den Grill', async ({ page }) => {
  await open(page, 'Schwierig', 'Grillteller')
  await heat(page, 'Gasgrill')
  await page.clock.runFor(700)
  const count = await page.locator('.prep-item').count()
  expect(count).toBe(3)
  await expect(page.locator('.raw').first()).toBeHidden()
  // Ein Doppeltipp wäscht nur einmal
  for (let i = 0; i < count; i++) for (let n = 0; n < 2; n++) await page.locator('.prep-item').nth(i).tap()
  await expect(page.locator('.dirty')).toHaveCount(0)
  await page.clock.runFor(1300)
  await expect(page.locator('.whole')).toHaveCount(count)
  for (let i = 0; i < count; i++) await page.locator('.prep-item').nth(i).tap()
  await page.clock.runFor(1300)
  await expect(page.locator('.chopped')).toHaveCount(count)
  await expect(page.locator('.raw').first()).toBeVisible()
})

test('ein Maiskolben wird nur gewaschen', async ({ page }) => {
  await open(page, 'Normal', 'Maiskolben')
  // Wenig Grillgut, also ein niedriger Tisch: Auch dann bleiben die Flammen über den Knöpfen zu sehen
  await page.getByRole('button', { name: 'Gasgrill' }).tap()
  await expect(page.locator('.grill-fuel button')).toHaveCount(4)
  const fire = (await page.locator('.grill-fire').boundingBox())!
  expect((await page.locator('.grill-fuel').boundingBox())!.y).toBeGreaterThan(fire.y + fire.height)
  await page.clock.runFor(700)
  for (let i = 0; i < 4; i++) await fuel(page).first().tap()
  await page.clock.runFor(1800)
  await page.getByRole('button', { name: 'Mais waschen' }).tap()
  await page.clock.runFor(700)
  await expect(page.locator('.raw[data-id=corn]')).toBeVisible()
})

test('auf den Grill kommt nur, was auf der Karte steht', async ({ page }) => {
  await start(page, 'Schwierig', 'Hotdog')
  await expect(page.locator('.raw')).toHaveCount(4)
  for (let i = 0; i < 2; i++) for (const raw of await page.locator('.raw').all()) await raw.tap()
  await expect(page.locator('.cut')).toHaveCount(2)
})

test('falsche Reihenfolge und zu frühes Servieren: Das Rezept bleibt stehen', async ({ page }) => {
  await start(page, 'Normal', 'Hotdog')
  await grillAll(page)
  // Beim zweiten Schritt liegen alle Zutaten noch auf dem Tisch
  await table(page, 'Würstchen').tap()
  await expect(page.locator('.step.got')).toHaveCount(0)
  await dish(page).tap()
  await expect(dish(page)).toBeVisible()
  await table(page, 'Hotdog-Brötchen').tap()
  await expect(page.locator('.step.got')).toHaveCount(1)
})

test('das Kind sucht Gewürz und Soße aus, die Karte zeigt die Wahl', async ({ page }) => {
  await start(page, 'Normal', 'Ofenkartoffel')
  await grillAll(page)
  while (!(await page.locator('.tray.shown .spice').count())) await step(page)
  await expect(page.locator('.step i')).toHaveCount(2)
  await expect(page.locator('.tray.shown button')).toHaveCount(3)
  await page.clock.runFor(TRAY)
  await page.locator('.tray.shown button').last().tap()
  await expect(page.locator('.step i')).toHaveCount(1)
  await page.clock.runFor(TRAY)
  await page.locator('.tray.shown .sauce').last().tap()
  await expect(page.locator('.step i')).toHaveCount(0)
})

test('alles geht auch mit Ziehen, daneben Losgelassenes gleitet zurück', async ({ page }) => {
  await start(page, 'Normal', 'Hotdog')
  const raw = page.locator('.raw[data-id=sausage]')
  await drag(page, raw, page.locator('.grill-chef'))
  await expect(page.locator('.cut')).toHaveCount(0)
  for (const n of [1, 2, 3]) {
    await drag(page, raw, page.locator('.grill-fire'))
    await expect(page.locator('.cut')).toHaveCount(n)
  }
  await page.clock.runFor(COOKING)
  for (const piece of await page.locator('.cut').all()) await piece.tap()
  await page.clock.runFor(COOKING)
  for (let i = 0; i < 3; i++) await drag(page, page.locator('.cut').first(), page.locator('.grill-foods'))
  await page.clock.runFor(700)
  await drag(page, table(page, 'Hotdog-Brötchen'), page.locator('.grill-card'))
  await expect(page.locator('.step.got')).toHaveCount(0)
  await drag(page, table(page, 'Hotdog-Brötchen'), page.locator('.grill-plate'))
  await expect(page.locator('.step.got')).toHaveCount(1)
  for (let i = 0; i < 4; i++) await step(page)
  await page.clock.runFor(TO_GUESTS)
  // Das Kind bestimmt, wer den Teller bekommt
  const last = page.locator('.guest').last()
  await drag(page, portions(page).first(), last.locator('.head'))
  await expect(portions(page)).toHaveCount(2)
  await page.clock.runFor(1700)
  await expect(last).toHaveClass(/happy|yucky/)
})

test('zu lange auf dem Grill: Es qualmt kurz, das Essen bleibt gut', async ({ page }) => {
  await start(page, 'Normal', 'Freies Spiel')
  await page.locator('.raw').first().tap()
  await page.clock.runFor(COOKING + 7100)
  await expect(page.locator('.cut')).toHaveClass(/smoky/)
  await expect(page.locator('.grill-chef')).toHaveClass(/fanning/)
  await page.clock.runFor(3000)
  await expect(page.locator('.cut')).not.toHaveClass(/smoky/)
  await expect(page.locator('.grill-chef')).not.toHaveClass(/fanning/)
  await expect(page.getByRole('button', { name: /wenden/ })).toBeVisible()
})

test('wer nichts tut, dem zeigt die Hand jeden Schritt', async ({ page }) => {
  await open(page, 'Normal', 'Ofenkartoffel')
  await expect(page.locator('.want')).toHaveCount(3)
  // Grill wählen, drei Kohlen, zweimal fächeln, waschen, dann drei Kartoffeln auflegen, wenden und herunternehmen, fünf Schritte am
  // Teller, drei Teller verteilen
  for (let i = 0; i < 6 + 1 + 9 + 5 + 3; i++) {
    await page.clock.runFor(COOKING + 3500)
    await expect(page.locator('.hint .hand')).toBeVisible()
    await page.locator('.hint').tap()
    await expect(page.locator('.hand')).toHaveCount(0)
  }
  await expect(portions(page)).toHaveCount(0)
})

test('die Kamera fährt vom Grill zum Teller und zum Festessen', async ({ page }) => {
  await open(page, 'Schwierig', 'Grillspieß')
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
  await check('.grill-kind', ['.raw', '.grill-card', '.prep-item'])
  await page.getByRole('button', { name: 'Gasgrill' }).tap()
  await page.clock.runFor(700)
  await check('.grill-fuel button', ['.raw', '.prep-item', '.spice'])
  for (let i = 0; i < 4; i++) await fuel(page).first().tap()
  await page.clock.runFor(1700)
  await check('.prep-item', ['.raw', '.grill-fire', '.spice'])
  await prepare(page)
  await check('.raw, .grill-card, .want', ['.grill-plate', '.spice', '.prep-item'])
  await grillAll(page)
  await check('.dish, .grill-plate, .grill-card, .step, .tray.shown button', ['.raw', '.grill-fire', '.spice'])
  await cook(page)
  await check('.portion, .guest .head', ['.spice', '.raw', '.grill-card', '.grill-plate'])
})

test('freie Grillwiese: stapeln, was gefällt, die Gäste wechseln', async ({ page }) => {
  await start(page, 'Normal', 'Freies Spiel')
  await expect(page.locator('.raw')).toHaveCount(10)
  await expect(page.locator('.grill-card')).toBeHidden()
  const first = await page.locator('.guest').first().getAttribute('data-animal')
  for (let i = 0; i < 3; i++) {
    await page.locator('.raw[data-id=corn]').tap()
    await page.locator('.raw[data-id=banana]').tap()
    await page.clock.runFor(COOKING)
    await page.getByRole('button', { name: 'Mais wenden' }).tap()
    await page.getByRole('button', { name: 'Banane wenden' }).tap()
    await page.clock.runFor(COOKING)
    await page.getByRole('button', { name: 'Mais fertig' }).tap()
    await page.clock.runFor(700)
    // Solange noch etwas auf dem Grill liegt, bleibt die Kamera dort
    await expect(dish(page)).toHaveCount(0)
    await page.getByRole('button', { name: 'Banane fertig' }).tap()
    await page.clock.runFor(TO_PLATE)
    for (const name of ['Käse', 'Käse', 'Senf']) await table(page, name).tap()
    await page.clock.runFor(700)
    await dish(page).tap()
    await page.clock.runFor(7500)
    await expect(page.locator('.raw').first()).toBeVisible()
  }
  await expect(page.locator('.guest')).toHaveCount(2)
  await expect(page.locator(`.guest[data-animal=${first}]`)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Noch einmal' })).toHaveCount(0)
})

test('Regenschauer: Schirm auf, Regenbogen, höchstens einmal, das Essen brät weiter', async ({ page }) => {
  await start(page, 'Normal', 'Hotdog', true)
  const umbrella = page.getByRole('button', { name: 'Regenschirm aufspannen' })
  await page.locator(`.raw[data-id=${(await wants(page))[0]}]`).tap()
  await page.clock.runFor(1300)
  await expect(page.locator('.raining')).toBeVisible()
  const { width, height } = page.viewportSize()!
  const b = (await umbrella.boundingBox())!
  expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(Math.min(width, height) < 500 ? 44 : 104)
  await umbrella.tap()
  await expect(page.locator('.sheltered')).toBeVisible()
  await expect(umbrella).toHaveCount(0)
  await page.clock.runFor(3300)
  await expect(page.locator('.raining')).toHaveCount(0)
  await expect(page.locator('.rainbow')).toBeVisible()
  // Trotz Regen geht es ganz normal weiter
  await page.locator('.cut').tap()
  await page.locator(`.raw[data-id=${(await wants(page))[1]}]`).tap()
  await page.clock.runFor(COOKING)
  await expect(page.locator('.raining')).toHaveCount(0)
  await expect(page.locator('.cut.ready')).toHaveCount(2)
})

test('Regenschauer ohne Schirm: Am Teller hört er von selbst auf', async ({ page }) => {
  await start(page, 'Normal', 'Hotdog', true)
  await grillAll(page)
  await expect(page.locator('.raining')).toHaveCount(0)
  await cook(page)
  await expect(portions(page)).toHaveCount(3)
})

test('ein Doppeltipp aufs Gewürz nimmt nicht gleich die Soße mit', async ({ page }) => {
  await start(page, 'Normal', 'Ofenkartoffel')
  await grillAll(page)
  while (!(await page.locator('.tray.shown .spice').count())) await step(page)
  await page.clock.runFor(700)
  const b = (await page.locator('.tray.shown button').nth(1).boundingBox())!
  for (let i = 0; i < 2; i++) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await expect(page.locator('.tray.shown .sauce').first()).toBeVisible()
  await expect(page.locator('.step i')).toHaveCount(1)
})
