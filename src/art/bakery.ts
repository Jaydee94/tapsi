// Zutaten, Formen und Werkzeuge der Backstube, viewBox 0 0 100 100
import { animalSvg } from './animals.ts'
import { toy } from './scene.ts'
import { shade, tint } from './shade.ts'
import { RECIPES, type Bake, type FillingId, type IngredientId, type ShapeId } from '../games/bakery/logic.ts'
import { shuffle } from '../games/shuffle.ts'

const svg = (body: string, attrs = '') => `<svg viewBox="0 0 100 100" aria-hidden="true" ${attrs}>${body}</svg>`

const bag = (color: string, sign: string) =>
  `<path d="M22 22h56l6 66a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="${color}"/><path d="M20 10q30-9 60 0l-2 16q-28 9-56 0z" fill="${tint(color, -0.18)}"/>${sign}`
const heap = (color: string) => `<path d="M6 88C14 50 34 34 50 34s36 16 44 54q-44 16-88 0z" fill="${color}"/>`
const puddle = (color: string) => `<ellipse cx="50" cy="78" rx="46" ry="16" fill="${color}"/>`

/** `drop`: So sieht es in der Schüssel aus. */
interface Ingredient {
  name: string
  svg: string
  drop: string
}
const INGREDIENTS: Record<IngredientId, Ingredient> = {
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
  cocoa: {
    name: 'Kakao',
    svg: '<rect x="18" y="20" width="64" height="76" rx="8" fill="#7a4326"/><rect x="13" y="8" width="74" height="18" rx="7" fill="#c98240"/><rect x="26" y="40" width="48" height="38" rx="6" fill="#fff3e0"/><path d="M50 44c14 6 14 24 0 30-14-6-14-24 0-30z" fill="#7a4326"/><path d="M50 46v26" stroke="#fff3e0" stroke-width="3"/>',
    drop: heap('#7a4326'),
  },
  honey: {
    name: 'Honig',
    svg: '<path d="M16 30h68q9 28 0 56a10 10 0 0 1-9 8H25a10 10 0 0 1-9-8q-9-28 0-56z" fill="#f2a51d"/><rect x="12" y="12" width="76" height="20" rx="8" fill="#c98240"/><path d="M36 52l14-8 14 8v16l-14 8-14-8z" fill="#fff0b8"/>',
    drop: '<path d="M6 80q4-22 26-20 14-16 34-4 28 0 28 24-12 16-46 14T6 80z" fill="#f2a51d"/><path d="M24 72q18-10 36-4" fill="none" stroke="#fff0b8" stroke-width="5" stroke-linecap="round"/>',
  },
  cinnamon: {
    name: 'Zimt',
    svg: '<g transform="rotate(-24 50 50)"><rect x="22" y="6" width="22" height="88" rx="10" fill="#a4582a"/><rect x="50" y="10" width="22" height="84" rx="10" fill="#b96a35"/><path d="M33 16v68M61 20v64" stroke="#6b3413" stroke-width="5" stroke-linecap="round"/></g><path d="M12 62l76-26" stroke="#e4574c" stroke-width="8" stroke-linecap="round"/>',
    drop: '<g transform="rotate(-30 50 70)"><rect x="12" y="54" width="70" height="13" rx="6" fill="#a4582a"/><rect x="20" y="72" width="66" height="13" rx="6" fill="#b96a35"/></g>',
  },
  apple: {
    name: 'Apfel',
    svg: '<path d="M50 30c20-12 42 0 40 28-2 24-18 38-30 36-6-2-14-2-20 0-12 2-28-12-30-36-2-28 20-40 40-28z" fill="#e4483c"/><path d="M50 32q-2-16 8-24" fill="none" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/><path d="M58 20q18-16 30-4-14 16-30 4z" fill="#5fae4a"/>',
    drop: '<path d="M10 74a24 24 0 0 1 48-6L34 84z" fill="#fff2c4" stroke="#e4483c" stroke-width="5"/><path d="M48 82a22 22 0 0 1 42-14L70 90z" fill="#fff2c4" stroke="#e4483c" stroke-width="5"/>',
  },
  banana: {
    name: 'Banane',
    svg: '<path d="M14 22c-4 40 20 68 60 66 12 0 18-8 14-14C58 76 38 56 32 20c-4-8-16-6-18 2z" fill="#ffd93b"/><path d="M14 24l2-14h12l4 12z" fill="#7a5a28"/><circle cx="86" cy="80" r="6" fill="#7a5a28"/>',
    drop: '<g fill="#fff2b8" stroke="#ffd93b" stroke-width="4"><circle cx="28" cy="74" r="15"/><circle cx="56" cy="64" r="15"/><circle cx="78" cy="78" r="13"/></g><g fill="#b98a3a"><circle cx="28" cy="74" r="3"/><circle cx="56" cy="64" r="3"/><circle cx="78" cy="78" r="3"/></g>',
  },
  yeast: {
    name: 'Hefe',
    svg: '<rect x="12" y="30" width="76" height="54" rx="9" fill="#b98a5c"/><rect x="12" y="24" width="76" height="50" rx="9" fill="#e3c39a"/><g fill="#a5774a"><circle cx="32" cy="42" r="6"/><circle cx="52" cy="54" r="7"/><circle cx="70" cy="40" r="5"/><circle cx="30" cy="60" r="4"/><circle cx="72" cy="60" r="5"/></g>',
    drop: '<rect x="24" y="48" width="48" height="36" rx="8" fill="#d8b486"/><g fill="#a5774a"><circle cx="40" cy="60" r="4"/><circle cx="58" cy="68" r="5"/></g>',
  },
}
export const ingredientName = (id: IngredientId) => INGREDIENTS[id].name
export const ingredientSvg = (id: IngredientId, attrs = '') => svg(shade(INGREDIENTS[id].svg), attrs)
export const dropSvg = (id: IngredientId, attrs = '') => svg(shade(INGREDIENTS[id].drop), attrs)
/** Beim ersten Tipp bekommt das Ei einen Riss. */
export const crackedEgg = svg(shade(INGREDIENTS.egg.svg) + '<path d="M17 52l14-10 10 14 13-15 12 14 17-9" fill="none" stroke="#5a3418" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>')

const SALT = '<path d="M26 34h48l6 52a8 8 0 0 1-8 9H28a8 8 0 0 1-8-9z" fill="#eef3fa"/><path d="M26 34c0-18 10-28 24-28s24 10 24 28z" fill="#8f9bb0"/><g fill="#ffffff" stroke="#7d8ca3" stroke-width="2.500"><rect x="33" y="50" width="13" height="13"/><rect x="54" y="54" width="13" height="13"/><rect x="42" y="72" width="13" height="13"/></g>'

