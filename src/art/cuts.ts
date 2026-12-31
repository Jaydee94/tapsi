// Zutaten geschnitten, so wie sie auf dem fertigen Gericht liegen. viewBox 0 0 100 100. Was hier fehlt, liegt ganz darauf.
import { grilledSvg, itemSvg, roast, type FoodId, type ItemId } from './food.ts'
import { shade } from './shade.ts'

const around = (count: number, draw: (angle: number) => string) => Array.from({ length: count }, (_, i) => draw((i * 360) / count)).join('')

const CUTS: Partial<Record<ItemId, string>> = {
  tomato: `<circle cx="50" cy="50" r="46" fill="#dd3a2f"/><circle cx="50" cy="50" r="37" fill="#f2705c"/>${around(5, (a) => `<g transform="rotate(${a} 50 50)"><path d="M50 44C38 34 38 18 50 17s12 17 0 27z" fill="#fbb08f"/><g fill="#ffe7a6"><ellipse cx="46" cy="27" rx="2" ry="3.500"/><ellipse cx="54" cy="27" rx="2" ry="3.500"/></g></g>`)}`,
  pepper: `<path fill-rule="evenodd" d="M50 14c12-14 36-8 38 12 14 12 10 30-2 36 0 20-20 32-36 24-16 8-36-4-36-24C2 56-2 38 12 26 14 6 38 0 50 14zM50 28c-8-10-22-8-24 4-10 8-8 18 0 22 0 14 14 20 24 14 10 6 24 0 24-14 8-4 10-14 0-22-2-12-16-14-24-4z" fill="#e8402f"/>`,
  mushroom: `<path d="M50 8C22 8 4 26 4 46c0 9 8 12 16 12h15c1 12-1 22-5 32 12 6 28 6 40 0-4-10-6-20-5-32h15c8 0 16-3 16-12C96 26 78 8 50 8z" fill="#a4683c"/><path d="M50 17c-21 0-36 14-36 27 0 5 5 6 10 6h52c5 0 10-1 10-6 0-13-15-27-36-27z" fill="#f8ead0"/><path d="M42 52h16c0 14 1 24 4 33q-12 4-24 0c3-9 4-19 4-33z" fill="#f8ead0"/><path d="M20 47q30 9 60 0" fill="none" stroke="#a4683c" stroke-width="5" stroke-linecap="round"/>`,
  corn: `<g fill="#f7bf1e">${[[22, 34], [52, 22], [78, 42], [36, 62], [66, 72], [14, 74]].map(([x, y], i) => `<rect x="${x! - 13}" y="${y! - 11}" width="26" height="23" rx="9" transform="rotate(${i * 47} ${x} ${y})"/>`).join('')}</g>`,
  cheese: `<g fill="#ffcf4a">${[[8, 40, 24], [30, 24, -38], [18, 62, -12], [36, 52, 40], [44, 72, 8], [24, 84, -28], [52, 38, -62]].map(([x, y, a]) => `<rect x="${x}" y="${y}" width="46" height="12" rx="6" transform="rotate(${a} ${x! + 23} ${y! + 6})"/>`).join('')}</g>`,
  onion: `<path fill-rule="evenodd" d="M50 6a44 44 0 1 0 .1 0zM50 16a34 34 0 1 1-.1 0z" fill="#a65cb4"/><path fill-rule="evenodd" d="M50 13a37 37 0 1 0 .1 0zM50 26a24 24 0 1 1-.1 0z" fill="#f3e3f6"/>`,
  pineapple: `<path d="M50 92 8 32Q50-6 92 32z" fill="#e0a01c"/><path d="M50 84 17 34Q50 6 83 34z" fill="#ffdc4f"/><path d="M50 70V28M42 62 30 36M58 62l12-26" stroke="#eab42a" stroke-width="4" stroke-linecap="round"/>`,
  fish: `<path d="M6 56c2-22 28-34 52-32 22 2 36 14 36 28S78 78 50 80 4 74 6 56z" fill="#cf8c3e"/><path d="M14 54c2-15 24-24 44-22 18 1 28 9 28 20S72 70 50 72 12 66 14 54z" fill="#e5ac5c"/><g fill="#f7d99a"><circle cx="30" cy="48" r="3"/><circle cx="46" cy="40" r="3.500"/><circle cx="62" cy="48" r="3"/><circle cx="42" cy="60" r="3"/><circle cx="74" cy="54" r="3"/><circle cx="58" cy="64" r="2.500"/></g>`,
  sausage: `<circle cx="50" cy="50" r="42" fill="#a3452a"/><circle cx="50" cy="50" r="34" fill="#e08a66"/><g fill="#f3bda0"><circle cx="38" cy="42" r="4"/><circle cx="58" cy="36" r="3"/><circle cx="62" cy="58" r="4"/><circle cx="44" cy="64" r="3"/></g>`,
  banana: `<circle cx="50" cy="50" r="42" fill="#f0cf62"/><circle cx="50" cy="50" r="35" fill="#fdf0bd"/>${around(3, (a) => `<ellipse cx="50" cy="36" rx="3.500" ry="8" transform="rotate(${a} 50 50)" fill="#c9a25a"/>`)}`,
  berry: `<path d="M50 96C22 82 6 54 14 34q36-20 72 0c8 20-8 48-36 62z" fill="#e23344"/><path d="M50 84C32 72 20 54 25 40q25-12 50 0c5 14-7 32-25 44z" fill="#ff9aa2"/><path d="M50 74q-14-16-10-28 10-6 20 0 4 12-10 28z" fill="#fff0ee"/><path d="M50 32 26 36l10-14-12-8 20 0 6-12 6 12 20 0-12 8 10 14z" fill="#4c9a3c"/>`,
  cucumber: `<circle cx="50" cy="50" r="44" fill="#3b8a3c"/><circle cx="50" cy="50" r="37" fill="#dff1b8"/>${around(7, (a) => `<ellipse cx="50" cy="31" rx="3" ry="6" transform="rotate(${a} 50 50)" fill="#b2cf7c"/>`)}`,
  lemon: `<circle cx="50" cy="50" r="46" fill="#f5c51f"/><circle cx="50" cy="50" r="39" fill="#fff8d6"/>${around(8, (a) => `<path d="M50 46 39 20q11-6 22 0z" transform="rotate(${a} 50 50)" fill="#ffe04a"/>`)}`,
  chocolate: `<rect x="8" y="22" width="42" height="42" rx="6" fill="#6a3a20" transform="rotate(-10 29 43)"/><rect x="50" y="38" width="42" height="42" rx="6" fill="#6a3a20" transform="rotate(14 71 59)"/>`,
  zucchini: `<circle cx="50" cy="50" r="44" fill="#2f7a34"/><circle cx="50" cy="50" r="38" fill="#e8f3bd"/>${around(6, (a) => `<ellipse cx="50" cy="32" rx="3.500" ry="7" transform="rotate(${a} 50 50)" fill="#b4cf77"/>`)}`,
  nut: `<path d="M10 40q14-24 34-10 6 20-12 32-20-2-22-22z" fill="#c58a4e"/><path d="M54 22q26-12 36 10-6 22-28 18-12-12-8-28z" fill="#a96a34"/><path d="M38 72q10-22 34-14 12 18-6 32-24 4-28-18z" fill="#dca766"/>`,
}

