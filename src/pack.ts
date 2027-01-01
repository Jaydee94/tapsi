import './pack.css'
import { enlarge, rarityStars, shine, stickerHtml } from './album.ts'
import { book } from './art/album.ts'
import { again } from './art/icons.ts'
import { pack } from './art/stickers.ts'
import { noise, play } from './audio.ts'
import { rarityOf } from './collection.ts'
import { calm, sparkle } from './effects.ts'
import { hints } from './games/common.ts'
import { onTap, settle } from './tap.ts'

const TEAR_MS = 700
const NEXT_MS = 650

/** Stickertüte aufreißen. Die Sticker gehören dem Kind schon, hier kommen sie nur heraus. `fresh`: noch nie gehabt */
export function openPack(stage: HTMLElement, arts: string[], fresh: boolean[], showAlbum: () => void, playAgain: () => void): () => void {
  const root = document.createElement('div')
  root.className = 'pack'
  root.innerHTML = `<button class="pack-bag" aria-label="Aufreißen">${pack}</button><div class="pack-row"></div><div class="pack-bar"></div>`
  const bag = root.querySelector<HTMLButtonElement>('.pack-bag')!
  const row = root.querySelector<HTMLElement>('.pack-row')!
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
    row.append(el)
    play(rarity === 'legendary' ? 'done' : rarity === 'common' ? 'plop' : 'ding')
    later(() => sparkle(el, { common: 8, rare: 20, holo: 34, legendary: 60 }[rarity]), 250)
  }

  let open = false
  onTap(bag, () => {
    if (open) return
    open = true
    bag.classList.add('torn')
    noise('scratch')
    later(() => noise('whoosh'), 200)
    sparkle(bag, 24)
    later(() => {
      bag.remove()
      arts.forEach((_, i) => later(() => reveal(i), i * NEXT_MS))
      later(() => {
        bar.append(makeButton('round', 'Noch einmal', again, playAgain), makeButton('round waiting', 'Sticker einkleben', book, showAlbum))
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
