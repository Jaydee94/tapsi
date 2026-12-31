import { animalSvg } from './animals.ts'
import { shade } from './shade.ts'

/** Antippbar: hüpft und klingt in dieser Tonhöhe, siehe `toys.ts` */
export const toy = (hz: number, body: string) => `<g data-toy="${hz}">${body}</g>`

const cloud = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="#ffffff"><circle cx="0" cy="0" r="34"/><circle cx="42" cy="-16" r="44"/><circle cx="90" cy="-2" r="36"/><rect x="-24" y="2" width="138" height="32" rx="16"/></g>`
const butterfly = (className: string, color: string, hz: number) =>
  `<g class="butterfly ${className}">${toy(hz, `<circle r="26" fill-opacity="0"/><g class="wings" fill="${color}"><ellipse cx="-13" cy="-8" rx="13" ry="16" transform="rotate(-24 -13 -8)"/><ellipse cx="13" cy="-8" rx="13" ry="16" transform="rotate(24 13 -8)"/><circle cx="-9" cy="11" r="9"/><circle cx="9" cy="11" r="9"/></g><rect x="-2.500" y="-14" width="5" height="32" rx="2.500" fill="#3b2a24"/>`)}</g>`
const tree = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="8" cy="64" rx="46" ry="9" fill="#1f5a35" opacity=".25"/>
    <rect x="-9" y="10" width="18" height="54" rx="8" fill="#9a6238"/><circle cx="0" cy="-22" r="46" fill="#4fae5b"/><circle cx="-28" cy="2" r="28" fill="#4fae5b"/><circle cx="28" cy="0" r="30" fill="#4fae5b"/></g>`
const flower = (x: number, y: number, color: string) =>
  `<g transform="translate(${x} ${y})" fill="${color}"><circle cx="0" cy="-9" r="7"/><circle cx="9" cy="-2" r="7"/><circle cx="5" cy="8" r="7"/><circle cx="-5" cy="8" r="7"/><circle cx="-9" cy="-2" r="7"/><circle r="5" fill="#fbd34d"/></g>`

const swaying = (body: string) => `<g class="sway">${body}</g>`
const rays = Array.from({ length: 12 }, (_, i) => `<path d="M842 138h16l-8-26z" transform="rotate(${i * 30} 850 225)"/>`).join('')
/** Hase im Heißluftballon */
const balloon = `<svg x="-26" y="62" width="52" height="52" viewBox="0 0 100 100">${animalSvg('rabbit', 'a')}</svg>
  <path d="M-24 56l6 48M24 56l-6 48" stroke="#8a5427" stroke-width="3"/><rect x="-24" y="98" width="48" height="30" rx="8" fill="#c98240"/>
  <path d="M0-70c44 0 64 30 62 62-2 28-34 52-44 66h-36c-10-14-42-38-44-66-2-32 18-62 62-62z" fill="#ee6d5b"/>
  <path d="M0-70c18 0 26 30 25 62-1 28-13 52-16 66H-9c-3-14-15-38-16-66-1-32 7-62 25-62z" fill="#ffd84a"/>`

/** Wiese hinter allen Bildschirmen, unten verankert und seitlich beschnitten. */
export const scene = `<svg class="scene" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${shade(`
  ${toy(1047, `<g class="rays" fill="#ffe27a">${rays}</g><circle cx="850" cy="225" r="78" fill="#fff3b0" opacity=".45"/><circle cx="850" cy="225" r="50" fill="#ffd84a"/>`)}
  <g class="balloon">${toy(523, balloon)}</g>
  <g class="cloud">${toy(392, cloud(190, 230, 1))}</g><g class="cloud slow">${toy(440, cloud(960, 270, 1))}${toy(494, cloud(330, 160, 0.6))}</g>
  <ellipse cx="960" cy="930" rx="700" ry="300" fill="#a5d977"/>
  ${toy(262, swaying(tree(1010, 610, 0.9)))}${toy(330, swaying(tree(890, 640, 0.6)))}
  <g class="peek">${toy(740, `<svg x="470" y="640" width="96" height="96" viewBox="0 0 100 100">${animalSvg('mouse', 'b')}</svg>`)}</g>
  <ellipse cx="240" cy="970" rx="760" ry="290" fill="#7cc566"/>
  ${toy(262, swaying(tree(200, 660, 1.1)))}${toy(330, swaying(tree(330, 690, 0.65)))}
  ${toy(659, swaying(flower(420, 790, '#e4574c')))}${toy(698, swaying(flower(560, 850, '#ffffff')))}${toy(784, swaying(flower(700, 800, '#a75cc4')))}${toy(880, swaying(flower(820, 860, '#e4574c')))}${toy(587, swaying(flower(330, 860, '#ffffff')))}
  ${butterfly('one', '#ff9fc0', 1175)}${butterfly('two', '#8fb8ff', 1319)}
`)}</svg>`
