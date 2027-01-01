import './pack.css'
import { enlarge, rarityStars, shine, stickerHtml } from './album.ts'
import { book } from './art/album.ts'
import { again } from './art/icons.ts'
import { pack } from './art/stickers.ts'
import { noise, play } from './audio.ts'
import { rarityOf } from './collection.ts'
import { bounce, calm, fly, MOVE_MS, sparkle } from './effects.ts'
import { hints } from './games/common.ts'
import { onTap, settle } from './tap.ts'

const TEAR_MS = 600
const NEXT_MS = 620

/** Stickertüte aufreißen. Die Sticker gehören dem Kind schon, hier kommen sie nur heraus. `fresh`: noch nie gehabt */
export function openPack(stage: HTMLElement, arts: string[], fresh: boolean[], showAlbum: () => void, playAgain: () => void): () => void {
  const root = document.createElement('div')
  root.className = 'pack'
  root.innerHTML = `<button class="pack-bag" aria-label="Aufreißen">${pack}</button><div class="pack-row">${'<span class="pack-place"></span>'.repeat(arts.length)}</div><div class="pack-bar"></div>`
  const bag = root.querySelector<HTMLButtonElement>('.pack-bag')!
  const places = [...root.querySelectorAll<HTMLElement>('.pack-place')]
  const bar = root.querySelector<HTMLElement>('.pack-bar')!
  const timers: number[] = []
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, calm.matches ? 0 : ms))
  shine(root)

  const makeButton = (className: string, label: string, html: string, action: () => void) => {
    const el = document.createElement('button')
    el.className = className
    el.setAttribute('aria-label', label)
    el.innerHTML = html
    onTap(el, action)
    return el
  }

  function reveal(i: number) {
    const art = arts[i]!
    const rarity = rarityOf(art)
    const el = makeButton(`sticker pulled ${rarity}`, 'Sticker ansehen', `${rarity === 'legendary' ? '<i class="halo"></i>' : ''}${stickerHtml(art)}${rarityStars(art)}${fresh[i] ? '<b class="brand-new"></b>' : ''}`, () => enlarge(root, art))
    el.dataset.art = art
    places[i]!.append(el)
    // Fliegt klein oben aus der Öffnung, die Tüte ruckt dabei
    const { left, top, width } = bag.getBoundingClientRect()
    fly(el, new DOMRect(left + width * 0.35, top, width * 0.3, width * 0.3), 140)
    bounce(bag.firstElementChild, ['scale(1)', 'scale(1.07, 0.9)', 'scale(0.97, 1.05)'], 300)
    noise('whoosh')
    later(() => {
      play(rarity === 'legendary' ? 'done' : rarity === 'common' ? 'plop' : 'ding')
      sparkle(el, { common: 8, rare: 20, holo: 34, legendary: 60 }[rarity])
    }, MOVE_MS)
  }

  let open = false
  onTap(bag, () => {
    if (open) return
    open = true
    bag.classList.add('torn')
    later(() => noise('scratch'), 120)
    later(() => {
      arts.forEach((_, i) => later(() => reveal(i), i * NEXT_MS))
      later(() => {
        // Leer: Jetzt fällt die Tüte weg und gibt den Platz für die Knöpfe frei
        bag.classList.add('empty')
        later(() => bag.remove(), 400)
        bar.append(makeButton('round', 'Noch einmal', again, playAgain), makeButton('round waiting', 'Stickeralbum', book, showAlbum))
        settle(bar)
      }, arts.length * NEXT_MS)
    }, TEAR_MS)
  })
  stage.append(root)
  const stopHints = hints(root, () => 3, () => (open ? undefined : bag))
  return () => {
    timers.forEach(clearTimeout)
    stopHints()
  }
}
