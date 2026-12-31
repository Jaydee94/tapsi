// Zeichnet ein Gericht aus den Schritten, die schon gemacht sind. Zutaten liegen geschnitten darauf, siehe `src/art/cuts.ts`.
import { chunkSvg, cutSvg } from '../../art/cuts.ts'
import { grilledSvg, itemSvg, roast, SAUCE_COLOR, sprinkle, topping, type FoodId, type ItemId, type SauceId, type SpiceId } from '../../art/food.ts'
import { shade, tint } from '../../art/shade.ts'
import type { Order, RecipeId, Step } from './logic.ts'

interface Piece {
  id: FoodId
  grilled: boolean
}
interface Made {
  foods: Piece[]
  has: (id: FoodId) => boolean
  /** Belag, alles außer dem Genannten */
  fill: (...base: FoodId[]) => Piece[]
  spice?: SpiceId
  sauce?: SauceId
  /** So viel vom Grill gehört insgesamt darauf */
  pieces: number
}
type Spot = readonly [x: number, y: number, turn?: number]

const strew = ({ id, grilled }: Piece, spots: readonly Spot[], size: number) => spots.map(([x, y, turn]) => cutSvg(id, x, y, size, turn, grilled)).join('')
const box = (x: number, y: number, size: number) => `x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"`
const moved = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`
/** Gewürz und Soße obenauf */
const finish = ({ spice, sauce }: Made, transform = '') => moved(transform, (spice ? topping(spice) : '') + (sauce ? topping(sauce) : ''))
const marks = (d: string, width = 3.5) => `<path d="${d}" fill="none" stroke="#43200f" stroke-opacity=".5" stroke-width="${width}" stroke-linecap="round"/>`
const spots = (color: string, at: [number, number, number][]) => `<g fill="${color}">${at.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}"/>`).join('')}</g>`

// --- Von der Seite gestapelt: Burger, Sandwich, Keks und der freie Turm

const bunTop = (y: number) => `<path d="M8 ${y}c-3-25 14-35 42-35s45 10 42 35q-1 5-8 5H16q-7 0-8-5z" fill="#d9924a"/><path d="M20 ${y - 20}q10-10 26-10" fill="none" stroke="#efbd80" stroke-width="4" stroke-linecap="round"/>
  <g fill="#fdf3d8">${[[30, -17, 20], [48, -25, 0], [66, -21, -20], [40, -11, 10], [58, -12, -10], [77, -10, -30], [21, -7, 40]].map(([x, up, a]) => `<ellipse cx="${x}" cy="${y + up!}" rx="3.600" ry="2" transform="rotate(${a} ${x} ${y + up!})"/>`).join('')}</g>`
const slab = (y: number, height: number, color: string, crust: string) =>
  `<path d="M8 ${y + 4}q0-4 5-4h74q5 0 5 4v${height - 7}q0 4-5 4H13q-5 0-5-4z" fill="${crust}"/><rect x="11" y="${y + 3}" width="78" height="${height - 6}" rx="3" fill="${color}"/>`

