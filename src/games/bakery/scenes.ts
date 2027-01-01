// Was groß in der Mitte steht, viewBox 0 0 200 200
import { creamArt, dropSvg, fillingColor, fromSide, LAYERS, pastrySvg, rollFace, SHAPES, tinArt } from '../../art/bakery.ts'
import { shade } from '../../art/shade.ts'
import type { FillingId, IngredientId, Move, ShapeId } from './logic.ts'

const DOUGH = '#f3d9a4'
const svg = (body: string) => `<svg viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`

/** `mix` von 0 (Zutaten liegen lose darin) bis 1 (glatter Teig) */
export function bowl(contents: IngredientId[], mix = 0, tool = false): string {
  const lumps = contents
    .map((id, i) => dropSvg(id, `x="${26 + ((i * 47) % 108)}" y="${54 + ((i * 29) % 20)}" width="46" height="46" opacity="${1 - mix}"`))
    .join('')
  return svg(
    shade('<ellipse cx="100" cy="98" rx="94" ry="28" fill="#3f7fb5"/><ellipse cx="100" cy="100" rx="86" ry="23" fill="#2f5f8c"/>') +
      `<g opacity="${mix}">${shade(`<ellipse cx="100" cy="106" rx="80" ry="19" fill="${DOUGH}"/>`)}<path d="M58 106c10-12 74-12 84 0s-60 14-66 4 44-10 48-2" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/></g>` +
      lumps +
      (tool
        ? `<g class="whisk"><g transform="translate(100 108) rotate(14)">${shade('<rect x="-7" y="-104" width="14" height="56" rx="7" fill="#e4574c"/>')}<path d="M0-50C-26-30-22 0 0 2 22 0 26-30 0-50zM0-50C-10-30-10-6 0 2 10-6 10-30 0-50z" fill="none" stroke="#8d99ad" stroke-width="4"/></g></g>`
        : '') +
      shade('<path d="M6 98A94 28 0 0 0 194 98C194 152 160 190 100 190S6 152 6 98z" fill="#5aa2dc"/>') +
      '<g fill="#fff" opacity=".85"><circle cx="46" cy="142" r="7"/><circle cx="82" cy="154" r="7"/><circle cx="120" cy="154" r="7"/><circle cx="156" cy="142" r="7"/><circle cx="64" cy="168" r="5"/><circle cx="100" cy="174" r="5"/><circle cx="138" cy="168" r="5"/></g>',
  )
}

const flour = '<ellipse cx="100" cy="150" rx="96" ry="34" fill="#fff" opacity=".7"/>'
const ball = (contents: IngredientId[], mix: number) =>
  svg(
    flour +
      shade(`<path d="M24 150C12 100 52 62 100 62S188 100 176 150C166 180 34 180 24 150z" fill="${DOUGH}"/>`) +
      contents.map((id, i) => dropSvg(id, `x="${40 + ((i * 47) % 86)}" y="${66 + ((i * 31) % 50)}" width="34" height="34" opacity="${(1 - mix) * 0.9}"`)).join('') +
      '<path d="M64 124q16 14 36 0t36 0" fill="none" stroke="#c99a55" stroke-width="5" stroke-linecap="round" opacity=".7"/>',
  )

const slab = (t: number) => {
  const w = 116 + 80 * t
  const h = 88 + 88 * t
  const rect = (dy: number, color: string) => `<rect x="${100 - w / 2}" y="${104 - h / 2 + dy}" width="${w}" height="${h}" rx="${44 + 6 * t}" fill="${color}"/>`
  return rect(14 - 8 * t, '#c99a55') + shade(rect(0, DOUGH))
}
/** Ausgerollter Teig, darauf wird ausgestochen */
export const sheet = svg(slab(1))
const rolling = (t: number) =>
  svg(
    slab(t) +
      `<g class="pin">${shade('<rect x="0" y="92" width="200" height="16" rx="8" fill="#e4574c"/><rect x="26" y="78" width="148" height="44" rx="16" fill="#d9a066"/>')}</g>`,
  )

