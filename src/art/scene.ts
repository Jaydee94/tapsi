import { animalSvg } from './animals.ts'
import { rosette } from './paper.ts'
import { shade } from './shade.ts'

/** Antippbar: hüpft und klingt in dieser Tonhöhe. Was `does` zusätzlich bewirkt, steht in `toys.ts` */
export const toy = (hz: number, body: string, does = '') => `<g data-toy="${hz}"${does && ` data-does="${does}"`}>${body}</g>`

const cloud = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-34 34q-16-34 20-40 6-38 46-30 34-26 58 10 40-6 44 34 4 26-24 26z" fill="#fffaef"/>${rain}</g>`
const butterfly = (className: string, color: string, hz: number) =>
  `<g class="butterfly ${className}">${toy(hz, `<circle r="26" fill-opacity="0"/><g class="wings" fill="${color}"><ellipse cx="-13" cy="-8" rx="13" ry="16" transform="rotate(-24 -13 -8)"/><ellipse cx="13" cy="-8" rx="13" ry="16" transform="rotate(24 13 -8)"/><circle cx="-9" cy="11" r="9"/><circle cx="9" cy="11" r="9"/></g><rect x="-2.500" y="-14" width="5" height="32" rx="2.500" fill="#3b2a24"/>`)}</g>`
const tree = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="-9" y="10" width="18" height="54" fill="#8a5a37"/><path d="M0-96L52-10H-52Z" fill="#2c7d62"/><path d="M0-54L64 36H-64Z" fill="#3b9270"/></g>`
const flower = (x: number, y: number, color: string) =>
  `<g transform="translate(${x} ${y})"><g class="bloom" fill="${color}"><circle cx="0" cy="-9" r="7"/><circle cx="9" cy="-2" r="7"/><circle cx="5" cy="8" r="7"/><circle cx="-5" cy="8" r="7"/><circle cx="-9" cy="-2" r="7"/><circle r="5" fill="#fbd34d"/></g></g>`

const rain = `<g class="rain" fill="#7cc6ee">${[-26, -4, 18, 40, 62].map((x, i) => `<path class="drop" d="M${x} ${44 + (i % 2) * 10}q9 14 0 20-9-6 0-20z"/>`).join('')}</g>`
const fruit = (x: number, y: number) => `<g class="fruit"><circle cx="${x}" cy="${y}" r="11" fill="#e4574c"/><path class="leaf" d="M${x} ${y - 10}q4-10 12-9-2 9-12 9z" fill="#4fa36b"/></g>`

const swaying = (body: string) => `<g class="sway">${body}</g>`
const STARS = [[120, 120, 5], [260, 300, 4], [420, 110, 6], [560, 260, 4], [690, 120, 5], [760, 340, 4], [1000, 110, 6], [1090, 300, 4]]
/** Hase im Heißluftballon */
const balloon = `<svg x="-26" y="62" width="52" height="52" viewBox="0 0 100 100">${animalSvg('rabbit', 'a')}</svg>
  <path d="M-24 56l6 48M24 56l-6 48" stroke="#8a5427" stroke-width="3"/><rect x="-24" y="98" width="48" height="30" rx="8" fill="#c98240"/>
  <path d="M0-70c44 0 64 30 62 62-2 28-34 52-44 66h-36c-10-14-42-38-44-66-2-32 18-62 62-62z" fill="#ee6d5b"/>
  <path d="M0-70c18 0 26 30 25 62-1 28-13 52-16 66H-9c-3-14-15-38-16-66-1-32 7-62 25-62z" fill="#ffd84a"/>`

/** Wiese hinter allen Bildschirmen, unten verankert und seitlich beschnitten. */
export const scene = `<svg class="scene" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${shade(`
  ${toy(1047, `<g class="sun"><g class="rays"><g transform="translate(850 225)"><path class="ray" d="${rosette(100, 16, 0.14)}" fill="#ffd27a"/></g></g><circle cx="850" cy="225" r="64" fill="#f6b73c"/></g>`, 'night')}
  <g class="night"><rect class="sky" x="-400" y="-300" width="2000" height="1300" fill="#2b3a6b"/><g class="stars-far" fill="#fff6cf">${STARS.map(([x, y, r]) => `<circle class="far" cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></g>
  ${toy(1047, `<g class="moon"><path d="M880 165a62 62 0 1 0 32 104 54 54 0 0 1-32-104z" fill="#fff1c9"/></g>`, 'night')}
  <g class="balloon">${toy(523, balloon)}</g>
  <g class="cloud">${toy(392, cloud(190, 230, 1), 'rain')}</g><g class="cloud slow">${toy(440, cloud(960, 270, 1), 'rain')}${toy(494, cloud(330, 160, 0.6), 'rain')}</g>
  <path d="M-400 760Q300 560 700 680T1600 600V1300H-400Z" fill="#a9cf6b"/>
  ${toy(262, swaying(tree(1010, 610, 0.9)) + fruit(990, 600), 'fruit')}${toy(330, swaying(tree(890, 640, 0.6)) + fruit(880, 630), 'fruit')}
  <g class="peek">${toy(740, `<svg x="470" y="640" width="96" height="96" viewBox="0 0 100 100">${animalSvg('mouse', 'b')}</svg>`)}</g>
  <path d="M-400 800Q200 620 620 770T1600 740V1300H-400Z" fill="#4fa36b"/>
  ${toy(262, swaying(tree(200, 660, 1.1)) + fruit(180, 650), 'fruit')}${toy(330, swaying(tree(330, 690, 0.65)) + fruit(340, 680), 'fruit')}
  ${toy(659, swaying(flower(420, 790, '#e4574c')))}${toy(698, swaying(flower(560, 850, '#ffffff')))}${toy(784, swaying(flower(700, 800, '#a75cc4')))}${toy(880, swaying(flower(820, 860, '#e4574c')))}${toy(587, swaying(flower(330, 860, '#ffffff')))}
  ${butterfly('one', '#ff9fc0', 1175)}${butterfly('two', '#8fb8ff', 1319)}
`, 3)}</svg>`