// --- Gebäck. `stroke`: Der Umriss ist eine dicke Linie statt einer Fläche.

interface Shape {
  name: string
  d: string
  stroke?: number
  color: string
  /** Rand, den die Glasur frei lässt */
  rim?: boolean
  /** Kerben im Teig, zum Beispiel das Waffelmuster */
  marks?: string
  /** Wo nach dem Backen Creme hineinkommt, eine Linie je Schicht */
  cream?: string[]
}
const COOKIE = { color: '#e8b56c', rim: true }
const MUFFIN = {
  color: '#d99a50',
  d: 'M16 62C2 58 4 38 20 36 20 20 34 10 50 12 66 8 82 20 80 36 96 38 98 58 84 62z',
}
const round = (n: number) => n.toFixed(1)
/** Rundherum gewellter Kreis */
const scallops = (count: number, r: number, bow: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + 1) / count) * 2 * Math.PI
    return `A${bow} ${bow} 0 ${bow < 16 && count < 7 ? 1 : 0} 1 ${round(50 + r * Math.cos(a))} ${round(50 + r * Math.sin(a))}`
  }).join('')
const rays = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * 2 * Math.PI
  const r = i % 2 ? 32 : 45
  return `${round(50 + r * Math.cos(a))} ${round(50 + r * Math.sin(a))}`
}).join('L')
const HEART = 'M50 90C18 66 5 48 7 30 10 12 36 6 50 26 64 6 90 12 93 30 95 48 82 66 50 90z'
const FISH = 'M6 50C20 20 54 16 72 40L94 22V78L72 60C54 84 20 80 6 50z'
const ROCKET = 'M50 4C68 18 74 38 71 58L90 78V93L65 82H35L10 93V78L29 58C26 38 32 18 50 4z'
const LOCO = 'M6 74V16H46V40H60V20H78V40Q94 42 94 58V74H88A12 12 0 0 1 64 74H60A12 12 0 0 1 36 74H32A12 12 0 0 1 8 74z'
const RING = 'M50 7A43 43 0 1 1 49.900 7zM50 35A15 15 0 1 0 50.100 35z'
const BEAR = 'M24 36C6 30 10 6 28 10 34 10 38 16 38 18Q50 14 62 18C62 16 66 10 72 10 90 6 94 30 76 36 92 60 78 90 50 90S8 60 24 36z'
const GINGER = { color: '#b06a35', rim: true }
const DONUT = { color: '#dc9a4c', rim: true }
const WAFFLE = { color: '#e9b45c', marks: [14, 32, 50, 68, 86].map((x) => `M${x} 0V100M0 ${x}H100`).join('') }
const POP = { color: '#8a5230' }
const BREAD = { color: '#cf8a43' }
const CHOCOLATE = { color: '#8a5230', rim: true }

const PUFF = { color: '#dfa456' }
/** Dicke Ziffer aus einer Linie */
const DIGIT = { color: '#eab766', stroke: 25 }
/** Vordere Rundung der Torte in dieser Höhe */
const layer = (y: number) => `M8 ${y}A42 13 0 0 0 92 ${y}`
export const LAYERS = [67, 54, 41]
const BUNDT = 'M14 80C6 60 14 34 26 26 33 20 40 22 43 27H57C60 22 67 20 74 26 86 34 94 60 86 80 72 91 28 91 14 80z'
const FLUTES = 'M31 24C23 44 21 64 25 85M43 27C38 48 38 68 40 88M57 27C62 48 62 68 60 88M69 24C77 44 79 64 75 85'

