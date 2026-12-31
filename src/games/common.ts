// Was mehrere Spiele brauchen
import './common.css'
import { animalName, animalSvg, type AnimalId, type Variant } from '../art/animals.ts'
import { hand } from '../art/icons.ts'
import { shade } from '../art/shade.ts'
import { fly, MOVE_MS } from '../effects.ts'

export const flame = shade(
  '<path d="M50 4c6 22 30 30 30 58a30 32 0 0 1-60 0c0-16 10-20 12-34 8 4 12 10 12 18 8-10 10-24 6-42z" fill="#ff6a1f"/><path d="M50 44c2 12 14 16 14 30a14 16 0 0 1-28 0c0-12 10-14 14-30z" fill="#ffd23c"/>',
)

export const inside = (el: Element, p: { x: number; y: number }) => {
  const r = el.getBoundingClientRect()
  return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom
}

/** Spielt die Animation der Klasse `nudge` einmal ab. */
export function nudge(el: Element | null | undefined): void {
  if (!el) return
  el.classList.remove('nudge')
  void el.getBoundingClientRect() // startet die Animation neu
  el.classList.add('nudge')
  el.addEventListener('animationend', () => el.classList.remove('nudge'), { once: true })
}

/** Fliegendes Abbild, das nach der Landung verschwindet */
export function ghost(className: string, content: string | Element, target: Element, from: DOMRect): void {
  const el = document.createElement('span')
  el.className = className
  if (typeof content === 'string') el.innerHTML = content
  else el.append(content)
  target.append(el)
  fly(el, from)
  setTimeout(() => el.remove(), MOVE_MS)
}

/** Kopf eines Gastes, gehört in ein Element mit der Klasse `guest` */
export const guestHead = (animal: AnimalId, variant: Variant) =>
  `<div class="head" role="img" aria-label="${animalName(animal, variant)}"><svg viewBox="0 0 100 112" aria-hidden="true">
    ${animalSvg(animal, variant)}${shade('<path d="M26 90q24 12 48 0l-6 16q-18 10-36 0z" fill="#ffffff"/>')}</svg></div>`

/** Hilfe ohne Worte: Wer `seconds` nichts tut, dem zeigt eine Hand den nächsten Schritt. Gibt die Stopp-Funktion zurück. */
export function hints(root: HTMLElement, seconds: () => number, next: () => Element | null | undefined): () => void {
  const pointer = document.createElement('span')
  pointer.className = 'hand'
  pointer.innerHTML = hand
  let idle = 0
  root.addEventListener('pointerdown', () => {
    idle = 0
    pointer.remove()
    root.querySelector('.hint')?.classList.remove('hint')
  })
  const ticker = window.setInterval(() => {
    if (++idle < seconds() || pointer.isConnected) return
    const target = next()
    target?.classList.add('hint')
    target?.append(pointer)
  }, 1000)
  return () => clearInterval(ticker)
}