/** Von unten nach oben: Höhe je Schicht und ihre Zeichnung mit Oberkante y. Alles andere liegt als Reihe geschnittener Stücke da. */
const LAYERS: Partial<Record<ItemId, [height: number, draw: (y: number) => string]>> = {
  bunBottom: [15, (y) => `<path d="M10 ${y + 2}h80v4a13 13 0 0 1-13 12H23a13 13 0 0 1-13-12z" fill="#d9924a"/><path d="M10 ${y}h80v3q-40 5-80 0z" fill="#fae6bd"/>`],
  bunTop: [35, (y) => bunTop(y + 35)],
  bread: [14, (y) => slab(y, 15, '#f8dfae', '#b9722f')],
  breadTop: [15, (y) => slab(y, 16, '#f8dfae', '#b9722f') + '<g fill="#7a4420">' + [22, 40, 58, 76].map((x) => `<rect x="${x - 4}" y="${y}" width="9" height="3" rx="1.500"/>`).join('') + '</g>'],
  cookie: [10, (y) => slab(y, 11, '#e0a558', '#a86f34')],
  cookieTop: [11, (y) => slab(y, 12, '#e0a558', '#a86f34')],
  marshmallow: [20, (y) => `<path d="M14 ${y + 5}q0-6 8-6h56q8 0 8 6l3 10q-3 9-10 5-6 8-13 1-8 6-16-1-8 6-15 0-8 6-14-1-9 3-10-5z" fill="#fff4ea"/><path d="M16 ${y + 3}q0-4 7-4h54q7 0 7 4-8 5-16 1-8 5-18 0-9 4-18 0-9 4-16-1z" fill="#c98a50"/>`],
  patty: [14, (y) => `<path d="M7 ${y + 6}q-1-6 8-6 34-3 70 0 9 0 8 6 1 9-7 9-36 3-72 0-8 0-7-9z" fill="#7c4226"/><g fill="#5a2c17">${[18, 34, 52, 68, 82].map((x, i) => `<ellipse cx="${x}" cy="${y + 5 + (i % 2) * 5}" rx="3.500" ry="1.800"/>`).join('')}</g>`],
  sausage: [13, (y) => `<rect x="3" y="${y}" width="94" height="14" rx="7" fill="#bf5633"/>${marks(`M22 ${y + 3}l5 8M40 ${y + 3}l5 8M58 ${y + 3}l5 8M76 ${y + 3}l5 8`, 3)}`],
  fish: [14, (y) => `<path d="M6 ${y + 8}q0-8 10-8 34-4 68 0 10 1 10 8 0 8-10 8-34 3-68 0-10 0-10-8z" fill="#d1903f"/><g fill="#f5d394">${[16, 28, 41, 54, 67, 80, 88].map((x, i) => `<circle cx="${x}" cy="${y + 5 + (i % 2) * 6}" r="1.800"/>`).join('')}</g>`],
  cheese: [5, (y) => `<path d="M7 ${y}q43-3 86 0l1 5-9 2-7 9-9-9-14 2-10 12-11-12-12-1-8 7-9-9-6 1z" fill="#ffc93c"/>`],
  tomato: [8, (y) => `<rect x="9" y="${y}" width="40" height="10" rx="5" fill="#dd3a2f"/><rect x="51" y="${y}" width="40" height="10" rx="5" fill="#dd3a2f"/><g fill="#fbb08f">${[16, 27, 38, 58, 69, 80].map((x) => `<rect x="${x}" y="${y + 3}" width="6" height="4" rx="2"/>`).join('')}</g>`],
  salad: [7, (y) => `<path d="M4 ${y + 2}q8-6 15 0 7-5 15 0 7-5 15 0 7-5 15 0 7-5 15 0 9-6 17 0 1 9-8 7-7 8-14 1-7 7-15 0-7 8-15 0-7 7-14 0-7 8-15 0-11 2-11-8z" fill="#6cc04a"/><path d="M10 ${y + 4}q8-3 14 1M40 ${y + 4}q8-3 14 1M70 ${y + 4}q8-3 14 1" fill="none" stroke="#b9e58f" stroke-width="1.800" stroke-linecap="round"/>`],
  onion: [6, (y) => [10, 39, 68].map((x, i) => `<rect x="${x}" y="${y + (i % 2)}" width="24" height="7" rx="3.500" fill="#a65cb4"/><rect x="${x + 3}" y="${y + 2 + (i % 2)}" width="18" height="3" rx="1.500" fill="#f3e3f6"/>`).join('')],
  chocolate: [8, (y) => `<path d="M10 ${y}h80v6q-2 8-7 1-6 0-14 0-3 9-8 0H33q-3 7-7 0H12z" fill="#6a3a20"/>`],
}
const drip = (y: number, color: string) =>
  `<path d="M8 ${y + 3}q0-4 6-4h72q6 0 6 4 0 5-5 4-2 9-6 1-8 1-16 0-3 12-8 0-10 1-18-1-3 8-7 1-8 1-13 0-3 9-7-1-4 0-4-4z" fill="${color}" stroke="${tint(color, -0.35)}" stroke-width="1"/>`

function tower(steps: Step[]): string {
  let y = 96
  const layers = steps.map(({ kind, used }) => {
    // Eigene Höhe, sonst verschwindet die Wahl des Kindes unter der nächsten Schicht
    if (kind === 'spice') {
      y -= 5
      return sprinkle(used as SpiceId, [14, 24, 35, 45, 55, 66, 77, 87].map((x, i) => [x, y + 2 + (i % 2) * 2, i * 50]), 0.75)
    }
    if (kind === 'sauce') {
      y -= 6
      return drip(y, SAUCE_COLOR[used as SauceId])
    }
    const layer = LAYERS[used!]
    y -= layer ? layer[0] : 13
    return layer ? shade(layer[1](y)) : strew({ id: used as FoodId, grilled: kind === 'grill' }, [14, 32, 50, 68, 86].map((x, i) => [x, y + 6, i * 40 - 60]), 22)
  })
  // Hohe Türme werden kleiner gezeichnet, damit alles ins Bild passt
  const scale = Math.min(1, 92 / (96 - y))
  return moved(`translate(${50 - 50 * scale} ${96 - 96 * scale}) scale(${scale})`, layers.join(''))
}

