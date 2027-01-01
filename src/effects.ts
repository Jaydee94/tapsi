import { star } from './art/icons.ts'

const COLORS = ['#f0604a', '#f6b73c', '#4fa36b', '#35a1a8', '#7b4b94', '#fffaef']
export const calm = window.matchMedia('(prefers-reduced-motion: reduce)')

const layer = document.createElement('div')
layer.className = 'effects'
document.body.append(layer)

/** Schleudert Teilchen von einem Punkt weg, sie fallen und lösen sich auf. `colors`: Schnee, Wasser oder Späne statt bunt */
export function burst(x: number, y: number, count: number, reach: number, size: number, stars: boolean, colors = COLORS) {
  if (calm.matches) return
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i')
    const px = size * (0.6 + Math.random() * 0.8)
    bit.style.cssText = `left:${x - px / 2}px;top:${y - px / 2}px;width:${px}px;height:${px}px`
    if (stars && i % 2) bit.innerHTML = `<svg viewBox="0 0 100 100">${star}</svg>`
    else bit.style.background = colors[i % colors.length]!
    layer.append(bit)
    const angle = (i / count) * 2 * Math.PI + Math.random() * 0.6
    const far = reach * (0.6 + Math.random() * 0.6)
    const dx = Math.cos(angle) * far
    const dy = Math.sin(angle) * far
    bit.animate(
      [
        { transform: 'scale(0.2)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(1.1) rotate(160deg)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
        { transform: `translate(${dx * 1.2}px, ${dy + reach * 0.9}px) scale(0.3) rotate(320deg)`, opacity: 0 },
      ],
      { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(0.1, 0.8, 0.4, 1)' },
    ).onfinish = () => bit.remove()
  }
}

/** Sternenregen aus einem Element, z. B. für ein gefundenes Paar */
export function sparkle(el: Element, count = 16): void {
  const { left, top, width, height } = el.getBoundingClientRect()
  burst(left + width / 2, top + height / 2, count, Math.max(width, height) * 0.95, 26, true)
}

/** Rauchwolke, die aus einem Element aufsteigt, größer wird und verweht */
export function puff(el: Element, count: number, color = '255, 255, 255'): void {
  if (calm.matches) return
  const { left, top, width, height } = el.getBoundingClientRect()
  for (let i = 0; i < count; i++) {
    const cloud = document.createElement('i')
    const px = width * (0.4 + Math.random() * 0.35)
    const x = left + width * (0.2 + Math.random() * 0.6) - px / 2
    cloud.style.cssText = `left:${x}px;top:${top + height * 0.4 - px / 2}px;width:${px}px;height:${px}px;background:radial-gradient(rgba(${color}, 0.7) 66%, rgba(${color}, 0) 68%)`
    layer.append(cloud)
    const drift = (Math.random() - 0.4) * width * 0.8
    cloud.animate(
      [
        { transform: 'scale(0.3)', opacity: 0 },
        { transform: `translate(${drift * 0.3}px, ${-height * 0.4}px) scale(1)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${drift}px, ${-height * 1.5}px) scale(2.2)`, opacity: 0 },
      ],
      { duration: 1500 + Math.random() * 900, delay: i * 90, easing: 'ease-out', fill: 'backwards' },
    ).onfinish = () => cloud.remove()
  }
}

/** Smartphone oder schmale geteilte Ansicht, dieselbe Grenze wie im CSS */
export const isPhone = (): boolean => window.matchMedia('(max-width: 600px), (max-height: 500px)').matches

/** Dauer von Flug und Kamerafahrt. Gleich lang und gleich beschleunigt landet Fliegendes auch auf bewegten Zielen. */
export const MOVE_MS = 600

/** Lässt ein Element im Bogen von `from` an seinen jetzigen Platz fliegen. */
export function fly(el: HTMLElement, from: DOMRect, arc = 90): void {
  if (calm.matches) return
  const to = el.getBoundingClientRect()
  // Am Ziel gilt wieder die eigene Verkleinerung aus dem CSS, sonst springt die Größe bei der Landung
  const own = getComputedStyle(el).transform
  const rest = own === 'none' ? '' : own
  // Steckt das Element in einer herangezoomten Szene, zählen seine Pixel größer
  const zoom = to.width / el.offsetWidth / new DOMMatrix(rest).a || 1
  const dx = (from.left + from.width / 2 - to.left - to.width / 2) / zoom
  const dy = (from.top + from.height / 2 - to.top - to.height / 2) / zoom
  // Startet so groß, wie es dort lag, und wächst oder schrumpft unterwegs
  const size = Math.min(from.width / to.width, from.height / to.height) || 1
  el.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${size}) ${rest}` },
      { transform: `translate(${dx / 2}px, ${dy / 2 - arc}px) scale(${0.6 * (1 + size)}) ${rest}` },
      { transform: rest || 'none' },
    ],
    { duration: MOVE_MS, easing: 'ease-in-out' },
  )
}

/**
 * Spielt Lagen nacheinander ab und endet in der eigenen Lage des Elements. Läuft auch über CSS-Animationen hinweg.
 * `origin`: der Punkt, der dabei liegen bleibt, sonst der Fuß
 */
export function bounce(el: Element | null | undefined, steps: string[], ms: number, { delay = 0, origin = '50% 100%' } = {}): void {
  if (!el || calm.matches) return
  // Erst dann gilt die eigene Lage wieder, vorher fliegt das Element vielleicht noch
  if (delay) return void setTimeout(() => bounce(el, steps, ms, { origin }), delay)
  const own = getComputedStyle(el).transform
  const rest = own === 'none' ? '' : own
  el.animate([...steps, ''].map((step) => ({ transform: `${step} ${rest}`.trim() || 'none', transformOrigin: origin })), { duration: ms, easing: 'ease-in-out' })
}
/** Landet mit Gewicht: staucht sich und federt nach. Heißt immer „hat geklappt“, `nudge` dagegen „gerade nicht“. */
export const land = (el: Element | null | undefined, delay = 0): void => bounce(el, ['scale(1)', 'scale(1.08, 0.86)', 'scale(0.96, 1.06)', 'scale(1.02, 0.98)'], 450, { delay })
/** Wird angedrückt wie ein Aufkleber */
export const press = (el: Element | null | undefined, delay = 0): void => bounce(el, ['scale(1.15)', 'scale(0.97)'], 260, { delay, origin: '50% 50%' })

/** Lässt ein Element aus der Lage und Größe `from` in seine jetzige wachsen. */
export function resizeFrom(el: HTMLElement, from: DOMRect, ms = MOVE_MS): void {
  if (calm.matches) return
  const to = el.getBoundingClientRect()
  const [dx, dy] = [from.left + from.width / 2 - to.left - to.width / 2, from.top + from.height / 2 - to.top - to.height / 2]
  el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' })
}

/** Verschiebt den Hintergrund etwas mit der Kamera, das gibt Tiefe. Ohne Angabe zurück in die Mitte. `ms` für lange Fahrten */
export function moveScene(x = 0, y = 0, zoom = 1, ms = MOVE_MS): void {
  const { style } = document.querySelector<SVGElement>('.scene')!
  style.transitionDuration = `${ms}ms`
  style.transform = `translate(${x}%, ${y}%) scale(${zoom})`
}

/** Kleine Funken unter jedem Finger, auf allen Bildschirmen */
export function initTouchSparks(): void {
  document.addEventListener('pointerdown', (e) => burst(e.clientX, e.clientY, 7, 46, 13, false))
}
