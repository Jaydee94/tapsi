// Zutaten, Formen und Werkzeuge der Backstube, viewBox 0 0 100 100
import { animalSvg } from './animals.ts'
import { toy } from './scene.ts'
import { shade, tint } from './shade.ts'
import type { IngredientId, ShapeId } from '../games/bakery/logic.ts'

const svg = (body: string, attrs = '') => `<svg viewBox="0 0 100 100" aria-hidden="true" ${attrs}>${body}</svg>`

const bag = (color: string, sign: string) =>
  `<path d="M22 22h56l6 66a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="${color}"/><path d="M20 10q30-9 60 0l-2 16q-28 9-56 0z" fill="${tint(color, -0.18)}"/>${sign}`
const heap = (color: string) => `<path d="M6 88C14 50 34 34 50 34s36 16 44 54q-44 16-88 0z" fill="${color}"/>`
const puddle = (color: string) => `<ellipse cx="50" cy="78" rx="46" ry="16" fill="${color}"/>`

/** `drop`: So sieht es in der Schüssel aus. */
const INGREDIENTS: Record<IngredientId, { name: string; svg: string; drop: string }> = {
  flour: {
    name: 'Mehl',
    svg: bag('#f1dcb4', '<g fill="#d99a2b"><ellipse cx="50" cy="48" rx="5" ry="9"/><ellipse cx="39" cy="58" rx="5" ry="9" transform="rotate(-35 39 58)"/><ellipse cx="61" cy="58" rx="5" ry="9" transform="rotate(35 61 58)"/><ellipse cx="39" cy="73" rx="5" ry="9" transform="rotate(-35 39 73)"/><ellipse cx="61" cy="73" rx="5" ry="9" transform="rotate(35 61 73)"/></g><path d="M50 52v36" stroke="#b97a1c" stroke-width="4" stroke-linecap="round"/>'),
    drop: heap('#fffaf0'),
  },
  sugar: {
    name: 'Zucker',
    svg: `<path d="M18 40h64l-5 48a8 8 0 0 1-8 7H31a8 8 0 0 1-8-7z" fill="#f08fb0"/><g fill="#ffffff" stroke="#9fb0c8" stroke-width="2"><rect x="24" y="18" width="24" height="24" rx="4" transform="rotate(-10 36 30)"/><rect x="51" y="16" width="24" height="24" rx="4" transform="rotate(12 63 28)"/><rect x="38" y="4" width="22" height="22" rx="4"/></g><path d="M16 38h68v10H16z" fill="#d96a90"/>`,
    drop: `<g fill="#ffffff" stroke="#9fb0c8" stroke-width="2"><rect x="14" y="58" width="28" height="28" rx="4"/><rect x="46" y="54" width="28" height="28" rx="4" transform="rotate(14 60 68)"/></g>`,
  },
  egg: {
    name: 'Ei',
    svg: '<path d="M50 5c22 0 35 32 35 54 0 21-15 36-35 36S15 80 15 59C15 37 28 5 50 5z" fill="#f6d9b8"/>',
    drop: '<path d="M8 78q6-20 30-18 34-8 50 10 10 18-20 22-54 6-60-14z" fill="#fdfbf4"/><circle cx="50" cy="70" r="17" fill="#ffb21f"/>',
  },
  milk: {
    name: 'Milch',
    svg: '<path d="M34 6h32v18c8 6 12 14 12 24v38a9 9 0 0 1-9 9H31a9 9 0 0 1-9-9V48c0-10 4-18 12-24z" fill="#fbfdff"/><rect x="30" y="3" width="40" height="13" rx="5" fill="#4f8fd6"/><path d="M22 56h56v24H22z" fill="#4f8fd6"/><path d="M50 58c6 8 8 10 8 14a8 8 0 0 1-16 0c0-4 2-6 8-14z" fill="#ffffff"/>',
    drop: puddle('#ffffff'),
  },
  butter: {
    name: 'Butter',
    svg: '<path d="M6 74h88l-8 14H14z" fill="#7fa6d6"/><path d="M14 46 34 30h54v28L68 74H14z" fill="#ffd95a"/><path d="M14 46h54v28H14z" fill="#f7c22f"/><path d="M32 46v28M50 46v28" stroke="#d99a12" stroke-width="3"/>',
    drop: '<path d="M22 56 36 44h40v24L62 82H22z" fill="#ffd95a"/><path d="M22 56h40v26H22z" fill="#f7c22f"/>',
  },
  water: {
    name: 'Wasser',
    svg: '<path d="M24 20h52l8 66a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9z" fill="#dff1fb"/><path d="M78 36q18 2 16 22t-14 20" fill="none" stroke="#9cc3dc" stroke-width="8"/><path d="M21 46q14-8 28 0t30 0l5 40a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9z" fill="#4db3ea"/><path d="M20 12 30 26h40l6-6z" fill="#cbe4f2"/>',
    drop: puddle('#6cc3f0'),
  },
  yeast: {
    name: 'Hefe',
    svg: '<rect x="12" y="30" width="76" height="54" rx="9" fill="#b98a5c"/><rect x="12" y="24" width="76" height="50" rx="9" fill="#e3c39a"/><g fill="#a5774a"><circle cx="32" cy="42" r="6"/><circle cx="52" cy="54" r="7"/><circle cx="70" cy="40" r="5"/><circle cx="30" cy="60" r="4"/><circle cx="72" cy="60" r="5"/></g>',
    drop: '<rect x="24" y="48" width="48" height="36" rx="8" fill="#d8b486"/><g fill="#a5774a"><circle cx="40" cy="60" r="4"/><circle cx="58" cy="68" r="5"/></g>',
  },
  salt: {
    name: 'Salz',
    svg: '<path d="M26 34h48l6 52a8 8 0 0 1-8 9H28a8 8 0 0 1-8-9z" fill="#eef3fa"/><path d="M26 34c0-18 10-28 24-28s24 10 24 28z" fill="#8f9bb0"/><g fill="#ffffff" stroke="#7d8ca3" stroke-width="2.500"><rect x="33" y="50" width="13" height="13"/><rect x="54" y="54" width="13" height="13"/><rect x="42" y="72" width="13" height="13"/></g>',
    drop: '<g fill="#ffffff" stroke="#7d8ca3" stroke-width="3"><rect x="24" y="66" width="13" height="13"/><rect x="44" y="58" width="13" height="13"/><rect x="62" y="68" width="13" height="13"/></g>',
  },
}
export const ingredientName = (id: IngredientId) => INGREDIENTS[id].name
export const ingredientSvg = (id: IngredientId, attrs = '') => svg(shade(INGREDIENTS[id].svg), attrs)
export const dropSvg = (id: IngredientId, attrs = '') => svg(shade(INGREDIENTS[id].drop), attrs)
/** Beim ersten Tipp bekommt das Ei einen Riss. */
export const crackedEgg = svg(shade(INGREDIENTS.egg.svg) + '<path d="M17 52l14-10 10 14 13-15 12 14 17-9" fill="none" stroke="#5a3418" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>')