/** Auf dem Spieß stecken dicke Stücke statt dünner Scheiben */
const CHUNKS: Partial<Record<ItemId, string>> = {
  pepper: `<path d="M12 24q18-14 38-6 22-8 38 8 8 26-2 52-18 12-38 4-20 8-36-6-8-28 0-52z" fill="#e8402f"/><path d="M24 32q12-8 24-4" fill="none" stroke="#f98d7c" stroke-width="6" stroke-linecap="round"/>`,
  corn: `<circle cx="50" cy="50" r="46" fill="#e0a01c"/>${around(12, (a) => `<rect x="42" y="4" width="16" height="22" rx="7" transform="rotate(${a} 50 50)" fill="#ffd546"/>`)}<circle cx="50" cy="50" r="22" fill="#fbeec2"/><circle cx="50" cy="50" r="9" fill="#e6cf8e"/>`,
  tomato: `<circle cx="50" cy="50" r="43" fill="#e23b30"/><path d="M26 40q6-14 20-15" fill="none" stroke="#fa9f92" stroke-width="7" stroke-linecap="round"/>`,
  onion: `<path d="M10 22q40-26 80 0 6 30-10 60-30 16-60 0Q4 52 10 22z" fill="#a65cb4"/><path d="M18 34q32-20 64 0 2 20-8 42-24 10-48 0-10-22-8-42z" fill="#f3e3f6"/><path d="M28 48q22-12 44 0M34 62q16-8 32 0" fill="none" stroke="#c58fd0" stroke-width="5" stroke-linecap="round"/>`,
  mushroom: `<path d="M34 56h32q-2 20 4 34-20 8-40 0 6-14 4-34z" fill="#f7e8cf"/><path d="M4 54C4 26 24 8 50 8s46 18 46 46q-2 8-14 8H18Q6 62 4 54z" fill="#b9794a"/><path d="M22 36q8-14 24-16" fill="none" stroke="#dcab80" stroke-width="7" stroke-linecap="round"/>`,
}

const draw = (body: string | undefined, id: FoodId, x: number, y: number, size: number, turn: number, browned: boolean) => {
  const at = `x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"`
  const piece = body ? `<svg viewBox="0 0 100 100" ${at}>${shade(browned ? roast(body) : body)}</svg>` : (browned ? grilledSvg : itemSvg)(id, at)
  return turn ? `<g transform="rotate(${turn} ${x} ${y})">${piece}</g>` : piece
}
/** Geschnitten, mit der Mitte in x und y. `browned`: vom Grill */
export const cutSvg = (id: FoodId, x: number, y: number, size: number, turn = 0, browned = false) => draw(CUTS[id], id, x, y, size, turn, browned)
export const chunkSvg = (id: FoodId, x: number, y: number, size: number, turn = 0, browned = true) => draw(CHUNKS[id] ?? CUTS[id], id, x, y, size, turn, browned)
/** Fertig geschnitten auf Brett, Tisch und Rost */
export const choppedSvg = (id: FoodId, browned = false): string =>
  `<svg viewBox="0 0 100 100" aria-hidden="true">${chunkSvg(id, 29, 34, 50, -12, browned)}${chunkSvg(id, 71, 40, 50, 14, browned)}${chunkSvg(id, 47, 71, 50, 4, browned)}${browned ? '<path d="M20 28l16 14M62 34l16 14M38 65l16 14" stroke="#43200f" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>' : ''}</svg>`