// --- Flach belegt, von oben gesehen

const ON_PIZZA: Spot[][] = [
  [[30, 28, 10], [66, 26, 70], [74, 58, 20], [44, 74, 140], [26, 56, 80]],
  [[48, 20, 30], [77, 42, 90], [60, 72, 10], [22, 42, 50], [48, 48, 120]],
  [[36, 42, 0], [60, 40, 60], [34, 70, 30], [62, 57, 100], [70, 73, 40]],
]
const melted = (scale: number, x: number, y: number) =>
  moved(`translate(${x} ${y}) scale(${scale})`, shade('<path d="M50 6q14-6 24 6 16 2 17 18 11 10 4 24 4 16-10 22-4 14-20 13-14 9-26 0-17 3-22-11Q2 70 6 55-3 42 8 31 8 14 25 13 36 2 50 6z" fill="#ffd85e"/>') + spots('#e8a93a', [[30, 26, 5], [66, 20, 4], [80, 48, 5], [58, 78, 5], [24, 62, 4], [46, 46, 4]]))

function pizza(m: Made): string {
  const base = `${shade('<circle cx="50" cy="51" r="47" fill="#c98645"/><circle cx="50" cy="50" r="38" fill="#f7deac"/>')}${spots('#8a5426', [[22, 16, 4], [80, 18, 3.5], [95, 54, 2.5], [70, 91, 4], [14, 76, 3.5], [5, 44, 2.5], [44, 6, 3]])}`
  // Auf dem Bild im Kochbuch ist die Soße noch nicht gewählt
  const color = m.sauce ? SAUCE_COLOR[m.sauce] : '#d9452f'
  const sauce = m.sauce || m.has('cheese') ? shade(`<path d="M50 13q22-2 32 18 9 22-4 40-14 18-34 15-22 0-30-22-6-24 9-39 11-11 27-12z" fill="${color}"/>`) : ''
  return `${base}${sauce}${m.has('cheese') ? melted(0.68, 16, 16) : ''}${m.fill('dough', 'cheese').map((p, i) => strew(p, ON_PIZZA[i]!, 21)).join('')}${m.spice ? sprinkle(m.spice, undefined, 0.8) : ''}`
}

function toast(m: Made): string {
  const on: Spot[][] = [[[30, 36, -10], [68, 66, 20]], [[68, 38, 15], [32, 68, -20]], [[50, 52, 0], [50, 28, 40], [50, 77, 80]]]
  return `${moved('translate(0 2)', grilledSvg('bread', 'width="100" height="100"'))}${m.has('cheese') ? shade('<path d="M18 28q30-10 64 0 5 20 1 42l-5 14q-5 6-8-4-9 4-16 0-6 12-11 0-9 3-16-1-6 8-9-3-4-26 0-48z" fill="#ffcf4a"/>') + spots('#e8a93a', [[28, 38, 4], [72, 30, 3], [76, 62, 4], [40, 76, 4]]) : ''}${m
    .fill('bread', 'cheese')
    .map((p, i) => strew(p, on[i]!, 30))
    .join('')}${finish(m, 'translate(10 14) scale(.8)')}`
}

/** Dünn, eckig, mit dunklem Rand auf einem Holzbrett */
function tarte(m: Made): string {
  const on: Spot[][] = [
    [[24, 40, 20], [46, 60, 80], [70, 38, 40], [78, 62, 100]],
    [[34, 62, -30], [54, 40, 10], [66, 58, 60], [22, 56, 0]],
    [[36, 42, 90], [58, 66, 30], [82, 46, -20], [48, 50, 0]],
  ]
  return `${shade('<path d="M2 26q0-6 6-6h84q6 0 6 6v52q0 6-6 6H8q-6 0-6-6z" fill="#a9713f"/>')}${moved('rotate(-5 50 50)', `${itemSvg('flatbread', box(50, 50, 92))}${m.has('cream') ? shade('<path d="M20 38q14-6 30-2 18-5 32 3 4 14-1 26-14 7-31 3-16 4-30-2-5-14 0-28z" fill="#fffdf6"/>') : ''}${m
    .fill('flatbread', 'cream')
    .map((p, i) => strew(p, on[i]!, 18))
    .join('')}${finish(m, 'translate(9 22) scale(.84 .56)')}`)}`
}

