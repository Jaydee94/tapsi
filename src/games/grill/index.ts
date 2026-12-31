import './grill.css'
import { animalName, animalSvg, tapsiFace } from '../../art/animals.ts'
import * as food from '../../art/food.ts'
import { hand, star } from '../../art/icons.ts'
import { shade } from '../../art/shade.ts'
import { noise, play } from '../../audio.ts'
import { burst, fly, MOVE_MS, moveScene, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag } from '../../tap.ts'
import { shuffle } from '../shuffle.ts'
import type { Game } from '../types.ts'
import { createRound, FAVORITES, LEVELS, pickGuest, serve, type Dish, type Wish } from './logic.ts'

const COOK_MS = 2500
const SMOKE_AFTER_MS = 7000
const SMOKE_MS = 2600
const EAT_MS = 1300
/** Kurz den fertigen Teller bewundern, bevor die Kamera zu den Gästen fährt */
const LOOK_MS = 700
/** So lange nichts getippt, dann zeigt die Hand den nächsten Schritt. Bis zum ersten satten Gast früher. */
const HINT_AFTER_S = { first: 2, later: 5 }
const SLOTS = 4
/** Nach so vielen Tellern kommt in der freien Spielart ein neuer Gast. */
const FREE_DISHES = 2

/** Wohin die Kamera schaut: Grill, Teller mit Gewürzen und Soßen, Gäste */
type View = 'grill' | 'plate' | 'guests'
type Stage = 'cooking-1' | 'ready-1' | 'cooking-2' | 'ready-2'
interface Piece {
  food: food.FoodId
  stage: Stage
  el: HTMLElement
}
interface Guest {
  /** In der freien Spielart ohne Wunsch */
  wish: Wish | undefined
  eaten: number
  el: HTMLElement
}

const inside = (el: Element, p: { x: number; y: number }) => {
  const r = el.getBoundingClientRect()
  return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom
}

const flame = shade(
  '<path d="M50 4c6 22 30 30 30 58a30 32 0 0 1-60 0c0-16 10-20 12-34 8 4 12 10 12 18 8-10 10-24 6-42z" fill="#ff6a1f"/><path d="M50 44c2 12 14 16 14 30a14 16 0 0 1-28 0c0-12 10-14 14-30z" fill="#ffd23c"/>',
)
const chef = `<svg viewBox="0 -44 100 140" aria-hidden="true">${tapsiFace}${shade(
  '<g fill="#ffffff"><circle cx="30" cy="-14" r="17"/><circle cx="50" cy="-22" r="20"/><circle cx="70" cy="-14" r="17"/><path d="M26-10h48v26q-24-7-48 0z"/></g>',
)}</svg><span class="fan"><svg viewBox="0 0 100 100" aria-hidden="true">${shade(
  '<rect x="45" y="52" width="10" height="46" rx="5" fill="#9a6238"/><path d="M50 4c30 0 42 22 34 40-6 14-20 16-34 16s-28-2-34-16C8 26 20 4 50 4z" fill="#e4574c"/>',
)}</svg></span>`

const icon = `<svg viewBox="0 0 120 100" aria-hidden="true">${shade(
  '<path d="M30 66 18 97M90 66l12 31" stroke="#3a3f4b" stroke-width="7" stroke-linecap="round"/><path d="M8 48h104c-4 26-24 36-52 36S12 74 8 48z" fill="#d9453a"/><ellipse cx="60" cy="48" rx="53" ry="15" fill="#3a3f4b"/><ellipse cx="60" cy="48" rx="45" ry="11" fill="#ff8a2a"/>',
)}<path d="M22 43h76M17 49h86M24 55h72" stroke="#5b6270" stroke-width="3"/>
  <svg x="14" y="8" width="48" height="48">${food.grilledSvg('corn')}</svg><svg x="58" y="6" width="50" height="50">${food.grilledSvg('sausage')}</svg></svg>`

