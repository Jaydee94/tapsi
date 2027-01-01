import './album.css'
import { ANIMAL_IDS, animalSvg, type AnimalId, type Variant } from './art/animals.ts'
import { star } from './art/icons.ts'
import { motif } from './art/stickers.ts'
import { play } from './audio.ts'
import { RARITIES, rarityOf } from './collection.ts'
import { resizeFrom, sparkle } from './effects.ts'
import { games } from './games/index.ts'
import { onTap, settle } from './tap.ts'

/** Ausgeschnittener Aufkleber: dasselbe Bild liegt einfarbig und dicker darunter, auf Seltenem glänzt Folie. */
export function stickerHtml(art: string): string {
  const svg = stickerArt(art)
  const rarity = rarityOf(art)
  const twinkles = rarity === 'legendary' ? `<i class="twinkle">${starSvg}</i>`.repeat(3) : ''
  // Kräftig am Rand, über dem Bild nur ein Hauch: Die Farben des Motivs müssen erkennbar bleiben
  const foil = (place: string) => (rarity === 'common' ? '' : `<i class="foil ${place}" style="${maskOf(art)}"></i>`)
  return `<span class="pic ${rarity}"><b class="die">${svg}</b>${foil('edge')}${svg}${foil('glaze')}${twinkles}</span>`
}
/** Fehlt noch: ausgegraut, der Rand füllt sich golden. `share`: so viel vom nötigen Zauberstaub ist da, 0 bis 1 */
export const missingHtml = (art: string, share: number): string =>
  `<span class="pic missing"><i class="shape" style="--share:${Math.round(share * 100)}%;${maskOf(art)}"></i>${stickerArt(art)}</span>`
/** Ein zweiter Umriss schaut hinter einem Stapel Doppelter heraus */
export const pileHtml = (art: string): string => `<span class="pic copy"><i class="shape" style="${maskOf(art)}"></i></span>`
const starSvg = `<svg viewBox="0 0 100 100" aria-hidden="true">${star}</svg>`
/** Seltenheit als Sterne, null bis drei. Nie nur als Farbe oder Glanz. */
export const rarityStars = (art: string): string => `<span class="rarity">${starSvg.repeat(RARITIES.indexOf(rarityOf(art)))}</span>`

const masks = new Map<string, string>()
/** CSS-Maske in der Form des Aufklebers samt Rand, 12 Einheiten größer als das Bild. Für Folie und fehlende Sticker. */
export function maskOf(art: string): string {
  if (!masks.has(art)) {
    // Fahrzeuge sind 620 breit, siehe `.die .garage-car`. Ohne das CSS der App muss alles hier stehen.
    const style = `svg{overflow:visible}*{stroke:#000;stroke-width:${art.startsWith('garage') ? 62 : 11}px;stroke-linejoin:round}[opacity]{opacity:0}.rocket-fire{display:none}`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="124" height="124" viewBox="-12 -12 124 124"><style>${style}</style>${stickerArt(art)!.replace('<svg', '<svg width="100" height="100"')}</svg>`
    const url = `url(&quot;data:image/svg+xml,${encodeURIComponent(svg)}&quot;)`
    masks.set(art, `-webkit-mask-image:${url};mask-image:${url}`)
  }
  return masks.get(art)!
}

const drawn = new Map<string, string | undefined>()
/** `undefined`, wenn es das Bild nicht mehr gibt. Gemerkt, weil das Album bei jeder Bewegung alle durchgeht. */
function stickerArt(art: string): string | undefined {
  if (!drawn.has(art)) drawn.set(art, drawArt(art))
  return drawn.get(art)
}
function drawArt(art: string): string | undefined {
  const body = motif(art)
  if (body) return `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`
  const [kind, id, variant] = art.split('-')
  if (kind === 'animal' && ANIMAL_IDS.includes(id as AnimalId))
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${animalSvg(id as AnimalId, variant as Variant)}</svg>`
  return games.find((g) => g.id === kind)?.variants?.[Number(id) - 1]?.icon
}

/** Die Folie glänzt dort, wo der Finger ist */
export function shine(root: HTMLElement): void {
  root.addEventListener('pointermove', (e) => {
    root.style.setProperty('--shine', `${Math.round((e.clientX / innerWidth + e.clientY / innerHeight) * 50)}%`)
  })
}

/** Zeigt einen Sticker ganz groß, er wächst aus seinem Platz. Der nächste Tipp schließt ihn. `missing`: Bild eines fehlenden und, wenn er zu haben ist, der Knopf dafür */
export function enlarge(root: HTMLElement, art: string, missing?: { html: string; unlock?: HTMLElement }): () => void {
  const el = document.createElement('button')
  el.className = 'sticker enlarged'
  el.setAttribute('aria-label', 'Schließen')
  el.innerHTML = `${missing?.html ?? stickerHtml(art)}${rarityStars(art)}`
  const from = root.querySelector(`[data-art="${art}"] .pic:not(.copy)`)?.getBoundingClientRect()
  root.append(el, ...(missing?.unlock ? [missing.unlock] : []))
  if (from) resizeFrom(el.querySelector<HTMLElement>('.pic')!, from, 350)
  settle(root)
  const special = !missing && rarityOf(art) !== 'common'
  play(missing ? 'flip' : special ? 'ding' : 'hello')
  if (special) sparkle(el.firstElementChild!, 24)
  const close = () => {
    el.remove()
    missing?.unlock?.remove()
    settle(root)
  }
  onTap(el, close)
  return close
}
