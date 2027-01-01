// Vor dem Grillen: Gemüse und Obst waschen und schneiden, je ein Tipp pro Sorte.
import './prep.css'
import { choppedSvg } from '../../art/cuts.ts'
import { itemName, itemSvg, type FoodId } from '../../art/food.ts'
import { shade } from '../../art/shade.ts'
import { noise, play } from '../../audio.ts'
import { MOVE_MS, sparkle } from '../../effects.ts'
import { onTap, settle } from '../../tap.ts'

const CHOP_MS = 600
const LOOK_MS = 600

const icon = (body: string) => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`
const dirt = icon(shade('<g fill="#7a5230"><path d="M24 34q10-12 20-2 6 10-4 16-14 6-18-2-2-6 2-12z"/><path d="M58 54q12-8 20 2 4 12-8 16-14 2-16-6 0-8 4-12z"/><path d="M34 66q8-6 12 2 0 8-8 8-8-2-4-10z"/><circle cx="64" cy="30" r="6"/></g>'))
const drops = icon(shade('<g fill="#bfe6fb"><path d="M22 20q8 12 0 17-8-5 0-17zM78 14q9 14 0 20-9-6 0-20zM84 62q7 11 0 16-7-5 0-16zM14 66q7 11 0 16-7-5 0-16z"/></g>'))
/** Buntes Kindermesser mit runder Spitze */
const knife = icon(shade('<path d="M40 40h16v-26q-2-10-10-10-8 4-6 36z" fill="#dfe6ee"/><path d="M38 40h20v12H38z" fill="#f6b73c"/><path d="M40 50h16l3 40q-1 8-11 8t-11-8z" fill="#35a1a8"/>'))
const tap = `<svg class="prep-tap" viewBox="0 0 100 100" aria-hidden="true">${shade('<path d="M70 130V42q0-26-26-26T18 42v12h16V42q0-10 10-10t10 10v88z" fill="#b8c2d0"/><rect x="14" y="50" width="24" height="10" rx="4" fill="#8a94a6"/><rect x="48" y="4" width="34" height="12" rx="6" fill="#f0604a"/>')}</svg>`

export function createPrep(root: HTMLElement, wash: FoodId[], chop: boolean, later: (fn: () => void, ms: number) => void, onDone: () => void) {
  const place = root.querySelector<HTMLElement>('.grill-prep')!
  place.innerHTML = `<div class="prep-place">${tap}<div class="prep-row"></div><div class="prep-front"></div></div><div class="prep-counter"></div>`
  const row = place.querySelector<HTMLElement>('.prep-row')!
  let left = wash.length
  /** Der Hahn gleitet über das, was gerade gewaschen wird. Sein Auslauf sitzt bei 26 % seiner Breite. */
  const turnOn = (el: HTMLElement) => {
    const size = el.offsetWidth
    const middle = row.offsetLeft + el.offsetLeft + size / 2
    place.querySelector<SVGElement>('.prep-tap')!.style.transform = `translate(${middle + size * (0.34 - 0.62 * 0.26)}px, ${-size * 0.3}px)`
  }

  const next = (then: () => void) => {
    if (--left) return
    later(then, LOOK_MS)
  }
  const toBoard = () => {
    if (!chop) return onDone()
    left = wash.length
    place.classList.add('board')
    noise('whoosh')
    place.querySelector<SVGElement>('.prep-tap')!.style.transform = ''
    // Ein Doppeltipp beim Waschen soll nicht gleich schneiden
    settle(row, MOVE_MS)
    for (const el of row.children) {
      el.className = 'prep-item whole'
      el.setAttribute('aria-label', `${itemName((el as HTMLElement).dataset.id as FoodId)} schneiden`)
    }
  }

  for (const id of wash) {
    const el = document.createElement('button')
    el.className = 'prep-item dirty'
    el.dataset.id = id
    el.setAttribute('aria-label', `${itemName(id)} waschen`)
    el.innerHTML = `<span class="prep-food">${itemSvg(id)}</span><span class="dirt">${dirt}</span><span class="stream"></span><span class="drops">${drops}</span><span class="knife">${knife}</span>`
    onTap(el, () => {
      if (el.classList.contains('dirty')) {
        el.classList.replace('dirty', 'clean')
        noise('pour')
        turnOn(el)
        later(() => sparkle(el, 10), LOOK_MS)
        next(toBoard)
      } else if (el.classList.contains('whole')) {
        el.classList.replace('whole', 'chopping')
        noise('shake')
        later(() => {
          el.classList.replace('chopping', 'chopped')
          // Die beiden Hälften fallen auseinander, dazwischen liegen die Stücke
          el.querySelector('.prep-food')!.innerHTML = `${choppedSvg(id)}<i class="half">${itemSvg(id)}</i><i class="half right">${itemSvg(id)}</i>`
          play('plop')
          sparkle(el, 8)
          next(onDone)
        }, CHOP_MS)
      }
    })
    row.append(el)
  }
  return { next: () => row.querySelector('.dirty, .whole') }
}
