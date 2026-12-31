// Alle Tiere sind selbst gezeichnet, viewBox 0 0 100 100.
// Variante a und b unterscheiden sich in Form oder Muster, nicht nur in der Farbe.

import { shade, tint } from './shade.ts'

export type AnimalId = 'cat' | 'dog' | 'rabbit' | 'pig' | 'frog' | 'mouse' | 'chick' | 'owl' | 'cow' | 'sheep' | 'horse' | 'duck' | 'rooster'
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
/** Zuckt ab und zu: `ear` wächst nach oben, `flap` hängt herab (Schlappohr, Flügel). Bewegung in `common.css` */
const part = (kind: 'ear' | 'flap', side: 'left' | 'right', body: string) => `<g class="${kind} ${side}">${body}</g>`
const pair = (kind: 'ear' | 'flap', left: string, right: string) => part(kind, 'left', left) + part(kind, 'right', right)
const smile = (y: number) => line(`M42 ${y}q4 5 8 0q4 5 8 0`)

function cat(v: Variant) {
  const [fur, inner] = v === 'a' ? ['#f09a3e', '#ffd3a1'] : ['#8b93a7', '#f3b8bd']
  return `${pair(
    'ear',
    `<path d="M17 48 19 11 45 27z" fill="${fur}" stroke="${fur}" stroke-width="5" stroke-linejoin="round"/><path d="M24 34l1-14 12 9z" fill="${inner}"/>`,
    `<path d="M83 48 81 11 55 27z" fill="${fur}" stroke="${fur}" stroke-width="5" stroke-linejoin="round"/><path d="M76 34l-1-14-12 9z" fill="${inner}"/>`,
  )}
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
    ${pair('flap', `<path d="M27 20C8 20 4 45 9 62c3 9 14 8 16-1 2-12 6-26 12-36z" fill="${ear}"/>`, `<path d="M73 20c19 0 23 25 18 42-3 9-14 8-16-1-2-12-6-26-12-36z" fill="${ear}"/>`)}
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
  return `${pair(
    'ear',
    `<ellipse cx="35" cy="25" rx="10" ry="23" fill="${fur}" ${edge} transform="rotate(-8 35 25)"/><ellipse cx="35" cy="26" rx="5" ry="16" fill="${inner}" transform="rotate(-8 35 26)"/>`,
    right,
  )}
    <ellipse cx="50" cy="65" rx="33" ry="29" fill="${fur}" ${edge}/>${gloss(35, 48)}
    ${eyes(36, 64, 60, 5)}${cheeks(27, 73, 71)}
    <path d="M45 67h10l-5 6z" fill="#e2616b"/>
    ${mouth(`<path d="M45 78h10v8a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2z" fill="#fff" stroke="${INK}" stroke-width="1.500"/>${line('M50 79v8', 1.5)}${smile(76)}`, 82, 0.8)}`
}

function pig(v: Variant) {
  const [skin, dark] = v === 'a' ? ['#f7a8b8', '#e67f96'] : ['#f3c3b2', '#6b4a43']
  const ear = (d: string) => `<path d="${d}" fill="${v === 'a' ? dark : '#dd9a88'}" stroke="${v === 'a' ? dark : '#dd9a88'}" stroke-width="5" stroke-linejoin="round"/>`
  return `${pair('ear', ear('M16 42 15 15 40 25z'), ear('M84 42l1-27-25 10z'))}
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
  const ear = (x: number) => `<circle cx="${x}" cy="32" r="21" fill="${fur}"/><circle cx="${x}" cy="32" r="13" fill="${inner}"/>`
  return `${pair('ear', ear(24), ear(76))}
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
    ${pair('flap', '<path d="M14 58q-10 12 2 20 5-6 6-13z" fill="#eeb01f"/>', '<path d="M86 58q10 12-2 20-5-6-6-13z" fill="#eeb01f"/>')}
    ${v === 'b'
      ? `<path d="M15 42C16 18 32 6 50 6s34 12 35 36l-10-8-9 9-8-9-8 9-8-9-9 9-9-9z" fill="#fffdf6" stroke="#d8cdb8" stroke-width="2" stroke-linejoin="round"/>`
      : ''}
    ${eyes(35, 65, 54, 5)}${cheeks(26, 74, 66)}
    <path d="M39 62q11-8 22 0L50 75z" fill="#f08a24"/>${mouth(line('M39.500 62.500q10.500 5 21 0', 2, '#b85d0d'), 67, 0.55)}`
}

