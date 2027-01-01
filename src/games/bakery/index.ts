import './bakery.css'
import { tapsiFace, type AnimalId } from '../../art/animals.ts'
import {
  bundtTin, candleSvg, caseSvg, crackedEgg, creamArt, cutterSvg, fillingName, fillingSvg, ingredientName, ingredientSvg, knifeSvg, log, pastrySvg, pickTools, rollFace, room,
  SHAPES, sliceSvg, tinSvg, toppingSvg, type Tool,
} from '../../art/bakery.ts'
import { star, undo } from '../../art/icons.ts'
import { shade } from '../../art/shade.ts'
import { noise, play } from '../../audio.ts'
import { bounce, calm, fly, isPhone, land, MOVE_MS, puff, resizeFrom, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag } from '../../tap.ts'
import { askTwice, banquet, buddy, chefHat, cheer, flame, ghost, guestHead, hints, inside, lookAt, nudge, wakeGuests } from '../common.ts'
import { moodFor } from '../taste.ts'
import type { Game } from '../types.ts'
import { BAKES, CASES, createRound, LEVELS, RECIPES, isFull, take, type FillingId, type IngredientId, type Move, type Phase, type Place, type ShapeId } from './logic.ts'
import { addCream, candleSpots, copy, createPastry, flavors, moveTopping, onDough, pour, pullToDough, putTopping, snapshot, sprinkle, stroke, type Pastry, type Point } from './pastry.ts'
import * as scenes from './scenes.ts'

/** Kurz das Ergebnis eines Schritts ansehen, bevor es weitergeht */
const LOOK_MS = 700
/** Das angeschnittene Stück braucht länger, innen gibt es viel zu sehen */
const SLICE_MS = 1900
/** So viele gestreute Portionen (ein Wisch sind etwa 8) machen einen Zuckerrausch, so viel Deko einen Rülpser */
const SUGAR_RUSH = 20
const BIG_PIECE = 5
/** So hoch steht Tapsi hochkant hinter dem Tisch, als Anteil der Größe dessen, was vor ihm liegt. Er schaut über den Teig. */
const PEEK: Record<Move, (t: number) => number> = {
  stir: () => 0.5, knead: () => 0.56, roll: (t) => 0.6 + 0.24 * t, pour: () => 0.5, shape: () => 0.5, marble: () => 0.84, rollup: (t) => 0.82 - 0.3 * t,
}
const CRUMBS = '#c98a4c'
/** Erst ab diesem Weg in Pixeln ist es Malen statt Tippen. */
const PAINT_START = 14
/** So viele Schritte lassen sich beim Verzieren zurücknehmen. Jeder ist ein Bild und kostet gut 1 MB. */
const MAX_UNDO = 8
const HINT_AFTER_S = { first: 2, later: 6 }