// --- Gebäck. `stroke`: Der Umriss ist eine dicke Linie statt einer Fläche.

interface Shape {
  name: string
  d: string
  stroke?: number
  color: string
  /** Rand, den die Glasur frei lässt */
  rim?: boolean
}
const COOKIE = { color: '#e8b56c', rim: true }
const MUFFIN = {
  color: '#d99a50',
  d: 'M16 62C2 58 4 38 20 36 20 20 34 10 50 12 66 8 82 20 80 36 96 38 98 58 84 62z',
}
const petals = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * 2 * Math.PI
  return `A15 15 0 1 1 ${(50 + 27 * Math.cos(a + Math.PI / 3)).toFixed(1)} ${(50 + 27 * Math.sin(a + Math.PI / 3)).toFixed(1)}`
}).join('')

export const SHAPES: Record<ShapeId, Shape> = {
  star: { ...COOKIE, name: 'Stern', d: 'M50 6 63 35 94 38 70 58 78 90 50 73 22 90 30 58 6 38 37 35z' },
  heart: { ...COOKIE, name: 'Herz', d: 'M50 90C18 66 5 48 7 30 10 12 36 6 50 26 64 6 90 12 93 30 95 48 82 66 50 90z' },
  moon: { ...COOKIE, name: 'Mond', d: 'M62 7A44 44 0 1 0 92 68 38 38 0 0 1 62 7z' },
  flower: { ...COOKIE, name: 'Blume', d: `M77 50${petals}z` },
  tree: { ...COOKIE, name: 'Tannenbaum', d: 'M50 5 74 34H66L84 58H73L92 82H59V95H41V82H8L27 58H16L34 34H26z' },
  cat: { ...COOKIE, name: 'Katze', d: 'M13 8 37 23Q50 19 63 23L87 8 89 50C91 78 72 93 50 93S9 78 11 50z' },
  rabbit: { ...COOKIE, name: 'Hase', d: 'M31 48C17 26 18 5 29 5S43 22 45 42Q50 41 55 42C57 22 60 5 71 5S83 26 69 48C86 60 84 94 50 94S14 60 31 48z' },
  fish: { ...COOKIE, name: 'Fisch', d: 'M6 50C20 20 54 16 72 40L94 22V78L72 60C54 84 20 80 6 50z' },
  paw: { ...COOKIE, name: 'Pfote', d: 'M24 62A15 15 0 1 1 23 34 15 15 0 1 1 50 22 15 15 0 1 1 77 34 15 15 0 1 1 76 62C86 80 72 94 50 94S14 80 24 62z' },
  car: { ...COOKIE, name: 'Auto', d: 'M5 70V54Q5 46 17 44L29 27Q32 22 39 22H61Q68 22 72 28L82 44Q95 46 95 57V70H86A12 12 0 0 1 62 70H38A12 12 0 0 1 14 70z' },
  rocket: { ...COOKIE, name: 'Rakete', d: 'M50 4C68 18 74 38 71 58L90 78V93L65 82H35L10 93V78L29 58C26 38 32 18 50 4z' },
  train: { ...COOKIE, name: 'Zug', d: 'M6 74V16H46V40H60V20H78V40Q94 42 94 58V74H88A12 12 0 0 1 64 74H60A12 12 0 0 1 36 74H32A12 12 0 0 1 8 74z' },
  longneck: { ...COOKIE, name: 'Langhals-Dino', d: 'M5 74C16 72 18 58 30 50 42 42 54 44 61 38 69 30 63 12 78 8 92 5 98 16 94 25L82 29C84 46 82 56 77 66V92H63V76H45V92H31V74C23 80 12 82 5 74z' },
  trex: { ...COOKIE, name: 'T-Rex', d: 'M50 8H84Q95 10 93 26 90 37 73 37L71 45 84 50 82 58 69 56C69 66 66 72 63 77L68 93H47L45 82C32 80 16 78 5 60 20 64 32 57 38 46 44 32 38 12 50 8z' },
  stego: { ...COOKIE, name: 'Stachel-Dino', d: 'M4 72C14 68 16 60 21 54L20 36 34 41 40 22 53 36 66 22 70 41 82 38 82 54C93 55 98 62 95 71L80 74V90H66V77H42V90H28V76C19 78 9 78 4 72z' },
  dots: { ...MUFFIN, name: 'Förmchen mit Punkten' },
  stripes: { ...MUFFIN, name: 'Förmchen mit Streifen' },
  hearts: { ...MUFFIN, name: 'Förmchen mit Herzen' },
  zigzag: { ...MUFFIN, name: 'Förmchen mit Zacken' },
  loaf: { color: '#cf8a43', name: 'Brot', d: 'M4 56C4 30 24 22 50 22S96 30 96 56 78 82 50 82 4 80 4 56z' },
  pretzel: { color: '#c67a35', name: 'Brezel', stroke: 14, d: 'M22 84 58 46C74 22 96 38 88 60 80 80 20 80 12 60 4 38 26 22 42 46L78 84' },
  cake: { color: '#eab766', name: 'Torte', d: 'M8 40A42 14 0 0 1 92 40V76A42 14 0 0 1 8 76z' },
}

