// Alle Tiere sind selbst gezeichnet, viewBox 0 0 100 100.
// Variante a und b unterscheiden sich in Form oder Muster, nicht nur in der Farbe.

import { shade, tint } from './shade.ts'

export type AnimalId = 'cat' | 'dog' | 'rabbit' | 'pig' | 'frog' | 'mouse' | 'chick' | 'owl'
export type Variant = 'a' | 'b'

const INK = '#3b2a24'

// Mimik: Was mit display="none" beginnt, blendet erst `common.css` bei Gästen ein. `look` folgt dem Finger.
const dots = (left: number, right: number, y: number, r: number) =>
  `<g class="blink"><g class="look">${[left, right]
    .map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff"/>`)
    .join('')}</g></g>`
/** Vor Freude zugekniffen oder vor Ekel zusammengekniffen */
const moods = (left: number, right: number, y: number) =>
  `<g class="joy" display="none">${line(`M${left - 7} ${y + 3}q7-10 14 0M${right - 7} ${y + 3}q7-10 14 0`, 4)}</g>
  <g class="yuck" display="none">${line(`M${left - 5} ${y - 6}l10 6-10 6M${right + 5} ${y - 6}l-10 6 10 6`, 4)}</g>`
const eyes = (left: number, right: number, y: number, r = 4.5) => dots(left, right, y, r) + moods(left, right, y)
/** Schläft, bis Essen kommt */
const sleepyEyes = (left: number, right: number, y: number, closed = line(`M${left - 6} ${y}q6 6 12 0M${right - 6} ${y}q6 6 12 0`), r = 5) =>
  `<g class="lids">${closed}</g><g class="awake" display="none">${dots(left, right, y, r)}</g>${moods(left, right, y)}`
/** Geschlossener Mund, dazu offener Mund und Zunge an derselben Stelle */
const mouth = (closed: string, y: number, size = 1) =>
  `<g class="lips">${closed}</g><g class="maw" display="none"><g transform="translate(50 ${y}) scale(${size})"><g class="jaw"><ellipse cx="0" cy="0" rx="14" ry="12" fill="#6e1f33"/><ellipse cx="0" cy="6" rx="9" ry="5" style="fill:var(--tongue,#ec6f7b)"/></g></g></g>
  <g class="lick" display="none"><g transform="translate(50 ${y}) scale(${size})"><path d="M-8-3h16v12a8 8 0 0 1-16 0z" style="fill:var(--tongue,#ec6f7b)" stroke="${INK}" stroke-opacity=".35" stroke-width="1.500"/><path d="M0-1v9" stroke="${INK}" stroke-opacity=".3" stroke-width="2"/></g></g>`
const line = (d: string, width = 3, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const cheeks = (left: number, right: number, y: number, color = '#f28f8f') =>
  `<g fill="${color}" opacity=".55"><circle cx="${left}" cy="${y}" r="6"/><circle cx="${right}" cy="${y}" r="6"/></g>`
/** Weicher Glanz auf der Stirn */
const gloss = (cx: number, cy: number, rx = 15, ry = 8) =>
  `<radialGradient id="gloss"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#gloss)" transform="rotate(-18 ${cx} ${cy})"/>`