/** Herzwaffel mit Eiskugel */
function waffle(m: Made): string {
  const on: Spot[][] = [[[22, 66, -20], [36, 80, 15], [17, 48, 30]], [[78, 66, 20], [64, 82, -15], [84, 48, -30]], [[50, 86, 0], [30, 30, 40], [70, 30, -40]]]
  return `${moved('translate(-3 -3) scale(1.06)', grilledSvg('waffle', 'width="100" height="100"'))}${m.has('ice') ? scoop(50, 46, 1) : ''}${m
    .fill('waffle', 'ice')
    .map((p, i) => strew(p, on[i]!, 24))
    .join('')}${finish(m, 'translate(24 18) scale(.54)')}`
}
const scoop = (x: number, y: number, scale: number) =>
  moved(`translate(${x} ${y}) scale(${scale})`, shade('<path d="M-24 6c-2-20 8-32 24-32S26-14 24 6q3 8-6 9-6 7-13 1-6 6-12 0-7 5-12-2-8-1-5-8z" fill="#fff1c4"/>') + '<path d="M-13-10q4-8 13-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')

// --- Auf dem Teller: ein großes Teil, Salat dahinter, Beilagen als kleine Häufchen davor

const bed = shade('<g fill="#5fb044"><path d="M8 46Q-2 30 14 26 16 10 34 14 46 2 58 12 76 4 82 20 100 22 94 40 102 56 86 60 60 70 40 62 14 66 8 46z"/></g><g fill="#7cca58"><path d="M20 44q-6-14 8-16 6-12 20-6 14-8 22 4 14 2 10 16 4 12-12 12-24 6-36 0-12 0-12-10z"/></g>')
const pile = (p: Piece, x: number, wide: number) => strew(p, [[x - wide * 0.24, 82, -20], [x + wide * 0.24, 81, 25], [x, 88, 5]], wide * 0.62)

function plate(m: Made, main: string, ...base: FoodId[]): string {
  const sides = m.fill('salad', ...base)
  const wide = Math.min(38, 98 / Math.max(1, sides.length))
  return `${m.has('salad') ? bed : ''}${main}${sides.map((p, i) => pile(p, 50 + (i - (sides.length - 1) / 2) * wide, wide)).join('')}`
}
function platter(m: Made): string {
  const main = m.foods.find((p) => p.id === 'fish' || p.id === 'patty' || p.id === 'sausage')
  const draw = !main ? '' : main.id === 'sausage' ? grilledSvg('sausage', box(46, 26, 66)) + grilledSvg('sausage', box(56, 44, 66)) : grilledSvg(main.id, box(50, 36, 76))
  return `${plate(m, draw, 'fish', 'patty', 'sausage')}${finish(m, 'translate(16 4) scale(.66)')}`
}
const ribs = (m: Made) => `${plate(m, moved('rotate(-6 50 38)', grilledSvg('ribs', box(50, 38, 80))), 'ribs')}${finish(m, 'translate(12 0) scale(.76 .7)')}`
const chicken = (m: Made) =>
  `${plate(m, grilledSvg('chicken', box(66, 28, 60)) + grilledSvg('chicken', box(36, 42, 66)), 'chicken')}${finish(m, 'translate(4 12) scale(.56)')}`
const salmon = (m: Made) =>
  `${plate(m, `${grilledSvg('salmon', box(50, 38, 92))}${m.has('lemon') ? cutSvg('lemon', 70, 30, 27, 10) + cutSvg('lemon', 80, 46, 27, 40) : ''}`, 'salmon', 'lemon')}${finish(m, 'translate(4 8) scale(.62 .56)')}`

// --- Gefüllt: Die Füllung liegt gestaffelt im Spalt, vorne schließt das Brot ab

/** Reihen auf einem Bogen, die hinterste zuerst */
const heap = (pieces: Piece[], y: number, wide: number, size: number) =>
  pieces
    .map((p, row) => {
      const count = 5 - (row % 2)
      const half = wide * (0.82 + row * 0.09)
      return strew(p, Array.from({ length: count }, (_, i) => {
        const at = (i / (count - 1)) * 2 - 1
        return [50 + at * half, y + row * 6 + at * at * 15, at * 40 + row * 20] as const
      }), size)
    })
    .join('')