export const muffinTin = svg(
  shade('<rect x="4" y="22" width="192" height="170" rx="26" fill="#7f8ca2"/><rect x="4" y="14" width="192" height="168" rx="26" fill="#b4bfd0"/>'),
)

const TIN = '<path d="M26 120A74 22 0 0 0 174 120V166A74 22 0 0 1 26 166z" fill="#aab6c8"/>'
/** Torten backen in der runden Form, alles andere in einer mit dem passenden Umriss */
const pouring = (t: number, shape: ShapeId) => {
  const side = fromSide(shape)
  const roundTin =
    shade('<ellipse cx="100" cy="120" rx="74" ry="22" fill="#5f6b80"/>') +
    (t ? shade(`<ellipse cx="100" cy="${132 - 10 * t}" rx="${44 + 24 * t}" ry="${9 + 9 * t}" fill="${DOUGH}"/>`) : '')
  return svg(
    (side ? roundTin : `<g transform="translate(36 58) scale(1.28)">${tinArt(shape, DOUGH, t && 0.3 + 0.7 * t)}</g>`) +
      (t < 1 ? `<path class="stream" d="M88 62C80 80 92 100 92 128" fill="none" stroke="${DOUGH}" stroke-width="15" stroke-linecap="round"/>` : '') +
      (side ? shade(TIN) : '') +
      `<g class="tip"><g class="ladle" transform="translate(132 34) rotate(-52)">${shade(`<ellipse cx="0" cy="0" rx="56" ry="15" fill="#3f7fb5"/><ellipse cx="0" cy="2" rx="46" ry="10" fill="${DOUGH}"/><path d="M-56 0A56 15 0 0 0 56 0C56 34 32 54 0 54S-56 34-56 0z" fill="#5aa2dc"/>`)}</g></g>`,
  )
}

/** Vom Teigklumpen in Schritten zu Brot oder Brezel */
function shaping(id: ShapeId, t: number): string {
  if (t === 1) return svg(`${flour}<g transform="translate(6 2)">${pastrySvg(id, '', DOUGH).replace('<svg ', '<svg width="188" height="188" ')}</g>`)
  if (!t) return ball([], 1)
  if (id !== 'pretzel')
    return svg(flour + shade(`<rect x="${60 - 60 * t}" y="${76 + 12 * t}" width="${80 + 120 * t}" height="${92 - 14 * t}" rx="44" fill="${DOUGH}"/>`))
  const rope = t < 0.5 ? 'M18 118H182' : 'M44 60C30 170 170 170 156 60'
  const path = (color: string, dy: number) => `<path d="${rope}" transform="translate(0 ${dy})" fill="none" stroke="${color}" stroke-width="30" stroke-linecap="round"/>`
  return svg(flour + path('#c99a55', 6) + path(DOUGH, 0) + `<path d="${rope}" transform="translate(-3 -7)" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>`)
}

/** Marmorkuchen von oben in der Form: Der dunkle Teig dreht sich mit dem Finger in den hellen. */
const marbling = (t: number) =>
  svg(
    shade('<circle cx="100" cy="108" r="92" fill="#7f8ca2"/><circle cx="100" cy="100" r="92" fill="#cfd8e5"/>') +
      `<circle cx="100" cy="100" r="80" fill="${DOUGH}"/>` +
      `<g class="swirl" fill="none" stroke="#6b3a20" stroke-width="15" stroke-linecap="round">${Array.from({ length: Math.round(6 * t) }, (_, i) => `<path d="M100 34C126 38 136 58 122 72S132 92 146 84" transform="rotate(${((i * 120) % 360) + (i > 2 ? 60 : 0)} 100 100)"/>`).join('')}</g>` +
      shade('<circle cx="100" cy="100" r="24" fill="#cfd8e5"/><circle cx="100" cy="100" r="13" fill="#5f6b80"/>'),
  )

