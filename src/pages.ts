import { next } from './art/icons.ts'
import { play } from './audio.ts'
import { moveScene } from './effects.ts'

/** So viele Kacheln je Seite, mehr würden auf dem Smartphone zu klein */
export const PER_PAGE = 9
/** Ab diesem Weg in Pixeln blättert Wischen, darunter ist es ein wackeliger Tipp */
const SWIPE = 50

/**
 * Seiten voller Kacheln. Wischen oder ein Pfeil schwenkt zur nächsten, wie die Kamera in den Spielen.
 * `start` kommt erst beim Loslassen, sonst würde jedes Wischen auf einer Kachel sie gleich öffnen.
 */
export function pages(tiles: HTMLElement[], page: number, start: (tile: number) => void, turned: (page: number) => void): HTMLElement[] {
  const list = document.createElement('div')
  list.className = 'pages'
  const last = Math.ceil(tiles.length / PER_PAGE) - 1
  for (let i = 0; i <= last; i++) {
    const el = document.createElement('div')
    el.className = 'levels many'
    el.append(...tiles.slice(i * PER_PAGE, (i + 1) * PER_PAGE))
    list.append(el)
  }

  const arrow = (by: number, label: string) => {
    const el = document.createElement('button')
    el.className = `round turn ${by < 0 ? 'back' : 'forth'}`
    el.setAttribute('aria-label', label)
    el.innerHTML = next
    el.addEventListener('pointerdown', (e) => e.button === 0 && turn(by))
    el.addEventListener('click', (e) => e.detail === 0 && turn(by))
    return el
  }
  const back = arrow(-1, 'Vorherige Seite')
  const forth = arrow(1, 'Nächste Seite')

  const show = (pull = 0) => {
    ;[...list.children].forEach((el, i) => {
      ;(el as HTMLElement).style.transform = `translateX(calc(${(i - page) * 120}vw + ${pull}px))`
      el.classList.toggle('away', i !== page)
    })
    back.classList.toggle('away', page === 0)
    forth.classList.toggle('away', page === last)
    moveScene(page * -2, 2, 1.1)
  }
  function turn(by: number) {
    const to = Math.max(0, Math.min(last, page + by))
    if (to !== page) play('flip')
    page = to
    turned(page)
    show()
  }

  let finger: { id: number; x: number; y: number; tile: number } | undefined
  list.addEventListener('pointerdown', (e) => {
    // Der neueste Finger gilt, sonst sperrt ein aufliegender Handballen alles
    if (e.button !== 0) return
    finger = { id: e.pointerId, x: e.clientX, y: e.clientY, tile: tiles.indexOf((e.target as Element).closest<HTMLElement>('.level')!) }
    list.setPointerCapture(e.pointerId)
  })
  list.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger?.id) return
    list.classList.add('pulled')
    show(e.clientX - finger.x)
  })
  for (const type of ['pointerup', 'pointercancel'] as const)
    list.addEventListener(type, (e) => {
      if (e.pointerId !== finger?.id) return
      const { x, y, tile } = finger
      const [dx, dy] = [e.clientX - x, e.clientY - y]
      finger = undefined
      list.classList.remove('pulled')
      if (type === 'pointercancel') return show()
      if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) return turn(dx < 0 ? 1 : -1)
      show()
      if (tile >= 0 && Math.hypot(dx, dy) < SWIPE * 1.4) start(tile)
    })
  tiles.forEach((tile, i) => tile.addEventListener('click', (e) => e.detail === 0 && start(i)))
  show()
  return [back, forth, list]
}
