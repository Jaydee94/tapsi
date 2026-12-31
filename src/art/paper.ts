// Papier für Flächen der Oberfläche: Platten, Knöpfe und der Bühnenrand
import { shade, tint } from './shade.ts'

/** Farben der App. Jede gibt es als `--card-…` (heller Rand, antippbar), `--flat-…` (ohne Rand) und `--disc-…` (runder Knopf). */
const COLORS = {
  petrol: '#0f5263', teal: '#35a1a8', coral: '#f0604a', mustard: '#f6b73c', green: '#4fa36b', plum: '#7b4b94',
  paper: '#fffaef', sand: '#fff1d2', peach: '#ffe2ad', mint: '#cfeae4', rose: '#ffd3c4', wood: '#c98a4b', navy: '#2b3350',
}
const RIM = '#fffaef'
const SHADOW = '#1d1433'

export const url = (w: number, h: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`

/** Mit der Schere geschnitten, Maße passend zu `border-image-slice` in style.css */
const cut = (i: number) => `M${i + 14} ${i}H${105 - i}L${120 - i} ${i + 12}V${106 - i}L${108 - i} ${120 - i}H${i + 13}L${i} ${107 - i}V${i + 14}Z`
function plate(color: string, rim: boolean) {
  const [outer, inner] = [cut(0), cut(11)]
  const layer = (d: string, y: number, paint: string, extra = '') => `<path d="${d}" transform="translate(${extra ? 4 : 0} ${y})" fill="${paint}" ${extra}/>`
  return url(126, 134, layer(outer, 13, SHADOW, 'opacity=".22"') + layer(outer, 5, rim ? '#d8c7a2' : tint(color, -0.3)) + layer(outer, 0, rim ? RIM : color) + (rim ? `<path d="${inner}" transform="translate(-1 -2)" fill="${SHADOW}" opacity=".28"/>${layer(inner, 0, color)}` : ''))
}

/** Gezackter Rand wie eine Rosette */
export const rosette = (r: number, teeth: number, depth = 0.09) =>
  `M${Array.from({ length: teeth * 6 }, (_, i) => {
    const angle = (i / (teeth * 6)) * 2 * Math.PI
    const far = r * (1 - depth + depth * Math.cos(teeth * angle))
    return `${(far * Math.cos(angle)).toFixed(1)} ${(far * Math.sin(angle)).toFixed(1)}`
  }).join('L')}Z`
const disc = (color: string) => {
  const edge = rosette(56, 14)
  return url(120, 120, `<g transform="translate(59 56)"><path d="${edge}" transform="translate(3 8)" fill="${SHADOW}" opacity=".22"/><path d="${edge}" transform="translate(0 4)" fill="${tint(color, -0.3)}"/><path d="${edge}" fill="${color}"/><circle r="42" cx="1" cy="2" fill="${SHADOW}" opacity=".18"/><circle r="42" fill="${RIM}"/></g>`)
}

export function initPaper(): void {
  for (const [name, color] of Object.entries(COLORS)) {
    const set = (kind: string, value: string) => document.documentElement.style.setProperty(`--${kind}${name}`, value)
    set('', color)
    set('card-', plate(color, true))
    set('flat-', plate(color, false))
    set('disc-', disc(color))
  }
}

/** Welliger Ausschnitt für den Bühnenrand, `inset` ist der Abstand zum Bildrand */
function hole(inset: number, waves: number, phase: number) {
  const round = (v: number) => Math.sign(v) * Math.abs(v) ** 0.8
  return `M${Array.from({ length: 160 }, (_, i) => {
    const a = (i / 160) * 2 * Math.PI
    const q = 1 + 0.018 * Math.sin(waves * a + phase) + 0.011 * Math.sin((waves + 3) * a - phase)
    return `${(540 + (540 - inset) * q * round(Math.cos(a))).toFixed(0)} ${(405 + (405 - inset * 0.8) * q * round(Math.sin(a))).toFixed(0)}`
  }).join('L')}Z`
}
/** Bühne aus vier Papierlagen vor der Wiese. Bleibt stehen, während die Kamera fährt. */
export const frame = `<svg class="frame" viewBox="0 0 1080 810" preserveAspectRatio="none" aria-hidden="true">${['#7fcbc8', '#35a1a8', '#1d7485', '#0f5263']
  .map((color, i) => {
    const d = `M-200-200H1280V1010H-200Z${hole([82, 60, 38, 16][i]!, 8 - i, (3 - i) * 1.7)}`
    return `<path fill-rule="evenodd" d="${d}" transform="translate(4 14)" fill="${SHADOW}" opacity=".18"/><path fill-rule="evenodd" d="${d}" transform="translate(0 4)" fill="${tint(color, -0.3)}"/><path fill-rule="evenodd" d="${d}" fill="${color}"/>`
  })
  .join('')}</svg>`

const FLAGS = [COLORS.coral, COLORS.mustard, COLORS.green, COLORS.teal, COLORS.plum]
/** Wimpelkette für die Feier */
export const bunting = `<svg class="bunting" viewBox="0 0 950 130" aria-hidden="true"><path d="M0 8Q475 120 950 8" fill="none" stroke="${RIM}" stroke-width="6"/>${shade(
  Array.from({ length: 9 }, (_, i) => {
    const t = (i + 0.7) / 9.4
    return `<path d="M-36 0h72L0 66Z" transform="translate(${(950 * t).toFixed(0)} ${(8 + 224 * t * (1 - t)).toFixed(0)}) rotate(${(4 - i) * -2.4})" fill="${FLAGS[i % 5]!}"/>`
  }).join(''),
  2.4,
)}</svg>`