function taco(m: Made): string {
  const shell = (y: number, color: string) => shade(`<path d="M3 ${y}C6 ${y - 64} 94 ${y - 64} 97 ${y}q0 6-7 6H10q-7 0-7-6z" fill="${color}"/>`)
  return `${shell(78, '#d9a244')}${heap(m.fill('tortilla'), 33, 38, 25)}${finish(m, 'translate(14 18) scale(.72 .44)')}${m.foods.length > 1 ? shell(94, '#f3c75c') : shell(88, '#f3c75c')}${spots('#c98a35', [[24, 74, 4], [44, 58, 3], [66, 66, 4], [80, 84, 3], [38, 86, 3], [58, 82, 2.5]])}`
}

function doner(m: Made): string {
  const back = shade('<path d="M5 46C6 18 26 6 50 6s44 12 45 40q-45 26-90 0z" fill="#cf9148"/><path d="M12 46C14 24 30 14 50 14s36 10 38 32q-38 20-76 0z" fill="#fae6bd"/>')
  const front = shade('<path d="M4 48q46 24 92 0 1 47-46 49Q3 95 4 48z" fill="#e3ab62"/>') + `<path d="M22 70l16 18M40 66l22 26M60 66l18 18M78 68 60 90M60 66 38 90M40 66 22 82" stroke="#c98a45" stroke-width="2.500" stroke-linecap="round"/>` + spots('#fdf3d8', [[20, 66, 2.4], [34, 74, 2.4], [50, 70, 2.4], [66, 76, 2.4], [80, 64, 2.4], [44, 86, 2.4], [60, 88, 2.4]])
  const meat = m.has('doner') ? grilledStrips : ''
  return `${back}${meat}${heap(m.fill('pita', 'doner'), 30, 36, 24)}${finish(m, 'translate(15 14) scale(.7 .48)')}${front}`
}
const grilledStrips = [[30, 32, -14], [68, 32, 16], [50, 24, 0], [50, 40, 6]].map(([x, y, a]) => cutSvg('doner', x!, y!, 46, a)).join('')

/** Schräg angeschnittene Rolle in Papier */
function wrap(m: Made): string {
  const roll = shade('<path d="M20 36q30-16 60 0v20H20z" fill="#d9a244"/>')
  const front = `${shade('<path d="M17 38q33 20 66 0l-9 56q-24 8-48 0z" fill="#f3c75c"/>')}${spots('#c98a35', [[30, 58, 3], [58, 56, 3.5], [70, 50, 2.5]])}${marks('M34 50l22 5M31 60l30 7', 3)}${shade('<path d="M21 66q30 10 58-6l-6 36q-23 7-46 0z" fill="#fffaef"/><path d="M23 76q30 9 54-5l-1 7q-26 12-52 5z" fill="#e4574c"/>')}`
  return moved('rotate(8 50 50)', `${roll}${moved('translate(6 6) scale(.88)', heap(m.fill('tortilla'), 22, 26, 27))}${finish(m, 'translate(25 16) scale(.5 .34)')}${front}`)
}

function hotdog(m: Made): string {
  const row = (p: Piece, y: number, size: number) => strew(p, [16, 30, 44, 58, 72, 86].map((x, i) => [x, y + (i % 2) * 2, i * 55]), size)
  const [first, second, third] = m.fill('bun', 'sausage')
  return moved('translate(4 3) scale(.92) rotate(-16 50 50)', `${shade('<rect x="4" y="22" width="92" height="44" rx="22" fill="#cf8a40"/><rect x="9" y="29" width="82" height="34" rx="17" fill="#fae6bd"/>')}${first ? row(first, 37, 20) : ''}${
    m.has('sausage') ? shade(roast('<rect x="-2" y="40" width="104" height="21" rx="10.500" fill="#cf6238"/>')) + marks('M18 44l6 13M34 44l6 13M50 44l6 13M66 44l6 13M82 44l6 13') : ''
  }${second ? row(second, 61, 18) : ''}${third ? row(third, 48, 14) : ''}${shade('<path d="M4 60q0 24 24 24h44q24 0 24-24-6 5-14 5H18q-8 0-14-5z" fill="#dc9a4c"/>')}<path d="M20 76h40" stroke="#efbd80" stroke-width="3" stroke-linecap="round"/>${finish(m, 'translate(-4 26) scale(1.08 .46)')}`)
}

