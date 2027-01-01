// Loks, Wagen, Bahnhof und Orte. Alles steht auf einer festen Höhe, siehe die Maße an den Listen.
import { animalSvg, tapsiFace } from '../../art/animals.ts'
import { paw } from '../../art/icons.ts'
import { rosette } from '../../art/paper.ts'
import { shade, tint } from '../../art/shade.ts'
import type { Dir } from './logic.ts'

export const C = { teal: '#35a1a8', coral: '#f0604a', mustard: '#f6b73c', green: '#4fa36b', plum: '#7b4b94', paper: '#fffaef', sand: '#fff1d2', peach: '#ffe2ad', wood: '#c98a4b', navy: '#2b3350', bark: '#8a5a37', dark: '#5e3a24' }
const face = (x: number, y: number, s: number, body: string) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 100 100">${body}</svg>`
const ln = (d: string, w: number, c: string, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`
const wheel = (x: number, y: number, r: number, c: string, hub = C.mustard) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.navy}"/><circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="${c}"/><g class="spokes" data-r="${r}">${ln(`M${x - r * 0.55} ${y}h${r * 1.1}M${x} ${y - r * 0.55}v${r * 1.1}`, 3, C.navy)}</g><circle cx="${x}" cy="${y}" r="${r * 0.26}" fill="${hub}"/>`

export const LOCOS = ['dampf', 'diesel', 'schnell', 'holz'] as const
export type Loco = (typeof LOCOS)[number]
/** Loks mit Tapsi am Fenster, 220 x 150, Schiene bei y=142 */
export const locos: Record<Loco, string> = {
  dampf: shade(`<rect x="12" y="102" width="190" height="16" rx="5" fill="${C.navy}"/><path d="M188 104h14l16 32h-38z" fill="#c8402e"/>
    <path d="M140 58l-7-34h38l-7 34z" fill="${C.navy}"/><rect x="127" y="12" width="50" height="14" rx="7" fill="${C.mustard}"/>
    <path d="M99 56c5-5 4-24 14-26 10 2 9 21 14 26z" fill="#ffd45e"/>
    <rect x="80" y="54" width="118" height="54" rx="24" fill="${C.coral}"/><rect x="118" y="54" width="9" height="54" fill="${C.mustard}"/><rect x="160" y="54" width="9" height="54" fill="${C.mustard}"/>
    <path d="M18 106V28h74v78z" fill="${C.teal}"/><rect x="29" y="38" width="52" height="46" rx="10" fill="#dff3f0"/>`) + face(30, 34, 50, tapsiFace) +
    shade(`<path d="M18 80h74v26H18z" fill="${C.teal}"/><rect x="6" y="16" width="98" height="16" rx="8" fill="${C.mustard}"/><circle cx="199" cy="78" r="12" fill="#ffe07a"/>
    ${wheel(46, 118, 24, C.coral)}${wheel(102, 118, 24, C.coral)}${wheel(147, 126, 16, C.coral)}${wheel(182, 126, 16, C.coral)}<rect x="42" y="114" width="66" height="9" rx="4" fill="${C.paper}"/>`),
  diesel: shade(`<rect x="8" y="104" width="204" height="16" rx="5" fill="${C.navy}"/><rect x="26" y="22" width="16" height="24" rx="4" fill="${C.navy}"/>
    <path d="M10 108V48q0-10 10-10h72V22q0-8 8-8h54q8 0 12 8l16 30h16q12 0 12 12v44z" fill="${C.mustard}"/>
    <path d="M106 26h42q5 0 8 6l14 34h-64z" fill="#dff3f0"/>`) + face(110, 20, 48, tapsiFace) +
    shade(`<path d="M10 68h200v32H10z" fill="${C.mustard}"/><path d="M10 82h200v17H10z" fill="${C.coral}"/><rect x="24" y="52" width="14" height="26" rx="5" fill="#d9962a"/><rect x="46" y="52" width="14" height="26" rx="5" fill="#d9962a"/><rect x="68" y="52" width="14" height="26" rx="5" fill="#d9962a"/><circle cx="198" cy="74" r="10" fill="${C.paper}"/>
    ${[36, 74, 146, 184].map((x) => wheel(x, 125, 17, '#8c94ab', C.paper)).join('')}`),
  schnell: shade(`<rect x="10" y="106" width="190" height="14" rx="5" fill="${C.navy}"/><path d="M8 110V34q0-10 10-10h96c54 0 92 44 100 86z" fill="${C.teal}"/>
    <path d="M8 82h188l12 18H8z" fill="${C.paper}"/><path d="M118 36c26 2 48 18 62 38h-62z" fill="#dff3f0"/>`) + face(112, 32, 48, tapsiFace) +
    shade(`<path d="M104 74h88l6 8H104z" fill="${C.teal}"/><circle cx="34" cy="54" r="13" fill="#dff3f0"/><circle cx="66" cy="54" r="13" fill="#dff3f0"/><path d="M34 24l12-14h40l-8 14z" fill="${C.plum}"/><circle cx="198" cy="95" r="8" fill="#ffe07a"/>
    ${[38, 76, 142, 178].map((x) => wheel(x, 126, 16, C.plum)).join('')}`),
  holz: shade(`<rect x="14" y="98" width="188" height="20" rx="8" fill="${C.wood}"/><rect x="142" y="26" width="26" height="36" rx="4" fill="${C.coral}"/><rect x="134" y="14" width="42" height="16" rx="8" fill="${C.plum}"/>
    <rect x="90" y="56" width="110" height="46" rx="14" fill="#e3b06f"/><circle cx="112" cy="50" r="13" fill="${C.teal}"/>
    <path d="M22 102V46h70v56z" fill="${C.green}"/><rect x="31" y="50" width="52" height="38" rx="8" fill="#dff3f0"/>`) + face(32, 40, 50, tapsiFace) +
    shade(`<path d="M22 82h70v20H22z" fill="${C.green}"/><path d="M8 46L57 8l49 38z" fill="${C.coral}"/><circle cx="200" cy="80" r="10" fill="${C.mustard}"/>`) + `<svg x="132" y="62" width="34" height="34" viewBox="0 0 100 100">${paw(C.dark)}</svg>` +
    shade([46, 108, 170].map((x) => `<circle cx="${x}" cy="118" r="24" fill="${C.mustard}"/><g class="spokes" data-r="24">${ln(`M${x - 15} 118h30M${x} 103v30`, 5, '#d9962a')}</g><circle cx="${x}" cy="118" r="9" fill="${C.coral}"/>`).join('')),
}
/** Wagen, 150 x 170, Schiene bei y=162. Der Fahrgast sitzt zwischen den beiden Teilen. */
export const coupling = shade(ln('M126 134h24M0 134h20', 7, C.navy))
export const wagon = (color: string) =>
  shade(`<path d="M12 84h126l-9 50H21z" fill="${color}"/><rect x="6" y="78" width="138" height="14" rx="7" fill="${tint(color, 0.28)}"/><rect x="18" y="128" width="114" height="10" rx="4" fill="${C.navy}"/>${wheel(42, 145, 17, C.mustard, C.coral)}${wheel(108, 145, 17, C.mustard, C.coral)}`) +
  `<svg x="59" y="94" width="32" height="32" viewBox="0 0 100 100">${paw('#fffaef')}</svg>`

/** Bahnhof, 240 x 200 */
export const station = shade(`<rect x="34" y="78" width="172" height="104" fill="${C.sand}"/><path d="M14 86L58 30h124l44 56z" fill="${C.coral}"/><path d="M90 42l30-32 30 32v40H90z" fill="${C.peach}"/><path d="M80 48l40-42 40 42-8 8-32-32-32 32z" fill="#c8402e"/>
  <circle cx="120" cy="56" r="15" fill="${C.paper}"/>${ln('M120 47v9l7 4', 3.5, C.navy)}
  <path d="M98 182v-50q0-20 22-20t22 20v50z" fill="${C.teal}"/><circle cx="133" cy="150" r="4" fill="${C.mustard}"/><rect x="48" y="112" width="34" height="34" rx="6" fill="#bfe6e6"/><rect x="158" y="112" width="34" height="34" rx="6" fill="#bfe6e6"/>${ln('M65 112v34M48 129h34M175 112v34M158 129h34', 3, C.paper)}
  <rect x="0" y="180" width="240" height="18" rx="5" fill="#b9a184"/>`)

/** Hoher Bahnsteig neben dem Bahnhof, hier wartet der Fahrgast. 124 x 128 */
export const platform = shade(`<path d="M14 16h96v110H14z" fill="${C.wood}"/><rect x="2" y="6" width="120" height="16" rx="5" fill="#b9a184"/>`) + ln('M16 48h92M16 76h92M16 104h92', 3, '#a66d35')

/** Orte, 200 x 170, Boden bei y=164 */
const bee = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="train-bee"><ellipse cx="-3" cy="-9" rx="6" ry="9" fill="#e4f4fb" transform="rotate(-20)"/><ellipse cx="6" cy="-9" rx="6" ry="9" fill="#e4f4fb" transform="rotate(16)"/><ellipse cx="0" cy="0" rx="13" ry="9" fill="#ffcf3f"/><path d="M-4-8v16M4-8v16" stroke="#3b2a24" stroke-width="4"/><circle cx="9" cy="-2" r="1.8" fill="#3b2a24"/></g></g>`
export const flower = (x: number, y: number, c: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-8" r="7" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#fbd34d"/></g>`
export const places = {
  teich: shade(`<ellipse cx="100" cy="128" rx="96" ry="36" fill="#7ba84e"/><ellipse cx="100" cy="125" rx="86" ry="30" fill="#3f9fd0"/><ellipse cx="92" cy="121" rx="58" ry="18" fill="#6cc3e6"/>`) +
    shade(`<path d="M164 118V44M178 122V64M150 112V70" fill="none" stroke="#4a8a3a" stroke-width="5" stroke-linecap="round"/><rect x="157" y="26" width="14" height="34" rx="7" fill="#8a5a37"/><rect x="172" y="48" width="12" height="28" rx="6" fill="#8a5a37"/><rect x="144" y="56" width="12" height="26" rx="6" fill="#8a5a37"/>
    <path d="M58 126l26-7a26 13 0 1 0 0 14z" fill="#5fb552"/><path d="M128 140l22-5a22 11 0 1 0 0 11z" fill="#5fb552"/><path d="M46 118q-8-14 2-24 6 6 6 14 6-10 14-10 2 14-10 22z" fill="#ff9fc0"/><path d="M50 120q-4-16 8-26 8 14 0 27z" fill="#ffd0df"/>`),
  stall: shade(`<path d="M22 164V82l30-46h96l30 46v82z" fill="#d9493a"/><path d="M8 86L50 24h100l42 62-12 8-38-54H58L20 94z" fill="${C.paper}"/><rect x="64" y="96" width="72" height="68" fill="#7a2a22"/>`) + face(68, 92, 64, animalSvg('sheep', 'a')) +
    shade(`<path d="M50 164v-68h14v68zM136 164v-68h14v68zM50 92h100v10H50z" fill="${C.paper}"/><circle cx="100" cy="64" r="15" fill="${C.paper}"/><circle cx="100" cy="64" r="9" fill="#7a2a22"/><path d="M150 164q-4-26 20-26t22 26z" fill="#eec04f"/>`) + ln('M160 156l8-10M170 158l4-14M180 158l-2-12', 3, '#c99427'),
  bienen: shade(`<rect x="42" y="142" width="116" height="12" rx="4" fill="${C.wood}"/><path d="M52 152h14v14H52zM134 152h14v14h-14z" fill="${C.bark}"/>
    ${[[100, 128, 54], [100, 104, 52], [100, 80, 45], [100, 57, 34], [100, 38, 20]].map(([x, y, r]) => `<rect x="${x! - r!}" y="${y! - 14}" width="${r! * 2}" height="28" rx="14" fill="${C.mustard}"/>`).join('')}<path d="M82 142v-18q0-18 18-18t18 18v18z" fill="${C.dark}"/>${bee(38, 60, 1.25)}${bee(168, 40, 1.4)}${bee(160, 96)}${flower(22, 144, '#e4574c', 1.1)}${flower(180, 146, '#ffffff', 1.1)}`),
  muehle: shade(`<path d="M66 164l12-96h44l12 96z" fill="${C.paper}"/><path d="M70 72q2-34 30-34t30 34z" fill="${C.coral}"/><path d="M88 164v-26q0-13 12-13t12 13v26z" fill="${C.teal}"/><circle cx="100" cy="100" r="9" fill="#bfe6e6"/>
    <g transform="translate(100 62)"><g class="train-sails">${[20, 110, 200, 290].map((a) => `<g transform="rotate(${a})"><rect x="-3" y="-60" width="6" height="60" fill="${C.bark}"/><path d="M3-60h20v44H3z" fill="${C.peach}"/><path d="M3-46h20M3-32h20" stroke="${C.wood}" stroke-width="3"/></g>`).join('')}</g></g><circle cx="100" cy="62" r="9" fill="${C.mustard}"/><path d="M136 164q-2-20 14-22-2-8 6-8t6 8q16 4 14 22z" fill="#e8cf9c"/>`),
  leuchtturm: shade(`<path d="M20 166q4-26 34-28 18-20 54-16 30-8 44 16 28 2 32 28z" fill="#8d95a8"/><path d="M72 142l10-94h36l10 94z" fill="${C.paper}"/><path d="M80 66h40l2.500 22h-45zM75 110h50l2.500 22h-55z" fill="${C.coral}"/><rect x="70" y="42" width="60" height="10" rx="5" fill="${C.navy}"/><rect x="84" y="20" width="32" height="24" fill="#ffe07a"/><path d="M78 22q22-24 44 0z" fill="${C.coral}"/>`) + `<path d="M116 24l70-18v44l-70-10zM84 24L14 6v44l70-10z" fill="#ffe07a" opacity=".55"/>`,
  sandburg: shade(`<path d="M12 166q10-16 40-16h96q32 0 42 16z" fill="#e6b665"/><path d="M50 156V92h12v10h14V92h14v10h20V92h14v10h14V92h12v64z" fill="#f0c67a"/>
    <path d="M22 156V70h10v9h10v-9h10v9h10v-9h10v86zM128 156V70h10v9h10v-9h10v9h10v-9h10v86z" fill="#f6d28c"/><path d="M84 156v-22q0-16 16-16t16 16v22z" fill="#8a5a37"/><path d="M48 70V26M152 70V38" stroke="${C.bark}" stroke-width="4" fill="none"/><path class="train-flag" d="M50 26l32 11-32 12z" fill="${C.coral}"/><path class="train-flag" d="M154 38l28 10-28 10z" fill="${C.teal}"/><circle cx="48" cy="104" r="7" fill="#8a5a37"/><circle cx="152" cy="104" r="7" fill="#8a5a37"/>`),
  hafen: shade(`<ellipse cx="100" cy="142" rx="96" ry="25" fill="#2f86b8"/><path d="M104 118V14" stroke="${C.bark}" stroke-width="6" fill="none"/><path d="M110 18q50 40 52 84h-52z" fill="${C.paper}"/><path d="M98 34Q62 66 52 102h46z" fill="${C.coral}"/><path d="M34 110h140q-8 36-38 38H72q-30-2-38-38z" fill="${C.wood}"/><path d="M34 110h140l-4 12H38z" fill="${C.paper}"/><path class="train-flag" d="M104 14l24 7-24 7z" fill="${C.mustard}"/><path d="M8 146q12-10 24 0t24 0 24 0 24 0 24 0 24 0 24 0v12q-84 20-168 0z" fill="#58b1dc"/>`),
  eis: shade(`<rect x="34" y="88" width="132" height="76" fill="${C.sand}"/><rect x="48" y="98" width="104" height="36" fill="#7ccac8"/><rect x="28" y="130" width="144" height="12" rx="5" fill="${C.wood}"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${22 + i * 26} 72h26v24a13 12 0 0 1-26 0z" fill="${i % 2 ? C.paper : C.coral}"/>`).join('')}<rect x="18" y="64" width="164" height="12" rx="6" fill="#c8402e"/>
    <path d="M78 34h44l-22 40z" fill="#e0a35a"/><circle cx="87" cy="28" r="15" fill="#ff9fc0"/><circle cx="113" cy="28" r="15" fill="#8a5a37"/><circle cx="100" cy="13" r="13" fill="${C.paper}"/>`) + face(70, 88, 48, animalSvg('cat', 'a')),
  iglu: shade(`<path d="M6 166q8-16 94-16t94 16z" fill="#dbe9f4"/><path d="M22 160q-2-104 78-104t78 104z" fill="#f4fafd"/>`) + ln('M30 118q70-14 140 0M46 86q54-12 108 0M72 62v26M128 62v26M54 84v32M100 80v34M146 84v32M38 116v40M80 112v22M120 112v22M162 116v40', 3.5, '#b7d0e2') + shade(`<path d="M66 162v-24q0-34 34-34t34 34v24z" fill="#dbe9f4"/><path d="M78 162v-20q0-24 22-24t22 24v20z" fill="${C.navy}"/><path d="M150 62l18-34 4 4-14 36z" fill="${C.bark}"/><path class="train-flag" d="M166 30l24 2-8 12 6 12-26-6z" fill="${C.coral}"/>`),
  hoehle: shade(`<path d="M4 166Q14 84 56 62 76 20 112 28q42 8 52 52 30 30 32 86z" fill="#8189a0"/><path d="M52 66Q76 18 112 26q40 6 50 48-16 12-26-2-12 16-26 0-14 16-26-2-14 12-32-4z" fill="#f4fafd"/><path d="M52 166q-4-72 50-72t50 72z" fill="${C.navy}"/>`) + face(70, 100, 62, animalSvg('owl', 'a')) + shade(`<path d="M18 166q4-20 24-18t20 18zM140 166q6-16 24-14t22 14z" fill="#f4fafd"/>`),
  huette: shade(`<rect x="44" y="92" width="112" height="72" fill="${C.wood}"/>`) + ln('M46 108h108M46 124h108M46 140h108M46 154h108', 3, '#a66d35') + shade(`<rect x="128" y="22" width="20" height="40" fill="#b8574a"/><path d="M14 104L100 22l86 82-14 12-72-68-72 68z" fill="#f4fafd"/><path d="M60 92l40-38 40 38z" fill="#a66d35"/><rect x="84" y="112" width="34" height="52" rx="4" fill="${C.coral}"/><rect x="126" y="112" width="22" height="24" rx="3" fill="#ffe07a"/><circle cx="100" cy="80" r="9" fill="#ffe07a"/><rect x="54" y="82" width="8" height="82" rx="4" fill="${C.teal}" transform="rotate(-6 58 120)"/><rect x="66" y="82" width="8" height="82" rx="4" fill="${C.teal}" transform="rotate(5 70 120)"/>`),
  eissee: shade(`<ellipse cx="96" cy="132" rx="94" ry="35" fill="#f4fafd"/><ellipse cx="96" cy="130" rx="80" ry="26" fill="#9fd8ee"/>`) + ln('M40 132q30-16 58 0t44-6M62 144q24 8 44-2', 4, '#e9f7fd') + shade(`<circle cx="148" cy="112" r="28" fill="#ffffff"/><circle cx="148" cy="72" r="21" fill="#ffffff"/><path d="M146 74l-26 6 26 4z" fill="#f08a24"/><circle cx="140" cy="66" r="3" fill="#3b2a24"/><circle cx="155" cy="66" r="3" fill="#3b2a24"/><rect x="126" y="48" width="44" height="8" rx="4" fill="${C.navy}"/><rect x="133" y="22" width="30" height="28" rx="4" fill="${C.navy}"/><path d="M128 86q20 12 40 0l2 9q-10 6-14 6l4 20h-12l-2-19q-10 0-19-6z" fill="${C.coral}"/>`),
  mond: shade(`<circle cx="100" cy="90" r="74" fill="#ffeab0"/><circle cx="70" cy="64" r="16" fill="#e9c878"/><circle cx="128" cy="112" r="21" fill="#e9c878"/><circle cx="74" cy="122" r="10" fill="#e9c878"/><circle cx="122" cy="52" r="8" fill="#e9c878"/><path d="M150 40V-2" stroke="${C.paper}" stroke-width="5" fill="none" transform="translate(-26 26)"/><path class="train-flag" d="M127 24l34 9-34 12z" fill="${C.coral}"/>`),
  ring: shade(`<path d="M8 118q-14-22 90-52t98-12q8 16-30 34l-10-8q20-14 16-18-10-8-70 10T30 108q2 6 24 2l4 12q-42 10-50-4z" fill="${C.mustard}"/><circle cx="102" cy="90" r="56" fill="${C.coral}"/>`) + `<path d="M50 72q50 14 104-4M46 92q54 16 112-2M54 116q46 12 92-2" fill="none" stroke="#ffb39f" stroke-width="7" stroke-linecap="round"/>` + shade(`<path d="M8 118q10 16 74 0t106-46q12-10 8-18-4 14-50 34T50 114q-36 6-42-14-4 10 0 18z" fill="${C.mustard}"/>`),
  rakete: shade(`<path d="M18 166q8-20 34-18 12-12 48-12t50 12q24-2 32 18z" fill="#9a8fc4"/><path d="M66 96q-28 14-26 54l30-16zM134 96q28 14 26 54l-30-16z" fill="${C.coral}"/><path d="M100 2q42 34 36 92l-10 44H74L64 94Q58 36 100 2z" fill="${C.paper}"/><path d="M100 2q22 18 31 44H69Q78 20 100 2z" fill="${C.coral}"/><circle cx="100" cy="76" r="20" fill="${C.teal}"/>`) + face(83, 59, 34, animalSvg('mouse', 'a')) + shade(`<rect x="78" y="128" width="44" height="12" rx="5" fill="${C.navy}"/>`),
  raumstation: shade(`<rect x="0" y="66" width="52" height="56" rx="3" fill="#3f6fc4"/><rect x="148" y="66" width="52" height="56" rx="3" fill="#3f6fc4"/>`) + ln('M17 68v52M35 68v52M2 94h48M165 68v52M183 68v52M150 94h48', 3, '#a9c6f2') + shade(`<rect x="46" y="88" width="108" height="12" fill="#8c94ab"/><rect x="64" y="50" width="72" height="88" rx="16" fill="${C.paper}"/><path d="M68 60q4-36 32-36t32 36z" fill="#7ccac8"/><path d="M100 24V4" stroke="#8c94ab" stroke-width="5" fill="none"/><circle cx="100" cy="6" r="6" fill="${C.coral}"/><circle cx="84" cy="88" r="9" fill="${C.mustard}"/><circle cx="116" cy="88" r="9" fill="${C.mustard}"/><rect x="60" y="112" width="80" height="12" fill="${C.coral}"/><path d="M80 138h40l12 24H68z" fill="#8c94ab"/>`),
}

/** Weiche als runder Knopf, 120 x 124. Pfeil und Strichstärke zeigen den Weg, nicht nur die Farbe. */
export function turnout(dir: Dir) {
  const branch = (to: number) => `M30 60C52 60 54 ${to} 80 ${to}`
  const [on, off] = dir === 'up' ? [38, 82] : [82, 38]
  return `<g transform="translate(59 57)"><path d="${rosette(56, 14)}" transform="translate(3 8)" fill="#1d1433" opacity=".22"/><path d="${rosette(56, 14)}" transform="translate(0 4)" fill="${tint(C.mustard, -0.3)}"/><path d="${rosette(56, 14)}" fill="${C.mustard}"/><circle r="43" fill="${C.paper}"/></g>
  <path d="${branch(off)}" transform="translate(0 -3)" fill="none" stroke="#dcc79c" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 12"/>
  <path d="${branch(on)}" transform="translate(-4 -3)" fill="none" stroke="#1f2a44" stroke-width="12" stroke-linecap="round"/><path d="M74 ${on - 16}l20 16-20 16z" transform="translate(-2 -3)" fill="#1f2a44" stroke="#1f2a44" stroke-width="6" stroke-linejoin="round"/>`
}
/** Gedankenblase mit einem Ort, 230 x 224 */
export const bubble = (inner: string) => shade(`<circle cx="98" cy="194" r="13" fill="${C.paper}"/><circle cx="82" cy="214" r="8" fill="${C.paper}"/><path d="M52 34q18-28 54-20 34-20 62 6 36 0 40 34 24 26 2 54-2 34-42 36-24 24-58 10-36 12-56-14-36-2-36-36-24-26 0-48-2-22 34-22z" fill="${C.paper}"/>`) + `<svg x="42" y="32" width="146" height="124" viewBox="0 0 200 170">${inner}</svg>`
/** Tunnel, 310 x 246, Boden bei y=240 */
export const tunnel = shade(`<path d="M0 240Q6 90 90 50 150 10 220 60q56 50 60 180z" fill="#4a8f5d"/><path d="M60 240V150q0-70 70-70t70 70v90z" fill="#b9a184"/><path d="M80 240v-84q0-54 50-54t50 54v84z" fill="#2b3350"/>`, 1.6)

/** Scheinwerfer in der Nacht, 300 x 170 */
export const beam = `<path d="M0 60L300 0V170L0 80z" fill="#ffe07a" opacity=".28"/><path d="M0 62L230 22V146L0 78z" fill="#ffe07a" opacity=".3"/><path d="M0 64L150 42V118L0 76z" fill="#fff3b8" opacity=".35"/>`
export const glow = `<circle cx="100" cy="100" r="98" fill="#ffe07a" opacity=".12"/><circle cx="100" cy="100" r="74" fill="#ffe07a" opacity=".14"/><circle cx="100" cy="100" r="50" fill="#ffe07a" opacity=".16"/>`

/** Rennendes Schaf, 200 x 160 */
export const sheepRun = shade(`<g fill="#4d4543"><rect x="44" y="104" width="13" height="42" rx="6" transform="rotate(22 50 104)"/><rect x="66" y="108" width="13" height="42" rx="6" transform="rotate(-14 70 108)"/><rect x="104" y="108" width="13" height="42" rx="6" transform="rotate(20 110 108)"/><rect x="124" y="104" width="13" height="42" rx="6" transform="rotate(-26 130 104)"/></g><circle cx="22" cy="78" r="13" fill="#fffdf6"/><g fill="#fffdf6"><circle cx="46" cy="82" r="28"/><circle cx="70" cy="58" r="28"/><circle cx="104" cy="58" r="28"/><circle cx="126" cy="82" r="26"/><circle cx="104" cy="98" r="26"/><circle cx="68" cy="100" r="26"/></g><circle cx="86" cy="80" r="34" fill="#fffdf6"/>`) + `<svg x="106" y="8" width="88" height="88" viewBox="0 0 100 100">${animalSvg('sheep', 'a')}</svg>`
/** Wal, der auftaucht, 300 x 190, Wasser bei y=170 */
export const whale = shade(`<path d="M12 178Q8 70 120 62q96-4 116 70 24-6 26-40-24 2-28-24 24-6 34 12 14-18 32-8 0 26-26 28 4 62-40 98z" fill="#3f7fb5"/><path d="M14 178q0-40 34-44 60 34 130 44z" fill="#e4f4fb"/>`) +
  '<circle cx="70" cy="112" r="8" fill="#1f2a44"/><circle cx="73" cy="109" r="3" fill="#fff"/><path d="M30 132q16 16 40 8" fill="none" stroke="#1f2a44" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="128" r="9" fill="#ff9fc0" opacity=".6"/>'
/** Fontäne, 300 x 200, kommt unten aus der Mitte */
export const fountain = shade(`<g fill="#6cc3e6"><path d="M150 200Q130 80 50 60q60 40 66 140z"/><path d="M150 200Q170 80 250 60q-60 40-66 140z"/><path d="M128 200q-10-110 22-180 32 70 22 180z"/><circle cx="36" cy="52" r="13"/><circle cx="264" cy="50" r="14"/><circle cx="96" cy="24" r="10"/><circle cx="208" cy="20" r="11"/><circle cx="14" cy="100" r="9"/><circle cx="286" cy="98" r="9"/></g>`)
/** Schneehaufen über dem ganzen Zug, 400 x 220 */
export const snow = shade(`<path d="M4 214Q-4 150 46 138 60 76 124 84 160 20 228 48q58-20 84 38 58 4 56 58 34 22 28 70z" fill="#f4fafd"/><path d="M60 214q10-50 70-44 30-40 84-20 60-8 76 64z" fill="#dbe9f4"/>`, 2)