/** Böden und Füllungen, so weit die Torte schon gestapelt ist */
export function layers(filling: FillingId[]): string {
  const { color } = SHAPES.layercake
  const top = [...LAYERS, 26][filling.length]!
  return svg(
    `<g transform="translate(5 14) scale(1.9)">${shade('<ellipse cx="50" cy="88" rx="49" ry="14" fill="#b9c7da"/><ellipse cx="50" cy="83" rx="49" ry="14" fill="#f3f7fc"/>')}${shade(`<path d="M8 ${top}A42 13 0 0 1 92 ${top}V78A42 13 0 0 1 8 78z" fill="${color}"/>`)}<ellipse cx="50" cy="${top}" rx="41" ry="12.500" fill="#f6d792"/>${filling
      .map((id, i) => creamArt(`M8 ${LAYERS[i]!}A42 13 0 0 0 92 ${LAYERS[i]!}`, id, 5))
      .join('')}</g>`,
  )
}

/** Biskuit von oben, von unten her rollt er sich auf. Ohne Creme liegt er noch flach. */
export function rollingUp(t: number, cream?: FillingId): string {
  const y = 172 - 72 * t
  const h = 16 + 34 * t
  const flat = cream ? y : 182
  return svg(
    (t < 1 ? shade(`<rect x="14" y="18" width="172" height="${flat - 18}" rx="12" fill="#eab766"/>`) : '') +
      (t < 1 && cream ? `<rect x="24" y="28" width="152" height="${flat - 28}" rx="8" fill="${fillingColor(cream)[0]}"/>` : '') +
      (cream ? `${shade(`<rect x="10" y="${y - h}" width="180" height="${2 * h}" rx="${h * 0.8}" fill="${SHAPES.swissroll.color}"/>`)}${rollFace(cream, 10 + h * 0.66, y, h * 0.62, h * 0.96)}` : ''),
  )
}

/** Handgriff mit Fortschritt `t` von 0 bis 1 */
export function work(move: Move, t: number, contents: IngredientId[], shape: ShapeId, cream?: FillingId): string {
  if (move === 'marble') return marbling(t)
  if (move === 'rollup') return rollingUp(t, cream)
  if (move === 'stir') return bowl(contents, t, true)
  if (move === 'knead') return ball(contents, t)
  if (move === 'roll') return rolling(t)
  if (move === 'pour') return pouring(t, shape)
  return shaping(shape, t)
}

export const plate = svg(
  shade('<ellipse cx="100" cy="122" rx="99" ry="72" fill="#a9b9cd"/><ellipse cx="100" cy="112" rx="99" ry="72" fill="#f3f7fc"/><ellipse cx="100" cy="112" rx="78" ry="54" fill="#dfe8f3"/>'),
)

const DOME = 'M8 190V104C8 40 48 10 100 10S192 40 192 104V190z'
const bricks = Array.from({ length: 13 }, (_, r) => {
  const y = 10 + r * 14
  return `M0 ${y}H200${Array.from({ length: 8 }, (_, c) => `M${c * 28 + (r % 2 ? 14 : 0)} ${y}v14`).join('')}`
}).join('')
/** Gemauerter Holzofen: oben backt es, unten brennt das Feuer. Beides liegt als HTML in den Öffnungen. */
export const oven = svg(
  `${shade('<rect x="136" y="-22" width="34" height="60" rx="5" fill="#b0563e"/><rect x="130" y="-28" width="46" height="13" rx="5" fill="#8d4330"/>')}
  <defs><clipPath id="dome"><path d="${DOME}"/></clipPath></defs>${shade(`<path d="${DOME}" fill="#cf7350"/>`)}<path d="${bricks}" clip-path="url(#dome)" fill="none" stroke="#f0b394" stroke-opacity=".6" stroke-width="2.500"/>
  ${shade('<path d="M22 122V92C22 54 58 36 100 36S178 54 178 92V122z" fill="#8d4330"/><rect x="38" y="134" width="124" height="54" rx="12" fill="#8d4330"/><rect x="4" y="120" width="192" height="12" rx="5" fill="#b9a48c"/>')}
  <path d="M32 120V94C32 62 62 46 100 46S168 62 168 94V120z" fill="#3a1a12"/><path class="glow" d="M32 120V94C32 62 62 46 100 46S168 62 168 94V120z" fill="#ff9a2e"/><rect x="46" y="141" width="108" height="42" rx="7" fill="#2a120c"/>`,
)