/** Zwei Ecken mit geschmolzenem Käse im Schnitt */
function quesadilla(m: Made): string {
  const fill = m.fill('tortilla', 'cheese')
  const edge: Spot[] = [[13, 46, 10], [23, 58, 60], [34, 71, 120], [87, 46, 20], [77, 58, 80], [66, 71, 140]]
  const wedge = `${shade(roast('<path d="M50 96 6 44Q4 32 14 30h72q10 2 8 14z" fill="#e9bd5e"/>'))}${m.has('cheese') ? shade('<path d="M50 90 6 40q44-14 88 0L84 54q-2 9-6 6l-9 10q-3 9-6 6z" fill="#ffc93c"/>') : ''}${fill
    .map((p, i) => strew(p, edge.filter((_, n) => fill.length < 2 || n % fill.length === i), 16))
    .join('')}${shade(roast('<path d="M50 80 6 32Q4 24 12 20 50-2 88 20q8 4 6 12z" fill="#f5cf6d"/>'))}${marks('M26 24l34 34M42 14l32 32M60 12l24 22')}${spots('#b9772f', [[24, 36, 4], [50, 20, 3.5], [74, 34, 4], [48, 62, 3.5]])}`
  return `${moved('translate(38 0) rotate(14 30 30) scale(.6)', wedge)}${moved('translate(0 26) rotate(-8 40 40) scale(.76)', wedge + finish(m, 'translate(14 2) scale(.72 .7)'))}`
}

/** In Folie gebacken und aufgeschnitten */
function potato(m: Made): string {
  const open = `${shade('<path d="M2 58 10 40l14-4 10-12 16 5 18-7 10 12 14 5 6 18-4 22-14 14H18L6 82z" fill="#c9d3df"/>')}<path d="M10 42l12 14M34 26l4 12M78 34l-6 12M92 60l-12 4M8 78l12-6M86 88l-8-10" stroke="#f2f6fa" stroke-width="2.500" stroke-linecap="round"/>${shade(roast('<path d="M10 62c0-22 16-32 40-32s40 10 40 32-16 30-40 30-40-8-40-30z" fill="#b9813c"/>'))}`
  const inside = shade('<path d="M18 54q10-6 14-16 8 6 18 2 10 4 18-2 4 10 14 16-6 6-8 16-12 8-24 6-14 2-24-6-2-10-8-16z" fill="#ffeab0"/>')
  const on: Spot[][] = [[[36, 50, 0], [52, 46, 50], [66, 53, 20]], [[42, 60, 30], [58, 58, 80], [30, 57, 0]], [[50, 53, 10], [38, 45, 60], [64, 45, 100]], [[48, 65, 0], [34, 63, 40], [63, 64, 80]]]
  return `${m.has('potato') ? open + inside : ''}${m.fill('potato').map((p, i) => strew(p, on[i]!, 21)).join('')}${finish(m, 'translate(23 27) scale(.54 .5)')}`
}

// --- Am Stück, das Obendrauf in der Mitte

/** Bis drei Zutaten steckt jede zweimal darauf, das sieht nach einem vollen Spieß aus */
function skewer(m: Made): string {
  const rounds = m.pieces > 3 ? 1 : 2
  const count = m.pieces * rounds
  const pitch = 112 / count
  const at = (n: number) => 50 + (n - (count - 1) / 2) * pitch
  const body = Array.from({ length: count }, (_, n) => {
    const piece = m.foods[n % m.pieces]
    return piece ? chunkSvg(piece.id, at(n), 50, Math.min(pitch * 1.3, 34), n % 2 ? 8 : -8) : ''
  })
  return moved('rotate(-40 50 50)', `${shade('<rect x="-14" y="47.500" width="128" height="5" rx="2.500" fill="#b98a55"/>')}${body.join('')}${finish(m, 'translate(-4 33) scale(1.08 .34)')}`)
}

function cob(m: Made): string {
  const kernels = [32, 41, 50, 59, 68].map((y, row) => Array.from({ length: 11 }, (_, i) => {
    const x = 14 + i * 7.2 + (row % 2) * 1.500
    return ((x - 50) / 42) ** 2 + ((y - 50) / 24) ** 2 > 0.92 ? '' : `<rect x="${x - 3.8}" y="${y - 4.6}" width="7.600" height="9.200" rx="3" fill="${(i * 7 + row * 5) % 6 ? '#ffd546' : '#c98a35'}"/>`
  }).join('')).join('')
  const holder = shade('<rect x="-12" y="46" width="24" height="8" rx="4" fill="#9a6238"/><rect x="88" y="46" width="24" height="8" rx="4" fill="#9a6238"/>')
  const on: Spot[][] = [[[26, 44, 10], [42, 60, 40], [62, 42, 80], [76, 56, 20]], [[34, 54, 0], [54, 62, 50], [70, 46, 30], [22, 56, 70]], [[46, 42, 60], [30, 40, 20], [66, 60, 0], [80, 48, 40]]]
  const butter = shade('<path d="M34 36q14-8 28 0 10 2 7 10 2 8-6 8-3 10-7 1-7 2-11 0-4 6-7-1-9-1-7-9-3-6 3-9z" fill="#fff0a6"/><path d="M42 33l14-3 5 10-15 4z" fill="#ffe27a"/>')
  return moved('translate(5 5) scale(.9) rotate(-28 50 50)', `${m.has('corn') ? `${holder}${shade('<ellipse cx="50" cy="50" rx="45" ry="26" fill="#d9951f"/>')}${kernels}` : ''}${m.has('butter') ? butter : ''}${m.fill('corn', 'butter').map((p, i) => strew(p, on[i]!, 16)).join('')}${finish(m, 'translate(-2 26) scale(1.04 .48)')}`)
}