const CASE_ART: Partial<Record<ShapeId, [color: string, pattern: string]>> = {
  dots: ['#5aa2f0', '<g fill="#ffffff"><circle cx="32" cy="70" r="4"/><circle cx="50" cy="74" r="4"/><circle cx="68" cy="70" r="4"/><circle cx="40" cy="86" r="4"/><circle cx="60" cy="86" r="4"/></g>'],
  stripes: ['#ef6f6c', '<path d="M30 60l5 34M43 60l2 36M57 60l-2 36M70 60l-5 34" stroke="#ffffff" stroke-width="5"/>'],
  hearts: ['#b77be0', '<g fill="#ffffff"><path d="M34 82c-8-6-10-9-8-13 2-3 6-3 8 1 2-4 6-4 8-1 2 4 0 7-8 13z"/><path d="M66 82c-8-6-10-9-8-13 2-3 6-3 8 1 2-4 6-4 8-1 2 4 0 7-8 13z"/><path d="M50 94c-6-5-8-7-6-10 2-2 5-2 6 1 1-3 4-3 6-1 2 3 0 5-6 10z"/></g>'],
  zigzag: ['#4fb36a', '<path d="M20 74l10-9 10 9 10-9 10 9 10-9 10 9M24 88l9-8 9 8 8-8 8 8 9-8 9 8" fill="none" stroke="#ffffff" stroke-width="4"/>'],
}
/** Papierförmchen, liegt über dem unteren Rand des Muffins */
export const caseArt = (id: ShapeId) => {
  const art = CASE_ART[id]
  return art ? `${shade(`<path d="M14 56q9 6 18 0 9 6 18 0 9 6 18 0 9 6 18 0L76 94q-26 6-52 0z" fill="${art[0]}"/>`)}${art[1]}` : ''
}
export const caseSvg = (id: ShapeId) => svg(`<g transform="translate(0 -24)"><ellipse cx="50" cy="57" rx="36" ry="9" fill="${tint(CASE_ART[id]![0], -0.35)}"/>${caseArt(id)}</g>`)

