// Zeichnet ein Gericht aus den Schritten, die schon gemacht sind.
import { grilledSvg, itemSvg, topping, type ItemId } from '../../art/food.ts'
import { shade } from '../../art/shade.ts'
import type { Order, Step } from './logic.ts'

const place = (x: number, y: number, size: number) => `x="${x}" y="${y}" width="${size}" height="${size}"`
const isTopping = (s: Step) => s.kind === 'spice' || s.kind === 'sauce'

/** Der Burger wächst von unten nach oben: Höhe je Schicht und ihre Zeichnung mit Oberkante y */
const LAYERS: Partial<Record<ItemId, [height: number, draw: (y: number) => string]>> = {
  bunBottom: [16, (y) => `<path d="M11 ${y}h78v4a14 14 0 0 1-14 14H25a14 14 0 0 1-14-14z" fill="#dc9a4c"/>`],
  patty: [14, (y) => `<rect x="8" y="${y}" width="84" height="16" rx="8" fill="#8a4c2e"/>`],
  fish: [
    14,
    (y) => `<path d="M80 ${y + 8} 99 ${y - 1}v18z" fill="#3f8fc4"/><rect x="6" y="${y}" width="82" height="16" rx="8" fill="#6dbbe6"/>
      <circle cx="16" cy="${y + 7}" r="3.500" fill="#ffffff"/><circle cx="15" cy="${y + 7}" r="2" fill="#3b2a24"/>`,
  ],
  cheese: [6, (y) => `<path d="M9 ${y}h82v6l-10 9-11-8-12 11-13-10-12 8-12-9-12 5z" fill="#ffc93c"/>`],
  tomato: [8, (y) => `<rect x="10" y="${y}" width="39" height="10" rx="5" fill="#ea3d34"/><rect x="51" y="${y}" width="39" height="10" rx="5" fill="#ea3d34"/>`],
}

function burger(steps: Step[]): string {
  let y = 94
  return steps
    .map(({ used }) => {
      if (used === 'bunTop')
        return shade(`<path d="M9 ${y}c-3-24 14-34 41-34s44 10 41 34q-1 5-8 5H17q-7 0-8-5z" fill="#dc9a4c"/>
          <g fill="#fdf3d8">${[[30, -18], [48, -26], [66, -20], [40, -11], [58, -10], [76, -9]].map(([x, up]) => `<ellipse cx="${x}" cy="${y + up!}" rx="4" ry="2.500"/>`).join('')}</g>`)
      const layer = LAYERS[used!]
      if (!layer) return `<g transform="translate(5 ${y - 14}) scale(.9 .3)">${topping(used!)}</g>`
      y -= layer[0]
      return shade(layer[1](y))
    })
    .join('')
}

const SPOTS = [[[28, 24], [60, 34], [36, 58]], [[48, 18], [22, 42], [58, 58]], [[44, 40], [64, 20], [20, 60]]]
const CHEESE = shade('<g fill="#ffd44d"><circle cx="34" cy="36" r="11"/><circle cx="62" cy="32" r="9"/><circle cx="50" cy="54" r="12"/><circle cx="70" cy="58" r="9"/><circle cx="32" cy="64" r="9"/></g>')

function pizza(steps: Step[]): string {
  let toppings = 0
  return steps
    .map(({ used, ...step }) => {
      if (isTopping(step as Step)) return topping(used!)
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
      if (isTopping(step as Step)) return topping(used!)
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
    if (isTopping(step as Step)) return `<g transform="translate(9 11) scale(.82 .48)">${topping(used!)}</g>`
    const [up, xs] = [[20, [8, 34, 60]], [12, [21, 47]], [27, [0, 70]]][row++] as [number, number[]]
    return xs.map((x) => itemSvg(used!, place(x + 2, up, 29))).join('')
  })
  return `${shell(76, '#c9953a')}${filling.join('')}${shell(90, '#f5cf6d')}`
}

/** Ein großes Teil auf Salat, davor die Beilagen */
function platter(steps: Step[], pieces: number): string {
  const left = 50 - ((pieces - 1) * 32) / 2
  let i = 0
  const leaf = shade('<path d="M8 40q-8-22 14-24 10-14 28-8 18-8 28 6 22 0 16 22 8 18-12 24-14 16-32 8-20 8-30-8-20-4-12-20z" fill="#6fbf4f"/>')
  const body = steps.map(({ used, ...step }) => {
    if (isTopping(step as Step)) return `<g transform="translate(15 5) scale(.7)">${topping(used!)}</g>`
    const at = i++
    return at ? grilledSvg(used!, place(left + (at - 1) * 32 - 2, 61, 36)) : grilledSvg(used!, place(13, -4, 74))
  })
  return leaf + body.join('')
}

function hotdog(steps: Step[]): string {
  const along = (draw: (x: number) => string) => shade([22, 40, 58, 76].map(draw).join(''))
  return steps
    .map(({ used, ...step }) => {
      const turned = (body: string) => `<g transform="rotate(-24 50 50)">${body}</g>`
      if (isTopping(step as Step)) return turned(topping(used!))
      if (used === 'cheese') return turned(along((x) => `<path d="M${x - 9} 34h17l-6 26z" fill="#ffc93c"/>`))
      if (used === 'tomato') return turned(along((x) => `<circle cx="${x + 2}" cy="64" r="8" fill="#ea3d34"/>`))
      return (step.kind === 'grill' ? grilledSvg : itemSvg)(used!, place(0, 0, 100))
    })
    .join('')
}

function skewer(steps: Step[], pieces: number): string {
  const pitch = Math.min(88 / pieces, 38)
  const size = pitch * 1.25
  const start = 50 - (pieces * pitch + size - pitch) / 2
  let i = 0
  const body = steps.map(({ used, ...step }) =>
    isTopping(step as Step)
      ? `<g transform="translate(8 34) scale(.86 .32)">${topping(used!)}</g>`
      : grilledSvg(used!, place(start + pitch * i++, 50 - size / 2, size)),
  )
  return `<g transform="rotate(-14 50 50)">${shade('<rect x="0" y="47" width="100" height="6" rx="3" fill="#b98a55"/>')}${body.join('')}</g>`
}

/** `finished` zeigt das fertige Gericht, so wie es bestellt ist. */
export function dishSvg({ recipe, steps }: Order, finished = false): string {
  const done = finished ? steps.map((s) => ({ ...s, used: s.id })) : steps.filter((s) => s.used)
  const pieces = steps.filter((s) => s.kind === 'grill').length
  const body = {
    burger: () => burger(done),
    pizza: () => pizza(done),
    hotdog: () => hotdog(done),
    toast: () => toast(done),
    taco: () => taco(done),
    platter: () => platter(done, pieces),
    skewer: () => skewer(done, pieces),
    free: () => done.map((s) => (isTopping(s) ? topping(s.used!) : grilledSvg(s.used!, place(0, 0, 100)))).join(''),
  }[recipe]()
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`
}