export const grill: Game = {
  id: 'grill',
  name: 'Tapsis Grillfest',
  icon,
  levels: LEVELS[3].length,
  free: true,

  start(stage, age, levelNumber, onDone) {
    const level = LEVELS[age][levelNumber - 1]
    const round = level ? createRound(level) : { foods: food.FOOD_IDS, spices: food.SPICE_IDS, sauces: food.SAUCE_IDS, wishes: [] }
    const atOnce = level?.atOnce ?? 2
    const queue = [...round.wishes]
    const guests: Guest[] = []
    const slots: (Piece | undefined)[] = Array(SLOTS).fill(undefined)
    let dish: (Dish & { el: HTMLElement }) | undefined
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))

    const root = document.createElement('div')
    root.className = 'grill'
    root.innerHTML = `<div class="grill-guests"><div class="grill-chef">${chef}</div></div>
      <div class="grill-counter">
        <div class="grill-view grill-cook">
          <div class="grill-body"><div class="grill-fire"><div class="blaze">${`<svg viewBox="0 0 100 100" aria-hidden="true">${flame}</svg>`.repeat(9)}</div>${'<div class="grill-slot"></div>'.repeat(SLOTS)}</div>
            <div class="grill-front"><b></b><b></b><b></b></div><span class="embers">${'<i></i>'.repeat(6)}</span></div>
          <div class="grill-foods"></div>
        </div>
        <div class="grill-view grill-serve">
          <div class="grill-plate"></div>
          <div class="grill-shakers"><div class="spices"></div><div class="sauces"></div></div>
        </div>
      </div>`
    const area = (name: string) => root.querySelector<HTMLElement>(`.grill-${name}`)!
    const guestRow = area('guests')
    const fire = area('fire')
    const plate = area('plate')
    const slotEls = [...root.querySelectorAll<HTMLElement>('.grill-slot')]
    // Kleine Kinder sollen sich vor dem Rauch nicht erschrecken
    root.style.setProperty('--smoke', age === 3 ? '0.6' : '1')

    const makeButton = (className: string, label: string, html: string) => {
      const el = document.createElement('button')
      el.className = `grill-item ${className}`
      el.setAttribute('aria-label', label)
      el.innerHTML = html
      return el
    }
    const nudge = (el: Element | null | undefined) => {
      if (!el) return
      el.classList.remove('nudge')
      void el.getBoundingClientRect() // startet die Animation neu
      el.classList.add('nudge')
      el.addEventListener('animationend', () => el.classList.remove('nudge'), { once: true })
    }

    // --- Kamera: Teller und Gewürze liegen rechts neben dem Grill, zu den Gästen geht es nach oben

    let tilt = 0
    let zoom = 1
    const look = (view: View) => {
      root.dataset.view = view
      const up = view === 'guests'
      root.style.setProperty('--tilt', up ? `${tilt}px` : '0px')
      root.style.setProperty('--zoom', up ? `${zoom}` : '1')
      moveScene(view === 'grill' ? 1.5 : -1.5, up ? 4 : 0, up ? 1.14 : 1.06)
    }

    // --- Speisen, Gewürze und Soßen

    const foodEls = new Map(
      round.foods.map((id) => {
        const el = makeButton('raw', food.foodName(id), food.foodSvg(id))
        onTapOrDrag(el, (from, at) => (at && !inside(fire, at) ? false : lay(id, from)))
        area('foods').append(el)
        return [id, el]
      }),
    )
    const shaker = (kind: 'spice' | 'sauce', id: food.SpiceId | food.SauceId, label: string, html: string) => {
      const el = makeButton(kind, label, html)
      el.dataset.id = id
      onTap(el, () => {
        nudge(el)
        noise(kind === 'spice' ? 'shake' : 'squirt')
        if (!dish) return
        if (kind === 'spice') dish.spice = id as food.SpiceId
        else dish.sauce = id as food.SauceId
        dish.el.querySelector('.topping')!.innerHTML = food.toppingSvg(dish.spice, dish.sauce)
        nudge(dish.el)
        sparkle(dish.el, 6)
        const seasoned = dish
        if (dish.spice && dish.sauce)
          later(() => {
            if (dish === seasoned) look('guests')
          }, LOOK_MS)
      })
      root.querySelector(`.${kind}s`)!.append(el)
    }
    for (const id of round.spices) shaker('spice', id, food.spiceName(id), food.spiceSvg(id))
    for (const id of round.sauces) shaker('sauce', id, food.sauceName(id), food.sauceSvg(id))

    // --- Grill

    function lay(id: food.FoodId, from: DOMRect): boolean {
      const slot = slots.findIndex((p) => !p)
      if (slot < 0) {
        nudge(fire)
        return false
      }
      const el = makeButton(
        'piece',
        '',
        `<span class="body"><span class="face">${food.foodSvg(id)}</span><span class="face under">${food.grilledSvg(id)}</span></span><span class="steam"><i></i><i></i><i></i></span>`,
      )
      const piece: Piece = { food: id, stage: 'cooking-1', el }
      slots[slot] = piece
      slotEls[slot]!.append(el)
      onTapOrDrag(el, (pieceFrom, at) => {
        // Der Teller liegt noch außerhalb des Bildes, daher zählt jedes Herunterziehen
        if (piece.stage === 'ready-2' && (!at || !inside(fire, at))) return toPlate(piece, pieceFrom)
        if (at) return false
        if (piece.stage === 'ready-1') {
          el.classList.add('flipped')
          cook(piece, 'cooking-2')
        } else nudge(el)
        return true
      })
      fly(el, from)
      cook(piece, 'cooking-1')
      return true
    }

    function setStage(piece: Piece, next: Stage) {
      piece.stage = next
      piece.el.classList.toggle('ready', next.startsWith('ready'))
      const doing = { 'cooking-1': 'brät', 'ready-1': 'wenden', 'cooking-2': 'brät', 'ready-2': 'auf den Teller' }[next]
      piece.el.setAttribute('aria-label', `${food.foodName(piece.food)} ${doing}`)
    }

    function cook(piece: Piece, next: 'cooking-1' | 'cooking-2') {
      setStage(piece, next)
      noise('sizzle')
      nudge(root.querySelector('.blaze'))
      later(() => {
        const ready = next === 'cooking-1' ? 'ready-1' : 'ready-2'
        setStage(piece, ready)
        play('tap')
        later(() => {
          if (piece.stage === ready && slots.includes(piece)) smoke(piece)
        }, SMOKE_AFTER_MS)
      }, COOK_MS)
    }

    /** Nur ein Spaß: Tapsi wedelt den Rauch weg, das Essen bleibt gut. */
    function smoke(piece: Piece) {
      const tapsi = area('chef')
      piece.el.classList.add('smoky')
      tapsi.classList.add('fanning')
      later(() => {
        piece.el.classList.remove('smoky')
        if (!root.querySelector('.smoky')) tapsi.classList.remove('fanning')
      }, SMOKE_MS)
    }

    // --- Teller

    function toPlate(piece: Piece, from: DOMRect): boolean {
      if (dish) {
        nudge(dish.el)
        nudge(piece.el)
        return false
      }
      slots[slots.indexOf(piece)] = undefined
      piece.el.remove()
      const el = makeButton('dish', `${food.foodName(piece.food)} servieren`, `${food.grilledSvg(piece.food)}<span class="topping"></span>`)
      dish = { food: piece.food, el }
      onTapOrDrag(el, give)
      plate.append(el)
      fly(el, from)
      look('plate')
      play('flip')
      return true
    }

    function give(from: DOMRect, at?: { x: number; y: number }): boolean {
      if (!dish) return false
      if (level && (!dish.spice || !dish.sauce)) {
        // Zeigt, was noch fehlt
        root.querySelectorAll(dish.spice ? '.sauce' : '.spice').forEach(nudge)
        return false
      }
      const wishes = guests.flatMap((g) => g.wish ?? [])
      const guest = at ? guests.find((g) => inside(g.el, at)) : guests[level ? pickGuest(wishes, dish) : 0]
      if (!guest) return false

      const served = dish
      dish = undefined
      served.el.remove()
      const ticked = guest.wish ? serve(guest.wish, served) : 0
      guest.eaten++
      const finished = guest.wish ? !guest.wish.items.length : guest.eaten >= FREE_DISHES
      if (finished) guests.splice(guests.indexOf(guest), 1)
      // In der freien Spielart reihum füttern
      else if (!level) guests.push(...guests.splice(guests.indexOf(guest), 1))

      const bite = document.createElement('span')
      bite.className = 'bite'
      bite.innerHTML = served.el.innerHTML
      guest.el.querySelector('.head')!.append(bite)
      fly(bite, from)
      look('guests')
      later(() => {
        bite.remove()
        eat(guest, served, ticked)
        later(() => {
          if (finished) leave(guest)
          if (!level || queue.length || guests.length) look('grill')
        }, EAT_MS)
      }, MOVE_MS)
      return true
    }

    // --- Gäste

    function eat(guest: Guest, served: Dish, ticked: number) {
      const head = guest.el.querySelector('.head')!
      const hot = served.spice === 'chili'
      if (hot) {
        const fireEl = document.createElement('span')
        fireEl.className = 'flames'
        fireEl.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${flame}</svg>`.repeat(3)
        head.append(fireEl)
        later(() => fireEl.remove(), EAT_MS)
      }
      const mood = ticked >= 0 ? 'happy' : 'silly'
      guest.el.classList.add(mood)
      later(() => guest.el.classList.remove(mood), EAT_MS)
      if (ticked >= 0) {
        play('match')
        sparkle(head, 18)
        guest.el.querySelectorAll('.want:not(.got)')[ticked]?.classList.add('got')
      } else {
        // Komische Miene und Seifenblasen, dann zeigt die Bildblase den Wunsch noch einmal
        play('boing')
        const r = head.getBoundingClientRect()
        burst(r.left + r.width / 2, r.top + r.height * 0.7, 12, r.width * 0.7, 22, false)
        later(() => nudge(guest.el.querySelector('.bubble')), EAT_MS)
      }
    }

    function leave(guest: Guest) {
      anyoneFed = true
      guest.el.classList.add('leaving')
      later(() => {
        guest.el.remove()
        if (!level || queue.length) arrive()
        else if (!guests.length && !root.querySelector('.guest')) onDone()
      }, 500)
    }

    function arrive() {
      const wish = queue.shift()
      if (level && !wish) return
      const present = guests.map((g) => g.el.dataset.animal)
      const animal = wish?.animal ?? shuffle(Object.keys(FAVORITES) as Wish['animal'][]).find((a) => !present.includes(a))!
      const variant = wish?.variant ?? (Math.random() < 0.5 ? 'a' : 'b')
      const el = document.createElement('div')
      el.className = 'guest'
      el.dataset.animal = animal
      const bubble = wish
        ? `<div class="bubble" role="img" aria-label="${[...wish.items.map(food.foodName), food.spiceName(wish.spice), food.sauceName(wish.sauce)].join(', ')}">
            <div class="wants">${wish.items.map((f) => `<span class="want">${food.foodSvg(f)}<b><svg viewBox="0 0 100 100" aria-hidden="true">${star}</svg></b></span>`).join('')}</div>
            <div class="extras">${food.spiceSvg(wish.spice)}${food.sauceSvg(wish.sauce)}</div></div>`
        : ''
      el.innerHTML = `${bubble}<div class="head" role="img" aria-label="${animalName(animal, variant)}"><svg viewBox="0 0 100 112" aria-hidden="true">
        ${animalSvg(animal, variant)}${shade('<path d="M26 90q24 12 48 0l-6 16q-18 10-36 0z" fill="#ffffff"/>')}</svg></div>`
      guestRow.insertBefore(el, area('chef'))
      guests.push({ wish, eaten: 0, el })
    }

    // --- Hilfe ohne Worte: Wer eine Weile nichts tut, sieht den nächsten Schritt wackeln

    function nextStep(): Element | undefined {
      const piece = slots.find((p) => p?.stage === 'ready-1' || (p?.stage === 'ready-2' && !dish))
      if (dish) {
        const wish = guests[pickGuest(guests.flatMap((g) => g.wish ?? []), dish)]?.wish
        const missing = !dish.spice ? (wish?.spice ?? round.spices[0]) : !dish.sauce ? (wish?.sauce ?? round.sauces[0]) : undefined
        return missing ? root.querySelector(`[data-id=${missing}]`)! : dish.el
      }
      if (piece) return piece.el
      const wanted = guests[0]?.wish?.items[0] ?? round.foods[0]
      return wanted && !slots.some(Boolean) ? foodEls.get(wanted) : undefined
    }
    const pointer = document.createElement('span')
    pointer.className = 'hand'
    pointer.innerHTML = hand
    let idle = 0
    let anyoneFed = false
    const clearHint = () => {
      idle = 0
      pointer.remove()
      root.querySelector('.hint')?.classList.remove('hint')
    }
    root.addEventListener('pointerdown', clearHint)
    const ticker = window.setInterval(() => {
      if (++idle < HINT_AFTER_S[anyoneFed ? 'later' : 'first'] || pointer.isConnected) return
      const next = nextStep()
      next?.classList.add('hint')
      next?.append(pointer)
    }, 1000)

    // --- Größen: Alles hängt an der Kantenlänge eines Essens, so passt es auf iPad und Smartphone

    const layout = () => {
      const w = stage.clientWidth
      const h = stage.clientHeight
      const wide = w > h
      const flat = h < 400
      const gap = Math.min(w, h) < 500 ? 6 : 12
      const px = (name: string, value: number) => root.style.setProperty(`--${name}`, `${Math.floor(value)}px`)
      // Tisch: eine oder zwei Reihen, je nachdem womit die Tippflächen groß genug werden
      const fit = (count: number) => {
        const size = (rows: number) => Math.min(120, h * 0.17, (w - 4 * gap) / Math.ceil(count / rows) - gap)
        const rows = !flat && size(1) < 104 && size(2) > size(1) * 1.15 ? 2 : 1
        return { size: size(rows), rows, columns: Math.ceil(count / rows) }
      }
      const table = fit(round.foods.length)
      const shakers = fit(Math.max(round.spices.length, round.sauces.length) * 2)
      const height = (t: { size: number; rows: number }) => t.rows * (t.size + gap) + gap

      // Der Grill bekommt, was Tisch und Gäste übrig lassen
      const slot = Math.min(200, (w - 5 * gap - 8) / SLOTS, (h * 0.7 - height(table) - 4 * gap - 24) / 1.35)
      const counter = slot * 1.35 + 4 * gap + 24 + height(table)
      const above = h - counter
      tilt = height(shakers)
      zoom = atOnce === 1 ? Math.min(1.5, (above + tilt) / above) : 1

      // Gäste mit Bildblase, flach daneben statt darüber
      const items = level?.items[1] ?? 0
      const perRow = items > 2 && wide ? 3 : 2
      const rows = Math.ceil(items / perRow)
      const guestWidth = (w * 0.86) / atOnce
      const icon = flat
        ? Math.min((guestWidth * 0.62) / perRow - 8, (above - 20) / 1.9)
        : Math.min((guestWidth - 36) / perRow, (above * 0.5 - 36) / (rows + 0.85), 76)
      const bubble = level && !flat ? icon * (rows + 0.85) + 44 : 0
      px('head', Math.min(flat ? guestWidth * 0.36 : guestWidth * 0.8, (above - bubble) / 1.15, 190))
      px('icon', icon)
      px('per-row', perRow * (icon + 5))
      px('s', slot)
      px('g', gap)
      px('counter', counter)
      px('food', table.size)
      px('foods', table.columns * (table.size + gap) + 3 * gap)
      px('shaker', shakers.size)
      px('plate', Math.min(counter - tilt - 3 * gap, 260))
      root.classList.toggle('flat', flat)
      root.classList.toggle('stacked', shakers.rows > 1)
      look((root.dataset.view as View | undefined) ?? 'grill')
    }
    const resize = new ResizeObserver(layout)
    resize.observe(stage)

    stage.append(root)
    layout()
    for (let i = 0; i < atOnce; i++) arrive()

    return () => {
      timers.forEach((t) => clearTimeout(t))
      clearInterval(ticker)
      resize.disconnect()
      moveScene()
    }
  },
}