export const SHAPES: Record<ShapeId, Shape> = {
  star: { ...COOKIE, name: 'Stern', d: 'M50 6 63 35 94 38 70 58 78 90 50 73 22 90 30 58 6 38 37 35z' },
  heart: { ...COOKIE, name: 'Herz', d: HEART },
  moon: { ...COOKIE, name: 'Mond', d: 'M62 7A44 44 0 1 0 92 68 38 38 0 0 1 62 7z' },
  flower: { ...COOKIE, name: 'Blume', d: `M77 50${scallops(6, 27, 15)}z` },
  tree: { ...COOKIE, name: 'Tannenbaum', d: 'M50 5 74 34H66L84 58H73L92 82H59V95H41V82H8L27 58H16L34 34H26z' },
  cat: { ...COOKIE, name: 'Katze', d: 'M13 8 37 23Q50 19 63 23L87 8 89 50C91 78 72 93 50 93S9 78 11 50z' },
  rabbit: { ...COOKIE, name: 'Hase', d: 'M31 48C17 26 18 5 29 5S43 22 45 42Q50 41 55 42C57 22 60 5 71 5S83 26 69 48C86 60 84 94 50 94S14 60 31 48z' },
  fish: { ...COOKIE, name: 'Fisch', d: FISH },
  paw: { ...COOKIE, name: 'Pfote', d: 'M50 46C70 46 86 68 77 84 70 95 60 88 50 88S30 95 23 84C14 68 30 46 50 46zM4 48a11 11 0 1 1 22 0a11 11 0 1 1-22 0zM22 26a13 13 0 1 1 26 0a13 13 0 1 1-26 0zM52 26a13 13 0 1 1 26 0a13 13 0 1 1-26 0zM74 48a11 11 0 1 1 22 0a11 11 0 1 1-22 0z' },
  car: { ...COOKIE, name: 'Auto', d: 'M5 70V54Q5 46 17 44L29 27Q32 22 39 22H61Q68 22 72 28L82 44Q95 46 95 57V70H86A12 12 0 0 1 62 70H38A12 12 0 0 1 14 70z' },
  rocket: { ...COOKIE, name: 'Rakete', d: ROCKET },
  train: { ...COOKIE, name: 'Zug', d: LOCO },
  longneck: { ...COOKIE, name: 'Langhals-Dino', d: 'M5 74C16 72 18 58 30 50 42 42 54 44 61 38 69 30 63 12 78 8 92 5 98 16 94 25L82 29C84 46 82 56 77 66V92H63V76H45V92H31V74C23 80 12 82 5 74z' },
  trex: { ...COOKIE, name: 'T-Rex', d: 'M50 8H84Q95 10 93 26 90 37 73 37L71 45 84 50 82 58 69 56C69 66 66 72 63 77L68 93H47L45 82C32 80 16 78 5 60 20 64 32 57 38 46 44 32 38 12 50 8z' },
  stego: { ...COOKIE, name: 'Stachel-Dino', d: 'M4 72C14 68 16 60 21 54L20 36 34 41 40 22 53 36 66 22 70 41 82 38 82 54C93 55 98 62 95 71L80 74V90H66V77H42V90H28V76C19 78 9 78 4 72z' },
  dots: { ...MUFFIN, name: 'Förmchen mit Punkten' },
  stripes: { ...MUFFIN, name: 'Förmchen mit Streifen' },
  hearts: { ...MUFFIN, name: 'Förmchen mit Herzen' },
  zigzag: { ...MUFFIN, name: 'Förmchen mit Zacken' },
  stars: { ...MUFFIN, name: 'Förmchen mit Sternen' },
  checks: { ...MUFFIN, name: 'Förmchen mit Karos' },
  waves: { ...MUFFIN, name: 'Förmchen mit Wellen' },
  loaf: { color: '#cf8a43', name: 'Brot', d: 'M4 56C4 30 24 22 50 22S96 30 96 56 78 82 50 82 4 80 4 56z' },
  pretzel: { color: '#c67a35', name: 'Brezel', stroke: 14, d: 'M22 84 58 46C74 22 96 38 88 60 80 80 20 80 12 60 4 38 26 22 42 46L78 84' },
  sun: { ...COOKIE, name: 'Sonne', d: `M${rays}z` },
  butterfly: { ...COOKIE, name: 'Schmetterling', d: 'M50 30C40 4 8 4 8 28 8 44 20 50 28 52 14 56 12 72 22 82 34 92 48 78 50 64 52 78 66 92 78 82 88 72 86 56 72 52 80 50 92 44 92 28 92 4 60 4 50 30z' },
  crown: { ...COOKIE, name: 'Krone', d: 'M8 84V26L30 48 50 14 70 48 92 26V84z' },
  duckling: { ...COOKIE, name: 'Entchen', d: 'M34 40C24 26 34 8 50 8S74 22 70 36L88 42 70 50C86 52 94 60 92 74 88 90 70 92 48 92S10 86 6 60C14 66 24 64 30 58 36 52 38 46 34 40z' },
  plane: { ...COOKIE, name: 'Flugzeug', d: 'M46 6Q50 0 54 6 60 16 60 34L94 56V68L60 58V76L72 86V94L50 88 28 94V86L40 76V58L6 68V56L40 34C40 16 42 12 46 6z' },
  boat: { ...COOKIE, name: 'Segelboot', d: 'M46 8C66 20 78 38 82 56H54V62H94C90 80 80 90 66 90H34C20 90 10 80 6 62H46V56H18C22 40 34 22 46 8z' },
  apple: { ...COOKIE, name: 'Apfel-Form', d: 'M50 28C48 18 52 8 62 6 62 16 58 22 54 26 74 18 92 30 90 54 88 78 72 94 60 92 54 90 46 90 40 92 28 94 12 78 10 54 8 30 28 20 50 28z' },
  umbrella: { ...COOKIE, name: 'Regenschirm', d: 'M50 6C78 6 94 28 94 50 86 42 76 44 70 52 66 46 62 46 58 48V80C58 98 28 98 28 80H42C42 85 46 85 46 80V48C40 44 34 46 30 52 24 44 14 42 6 50 6 28 22 6 50 6z' },
  bone: { ...COOKIE, name: 'Knochen', d: 'M34 44C28 50 6 44 8 28 10 18 20 18 24 22 24 12 40 8 46 20 50 30 44 34 46 38L62 54C66 56 70 50 80 54 92 60 88 74 78 76 82 88 68 94 60 86 52 78 58 70 54 66L40 52Q36 44 34 44z' },
  cloud: { ...COOKIE, name: 'Wolke', d: 'M24 80C2 80 0 52 20 48 18 26 42 18 52 32 64 20 86 30 80 50 100 52 98 80 78 80z' },
  ring: { ...DONUT, name: 'Donut', d: RING },
  heartring: { ...DONUT, name: 'Herz-Donut', d: `${HEART}M50 62C62 52 66 46 64 41 61 36 54 36 50 43 46 36 39 36 36 41 34 46 38 52 50 62z` },
  bearring: { ...DONUT, name: 'Bären-Donut', d: `${BEAR}M50 42A12 12 0 1 0 50.100 42z` },
  krapfen: { ...DONUT, name: 'Krapfen', d: 'M50 9C78 9 93 28 93 52S76 92 50 92 7 76 7 52 22 9 50 9z' },
  man: { ...GINGER, name: 'Lebkuchenmann', d: 'M50 6C66 6 72 22 64 34 70 36 88 34 92 42 96 52 82 56 68 56 66 64 70 74 76 84 78 94 64 96 58 88L50 74 42 88C36 96 22 94 24 84 30 74 34 64 32 56 18 56 4 52 8 42 12 34 30 36 36 34 28 22 34 6 50 6z' },
  house: { ...GINGER, name: 'Haus', d: 'M50 8L68 24V12H82V36L94 47V54H86V92H14V54H6V47z' },
  bell: { ...GINGER, name: 'Glocke', d: 'M50 6C56 6 58 10 58 14 76 20 78 36 80 54 82 66 92 70 92 78H62C62 94 38 94 38 78H8C8 70 18 66 20 54 22 36 24 20 42 14 42 10 44 6 50 6z' },
  stocking: { ...GINGER, name: 'Stiefel', d: 'M28 8H74V28H70V54C84 60 94 68 92 80 88 94 72 94 58 90L40 82C30 78 30 70 32 60V28H28z' },
  snowman: { ...GINGER, name: 'Schneemann', d: 'M50 6C64 6 70 20 64 30 80 34 84 48 74 58 92 66 88 94 50 94S8 66 26 58C16 48 20 34 36 30 30 20 36 6 50 6z' },
  gingerheart: { ...GINGER, name: 'Lebkuchenherz', d: HEART },
  waffleheart: { ...WAFFLE, name: 'Herzwaffel', d: HEART },
  wafflesquare: { ...WAFFLE, name: 'Eckige Waffel', d: 'M18 8H82Q92 8 92 18V82Q92 92 82 92H18Q8 92 8 82V18Q8 8 18 8z' },
  waffleflower: { ...WAFFLE, name: 'Blumenwaffel', d: `M77 50${scallops(6, 27, 15)}z` },
  wafflebear: { ...WAFFLE, name: 'Bärenwaffel', d: BEAR },
  popball: { ...POP, name: 'Kugel am Stiel', d: 'M50 3A33 33 0 1 1 49.900 3z' },
  popheart: { ...POP, name: 'Herz am Stiel', d: 'M50 72C26 54 16 42 17 26 19 8 42 5 50 20 58 5 81 8 83 26 84 42 74 54 50 72z' },
  popstar: { ...POP, name: 'Stern am Stiel', d: 'M50 2L61 25 86 28 68 45 73 70 50 58 27 70 32 45 14 28 39 25z' },
  popbear: { ...POP, name: 'Bär am Stiel', d: 'M30 26C14 22 18 2 34 5 38 5 41 9 41 11Q50 9 59 11C59 9 62 5 66 5 82 2 86 22 70 26 82 46 72 70 50 70S18 46 30 26z' },
  tart: { color: '#dfa050', name: 'Obstkuchen', rim: true, d: `M92 50${scallops(18, 42, 9)}z` },
  tower: { color: '#eab766', name: 'Turmtorte', d: 'M6 66A44 10 0 0 1 20 59V42A30 8 0 0 1 34 35V18A16 5 0 0 1 66 18V35A30 8 0 0 1 80 42V59A44 10 0 0 1 94 66V82A44 12 0 0 1 6 82z', cream: ['M6 76A44 11 0 0 0 94 76', 'M20 52A30 8 0 0 0 80 52', 'M34 28A16 5 0 0 0 66 28'] },
  lovecake: { ...CHOCOLATE, name: 'Schokoherz', d: HEART },
  hedgehog: { ...CHOCOLATE, name: 'Igel', d: 'M4 72C10 60 18 56 24 48L18 38 32 38 30 22 44 28 50 12 60 25 74 16 76 32 91 32 86 46 97 54 90 64C94 72 92 80 86 84H20C12 84 6 80 4 72z' },
  caterpillar: { ...CHOCOLATE, name: 'Raupe', d: 'M12 24L6 8 18 18Q24 15 30 18L42 8 36 24C42 30 44 38 42 44 50 40 58 44 61 50 70 46 80 50 82 60 94 60 98 72 94 80 88 90 74 88 70 82 64 90 50 88 46 80 38 86 24 84 22 72 21 68 21 66 22 62 6 58 0 38 12 24z' },
  bearcake: { ...CHOCOLATE, name: 'Bär', d: BEAR },
  fishcake: { ...CHOCOLATE, name: 'Fisch', d: FISH },
  castle: { ...CHOCOLATE, name: 'Schloss', d: 'M8 90V34H4V14H14V22H22V14H32V34H34V44H42V26L50 6 58 26V44H66V34H68V14H78V22H86V14H96V34H92V90z' },
  loco: { ...CHOCOLATE, name: 'Lok', d: LOCO },
  rocketcake: { ...CHOCOLATE, name: 'Rakete', d: ROCKET },
  baguette: { ...BREAD, name: 'Baguette', stroke: 30, d: 'M20 78 80 22' },
  sunroll: { ...BREAD, name: 'Brotblume', d: `M77 50${scallops(6, 27, 15)}z`, marks: 'M50 50 74 36M50 50V78M50 50 26 36M50 50 26 64M50 50 74 64M50 50V22' },
  croissant: { color: '#dd9a45', name: 'Croissant', d: 'M6 72C4 44 22 18 50 18S96 44 94 72C92 84 80 82 76 72 72 60 62 54 50 54S28 60 24 72C20 82 8 84 6 72z', marks: 'M14 44 30 64M30 26 40 56M70 26 60 56M86 44 70 64' },
  roll: { ...BREAD, name: 'Brötchen', d: 'M50 12C76 12 92 30 92 54S74 90 50 90 8 78 8 54 24 12 50 12z', marks: 'M50 24V78M24 52H76' },
  braid: { color: '#dd9a45', name: 'Zopf', d: 'M4 50C10 32 20 32 28 32 34 22 44 24 50 30 58 22 68 24 74 32 84 32 92 36 96 50 92 66 82 68 74 68 66 78 56 76 50 70 42 78 32 76 28 68 18 68 8 66 4 50z', marks: 'M20 34Q32 46 24 68M42 28Q56 48 44 72M66 28Q80 48 68 70' },
  bagel: { ...BREAD, name: 'Kringel', d: RING },
  cake: { color: '#eab766', name: 'Torte', d: 'M8 40A42 14 0 0 1 92 40V76A42 14 0 0 1 8 76z', cream: ['M8 58A42 14 0 0 0 92 58'] },
  puff: { ...PUFF, name: 'Windbeutel', d: 'M12 60C2 44 16 34 24 32 26 16 44 10 54 18 68 10 82 20 80 34 94 38 98 52 88 60 94 74 78 86 50 86S6 74 12 60z', cream: ['M12 60q9 7 19 0t19 0 19 0 19 0'] },
  eclair: { ...PUFF, name: 'Eclair', d: 'M20 34C30 28 70 28 80 34 98 38 98 68 80 72 70 78 30 78 20 72 2 68 2 38 20 34z', cream: ['M6 55q11 7 22 0t22 0 22 0 22 0'] },
  puffheart: { ...PUFF, name: 'Windbeutel-Herz', d: HEART, cream: ['M13 50q9 7 18 0t19 0 19 0 18 0'] },
  swan: { ...PUFF, name: 'Schwan', d: 'M10 66C14 62 24 64 30 62 40 48 30 40 32 24 34 8 56 6 60 20L70 26 58 32C54 28 48 24 46 28 46 38 56 46 62 48 74 34 90 36 96 44 94 72 80 90 52 90 28 90 14 82 10 66z', cream: ['M32 66q10 7 20 0t20 0 18 0'] },
  n1: { ...DIGIT, name: 'Zahl 1', d: 'M34 32 56 16V84' },
  n2: { ...DIGIT, name: 'Zahl 2', d: 'M26 32C28 10 74 10 74 34 74 52 40 66 26 84H76' },
  n3: { ...DIGIT, name: 'Zahl 3', d: 'M28 17H70L46 44C82 42 82 84 50 84 38 84 30 80 26 74' },
  n4: { ...DIGIT, name: 'Zahl 4', d: 'M66 85V16L22 64H82' },
  n5: { ...DIGIT, name: 'Zahl 5', d: 'M72 16H34L30 46C76 32 86 84 48 84 38 84 30 80 26 74' },
  n6: { ...DIGIT, name: 'Zahl 6', d: 'M66 16C40 24 26 44 26 62 26 92 74 92 74 62 74 42 40 40 28 58' },
  n7: { ...DIGIT, name: 'Zahl 7', d: 'M24 17H76L44 85' },
  n8: { ...DIGIT, name: 'Zahl 8', d: 'M50 48C24 42 26 14 50 14S76 42 50 48C18 54 22 86 50 86S82 54 50 48z' },
  n9: { ...DIGIT, name: 'Zahl 9', d: 'M34 84C60 76 74 56 74 38 74 8 26 8 26 38 26 58 60 60 72 42' },
  bundt: { color: '#d9a35a', name: 'Gugelhupf', d: BUNDT, marks: FLUTES },
  layercake: { color: '#eab766', name: 'Schichttorte', d: 'M8 26A42 13 0 0 1 92 26V78A42 13 0 0 1 8 78z', cream: LAYERS.map(layer) },
  biscuit: { color: '#eab766', name: 'Biskuit', d: 'M14 24H86Q94 24 94 32V74Q94 82 86 82H14Q6 82 6 74V32Q6 24 14 24z' },
  swissroll: { color: '#e3a955', name: 'Biskuitrolle', d: 'M22 24H80C92 24 97 36 97 52S92 80 80 80H22C10 80 4 67 4 52S10 24 22 24z' },
}