function owl(v: Variant) {
  const [body, face, wing] = v === 'a' ? ['#8a6bb0', '#e9def5', '#6a4c91'] : ['#a4693c', '#f6e3c5', '#754621']
  return `<path d="M16 12q13 7 34 7t34-7q4 20 3 42c0 26-16 39-37 39S13 80 13 54q-1-22 3-42z" fill="${body}"/>
    ${pair('flap', `<path d="M13 50q-3 26 13 36 5-22-13-36z" fill="${wing}"/>`, `<path d="M87 50q3 26-13 36-5-22 13-36z" fill="${wing}"/>`)}
    ${cast(34, 45, 18, 18)}${cast(66, 45, 18, 18)}<g fill="${face}"><circle cx="34" cy="42" r="18"/><circle cx="66" cy="42" r="18"/></g>
    ${v === 'a' ? eyes(35, 65, 42, 9) : sleepyEyes(35, 65, 42, line('M24 42q10 9 20 0M56 42q10 9 20 0', 4), 9)}
    <path d="M43 50h14l-7 13z" fill="#f4a72c"/>${mouth('', 60, 0.65)}
    ${v === 'a'
      ? line('M38 70q4 5 8 0M54 70q4 5 8 0M46 79q4 5 8 0', 3, face)
      : `<path d="M32 70h36q-1 17-18 19-17-2-18-19z" fill="${face}"/>` + line('M41 76v5M50 76v7M59 76v5', 3, wing)}`
}

function cow(v: Variant) {
  const [fur, patch, ear] = v === 'a' ? ['#fdfaf5', '#4d4543', '#4d4543'] : ['#b5713f', '#fdf3e3', '#8f5529']
  return `<path d="M27 26Q14 20 17 6q12 4 20 14zM73 26q13-6 10-20-12 4-20 14z" fill="#e8d3a8"/>
    ${pair('flap', `<path d="M22 36Q4 28 3 42q6 12 21 9z" fill="${ear}"/>`, `<path d="M78 36q18-8 19 6-6 12-21 9z" fill="${ear}"/>`)}
    <path d="M50 14c22 0 31 14 30 34-1 26-12 44-30 44S21 74 20 48c-1-20 8-34 30-34z" fill="${fur}" ${v === 'a' ? 'stroke="#dcd0c2" stroke-width="2"' : ''}/>
    ${v === 'a' ? `<path d="M55 15c17 1 25 12 24 30-5 11-18 11-22 1-4-9-6-20-2-31z" fill="${patch}"/><circle cx="65" cy="42" r="8" fill="#fdfaf5"/>` : `<path d="M50 15q9 14 6 40H44q-3-26 6-40z" fill="${patch}"/>`}
    ${gloss(36, 26)}${eyes(35, 65, 43, 5)}
    ${cast(50, 73, 27, 18)}<ellipse cx="50" cy="71" rx="27" ry="18" fill="#f6b9b4"/>
    <g fill="#a85a5c"><ellipse cx="40" cy="65" rx="3.500" ry="4.500"/><ellipse cx="60" cy="65" rx="3.500" ry="4.500"/></g>${mouth(line('M41 78q9 6 18 0'), 79, 0.7)}`
}

function sheep(v: Variant) {
  const [wool, face] = v === 'a' ? ['#fffdf6', '#f3cfb4'] : ['#efe4d0', '#4d4543']
  const curls = [[50, 18, 17], [29, 25, 15], [71, 25, 15], [17, 44, 14], [83, 44, 14], [19, 64, 13], [81, 64, 13]]
  return `<g fill="${wool}" stroke="#d8cdb8" stroke-width="2">${curls.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <ellipse cx="50" cy="50" rx="33" ry="34" fill="${wool}"/>
    ${pair('flap', `<path d="M25 48Q6 46 8 60q9 9 21 1z" fill="${face}"/>`, `<path d="M75 48q19-2 17 12-9 9-21 1z" fill="${face}"/>`)}
    <ellipse cx="50" cy="62" rx="25" ry="30" fill="${face}"/>${v === 'a' ? cheeks(33, 67, 71) : ''}
    ${v === 'b' ? `<g fill="#fffdf6"><circle cx="40" cy="54" r="8.500"/><circle cx="60" cy="54" r="8.500"/></g>` : ''}${eyes(40, 60, 54, 5)}
    <g fill="${wool}" stroke="#d8cdb8" stroke-width="1.500"><circle cx="38" cy="33" r="10"/><circle cx="62" cy="33" r="10"/><circle cx="50" cy="29" r="12"/></g>
    <path d="M44 69h12l-6 7z" fill="#e2616b"/>${mouth(v === 'a' ? smile(77) : line('M42 77q4 5 8 0q4 5 8 0', 3, '#fffdf6'), 81, 0.75)}`
}

