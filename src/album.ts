import './album.css'
import { ANIMAL_IDS, animalSvg, type AnimalId, type Variant } from './art/animals.ts'
import { PAGES } from './art/album.ts'
import { next } from './art/icons.ts'
import { play } from './audio.ts'
import { isPhone, sparkle } from './effects.ts'
import { hints } from './games/common.ts'
import { games } from './games/index.ts'
import type { Game } from './games/types.ts'
import { keepSticker, stickers, syncStickers, type Sticker } from './stickers.ts'
import { onTap, settle } from './tap.ts'

const DRAG_START = 14
const TAP_TURN = 30
/** Größe eines Stickers im Verhältnis zur Seitenbreite */
const SIZE = 0.17

/** Der Sticker passt zur Runde: das gekochte Gericht, sonst ein Tier. Kein Glücksspiel, es gibt nichts Seltenes. */
export function stickerFor(game: Game, level: number): string {
  if (game.variants) return `${game.id}-${level}`
  return `animal-${ANIMAL_IDS[Math.floor(Math.random() * ANIMAL_IDS.length)]!}-${Math.random() < 0.5 ? 'a' : 'b'}`
}

/** Ausgeschnittener Aufkleber: dasselbe Bild liegt weiß und dicker darunter. `undefined`, wenn es das Bild nicht mehr gibt */
export function stickerSvg(art: string): string | undefined {
  const svg = stickerArt(art)
  return svg && `<b class="die">${svg}</b>${svg}`
}