const CASE_ART: Partial<Record<ShapeId, [color: string, pattern: string]>> = {
  dots: ['#5aa2f0', '<g fill="#ffffff"><circle cx="32" cy="70" r="4"/><circle cx="50" cy="74" r="4"/><circle cx="68" cy="70" r="4"/><circle cx="40" cy="86" r="4"/><circle cx="60" cy="86" r="4"/></g>'],
  stripes: ['#ef6f6c', '<path d="M30 60l5 34M43 60l2 36M57 60l-2 36M70 60l-5 34" stroke="#ffffff" stroke-width="5"/>'],
  hearts: ['#b77be0', '<g fill="#ffffff"><path d="M34 82c-8-6-10-9-8-13 2-3 6-3 8 1 2-4 6-4 8-1 2 4 0 7-8 13z"/><path d="M66 82c-8-6-10-9-8-13 2-3 6-3 8 1 2-4 6-4 8-1 2 4 0 7-8 13z"/><path d="M50 94c-6-5-8-7-6-10 2-2 5-2 6 1 1-3 4-3 6-1 2 3 0 5-6 10z"/></g>'],
  zigzag: ['#4fb36a', '<path d="M20 74l10-9 10 9 10-9 10 9 10-9 10 9M24 88l9-8 9 8 8-8 8 8 9-8 9 8" fill="none" stroke="#ffffff" stroke-width="4"/>'],
}
CASE_ART.stars = ['#f0a020', '<g fill="#ffffff"><path d="M35 62l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/><path d="M65 62l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/><path d="M50 78l2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1z"/></g>']
CASE_ART.checks = ['#3fa7a0', '<g fill="#ffffff"><path d="M28 62h11v9H29zM50 63h11v9H50zM39 72h11v9H39zM61 72h11l-1 9H61zM50 82h11v9H50zM30 82h9v9h-7z"/></g>']
CASE_ART.waves = ['#6a78d8', '<path d="M18 70q8-8 16 0t16 0 16 0 16 0M20 84q7-8 14 0t14 0 14 0 16 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>']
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
  const stick = id.startsWith('pop') ? shade('<rect x="46" y="56" width="8" height="44" rx="4" fill="#fdfaf2"/>') : ''
  if (fromSide(id)) return shade('<ellipse cx="50" cy="84" rx="49" ry="14" fill="#b9c7da"/><ellipse cx="50" cy="80" rx="49" ry="14" fill="#f3f7fc"/>')
  return stick + outline(s, '#2d1432', 'transform="translate(0 7)" opacity=".2"') + outline(s, tint(s.color, -0.35), 'transform="translate(0 3.500)"')
}
/** Helle Schnittkanten über Teig und Glasur */
export const glossArt = (id: ShapeId) =>
  `${id === 'cake' ? '<path d="M8 40A42 14 0 0 0 92 40" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.500"/><ellipse cx="50" cy="40" rx="41" ry="13" fill="#fff" opacity=".16"/>' : ''}${
    id === 'tower' ? '<path d="M6 66A44 10 0 0 0 94 66M20 42A30 8 0 0 0 80 42M34 18A16 5 0 0 0 66 18" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.500"/>' : ''
  }${id === 'layercake' ? '<path d="M8 26A42 13 0 0 0 92 26" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.500"/>' : ''}${
    id === 'bundt' ? '<ellipse cx="50" cy="26.500" rx="8" ry="3" fill="#5f381c" opacity=".55"/>' : ''
  }`