const outline = (s: Shape, paint: string, attrs = '') =>
  s.stroke
    ? `<path d="${s.d}" fill="none" stroke="${paint}" stroke-width="${s.stroke}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`
    : `<path d="${s.d}" fill="${paint}" stroke="${paint}" stroke-width="5" stroke-linejoin="round" ${attrs}/>`

/** Schatten und Kante unter dem Gebäck */
export const underArt = (id: ShapeId) => {
  const s = SHAPES[id]
  if (s.d === MUFFIN.d) return ''
  if (id === 'cake') return shade('<ellipse cx="50" cy="84" rx="49" ry="14" fill="#b9c7da"/><ellipse cx="50" cy="80" rx="49" ry="14" fill="#f3f7fc"/>')
  return outline(s, '#2d1432', 'transform="translate(0 7)" opacity=".2"') + outline(s, tint(s.color, -0.35), 'transform="translate(0 3.500)"')
}
/** Licht und Schatten über Teig und Glasur, macht beides plastisch */
export const glossArt = (id: ShapeId) =>
  `<defs><linearGradient id="gloss" gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="62" y2="100"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#2d1432" stop-opacity="0"/><stop offset="1" stop-color="#2d1432" stop-opacity=".34"/></linearGradient></defs>
  ${outline(SHAPES[id], 'url(#gloss)')}${id === 'cake' ? '<path d="M8 40A42 14 0 0 0 92 40" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.500"/><ellipse cx="50" cy="40" rx="41" ry="13" fill="#fff" opacity=".16"/>' : ''}`

