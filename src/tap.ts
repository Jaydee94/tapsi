import { bounce, calm, fly, MOVE_MS } from './effects.ts'

/**
 * Reagiert schon beim Auflegen des Fingers. `click` fällt auf dem iPad aus, wenn ein Kind
 * beim Tippen wischt oder ein zweiter Finger auf dem Display liegt.
 */
export function onTap(el: HTMLElement, fn: (e: MouseEvent) => void): void {
  el.addEventListener('pointerdown', (e) => {
    if (e.button === 0) fn(e)
  })
  // detail 0 = Tastatur oder Bedienungshilfe, also ohne vorheriges pointerdown
  el.addEventListener('click', (e) => {
    if (e.detail === 0) fn(e)
  })
}

/**
 * Macht etwas kurz unempfindlich. Kleine Kinder tippen doppelt, der zweite Tipp träfe sonst, was gerade erst
 * unter dem Finger aufgetaucht ist.
 */
export function settle(el: HTMLElement, ms = 400): void {
  el.classList.add('settling')
  setTimeout(() => el.classList.remove('settling'), ms)
}

const DRAG_START = 18
/** Bis zu diesem Weg zählt ein Wischen ins Leere noch als wackeliges Tippen. */
const WOBBLE = 70
/** Neigung beim Ziehen: Grad je Pixel und höchstens */
const TILT = { perPx: 0.6, most: 8, restMs: 80 }

/**
 * Tippen oder Ziehen. Angefasstes hebt sich (`held`) und neigt sich in Zugrichtung. `act` bekommt die Stelle, an der das Element gerade ist, und beim Ziehen den Punkt des
 * Loslassens. Gibt es dort `false` zurück, gleitet das Element an seinen Platz.
 */
export function onTapOrDrag(el: HTMLElement, act: (from: DOMRect, at?: { x: number; y: number }) => boolean): void {
  let start: { id: number; x: number; y: number } | undefined
  let dragging = false
  let tilt = 0
  let last = 0
  let rest = 0
  const reset = () => {
    clearTimeout(rest)
    start = undefined
    dragging = false
    tilt = 0
    el.classList.remove('dragging', 'held')
    el.style.transform = ''
    el.style.removeProperty('--tilt')
  }
  el.addEventListener('pointerdown', (e) => {
    if (start || e.button !== 0) return
    start = { id: e.pointerId, x: e.clientX, y: e.clientY }
    last = e.clientX
    el.classList.add('held')
    el.setPointerCapture(e.pointerId)
  })
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== start?.id) return
    const lean = (way: number) => {
      const goal = Math.max(-TILT.most, Math.min(TILT.most, way * TILT.perPx))
      tilt = calm.matches ? 0 : tilt * 0.7 + goal * 0.3
      el.style.setProperty('--tilt', `${tilt.toFixed(1)}deg`)
    }
    lean(e.clientX - last)
    last = e.clientX
    clearTimeout(rest)
    rest = window.setTimeout(() => el.style.setProperty('--tilt', '0deg'), TILT.restMs)
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (!dragging && Math.hypot(dx, dy) < DRAG_START) return
    dragging = true
    el.classList.add('dragging')
    el.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`
  })
  el.addEventListener('pointerup', (e) => {
    if (e.pointerId !== start?.id) return
    const way = Math.hypot(e.clientX - start.x, e.clientY - start.y)
    const dragged = dragging
    const from = el.getBoundingClientRect()
    reset()
    if (!dragged) act(from)
    else if (!act(from, { x: e.clientX, y: e.clientY })) {
      if (way < WOBBLE) act(from)
      else {
        fly(el, from, 0)
        // Kommt an und wippt kurz aus
        bounce(el, ['rotate(0)', 'rotate(5deg)', 'rotate(-3deg)'], 350, { delay: MOVE_MS })
      }
    }
  })
  el.addEventListener('pointercancel', (e) => {
    if (e.pointerId === start?.id) reset()
  })
  el.addEventListener('click', (e) => {
    if (e.detail === 0) act(el.getBoundingClientRect())
  })
}

/**
 * Tippen in einer Liste zum Wischen: zählt erst beim Loslassen, sonst startet jedes Wischen etwas. Scrollt der Browser,
 * bricht er mit `pointercancel` ab.
 */
export function onRelease(el: HTMLElement, fn: () => void): void {
  let start: { id: number; x: number; y: number } | undefined
  el.addEventListener('pointerdown', (e) => {
    if (e.button === 0) start ??= { id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  el.addEventListener('pointerup', (e) => {
    if (e.pointerId !== start?.id) return
    const near = Math.hypot(e.clientX - start.x, e.clientY - start.y) < WOBBLE
    start = undefined
    if (near) fn()
  })
  el.addEventListener('pointercancel', (e) => {
    if (e.pointerId === start?.id) start = undefined
  })
  el.addEventListener('click', (e) => {
    if (e.detail === 0) fn()
  })
}

/** Elternsperre: löst erst nach langem Halten aus. */
export function onHold(el: HTMLElement, ms: number, fn: () => void): void {
  let timer = 0
  el.style.setProperty('--hold', `${ms}ms`)
  const cancel = () => {
    clearTimeout(timer)
    el.classList.remove('holding')
  }
  el.addEventListener('pointerdown', () => {
    cancel()
    el.classList.add('holding')
    timer = window.setTimeout(() => {
      cancel()
      // Ein zweiter Finger kann inzwischen den Bildschirm gewechselt haben
      if (el.isConnected) fn()
    }, ms)
  })
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(type, cancel)
  // Tastatur und Bedienungshilfe können nicht halten
  el.addEventListener('click', (e) => {
    if (e.detail === 0) fn()
  })
}