/** Gebäck als festes Bild, für Kacheln und Karten */
export const pastrySvg = (id: ShapeId, extra = '', color = SHAPES[id].color) =>
  svg(underArt(id) + outline(SHAPES[id], color) + marksArt(id) + glossArt(id) + extra + caseArt(id))
const marksArt = (id: ShapeId) => {
  const { d, marks, color } = SHAPES[id]
  if (!marks) return ''
  return `<clipPath id="in-${id}"><path d="${d}"/></clipPath><path d="${marks}" clip-path="url(#in-${id})" fill="none" stroke="${tint(color, -0.28)}" stroke-width="4" stroke-linecap="round"/>`
}

/** Ausstecher aus Blech */
export const cutterSvg = (id: ShapeId) => {
  const line = (color: string, width: number, y = 0) => `<path d="${SHAPES[id].d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" transform="translate(5 ${5 + y}) scale(.9)"/>`
  return svg(line('#4d5a70', 11, 5) + line('#8795ab', 11) + line('#dfe7f2', 5, -1))
}

/** Von der Seite gesehen, alle anderen liegen von oben im Bild */
export const fromSide = (id: ShapeId) => ['cake', 'tower', 'layercake', 'bundt'].includes(id)
/** Backform von oben. `fill` von 0 (leer) bis 1 (voller Teig), der Teig läuft von der Mitte bis an den Rand. */
export const tinArt = (id: ShapeId, dough = '', fill = 0) => {
  const s = SHAPES[id]
  const wall = (color: string, width: number, y = 0) =>
    `<path d="${s.d}" transform="translate(0 ${y})" fill="${s.stroke ? 'none' : color}" stroke="${color}" stroke-width="${(s.stroke ?? 0) + width}" stroke-linecap="round" stroke-linejoin="round"/>`
  return (
    `<g opacity=".2">${wall('#1d1433', 12, 8)}</g>${wall('#7f8ca2', 12, 4)}${wall('#cfd8e5', 12)}${wall('#5f6b80', 4)}` +
    (fill ? `<clipPath id="poured"><circle cx="50" cy="50" r="${76 * fill}"/></clipPath><g clip-path="url(#poured)">${wall(dough, 4)}</g>` : '')
  )
}
export const tinSvg = (id: ShapeId) => svg(`<g transform="translate(7 5) scale(.86)">${tinArt(id)}</g>`)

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
const EAR = '<path d="M8 88C12 52 34 14 44 8q6-4 12 0c10 6 32 44 36 80q-42 14-84 0z" fill="#a86a3c"/><path d="M28 84c3-24 14-44 22-52 8 8 19 28 22 52q-22 7-44 0z" fill="#f3b3a4"/>'