/** Gebäck als festes Bild, für Kacheln und Karten */
export const pastrySvg = (id: ShapeId, extra = '', color = SHAPES[id].color) =>
  svg(underArt(id) + outline(SHAPES[id], color) + glossArt(id) + extra + caseArt(id))

/** Ausstecher aus Blech */
export const cutterSvg = (id: ShapeId) => {
  const line = (color: string, width: number, y = 0) => `<path d="${SHAPES[id].d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" transform="translate(5 ${5 + y}) scale(.9)"/>`
  return svg(line('#4d5a70', 11, 5) + line('#8795ab', 11) + line('#dfe7f2', 5, -1))
}

// --- Verzieren

export type ToolKind = 'icing' | 'sprinkle' | 'knife' | 'topping'
export interface Tool {
  id: string
  name: string
  kind: ToolKind
  color?: string
  svg: string
}

const pipingBag = (color: string, sign: string) =>
  `<path d="M14 20Q50 2 86 20L62 74H38z" fill="${color}"/><path d="M38 72h24l-7 22H45z" fill="#aab6c8"/><path d="M14 20Q50 34 86 20" fill="none" stroke="#2d1432" stroke-opacity=".25" stroke-width="4"/>
  <circle cx="50" cy="44" r="15" fill="#fff8e7"/><g transform="translate(50 44)">${sign}</g>`
const tool = (kind: ToolKind, id: string, name: string, body: string, color?: string): Tool => ({ id, name, kind, color, svg: svg(shade(body)) })
const icing = (id: string, name: string, color: string, sign: string) => tool('icing', id, name, pipingBag(color, sign), color)

const CHERRY = '<path d="M50 40Q54 18 76 8" fill="none" stroke="#4c7a2c" stroke-width="6" stroke-linecap="round"/><path d="M58 20q22-14 32 2-18 12-32-2z" fill="#5fae4a"/><circle cx="48" cy="64" r="29" fill="#dc2540"/>'
const BERRY = '<path d="M50 94C24 80 10 56 18 38q32-18 64 0c8 18-6 42-32 56z" fill="#ee3b4b"/><path d="M50 40 28 44l8-16-14-8 20-2 8-14 8 14 20 2-14 8 8 16z" fill="#4c9a3c"/><g fill="#ffe08a"><ellipse cx="36" cy="54" rx="2.500" ry="4"/><ellipse cx="50" cy="60" rx="2.500" ry="4"/><ellipse cx="64" cy="54" rx="2.500" ry="4"/><ellipse cx="43" cy="72" rx="2.500" ry="4"/><ellipse cx="57" cy="72" rx="2.500" ry="4"/></g>'
const CHOC = '<rect x="12" y="16" width="76" height="72" rx="10" fill="#4a2616"/><rect x="12" y="10" width="76" height="72" rx="10" fill="#7a4326"/><g fill="#945532"><rect x="20" y="18" width="27" height="25" rx="5"/><rect x="53" y="18" width="27" height="25" rx="5"/><rect x="20" y="49" width="27" height="25" rx="5"/><rect x="53" y="49" width="27" height="25" rx="5"/></g>'.replace('', '')
const EYE = '<circle cx="50" cy="50" r="42" fill="#ffffff"/><circle cx="54" cy="54" r="24" fill="#2f2320"/><circle cx="46" cy="44" r="9" fill="#fff"/>'
const MOUTH = '<path d="M8 32q42 22 84 0c2 30-16 52-42 52S6 62 8 32z" fill="#b3243c"/><path d="M26 70q24-22 48 0-10 13-24 13t-24-13z" fill="#ff8fa0"/><path d="M8 32q42 22 84 0" fill="none" stroke="#6e1023" stroke-width="7" stroke-linecap="round"/>'
const EAR = '<path d="M14 90C6 50 24 8 50 8s44 42 36 82q-36 12-72 0z" fill="#a86a3c"/><path d="M32 86c-6-32 4-56 18-56s24 24 18 56q-18 6-36 0z" fill="#f3b3a4"/>'