function horse(v: Variant) {
  const [fur, mane, nose] = v === 'a' ? ['#a9693a', '#4a2c1c', '#d9a880'] : ['#f1ebe2', '#e0a95a', '#e9c5bb']
  const ear = (outer: string, inner: string) => `<path d="${outer}" fill="${fur}" stroke="${fur}" stroke-width="4" stroke-linejoin="round"/><path d="${inner}" fill="${nose}"/>`
  return `${pair('ear', ear('M28 32 25 4l19 17z', 'M30 22l-2-11 9 8z'), ear('M72 32l3-28-19 17z', 'M70 22l2-11-9 8z'))}
    <path d="M30 20q-20 12-17 48 9-6 13-22zM70 20q20 12 17 48-9-6-13-22z" fill="${mane}"/>
    <path d="M50 15c18 0 27 11 26 28-1 17-6 26-7 36-2 11-10 15-19 15s-17-4-19-15c-1-10-6-19-7-36-1-17 8-28 26-28z" fill="${fur}" ${v === 'b' ? 'stroke="#d3c8b8" stroke-width="2"' : ''}/>
    ${v === 'a' ? `<path d="M50 30q8 8 4 30h-8q-4-22 4-30z" fill="#fdf3e3"/>` : ''}
    <path d="M36 14q14-14 28 0 2 13-6 21-4-7-8-9-3 8-10 11-6-10-4-23z" fill="${mane}"/>
    ${gloss(33, 36, 8, 6)}${eyes(34, 66, 47, 5)}
    ${cast(50, 78, 21, 16)}<ellipse cx="50" cy="77" rx="21" ry="16" fill="${nose}"/>
    <g fill="${INK}"><ellipse cx="42" cy="71" rx="2.800" ry="4"/><ellipse cx="58" cy="71" rx="2.800" ry="4"/></g>${mouth(line('M41 82q9 6 18 0'), 83, 0.65)}`
}

function duck(v: Variant) {
  const [head, bill] = v === 'a' ? ['#2f9e62', '#f4b52c'] : ['#fffdf6', '#f08a24']
  return `${v === 'b' ? line('M50 17q-10-4-9-12M50 17q1-8 9-12', 5, '#e6dcc6') : ''}
    <circle cx="50" cy="50" r="36" fill="${head}" ${v === 'b' ? 'stroke="#d8cdb8" stroke-width="2"' : ''}/>${gloss(34, 28)}
    ${v === 'a' ? `<path d="M22 73q28 17 56 0l-3 12q-25 14-50 0z" fill="#ffffff"/><g fill="#ffffff"><circle cx="34" cy="43" r="9"/><circle cx="66" cy="43" r="9"/></g>` : cheeks(22, 78, 60)}
    ${eyes(34, 66, 43, 5)}
    ${mouth(`<path d="M25 66q25 18 50 0-6 17-25 17T25 66z" fill="#c9751a"/>`, 76, 1)}
    <path d="M42 52q8-6 16 0 6 8 19 10 3 5-3 8-24 8-48 0-6-3-3-8 13-2 19-10z" fill="${bill}"/>
    <g fill="#8a5410"><circle cx="45" cy="59" r="1.800"/><circle cx="55" cy="59" r="1.800"/></g>`
}