function apple(m: Made): string {
  const body = shade(roast('<path d="M50 34C38 22 6 26 6 54c0 24 17 42 31 42 6 0 8-2 13-2s7 2 13 2c14 0 31-18 31-42 0-28-32-32-44-20z" fill="#d9402f"/><ellipse cx="50" cy="37" rx="28" ry="12" fill="#f7dfa4"/>')) + shade('<ellipse cx="50" cy="38" rx="21" ry="8" fill="#8a5426"/>') + `<path d="M16 54q2-10 8-14" fill="none" stroke="#f3978a" stroke-width="5" stroke-linecap="round"/>`
  const ice = m.has('ice') ? scoop(50, 24, 0.72) : ''
  const on: Spot[][] = [[[36, 30, -20], [64, 30, 20], [50, 22, 0]], [[50, 34, 10], [30, 36, 40], [70, 36, -40]], [[42, 18, -10], [60, 19, 20]]]
  return `${body}${m.has('nut') ? strew({ id: 'nut', grilled: false }, [[40, 35, 0], [60, 35, 60], [50, 31, 120]], 24) : ''}${ice}${m.fill('apple', 'nut', 'ice').map((p, i) => strew(p, on[i]!, 20)).join('')}${m.sauce ? moved('translate(18 40) scale(.64 .9)', drip(0, SAUCE_COLOR[m.sauce])) : ''}${m.spice ? sprinkle(m.spice, [[28, 58, 20], [44, 64, 80], [60, 58, 140], [74, 62, 40], [36, 74, 100], [56, 76, 10], [70, 76, 70]]) : ''}`
}

/** In der Schale gegrillt und aufgeklappt */
function banana(m: Made): string {
  const on: Spot[][] = [[[26, 47, 0], [50, 55, 40], [74, 47, 80]], [[38, 53, 20], [62, 53, 60], [16, 41, 0]], [[50, 44, 0], [32, 42, 50], [68, 42, 20]]]
  const boat = shade(roast('<path d="M-2 30q8 0 12 8 40 26 80 0 4-8 12-8 2 10-8 16-12 38-44 38T6 46Q-4 40-2 30z" fill="#f5cd35"/>')) + shade('<path d="M8 40q42 14 84 0-10 34-42 34T8 40z" fill="#fdeebb"/>') + '<path d="M20 48q30 12 60 0" fill="none" stroke="#e2c98a" stroke-width="2.500" stroke-linecap="round"/>' + marks('M24 76l8 6M46 80l8 2M70 80l6-6', 3)
  const chocolate = shade('<path d="M22 46q28 10 56 0 4 8-6 10-2 10-7 3-6 2-13 1-4 9-8 0-6 0-10-1-4 6-7-3-8-4-5-10z" fill="#6a3a20"/>') + cutSvg('chocolate', 42, 48, 20) + cutSvg('chocolate', 62, 48, 18, 30)
  return moved('rotate(-10 50 50)', `${boat}${m.has('chocolate') ? chocolate : ''}${m.fill('banana', 'chocolate').map((p, i) => strew(p, on[i]!, 22)).join('')}${finish(m, 'translate(8 25) scale(.84 .5)')}`)
}

