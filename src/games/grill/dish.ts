// Zeichnet ein Gericht aus den Schritten, die schon gemacht sind.
import { grilledSvg, itemSvg, topping, type ItemId } from '../../art/food.ts'
import { shade } from '../../art/shade.ts'
import type { Order, Step } from './logic.ts'

const place = (x: number, y: number, size: number) => `x="${x}" y="${y}" width="${size}" height="${size}"`
const isTopping = (s: Pick<Step, 'kind'>) => s.kind === 'spice' || s.kind === 'sauce'

const bunTop = (y: number) => `<path d="M9 ${y}c-3-24 14-34 41-34s44 10 41 34q-1 5-8 5H17q-7 0-8-5z" fill="#dc9a4c"/>
  <g fill="#fdf3d8">${[[30, -18], [48, -26], [66, -20], [40, -11], [58, -10], [76, -9]].map(([x, up]) => `<ellipse cx="${x}" cy="${y + up!}" rx="4" ry="2.500"/>`).join('')}</g>`
const slab = (y: number, height: number, color: string, crust: string) =>
  `<rect x="7" y="${y}" width="86" height="${height}" rx="6" fill="${crust}"/><rect x="11" y="${y + 2}" width="78" height="${height - 5}" rx="4" fill="${color}"/>`

/** Von der Seite gestapelt, von unten nach oben: Höhe je Schicht und ihre Zeichnung mit Oberkante y. Alles andere liegt als drei kleine Bilder da. */
const LAYERS: Partial<Record<ItemId, [height: number, draw: (y: number) => string]>> = {
  bunBottom: [16, (y) => `<path d="M11 ${y}h78v4a14 14 0 0 1-14 14H25a14 14 0 0 1-14-14z" fill="#dc9a4c"/>`],
  bunTop: [34, (y) => bunTop(y + 34)],
  bread: [14, (y) => slab(y, 15, '#f8dfae', '#c98240')],
  breadTop: [15, (y) => slab(y, 16, '#f3cf92', '#b9722f')],
  cookie: [12, (y) => slab(y, 13, '#e0a558', '#a86f34')],
  cookieTop: [13, (y) => slab(y, 14, '#e0a558', '#a86f34')],
  marshmallow: [20, (y) => `<path d="M14 ${y + 4}q0-4 8-4h56q8 0 8 4l3 12q-4 9-11 5-6 8-13 1-8 6-15-1-8 6-14 0-9 6-14-1-9 3-11-4z" fill="#fff4f8"/>`],
  patty: [14, (y) => `<rect x="8" y="${y}" width="84" height="16" rx="8" fill="#8a4c2e"/>`],
  sausage: [13, (y) => `<rect x="3" y="${y}" width="94" height="14" rx="7" fill="#d0663d"/>`],
  fish: [
    14,
    (y) => `<path d="M80 ${y + 8} 99 ${y - 1}v18z" fill="#3f8fc4"/><rect x="6" y="${y}" width="82" height="16" rx="8" fill="#6dbbe6"/>
      <circle cx="16" cy="${y + 7}" r="3.500" fill="#ffffff"/><circle cx="15" cy="${y + 7}" r="2" fill="#3b2a24"/>`,
  ],
  cheese: [6, (y) => `<path d="M9 ${y}h82v6l-10 9-11-8-12 11-13-10-12 8-12-9-12 5z" fill="#ffc93c"/>`],
  tomato: [8, (y) => `<rect x="10" y="${y}" width="39" height="10" rx="5" fill="#ea3d34"/><rect x="51" y="${y}" width="39" height="10" rx="5" fill="#ea3d34"/>`],
  salad: [7, (y) => `<path d="M5 ${y + 2}q8-6 15 0 7-5 15 0 7-5 15 0 7-5 15 0 7-5 15 0 8-6 15 0 0 9-8 7-7 7-14 0-7 7-15 0-7 7-15 0-7 7-14 0-7 7-14 0-9 2-10-7z" fill="#6cc04a"/>`],
  onion: [6, (y) => `<rect x="12" y="${y}" width="36" height="8" rx="4" fill="#b46bc0"/><rect x="52" y="${y}" width="36" height="8" rx="4" fill="#b46bc0"/><path d="M18 ${y + 3}h24M58 ${y + 3}h24" stroke="#f8eefa" stroke-width="3" stroke-linecap="round"/>`],
}