function rooster(v: Variant) {
  const [body, tail] = v === 'a' ? ['#fffaf0', '#fffaf0'] : ['#c8632e', '#8f3d1c']
  const wing = (d: string) => `<path d="${d}" fill="${tail}" ${v === 'a' ? 'stroke="#dcd0c2" stroke-width="2"' : ''}/>`
  return `<path d="M50 24C38 27 27 21 27 12c6-3 10 0 12 4 0-9 5-13 11-13s11 4 11 13c2-4 6-7 12-4 0 9-11 15-23 12z" fill="#e23b36"/>
    <circle cx="50" cy="54" r="35" fill="${body}" ${v === 'a' ? 'stroke="#dcd0c2" stroke-width="2"' : ''}/>${gloss(35, 32)}
    ${pair('flap', wing('M17 56q-12 10-2 22 8-4 10-13z'), wing('M83 56q12 10 2 22-8-4-10-13z'))}
    ${v === 'b' ? `<path d="M19 68q31 22 62 0-6 21-31 21T19 68z" fill="#f2b541"/>` : ''}
    <path d="M43 70q-6 20 3 20 5-2 4-12-1 10 4 12 9 0 3-20z" fill="#e23b36"/>
    ${eyes(35, 65, 49, 5)}${cheeks(25, 75, 62)}
    <path d="M38 58q12-9 24 0L50 73z" fill="#f4a72c"/>${mouth(line('M38.500 58.500q11.500 5 23 0', 2, '#b85d0d'), 64, 0.6)}`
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
  cow: { draw: cow, names: ['Gefleckte Kuh', 'Braune Kuh'], fur: ['#f3ece2', '#b5713f'] },
  sheep: { draw: sheep, names: ['Weißes Schaf', 'Schaf mit dunklem Gesicht'], fur: ['#fffdf6', '#efe4d0'] },
  horse: { draw: horse, names: ['Braunes Pferd', 'Weißes Pferd'], fur: ['#a9693a', '#f1ebe2'] },
  duck: { draw: duck, names: ['Grüne Ente', 'Weiße Ente'], fur: ['#b98a5e', '#fffdf6'] },
  rooster: { draw: rooster, names: ['Weißer Hahn', 'Brauner Hahn'], fur: ['#fffaf0', '#c8632e'] },
}

export const ANIMAL_IDS = Object.keys(ANIMALS) as AnimalId[]
export const animalSvg = (id: AnimalId, v: Variant): string => shade(ANIMALS[id].draw(v))
export const animalName = (id: AnimalId, v: Variant): string => ANIMALS[id].names[v === 'a' ? 0 : 1]

/** Ganzes Tier am Tisch mit Bauch, Armen und Lätzchen, viewBox 0 0 100 132 */
export function guestSvg(id: AnimalId, v: Variant): string {
  const fur = ANIMALS[id].fur[v === 'a' ? 0 : 1]
  const arm = (side: string, x: number, bend: number) =>
    `<g class="arm ${side}"><path d="M${x} 106q${bend} 4 ${bend} 16" fill="none" stroke="${tint(fur, -0.12)}" stroke-width="14" stroke-linecap="round"/><circle cx="${x + bend}" cy="122" r="9" fill="${fur}"/></g>`
  return shade(`<path d="M15 132C13 104 30 86 50 86s37 18 35 46z" fill="${fur}"/><g class="nod">${ANIMALS[id].draw(v)}</g>
    <path d="M27 91q23 11 46 0l-5 24q-18 10-36 0z" fill="#ffffff"/><circle cx="50" cy="108" r="4" fill="#ef6f6c"/>${arm('left', 24, -14)}${arm('right', 76, 14)}`)
}

const tapsiEar = (x: number) => `<circle cx="${x}" cy="24" r="15" fill="#a86a3c"/><circle cx="${x}" cy="24" r="8" fill="#e3b27c"/>`
/** Tapsi, der Bär. Er ist das Maskottchen und kommt deshalb nicht als Karte vor. */
export const tapsiFace = shade(`<g class="tapsi">${pair('ear', tapsiEar(22), tapsiEar(78))}
  <ellipse cx="50" cy="54" rx="40" ry="37" fill="#a86a3c"/>${gloss(34, 30, 18, 9)}
  ${cast(50, 71, 21, 17)}<ellipse cx="50" cy="68" rx="21" ry="17" fill="#f3d7b2"/>
  ${eyes(33, 67, 48, 5.5)}${cheeks(20, 80, 62)}
  <ellipse cx="50" cy="60" rx="8" ry="5.500" fill="${INK}"/><ellipse cx="47.500" cy="58" rx="2.500" ry="1.300" fill="#fff" opacity=".7"/>
  ${line('M50 65v5M40 71q10 9 20 0')}</g>`)