const cone = (body: string, sign: string) => `<path d="M22 36h56l6 50a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9z" fill="${body}"/><path d="M22 36C22 16 34 6 50 6s28 10 28 30z" fill="${tint(body, -0.3)}"/>${sign}`
const STAR = 'M0-10 3-3 10-2 5 3 6 10 0 6-6 10-5 3-10-2-3-3z'
const TOMATO = '<circle cx="50" cy="52" r="40" fill="#e4342a"/><circle cx="50" cy="52" r="31" fill="#ff7a62"/><g fill="#ffe08a"><ellipse cx="50" cy="34" rx="4" ry="7"/><ellipse cx="66" cy="52" rx="7" ry="4"/><ellipse cx="50" cy="70" rx="4" ry="7"/><ellipse cx="34" cy="52" rx="7" ry="4"/></g>'
const OLIVE = '<path fill-rule="evenodd" d="M50 14C74 14 88 32 88 52S74 88 50 88 12 72 12 52 26 14 50 14zM50 36a15 15 0 1 0 0 30 15 15 0 0 0 0-30z" fill="#54622a"/>'
const BLUEBERRY = '<circle cx="50" cy="54" r="38" fill="#4a5fc0"/><path d="M50 26l6 12 13 2-10 8 3 13-12-7-12 7 3-13-10-8 13-2z" fill="#26347e"/>'
const GUMMY = '<path d="M32 26C20 20 22 6 34 8q5 1 7 5 9-3 18 0 2-4 7-5c12-2 14 12 2 18 3 6 3 12-1 17 14 1 20 12 14 18-4 3-9 1-12-2 1 10 0 16-2 19 10 2 10 16-2 16-8 0-12-4-15-9-3 5-7 9-15 9-12 0-12-14-2-16-2-3-3-9-2-19-3 3-8 5-12 2-6-6 0-17 14-18-4-5-4-11-1-17z" fill="#e8402f"/><g fill="#8c1a0c"><circle cx="42" cy="27" r="3"/><circle cx="58" cy="27" r="3"/></g>'
const MARSH = '<path d="M16 34v36c0 26 68 26 68 0V34z" fill="#ffd9e6"/><ellipse cx="50" cy="34" rx="34" ry="18" fill="#fff4f8"/>'
const BLOSSOM = `<g fill="#c07be0">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="26" rx="16" ry="20" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="13" fill="#ffd546"/>`
const CANE = '<path d="M42 92V36C42 12 78 12 78 38" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/><path d="M33 84l18-10M33 64l18-10M34 42l18-6M46 20l10 14M68 14l0 16M86 32l-17 6" stroke="#e4342a" stroke-width="8"/>'
const NOSE = '<path d="M16 38C10 22 34 10 46 22L92 78c4 6-2 12-8 8z" fill="#f08a24"/><path d="M36 34l-8 8M50 46l-8 8M64 60l-7 7" stroke="#b85d0d" stroke-width="5" stroke-linecap="round"/>'
const ORANGE = '<circle cx="50" cy="50" r="43" fill="#f08a24"/><circle cx="50" cy="50" r="35" fill="#ffe2b0"/><g fill="#ffa93b">'+[0, 60, 120, 180, 240, 300].map((a) => `<path d="M50 46 38 24q12-10 24 0z" transform="rotate(${a} 50 50)"/>`).join('')+'</g>'
const HAT = '<path d="M50 6 82 84q-32 14-64 0z" fill="#5aa2f0"/><g fill="#ffd546"><circle cx="48" cy="44" r="6"/><circle cx="36" cy="70" r="6"/><circle cx="62" cy="70" r="6"/></g><circle cx="50" cy="9" r="9" fill="#e4574c"/>'

