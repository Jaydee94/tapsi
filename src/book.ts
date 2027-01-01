import './book.css'
import { enlarge, maskOf, pileHtml, rarityStars, shine, stickerHtml } from './album.ts'
import { book } from './art/album.ts'
import { next } from './art/icons.ts'
import { jar } from './art/stickers.ts'
import { noise, play } from './audio.ts'
import { BOOK, dustOf, ODDS, pageArts, rarityOf, spares } from './collection.ts'
import { isPhone, sparkle } from './effects.ts'
import { hints } from './games/common.ts'
import { earnSticker, keepSticker, stickers, syncStickers } from './stickers.ts'
import { onTap, settle } from './tap.ts'

/** Zuletzt aufgeschlagene Seite */
let page = 0

/** Lässt sich mit dem Zauberstaub gerade etwas freischalten? */
export function affordable(): boolean {
  const all = stickers()
  const dust = dustOf(all)
  const found = new Set(all.map((s) => s.art))
  return BOOK.some((_, i) => pageArts(i).some((art) => !found.has(art) && ODDS[rarityOf(art)].cost <= dust))
}

/**
 * Sammelbuch: alle Sticker auf ihrem Platz. Was fehlt, ist ein Umriss, der sich mit Zauberstaub füllt. Ist er voll,
 * schaltet ein Tipp den Sticker frei. Ein Tipp auf das Glas macht aus dem nächsten Stapel Doppelter Staub.
 */
export function openBook(stage: HTMLElement, showAlbum: () => void): () => void {
  const root = document.createElement('div')
  root.className = 'collection'
  root.innerHTML = '<div class="collection-page"></div><div class="collection-bar"></div>'
  const sheet = root.querySelector<HTMLElement>('.collection-page')!
  const bar = root.querySelector<HTMLElement>('.collection-bar')!
  const makeButton = (className: string, label: string, html: string, action: () => void) => {
    const el = document.createElement('button')
    el.className = className
    el.setAttribute('aria-label', label)
    el.innerHTML = html
    onTap(el, action)
    bar.append(el)
    return el
  }
  const turn = (by: number) => {
    page = (page + by + BOOK.length) % BOOK.length
    play('flip')
    render()
    sheet.classList.remove('turning')
    void sheet.offsetWidth
    sheet.classList.add('turning')
  }
  makeButton('round', 'Zum Aufkleben', book, showAlbum)
  const glass = makeButton('jar', '', jar, melt)
  makeButton('round back', 'Vorige Seite', next, () => turn(-1))
  makeButton('round', 'Nächste Seite', next, () => turn(1))
  shine(root)

  const slot = (art: string) => sheet.querySelector<HTMLElement>(`[data-art="${art}"]`)
  const spareOn = (i: number) => pageArts(i).find((art) => spares(stickers(), art).length)

  function render() {
    const all = stickers()
    const dust = dustOf(all)
    const found = new Set(all.map((s) => s.art))
    sheet.replaceChildren(...pageArts(page).map((art) => draw(art, found.has(art), dust, spares(all, art).length > 0)))
    glass.style.setProperty('--level', String(Math.min(1, dust / ODDS.legendary.cost)))
    glass.setAttribute('aria-label', `Doppelte in Zauberstaub verwandeln, ${dust} gesammelt`)
    glass.classList.toggle('waiting', !!spareOn(page))
  }

  function draw(art: string, found: boolean, dust: number, pile: boolean): HTMLElement {
    const share = Math.min(1, dust / ODDS[rarityOf(art)].cost)
    const el = document.createElement(found || share === 1 ? 'button' : 'div')
    el.dataset.art = art
    el.className = `sticker slot ${found ? 'found' : share === 1 ? 'missing full' : 'missing'}`
    el.innerHTML = `${pile ? pileHtml(art) : ''}${found ? stickerHtml(art) : `<span class="pic"><i class="shape" style="--share:${Math.round(share * 100)}%;${maskOf(art)}"></i></span>`}${rarityStars(art)}`
    if (found) {
      el.setAttribute('aria-label', 'Sticker ansehen')
      onTap(el, () => enlarge(root, art))
    } else if (share === 1) {
      el.setAttribute('aria-label', 'Sticker mit Zauberstaub freischalten')
      onTap(el, () => unlock(art))
    }
    return el
  }

  function unlock(art: string) {
    earnSticker(art, ODDS[rarityOf(art)].cost)
    render()
    // Die Umrisse daneben sind jetzt vielleicht wieder leer, der zweite Tipp eines Doppeltipps soll nichts kaufen
    settle(sheet)
    play(rarityOf(art) === 'common' ? 'match' : 'done')
    const el = slot(art)!
    el.classList.add('stuck')
    sparkle(el, 30)
  }

  function melt() {
    const art = spareOn(page)
    if (!art) {
      // Hier ist nichts doppelt: zur nächsten Seite, auf der es das gibt
      const ahead = BOOK.findIndex((_, i) => spareOn((page + i) % BOOK.length))
      if (ahead > 0) turn(ahead)
      else play('giggle')
      return
    }
    sparkle(slot(art)!, 20)
    for (const s of spares(stickers(), art)) keepSticker({ ...s, dust: ODDS[rarityOf(art)].dust })
    noise('shake')
    play('ding')
    render()
    sparkle(glass, 14)
  }

  const layout = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    const wide = w > h
    const phone = isPhone()
    const gap = phone ? 8 : 16
    const item = phone ? 58 : 108
    root.classList.toggle('wide', wide)
    // Randstreifen des Papiers rundherum
    const [pw, ph] = wide ? [w - item - 4 * gap, h - 2 * gap] : [w - 2 * gap, h - item - 4 * gap]
    const count = Math.max(...BOOK.map((_, i) => pageArts(i).length))
    const size = (columns: number) => Math.min(pw / columns, ph / Math.ceil(count / columns))
    const columns = Array.from({ length: count }, (_, i) => i + 1).reduce((best, n) => (size(n) > size(best) ? n : best))
    for (const [name, value] of Object.entries({ item, gap, cell: size(columns) })) root.style.setProperty(`--${name}`, `${Math.floor(value)}px`)
    root.style.setProperty('--columns', String(columns))
  }
  const resize = new ResizeObserver(layout)
  resize.observe(stage)
  stage.append(root)
  layout()
  render()
  void syncStickers().then(() => root.isConnected && render())
  const stopHints = hints(root, () => 4, () => (root.querySelector('.enlarged') ? undefined : spareOn(page) ? glass : sheet.querySelector('.full')))
  return () => {
    resize.disconnect()
    stopHints()
  }
}