const at = (x: number, y: number, size: number, svg: string) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" `)
const cakeTop = [0, 1, 2].map((i) => at(24 + i * 17, 2, 36, candleSvg(i))).join('')
const drops = '<path d="M8 40A42 14 0 0 1 92 40V50q-5 12-10 0-6 16-14 4-8 14-16 2-9 14-17-1-8 12-14-3-7 10-13-2z" fill="#f78fb8"/>'
const icing = (d: string, color: string) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
const RING_ICING = 'M50 13q12 0 18 6 14 4 16 16 6 12 0 24-2 12-14 16-10 12-24 8-14 2-20-10-12-8-10-22-2-16 10-24 10-14 24-14zM50 33A17 17 0 1 0 50.100 33z'
const SPARKS = '<g stroke-width="5" stroke-linecap="round"><path d="M30 28l6 4" stroke="#5aa2f0"/><path d="M66 24l5 5" stroke="#ffd546"/><path d="M76 52v6" stroke="#fff"/><path d="M60 76l6-3" stroke="#5fc96d"/><path d="M34 70l5 4" stroke="#ffd546"/><path d="M22 48v6" stroke="#fff"/></g>'
const fruits = [[24, 26, 'cherry'], [52, 26, 'berry'], [38, 50, 'berry'], [60, 52, 'cherry']].map(([x, y, id]) => at(Number(x), Number(y), 24, toppingSvg(String(id)))).join('')
const VARIANTS = [
  { name: 'Plätzchen', icon: pastrySvg('star', icing('M32 46q9-10 18 0t18 0M36 62q7-8 14 0t14 0', '#f78fb8')) },
  { name: 'Geburtstagstorte', icon: pastrySvg('cake', shade(drops) + cakeTop) },
  { name: 'Muffins', icon: pastrySvg('dots', shade('<path d="M20 46C8 44 14 30 26 32 28 16 44 8 52 14 66 8 78 20 76 32 90 32 92 46 80 48q-30 10-60-2z" fill="#f78fb8"/><circle cx="50" cy="12" r="11" fill="#dc2540"/>')) },
  { name: 'Brot und Brezeln', icon: pastrySvg('pretzel') },
  { name: 'Donuts', icon: pastrySvg('ring', `<path d="${RING_ICING}" fill="#f78fb8" fill-rule="evenodd"/>${SPARKS}`) },
  { name: 'Lebkuchen', icon: pastrySvg('man', '<g fill="#3b2a24"><circle cx="43" cy="20" r="3"/><circle cx="57" cy="20" r="3"/></g><path d="M42 27q8 6 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g fill="#e4342a"><circle cx="50" cy="44" r="4"/><circle cx="50" cy="58" r="4"/></g>' + icing('M14 46l8-5M86 46l-8-5M30 84l8-4M70 84l-8-4', '#fff').replace('stroke-width="7"', 'stroke-width="4"')) },
  { name: 'Waffeln', icon: pastrySvg('waffleheart', at(34, 28, 32, ingredientSvg('butter'))) },
  { name: 'Obstkuchen', icon: pastrySvg('tart', '<circle cx="50" cy="50" r="34" fill="#fff6e2"/>' + fruits) },
  { name: 'Kuchen am Stiel', icon: pastrySvg('popbear', '<g fill="#fff"><circle cx="40" cy="34" r="6"/><circle cx="60" cy="34" r="6"/></g><g fill="#2f2320"><circle cx="41" cy="35" r="3"/><circle cx="59" cy="35" r="3"/><ellipse cx="50" cy="46" rx="5" ry="3.500"/></g>') },
  { name: 'Turmtorte', icon: pastrySvg('tower', shade('<path d="M6 66q8 14 15 2 7 16 15 4 7 14 14 2 7 14 14 1 8 12 15-1 8 8 15-8A44 10 0 0 0 80 60L20 60A44 10 0 0 0 6 66zM20 42q6 12 12 3 6 13 12 2 6 11 12 0 6 11 12-1 6 8 12-4Q50 30 20 42zM34 18q5 11 10 2 6 9 11-1 5 9 11-1-16-10-32 0z" fill="#b48ae8"/>')) },
  { name: 'Croissants und Brötchen', icon: pastrySvg('croissant') },
  { name: 'Schokoherz', icon: pastrySvg('lovecake', shade('<path d="M50 74C30 58 22 48 23 36 25 24 42 22 50 36 58 22 75 24 77 36 78 48 70 58 50 74z" fill="#ee3b4b"/>')) },
  { name: 'Windbeutel', icon: pastrySvg('puff', `${creamArt(SHAPES.puff.cream![0]!, 'white', 13)}<g fill="#fff"><circle cx="40" cy="28" r="2.500"/><circle cx="54" cy="24" r="2.500"/><circle cx="66" cy="32" r="2.500"/><circle cx="52" cy="38" r="2.500"/><circle cx="30" cy="42" r="2.500"/><circle cx="76" cy="46" r="2.500"/></g>`) },
  { name: 'Zahlenkuchen', icon: pastrySvg('n3', `<path d="${SHAPES.n3.d}" fill="none" stroke="#f78fb8" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>${[[34, 17], [58, 44], [40, 82]].map(([x, y], i) => at(x! - 13, y! - 27, 26, candleSvg(i))).join('')}`) },
  { name: 'Gugelhupf', icon: pastrySvg('bundt', shade('<path d="M16 50C16 36 22 28 28 25 36 21 41 24 44 28H56C59 24 64 21 72 25 78 28 84 36 84 50 82 62 76 60 74 50 72 66 62 68 59 52 56 72 46 72 42 54 38 66 30 66 27 50 24 60 18 60 16 50z" fill="#6b3a20"/>')) },
  { name: 'Schichttorte', icon: pastrySvg('layercake', SHAPES.layercake.cream!.map((d, i) => creamArt(d, (['pink', 'berry', 'pink'] as const)[i]!, 5)).join('') + [[22, 8], [40, 14], [58, 8]].map(([x, y]) => at(x!, y!, 20, toppingSvg('berry'))).join('')) },
  { name: 'Biskuitrolle', icon: pastrySvg('swissroll', rollFace('pink') + [[42, 14], [58, 14], [74, 14]].map(([x, y]) => at(x!, y!, 18, toppingSvg('blueberry'))).join('')) },
]
const icon = pastrySvg('hearts', shade('<path d="M20 46C8 44 14 30 26 32 28 16 44 8 52 14 66 8 78 20 76 32 90 32 92 46 80 48q-30 10-60-2z" fill="#fff6e2"/><circle cx="50" cy="12" r="11" fill="#dc2540"/><g fill="#5aa2f0"><circle cx="34" cy="38" r="4"/><circle cx="66" cy="38" r="4"/></g><g fill="#5fc96d"><circle cx="50" cy="32" r="4"/></g>'))

type View = 'table' | 'oven' | 'guests'

