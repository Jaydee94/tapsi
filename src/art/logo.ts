import { tapsiFace } from './animals.ts'
import { paw } from './icons.ts'
import { shade, tint } from './shade.ts'

// Buchstaben als dicke runde Striche, damit das Logo ohne Schriftdatei überall gleich aussieht.
const LETTERS: { d: string; color: string; turn: string }[] = [
  { d: 'M34 164h68M68 164v84', color: '#f0604a', turn: '-6 68 206' },
  { d: 'M172 222a26 26 0 1 1-52 0 26 26 0 1 1 52 0M172 196v52', color: '#f6b73c', turn: '4 146 222' },
  { d: 'M212 222a26 26 0 1 1 52 0 26 26 0 1 1-52 0M212 196v84', color: '#4fa36b', turn: '-3 238 222' },
  { d: 'M337 203c-8-9-40-11-40 6 0 18 42 9 42 27 0 17-34 16-44 5', color: '#35a1a8', turn: '5 318 222' },
  { d: 'M382 198v50', color: '#7b4b94', turn: '-4 382 222' },
]

const stroke = (d: string, width: number, color: string, y: number, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 ${y})" ${extra}/>`
const SHADOW = 'opacity=".22"'

const letters = LETTERS.map(({ d, color, turn }, i) =>
  `<g class="letter" style="--i:${i}"><g transform="rotate(${turn})">${stroke(d, 28, '#1d1433', 7, SHADOW)}${stroke(d, 28, tint(color, -0.3), 3)}${stroke(d, 28, color, 0)}</g></g>`,
).join('')

// Heller Papierrand hinter allen Buchstaben hält das Logo auf jedem Hintergrund lesbar.
const outline = LETTERS.map(({ d, turn }, i) =>
  `<g class="letter" style="--i:${i}"><g transform="rotate(${turn})">${stroke(d, 48, '#1d1433', 13, SHADOW)}${stroke(d, 48, '#d8c7a2', 5)}${stroke(d, 48, '#fffaef', 0)}</g></g>`,
).join('')

const paws = shade(`<g fill="#a86a3c"><ellipse cx="168" cy="178" rx="17" ry="14"/><ellipse cx="264" cy="178" rx="17" ry="14"/></g>`)

/** Tapsi schaut über seinen Namen, der i-Punkt ist seine Pfote. */
export const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 430 306" role="img" aria-label="Tapsi">
  <g class="rise"><svg x="136" y="26" width="160" height="160" viewBox="0 0 100 100">${tapsiFace}</svg></g>
  ${outline}<g class="letter" style="--i:5"><circle cx="380" cy="165" r="29" fill="#d8c7a2"/><circle cx="380" cy="160" r="29" fill="#fffaef"/></g>
  ${letters}
  <g class="letter" style="--i:5"><svg x="358" y="137" width="44" height="44" viewBox="0 0 100 100">${paw('#7b4b94')}</svg></g>
  <g class="rise">${paws}</g>
</svg>`