/** Schatten, den ein Teil auf das dahinter liegende wirft */
const cast = (cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#2d1432" opacity=".16"/>`
const smile = (y: number) => line(`M42 ${y}q4 5 8 0q4 5 8 0`)

function cat(v: Variant) {
  const [fur, inner] = v === 'a' ? ['#f09a3e', '#ffd3a1'] : ['#8b93a7', '#f3b8bd']
  return `<path d="M17 48 19 11 45 27zM83 48 81 11 55 27z" fill="${fur}" stroke="${fur}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M24 34l1-14 12 9zM76 34l-1-14-12 9z" fill="${inner}"/>
    <ellipse cx="50" cy="57" rx="38" ry="33" fill="${fur}"/>${gloss(33, 38)}
    ${v === 'a'
      ? line('M50 27v13M39 29l2 9M61 29l-2 9M15 55l9 2M15 65l9-1M85 55l-9 2M85 65l-9-1', 4, '#b9631a') + eyes(35, 65, 54, 5)
      : `<ellipse cx="50" cy="71" rx="20" ry="15" fill="#fff"/>` + sleepyEyes(33, 67, 54)}
    <path d="M45 63h10l-5 6z" fill="#e2616b"/>${mouth(smile(71), 78, 0.8)}
    ${line('M8 66l14 2M8 76l14-3M92 66l-14 2M92 76l-14-3', 2)}`
}

function dog(v: Variant) {
  const [fur, ear] = v === 'a' ? ['#b87945', '#7b4a27'] : ['#fdfaf3', '#4d4543']
  return `<ellipse cx="50" cy="52" rx="33" ry="37" fill="${fur}" ${v === 'b' ? 'stroke="#d9cfbd" stroke-width="2"' : ''}/>
    ${v === 'b' ? `<ellipse cx="64" cy="44" rx="14" ry="16" fill="${ear}"/><circle cx="64" cy="46" r="7.500" fill="#fff"/>` : ''}
    <path d="M27 20C8 20 4 45 9 62c3 9 14 8 16-1 2-12 6-26 12-36z" fill="${ear}"/>
    <path d="M73 20c19 0 23 25 18 42-3 9-14 8-16-1-2-12-6-26-12-36z" fill="${ear}"/>
    ${cast(50, 73, 20, 16)}<ellipse cx="50" cy="70" rx="20" ry="16" fill="${v === 'a' ? '#f0d2ab' : '#f3eadb'}"/>
    ${gloss(40, 25)}${eyes(36, 64, 46)}
    ${mouth(`<path d="M44 78h12v8a6 6 0 0 1-12 0z" fill="#ec6f7b"/>${line('M50 67v7M39 74q6 6 11 0q5 6 11 0')}`, 78, 0.9)}
    <ellipse cx="50" cy="62" rx="8" ry="5.500" fill="${INK}"/>`
}

function rabbit(v: Variant) {
  const [fur, inner] = v === 'a' ? ['#fdfaf5', '#f7b6c2'] : ['#a9784f', '#e8c3a0']
  const edge = v === 'a' ? 'stroke="#dcd0c2" stroke-width="2"' : ''
  const right =
    v === 'a'
      ? `<ellipse cx="65" cy="25" rx="10" ry="23" fill="${fur}" ${edge} transform="rotate(8 65 25)"/><ellipse cx="65" cy="26" rx="5" ry="16" fill="${inner}" transform="rotate(8 65 26)"/>`
      : `<path d="M56 42C54 14 66 6 76 13c12 8 18 20 14 29-3 6-11 4-13-2-2-7-6-10-8-8-3 3-2 8-1 12z" fill="${fur}"/><path d="M76 13c12 8 18 20 14 29-3 6-11 4-13-2-1-10 1-18-1-27z" fill="#8a5d39"/>`
  return `<ellipse cx="35" cy="25" rx="10" ry="23" fill="${fur}" ${edge} transform="rotate(-8 35 25)"/>
    <ellipse cx="35" cy="26" rx="5" ry="16" fill="${inner}" transform="rotate(-8 35 26)"/>${right}
    <ellipse cx="50" cy="65" rx="33" ry="29" fill="${fur}" ${edge}/>${gloss(35, 48)}
    ${eyes(36, 64, 60, 5)}${cheeks(27, 73, 71)}
    <path d="M45 67h10l-5 6z" fill="#e2616b"/>
    ${mouth(`<path d="M45 78h10v8a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2z" fill="#fff" stroke="${INK}" stroke-width="1.500"/>${line('M50 79v8', 1.5)}${smile(76)}`, 82, 0.8)}`
}

function pig(v: Variant) {
  const [skin, dark] = v === 'a' ? ['#f7a8b8', '#e67f96'] : ['#f3c3b2', '#6b4a43']
  return `<path d="M16 42 15 15 40 25zM84 42l1-27-25 10z" fill="${v === 'a' ? dark : '#dd9a88'}" stroke="${v === 'a' ? dark : '#dd9a88'}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="50" cy="55" r="37" fill="${skin}"/>${gloss(34, 31)}
    ${v === 'b' ? `<g fill="${dark}"><path d="M54 18.500c12 1 22 8 28 18-3 9-15 11-22 5-6-5-9-15-6-23z"/><circle cx="22" cy="72" r="8"/><circle cx="76" cy="77" r="6"/></g><circle cx="66" cy="45" r="8" fill="${skin}"/>` : cheeks(24, 76, 66, '#e2577a')}
    ${eyes(34, 66, 46)}
    ${cast(50, 65, 17, 12)}<ellipse cx="50" cy="62" rx="17" ry="12" fill="${v === 'a' ? dark : '#dd9a88'}"/>
    <g fill="${INK}"><ellipse cx="44" cy="62" rx="3" ry="4.500"/><ellipse cx="56" cy="62" rx="3" ry="4.500"/></g>
    ${mouth(line('M41 80q9 7 18 0'), 82, 0.75)}`
}

function frog(v: Variant) {
  const [skin, dark] = v === 'a' ? ['#6cbf4b', '#4a9a31'] : ['#3fa7a0', '#f4c542']
  return `<g fill="${skin}"><circle cx="28" cy="30" r="18"/><circle cx="72" cy="30" r="18"/><ellipse cx="50" cy="60" rx="42" ry="31"/></g>
    ${gloss(50, 42, 20, 7)}<g fill="#ffffff"><circle cx="28" cy="29" r="12"/><circle cx="72" cy="29" r="12"/></g>${eyes(30, 70, 30, 6.5)}
    ${v === 'b'
      ? `<g fill="${dark}"><circle cx="50" cy="40" r="6"/><circle cx="17" cy="56" r="5"/><circle cx="83" cy="56" r="5"/><circle cx="35" cy="83" r="5"/><circle cx="65" cy="83" r="5"/></g>${mouth(`<ellipse cx="50" cy="68" rx="13" ry="9" fill="${INK}"/><ellipse cx="50" cy="73" rx="8" ry="4" fill="#ec6f7b"/>`, 70, 1.2)}`
      : `${cheeks(19, 81, 62)}${mouth(line('M24 62q26 24 52 0', 4), 71, 1.3)}`}
    <g fill="${v === 'a' ? dark : '#2a7d77'}"><circle cx="46" cy="53" r="1.800"/><circle cx="54" cy="53" r="1.800"/></g>`
}

function mouse(v: Variant) {
  const [fur, inner] = v === 'a' ? ['#a7a3b5', '#f5bcc8'] : ['#d9b58a', '#f8dcc0']
  return `<g fill="${fur}"><circle cx="24" cy="32" r="21"/><circle cx="76" cy="32" r="21"/></g>
    <g fill="${inner}"><circle cx="24" cy="32" r="13"/><circle cx="76" cy="32" r="13"/></g>
    <path d="M50 28c22 0 33 15 31 31-2 17-20 33-31 33S21 76 19 59c-2-16 9-31 31-31z" fill="${fur}"/>${gloss(38, 39)}
    ${eyes(37, 63, 56, 5)}${cheeks(29, 71, 69)}
    <circle cx="50" cy="76" r="6" fill="${v === 'a' ? '#e2616b' : INK}"/>${mouth(line('M44 85q6 4 12 0'), 86, 0.6)}
    ${line('M10 72l16 2M12 84l15-5M90 72l-16 2M88 84l-15-5', 2)}
    ${v === 'b' ? `<g fill="#d9534f"><path d="M50 28 30 15q-5 13 2 24zM50 28l20-13q5 13-2 24z"/><circle cx="50" cy="28" r="7" fill="#b13b38"/></g>` : ''}`
}

function chick(v: Variant) {
  const body = '#fbd34d'
  return `${v === 'a' ? line('M50 18q-9-3-8-12M50 18q0-8 3-13M50 18q8-2 11-9', 5, '#eeb01f') : ''}
    <circle cx="50" cy="55" r="37" fill="${body}"/>${v === 'a' ? gloss(34, 32) : cast(50, 38, 35, 9)}
    <path d="M14 58q-10 12 2 20 5-6 6-13zM86 58q10 12-2 20-5-6-6-13z" fill="#eeb01f"/>
    ${v === 'b'
      ? `<path d="M15 42C16 18 32 6 50 6s34 12 35 36l-10-8-9 9-8-9-8 9-8-9-9 9-9-9z" fill="#fffdf6" stroke="#d8cdb8" stroke-width="2" stroke-linejoin="round"/>`
      : ''}
    ${eyes(35, 65, 54, 5)}${cheeks(26, 74, 66)}
    <path d="M39 62q11-8 22 0L50 75z" fill="#f08a24"/>${mouth(line('M39.500 62.500q10.500 5 21 0', 2, '#b85d0d'), 67, 0.55)}`
}

function owl(v: Variant) {
  const [body, face, wing] = v === 'a' ? ['#8a6bb0', '#e9def5', '#6a4c91'] : ['#a4693c', '#f6e3c5', '#754621']
  return `<path d="M16 12q13 7 34 7t34-7q4 20 3 42c0 26-16 39-37 39S13 80 13 54q-1-22 3-42z" fill="${body}"/>
    <path d="M13 50q-3 26 13 36 5-22-13-36zM87 50q3 26-13 36-5-22 13-36z" fill="${wing}"/>
    ${cast(34, 45, 18, 18)}${cast(66, 45, 18, 18)}<g fill="${face}"><circle cx="34" cy="42" r="18"/><circle cx="66" cy="42" r="18"/></g>
    ${v === 'a' ? eyes(35, 65, 42, 9) : sleepyEyes(35, 65, 42, line('M24 42q10 9 20 0M56 42q10 9 20 0', 4), 9)}
    <path d="M43 50h14l-7 13z" fill="#f4a72c"/>${mouth('', 60, 0.65)}
    ${v === 'a'
      ? line('M38 70q4 5 8 0M54 70q4 5 8 0M46 79q4 5 8 0', 3, face)
      : `<path d="M32 70h36q-1 17-18 19-17-2-18-19z" fill="${face}"/>` + line('M41 76v5M50 76v7M59 76v5', 3, wing)}`
}

const ANIMALS: Record<AnimalId, { draw: (v: Variant) => string; names: [a: string, b: string]; fur: [a: string, b: string] }> = {
  cat: { draw: cat, names: ['Getigerte Katze', 'Müde Katze'], fur: ['#f09a3e', '#8b93a7'] },
  dog: { draw: dog, names: ['Brauner Hund', 'Hund mit Fleck'], fur: ['#b87945', '#f3eadb'] },
  rabbit: { draw: rabbit, names: ['Weißer Hase', 'Hase mit Knickohr'], fur: ['#f3ece2', '#a9784f'] },
  pig: { draw: pig, names: ['Rosa Schwein', 'Geflecktes Schwein'], fur: ['#f7a8b8', '#f3c3b2'] },
  frog: { draw: frog, names: ['Grüner Frosch', 'Quakender Frosch'], fur: ['#6cbf4b', '#3fa7a0'] },
  mouse: { draw: mouse, names: ['Graue Maus', 'Maus mit Schleife'], fur: ['#a7a3b5', '#d9b58a'] },
  chick: { draw: chick, names: ['Küken', 'Küken mit Eierschale'], fur: ['#fbd34d', '#fbd34d'] },
  owl: { draw: owl, names: ['Wache Eule', 'Schlafende Eule'], fur: ['#8a6bb0', '#a4693c'] },
}

export const ANIMAL_IDS = Object.keys(ANIMALS) as AnimalId[]
export const animalSvg = (id: AnimalId, v: Variant): string => shade(ANIMALS[id].draw(v))
export const animalName = (id: AnimalId, v: Variant): string => ANIMALS[id].names[v === 'a' ? 0 : 1]

/** Ganzes Tier am Tisch mit Bauch, Armen und Lätzchen, viewBox 0 0 100 132 */
export function guestSvg(id: AnimalId, v: Variant): string {
  const fur = ANIMALS[id].fur[v === 'a' ? 0 : 1]
  const arm = (side: string, x: number, bend: number) =>
    `<g class="arm ${side}"><path d="M${x} 106q${bend} 4 ${bend} 16" fill="none" stroke="${tint(fur, -0.12)}" stroke-width="14" stroke-linecap="round"/><circle cx="${x + bend}" cy="122" r="9" fill="${fur}"/></g>`
  return shade(`<path d="M15 132C13 104 30 86 50 86s37 18 35 46z" fill="${fur}"/>${ANIMALS[id].draw(v)}
    <path d="M27 91q23 11 46 0l-5 24q-18 10-36 0z" fill="#ffffff"/><circle cx="50" cy="108" r="4" fill="#ef6f6c"/>${arm('left', 24, -14)}${arm('right', 76, 14)}`)
}

/** Tapsi, der Bär. Er ist das Maskottchen und kommt deshalb nicht als Karte vor. */
export const tapsiFace = shade(`<g fill="#a86a3c"><circle cx="22" cy="24" r="15"/><circle cx="78" cy="24" r="15"/></g>
  <g fill="#e3b27c"><circle cx="22" cy="24" r="8"/><circle cx="78" cy="24" r="8"/></g>
  <ellipse cx="50" cy="54" rx="40" ry="37" fill="#a86a3c"/>${gloss(34, 30, 18, 9)}
  ${cast(50, 71, 21, 17)}<ellipse cx="50" cy="68" rx="21" ry="17" fill="#f3d7b2"/>
  ${eyes(33, 67, 48, 5.5)}${cheeks(20, 80, 62)}
  <ellipse cx="50" cy="60" rx="8" ry="5.500" fill="${INK}"/><ellipse cx="47.500" cy="58" rx="2.500" ry="1.300" fill="#fff" opacity=".7"/>
  ${line('M50 65v5M40 71q10 9 20 0')}`)