function tower(steps: Step[]): string {
  let y = 96
  const layers = steps.map(({ kind, used }) => {
    const layer = LAYERS[used!]
    // Eigene Höhe, sonst verschwindet die Wahl des Kindes unter der nächsten Schicht
    if (isTopping({ kind })) {
      y -= 7
      return `<g transform="translate(-12 ${y - 6}) scale(1.25 .3)">${topping(used!)}</g>`
    }
    y -= layer ? layer[0] : 17
    return layer ? shade(layer[1](y)) : [10, 38, 66].map((x) => (kind === 'grill' ? grilledSvg : itemSvg)(used!, place(x, y - 4, 25))).join('')
  })
  // Hohe Türme werden kleiner gezeichnet, damit alles ins Bild passt
  const scale = Math.min(1, 92 / (96 - y))
  return `<g transform="translate(${50 - 50 * scale} ${96 - 96 * scale}) scale(${scale})">${layers.join('')}</g>`
}

const SPOTS = [[[28, 24], [60, 34], [36, 58]], [[48, 18], [22, 42], [58, 58]], [[44, 40], [64, 20], [20, 60]]]
const CHEESE = shade('<g fill="#ffd44d"><circle cx="34" cy="36" r="11"/><circle cx="62" cy="32" r="9"/><circle cx="50" cy="54" r="12"/><circle cx="70" cy="58" r="9"/><circle cx="32" cy="64" r="9"/></g>')

function pizza(steps: Step[]): string {
  let toppings = 0
  return steps
    .map(({ used, ...step }) => {
      if (isTopping(step)) return topping(used!)
      if (used === 'dough') return grilledSvg(used, place(0, 0, 100))
      if (used === 'cheese') return CHEESE
      return SPOTS[toppings++]!.map(([x, y]) => itemSvg(used!, place(x! - 4, y! - 4, 25))).join('')
    })
    .join('')
}

/** Von oben wie die Pizza, nur eckig und mit einer Scheibe Käse */
function toast(steps: Step[]): string {
  let toppings = 0
  return steps
    .map(({ used, ...step }) => {
      if (isTopping(step)) return topping(used!)
      if (used === 'bread') return grilledSvg(used, place(0, 0, 100))
      if (used === 'cheese') return shade('<path d="M24 30h52v38l-6 10-7-9-9 7-8-7-10 9-6-9-6 3z" fill="#ffc93c"/>')
      return SPOTS[toppings++]!.map(([x, y]) => itemSvg(used!, place(x! - 3, y! + 2, 23))).join('')
    })
    .join('')
}

/** Zusammengeklappter Fladen, die Füllung schaut oben heraus */
function taco(steps: Step[]): string {
  const shell = (y: number, color: string) => shade(`<path d="M4 ${y}C6 ${y - 62} 94 ${y - 62} 96 ${y}q0 6-7 6H11q-7 0-7-6z" fill="${color}"/>`)
  let row = 0
  const filling = steps.map(({ used, ...step }) => {
    if (used === 'tortilla') return ''
    if (isTopping(step)) return `<g transform="translate(9 11) scale(.82 .48)">${topping(used!)}</g>`
    const [up, xs] = [[20, [8, 34, 60]], [15, [21, 47]], [27, [0, 70]]][row++ % 3] as [number, number[]]
    return xs.map((x) => itemSvg(used!, place(x + 2, up, 29))).join('')
  })
  return `${shell(76, '#c9953a')}${filling.join('')}${shell(90, '#f5cf6d')}`
}

/** Ein großes Teil auf Salat, davor die Beilagen */
function platter(steps: Step[], pieces: number): string {
  const wide = Math.min(32, 96 / Math.max(1, pieces - 1))
  const left = 50 - ((pieces - 1) * wide) / 2
  let i = 0
  const leaf = `<g transform="translate(-4 -2) scale(1.08 .82)">${shade('<path d="M8 40q-8-22 14-24 10-14 28-8 18-8 28 6 22 0 16 22 8 18-12 24-14 16-32 8-20 8-30-8-20-4-12-20z" fill="#6fbf4f"/>')}</g>`
  const body = steps.map(({ used, ...step }) => {
    if (isTopping(step)) return `<g transform="translate(15 5) scale(.7)">${topping(used!)}</g>`
    if (used === 'salad') return leaf
    const at = i++
    return at ? grilledSvg(used!, place(left + (at - 1) * wide - 2, 61, wide + 4)) : grilledSvg(used!, place(13, -4, 74))
  })
  return body.join('')
}

