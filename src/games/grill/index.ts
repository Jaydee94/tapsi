import './grill.css'
import { tapsiFace } from '../../art/animals.ts'
import * as food from '../../art/food.ts'
import { star } from '../../art/icons.ts'
import { shade } from '../../art/shade.ts'
import { noise, play } from '../../audio.ts'
import { fly, MOVE_MS, moveScene, puff, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag } from '../../tap.ts'
import { feed, flame, ghost, guestHead, hints, inside, nudge, react, REACT_MS, wakeGuests } from '../common.ts'
import { shuffle } from '../shuffle.ts'
import type { Game } from '../types.ts'
import { dishSvg } from './dish.ts'
import { createRound, FAVORITES, isGrilled, LEVELS, nextStep, take, taste, toGrill, type Order, type Step, type Wish } from './logic.ts'

const COOK_MS = 2500
const SMOKE_AFTER_MS = 7000
const SMOKE_MS = 2600
/** Ab so vielen Schritten gibt es einen Rülpser */
const BIG_MEAL = 6
const WIPE_MS = 3000
const SAUCE_COLOR: Record<food.SauceId, string> = { ketchup: '#e4342a', mustard: '#ffcf24', yogurt: '#fdfdff' }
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
  food: food.ItemId
  stage: Stage
  el: HTMLElement
}
interface Guest {
  /** Fehlt auf der freien Grillwiese */
  wish: Wish | undefined
  eaten: number
  el: HTMLElement
}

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
    const round = level ? createRound(level) : { foods: food.FREE_FOODS, spices: food.SPICE_IDS, sauces: food.SAUCE_IDS, wishes: [] }
    const atOnce = level?.atOnce ?? 2
    const queue = [...round.wishes]
    const guests: Guest[] = []
    const slots: (Piece | undefined)[] = Array(SLOTS).fill(undefined)
    /** Was gerade auf dem Teller nachgekocht wird */
    let plated: { order: Order; guest: Guest | undefined; el: HTMLElement } | undefined
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))

    const root = document.createElement('div')
    root.className = level ? 'grill' : 'grill free'
    root.innerHTML = `<div class="grill-guests"><div class="grill-chef">${chef}</div></div>
      <div class="grill-card"></div>
      <div class="grill-counter">
        <div class="grill-view grill-cook">
          <div class="grill-body"><div class="grill-fire"><div class="blaze">${`<svg viewBox="0 0 100 100" aria-hidden="true">${flame}</svg>`.repeat(9)}</div>${'<div class="grill-slot"></div>'.repeat(SLOTS)}</div>
            <div class="grill-front"><b></b><b></b><b></b></div><span class="embers">${'<i></i>'.repeat(6)}</span><span class="wisps">${'<i></i>'.repeat(4)}</span></div>
          <div class="grill-table grill-foods"></div>
        </div>
        <div class="grill-view grill-serve">
          <div class="grill-plate"></div>
          <div class="grill-table tray" data-tray="food"></div>
          <div class="grill-table tray" data-tray="spice"></div>
          <div class="grill-table tray" data-tray="sauce"></div>
        </div>
      </div>`
    const area = (name: string) => root.querySelector<HTMLElement>(`.grill-${name}`)!
    const tray = (name: string) => root.querySelector<HTMLElement>(`[data-tray=${name}]`)!
    const guestRow = area('guests')
    const card = area('card')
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

    // --- Kamera: Teller und Zutaten liegen rechts neben dem Grill, zu den Gästen geht es nach oben

    let tilt = 0
    let zoom = 1
    const look = (view: View) => {
      root.dataset.view = view
      const up = view === 'guests'
      root.style.setProperty('--tilt', up ? `${tilt}px` : '0px')
      root.style.setProperty('--zoom', up ? `${zoom}` : '1')
      moveScene(view === 'grill' ? 1.5 : -1.5, up ? 4 : 0, up ? 1.14 : 1.06)
    }
    /** Zurück zum Grill, oder gleich zum nächsten Gericht, wenn dafür schon alles gegrillt ist */
    const proceed = () => {
      const next = guests.find((g) => g.wish && isGrilled(g.wish))
      if (next) startPlate(next.wish!, next)
      else look('grill')
    }

    // --- Grill

    const orders = () => guests.flatMap((g) => g.wish ?? [])
    const missing = () => toGrill(orders(), slots.flatMap((p) => p?.food ?? []))

    const foodEls = new Map<food.ItemId, HTMLElement>(
      round.foods.map((id) => {
        const el = makeButton('raw', food.itemName(id), food.itemSvg(id))
        el.dataset.id = id
        onTapOrDrag(el, (from, at) => (at && !inside(fire, at) ? false : lay(id, from)))
        area('foods').append(el)
        return [id, el]
      }),
    )

    function lay(id: food.ItemId, from: DOMRect): boolean {
      const slot = slots.findIndex((p) => !p)
      if (slot < 0 || (level && !missing().includes(id))) {
        // Wird gerade nicht gebraucht: Das Essen hüpft, die Wünsche melden sich
        play('boing')
        nudge(slot < 0 ? fire : foodEls.get(id))
        guests.forEach((g) => nudge(g.el.querySelector('.bubble')))
        return false
      }
      const el = makeButton(
        'piece',
        '',
        `<span class="body"><span class="face">${food.itemSvg(id)}</span><span class="face under">${food.grilledSvg(id)}</span></span><span class="steam"><i></i><i></i><i></i></span>`,
      )
      const piece: Piece = { food: id, stage: 'cooking-1', el }
      slots[slot] = piece
      slotEls[slot]!.append(el)
      onTapOrDrag(el, (pieceFrom, at) => {
        // Der Teller liegt noch außerhalb des Bildes, daher zählt jedes Herunterziehen
        if (piece.stage === 'ready-2' && (!at || !inside(fire, at))) return takeOff(piece, pieceFrom)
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
      const doing = { 'cooking-1': 'brät', 'ready-1': 'wenden', 'cooking-2': 'brät', 'ready-2': 'fertig' }[next]
      piece.el.setAttribute('aria-label', `${food.itemName(piece.food)} ${doing}`)
    }

    function cook(piece: Piece, next: 'cooking-1' | 'cooking-2') {
      setStage(piece, next)
      if (next === 'cooking-2') noise('whoosh')
      noise('sizzle')
      noise('crackle')
      nudge(root.querySelector('.blaze'))
      puff(slotEls[slots.indexOf(piece)]!, 4)
      later(() => {
        const ready = next === 'cooking-1' ? 'ready-1' : 'ready-2'
        setStage(piece, ready)
        play('ding')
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
      noise('puff')
      noise('fan')
      for (const ms of [0, 500, 1000]) later(() => puff(piece.el, age === 3 ? 2 : 5, '95, 95, 110'), ms)
      later(() => {
        piece.el.classList.remove('smoky')
        if (!root.querySelector('.smoky')) tapsi.classList.remove('fanning')
      }, SMOKE_MS)
    }

    /** Fertig gegrillt: Es fliegt in den Wunsch, der es braucht. Ist dort alles beisammen, geht es zum Teller. */
    function takeOff(piece: Piece, from: DOMRect): boolean {
      if (plated) return false
      const needs = (s: Step) => s.kind === 'grill' && s.id === piece.food && !s.grilled
      const guest = guests.find((g) => g.wish?.steps.some(needs))
      if (level && !guest) return false
      slots[slots.indexOf(piece)] = undefined
      piece.el.remove()
      play('flip')
      if (!guest) {
        startPlate(
          {
            recipe: 'free',
            steps: [
              { kind: 'grill', id: piece.food, grilled: true, used: piece.food },
              { kind: 'spice', id: round.spices[0]! },
              { kind: 'sauce', id: round.sauces[0]! },
            ],
          },
          undefined,
          from,
        )
        return true
      }
      const step = guest.wish!.steps.find(needs)!
      step.grilled = true
      const want = guest.el.querySelector(`[data-want=${piece.food}]`)!
      ghost('flying', food.grilledSvg(piece.food), want, from)
      later(() => {
        want.classList.add('got')
        sparkle(want, 10)
        if (!plated && root.dataset.view === 'grill') proceed()
      }, MOVE_MS)
      return true
    }

    // --- Teller: nachkochen, Schritt für Schritt wie auf der Rezeptkarte

    function startPlate(order: Order, guest: Guest | undefined, from?: DOMRect) {
      const el = makeButton('dish', 'Teller servieren', dishSvg(order))
      plated = { order, guest, el }
      onTapOrDrag(el, give)
      plate.append(el)
      if (from) fly(el, from)
      if (guest?.wish) {
        const wish = guest.wish
        card.innerHTML =
          `<span class="goal">${dishSvg(order, true)}</span>` +
          order.steps
            .map((s) => `<span class="step">${(s.kind === 'grill' ? food.grilledSvg : food.itemSvg)(s.id)}<b><svg viewBox="0 0 100 100" aria-hidden="true">${star}</svg></b></span>`)
            .join('')
        tray('food').replaceChildren(
          ...wish.tray.map((id) => {
            const grilled = wish.steps.some((s) => s.kind === 'grill' && s.id === id)
            const item = makeButton('fresh', food.itemName(id), (grilled ? food.grilledSvg : food.itemSvg)(id))
            item.dataset.id = id
            item.classList.toggle('gone', wish.steps.some((s) => s.used === id))
            onTapOrDrag(item, (itemFrom, at) => (at && !inside(plate, at) ? false : add(id, item, itemFrom)))
            return item
          }),
        )
      }
      showStep()
      look('plate')
    }

    /** Hakt die Karte ab und schiebt den Tisch heran, der als Nächstes gebraucht wird. */
    function showStep() {
      if (!plated) return
      const { order } = plated
      const next = nextStep(order)
      card.querySelectorAll('.step').forEach((el, i) => {
        el.classList.toggle('got', !!order.steps[i]!.used)
        el.classList.toggle('now', order.steps[i] === next)
      })
      const kind = !level ? 'spice' : !next ? undefined : next.kind === 'spice' || next.kind === 'sauce' ? next.kind : 'food'
      for (const el of root.querySelectorAll<HTMLElement>('.tray')) el.classList.toggle('shown', el.dataset.tray === kind)
    }

    function add(id: food.ItemId, el: HTMLElement, from: DOMRect): boolean {
      if (!plated) return false
      const { order } = plated
      if (!take(order, id)) {
        play('boing')
        nudge(el)
        nudge(card.querySelector('.now'))
        return false
      }
      play('plop')
      el.classList.add('gone')
      ghost('flying', el.innerHTML, plated.el, from)
      later(redraw, MOVE_MS * 0.9)
      advance()
      return true
    }

    function redraw() {
      if (!plated) return
      plated.el.innerHTML = dishSvg(plated.order)
      nudge(plated.el)
      sparkle(plated.el, 6)
    }

    function advance() {
      showStep()
      const now = plated
      if (now && !nextStep(now.order))
        later(() => {
          if (plated === now) look('guests')
        }, LOOK_MS)
    }

    const shaker = (kind: 'spice' | 'sauce', id: food.ItemId) => {
      const el = makeButton(kind, food.itemName(id), food.itemSvg(id))
      el.dataset.id = id
      onTap(el, () => {
        if (!plated) return
        nudge(el)
        noise(kind === 'spice' ? 'shake' : 'squirt')
        // Auf der freien Grillwiese gilt keine Reihenfolge
        if (!level) plated.order.steps.find((s) => s.kind === kind)!.used = id
        else if (nextStep(plated.order)?.kind !== kind || !take(plated.order, id)) return
        redraw()
        advance()
      })
      tray(level ? kind : 'spice').append(el)
    }
    round.spices.forEach((id) => shaker('spice', id))
    round.sauces.forEach((id) => shaker('sauce', id))

    // --- Servieren

    function give(from: DOMRect, at?: { x: number; y: number }): boolean {
      if (!plated) return false
      const { order } = plated
      if (level && nextStep(order)) {
        nudge(card.querySelector('.now'))
        return false
      }
      const guest = plated.guest ?? guests.find((g) => !at || inside(g.el, at))
      if (!guest || (at && !inside(guest.el, at))) return false

      plated.el.remove()
      plated = undefined
      const html = dishSvg(order)
      const right = !level || taste(order)
      const finished = level ? right : ++guest.eaten >= FREE_DISHES
      if (finished) guests.splice(guests.indexOf(guest), 1)
      // Auf der freien Grillwiese reihum füttern
      else if (!level) guests.push(...guests.splice(guests.indexOf(guest), 1))

      noise('whoosh')
      feed(guest.el, html, from)
      look('guests')
      later(() => {
        let gone = false
        const onward = () => {
          if (gone) return
          gone = true
          if (finished) leave(guest)
          // Der Teller kommt zurück, nur das andere Gewürz oder die andere Soße ist noch einmal dran
          if (!right) startPlate(order, guest)
          else if (!level || queue.length || guests.length) proceed()
        }
        eat(guest, order, right, () => later(onward, LOOK_MS))
        // Wer sich bekleckert hat, bleibt zum Abwischen noch etwas sitzen
        later(() => later(onward, guest.el.querySelector('.smear') ? WIPE_MS : 0), REACT_MS)
      }, MOVE_MS)
      return true
    }

    // --- Gäste

    /** Rechts: Es war das, was der Gast wollte. Sonst verzieht er lustig das Gesicht. */
    function eat(guest: Guest, order: Order, right: boolean, wiped: () => void) {
      const used = order.steps.map((s) => s.used)
      if (used.includes('chili')) {
        const head = guest.el.querySelector('.head')!
        const fireEl = document.createElement('span')
        fireEl.className = 'flames'
        fireEl.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${flame}</svg>`.repeat(3)
        later(() => {
          head.append(fireEl)
          noise('fire')
          puff(head, 5)
        }, 800)
        later(() => fireEl.remove(), REACT_MS)
      }
      const color = SAUCE_COLOR[used.find((id) => id && id in SAUCE_COLOR) as food.SauceId]
      const favorite = !!level || FAVORITES.some(([animal, , id]) => animal === guest.el.dataset.animal && used.includes(id))
      react(
        guest.el,
        { mood: !right ? 'yuck' : favorite ? 'love' : 'happy', color, burp: right && order.steps.length >= BIG_MEAL, mess: right ? color : undefined, wiped },
        later,
      )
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
      const animal = wish?.animal ?? shuffle(FAVORITES).find(([a]) => !present.includes(a))![0]
      const variant = wish?.variant ?? (Math.random() < 0.5 ? 'a' : 'b')
      const el = document.createElement('div')
      el.className = 'guest'
      el.dataset.animal = animal
      const bubble = wish
        ? `<div class="bubble" role="img" aria-label="${wish.steps.map((s) => food.itemName(s.id)).join(', ')}"><div class="meal">${dishSvg(wish, true)}</div>
            <div class="wants">${wish.steps
              .filter((s) => s.kind === 'grill')
              .map((s) => `<span class="want" data-want="${s.id}">${food.itemSvg(s.id)}<b><svg viewBox="0 0 100 100" aria-hidden="true">${star}</svg></b></span>`)
              .join('')}</div></div>`
        : ''
      el.innerHTML = `${bubble}${guestHead(animal, variant)}`
      guestRow.insertBefore(el, area('chef'))
      play('hello')
      guests.push({ wish, eaten: 0, el })
    }

    // --- Hilfe ohne Worte: Wer eine Weile nichts tut, dem zeigt eine Hand den nächsten Schritt

    function nextTarget(): Element | null | undefined {
      if (plated) {
        const next = nextStep(plated.order)
        if (!next) return plated.el
        return root.querySelector(`.tray.shown [data-id=${next.id}]`)
      }
      if (root.dataset.view !== 'grill') return
      const ready = slots.find((p) => p?.stage.startsWith('ready'))
      if (ready) return ready.el
      const raw = level ? missing()[0] : slots.some(Boolean) ? undefined : round.foods[0]
      return raw && slots.includes(undefined) ? foodEls.get(raw) : undefined
    }
    let anyoneFed = false
    wakeGuests(root)
    const stopHints = hints(root, () => HINT_AFTER_S[anyoneFed ? 'later' : 'first'], nextTarget)

    // --- Größen: Alles richtet sich nach dem Platz, so passt es auf iPad und Smartphone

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
      const trays = fit(level ? Math.max(3, ...round.wishes.map((o) => o.tray.length)) : 6)
      const height = (t: { size: number; rows: number }) => t.rows * (t.size + gap) + gap

      // Der Grill bekommt, was Tisch und Gäste übrig lassen
      const slot = Math.min(200, (w - 5 * gap - 8) / SLOTS, (h * 0.7 - height(table) - 4 * gap - 24) / 1.35)
      const counter = slot * 1.35 + 4 * gap + 24 + height(table)
      const above = h - counter
      tilt = height(trays)
      zoom = atOnce === 1 ? Math.min(1.5, (above + tilt) / above) : 1

      // Gäste mit Bildblase: quer liegen Gericht und Grillgut nebeneinander, hochkant übereinander
      const grillGoods = Math.max(0, ...round.wishes.map((o) => o.steps.filter((s) => s.kind === 'grill').length))
      const rows = Math.ceil(grillGoods / 2)
      const guestWidth = (w * 0.86) / atOnce
      const meal = wide && !flat ? 2 : 1.6
      const icon = flat
        ? Math.min((guestWidth * 0.62 - 14) / 3.7, (above - 16) / 2.1)
        : wide
          ? Math.min((guestWidth - 34) / 4.2, (above * 0.56 - 30) / 2, 70)
          : Math.min((guestWidth - 34) / 2, (above * 0.6 - 36) / (rows + meal), 70)
      const bubble = level && !flat ? icon * (wide ? 2 : rows + meal) + 40 : 0
      px('head', Math.min(flat ? guestWidth * 0.36 : guestWidth * 0.8, (above - bubble) / 1.34, 190))
      px('icon', icon)
      px('meal', icon * meal)
      px('per-row', 2 * (icon + 5))

      // Rezeptkarte: so groß es geht, das fertige Gericht zählt anderthalbfach
      const steps = Math.max(0, ...round.wishes.map((o) => o.steps.length)) + 1.5
      const cell = (n: number) => Math.min((w - 3 * gap) / Math.ceil(steps / n) - 8, (above - 3 * gap) / n - 8, 104)
      px('cell', Math.max(cell(1), cell(2)))

      px('s', slot)
      px('g', gap)
      px('counter', counter)
      px('food', table.size)
      px('foods', table.columns * (table.size + gap) + 3 * gap)
      px('tray', trays.size)
      px('trays', trays.columns * (trays.size + gap) + 3 * gap)
      px('plate', Math.min(counter - tilt - 3 * gap, 260))
      root.classList.toggle('flat', flat)
      root.classList.toggle('wide', wide)
      look((root.dataset.view as View | undefined) ?? 'grill')
    }
    const resize = new ResizeObserver(layout)
    resize.observe(stage)

    stage.append(root)
    layout()
    for (let i = 0; i < atOnce; i++) arrive()

    return () => {
      timers.forEach((t) => clearTimeout(t))
      stopHints()
      resize.disconnect()
      moveScene()
    }
  },
}