export const bakery: Game = {
  id: 'bakery',
  name: 'Tapsis Backstube',
  icon,
  levels: VARIANTS.length,
  variants: VARIANTS,

  start(stage, mode, level, onDone) {
    const bake = BAKES[level - 1]!
    const round = createRound(mode, bake)
    const contents: IngredientId[] = []
    let pastries: Pastry[] = []
    const filling: FillingId[] = []
    const { kind } = RECIPES[bake]
    const tools = pickTools(bake)
    /** Wird daraus ein einziges Gebäck, sucht das Kind die Form noch aus. */
    let shape: ShapeId = RECIPES[bake].shapes[0]
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))

    const wall = document.createElement('div')
    wall.innerHTML = room
    document.querySelector('#scene')!.append(wall)

    const root = document.createElement('div')
    root.className = 'bakery'
    root.innerHTML = `<div class="bakery-desk"></div><div class="bakery-world">
        <div class="spot" data-spot="table"></div>
        <div class="spot" data-spot="oven"><div class="bakery-object bakery-oven">${scenes.oven}<div class="shelf"></div>
          <div class="firebox">${`<svg viewBox="0 0 100 100" aria-hidden="true">${flame}</svg>`.repeat(5)}</div><span class="chimney"></span></div></div>
        <div class="spot" data-spot="guests">${round.guests.map((a, i) => `<div class="guest" data-animal="${a}">${guestHead(a, i % 2 ? 'b' : 'a')}</div>`).join('')}</div>
      </div>
      <div class="bakery-rack"></div><div class="bakery-card"></div><div class="bakery-tray"></div>`
    const find = (selector: string) => root.querySelector<HTMLElement>(selector)!
    const world = find('.bakery-world')
    const table = find('[data-spot=table]')
    const card = find('.bakery-card')
    const rack = find('.bakery-rack')
    const tray = find('.bakery-tray')
    const tapsi = buddy('bakery-tapsi', chefHat)
    root.prepend(tapsi)
    /** Tapsi geht bei jedem Handgriff mit. */
    const nod = () => bounce(tapsi.firstElementChild, ['scale(1)', 'scale(1.05, 0.93)'], 300)
    const peek = (share = 0.2) => root.style.setProperty('--peek', String(share))

    const makeButton = (className: string, label: string, html: string, id = '') => {
      const el = document.createElement('button')
      el.className = `baking ${className}`
      el.setAttribute('aria-label', label)
      el.dataset.id = id
      el.innerHTML = html
      return el
    }
    /** Stellt etwas groß auf den Tisch. */
    const show = (el: HTMLElement, thing = '') => {
      el.classList.add('bakery-object')
      el.dataset.thing = thing
      table.replaceChildren(el)
      return el
    }
    /** Gleiches `thing` heißt: derselbe Gegenstand wie vorher, er wächst nur mit. Alles andere klappt um. */
    const picture = (html: string, thing?: string) => {
      const el = document.createElement('div')
      el.innerHTML = html
      return show(el, thing)
    }
    /** Papierklappe: Das Alte legt sich um, dahinter klappt das Neue auf. */
    const turnOver = (old: HTMLElement, from: DOMRect, fresh?: HTMLElement) => {
      if (calm.matches) return
      const r = table.getBoundingClientRect()
      old.classList.add('leaving')
      old.style.cssText = `left:${from.left - r.left}px;top:${from.top - r.top}px;width:${from.width}px;height:${from.height}px`
      table.append(old)
      const flap = { transformOrigin: '50% 92%' }
      old.animate([{ ...flap, transform: 'none' }, { ...flap, transform: 'scaleY(0)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.remove()
      // Nie ganz flach, sonst ginge ein schneller Tipp ins Leere
      fresh?.animate([{ ...flap, transform: 'scaleY(0.2)' }, { ...flap, transform: 'scale(0.98, 1.07)', offset: 0.7 }, { ...flap, transform: 'none' }], { duration: 260, delay: 100, easing: 'ease-out', fill: 'backwards' })
    }
    const fillTray = (...items: HTMLElement[]) => {
      tray.replaceChildren(...items)
      layout()
    }
    const look = (view: View) => {
      root.dataset.view = view
      // Die Wand wandert langsamer als der Tisch, das gibt Tiefe
      wall.style.transform = { table: 'none', oven: 'translateX(-7%)', guests: 'translateY(5%) scale(1.12)' }[view]
    }

    // --- Ablauf

    let phase = -1
    const current = (): Phase | undefined => round.phases[phase]
    /** Was die Hand zeigt, wenn das Kind eine Weile nichts tut */
    let target: () => Element | null | undefined = () => undefined
    const next = () => {
      phase++
      const now = current()
      target = () => undefined
      const old = root.dataset.view === 'table' ? (table.firstElementChild as HTMLElement | null) : null
      const before = old?.getBoundingClientRect()
      // Was schon gebacken ist, fliegt selbst an seinen Platz
      const flying = pastries.some((p) => p.el.isConnected)
      card.replaceChildren()
      if (!now) return
      root.dataset.phase = now.kind
      peek(now.kind === 'slice' || now.kind === 'candles' || now.kind === 'oven' ? 0.62 : undefined)
      if (now.kind === 'mix') mix(now.places, now.tray)
      else if (now.kind === 'cut') cut(now.places, now.tray, now.ordered)
      else if (now.kind === 'work') work(now.move, now.times)
      else if (now.kind === 'oven') heat(now.logs)
      else if (now.kind === 'unmold') unmold()
      else if (now.kind === 'fill') fill(now.places, now.tray)
      else if (now.kind === 'decorate') decorate()
      else if (now.kind === 'candles') candles()
      else if (now.kind === 'slice') slice()
      else serve()
      if (!old || !before || root.dataset.view !== 'table') return
      const fresh = table.firstElementChild as HTMLElement
      // Mit Karte ist weniger Platz als ohne. Schüssel und Teig wachsen in die neue Größe, statt zu springen.
      if (fresh === old || (old.dataset.thing && old.dataset.thing === fresh.dataset.thing)) resizeFrom(fresh, before)
      else turnOver(old, before, flying ? undefined : fresh)
    }

    // --- Karte: ein Platz je Stück, gefüllte bekommen einen Stern. Ab 6 steht die Zahl dabei.

    function drawCard<T extends string>(places: Place<T>[], draw: (id: T) => string, front = '') {
      const place = (p: Place<T>) =>
        `<span class="place${p.got ? ' got' : ''}">${p.got || p.id ? draw((p.got ?? p.id)!) : '<i></i>'}<b><svg viewBox="0 0 100 100" aria-hidden="true">${star}</svg></b></span>`
      const ids = [...new Set(places.map((p) => p.id))]
      card.innerHTML =
        front +
        ids
          .map((id) => {
            const own = places.filter((p) => p.id === id)
            return `<div class="group">${id && mode === 'hard' ? `<strong>${own.length}</strong>` : ''}${own.map(place).join('')}</div>`
          })
          .join('')
      layout()
    }

    /** Zutaten und Formen: antippen oder auf den Tisch ziehen, bis alle Plätze der Karte voll sind. */
    function choose<T extends string>(
      places: Place<T>[], ids: T[], art: (id: T) => string, name: (id: T) => string, draw: () => void, taken: (id: T, el: HTMLElement, from: DOMRect) => void,
      before?: (id: T, el: HTMLElement, dragged: boolean) => boolean,
    ) {
      const buttons = ids.map((id) => {
        const el = makeButton('', name(id), art(id), id)
        onTapOrDrag(el, (from, point) => {
          if (point && !inside(world, point)) return false
          const needed = places.some((p) => !p.got && (!p.id || p.id === id))
          if (needed && before && !before(id, el, !!point)) return true
          if (!take(places, id)) {
            // Davon ist genug da: hüpft zurück, die Karte meldet sich
            play('boing')
            nudge(el)
            nudge(card)
            return false
          }
          draw()
          taken(id, el, from)
          if (isFull(places)) {
            later(() => {
              sparkle(places.length > 1 ? card : table.firstElementChild!, 14)
              cheer(tapsi)
            }, MOVE_MS)
            later(next, MOVE_MS + (places.length > 1 ? LOOK_MS : 300))
          }
          return true
        })
        return el
      })
      draw()
      fillTray(...buttons)
      target = () => {
        const place = places.find((p) => !p.got)
        return place && (buttons.find((b) => b.dataset.id === place.id) ?? buttons[0])
      }
    }

    function mix(places: Place<IngredientId>[], ids: IngredientId[]) {
      look('table')
      const bowl = picture(scenes.bowl(contents), 'bowl')
      const cracked = (el: HTMLElement) => el.classList.contains('cracked')
      onTap(bowl, () => nudge(bowl))
      choose(
        places, ids, (id) => ingredientSvg(id), ingredientName,
        () => drawCard(places, (id) => ingredientSvg(id)),
        (id, el, from) => {
          play('plop')
          ghost('flying', ingredientSvg(id), bowl, from)
          if (cracked(el)) {
            el.classList.remove('cracked')
            el.innerHTML = ingredientSvg(id)
          }
          later(() => {
            contents.push(id)
            bowl.innerHTML = scenes.bowl(contents)
            land(bowl)
            if (id !== 'flour') return nod()
            puff(bowl.querySelector('svg svg:last-of-type')!, 4)
            // Mehlstaub kitzelt in der Nase
            bounce(tapsi.firstElementChild, ['rotate(0)', 'rotate(-9deg) scale(1.03, 0.95)', 'rotate(6deg)', 'rotate(-3deg)'], 600)
          }, MOVE_MS)
        },
        // Eier bekommen erst einen Riss, beim zweiten Tipp landen sie in der Schüssel. Gezogen geht beides auf einmal.
        (id, el, dragged) => {
          if (id !== 'egg' || cracked(el)) return true
          if (dragged) {
            noise('crack')
            return true
          }
          el.classList.add('cracked')
          el.innerHTML = crackedEgg
          noise('crack')
          nudge(el)
          return false
        },
      )
    }

    const isCase = (id: ShapeId) => (CASES as readonly string[]).includes(id)

    function cut(places: Place<ShapeId>[], ids: ShapeId[], ordered: boolean) {
      /** Eine Form für alles: ohne Karte und ohne Plätze auf dem Blech */
      const single = kind === 'bread' || kind === 'cake'
      const art = (id: ShapeId) => (isCase(id) ? caseSvg(id) : kind === 'cookies' ? cutterSvg(id) : kind === 'cake' ? tinSvg(id) : pastrySvg(id))
      const base = picture(kind === 'cake' ? scenes.bowl([], 1, true) : kind === 'bread' ? scenes.work('knead', 1, [], shape) : kind === 'cookies' ? scenes.sheet : scenes.muffinTin, kind === 'cake' ? 'bowl' : kind === 'bread' ? 'dough' : kind === 'cookies' ? 'sheet' : '')
      const slots = document.createElement('div')
      slots.className = kind === 'muffins' && bake !== 'puffs' ? 'slots holes' : 'slots'
      slots.dataset.count = String(places.length)
      slots.innerHTML = '<span></span>'.repeat(places.length)
      if (!single) base.append(slots)
      const front = ordered ? `<span class="orderer guest">${guestHead(round.guests[0]!, 'a')}</span>` : ''
      choose(
        places, ids, art, (id) => SHAPES[id].name,
        () => !single && drawCard(places, (id) => pastrySvg(id), front),
        (id, _, from) => {
          if (single) {
            shape = id
            play('match')
            ghost('flying', art(id), base, from)
            later(() => land(base), MOVE_MS)
            return
          }
          const slot = slots.children[pastries.length]!
          const pastry = createPastry(id)
          pastries.push(pastry)
          noise('whoosh')
          // Erst landet die Form, dann liegt der Teigling da
          ghost('stamp', art(id), slot, from)
          later(() => {
            play('plop')
            slot.append(pastry.el)
            land(pastry.el)
            nod()
          }, MOVE_MS)
        },
      )
    }

    /** Creme oder Obst: in jeden Windbeutel, zwischen die Tortenböden oder auf den Biskuit. */
    function fill(places: Place<FillingId>[], ids: FillingId[]) {
      const puffs = bake === 'puffs'
      const draw = () => (bake === 'layercake' ? scenes.layers(filling) : scenes.rollingUp(0, filling[0]))
      const from = pastries.map((p) => p.el.getBoundingClientRect())
      look('table')
      const base = picture(puffs ? scenes.muffinTin : draw())
      if (puffs) {
        const slots = document.createElement('div')
        slots.className = 'slots'
        slots.dataset.count = String(pastries.length)
        base.append(slots)
        pastries.forEach((p, i) => {
          const slot = document.createElement('span')
          p.el.classList.add('thin')
          slot.append(p.el)
          slots.append(slot)
          fly(p.el, from[i]!)
        })
      }
      let flying = 0
      choose(places, ids, fillingSvg, fillingName, () => {}, (id, _, start) => {
        const p = pastries[puffs ? flying++ : 0]!
        const target = puffs ? p.el.parentElement! : base
        noise('squirt')
        ghost('flying', fillingSvg(id), target, start)
        later(() => {
          play('plop')
          filling.push(id)
          if (puffs) {
            addCream(p, [id])
            p.el.classList.remove('thin')
          } else {
            base.innerHTML = draw()
            if (bake === 'layercake' && filling.length === places.length) addCream(p, filling)
          }
          land(puffs ? p.el : base)
          nod()
        }, MOVE_MS)
      })
    }

    // --- Rühren, kneten, ausrollen, eingießen, formen: jeder Tipp zählt, Wischen zählt mit

    function work(move: Move, times: number) {
      let done = 0
      let angle = 0
      look('table')
      const el = show(makeButton('work', { stir: 'Rühren', knead: 'Kneten', roll: 'Ausrollen', pour: 'Eingießen', shape: 'Formen', marble: 'Marmorieren', rollup: 'Aufrollen' }[move], ''), ({ stir: 'bowl', knead: 'dough', shape: 'dough', roll: 'sheet', pour: '', marble: '', rollup: '' } as const)[move])
      el.dataset.move = move
      const draw = () => {
        el.innerHTML = `${scenes.work(move, done / times, contents, shape, filling[0])}<span class="dust"></span>`
        turn(0)
        peek(PEEK[move](done / times))
      }
      /** Teig weicht dem Finger aus und schwingt nach. Formen und Schüsseln sind hart, da kippt nur die Kelle. */
      const give = (x: number, y: number) => {
        if (move === 'pour') return bounce(el.querySelector('.tip'), ['rotate(0)', 'rotate(-16deg)', 'rotate(5deg)'], 400, { origin: '132px 34px' })
        bounce(el, ['scale(1)', 'scale(1.1, 0.8)', 'scale(0.95, 1.07)', 'scale(1.03, 0.97)', 'scale(0.99, 1.01)'], 500, { origin: `${x}% 90%` })
        if (calm.matches || move === 'rollup') return
        el.insertAdjacentHTML('beforeend', `<span class="dent" style="left:${x}%;top:${y}%"></span>`)
      }
      /** Schneebesen und Nudelholz folgen dem Finger. */
      const turn = (by: number) => {
        angle += by
        const [x, y] = [Math.cos(angle), Math.sin(angle)]
        el.querySelector<SVGElement>('.whisk')?.setAttribute('transform', `translate(${x * 46} ${y * 9})`)
        el.querySelector<SVGElement>('.pin')?.setAttribute('transform', `translate(0 ${y * 52})`)
        el.querySelector<SVGElement>('.swirl')?.setAttribute('transform', `rotate(${(angle * 180) / Math.PI} 100 100)`)
      }
      const act = (dragging: boolean, e?: MouseEvent) => {
        if (done >= times) return
        done++
        draw()
        noise(({ stir: 'stir', knead: 'knead', roll: 'whoosh', pour: 'pour', shape: 'knead', marble: 'stir', rollup: 'whoosh' } as const)[move])
        if (move === 'knead' || move === 'roll') puff(el.querySelector('.dust')!, 3)
        nod()
        const r = el.getBoundingClientRect()
        if (!['stir', 'roll', 'marble'].includes(move)) give(e?.clientX ? ((e.clientX - r.left) / r.width) * 100 : 50, e?.clientY ? ((e.clientY - r.top) / r.height) * 100 : 60)
        else if (!dragging && !calm.matches) spin(performance.now())
        if (done < times) return
        play('ding')
        sparkle(el, 14)
        cheer(tapsi)
        if (move === 'shape') pastries = [createPastry(shape)]
        if (move === 'rollup') {
          const roll = createPastry('swissroll')
          roll.el.classList.remove('raw')
          addCream(roll, filling)
          pastries = [roll]
        }
        later(next, LOOK_MS + 300)
      }
      /** Eine ganze Umdrehung für jeden Tipp */
      const spin = (start: number, last = start) =>
        requestAnimationFrame((now) => {
          turn(((now - last) / 500) * 2 * Math.PI)
          if (now - start < 500 && el.isConnected) spin(start, now)
        })
      let finger: { id: number; x: number; y: number; way: number } | undefined
      el.addEventListener('pointerdown', (e) => {
        // Der neueste Finger gilt, sonst sperrt ein aufliegender Handballen alles
        if (e.button !== 0) return
        finger = { id: e.pointerId, x: e.clientX, y: e.clientY, way: 0 }
        el.setPointerCapture(e.pointerId)
        act(false, e)
      })
      el.addEventListener('pointermove', (e) => {
        if (e.pointerId !== finger?.id) return
        const step = Math.hypot(e.clientX - finger.x, e.clientY - finger.y)
        finger = { ...finger, x: e.clientX, y: e.clientY, way: finger.way + step }
        turn((step / el.offsetWidth) * 5)
        if (finger.way < el.offsetWidth) return
        finger.way = 0
        act(true, e)
      })
      for (const type of ['pointerup', 'pointercancel'] as const)
        el.addEventListener(type, (e) => {
          if (e.pointerId === finger?.id) finger = undefined
        })
      el.addEventListener('click', (e) => {
        if (e.detail === 0) act(false)
      })
      draw()
      fillTray()
      target = () => (done < times ? el : undefined)
    }

    // --- Holzofen: Jedes Scheit macht das Feuer größer und lässt den Teig aufgehen

    function heat(logs: number) {
      let burning = 0
      const shelf = find('.shelf')
      const firebox = find('.firebox')
      // Kuchen kommen als Teig aus der Schüssel direkt in den Ofen
      if (!pastries.length) pastries = [createPastry(shape)]
      if (bake === 'bundt') {
        pastries[0]!.el.classList.add('upside')
        pastries[0]!.el.insertAdjacentHTML('beforeend', `<span class="tin">${bundtTin}</span>`)
      }
      const from = pastries.map((p) => (p.el.isConnected ? p.el : table.firstElementChild!).getBoundingClientRect())
      shelf.append(...pastries.map((p) => p.el))
      const wood = makeButton('', 'Holz nachlegen', log)
      root.style.setProperty('--heat', '0')
      fillTray(wood)
      look('oven')
      pastries.forEach((p, i) => fly(p.el, from[i]!))
      onTapOrDrag(wood, (start, point) => {
        if (burning >= logs || (point && !inside(world, point))) return false
        burning++
        noise('whoosh')
        ghost('flying', log, firebox, start)
        const now = burning
        later(() => {
          root.style.setProperty('--heat', String(now / logs))
          noise('fire')
          noise('crackle')
          lookAt(tapsi, firebox)
          nod()
          puff(find('.chimney'), 3, '225, 225, 235')
          if (now < logs) return
          later(() => {
            play('ding')
            cheer(tapsi)
            for (const [i, p] of pastries.entries()) {
              p.el.classList.remove('raw')
              puff(p.el, 1)
              // Fertig! Eins nach dem anderen hüpft vor Freude
              bounce(p.el, ['scale(1)', 'scale(1.08, 0.86)', 'translateY(-16%) scale(0.96, 1.06)', 'scale(1.06, 0.92)'], 500, { delay: i * 80 })
              // Was das Kind selbst füllt, bleibt noch leer
              if (!round.phases.some((x) => x.kind === 'fill')) addCream(p)
            }
            sparkle(shelf, 18)
            later(next, LOOK_MS)
          }, 700)
        }, MOVE_MS)
        return true
      })
      target = () => (burning < logs ? wood : undefined)
    }

    /** Gugelhupf stürzen: Ein Tipp dreht ihn um, dann hebt sich die Form. */
    function unmold() {
      const cake = pastries[0]!.el
      const from = cake.getBoundingClientRect()
      look('table')
      const el = show(makeButton('unmold', 'Aus der Form stürzen', ''))
      el.append(cake)
      fillTray()
      fly(cake, from)
      const tin = cake.querySelector('.tin')!
      let turned = false
      onTap(el, () => {
        if (turned) return
        turned = true
        cake.classList.remove('upside')
        noise('whoosh')
        later(() => {
          tin.classList.add('off')
          play('boing')
          puff(cake, 4)
          sparkle(cake, 18)
        }, 700)
        later(() => {
          tin.remove()
          next()
        }, 700 + MOVE_MS + LOOK_MS)
      })
      target = () => (turned ? undefined : el)
    }

    // --- Verzieren: Werkzeug wählen, dann aufs Gebäck tippen oder malen. Fertig ist, wenn das Kind es sagt.

    function decorate() {
      look('table')
      let tool = tools[0]!
      let index = 0
      let touched = false
      const board = picture(scenes.plate)
      board.classList.add('board')
      const buttons = tools.map((t) => {
        const el = makeButton('tool', t.name, t.svg, t.id)
        onTapOrDrag(el, (_, point) => {
          tool = t
          play('tap')
          mark()
          // Direkt aufs Gebäck gezogen wirkt wie ein Tipp an dieser Stelle
          const p = pastries[index]!
          if (point && !waiting && inside(p.el, point)) {
            const before = snapshot(p)
            if (apply(p, t, local(p, point.x, point.y))) remember(before)
          }
          return true
        })
        return el
      })
      const mark = () => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === tool.id)))
      const done = makeButton('round ready', 'Fertig verziert', `<svg viewBox="0 0 100 100" aria-hidden="true">${tapsiFace}</svg>`)
      let waiting = false
      let history: (() => void)[] = []
      const back = makeButton('round undo', 'Rückgängig', undo)
      const remember = (before: () => void) => {
        history = [...history, before].slice(-MAX_UNDO)
        back.hidden = false
        doubt()
      }
      onTap(back, () => {
        if (waiting) return
        doubt()
        // Ein Strich, den ein anderer Finger gerade zieht, endet damit
        finger = undefined
        history.pop()?.()
        back.hidden = !history.length
        noise('whoosh')
        nudge(pastries[index]!.el)
      })
      let finger: { id: number; start: Point; points: Point[]; x: number; y: number; moved: boolean; top?: HTMLElement; before?: () => void } | undefined
      // Beim ersten Tipp auf Fertig zeigt sich das Gebäck noch einmal
      const doubt = askTwice(done, later, () => nudge(pastries[index]!.el), () => {
        back.hidden = true
        waiting = done.disabled = true
        const p = pastries[index]!
        play('match')
        sparkle(p.el, 20)
        nudge(done)
        later(() => {
          index++
          // Das letzte Stück bleibt liegen, von dort geht es gleich weiter
          if (index >= pastries.length) {
            done.remove()
            back.remove()
            return next()
          }
          const from = p.el.getBoundingClientRect()
          rack.append(p.el)
          fly(p.el, from)
          bring()
        }, LOOK_MS)
      })

      const local = (p: Pastry, x: number, y: number): Point => {
        const r = p.el.getBoundingClientRect()
        return [((x - r.left) / r.width) * 100, ((y - r.top) / r.height) * 100]
      }
      /** `false`, wenn nichts mehr daraufpasst */
      const apply = (p: Pastry, t: Tool, point: Point): boolean => {
        touched = true
        // Knapp daneben oder aufs Papierförmchen getippt landet es trotzdem auf dem Teig
        point = pullToDough(p, point)
        if (t.kind === 'icing') {
          pour(p, t, point)
          noise('squirt')
        } else if (t.kind === 'sprinkle') {
          sprinkle(p, t, point)
          noise('shake')
        } else if (t.kind === 'knife') {
          stroke(p, t, [[point[0] - 13, point[1] + 7], [point[0] + 13, point[1] - 7]])
          noise('scratch')
        } else if (putTopping(p, t, point)) play('plop')
        else {
          play('boing')
          return false
        }
        return true
      }

      const listen = (p: Pastry) => {
        // Ein Fingerstrich ist ein Schritt, egal wie lang er ist
        const changed = () => {
          if (finger?.before) remember(finger.before)
          if (finger) finger.before = undefined
        }
        const active = () => pastries[index] === p && !waiting && current()?.kind === 'decorate'
        p.el.addEventListener('pointerdown', (e) => {
          // Der neueste Finger gilt, sonst sperrt ein aufliegender Handballen alles
          if (!active() || e.button !== 0) return
          const start = local(p, e.clientX, e.clientY)
          finger = { id: e.pointerId, start, points: [start], x: e.clientX, y: e.clientY, moved: false, before: snapshot(p) }
          finger.top = (e.target as Element).closest<HTMLElement>('.topping') ?? undefined
          p.el.setPointerCapture(e.pointerId)
          if (finger.top || tool.kind !== 'topping') return
          if (!apply(p, tool, start)) return void (finger.before = undefined)
          changed()
          finger.top = p.el.querySelector<HTMLElement>('.topping:last-of-type') ?? undefined
        })
        p.el.addEventListener('pointermove', (e) => {
          if (e.pointerId !== finger?.id || !active()) return
          if (!finger.moved && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) < PAINT_START) return
          const point = local(p, e.clientX, e.clientY)
          const first = !finger.moved
          finger.moved = touched = true
          changed()
          if (finger.top) return moveTopping(finger.top, pullToDough(p, point))
          if (tool.kind === 'topping') return
          if (tool.kind === 'sprinkle') {
            const [x, y] = finger.points[0]!
            if (!first && Math.hypot(point[0] - x, point[1] - y) < 9) return
            finger.points = [point]
            if (!first && !onDough(p, point)) return
            apply(p, tool, point)
            return
          }
          if (first) noise(tool.kind === 'knife' ? 'scratch' : 'squirt')
          // shortcut: sehr lange Striche werden geteilt, sonst zeichnet jede Bewegung hunderte Punkte neu
          if (finger.points.length > 150) finger.points = finger.points.slice(-2)
          finger.points.push(point)
          stroke(p, tool, finger.points)
        })
        p.el.addEventListener('pointerup', (e) => {
          if (e.pointerId !== finger?.id) return
          // Glasur und Streusel wirken auch auf Aufgesetztem
          if (active() && !finger.moved && tool.kind !== 'topping' && apply(p, tool, finger.start)) changed()
          finger = undefined
        })
        p.el.addEventListener('pointercancel', (e) => {
          if (e.pointerId === finger?.id) finger = undefined
        })
      }

      const bring = () => {
        const p = pastries[index]!
        const from = p.el.isConnected ? p.el.getBoundingClientRect() : undefined
        waiting = done.disabled = false
        touched = false
        history = []
        back.hidden = true
        board.append(p.el)
        if (from) fly(p.el, from)
      }

      pastries.forEach(listen)
      mark()
      fillTray(...buttons)
      root.append(back, done)
      bring()
      target = () => (touched ? done : pastries[index]!.el)
    }

    // --- Torte: jeder Tipp pustet die nächste brennende Kerze aus

    function candles() {
      const cake = pastries[0]!.el
      const el = makeButton('blow', 'Kerze auspusten', '')
      el.append(cake)
      const spots = bake === 'numbercake' ? candleSpots(pastries[0]!, Number(shape[1])) : undefined
      const count = spots?.length ?? LEVELS[mode].candles
      const step = Math.min(17, 76 / count)
      const place = (i: number) => (spots ? `left:${spots[i]![0]}%;top:${spots[i]![1]}%` : `left:${50 + (i - (count - 1) / 2) * step}%`)
      el.classList.toggle('spread', !!spots)
      el.insertAdjacentHTML('beforeend', Array.from({ length: count }, (_, i) => `<span class="candle" style="${place(i)};animation-delay:${i * 0.12}s">${candleSvg(i)}</span>`).join(''))
      find('.board').append(el)
      fillTray()
      play('hello')
      const lit = () => [...el.querySelectorAll('.candle:not(.out)')]
      onTap(el, (e) => {
        const far = (c: Element) => {
          const r = c.getBoundingClientRect()
          return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
        }
        const [candle] = lit().sort((a, b) => far(a) - far(b))
        if (!candle) return
        candle.classList.add('out')
        noise('whoosh')
        puff(candle, 3, '150, 150, 165')
        if (lit().length) return
        play('done')
        for (const [i, c] of [...el.querySelectorAll('.candle')].entries()) later(() => sparkle(c, 12), i * 120)
        later(next, 1600)
      })
      target = () => (lit().length ? el : undefined)
    }

    // --- Anschneiden: Ein Tipp zeigt, was innen steckt. Das Stück bekommt Tapsi, der Kuchen bleibt für die Gäste ganz.

    function slice() {
      const p = pastries[0]!
      const el = makeButton('blow', 'Anschneiden', '')
      el.append(p.el)
      el.insertAdjacentHTML('beforeend', `<span class="knife">${knifeSvg}</span>`)
      find('.board').append(el)
      fillTray()
      play('hello')
      const knife = el.querySelector('.knife')!
      const piece = document.createElement('span')
      piece.className = 'slice'
      piece.innerHTML = sliceSvg(p.shape, p.filling, p.icing)
      let cut = false
      onTap(el, () => {
        if (cut) return
        cut = true
        knife.classList.add('chop')
        noise('scratch')
        later(() => {
          knife.remove()
          el.append(piece)
          play('match')
          sparkle(piece, 18)
        }, 450)
        later(() => {
          const from = piece.getBoundingClientRect()
          piece.remove()
          noise('whoosh')
          ghost('bite', piece.innerHTML, tapsi, from)
        }, 450 + SLICE_MS)
        later(() => {
          noise('munch')
          tapsi.classList.add('chewing')
        }, 450 + SLICE_MS + MOVE_MS)
        later(() => {
          tapsi.classList.remove('chewing')
          cheer(tapsi, true)
        }, 450 + SLICE_MS + 2 * MOVE_MS)
        later(next, 450 + SLICE_MS + 2 * MOVE_MS + 500)
      })
      target = () => (cut ? undefined : el)
    }

    // --- Verteilen: Das Kind bestimmt, wann welches Stück weg ist

    function serve() {
      const whole = pastries.length > 1 ? undefined : pastries[0]!
      const from = pastries.map((p) => p.el.getBoundingClientRect())
      // Eins für alle: Jeder bekommt es ganz, nur klein. Abgeschnittene Streifen sähen nicht mehr nach dem eigenen Werk aus.
      const pieces = whole ? round.guests.map(() => copy(whole)) : pastries.map((p) => p.el)
      const buttons = pieces.map((piece) => {
        const el = makeButton('piece', 'Stück verschenken', '')
        el.append(piece)
        return el
      })
      fillTray(...buttons)
      look('guests')
      buttons.forEach((b, i) => fly(b, from[i] ?? from[0]!))
      later(() => play('hello'), MOVE_MS)
      target = banquet(
        root,
        [...root.querySelectorAll<HTMLElement>('[data-spot=guests] .guest')],
        buttons,
        (guest, i, last) => {
          const p = whole ?? pastries[i]!
          return {
            mood: moodFor(guest.dataset.animal as AnimalId, flavors(p)),
            color: p.icing,
            rush: p.handfuls >= SUGAR_RUSH,
            burp: p.el.querySelectorAll('.topping').length >= BIG_PIECE || (!!whole && last),
            mess: p.icing ?? CRUMBS,
          }
        },
        later,
        () => onDone(round.guests),
      ).next
    }

    // --- Größen: Alles richtet sich nach dem Platz, so passt es auf iPad und Smartphone

    const layout = () => {
      const w = stage.clientWidth
      const h = stage.clientHeight
      const phone = isPhone()
      const wide = w > h
      const gap = phone ? 6 : 12
      const touch = phone ? 60 : 106
      const px = (name: string, value: number) => root.style.setProperty(`--${name}`, `${Math.floor(value)}px`)
      const serving = current()?.kind === 'serve'

      // Tablett: so wenige Reihen, dass die Tippflächen gerade noch groß genug sind
      const n = tray.children.length
      const most = serving ? (phone ? Math.min(130, h * 0.32) : 230) : phone ? Math.max(48, Math.min(74, h * 0.16)) : 124
      let rows = serving && !wide && n > 2 ? 1 : 0 // hochkant ist Platz für zwei Reihen mit großen Stücken
      let size = 0
      do {
        rows++
        size = Math.min(most, (w - 3 * gap) / Math.ceil(n / rows) - gap)
      } while (n && size < (phone ? 48 : 106) && rows < 4)
      const trayHeight = n ? rows * (size + gap) + 2 * gap : gap

      // Quer liegen Karte oder Knopf neben dem Gebäck, hochkant darüber
      const top = wide ? 0 : touch + gap
      const free = h - trayHeight - top - gap
      // Hochkant braucht die Karte Platz über dem Tisch
      const carded = card.children.length > 0
      const object = Math.min(free * (wide || !carded ? 0.98 : 0.74), wide ? (carded ? w * 0.58 : w - 2 * (touch + gap)) : w * 0.98)
      const box = wide ? { w: w - object - 3 * gap, h: free - gap } : { w, h: top + free - object }
      // Karte: jede Zutat in eigenen Zeilen, so breit, dass die Bilder am größten werden
      const groups = [...card.children].map((g) => (g.className === 'group' ? g.children.length : 1))
      let cell = 0
      let columns = 0
      // Umbrechen nur, wenn die Bilder dadurch deutlich größer werden: Eine Zeile zählt sich leichter
      for (let c = Math.max(0, ...groups); c > 0; c--) {
        const fit = Math.min((box.w - 2 * gap) / c, (box.h - 2 * gap) / groups.reduce((sum, n) => sum + Math.ceil(n / c), 0), phone ? 64 : 96)
        if (fit > cell * 1.6) [cell, columns] = [fit, c]
      }
      px('cell', cell - 4)
      px('card', columns * (Math.floor(cell) - 4) + 2 * gap)
      // Tapsi steht links neben dem Werk, quer unter der Karte. Ist dort kein Platz für ihn, schaut er nicht zu.
      const below = cell && wide ? groups.reduce((sum, n) => sum + Math.ceil(n / columns), 0) * cell + 2 * gap : 0
      const chef = wide ? Math.min((w - object) / (carded ? 1 : 2), (h - trayHeight - object * 0.2 - below) / 1.34, h * 0.3) : Math.min(w * 0.28, h * 0.2)
      px('chef', chef < 50 ? 0 : chef)
      px('g', gap)
      px('tap', size)
      px('tray', Math.ceil(n / rows) * (size + gap) + 3 * gap)
      px('tray-height', trayHeight)
      px('top', top)
      px('object', object)
      px('touch', touch)
      px('head', Math.min((w / round.guests.length) * 0.82, (h - trayHeight) * 0.7, 250))
      root.classList.toggle('wide', wide)
      root.classList.toggle('carded', carded)
    }
    onTap(find('.bakery-oven'), () => {
      nudge(find('.bakery-oven'))
      puff(find('.chimney'), 2, '225, 225, 235')
    })
    const resize = new ResizeObserver(layout)
    resize.observe(stage)
    wakeGuests(root)
    const stopHints = hints(root, () => HINT_AFTER_S[phase < 2 ? 'first' : 'later'], () => target())

    stage.append(root)
    next()

    return () => {
      timers.forEach((t) => clearTimeout(t))
      stopHints()
      resize.disconnect()
      wall.remove()
    }
  },
}
