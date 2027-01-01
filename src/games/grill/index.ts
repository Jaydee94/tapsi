import './grill.css'
import type { AnimalId } from '../../art/animals.ts'
import { choppedSvg } from '../../art/cuts.ts'
import * as food from '../../art/food.ts'
import { star } from '../../art/icons.ts'
import { shade } from '../../art/shade.ts'
import { noise, play } from '../../audio.ts'
import { calm, fly, isPhone, land, MOVE_MS, moveScene, puff, resizeFrom, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag, settle } from '../../tap.ts'
import { banquet, buddy, cheer, feed, flame, ghost, guestHead, hints, inside, lookAt, nearest, nudge, react, REACT_MS, wakeGuests, type Taste } from '../common.ts'
import { shuffle } from '../shuffle.ts'
import { moodFor } from '../taste.ts'
import type { Game } from '../types.ts'
import { dishSvg } from './dish.ts'
import { blaze, createLight } from './light.ts'
import { createRound, createSteps, GROWN, nextStep, RECIPES, take, type Order, type RecipeId, type Step } from './logic.ts'
import { createPrep } from './prep.ts'
import { createRain } from './rain.ts'

const COOK_MS = 2500
const SMOKE_AFTER_MS = 7000
const SMOKE_MS = 2600
/** Ab so vielen Schritten gibt es einen Rülpser */
const BIG_MEAL = 6
const WIPE_MS = 3000
/** Kurz den fertigen Teller bewundern, bevor die Kamera zu den Gästen fährt */
const LOOK_MS = 700
/** Streuer oder Flasche fliegt über den Teller, kippt und schüttet. Ab `fall` liegt es auf dem Essen. */
const POUR = { ms: 950, fall: 560 }
/** So lange nichts getippt, dann zeigt die Hand den nächsten Schritt. Am Grill früher. */
const HINT_AFTER_S = { first: 2, later: 5 }
const SLOTS = 4

// Freie Grillwiese: Alles darf in jeder Reihenfolge auf den Turm.
const FREE_GUESTS = 2
/** Nach so vielen Tellern kommt ein neuer Gast. */
const FREE_DISHES = 2
const FREE_FRESH: food.FoodId[] = ['bunBottom', 'cheese', 'salad', 'tomato', 'onion', 'bunTop']
const FREE_SPICES: food.SpiceId[] = ['salt', 'chili', 'stars']
const FREE_SAUCES: food.SauceId[] = ['ketchup', 'mustard', 'choco']
const MAX_LAYERS = 9

/** Wohin die Kamera schaut: Küche, Grill, Teller mit Zutaten, Gäste */
type View = 'prep' | 'grill' | 'plate' | 'guests'
type Stage = 'cooking-1' | 'ready-1' | 'cooking-2' | 'ready-2'
interface Piece {
  food: food.FoodId
  stage: Stage
  el: HTMLElement
}

const NAMES: Record<RecipeId, string> = {
  hotdog: 'Hotdog', burger: 'Burger', skewer: 'Grillspieß', pizza: 'Pizza', toast: 'Käsetoast', taco: 'Taco', platter: 'Grillteller', wrap: 'Wrap',
  sandwich: 'Sandwich', smores: 'Marshmallow-Keks', fruit: 'Obstspieß', potato: 'Ofenkartoffel',
  ribs: 'Rippchen', cob: 'Maiskolben', chicken: 'Hähnchenkeule', doner: 'Döner', quesadilla: 'Quesadilla', tarte: 'Flammkuchen',
  waffle: 'Waffel', apple: 'Bratapfel', banana: 'Schoko-Banane', stuffed: 'Gefüllte Paprika', salmon: 'Lachs', stickbread: 'Stockbrot',
}
/** Fester Zufall, damit die Kachel immer gleich aussieht */
const tile = (recipe: RecipeId) => dishSvg({ recipe, steps: createSteps(recipe, 3, () => 0.4) }, true)

const HAT = shade('<g fill="#ffffff"><circle cx="30" cy="-14" r="17"/><circle cx="50" cy="-22" r="20"/><circle cx="70" cy="-14" r="17"/><path d="M26-10h48v26q-24-7-48 0z"/></g>')
const paddle = `<span class="fan"><svg viewBox="0 0 100 100" aria-hidden="true">${shade(
  '<rect x="45" y="52" width="10" height="46" rx="5" fill="#9a6238"/><path d="M50 4c30 0 42 22 34 40-6 14-20 16-34 16s-28-2-34-16C8 26 20 4 50 4z" fill="#e4574c"/>',
)}</svg></span>`