function hotdog(steps: Step[]): string {
  const along = (draw: (x: number) => string) => shade([22, 40, 58, 76].map(draw).join(''))
  return steps
    .map(({ used, ...step }) => {
      const turned = (body: string) => `<g transform="rotate(-24 50 50)">${body}</g>`
      if (isTopping(step)) return turned(topping(used!))
      if (used === 'salad') return turned(along((x) => `<path d="M${x - 10} 38q5-8 10 0 5-8 10 0-2 9-10 9t-10-9z" fill="#6cc04a"/>`))
      if (used === 'onion') return turned(along((x) => `<circle cx="${x - 6}" cy="50" r="6" fill="none" stroke="#b46bc0" stroke-width="4"/>`))
      if (used === 'cheese') return turned(along((x) => `<path d="M${x - 9} 34h17l-6 26z" fill="#ffc93c"/>`))
      if (used === 'tomato') return turned(along((x) => `<circle cx="${x + 2}" cy="64" r="8" fill="#ea3d34"/>`))
      return (step.kind === 'grill' ? grilledSvg : itemSvg)(used!, place(0, 0, 100))
    })
    .join('')
}

function skewer(steps: Step[], pieces: number): string {
  // Schräg passt mehr auf den Spieß
  const pitch = Math.min(108 / pieces, 38)
  const size = pitch * 1.25
  const start = 50 - (pieces * pitch + size - pitch) / 2
  let i = 0
  const body = steps.map(({ used, ...step }) =>
    isTopping(step)
      ? `<g transform="translate(-4 34) scale(1.08 .32)">${topping(used!)}</g>`
      : grilledSvg(used!, place(start + pitch * i++, 50 - size / 2, size)),
  )
  return `<g transform="rotate(-38 50 50)">${shade('<rect x="-12" y="47" width="124" height="6" rx="3" fill="#b98a55"/>')}${body.join('')}</g>`
}

/** Schräg angeschnittene Rolle, die Füllung schaut oben heraus */
function wrap(steps: Step[]): string {
  let i = 0
  const filling = steps.map(({ kind, used }) => {
    if (used === 'tortilla') return ''
    if (isTopping({ kind })) return `<g transform="translate(25 12) scale(.5 .3)">${topping(used!)}</g>`
    const [x, y, size] = [[22, 4, 54], [16, 2, 40], [44, 0, 40], [30, -4, 38], [30, 10, 36]][i++ % 5]!
    return (kind === 'grill' ? grilledSvg : itemSvg)(used!, place(x!, y!, size!))
  })
  return `<g transform="rotate(9 50 50)">${shade('<path d="M20 34q30-16 60 0v18H20z" fill="#c9953a"/>')}${filling.join('')}${shade('<path d="M18 40q32 18 64 0l-8 52q-24 10-48 0z" fill="#f5cf6d"/><path d="M82 40 52 95q-14 1-26-3l-2-14z" fill="#fbe09a"/>')}<g fill="#c98a35"><circle cx="34" cy="62" r="3"/><circle cx="60" cy="58" r="3"/><circle cx="68" cy="76" r="3"/></g></g>`
}

/** Aufgeschnitten, die Füllung liegt im Spalt */
function potato(steps: Step[]): string {
  let i = 0
  return steps
    .map(({ kind, used }) => {
      if (used === 'potato')
        return shade('<path d="M4 62c0-24 18-34 46-34s46 10 46 34-20 32-46 32S4 86 4 62z" fill="#b9813c"/><path d="M14 52q36-26 72 0-6 24-36 24T14 52z" fill="#ffe9a8"/>') + '<path d="M22 84l10 4M60 90l14-4M44 91h8" stroke="#43200f" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>'
      if (isTopping({ kind })) return `<g transform="translate(22 26) scale(.56 .42)">${topping(used!)}</g>`
      const at = i++
      return [[16, 26], [38, 20], [60, 26]].map(([x, y]) => itemSvg(used!, place(x! + (at % 2) * 10 - 2, y! + (at % 3) * 7, 22))).join('')
    })
    .join('')
}

/** `finished` zeigt das fertige Gericht, so wie es bestellt ist. */
export function dishSvg({ recipe, steps }: Order, finished = false): string {
  // Gewürz und Soße bestimmt das Kind, auf dem Bild fehlen sie deshalb
  const done = finished ? steps.filter((s) => s.id).map((s) => ({ ...s, used: s.id })) : steps.filter((s) => s.used)
  const pieces = steps.filter((s) => s.kind === 'grill').length
  const body = {
    burger: () => tower(done),
    sandwich: () => tower(done),
    smores: () => tower(done),
    free: () => tower(done),
    pizza: () => pizza(done),
    hotdog: () => hotdog(done),
    toast: () => toast(done),
    taco: () => taco(done),
    wrap: () => wrap(done),
    potato: () => potato(done),
    platter: () => platter(done, pieces),
    skewer: () => skewer(done, pieces),
    fruit: () => skewer(done, pieces),
  }[recipe]()
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`
}