const ICINGS: Tool[] = [
  icing('pink', 'Rosa Zuckerguss', '#f78fb8', '<path d="M0 9C-9 3-10-3-7-6s6-1 7 2c1-3 4-5 7-2s2 9-7 15z" fill="#f0508c"/>'),
  icing('white', 'Weißer Zuckerguss', '#fffdf8', '<path d="M0-10c6 8 8 10 8 14A8 8 0 0 1-8 4C-8 0-6-2 0-10z" fill="#7fb2ea"/>'),
  icing('blue', 'Blauer Zuckerguss', '#5fb4f2', '<path d="M0-9 9 7H-9z" fill="#2f7fcc"/>'),
  icing('yellow', 'Gelber Zuckerguss', '#ffd546', '<path d="M0-10 3-3 10-2 5 3 6 10 0 6-6 10-5 3-10-2-3-3z" fill="#e8a200"/>'),
  icing('choc', 'Schokoguss', '#7a4326', '<rect x="-8" y="-8" width="16" height="16" rx="3" fill="#6b3a20"/>'),
  icing('green', 'Grüner Zuckerguss', '#8ed36b', '<path d="M0-10q14 8 0 20-14-12 0-20z" fill="#3f8f42"/>'),
  icing('purple', 'Lila Zuckerguss', '#b48ae8', '<circle r="9" fill="#7a45bd"/><circle r="4" fill="#fff8e7"/>'),
  icing('orange', 'Oranger Zuckerguss', '#ffa94a', '<path d="M-9-3H-3V-9H3V-3H9V3H3V9H-3V3H-9z" fill="#d96a10"/>'),
]
const SPRINKLES: Tool[] = [
  tool('sprinkle', 'sprinkles', 'Bunte Streusel', `<path d="M22 36h56l6 50a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9z" fill="#fff3e0"/><path d="M22 36C22 16 34 6 50 6s28 10 28 30z" fill="#ef6f6c"/>
    <g stroke-width="7" stroke-linecap="round"><path d="M32 54l7 6" stroke="#5aa2f0"/><path d="M56 52l8-4" stroke="#5fc96d"/><path d="M48 68l2 9" stroke="#f0508c"/><path d="M68 66l-5 7" stroke="#ffb21f"/><path d="M29 78l8-3" stroke="#c07be0"/><path d="M62 84l8 2" stroke="#5aa2f0"/></g>`),
  tool('sprinkle', 'stars', 'Zuckersterne', cone('#fff3b0', `<g fill="#e8a200"><path d="${STAR}" transform="translate(36 60)"/><path d="${STAR}" transform="translate(64 56)"/><path d="${STAR}" transform="translate(50 80)"/></g>`)),
  tool('sprinkle', 'pearls', 'Zuckerperlen', cone('#dfe7f2', '<g fill="#ffffff" stroke="#8d9bb0" stroke-width="2"><circle cx="36" cy="56" r="7"/><circle cx="60" cy="54" r="7"/><circle cx="48" cy="70" r="7"/><circle cx="66" cy="76" r="7"/><circle cx="32" cy="80" r="7"/></g>')),
  tool('sprinkle', 'coconut', 'Kokosflocken', cone('#cdeef0', '<circle cx="50" cy="66" r="19" fill="#7a4a2a"/><circle cx="50" cy="63" r="13" fill="#ffffff"/>')),
]
const EYES = tool('topping', 'eye', 'Zuckerauge', EYE)
const LIPS = tool('topping', 'mouth', 'Zuckermund', MOUTH)
const TOPPINGS: Tool[] = [
  tool('topping', 'cherry', 'Kirsche', CHERRY),
  tool('topping', 'berry', 'Erdbeere', BERRY),
  tool('topping', 'blueberry', 'Blaubeere', BLUEBERRY),
  tool('topping', 'slice', 'Orangenscheibe', ORANGE),
  tool('topping', 'chocolate', 'Schokolade', CHOC),
  tool('topping', 'gummy', 'Gummibär', GUMMY),
  tool('topping', 'marshmallow', 'Marshmallow', MARSH),
  tool('topping', 'cane', 'Zuckerstange', CANE),
  tool('topping', 'flower', 'Zuckerblume', BLOSSOM),
  tool('topping', 'ear', 'Zuckerohr', EAR),
  tool('topping', 'carrot', 'Karottennase', NOSE),
  tool('topping', 'hat', 'Partyhut', HAT),
]
export const toppingSvg = (id: string) => TOPPINGS.find((t) => t.id === id)!.svg
const KNIFE = tool('knife', 'knife', 'Messer', '<path d="M8 88 58 38l12 12-46 40q-10 6-16-2z" fill="#dfe7f2"/><path d="M56 36 78 10q12-6 16 6L72 52z" fill="#b5733c"/>')
const CRUMBS: Tool[] = [
  tool('sprinkle', 'seeds', 'Körner', `${bag('#d9a561', '')}<g fill="#fff0c9">${[[36, 46], [54, 42], [66, 56], [44, 62], [60, 74], [36, 78]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4.500" ry="8" transform="rotate(${i * 50} ${x} ${y})"/>`).join('')}</g>`),
  tool('sprinkle', 'salt', 'Grobes Salz', SALT),
  tool('sprinkle', 'cheese', 'Käse', '<path d="M8 56 66 20c14 4 25 18 26 36z" fill="#ffdf73"/><path d="M8 56h84v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#f7bd36"/><g fill="#d98f12"><circle cx="28" cy="70" r="7"/><circle cx="54" cy="66" r="5"/><circle cx="74" cy="73" r="8"/></g>'),
  tool('sprinkle', 'poppy', 'Mohn', cone('#d9d3ea', '<g fill="#3b3550"><circle cx="38" cy="54" r="4"/><circle cx="54" cy="60" r="4"/><circle cx="66" cy="52" r="4"/><circle cx="44" cy="74" r="4"/><circle cx="62" cy="78" r="4"/></g>')),
  tool('sprinkle', 'herbs', 'Kräuter', cone('#e2f0b0', '<path d="M50 90V60" stroke="#2f7a34" stroke-width="5"/><path d="M50 68C28 68 28 48 30 44c14 0 20 8 20 24zM50 78c20 0 22-16 20-22-14 0-20 10-20 22z" fill="#4fae5b"/>')),
]
const BREAD_TOPPINGS: Tool[] = [tool('topping', 'tomato', 'Tomatenscheibe', TOMATO), tool('topping', 'olive', 'Olive', OLIVE)]

/** Obstkuchen ohne Obst wäre keiner */
const FRUITS = ['cherry', 'berry', 'blueberry', 'slice']
/** Jede Runde liegt anderes bereit. Auge und Mund sind immer dabei, damit Gesichter gelingen. */
export function pickTools(bake: Bake, random: () => number = Math.random): Tool[] {
  const some = (tools: Tool[], count: number) => shuffle(tools, random).slice(0, count)
  if (RECIPES[bake].kind === 'bread') return [KNIFE, ...some(CRUMBS, 3), ...BREAD_TOPPINGS]
  const fruit = bake === 'tart' ? some(TOPPINGS.filter((t) => FRUITS.includes(t.id)), 3) : []
  const tops = [...fruit, ...some(TOPPINGS.filter((t) => !fruit.includes(t)), 4 - fruit.length)]
  return [...some(ICINGS, 4), ...some(SPRINKLES, 2), EYES, LIPS, ...tops]
}

// --- Innenleben: Füllungen, Marmor, Anschnitt

const fillingTool = (id: FillingId) => [...ICINGS, ...TOPPINGS].find((t) => t.id === id)!
export const fillingSvg = (id: FillingId) => fillingTool(id).svg
export const fillingName = (id: FillingId) => fillingTool(id).name.replace('Zuckerguss', 'Creme').replace('Schokoguss', 'Schokocreme')
/** Farbe der Creme und, bei Obst, der Stückchen darin */
export const fillingColor = (id: FillingId): [cream: string, bits?: string] =>
  id === 'berry' ? ['#fff6e2', '#ee3b4b'] : id === 'blueberry' ? ['#fff6e2', '#4a5fc0'] : [fillingTool(id).color!]
export const creamArt = (d: string, id: FillingId, width: number) => {
  const [cream, bits] = fillingColor(id)
  const line = (color: string, w: number, attrs = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${attrs}/>`
  return line(cream, width) + (bits ? line(bits, width * 0.8, `stroke-dasharray="0.1 ${width * 1.7}"`) : '')
}

const spiral = (cx: number, cy: number, rx: number, ry: number) =>
  `M${Array.from({ length: 49 }, (_, i) => {
    const [a, r] = [(i / 48) * 5 * Math.PI, i / 48]
    return `${round(cx + rx * r * Math.cos(a))} ${round(cy + ry * r * Math.sin(a))}`
  }).join('L')}`