function stickerArt(art: string): string | undefined {
  const [kind, id, variant] = art.split('-')
  if (kind === 'animal' && ANIMAL_IDS.includes(id as AnimalId))
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${animalSvg(id as AnimalId, variant as Variant)}</svg>`
  return games.find((g) => g.id === kind)?.variants?.[Number(id) - 1]?.icon
}

/** Zuletzt aufgeschlagene Seite */
let page = 0

/** Sticker frei aufkleben: ziehen oder antippen, antippen dreht, zwei Finger drehen stufenlos. Zurück auf den Tisch löst ihn ab. */
export function openAlbum(stage: HTMLElement): () => void {
  const root = document.createElement('div')
  root.className = 'album'
  root.innerHTML = '<div class="album-page"><div class="album-scene"></div></div><div class="album-tray"><div class="album-loose"></div></div>'
  const sheet = root.querySelector<HTMLElement>('.album-page')!
  const scene = root.querySelector<HTMLElement>('.album-scene')!
  const tray = root.querySelector<HTMLElement>('.album-tray')!
  const loose = root.querySelector<HTMLElement>('.album-loose')!
  const turnPage = document.createElement('button')
  turnPage.className = 'round album-next'
  turnPage.setAttribute('aria-label', 'Nächste Seite')
  turnPage.innerHTML = next
  tray.append(turnPage)

  interface Hold {
    sticker: Sticker
    el: HTMLElement
    finger: number
    start: { x: number; y: number }
    at: { x: number; y: number }
    moved: boolean
    /** Zweiter Finger zum Drehen, `from` ist der Winkel beim Aufsetzen */
    second?: { finger: number; x: number; y: number; from: number }
    turn: number
  }
  let hold: Hold | undefined
  /** So viele lose Sticker passen auf den Tisch */
  let room = 4

  function render() {
    scene.innerHTML = PAGES[page]!
    sheet.querySelectorAll('.sticker').forEach((el) => el.remove())
    loose.innerHTML = ''
    const all = stickers().filter((s) => stickerSvg(s.art))
    for (const sticker of all.filter((s) => s.page === page)) sheet.append(draw(sticker))
    for (const sticker of all.filter((s) => s.page === null).reverse().slice(0, room)) loose.append(draw(sticker))
  }

  function draw(sticker: Sticker): HTMLElement {
    const el = document.createElement('button')
    el.className = 'sticker'
    el.dataset.id = sticker.id
    el.setAttribute('aria-label', sticker.page === null ? 'Sticker aufkleben' : 'Sticker drehen')
    el.innerHTML = `<span>${stickerSvg(sticker.art)!}</span>`
    if (sticker.page !== null) {
      el.style.left = `${sticker.x}%`
      el.style.top = `${sticker.y}%`
      el.style.setProperty('--turn', `${sticker.turn}deg`)
    }
    el.addEventListener('pointerdown', (e) => {
      if (hold || e.button !== 0) return
      e.stopPropagation()
      const at = { x: e.clientX, y: e.clientY }
      hold = { sticker, el, finger: e.pointerId, start: at, at, moved: false, turn: sticker.turn }
    })
    // Tastatur oder Bedienungshilfe
    el.addEventListener('click', (e) => e.detail === 0 && tap(sticker))
    return el
  }

  function put(sticker: Sticker, change: Partial<Sticker>) {
    keepSticker({ ...sticker, ...change })
    render()
    return sheet.querySelector(`[data-id="${sticker.id}"]`)
  }

  function tap(sticker: Sticker) {
    if (sticker.page !== null) {
      play('flip')
      put(sticker, { turn: (sticker.turn + TAP_TURN) % 360 })
      return
    }
    stick(sticker, 20 + Math.random() * 60, 20 + Math.random() * 60, 0)
    // Unter dem Finger liegt jetzt schon der nächste
    settle(loose)
  }
  function stick(sticker: Sticker, x: number, y: number, turn: number) {
    play('plop')
    const el = put(sticker, { page, x, y, turn })
    el?.classList.add('stuck')
    if (el) sparkle(el, 12)
  }

  const angle = (h: Hold) => (h.second ? (Math.atan2(h.second.y - h.at.y, h.second.x - h.at.x) * 180) / Math.PI : 0)
  const down = (e: PointerEvent) => {
    if (!hold || hold.second || e.pointerId === hold.finger) return
    hold.second = { finger: e.pointerId, x: e.clientX, y: e.clientY, from: 0 }
    hold.second.from = angle(hold) - hold.turn
  }
  const move = (e: PointerEvent) => {
    if (!hold) return
    if (e.pointerId === hold.finger) hold.at = { x: e.clientX, y: e.clientY }
    else if (e.pointerId === hold.second?.finger) Object.assign(hold.second, { x: e.clientX, y: e.clientY })
    else return
    const [dx, dy] = [hold.at.x - hold.start.x, hold.at.y - hold.start.y]
    if (!hold.moved && !hold.second && Math.hypot(dx, dy) < DRAG_START) return
    hold.moved = true
    if (hold.second) hold.turn = angle(hold) - hold.second.from
    // Angehoben liegt der Sticker über allem, auch über dem Tisch
    root.classList.toggle('lifting', sheet.contains(hold.el))
    hold.el.classList.add('held')
    hold.el.style.setProperty('--dx', `${dx}px`)
    hold.el.style.setProperty('--dy', `${dy}px`)
    hold.el.style.setProperty('--turn', `${hold.turn}deg`)
  }
  const up = (e: PointerEvent) => {
    if (!hold) return
    if (e.pointerId === hold.second?.finger) hold.second = undefined
    if (e.pointerId !== hold.finger) return
    const { sticker, moved, el, start, at } = hold
    const turn = ((hold.turn % 360) + 360) % 360
    hold = undefined
    root.classList.remove('lifting')
    if (e.type === 'pointercancel') return render()
    if (!moved) return tap(sticker)
    const r = sheet.getBoundingClientRect()
    // Vom Tisch zählt der Finger, auf der Seite bleibt der Griff erhalten
    const x = sticker.page === null ? at.x : r.left + (sticker.x / 100) * r.width + at.x - start.x
    const y = sticker.page === null ? at.y : r.top + (sticker.y / 100) * r.height + at.y - start.y
    const [px, py] = [((x - r.left) / r.width) * 100, ((y - r.top) / r.height) * 100]
    // Ein Stück darf überstehen, ganz daneben heißt zurück auf den Tisch
    const slack = (el.offsetWidth / 2 / r.width) * 100
    if (px < -slack || px > 100 + slack || py < -slack || py > 100 + slack) {
      play('flip')
      put(sticker, { page: null, turn: 0 })
    } else stick(sticker, Math.min(100, Math.max(0, px)), Math.min(100, Math.max(0, py)), turn)
  }
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('pointermove', move)
  for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, up)

  onTap(turnPage, () => {
    if (hold) return
    page = (page + 1) % PAGES.length
    play('flip')
    render()
    sheet.classList.remove('turning')
    void sheet.offsetWidth
    sheet.classList.add('turning')
  })

  const layout = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const phone = isPhone()
    const wide = w > h
    const gap = phone ? 8 : 16
    const item = phone ? 58 : 108
    const side = item + 2 * gap
    const width = Math.floor(wide ? Math.min(w - side - gap, (h * 4) / 3) : Math.min(w, ((h - side - gap) * 4) / 3))
    root.classList.toggle('wide', wide)
    room = Math.max(1, Math.floor(((wide ? h : w) - item - 3 * gap) / (item + gap)))
    for (const [name, value] of Object.entries({ page: width, tall: (width * 3) / 4, item, gap, sticker: Math.max(width * SIZE, phone ? 46 : 104) })) root.style.setProperty(`--${name}`, `${Math.floor(value)}px`)
    render()
  }
  const resize = new ResizeObserver(layout)
  resize.observe(stage)
  stage.append(root)
  layout()
  void syncStickers().then(() => root.isConnected && !hold && render())
  const stopHints = hints(root, () => 4, () => (hold ? undefined : loose.firstElementChild))

  return () => {
    resize.disconnect()
    stopHints()
    window.removeEventListener('pointerdown', down, true)
    window.removeEventListener('pointermove', move)
    for (const type of ['pointerup', 'pointercancel'] as const) window.removeEventListener(type, up)
  }
}
