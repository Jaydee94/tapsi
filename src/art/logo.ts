import { tapsiFace } from './animals.ts'
import { paw } from './icons.ts'
import { shade, tint } from './shade.ts'

// Buchstaben als dicke runde Striche, damit das Logo ohne Schriftdatei überall gleich aussieht.
const LETTERS: { d: string; color: string; turn: string }[] = [
  { d: 'M34 164h68M68 164v84', color: '#e4574c', turn: '-6 68 206' },
  { d: 'M172 222a26 26 0 1 1-52 0 26 26 0 1 1 52 0M172 196v52', color: '#f6a623', turn: '4 146 222' },
  { d: 'M212 222a26 26 0 1 1 52 0 26 26 0 1 1-52 0M212 196v84', color: '#4fae5b', turn: '-3 238 222' },
  { d: 'M337 203c-8-9-40-11-40 6 0 18 42 9 42 27 0 17-34 16-44 5', color: '#3f86d6', turn: '5 318 222' },
  { d: 'M382 198v50', color: '#a75cc4', turn: '-4 382 222' },
]
const DEPTH = 11

const stroke = (d: string, width: number, color: string, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`

const letters = LETTERS.map(({ d, color, turn }, i) => {
  const side = Array.from({ length: DEPTH }, (_, z) =>
    stroke(d, 27, tint(color, -0.42), `transform="translate(0 ${DEPTH - z})"`),
  ).join('')
  return `<linearGradient id="l${i}" x1="0" y1="150" x2="0" y2="280" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${tint(color, 0.3)}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${tint(color, -0.12)}"/></linearGradient>
    <g class="letter" style="--i:${i}"><g transform="rotate(${turn})">${side}${stroke(d, 27, `url(#l${i})`)}
    ${stroke(d, 5, '#fff', 'opacity=".5" transform="translate(-3 -6)"')}</g></g>`
}).join('')

// Weißer Rand hinter allen Buchstaben hält das Logo auf jedem Hintergrund lesbar.
const outline = LETTERS.map(({ d, turn }, i) =>
  `<g class="letter" style="--i:${i}"><g transform="rotate(${turn})">${stroke(d, 47, '#fffaf0')}${stroke(d, 47, '#fffaf0', `transform="translate(0 ${DEPTH})"`)}</g></g>`,
).join('')

const paws = shade(`<g fill="#a86a3c"><ellipse cx="168" cy="178" rx="17" ry="14"/><ellipse cx="264" cy="178" rx="17" ry="14"/></g>`)

/** Tapsi schaut über seinen Namen, der i-Punkt ist seine Pfote. */
export const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 430 306" role="img" aria-label="Tapsi">
  <g class="rise"><svg x="136" y="26" width="160" height="160" viewBox="0 0 100 100">${tapsiFace}</svg></g>
  ${outline}<g class="letter" style="--i:5"><circle cx="380" cy="160" r="29" fill="#fffaf0"/></g>
  ${letters}
  <g class="letter" style="--i:5"><svg x="358" y="137" width="44" height="44" viewBox="0 0 100 100">${paw('#a75cc4')}</svg></g>
  <g class="rise">${paws}</g>
</svg>`
