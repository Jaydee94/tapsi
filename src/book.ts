import './book.css'
import { enlarge, missingHtml, pileHtml, rarityStars, shine, stickerHtml } from './album.ts'
import { next } from './art/icons.ts'
import { jar } from './art/stickers.ts'
import { noise, play } from './audio.ts'
import { BOOK, dustOf, ODDS, pageArts, rarityOf, spares } from './collection.ts'
import { isPhone, sparkle } from './effects.ts'
import { hints } from './games/common.ts'
import { earnSticker, keepSticker, stickers, syncStickers } from './stickers.ts'
import { onRelease, onTap } from './tap.ts'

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
 * Stickeralbum: jeder Sticker hat seinen Platz, geblättert wird durch Wischen oder mit den Pfeilen. Was fehlt, ist grau. Ein
 * Tipp zeigt jeden groß. Fehlende lassen sich dort freischalten, wenn der Zauberstaub reicht. Ein Tipp auf das Glas macht
 * aus dem nächsten Stapel Doppelter Staub. `fresh`: gerade gefunden, die kleben sich ein, sobald ihre Seite offen ist.
 */
export function openBook(stage: HTMLElement, fresh: string[]): () => void {
  const root = document.createElement('div')
  root.className = 'collection'
  root.innerHTML = `<div class="collection-pages sideways">${'<div class="collection-leaf"><div class="collection-page"></div></div>'.repeat(BOOK.length)}</div><div class="collection-bar"></div>`
  const pages = root.querySelector<HTMLElement>('.collection-pages')!
  const sheets = [...root.querySelectorAll<HTMLElement>('.collection-page')]
  const bar = root.querySelector<HTMLElement>('.collection-bar')!
  const waiting = new Set(fresh)
  const first = BOOK.findIndex((_, i) => pageArts(i).some((art) => waiting.has(art)))
  if (first >= 0) page = first

  const makeButton = (className: string, label: string, html: string, action: () => void) => {
    const el = document.createElement('button')
    el.className = className
    el.setAttribute('aria-label', label)
    el.innerHTML = html
    onTap(el, action)
    return el
  }
  const scrollToPage = () => (pages.scrollLeft = page * pages.clientWidth)
  const turn = (to: number) => {
    page = to
    play('flip')
    // Springt und klappt auf: Weich scrollen kann Safari 14 nicht
    scrollToPage()
    render(true)
    const sheet = sheets[page]!
    sheet.classList.remove('turning')
    void sheet.offsetWidth
    sheet.classList.add('turning')
    stickFresh()
  }
  const glass = makeButton('jar', '', jar, melt)
  const back = makeButton('round back', 'Vorige Seite', next, () => turn(page - 1))
  const ahead = makeButton('round', 'Nächste Seite', next, () => turn(page + 1))
  bar.append(glass, back, ahead)
  shine(root)

  const slot = (art: string) => root.querySelector<HTMLElement>(`[data-art="${art}"]`)
  const spareOn = (i: number) => pageArts(i).find((art) => spares(stickers(), art).length)

  /** `moved`: Es wurde nur geblättert. Gezeichnete Seiten bleiben dann stehen, denn auf einer liegt noch der wischende Finger. */
  function render(moved = false) {
    const all = stickers()
    const dust = dustOf(all)
    const found = new Set(all.map((s) => s.art))
    // Nur die offene Seite und ihre Nachbarn: Alle 204 auf einmal wären zu viel für alte iPads
    sheets.forEach((sheet, i) => {
      if (Math.abs(i - page) > 1) sheet.replaceChildren()
      else if (!moved || !sheet.hasChildNodes()) sheet.replaceChildren(...pageArts(i).map((art) => draw(art, found.has(art), dust, spares(all, art).length > 0)))
    })
    glass.style.setProperty('--level', String(Math.min(1, dust / ODDS.legendary.cost)))
    glass.setAttribute('aria-label', `Doppelte in Zauberstaub verwandeln, ${dust} gesammelt`)
    glass.classList.toggle('waiting', !!spareOn(page))
    back.classList.toggle('gone', page === 0)
    ahead.classList.toggle('gone', page === BOOK.length - 1)
  }

  function draw(art: string, found: boolean, dust: number, pile: boolean): HTMLElement {
    const share = Math.min(1, dust / ODDS[rarityOf(art)].cost)
    const el = document.createElement('button')
    el.dataset.art = art
    el.className = `sticker slot ${found ? 'found' : share === 1 ? 'full' : ''}`
    el.innerHTML = `${pile ? pileHtml(art) : ''}${found ? stickerHtml(art) : missingHtml(art, share)}${rarityStars(art)}${fresh.includes(art) ? '<b class="brand-new"></b>' : ''}`
    el.setAttribute('aria-label', found ? 'Sticker ansehen' : 'Fehlenden Sticker ansehen')
    // Erst beim Loslassen, sonst öffnet jedes Wischen etwas
    onRelease(el, () => (found ? enlarge(root, art) : showMissing(art, share)))
    return el
  }

  /** Was neu ist, klebt sich auf der offenen Seite ein */
  function stickFresh() {
    for (const art of pageArts(page)) {
      if (!waiting.delete(art)) continue
      const el = slot(art)!
      el.classList.add('stuck')
      play('plop')
      sparkle(el, 14)
    }
  }

  function showMissing(art: string, share: number) {
    const unlock = makeButton('jar unlock waiting', 'Sticker mit Zauberstaub freischalten', jar, () => {
      close()
      earnSticker(art, ODDS[rarityOf(art)].cost)
      render()
      enlarge(root, art)
      play(rarityOf(art) === 'common' ? 'match' : 'done')
      sparkle(root.querySelector('.enlarged .pic')!, 40)
    })
    const close = enlarge(root, art, { html: missingHtml(art, share), unlock: share === 1 ? unlock : undefined })
  }

  function melt() {
    const art = spareOn(page)
    if (!art) {
      // Hier ist nichts doppelt: zur nächsten Seite, auf der es das gibt
      const way = BOOK.findIndex((_, i) => spareOn((page + i) % BOOK.length))
      if (way > 0) turn((page + way) % BOOK.length)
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

  pages.addEventListener('scroll', () => {
    const now = Math.round(pages.scrollLeft / pages.clientWidth)
    if (now === page || !sheets[now]) return
    page = now
    play('flip')
    render(true)
    stickFresh()
  })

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
    // Gewischt wird über die ganze Breite des Bildschirms, auch unter Haus und Knöpfen hindurch
    const area = stage.getBoundingClientRect()
    root.style.setProperty('--before', `${Math.round(area.left)}px`)
    root.style.setProperty('--after', `${Math.round(innerWidth - area.right + (wide ? item + gap : 0))}px`)
    scrollToPage()
  }
  const resize = new ResizeObserver(layout)
  resize.observe(stage)
  stage.append(root)
  layout()
  render()
  void syncStickers().then(() => {
    if (!root.isConnected) return
    render()
    stickFresh()
  })
  const stopHints = hints(root, () => 4, () => (root.querySelector('.enlarged') ? root.querySelector('.unlock') : spareOn(page) ? glass : sheets[page]!.querySelector('.full')))
  return () => {
    resize.disconnect()
    stopHints()
  }
}