/** Stirnseite der Biskuitrolle */
export const rollFace = (cream: FillingId, cx = 22, cy = 52, rx = 17, ry = 27) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#f6dfae" stroke="#c98f42" stroke-width="2"/>${creamArt(spiral(cx, cy, rx * 0.82, ry * 0.82), cream, rx * 0.24)}`

/** Dunkle Schlieren im hellen Teig */
const MARBLE = '<g fill="none" stroke="#6b3a20" stroke-width="8" stroke-linecap="round"><path d="M28 80C30 60 44 66 42 48S30 40 36 30"/><path d="M56 84C52 68 70 66 64 50S54 36 62 26"/><path d="M72 80C68 68 78 60 72 46"/></g>'
/** Die Form des Gugelhupfs, steht beim Backen auf dem Kopf */
export const bundtTin = svg(shade(`<path d="M8 74C4 52 12 28 26 18 34 12 42 14 45 20H55C58 14 66 12 74 18 88 28 96 52 92 74 72 86 28 86 8 74z" fill="#8795ab"/>`) + '<path d="M30 18C20 38 18 56 21 77M42 21C36 42 36 62 38 80M58 21C64 42 64 62 62 80M70 18C80 38 82 56 79 77" fill="none" stroke="#dfe7f2" stroke-width="4" stroke-linecap="round"/>')

/** Das angeschnittene Stück zeigt, was innen steckt. `icing` ist die Farbe der Glasur. */
export function sliceSvg(id: ShapeId, filling: FillingId[], icing = '#eab766'): string {
  // Auf einem eigenen Teller, sonst geht es vor dem Kuchen unter
  const svg = (body: string) => `<svg viewBox="0 0 100 100" aria-hidden="true">${shade('<circle cx="50" cy="52" r="60" fill="#fffaef"/>')}<g transform="translate(5 5) scale(.9)">${body}</g></svg>`
  if (id === 'swissroll') return svg(shade(`<circle cx="50" cy="50" r="43" fill="${icing}"/>`) + rollFace(filling[0]!, 50, 50, 37, 37))
  if (id === 'bundt') {
    const d = 'M16 84V46C16 22 32 12 50 12S84 22 84 46V84z'
    return svg(`${shade(`<path d="${d}" fill="${icing}"/>`)}<clipPath id="crumb"><path d="M22 84V48C22 28 36 19 50 19S78 28 78 48V84z"/></clipPath><g clip-path="url(#crumb)"><path d="M0 0H100V100H0z" fill="#f6d792"/>${MARBLE}</g>`)
  }
  return svg(
    shade(`<path d="M12 24 34 12H78L92 24V88H12z" fill="${icing}"/>`) +
      '<path d="M12 32H92V88H12z" fill="#f6d792"/>' +
      LAYERS.map((_, i) => creamArt(`M15 ${74 - i * 14}H89`, filling[i]!, 6)).join(''),
  )
}

export const log = svg(shade('<rect x="4" y="34" width="80" height="36" rx="18" fill="#8a5630"/><path d="M20 44h42M28 58h36" stroke="#5f381c" stroke-width="4" stroke-linecap="round"/><ellipse cx="80" cy="52" rx="14" ry="18" fill="#e3b77e"/><ellipse cx="80" cy="52" rx="7" ry="10" fill="none" stroke="#b07c42" stroke-width="3"/><path d="M34 34q2-18 18-20-2 16-10 20z" fill="#5fae4a"/>'))

const wax = (color: string) => `<rect x="38" y="36" width="24" height="62" rx="6" fill="${color}"/><path d="M38 58l24-12M38 76l24-12M38 94l24-12" stroke="#fff" stroke-width="6"/>`
export const knifeSvg = KNIFE.svg
export const candleSvg = (i: number) =>
  svg(`${shade(wax(['#5aa2f0', '#f0508c', '#5fc96d'][i % 3]!))}<path d="M50 38v-8" stroke="#3b2a24" stroke-width="4"/><g class="light">${shade('<path d="M50 0c4 10 12 14 12 22a12 12 0 0 1-24 0c0-8 8-12 12-22z" fill="#ff9a1f"/>')}<circle cx="50" cy="22" r="5" fill="#fff3a0"/></g>`)

// --- Kulisse

const jar = (x: number, color: string) =>
  `<rect x="${x}" y="206" width="54" height="64" rx="12" fill="${color}"/><rect x="${x + 4}" y="194" width="46" height="16" rx="6" fill="#b5733c"/><rect x="${x + 11}" y="226" width="32" height="24" rx="5" fill="#fff8e7"/>`
const tiles = Array.from({ length: 5 }, (_, r) => Array.from({ length: 41 }, (_, c) => `<rect x="${c * 50 - 408}" y="${470 + r * 50}" width="46" height="46" rx="5" fill="${(r + c) % 2 ? '#fffaef' : '#7fcbc8'}"/>`).join('')).join('')
/** Backstube. Durchs Fenster schaut die Wiese herein. */
export const room = `<svg class="bakery-room" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path fill-rule="evenodd" d="M-600-600h2400v2400H-600zM430 110h340v260H430z" fill="#ffd9a8"/>
  <path d="M-600 460h2400v1200H-600z" fill="#e4cfa4"/>${tiles}<path d="M-600 448h2400v18H-600z" fill="#c98240"/>
  <defs><clipPath id="window"><path d="M430 110h340v260H430z"/></clipPath></defs>
  <g data-toy="988" class="window"><path d="M430 110h340v260H430z" fill="#fff" fill-opacity="0"/><g clip-path="url(#window)"><g class="visitor"><g transform="translate(615 246) scale(1.300)">${animalSvg('chick', 'a')}</g></g></g></g>
  <path d="M430 110h340v260H430zM600 110v260M430 236h340" fill="none" pointer-events="none" stroke="#8a5a37" stroke-width="16"/>
  ${shade(`<rect x="408" y="366" width="384" height="24" rx="8" fill="#b5733c"/><path d="M418 96h364v34q-26 26-52 0-26 26-52 0-26 26-52 0-26 26-52 0-26 26-52 0-26 26-52 0-26 26-52 0z" fill="#f0604a"/>
    <rect x="90" y="268" width="270" height="20" rx="7" fill="#b5733c"/>${toy(523, jar(108, '#d6517a'))}${toy(587, jar(184, '#f6b73c'))}${toy(659, jar(260, '#35a1a8'))}
    <rect x="840" y="268" width="270" height="20" rx="7" fill="#b5733c"/>${toy(698, jar(860, '#4fa36b'))}${toy(880, jar(1036, '#f6b73c'))}
    ${toy(784, '<path d="M930 214h88l-10 54h-68z" fill="#35a1a8"/>')}`, 2.4)}</svg>`
