import { shade } from './shade.ts'

/** Antippbar: hüpft und klingt in dieser Tonhöhe, siehe `toys.ts` */
export const toy = (hz: number, body: string) => `<g data-toy="${hz}">${body}</g>`

const cloud = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="#ffffff"><circle cx="0" cy="0" r="34"/><circle cx="42" cy="-16" r="44"/><circle cx="90" cy="-2" r="36"/><rect x="-24" y="2" width="138" height="32" rx="16"/></g>`
const butterfly = (className: string, color: string) =>
  `<g class="butterfly ${className}"><g class="wings" fill="${color}"><ellipse cx="-13" cy="-8" rx="13" ry="16" transform="rotate(-24 -13 -8)"/><ellipse cx="13" cy="-8" rx="13" ry="16" transform="rotate(24 13 -8)"/><circle cx="-9" cy="11" r="9"/><circle cx="9" cy="11" r="9"/></g><rect x="-2.500" y="-14" width="5" height="32" rx="2.500" fill="#3b2a24"/></g>`
const tree = (x: number, y: number, scale: number) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="8" cy="64" rx="46" ry="9" fill="#1f5a35" opacity=".25"/>
    <rect x="-9" y="10" width="18" height="54" rx="8" fill="#9a6238"/><circle cx="0" cy="-22" r="46" fill="#4fae5b"/><circle cx="-28" cy="2" r="28" fill="#4fae5b"/><circle cx="28" cy="0" r="30" fill="#4fae5b"/></g>`
const flower = (x: number, y: number, color: string) =>
  `<g transform="translate(${x} ${y})" fill="${color}"><circle cx="0" cy="-9" r="7"/><circle cx="9" cy="-2" r="7"/><circle cx="5" cy="8" r="7"/><circle cx="-5" cy="8" r="7"/><circle cx="-9" cy="-2" r="7"/><circle r="5" fill="#fbd34d"/></g>`

/** Wiese hinter allen Bildschirmen, unten verankert und seitlich beschnitten. */
export const scene = `<svg class="scene" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${shade(`
  ${toy(1047, '<circle cx="850" cy="225" r="78" fill="#fff3b0" opacity=".45"/><circle cx="850" cy="225" r="50" fill="#ffd84a"/>')}
  <g class="cloud">${toy(392, cloud(190, 230, 1))}</g><g class="cloud slow">${toy(440, cloud(960, 270, 1))}${toy(494, cloud(330, 160, 0.6))}</g>
  <ellipse cx="960" cy="930" rx="700" ry="300" fill="#a5d977"/>
  ${toy(262, tree(1010, 610, 0.9))}${toy(330, tree(890, 640, 0.6))}
  <ellipse cx="240" cy="970" rx="760" ry="290" fill="#7cc566"/>
  ${toy(262, tree(200, 660, 1.1))}${toy(330, tree(330, 690, 0.65))}
  ${toy(659, flower(420, 790, '#e4574c'))}${toy(698, flower(560, 850, '#ffffff'))}${toy(784, flower(700, 800, '#a75cc4'))}${toy(880, flower(820, 860, '#e4574c'))}${toy(587, flower(330, 860, '#ffffff'))}
  ${butterfly('one', '#ff9fc0')}${butterfly('two', '#8fb8ff')}
`)}</svg>`