export const ICING_TOOLS: Tool[] = [
  icing('pink', 'Rosa Zuckerguss', '#f78fb8', '<path d="M0 9C-9 3-10-3-7-6s6-1 7 2c1-3 4-5 7-2s2 9-7 15z" fill="#f0508c"/>'),
  icing('white', 'Weißer Zuckerguss', '#fffdf8', '<path d="M0-10c6 8 8 10 8 14A8 8 0 0 1-8 4C-8 0-6-2 0-10z" fill="#7fb2ea"/>'),
  icing('blue', 'Blauer Zuckerguss', '#5fb4f2', '<path d="M0-9 9 7H-9z" fill="#2f7fcc"/>'),
  icing('yellow', 'Gelber Zuckerguss', '#ffd546', '<path d="M0-10 3-3 10-2 5 3 6 10 0 6-6 10-5 3-10-2-3-3z" fill="#e8a200"/>'),
  icing('choc', 'Schokoguss', '#7a4326', '<rect x="-8" y="-8" width="16" height="16" rx="3" fill="#6b3a20"/>'),
  tool('sprinkle', 'sprinkles', 'Bunte Streusel', `<path d="M22 36h56l6 50a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9z" fill="#fff3e0"/><path d="M22 36C22 16 34 6 50 6s28 10 28 30z" fill="#ef6f6c"/>
    <g stroke-width="7" stroke-linecap="round"><path d="M32 54l7 6" stroke="#5aa2f0"/><path d="M56 52l8-4" stroke="#5fc96d"/><path d="M48 68l2 9" stroke="#f0508c"/><path d="M68 66l-5 7" stroke="#ffb21f"/><path d="M29 78l8-3" stroke="#c07be0"/><path d="M62 84l8 2" stroke="#5aa2f0"/></g>`),
  tool('topping', 'cherry', 'Kirsche', CHERRY),
  tool('topping', 'berry', 'Erdbeere', BERRY),
  tool('topping', 'chocolate', 'Schokolade', CHOC),
  tool('topping', 'eye', 'Zuckerauge', EYE),
  tool('topping', 'mouth', 'Zuckermund', MOUTH),
  tool('topping', 'ear', 'Zuckerohr', EAR),
]
export const BREAD_TOOLS: Tool[] = [
  tool('knife', 'knife', 'Messer', '<path d="M8 88 58 38l12 12-46 40q-10 6-16-2z" fill="#dfe7f2"/><path d="M56 36 78 10q12-6 16 6L72 52z" fill="#b5733c"/>'),
  tool('sprinkle', 'seeds', 'Körner', `${bag('#d9a561', '')}<g fill="#fff0c9">${[[36, 46], [54, 42], [66, 56], [44, 62], [60, 74], [36, 78]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4.500" ry="8" transform="rotate(${i * 50} ${x} ${y})"/>`).join('')}</g>`),
  tool('sprinkle', 'salt', 'Grobes Salz', INGREDIENTS.salt.svg),
  tool('sprinkle', 'cheese', 'Käse', '<path d="M8 56 66 20c14 4 25 18 26 36z" fill="#ffdf73"/><path d="M8 56h84v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#f7bd36"/><g fill="#d98f12"><circle cx="28" cy="70" r="7"/><circle cx="54" cy="66" r="5"/><circle cx="74" cy="73" r="8"/></g>'),
]

export const log = svg(shade('<rect x="4" y="34" width="80" height="36" rx="18" fill="#8a5630"/><path d="M20 44h42M28 58h36" stroke="#5f381c" stroke-width="4" stroke-linecap="round"/><ellipse cx="80" cy="52" rx="14" ry="18" fill="#e3b77e"/><ellipse cx="80" cy="52" rx="7" ry="10" fill="none" stroke="#b07c42" stroke-width="3"/><path d="M34 34q2-18 18-20-2 16-10 20z" fill="#5fae4a"/>'))

const wax = (color: string) => `<rect x="38" y="36" width="24" height="62" rx="6" fill="${color}"/><path d="M38 58l24-12M38 76l24-12M38 94l24-12" stroke="#fff" stroke-width="6"/>`
export const candleSvg = (i: number) =>
  svg(`${shade(wax(['#5aa2f0', '#f0508c', '#5fc96d'][i % 3]!))}<path d="M50 38v-8" stroke="#3b2a24" stroke-width="4"/><g class="light">${shade('<path d="M50 0c4 10 12 14 12 22a12 12 0 0 1-24 0c0-8 8-12 12-22z" fill="#ff9a1f"/>')}<circle cx="50" cy="22" r="5" fill="#fff3a0"/></g>`)

// --- Kulisse

const jar = (x: number, color: string) =>
  `<rect x="${x}" y="206" width="54" height="64" rx="12" fill="${color}"/><rect x="${x + 4}" y="194" width="46" height="16" rx="6" fill="#b5733c"/><rect x="${x + 11}" y="226" width="32" height="24" rx="5" fill="#fff8e7"/>`
const tiles = Array.from({ length: 5 }, (_, r) => Array.from({ length: 25 }, (_, c) => `<rect x="${c * 50 - 8}" y="${470 + r * 50}" width="46" height="46" rx="5" fill="${(r + c) % 2 ? '#f7ead0' : '#bfe0dc'}"/>`).join('')).join('')
/** Backstube. Durchs Fenster schaut die Wiese herein. */
export const room = `<svg class="bakery-room" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path fill-rule="evenodd" d="M-600-600h2400v2400H-600zM430 110h340v260H430z" fill="#ffe3b8"/>
  <path d="M-600 460h2400v1200H-600z" fill="#e4cfa4"/>${tiles}<path d="M-600 448h2400v18H-600z" fill="#c98240"/>
  <defs><clipPath id="window"><path d="M430 110h340v260H430z"/></clipPath></defs>
  <g data-toy="988" class="window"><path d="M430 110h340v260H430z" fill="#fff" fill-opacity="0"/><g clip-path="url(#window)"><g class="visitor"><g transform="translate(615 246) scale(1.300)">${animalSvg('chick', 'a')}</g></g></g></g>
  <path d="M430 110h340v260H430zM600 110v260M430 236h340" fill="none" pointer-events="none" stroke="#a86a3c" stroke-width="18"/><path d="M430 110h340v260H430z" fill="none" stroke="#c98a50" stroke-width="8"/>
  ${shade(`<rect x="408" y="366" width="384" height="24" rx="8" fill="#b5733c"/><path d="M418 96h364v34q-26 26-52 0-26 26-52 0-26 26-52 0-26 26-52 0-26 26-52 0-26 26-52 0-26 26-52 0z" fill="#ef6f6c"/>
    <rect x="90" y="268" width="270" height="20" rx="7" fill="#b5733c"/>${toy(523, jar(108, '#f08fb0'))}${toy(587, jar(184, '#ffd95a'))}${toy(659, jar(260, '#8fc8f0'))}
    <rect x="840" y="268" width="270" height="20" rx="7" fill="#b5733c"/>${toy(698, jar(860, '#a5d977'))}${toy(880, jar(1036, '#f7bd36'))}
    ${toy(784, '<path d="M930 214h88l-10 54h-68z" fill="#5aa2dc"/>')}`)}</svg>`