function stuffed(m: Made): string {
  const half = shade(roast('<path d="M88 40q12-6 12 2t-10 8z" fill="#4c9a3c"/><path d="M84 28C70 16 30 14 14 30-4 48 0 74 18 84c18 8 50 6 64-2 14-12 14-42 2-54z" fill="#d83426"/>')) + shade('<path d="M80 34C66 24 34 22 20 36 8 48 10 66 22 74c16 7 42 6 54-1 12-10 12-30 4-39z" fill="#9c2219"/>')
  const rice = shade('<path d="M22 44q4-12 16-12 8-8 18-3 12-3 17 8 10 6 6 18 2 12-10 14-10 7-20 2-14 4-21-5-12-8-6-22z" fill="#fffdf6"/>') + spots('#ddd2b4', [[34, 42, 2.6], [48, 36, 2.6], [62, 42, 2.6], [40, 56, 2.6], [56, 58, 2.6], [70, 54, 2.6], [50, 48, 2.6]])
  const on: Spot[][] = [[[34, 42, 0], [58, 40, 60], [66, 58, 20], [44, 62, 100]], [[46, 46, 30], [70, 46, 0], [32, 56, 60]], [[56, 52, 10], [40, 34, 40], [54, 66, 80]]]
  return moved('rotate(-8 50 50)', `${half}${m.has('rice') ? rice : ''}${m.fill('pepper', 'rice', 'cheese').map((p, i) => strew(p, on[i]!, 20)).join('')}${m.has('cheese') ? strew({ id: 'cheese', grilled: false }, [[36, 46, 0], [56, 44, 50], [48, 58, 100], [66, 56, 20]], 26) : ''}${finish(m, 'translate(14 18) scale(.66 .62)')}`)
}

/** Stock mit Teig, dazu ein Schälchen mit Dip */
function stickbread(m: Made): string {
  const bread = `${shade('<rect x="-16" y="46" width="124" height="7" rx="3.500" fill="#8f623a"/>')}${shade(roast(`<g fill="#efbf78">${[88, 74, 60, 46, 32].map((x) => `<rect x="${x - 10}" y="30" width="20" height="40" rx="10" transform="rotate(16 ${x} 50)"/>`).join('')}</g>`))}${spots('#9a5a28', [[34, 40, 4], [48, 58, 4], [61, 41, 4], [75, 57, 4], [88, 42, 3.5]])}${m.spice ? sprinkle(m.spice, [[30, 52, 20], [44, 42, 80], [54, 54, 140], [66, 58, 40], [76, 42, 100], [88, 54, 10]]) : ''}`
  const color = m.sauce && SAUCE_COLOR[m.sauce]
  const bowl = `${shade('<ellipse cx="74" cy="70" rx="24" ry="13" fill="#35a1a8"/><path d="M50 71h48q-2 25-24 25T50 71z" fill="#35a1a8"/><ellipse cx="74" cy="70" rx="20" ry="9.500" fill="#1d7485"/>')}${color ? `${shade(`<ellipse cx="74" cy="71" rx="18.500" ry="8.200" fill="${color}"/>`)}<path d="M64 71q5-5 10 0t9-1" fill="none" stroke="${tint(color, -0.3)}" stroke-width="2" stroke-linecap="round"/>` : ''}`
  const on: Spot[][] = [[[12, 74, -20], [24, 80, 10]], [[34, 88, 20], [45, 86, 50]], [[11, 90, 0], [23, 90, 40]], [[38, 73, 0]]]
  return `${moved('translate(3 -8) rotate(-32 50 50) scale(.84)', bread)}${m.fill('stickbread').map((p, i) => strew(p, on[i]!, 19)).join('')}${bowl}`
}

const DISHES: Record<Exclude<RecipeId, 'burger' | 'sandwich' | 'smores'>, (made: Made) => string> = {
  pizza, hotdog, toast, taco, wrap, potato, platter, skewer, fruit: skewer,
  ribs, cob, chicken, doner, quesadilla, tarte, waffle, apple, banana, stuffed, salmon, stickbread,
}

/** `finished` zeigt das fertige Gericht, so wie es bestellt ist. */
export function dishSvg({ recipe, steps }: Order, finished = false): string {
  // Gewürz und Soße bestimmt das Kind, auf dem Bild fehlen sie deshalb
  const done = finished ? steps.filter((s) => s.id).map((s) => ({ ...s, used: s.id })) : steps.filter((s) => s.used)
  const of = (kind: Step['kind']) => done.find((s) => s.kind === kind)?.used
  const foods = done.filter((s) => s.kind === 'grill' || s.kind === 'fresh').map((s): Piece => ({ id: s.used as FoodId, grilled: s.kind === 'grill' }))
  const made: Made = {
    foods,
    has: (id) => foods.some((p) => p.id === id),
    fill: (...base) => foods.filter((p) => !base.includes(p.id)),
    spice: of('spice') as SpiceId | undefined,
    sauce: of('sauce') as SauceId | undefined,
    pieces: steps.filter((s) => s.kind === 'grill').length,
  }
  const body = recipe === 'free' || recipe === 'burger' || recipe === 'sandwich' || recipe === 'smores' ? tower(done) : foods.length ? DISHES[recipe](made) : ''
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`
}
