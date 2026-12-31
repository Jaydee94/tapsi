import './bakery.css'
import { tapsiFace, type AnimalId } from '../../art/animals.ts'
import {
  BREAD_TOOLS, candleSvg, caseSvg, crackedEgg, cutterSvg, ICING_TOOLS, ingredientName, ingredientSvg, log, pastrySvg, room, SHAPES, type Tool,
} from '../../art/bakery.ts'
import { star, undo } from '../../art/icons.ts'
import { shade } from '../../art/shade.ts'
import { noise, play } from '../../audio.ts'
import { calm, fly, MOVE_MS, puff, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag } from '../../tap.ts'
import { feed, flame, ghost, guestHead, hints, inside, nudge, react, REACT_MS, wakeGuests } from '../common.ts'
import type { Game } from '../types.ts'
import { BAKES, CASES, createRound, isFull, moodFor, take, type IngredientId, type Move, type Phase, type Place, type ShapeId } from './logic.ts'
import { coat, createPastry, flavors, moveTopping, putTopping, slice, snapshot, sprinkle, stroke, type Pastry, type Point } from './pastry.ts'
import * as scenes from './scenes.ts'

/** Kurz das Ergebnis eines Schritts ansehen, bevor es weitergeht */
const LOOK_MS = 700
/** So viele gestreute Portionen (ein Wisch sind etwa 8) machen einen Zuckerrausch, so viel Deko einen Rülpser */
const SUGAR_RUSH = 20
const BIG_PIECE = 5
const CRUMBS = '#c98a4c'
/** Erst ab diesem Weg in Pixeln ist es Malen statt Tippen. */
const PAINT_START = 14
/** So viele Schritte lassen sich beim Verzieren zurücknehmen. Jeder ist ein Bild und kostet gut 1 MB. */
const MAX_UNDO = 8
/** Der zweite Tipp auf Fertig zählt erst nach kurzer Pause, sonst reicht ein versehentlicher Doppeltipp. */
const SURE_MS = { from: 350, to: 5000 }
const HINT_AFTER_S = { first: 2, later: 6 }

const at = (x: number, y: number, size: number, svg: string) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" `)
const cakeTop = [0, 1, 2].map((i) => at(24 + i * 17, 2, 36, candleSvg(i))).join('')
const drops = '<path d="M8 40A42 14 0 0 1 92 40V50q-5 12-10 0-6 16-14 4-8 14-16 2-9 14-17-1-8 12-14-3-7 10-13-2z" fill="#f78fb8"/>'
const icing = (d: string, color: string) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
const VARIANTS = [
  { name: 'Plätzchen', icon: pastrySvg('star', icing('M32 46q9-10 18 0t18 0M36 62q7-8 14 0t14 0', '#f78fb8')) },
  { name: 'Geburtstagstorte', icon: pastrySvg('cake', shade(drops) + cakeTop) },
  { name: 'Muffins', icon: pastrySvg('dots', shade('<path d="M20 46C8 44 14 30 26 32 28 16 44 8 52 14 66 8 78 20 76 32 90 32 92 46 80 48q-30 10-60-2z" fill="#f78fb8"/><circle cx="50" cy="12" r="11" fill="#dc2540"/>')) },
  { name: 'Brot und Brezeln', icon: pastrySvg('pretzel') },
]
const icon = pastrySvg('hearts', shade('<path d="M20 46C8 44 14 30 26 32 28 16 44 8 52 14 66 8 78 20 76 32 90 32 92 46 80 48q-30 10-60-2z" fill="#fff6e2"/><circle cx="50" cy="12" r="11" fill="#dc2540"/><g fill="#5aa2f0"><circle cx="34" cy="38" r="4"/><circle cx="66" cy="38" r="4"/></g><g fill="#5fc96d"><circle cx="50" cy="32" r="4"/></g>'))

type View = 'table' | 'oven' | 'guests'