const icon = `<svg viewBox="0 0 120 100" aria-hidden="true">${shade(
  '<path d="M30 66 18 97M90 66l12 31" stroke="#3a3f4b" stroke-width="7" stroke-linecap="round"/><path d="M8 48h104c-4 26-24 36-52 36S12 74 8 48z" fill="#d9453a"/><ellipse cx="60" cy="48" rx="53" ry="15" fill="#3a3f4b"/><ellipse cx="60" cy="48" rx="45" ry="11" fill="#ff8a2a"/>',
)}<path d="M22 43h76M17 49h86M24 55h72" stroke="#5b6270" stroke-width="3"/>
  <svg x="14" y="8" width="48" height="48">${food.grilledSvg('corn')}</svg><svg x="58" y="6" width="50" height="50">${food.grilledSvg('sausage')}</svg></svg>`
const starred = `<b><svg viewBox="0 0 100 100" aria-hidden="true">${star}</svg></b>`

const RAIN_CHANCE = 0.5
const RAIN_AFTER_MS = 1200

export const grill: Game = {
  id: 'grill',
  name: 'Tapsis Grillfest',
  icon,
  levels: RECIPES.length,
  variants: RECIPES.map((recipe) => ({ name: NAMES[recipe], icon: tile(recipe) })),
  free: true,

  start(stage, mode, level, onDone) {
    /** Fehlt auf der freien Grillwiese */
    const round = level ? createRound(mode, RECIPES[level - 1]!) : undefined
    const foods = round?.foods ?? food.FREE_FOODS
    /** Was noch auf den Grill muss */
    const waiting = [...(round?.toGrill ?? [])]
    const slots: (Piece | undefined)[] = Array(SLOTS).fill(undefined)
    let order: Order = round ?? { recipe: 'free', steps: [] }
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))

    const root = document.createElement('div')
    root.className = round ? 'grill' : 'grill free'
    root.innerHTML = `<div class="grill-guests"></div>
      <div class="grill-card"></div>
      <div class="grill-counter">
        <div class="grill-view grill-prep"></div>
        <div class="grill-view grill-cook">
          <div class="grill-body"><div class="grill-skin"></div><div class="grill-fire">${blaze}${'<div class="grill-slot"></div>'.repeat(SLOTS)}</div>
            <span class="embers">${'<i></i>'.repeat(6)}</span><span class="wisps">${'<i></i>'.repeat(4)}</span></div>
          <div class="grill-table grill-foods"></div><div class="grill-table grill-fuel"></div>
        </div>
        <div class="grill-view grill-serve">
          <div class="grill-plate"></div><div class="grill-plates"></div>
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
    const tapsi = buddy('grill-chef', HAT)
    tapsi.insertAdjacentHTML('beforeend', paddle)
    guestRow.after(tapsi)
    // Kleine Kinder sollen sich vor dem Rauch nicht erschrecken
    root.style.setProperty('--smoke', mode === 'normal' ? '0.6' : '1')

    const makeButton = (className: string, label: string, html: string, id = '') => {
      const el = document.createElement('button')
      el.className = `grill-item ${className}`
      el.setAttribute('aria-label', label)
      el.dataset.id = id
      el.innerHTML = html
      return el
    }

    // --- Kamera: Teller und Zutaten liegen rechts neben dem Grill, zu den Gästen geht es nach oben

    const look = (view: View) => {
      root.dataset.view = view
      const up = view === 'guests'
      moveScene({ prep: 4, grill: 1.5, plate: -1.5, guests: -1.5 }[view], up ? 4 : 0, up ? 1.14 : 1.06)
    }

    // --- Aussehen: Geschnittenes liegt auch auf Tisch, Rost und Karte in Stücken. Frei hat Tapsi schon alles geschnitten.

    const sliced = (id: food.FoodId) => (round?.chop ?? true) && GROWN.includes(id)
    const rawSvg = (id: food.FoodId) => (sliced(id) ? choppedSvg(id) : food.itemSvg(id))
    const doneSvg = (id: food.FoodId) => (sliced(id) ? choppedSvg(id, true) : food.grilledSvg(id))

    // --- Rezeptkarte: am Grill steht darauf, was gegrillt wird, am Teller jeder Schritt. Erledigtes bekommt einen Stern.

    const drawCard = (cells: string) => (card.innerHTML = `<span class="goal">${dishSvg(order, true)}</span>${cells}`)

    // --- Grill

    let grilled = false
    const rain = createRain(root, tapsi, () => slotEls.filter((el) => el.firstElementChild), later)

    const foodEls = new Map(
      foods.map((id) => {
        const el = makeButton('raw', food.itemName(id), rawSvg(id), id)
        onTapOrDrag(el, (from, at) => (at && !inside(fire, at) ? false : lay(id, from)))
        area('foods').append(el)
        return [id, el]
      }),
    )

    function lay(id: food.FoodId, from: DOMRect): boolean {
      const slot = slots.findIndex((p) => !p)
      if (slot < 0 || (round && !waiting.includes(id))) {
        // Wird gerade nicht gebraucht: Das Essen hüpft, die Karte meldet sich
        play('boing')
        nudge(slot < 0 ? fire : foodEls.get(id))
        nudge(card)
        return false
      }
      if (round) waiting.splice(waiting.indexOf(id), 1)
      // Beim ersten Auflegen entscheidet sich, ob es in dieser Runde regnet
      if (!grilled && Math.random() < RAIN_CHANCE) later(() => root.dataset.view === 'grill' && rain.start(), RAIN_AFTER_MS)
      grilled = true
      const el = makeButton(
        'cut',
        '',
        `<span class="body"><span class="face">${rawSvg(id)}<span class="brown">${food.roast(rawSvg(id))}</span></span><span class="face under">${doneSvg(id)}</span></span><span class="steam"><i></i><i></i><i></i></span>`,
        id,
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
          cheer(tapsi)
          cook(piece, 'cooking-2')
        } else nudge(el)
        return true
      })
      fly(el, from)
      land(el, MOVE_MS)
      cook(piece, 'cooking-1')
      return true
    }

    function setStage(piece: Piece, next: Stage) {
      piece.stage = next
      piece.el.classList.toggle('ready', next.startsWith('ready'))
      piece.el.classList.toggle('turn', next === 'ready-1')
      callNext()
      const doing = { 'cooking-1': 'brät', 'ready-1': 'wenden', 'cooking-2': 'brät', 'ready-2': 'fertig' }[next]
      piece.el.setAttribute('aria-label', `${food.itemName(piece.food)} ${doing}`)
    }

    /** Nur das nächste Stück meldet sich, die anderen dampfen. Sonst hüpft der ganze Grill. */
    const callNext = () => {
      const first = slots.find((p) => p?.stage.startsWith('ready'))
      for (const p of slots) p?.el.classList.toggle('next', p === first)
    }

    function cook(piece: Piece, next: 'cooking-1' | 'cooking-2') {
      setStage(piece, next)
      if (next === 'cooking-2') noise('whoosh')
      noise('sizzle')
      noise('crackle')
      nudge(root.querySelector('.blaze'))
      puff(slotEls[slots.indexOf(piece)]!, 2)
      later(() => {
        const ready = next === 'cooking-1' ? 'ready-1' : 'ready-2'
        setStage(piece, ready)
        play('ding')
        lookAt(tapsi, piece.el)
        later(() => {
          if (piece.stage === ready && slots.includes(piece)) smoke(piece)
        }, SMOKE_AFTER_MS)
      }, COOK_MS)
    }

    /** Nur ein Spaß: Tapsi wedelt den Rauch weg, das Essen bleibt gut. */
    function smoke(piece: Piece) {
      piece.el.classList.add('smoky')
      tapsi.classList.add('fanning')
      noise('puff')
      noise('fan')
      for (const ms of [0, 500, 1000]) later(() => puff(piece.el, mode === 'normal' ? 2 : 5, '95, 95, 110'), ms)
      later(() => {
        piece.el.classList.remove('smoky')
        if (!root.querySelector('.smoky')) tapsi.classList.remove('fanning')
      }, SMOKE_MS)
    }

    /** Fertig gegrillt: Es fliegt auf die Karte, frei gleich auf den Teller. Ist der Grill leer, geht es dort weiter. */
    function takeOff(piece: Piece, from: DOMRect): boolean {
      slots[slots.indexOf(piece)] = undefined
      piece.el.remove()
      callNext()
      play('flip')
      cheer(tapsi)
      // Gleich vergeben, der Stern kommt erst mit dem Essen
      const want = round ? card.querySelector(`[data-want=${piece.food}]:not(.taken)`)! : plate
      want.classList.toggle('taken', !!round)
      ghost('flying', doneSvg(piece.food), want, from)
      if (!round) order.steps.push({ kind: 'grill', used: piece.food })
      const done = !waiting.length && !slots.some(Boolean)
      later(() => {
        if (round) {
          want.classList.add('got')
          sparkle(want, 10)
        }
        if (done && !slots.some(Boolean)) startPlate()
      }, MOVE_MS)
      return true
    }

    // --- Teller: nachkochen, Schritt für Schritt wie auf der Rezeptkarte. Frei wird gestapelt, was gefällt.

    let dish: HTMLElement | undefined
    function startPlate() {
      rain.stop()
      const el = makeButton('dish', 'Teller servieren', dishSvg(order))
      dish = el
      onTapOrDrag(el, round ? early : give)
      plate.append(el)
      if (round)
        drawCard(order.steps.map((s) => `<span class="step">${s.id ? (s.kind === 'grill' ? doneSvg : food.itemSvg)(s.id) : '<i></i>'}${starred}</span>`).join(''))
      // Tapsi und die Karte wachsen oder schrumpfen, während die Kamera fährt
      const moving = [tapsi, card].map((el) => [el, el.getBoundingClientRect()] as const)
      layout()
      showStep()
      look('plate')
      if (round) for (const [el, from] of moving) resizeFrom(el, from)
    }
    /** Der Teller ist noch nicht fertig, die Karte zeigt, was fehlt. */
    const early = () => {
      nudge(card.querySelector('.now'))
      return false
    }

    /** Hakt die Karte ab und schiebt den Tisch heran, der als Nächstes gebraucht wird. */
    function showStep() {
      const next = nextStep(order)
      card.querySelectorAll('.step').forEach((el, i) => {
        const step = order.steps[i]!
        if (step.used && !step.id) el.querySelector('i')?.replaceWith(...svgOf(step.used))
        el.classList.toggle('got', !!step.used)
        el.classList.toggle('now', step === next)
      })
      const kind = !round ? 'food' : !next ? undefined : next.id ? 'food' : next.kind
      for (const el of root.querySelectorAll<HTMLElement>('.tray')) {
        // Ein Doppeltipp aufs Gewürz soll nicht gleich die Soße mitnehmen, die dort heranfährt
        if (el.dataset.tray === kind && !el.classList.contains('shown')) settle(el, MOVE_MS)
        el.classList.toggle('shown', el.dataset.tray === kind)
      }
    }
    const svgOf = (id: food.ItemId) => {
      const el = document.createElement('span')
      el.innerHTML = food.itemSvg(id)
      return el.childNodes
    }

    /** `false`, wenn das gerade nicht dran ist oder der Turm schon hoch genug ist */
    function add(kind: 'food' | 'spice' | 'sauce', id: food.ItemId): boolean {
      if (round) return take(order, kind, id)
      if (order.steps.length >= MAX_LAYERS) return false
      order.steps.push({ kind: kind === 'food' ? 'fresh' : kind, used: id } as Step)
      return true
    }

    const ingredient = (id: food.FoodId, svg: string) => {
      const el = makeButton('fresh', food.itemName(id), svg, id)
      onTapOrDrag(el, (from, at) => {
        if (!dish || (at && !inside(plate, at))) return false
        if (!add('food', id)) {
          play('boing')
          nudge(el)
          nudge(card.querySelector('.now') ?? dish)
          return false
        }
        play('plop')
        el.classList.toggle('gone', !!round)
        ghost('flying', el.innerHTML, dish, from)
        later(redraw, MOVE_MS * 0.9)
        advance()
        return true
      })
      tray('food').append(el)
    }
    const shaker = (kind: 'spice' | 'sauce', id: food.ItemId) => {
      const el = makeButton(kind, food.itemName(id), food.itemSvg(id), id)
      onTap(el, () => {
        if (!dish) return
        if (!add(kind, id)) {
          nudge(el)
          return nudge(dish)
        }
        pour(el, kind)
        advance()
      })
      tray(round ? kind : 'food').append(el)
    }
    /** Ein Abbild fliegt über den Teller, kippt und streut oder drückt. Die Karte ist da schon weiter. */
    function pour(el: HTMLElement, kind: 'spice' | 'sauce') {
      const sound = () => noise(kind === 'spice' ? 'shake' : 'squirt')
      if (calm.matches) {
        sound()
        return redraw()
      }
      const from = el.getBoundingClientRect()
      const can = document.createElement('span')
      can.className = 'grill-pour'
      can.append(el.querySelector('svg')!.cloneNode(true))
      plate.append(can)
      const to = can.getBoundingClientRect()
      const way = (part: number) => `translate(${(from.left - to.left) * part}px, ${(from.top - to.top) * part}px)`
      const tip = 'rotate(-130deg)'
      const act = kind === 'spice' ? [`translateY(10px) ${tip}`, `translateY(-8px) ${tip}`] : [`${tip} scale(0.8, 1.15)`, `${tip} scale(1.05, 0.95)`]
      can.animate(
        [
          { transform: `${way(1)} rotate(0)` },
          { transform: 'translateY(-10px) rotate(-20deg)', offset: 0.34 },
          { transform: tip, offset: 0.44 },
          ...[0, 1, 0, 1].map((i, n) => ({ transform: act[i]!, offset: 0.52 + n * 0.1 })),
          { transform: tip, opacity: 1, offset: 0.92 },
          { transform: `translateY(-20px) ${tip} scale(0.7)`, opacity: 0 },
        ],
        { duration: POUR.ms, easing: 'ease-in-out' },
      ).onfinish = () => can.remove()
      noise('whoosh')
      later(sound, POUR.ms * 0.44)
      later(redraw, POUR.fall)
    }
    const isGrilled = (id: food.FoodId) => !!round?.steps.some((s) => s.kind === 'grill' && s.id === id)
    for (const id of round?.tray ?? FREE_FRESH) ingredient(id, (isGrilled(id) ? doneSvg : food.itemSvg)(id))
    for (const id of round?.spices ?? FREE_SPICES) shaker('spice', id)
    for (const id of round?.sauces ?? FREE_SAUCES) shaker('sauce', id)

    function redraw() {
      if (!dish) return
      dish.innerHTML = dishSvg(order)
      // `nudge` heißt hier „gerade nicht“
      land(dish)
      sparkle(dish, 6)
    }

    function advance() {
      if (!round) return
      showStep()
      if (nextStep(order)) return
      later(() => cheer(tapsi), MOVE_MS)
      later(serve, MOVE_MS + LOOK_MS)
    }

    // --- Gäste

    function seat(animal: AnimalId, variant: 'a' | 'b') {
      const el = document.createElement('div')
      el.className = 'guest'
      el.dataset.animal = animal
      el.innerHTML = guestHead(animal, variant)
      guestRow.append(el)
      return el
    }

    const tasteOf = (guest: HTMLElement): Taste => {
      const used = order.steps.map((s) => s.used!)
      if (used.includes('chili')) spitFire(guest)
      const color = food.SAUCE_COLOR[used.find((id) => id in food.SAUCE_COLOR) as food.SauceId]
      return { mood: moodFor(guest.dataset.animal as AnimalId, used), color, burp: used.length >= BIG_MEAL, mess: color }
    }

    /** Chili lässt jeden Feuer spucken. */
    function spitFire(guest: HTMLElement) {
      const head = guest.querySelector('.head')!
      const el = document.createElement('span')
      el.className = 'flames'
      el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${flame}</svg>`
      later(() => {
        head.append(el)
        noise('fire')
        puff(head, 5)
      }, 800)
      later(() => el.remove(), REACT_MS)
    }

    // --- Festessen: Tapsi hat das Gericht für alle fertig gemacht, das Kind verteilt die Teller

    let target: (() => Element | null | undefined) | undefined
    function serve() {
      if (!round || !dish) return
      const from = dish.getBoundingClientRect()
      dish.remove()
      const guests = round.guests.map((animal, i) => seat(animal, i % 2 ? 'b' : 'a'))
      const plates = guests.map(() => makeButton('portion', 'Teller servieren', dishSvg(order)))
      area('plates').append(...plates)
      look('guests')
      for (const el of plates) fly(el, from)
      play('hello')
      later(() => plates.forEach((el) => sparkle(el, 10)), MOVE_MS)
      target = banquet(root, guests, plates, tasteOf, later, () => onDone(round.guests)).next
    }

    /** Freie Grillwiese: Ein Teller für einen Gast, danach geht es zurück an den Grill. */
    function give(from: DOMRect, at?: { x: number; y: number }): boolean {
      const guests = [...guestRow.querySelectorAll<HTMLElement>('.guest:not(.leaving)')]
      const guest = at ? nearest(guests, at) : guests.sort((a, b) => Number(a.dataset.eaten ?? 0) - Number(b.dataset.eaten ?? 0))[0]
      if (!guest || !dish) return false
      dish.remove()
      dish = undefined
      noise('whoosh')
      feed(guest, dishSvg(order), from)
      look('guests')
      const eaten = Number(guest.dataset.eaten ?? 0) + 1
      guest.dataset.eaten = String(eaten)
      later(() => {
        let gone = false
        const onward = () => {
          if (gone) return
          gone = true
          order = { recipe: 'free', steps: [] }
          look('grill')
          if (eaten < FREE_DISHES) return
          guest.classList.add('leaving')
          later(() => {
            // Erst dann, damit nicht dasselbe Tier wiederkommt
            arrive()
            guest.remove()
          }, 500)
        }
        react(guest, { ...tasteOf(guest), wiped: () => later(onward, LOOK_MS) }, later)
        // Wer sich bekleckert hat, bleibt zum Abwischen noch etwas sitzen
        later(() => later(onward, guest.querySelector('.smear') ? WIPE_MS : 0), REACT_MS)
      }, MOVE_MS)
      return true
    }
    function arrive() {
      const present = [...guestRow.children].map((g) => (g as HTMLElement).dataset.animal)
      const animal = shuffle(createRound(mode, 'hotdog').guests).find((a) => !present.includes(a))
      if (!animal) return arrive()
      seat(animal, Math.random() < 0.5 ? 'a' : 'b')
      play('hello')
    }

    // --- Hilfe ohne Worte: Wer eine Weile nichts tut, dem zeigt eine Hand den nächsten Schritt

    function nextTarget(): Element | null | undefined {
      if (target) return target()
      // In den Pausen dazwischen ist nichts zu tun, das Essen dahinter ist noch versteckt
      if (light.busy()) return light.next()
      if (root.dataset.view === 'prep') return prep?.next()
      if (rain.button()) return rain.button()
      if (root.dataset.view === 'plate') {
        const next = nextStep(order)
        if (!next) return dish
        return root.querySelector(next.id ? `.tray.shown [data-id=${next.id}]` : '.tray.shown button')
      }
      if (root.dataset.view !== 'grill') return
      const ready = slots.find((p) => p?.stage.startsWith('ready'))
      if (ready) return ready.el
      const raw = round ? waiting[0] : slots.some(Boolean) ? undefined : foods[0]
      return raw && slots.includes(undefined) ? foodEls.get(raw) : undefined
    }
    wakeGuests(root)
    const stopHints = hints(root, () => HINT_AFTER_S[root.dataset.view === 'grill' ? 'first' : 'later'], nextTarget)

    // --- Größen: Alles richtet sich nach dem Platz, so passt es auf iPad und Smartphone

    const layout = () => {
      const w = stage.clientWidth
      const h = stage.clientHeight
      const flat = h < 400
      const gap = isPhone() ? 6 : 12
      const px = (name: string, value: number) => root.style.setProperty(`--${name}`, `${Math.floor(value)}px`)
      // Tisch: eine oder zwei Reihen, je nachdem womit die Tippflächen groß genug werden
      const fit = (count: number) => {
        const size = (rows: number) => Math.min(120, h * 0.17, (w - 4 * gap) / Math.ceil(count / rows) - gap)
        const rows = !flat && size(1) < 104 && size(2) > size(1) * 1.15 ? 2 : 1
        return { size: size(rows), rows, columns: Math.ceil(count / rows) }
      }
      const table = fit(foods.length)
      const trays = fit(Math.max(...[...root.querySelectorAll('.tray')].map((t) => t.children.length)))
      const height = (t: { size: number; rows: number }) => t.rows * (t.size + gap) + gap

      // Immer eine Reihe, sonst verdeckt sie das Feuer
      px('fuel', Math.min((w - 4 * gap) / SLOTS - gap, height(table) - 2 * gap))

      // Der Grill bekommt, was Tisch und Karte übrig lassen
      const slot = Math.min(200, (w - 5 * gap - 8) / SLOTS, (h * 0.7 - height(table) - 4 * gap - 24) / 1.5)
      const counter = slot * 1.5 + 4 * gap + 24 + height(table)
      const tilt = height(trays)
      // Am Teller ist der Grill nicht im Bild, dann darf er größer sein und die Karte rückt hoch
      const plate = Math.min(h * 0.36, w * 0.6, 300)
      const onPlate = !!round && !!dish
      const desk = onPlate ? tilt + plate + 4 * gap : counter
      const above = h - desk

      const chefWidth = Math.min(w * 0.2, (above - gap) / 1.5, 190)
      // Rezeptkarte neben Tapsi: so groß es geht, das fertige Gericht zählt anderthalbfach
      const cells = Math.max(1, card.children.length - 1) + 1.5
      const cell = (n: number) => Math.min((w - chefWidth - 5 * gap) / Math.ceil(cells / n) - 8, (above - 3 * gap) / n - 8, 116)
      // Mehr Reihen nur, wenn die Bilder dadurch deutlich größer werden
      const lines = [2, 3].reduce((best, n) => (cell(n) > cell(best) * 1.2 ? n : best), 1)
      px('cell', cell(lines))
      px('card', Math.ceil(cells / lines) * (cell(lines) + 8) + 2 * gap)

      // Die Gäste haben beim Festessen den ganzen Platz über dem Tisch, auf der freien Wiese sitzen sie immer da
      const seats = round?.guests.length ?? FREE_GUESTS
      const portion = round ? Math.min((w - 2 * gap) / seats / 1.25 - gap, h * 0.32, 240) : 0
      const head = Math.min(((w - (round ? 0 : chefWidth)) / seats) * 0.88, (h - (round ? portion + 4 * gap : counter) - gap) / 1.34, 260)
      const zoom = round ? 1 : Math.min(1.6, (h * 0.75) / (head * 1.34))
      px('head', head)
      px('portion', portion)
      px('plate', round ? plate : counter - tilt - 3 * gap)
      px('tilt', tilt)
      // Tiere und Teller stehen beim Essen zusammen in der Mitte
      const sitting = head * 1.34 * zoom
      px('seat', (h - sitting - portion - 4 * gap) / 2 + sitting - (h - counter))
      root.style.setProperty('--zoom', `${zoom}`)
      px('desk', desk)

      px('chef', chefWidth)
      px('s', slot)
      px('g', gap)
      px('counter', counter)
      const veg = round?.wash.length || 1
      px('prep', Math.min(230, (w - 4 * gap) / (veg + 0.5) - gap, counter * 0.62))
      px('food', table.size)
      px('foods', table.columns * (table.size + gap) + 3 * gap)
      px('tray', trays.size)
      px('trays', trays.columns * (trays.size + gap) + 3 * gap)
    }
    const resize = new ResizeObserver(layout)
    resize.observe(stage)

    stage.append(root)
    // Vor dem Schneiden zeigt die Karte noch ganzes Gemüse
    const toGrill = (svg: (id: food.FoodId) => string) =>
      round && drawCard(round.toGrill.map((id) => `<span class="want" data-want="${id}">${svg(id)}${starred}</span>`).join(''))
    toGrill(food.itemSvg)
    if (!round) for (let i = 0; i < FREE_GUESTS; i++) arrive()
    const prep = round?.wash.length
      ? createPrep(root, round.wash, round.chop, later, () => {
          toGrill(rawSvg)
          look('grill')
        })
      : undefined
    const light = createLight(root, later, () => prep && look('prep'))
    layout()
    look('grill')

    return () => {
      timers.forEach((t) => clearTimeout(t))
      stopHints()
      resize.disconnect()
      moveScene()
    }
  },
}