export const bakery: Game = {
  id: 'bakery',
  name: 'Tapsis Backstube',
  icon,
  levels: VARIANTS.length,
  variants: VARIANTS,

  start(stage, age, level, onDone) {
    const bake = BAKES[level - 1]!
    const round = createRound(age, bake)
    const contents: IngredientId[] = []
    let pastries: Pastry[] = []
    let shape: ShapeId = 'cake'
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

    const makeButton = (className: string, label: string, html: string, id = '') => {
      const el = document.createElement('button')
      el.className = `baking ${className}`
      el.setAttribute('aria-label', label)
      el.dataset.id = id
      el.innerHTML = html
      return el
    }
    /** Stellt etwas groß auf den Tisch. */
    const show = (el: HTMLElement) => {
      el.classList.add('bakery-object')
      table.replaceChildren(el)
      return el
    }
    const picture = (html: string) => {
      const el = document.createElement('div')
      el.innerHTML = html
      return show(el)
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
      card.replaceChildren()
      if (!now) return
      root.dataset.phase = now.kind
      if (now.kind === 'mix') mix(now.places, now.tray)
      else if (now.kind === 'cut') cut(now.places, now.tray, now.ordered)
      else if (now.kind === 'work') work(now.move, now.times)
      else if (now.kind === 'oven') heat(now.logs)
      else if (now.kind === 'decorate') decorate()
      else if (now.kind === 'candles') candles()
      else serve()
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
            return `<div class="group">${id && age === 6 ? `<strong>${own.length}</strong>` : ''}${own.map(place).join('')}</div>`
          })
          .join('')
      layout()
    }

    /** Zutaten und Formen: antippen oder auf den Tisch ziehen, bis alle Plätze der Karte voll sind. */
    function choose<T extends string>(
      places: Place<T>[], ids: T[], art: (id: T) => string, name: (id: T) => string, draw: () => void, taken: (id: T, el: HTMLElement, from: DOMRect) => void,
      before?: (id: T, el: HTMLElement) => boolean,
    ) {
      const buttons = ids.map((id) => {
        const el = makeButton('', name(id), art(id), id)
        onTapOrDrag(el, (from, point) => {
          if (point && !inside(world, point)) return false
          const needed = places.some((p) => !p.got && (!p.id || p.id === id))
          if (needed && before && !before(id, el)) return true
          if (!take(places, id)) {
            // Davon ist genug da: hüpft zurück, die Karte meldet sich
            play('boing')
            nudge(el)
            nudge(card)
            return false
          }
          draw()
          taken(id, el, from)
          if (isFull(places)) later(next, MOVE_MS + LOOK_MS)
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
      const bowl = picture(scenes.bowl(contents))
      const cracked = (el: HTMLElement) => el.classList.contains('cracked')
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
            if (id === 'flour') puff(bowl.querySelector('svg svg:last-of-type')!, 4)
            else sparkle(bowl, 6)
          }, MOVE_MS)
        },
        // Eier bekommen erst einen Riss, beim zweiten Tipp landen sie in der Schüssel
        (id, el) => {
          if (id !== 'egg' || age === 3 || cracked(el)) return true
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
      const art = (id: ShapeId) => (bake === 'bread' ? pastrySvg(id) : isCase(id) ? caseSvg(id) : cutterSvg(id))
      const base = picture(bake === 'bread' ? scenes.work('knead', 1, [], 'loaf') : bake === 'cookies' ? scenes.sheet : scenes.muffinTin)
      const slots = document.createElement('div')
      slots.className = bake === 'muffins' ? 'slots holes' : 'slots'
      slots.dataset.count = String(places.length)
      slots.innerHTML = '<span></span>'.repeat(places.length)
      if (bake !== 'bread') base.append(slots)
      const front = ordered ? `<span class="orderer guest">${guestHead(round.guests[0]!, 'a')}</span>` : ''
      choose(
        places, ids, art, (id) => SHAPES[id].name,
        () => bake !== 'bread' && drawCard(places, (id) => pastrySvg(id), front),
        (id, _, from) => {
          if (bake === 'bread') {
            shape = id
            play('match')
            nudge(base)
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
            sparkle(slot, 8)
          }, MOVE_MS)
        },
      )
    }

    // --- Rühren, kneten, ausrollen, eingießen, formen: jeder Tipp zählt, Wischen zählt mit

    function work(move: Move, times: number) {
      let done = 0
      let angle = 0
      look('table')
      const el = show(makeButton('work', { stir: 'Rühren', knead: 'Kneten', roll: 'Ausrollen', pour: 'Eingießen', shape: 'Formen' }[move], ''))
      el.dataset.move = move
      const draw = () => {
        el.innerHTML = `${scenes.work(move, done / times, contents, shape)}<span class="dust"></span>`
        turn(0)
      }
      /** Schneebesen und Nudelholz folgen dem Finger. */
      const turn = (by: number) => {
        angle += by
        const [x, y] = [Math.cos(angle), Math.sin(angle)]
        el.querySelector<SVGElement>('.whisk')?.setAttribute('transform', `translate(${x * 46} ${y * 9})`)
        el.querySelector<SVGElement>('.pin')?.setAttribute('transform', `translate(0 ${y * 52})`)
      }
      const act = (dragging: boolean) => {
        if (done >= times) return
        done++
        draw()
        noise(({ stir: 'stir', knead: 'knead', roll: 'whoosh', pour: 'pour', shape: 'knead' } as const)[move])
        if (move === 'knead' || move === 'roll') puff(el.querySelector('.dust')!, 3)
        if (move !== 'stir' && move !== 'roll') nudge(el)
        else if (!dragging && !calm.matches) spin(performance.now())
        if (done < times) return
        play('ding')
        sparkle(el, 14)
        if (move === 'pour' || move === 'shape') pastries = [createPastry(move === 'pour' ? 'cake' : shape)]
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
        if (finger || e.button !== 0) return
        finger = { id: e.pointerId, x: e.clientX, y: e.clientY, way: 0 }
        el.setPointerCapture(e.pointerId)
        act(false)
      })
      el.addEventListener('pointermove', (e) => {
        if (e.pointerId !== finger?.id) return
        const step = Math.hypot(e.clientX - finger.x, e.clientY - finger.y)
        finger = { ...finger, x: e.clientX, y: e.clientY, way: finger.way + step }
        turn((step / el.offsetWidth) * 5)
        if (finger.way < el.offsetWidth) return
        finger.way = 0
        act(true)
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
      const from = pastries.map((p) => (p.el.isConnected ? p.el : table).getBoundingClientRect())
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
          sparkle(firebox, 8)
          puff(find('.chimney'), 3, '225, 225, 235')
          if (now < logs) return
          later(() => {
            play('ding')
            pastries.forEach((p) => p.el.classList.remove('raw'))
            sparkle(shelf, 18)
            later(next, LOOK_MS + 500)
          }, 900)
        }, MOVE_MS)
        return true
      })
      target = () => (burning < logs ? wood : undefined)
    }

    // --- Verzieren: Werkzeug wählen, dann aufs Gebäck tippen oder malen. Fertig ist, wenn das Kind es sagt.

    function decorate() {
      look('table')
      const tools = bake === 'bread' ? BREAD_TOOLS : ICING_TOOLS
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
        history.pop()?.()
        back.hidden = !history.length
        noise('whoosh')
        nudge(pastries[index]!.el)
      })
      /** Seit wann der Knopf Fertig auf den zweiten Tipp wartet */
      let sure = 0
      const doubt = () => {
        sure = 0
        done.classList.remove('sure')
      }

      const local = (p: Pastry, x: number, y: number): Point => {
        const r = p.el.getBoundingClientRect()
        return [((x - r.left) / r.width) * 100, ((y - r.top) / r.height) * 100]
      }
      /** `false`, wenn nichts mehr daraufpasst */
      const apply = (p: Pastry, t: Tool, point: Point): boolean => {
        touched = true
        if (t.kind === 'icing') {
          coat(p, t)
          noise('squirt')
          sparkle(p.el, 8)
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
        let finger: { id: number; start: Point; points: Point[]; x: number; y: number; moved: boolean; top?: HTMLElement; before?: () => void } | undefined
        // Ein Fingerstrich ist ein Schritt, egal wie lang er ist
        const changed = () => {
          if (finger?.before) remember(finger.before)
          if (finger) finger.before = undefined
        }
        const active = () => pastries[index] === p && !waiting && current()?.kind === 'decorate'
        p.el.addEventListener('pointerdown', (e) => {
          if (finger || !active() || e.button !== 0) return
          const start = local(p, e.clientX, e.clientY)
          finger = { id: e.pointerId, start, points: [start], x: e.clientX, y: e.clientY, moved: false, before: snapshot(p) }
          finger.top = (e.target as Element).closest<HTMLElement>('.topping') ?? undefined
          p.el.setPointerCapture(e.pointerId)
          if (finger.top || tool.kind !== 'topping') return
          if (apply(p, tool, start)) changed()
          finger.top = p.el.querySelector<HTMLElement>('.topping:last-of-type') ?? undefined
        })
        p.el.addEventListener('pointermove', (e) => {
          if (e.pointerId !== finger?.id || !active()) return
          if (!finger.moved && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) < PAINT_START) return
          const point = local(p, e.clientX, e.clientY)
          const first = !finger.moved
          finger.moved = touched = true
          changed()
          if (finger.top) return moveTopping(finger.top, point)
          if (tool.kind === 'sprinkle') {
            const [x, y] = finger.points[0]!
            if (!first && Math.hypot(point[0] - x, point[1] - y) < 9) return
            finger.points = [point]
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
          if (active() && !finger.moved && !finger.top && apply(p, tool, finger.start)) changed()
          finger = undefined
        })
        p.el.addEventListener('pointercancel', () => (finger = undefined))
      }

      const bring = () => {
        const p = pastries[index]!
        const from = p.el.isConnected ? p.el.getBoundingClientRect() : undefined
        waiting = false
        touched = false
        history = []
        back.hidden = true
        board.append(p.el)
        if (from) fly(p.el, from)
      }
      onTap(done, () => {
        if (waiting) return
        const age = Date.now() - sure
        if (sure && age < SURE_MS.from) return
        if (!sure || age > SURE_MS.to) {
          // Erster Tipp: Tapsi fragt nach, das Gebäck zeigt sich noch einmal
          sure = Date.now()
          done.classList.add('sure')
          play('hello')
          nudge(pastries[index]!.el)
          const asked = sure
          later(() => asked === sure && doubt(), SURE_MS.to)
          return
        }
        doubt()
        back.hidden = true
        waiting = true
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

      pastries.forEach(listen)
      mark()
      fillTray(...buttons)
      root.append(back, done)
      bring()
      target = () => (touched ? done : pastries[index]!.el)
    }

    // --- Torte: so viele Kerzen wie das Alter, jeder Tipp pustet eine aus

    function candles() {
      const cake = pastries[0]!.el
      const el = makeButton('blow', 'Kerze auspusten', '')
      el.append(cake)
      const step = Math.min(17, 76 / age)
      el.insertAdjacentHTML('beforeend', Array.from({ length: age }, (_, i) => `<span class="candle" style="left:${50 + (i - (age - 1) / 2) * step}%;animation-delay:${i * 0.12}s">${candleSvg(i)}</span>`).join(''))
      find('.board').append(el)
      fillTray()
      play('hello')
      const lit = () => el.querySelector('.candle:not(.out)')
      onTap(el, () => {
        const candle = lit()
        if (!candle) return
        candle.classList.add('out')
        noise('whoosh')
        puff(candle, 3, '150, 150, 165')
        if (lit()) return
        play('done')
        for (const [i, c] of [...el.querySelectorAll('.candle')].entries()) later(() => sparkle(c, 12), i * 120)
        later(next, 1600)
      })
      target = () => (lit() ? el : undefined)
    }

    // --- Verteilen: Das Kind bestimmt, wann welches Stück weg ist

    function serve() {
      const whole = pastries.length > 1 ? undefined : pastries[0]!
      const from = pastries.map((p) => p.el.getBoundingClientRect())
      const pieces = whole ? slice(whole, round.guests.length) : pastries.map((p) => p.el)
      const hungry = [...root.querySelectorAll<HTMLElement>('[data-spot=guests] .guest')]
      const buttons = pieces.map((piece, i) => {
        const el = makeButton('piece', 'Stück verschenken', '')
        el.append(piece)
        onTapOrDrag(el, (start, point) => {
          const guest = hungry.find((g) => !point || inside(g, point))
          if (!guest || !piece.isConnected || !el.contains(piece)) return false
          hungry.splice(hungry.indexOf(guest), 1)
          el.classList.add('given')
          noise('whoosh')
          feed(guest, piece, start)
          later(() => eat(guest, whole ?? pastries[i]!), MOVE_MS)
          return true
        })
        return el
      })
      fillTray(...buttons)
      look('guests')
      buttons.forEach((b, i) => fly(b, from[i] ?? from[0]!))
      later(() => play('hello'), MOVE_MS)
      target = () => (hungry.length ? tray.querySelector('.piece:not(.given)') : root.querySelector('.smear'))

      let full = 0
      let over = false
      /** Schluss ist erst, wenn alle satt sind und jedes Gesicht sauber ist. */
      const finish = () => {
        if (over || full < pieces.length || root.querySelector('.smear')) return
        over = true
        later(onDone, LOOK_MS)
      }
      const eat = (guest: HTMLElement, p: Pastry) => {
        const last = !hungry.length
        const used = flavors(p)
        react(
          guest,
          {
            mood: moodFor(guest.dataset.animal as AnimalId, used),
            color: p.icing,
            rush: p.handfuls >= SUGAR_RUSH,
            burp: p.el.querySelectorAll('.topping').length >= BIG_PIECE || (!!whole && last),
            mess: p.icing ?? CRUMBS,
            wiped: finish,
          },
          later,
        )
        later(() => {
          full++
          finish()
        }, REACT_MS)
      }
    }

    // --- Größen: Alles richtet sich nach dem Platz, so passt es auf iPad und Smartphone

    const layout = () => {
      const w = stage.clientWidth
      const h = stage.clientHeight
      const phone = Math.min(w, h) < 500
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
      const object = Math.min(free * (wide || !card.children.length ? 0.98 : 0.74), wide ? w - 2 * (touch + gap) : w * 0.98)
      const box = wide ? { w: w - object - 3 * gap, h: free - gap } : { w, h: top + free - object }
      // Karte: jede Zutat in eigenen Zeilen, so breit, dass die Bilder am größten werden
      const groups = [...card.children].map((g) => (g.className === 'group' ? g.children.length : 1))
      let cell = 0
      let columns = 0
      // Umbrechen nur, wenn die Bilder dadurch deutlich größer werden: Eine Zeile zählt sich leichter
      for (let c = Math.max(0, ...groups); c > 0; c--) {
        const fit = Math.min((box.w - 2 * gap) / c, (box.h - 2 * gap) / groups.reduce((sum, n) => sum + Math.ceil(n / c), 0), phone ? 64 : 96)
        if (fit > cell * 1.25) [cell, columns] = [fit, c]
      }
      px('cell', cell - 4)
      px('card', columns * (Math.floor(cell) - 4) + 2 * gap)
      px('g', gap)
      px('tap', size)
      px('tray', Math.ceil(n / rows) * (size + gap) + 3 * gap)
      px('tray-height', trayHeight)
      px('top', top)
      px('object', object)
      px('touch', touch)
      px('head', Math.min((w / round.guests.length) * 0.82, (h - trayHeight) * 0.7, 250))
      root.classList.toggle('wide', wide)
    }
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
