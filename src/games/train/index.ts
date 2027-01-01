import './train.css'
import { animalName, animalSvg, type AnimalId, type Variant } from '../../art/animals.ts'
import { frame, url } from '../../art/paper.ts'
import { toy } from '../../art/scene.ts'
import { noise, play } from '../../audio.ts'
import { burst, calm, fly, MOVE_MS, puff, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag, settle } from '../../tap.ts'
import { float, heart, hints, nudge, wakeGuests } from '../common.ts'
import type { Game } from '../types.ts'
import { beam, bubble, C, coupling, fountain, glow, LOCOS, locos, sheepRun, snow, station, tunnel, turnout, wagon, whale, type Loco } from './art.ts'
import { LANDS, paintPlace, recolor, TIMES, type Land } from './land.ts'
import { measure, plan, route, type Size } from './layout.ts'
import { arrival, createTrips, flipped, misset, PIECES, switches, type Piece } from './logic.ts'
import { arrows, curve, straight, tracks, walk, type P, type Seg, type Spot } from './rails.ts'

const HINT_AFTER_S = 6
const ENTER_MS = 1500
/** Über die Karte, bis der Zug rechts verschwunden ist */
const MAP_MS = 2800
/** Unterwegs in Großaufnahme: zum Ziel mit Überraschung, anderswohin kürzer */
const RIDE_MS = { goal: 6000, other: 3000 }
const TUNNEL_MS = 1700
const PARTY_MS = 2800
/** Bis die Bewohner des falschen Ortes lange genug gestaunt haben */
const STARE_MS = 900
const LOCO_NAMES: Record<Loco, string> = { dampf: 'Dampflok', diesel: 'Diesellok', schnell: 'Schnellzug', holz: 'Holzeisenbahn' }
const PIECE_NAMES: Record<Piece, string> = { level: 'Gerades Gleis', up: 'Gleis nach oben', down: 'Gleis nach unten' }
const WAGONS = [C.plum, C.teal, C.green]
/** Abstand der Punkte, auf denen der Zug fährt */
const STEP = 8
/** Fehlendes Gleis im Maßstab 1: Länge, Höhe des Bildes und wie weit es steigt */
const GAP = { w: 150, h: 134, rise: 78 }

const svg = (w: number, h: number, body: string, className = '') => `<svg class="${className}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`
const at = (x: number, y: number, w: number, [vw, vh]: P, body: string) => `<svg x="${x}" y="${y}" width="${w}" height="${(w * vh) / vw}" viewBox="0 0 ${vw} ${vh}">${body}</svg>`
const RISE: Record<Piece, number> = { level: 0, up: -GAP.rise, down: GAP.rise }
const pieceSeg = (piece: Piece, x: number, y: number, z: number): Seg => curve([x, y], [x + GAP.w * z, y + RISE[piece] * z])

/** Postkarte für Kachel und Sticker: Lok vor einem Ort */
const postcard = ({ sky, ground, places, rails }: Land, place: number, loco: Loco) =>
  svg(120, 100, `<rect width="120" height="100" rx="10" fill="${sky}"/><path d="M0 60q40-16 120 0v30q0 10-10 10H10Q0 100 0 90z" fill="${ground}"/>${at(54, 8, 62, [200, 170], places[place]!.art)}
    ${at(3, 77, 114, [1140, 120], tracks([[straight([30, 60], [1110, 60])]], rails, 2.2))}${at(5, 35, 72, [220, 150], locos[loco])}`)

const icon = svg(120, 100, `${at(4, 78, 112, [1120, 120], tracks([[straight([30, 60], [1090, 60])]], LANDS[0]!.rails, 2.2))}<g fill="#fffaef"><circle cx="78" cy="12" r="8"/><circle cx="62" cy="9" r="6"/><circle cx="49" cy="12" r="4"/></g>${at(6, 16, 108, [220, 150], locos.dampf)}`)

export const train: Game = {
  id: 'train',
  name: 'Tapsis Bimmelbahn',
  icon,
  levels: LANDS.length,
  variants: LANDS.map((land, i) => ({ name: land.name, icon: postcard(land, [3, 0, 2, 2][i]!, LOCOS[i]!) })),

  start(stage, mode, level, onDone) {
    const land = LANDS[level - 1]!
    const trips = createTrips(mode, land.places.length)
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))
    let loco: Loco = 'dampf'
    let trip = 0
    /** Fehlt das Gleis der laufenden Fahrt noch? */
    let gap = false
    /** Was ein Tipp auf die Lok auslöst, `undefined` während der Fahrt */
    let depart: (() => void) | undefined
    let target: () => Element | null | undefined = () => undefined

    // Die Landschaft reicht über den ganzen Bildschirm, deshalb liegt der Bühnenrand hier noch einmal davor
    const root = document.createElement('div')
    root.className = 'train'
    root.innerHTML = `<div class="train-land"></div><div class="train-views"></div>${frame}<div class="train-front"><div class="train-bubble" role="img"></div></div>`
    const part = (name: string) => root.querySelector<HTMLElement>(`.train-${name}`)!
    const thought = part('bubble')
    const meadow = document.querySelector<SVGElement>('.scene')!
    meadow.style.visibility = 'hidden'

    const box = (className: string, parent: HTMLElement, html = '') => {
      const el = document.createElement('div')
      el.className = className
      el.innerHTML = html
      parent.append(el)
      return el
    }
    const button = (className: string, label: string, parent: HTMLElement, html: string) => {
      const el = document.createElement('button')
      el.className = className
      el.setAttribute('aria-label', label)
      el.innerHTML = html
      parent.append(el)
      return el
    }
    const size = () => measure(root.clientWidth, root.clientHeight)
    const now = () => TIMES[trip]!
    const goal = () => land.places[trips[trip]!.places[trips[trip]!.goal]!]!
    const guest = (animal: AnimalId, variant: Variant, className = '') =>
      `<span class="guest ${className}"><span class="head" role="img" aria-label="${animalName(animal, variant)}">${svg(100, 100, animalSvg(animal, variant))}</span></span>`

    // --- Kamera: Jede Szene ist eine Ansicht so groß wie der Bildschirm, die nächste kommt von rechts

    let view: HTMLElement | undefined
    let draw = () => {}
    function show(paint: (el: HTMLElement, size: Size) => void) {
      const old = view
      const el = box('train-view coming', part('views'))
      view = el
      draw = () => {
        el.innerHTML = ''
        paint(el, size())
      }
      draw()
      void el.offsetWidth // startet die Kamerafahrt
      el.classList.remove('coming')
      settle(el, MOVE_MS)
      old?.classList.add('gone')
      later(() => old?.remove(), MOVE_MS)
    }

    function sunset() {
      const old = part('land').firstElementChild
      part('land').insertAdjacentHTML('beforeend', `<svg viewBox="0 0 1080 810" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${land.back(now())}</svg>`)
      later(() => old?.remove(), 1000)
    }

    /** Woran der Fahrgast denkt. Ohne Platz über dem Wagen rückt die Blase neben den Haus-Knopf. */
    function think({ left, w, h, train }: Size, y: number, scale = train) {
      const width = Math.min(230 * train * 1.05, w * 0.36)
      const top = y - 158 * scale - width * 0.95
      const home = stage.getBoundingClientRect()
      const below = w < h ? home.top : 0
      const beside = top < (below || 140 * train + 10)
      thought.style.cssText = `width:${width}px;left:${beside && !below ? home.left : left}px;top:${Math.max(top, below || h * 0.05)}px`
      thought.classList.add('shown')
    }

    // --- Zug

    let cars: ReturnType<typeof createTrain>
    function createTrain(el: HTMLElement, way: Seg[], scale: number) {
      const spots = walk(way, STEP)
      const group = box('train-cars', el)
      const night = now() === 'night' ? svg(300, 170, beam, 'train-beam') : ''
      const { animal } = goal()
      const car = box('train-car', group, svg(150, 170, coupling) + guest(animal, 'a', 'rider') + svg(150, 170, wagon(WAGONS[trip]!)))
      const engine = box('train-car', group)
      const picture = svg(220, 150, locos[loco])
      const pull = button('train-loco', `${LOCO_NAMES[loco]}: losfahren`, engine, `${night}<b class="die">${picture}</b>${picture}<i class="train-chimney"></i>`)
      car.style.cssText = `width:${150 * scale}px;height:${170 * scale}px;transform-origin:50% ${(162 / 170) * 100}%`
      engine.style.cssText = `width:${220 * scale}px;height:${150 * scale}px;transform-origin:50% ${(142 / 150) * 100}%`
      const smoke = () => loco !== 'schnell' && puff(engine.querySelector('.train-chimney')!, 2)
      onTap(pull, () => {
        play(loco)
        smoke()
        const go = depart
        depart = undefined
        pull.classList.remove('ready')
        go?.()
      })

      const spot = (i: number): Spot => spots[Math.max(0, Math.min(spots.length - 1, Math.round(i)))]!
      const move = (w: number, rail: number, { x, y, a }: Spot) => `translate(${(x - (w / 2) * scale).toFixed(1)}px, ${(y - (rail - 6) * scale).toFixed(1)}px) rotate(${a.toFixed(3)}rad)`
      const poses = [
        { el: car, at: (i: number) => move(150, 162, spot(i - (176 * scale) / STEP)) },
        { el: engine, at: (i: number) => move(220, 142, spot(i)) },
      ]
      /** Stelle auf dem Weg, an der die Lok ihre Mitte bei `x` hat */
      const index = (x: number) => spots.findIndex((s) => s.x >= x)
      let here = 0
      let running = 0
      const put = (x: number) => {
        here = index(x)
        for (const p of poses) p.el.style.transform = p.at(here)
      }
      return {
        group, car, pull, smoke,
        put,
        ready(go: () => void) {
          depart = go
          pull.classList.add('ready')
        },
        /** Räder drehen sich, es dampft und schnauft */
        run(ms: number) {
          const mine = ++running
          group.classList.add('driving')
          for (let t = 0; t < ms - 300; t += 600)
            later(() => {
              noise('chug')
              smoke()
            }, t)
          later(() => mine === running && group.classList.remove('driving'), ms)
        },
        drive(x: number, ms: number, easing: string) {
          const from = here
          put(x)
          this.run(ms)
          if (calm.matches) return
          for (const p of poses) p.el.animate(Array.from({ length: 41 }, (_, i) => ({ transform: p.at(from + ((here - from) * i) / 40) })), { duration: ms, easing })
        },
      }
    }
    const OUT = 'cubic-bezier(0.45, 0, 0.8, 0.85)'
    const IN = 'cubic-bezier(0.2, 0.6, 0.4, 1)'
    /** Lokmitte, wenn der Zug links wartet, und wenn er rechts ganz verschwunden ist */
    const standing = ({ left }: Size, scale: number) => left + 251 * scale
    const away = ({ w }: Size, scale: number) => w + 270 * scale
    /** Beim ersten Zeichnen fährt der Zug herein, nach dem Drehen des Geräts steht er schon da. */
    const enter = (fresh: boolean, s: Size, scale: number) => {
      if (!fresh) return cars.put(standing(s, scale))
      cars.put(-110 * scale)
      cars.drive(standing(s, scale), ENTER_MS, IN)
    }
    const depot = (s: Size, y: number) => toy(392, at(s.left + 150 * s.train, y - 22 * s.rail - 196 * s.train, 236 * s.train, [240, 200], paintPlace(station, now())))
    const light = (x: number, y: number, w: number) => (now() === 'night' ? at(x - w * 0.2, y - w * 0.3, w * 1.4, [200, 200], glow) : '')

    // --- Fahrt: erst die Lücke, dann die Weichen, dann los

    function begin() {
      const place = goal()
      sunset()
      thought.setAttribute('aria-label', `Will zu: ${place.name}`)
      thought.innerHTML = svg(230, 224, bubble(place.art))
      gap = !!trips[trip]!.gap
      if (gap) fixTrack()
      else openMap()
    }

    function fixTrack() {
      const missing = trips[trip]!.gap!
      const tray = box('train-tray', part('front'))
      let fresh = true
      let hole: P[] = []
      const place = (s: Size): { y: number; x: number } => ({ y: s.h * (s.w < s.h ? 0.5 : 0.56), x: s.left + 372 * s.train })
      show((el, s) => {
        const { x, y } = place(s)
        const z = s.rail
        const seg = pieceSeg(missing, x, y, z)
        const [end, height] = seg[3]
        const way = [straight([-s.w, y], [x, y]), seg, straight([end, height], [s.w * 1.6, height])]
        const bed = `<path d="M${walk([seg], 6).map((p) => `${p.x} ${p.y}`).join('L')}L${end} ${height}" fill="none"`
        hole = [[x, Math.min(y, height) - 60 * z], [end, Math.max(y, height) + 60 * z]]
        el.innerHTML = svg(s.w, s.h, recolor(tracks([[way[0]!], [way[2]!]], land.rails, z), now()) +
          (gap ? `${bed} stroke="#fffaef" stroke-width="${54 * z}"/>${bed} stroke="#8a5a37" stroke-width="${43 * z}"/>` : recolor(tracks([[seg]], land.rails, z), now())) + depot(s, y), 'train-ground')
        cars = createTrain(el, way, s.train)
        enter(fresh, s, s.train)
        think(s, y)
        fresh = false
      })
      for (const piece of PIECES) {
        const el = button('train-option', PIECE_NAMES[piece], tray, svg(GAP.w, GAP.h, tracks([[pieceSeg(piece, 0, (GAP.h - RISE[piece]) / 2, 1)]], land.rails, 1)))
        el.dataset.piece = piece
        onTapOrDrag(el, (from, point) => {
          const [[left, top], [right, bottom]] = hole as [P, P]
          const near = 60
          if (point && (point.x < left - near || point.x > right + near || point.y < top - near || point.y > bottom + near)) return false
          if (!gap || piece !== missing) {
            if (gap) {
              play('boing')
              nudge(el)
            }
            return false
          }
          gap = false
          const { x, y } = place(size())
          const z = size().rail
          const ghost = box('train-piece', view!, el.innerHTML)
          // Unter den Zug, er fährt gleich darüber
          cars.group.before(ghost)
          ghost.style.cssText = `left:${x}px;top:${y + ((RISE[piece] - GAP.h) / 2) * z}px;width:${GAP.w * z}px`
          fly(ghost, from)
          noise('whoosh')
          el.classList.add('gone')
          later(() => {
            play('match')
            sparkle(ghost, 20)
            tray.classList.remove('shown')
          }, MOVE_MS)
          later(() => {
            play(loco)
            thought.classList.remove('shown')
            cars.drive(away(size(), size().train), MAP_MS, OUT)
            later(openMap, MAP_MS)
          }, MOVE_MS + 700)
          return true
        })
      }
      settle(tray, MOVE_MS)
      later(() => tray.classList.add('shown'), 0)
      target = () => (gap ? tray.querySelector(`[data-piece=${missing}]`) : undefined)
    }

    function openMap() {
      root.querySelector('.train-tray')?.remove()
      const { track, places } = trips[trip]!
      let fresh = true
      let knobs: HTMLElement[] = []
      let gone = false
      show((el, s) => {
        const map = plan(s, track)
        const z = s.rail
        el.innerHTML = svg(s.w, s.h, `${recolor(tracks(map.rails, land.rails, z), now())}<g class="train-arrows"></g>${light(s.left + 150 * s.train, map.y - 200 * s.train, 236 * s.train)}${depot(s, map.y)}` +
          map.spots.map(([x, y], i) => {
            const top = y - 24 * z - (map.place * 164) / 200
            return light(x, top, map.place) + toy(523 + i * 65, at(x, top, map.place, [200, 170], paintPlace(land.places[places[i]!]!.art, now())))
          }).join(''), 'train-ground')
        const point = () => (el.querySelector('.train-arrows')!.innerHTML = arrows(route(track, map), z, map.knobs, map.knobs[0]![0]))
        point()
        cars = createTrain(el, route(track, map), s.train)
        knobs = switches(track).map((s, i) => {
          const [x, y] = map.knobs[i]!
          const knob = button('train-switch', `Weiche ${i + 1}`, el, svg(120, 124, turnout(s.set)))
          knob.style.cssText = `left:${x - map.knob / 2}px;top:${y - map.knob / 2}px;width:${map.knob}px;height:${map.knob}px`
          onTap(knob, () => {
            if (gone) return
            s.set = flipped(s.set)
            play('flip')
            knob.querySelector('svg')!.outerHTML = svg(120, 124, turnout(s.set))
            nudge(knob)
            point()
          })
          return knob
        })
        enter(fresh, s, s.train)
        think(s, map.y)
        if (gone) return
        const go = () => {
          gone = true
          thought.classList.remove('shown')
          // Der Weg kann sich seit dem Zeichnen geändert haben
          const { group } = cars
          cars = createTrain(el, route(track, map), s.train)
          group.replaceWith(cars.group)
          cars.put(standing(s, s.train))
          cars.drive(away(s, s.train), MAP_MS, OUT)
          later(() => ride(arrival(track)), MAP_MS)
        }
        // Weichen gehen sofort, losfahren erst, wenn der Zug steht. Nach dem Drehen gilt schon der nächste.
        const mine = cars
        later(() => mine === cars && mine.ready(go), fresh ? ENTER_MS : 0)
        fresh = false
      })
      target = () => {
        const wrong = misset(track, trips[trip]!.goal)
        return depart && (wrong ? knobs[switches(track).indexOf(wrong)] : cars.pull)
      }
    }

    function ride(to: number) {
      const place = land.places[trips[trip]!.places[to]!]!
      const right = to === trips[trip]!.goal
      const ms = right ? RIDE_MS.goal : RIDE_MS.other
      let arrived = false
      let left = false
      let landing: HTMLElement
      let picture: HTMLElement
      let big = 1
      target = () => depart && cars.pull
      show((el, s) => {
        const upright = s.w < s.h
        big = upright ? s.w / 620 : Math.min(1.25, s.w / 860, s.h / 640)
        const y = s.h * (upright ? 0.76 : 0.8)
        const z = big * 1.2
        const way = s.w * (right ? 2.6 : 1.4)
        const pw = upright ? s.w * 0.72 : Math.min(s.w * 0.5, s.h * 0.66)
        // Ein Stück Gleis aus acht Schwellen, das sich wiederholt
        const tile = 8 * 21 * z
        const piece = tracks([[straight([-tile, 50 * z], [tile * 2, 50 * z])]], land.rails, z)
        const strip = (html: string) => {
          const line = box('train-strip', el, html)
          line.style.cssText = `width:${way + s.w}px;transition-duration:${ms}ms`
          const go = () => (line.style.transform = `translateX(${-way}px)`)
          if (arrived) go()
          else later(go, 30)
          return line
        }
        const decor = Array.from({ length: Math.ceil(way / (s.w * 0.36)) }, (_, i) => {
          const w = (upright ? 190 : 210) * big * (i % 2 ? 0.8 : 1.1)
          return `<div class="train-decor" style="left:${s.w * 0.36 * i + s.w * 0.2}px;width:${w}px;top:${y - 26 * z - w * 1.19 - (i % 3) * 26 * big}px">${svg(160, 200, toy(330 + i * 40, recolor(land.decor[i % land.decor.length]!, now())))}</div>`
        }).join('')
        const back = strip(`${decor}<div class="train-line" style="top:${y - 50 * z}px;height:${100 * z}px;background-size:${tile}px ${100 * z}px"></div>`)
        back.querySelector<HTMLElement>('.train-line')!.style.backgroundImage = url(tile, 100 * z, recolor(piece, now()))
        picture = box('train-place', back, `${svg(200, 170, toy(523, paintPlace(place.art, now())))}<span class="train-landing"></span>`)
        picture.style.cssText = `width:${pw}px;height:${pw * 0.85}px;left:${way + (upright ? (s.w - pw) / 2 : s.w * 0.44)}px;top:${y - (upright ? 150 : 48) * big - pw * 0.82}px`
        landing = picture.querySelector('.train-landing')!
        const hill = (className: string, x: number, w: number, from: number) => `<svg class="${className}" viewBox="${from} 0 ${310 - from} 246" style="left:${x}px;top:${y - 210 * big}px;width:${w}px" aria-hidden="true">${recolor(tunnel.replace(/#4a8f5d/g, land.ground), now())}</svg>`
        const mouth = way + s.right - 190 * big
        if (!right) back.insertAdjacentHTML('beforeend', hill('train-tunnel', mouth, 310 * big * 0.95, 0))
        cars = createTrain(el, [straight([-s.w, y], [s.w * 2, y])], big)
        // Die rechte Hälfte des Tunnels liegt vor dem Zug, so verschwindet er darin
        if (!right) strip(hill('train-tunnel', mouth + 130 * big * 0.95, 180 * big * 0.95, 130)).classList.add('front')
        enter(!arrived, s, big)
        if (arrived) return right || left ? undefined : stare()
        cars.run(ms)
        if (right) later(() => surprise(el, s, y, big), ms * 0.3)
      })
      later(() => {
        arrived = true
        // Der Lichtkegel läge sonst über dem Gesicht am Ziel
        cars.pull.querySelector('.train-beam')?.remove()
        noise('puff')
        cars.smoke()
        if (right) welcome(landing, picture)
        else {
          play('boing')
          stare()
        }
      }, ms)

      /** Ein anderer Ort ist kein Fehler: Die Bewohner staunen, dann geht es durch den Tunnel zurück. */
      function stare() {
        // „fed“, damit der Mund beim nächsten Tippen offen bleibt
        landing.innerHTML = guest(place.animal, 'b', 'watching hungry fed')
        const s = size()
        think(s, s.h * (s.w < s.h ? 0.76 : 0.8), big)
        later(() => cars.ready(() => {
          left = true
          thought.classList.remove('shown')
          noise('whoosh')
          cars.drive(away(size(), big), TUNNEL_MS, OUT)
          later(openMap, TUNNEL_MS)
        }), STARE_MS)
      }
    }

    /** Am Ziel: Der Fahrgast hüpft hinaus und freut sich, danach kommt die nächste Fahrt. */
    function welcome(spot: HTMLElement, picture: HTMLElement) {
      const rider = cars.car.querySelector<HTMLElement>('.guest')!
      const from = rider.getBoundingClientRect()
      spot.append(rider)
      rider.classList.remove('rider')
      fly(rider, from, 160)
      play('giggle')
      later(() => {
        play('match')
        rider.classList.add('happy')
        nudge(picture)
        sparkle(picture, 24)
        for (const i of [0, 1, 2]) later(() => float(rider.querySelector('.head')!, `heart-${i}`, heart), i * 220)
      }, MOVE_MS)
      later(() => {
        if (trip === trips.length - 1) return onDone()
        trip++
        begin()
      }, MOVE_MS + PARTY_MS)
    }

    /** Je Landschaft eine Überraschung, nur auf dem Weg zum Ziel */
    function surprise(el: HTMLElement, s: Size, y: number, big: number) {
      const thing = (name: string, w: number, top: number, html: string) => {
        const it = box(`train-${name}`, el, html)
        it.style.cssText = `width:${w}px;top:${top}px`
        later(() => it.remove(), 4000)
        return it
      }
      if (land.surprise === 'sheep') {
        play('giggle')
        for (const [i, w] of [150, 190, 130].entries()) thing(`sheep train-sheep-${i}`, w * big, y - (120 + w * 0.8) * big, svg(200, 160, recolor(sheepRun, now())))
      }
      if (land.surprise === 'whale') {
        const w = Math.min(330 * big, s.w * 0.6)
        // Er taucht im Meer auf, also hinter dem Zug
        const whales = thing('whale', w, s.h * 0.56 - w * 1.2, svg(300, 200, recolor(fountain, now())) + svg(300, 190, recolor(whale, now())))
        el.prepend(whales)
        noise('pour')
        later(() => noise('rain'), 600)
      }
      if (land.surprise === 'snow') {
        const w = 410 * big
        const heap = thing('snow', w, y - w * 0.52, svg(400, 220, recolor(snow, now())))
        heap.style.left = `${s.left - 10 * big}px`
        noise('puff')
        later(() => {
          noise('shake')
          cars.group.classList.add('shaking')
        }, 1300)
        later(() => {
          const r = heap.getBoundingClientRect()
          burst(r.left + r.width / 2, r.top + r.height / 2, 24, r.width * 0.6, 26, false)
          play('plop')
          heap.remove()
          cars.group.classList.remove('shaking')
        }, 2100)
      }
      if (land.surprise === 'loop') {
        noise('whoosh')
        play('giggle')
        cars.group.style.transformOrigin = `${s.left + 176 * big}px ${y - s.h * 0.27}px`
        cars.group.classList.add('looping')
      }
    }

    // --- Zuerst die Lok aussuchen

    const choice = box('train-choice', stage)
    for (const kind of LOCOS) {
      const el = button('train-pick', LOCO_NAMES[kind], choice, svg(220, 164, `${tracks([[straight([8, 145], [212, 145])]], land.rails, 0.72)}${locos[kind]}`))
      onTap(el, () => {
        if (!choice.isConnected) return
        loco = kind
        play(kind)
        choice.remove()
        begin()
      })
    }
    target = () => choice.firstElementChild
    stage.prepend(root)
    sunset()

    wakeGuests(root)
    const stopHints = hints(stage, () => HINT_AFTER_S, () => target())
    // shortcut: Wer das Gerät mitten in der Fahrt dreht, sieht den Zug kurz springen. Erst ändern, wenn es stört.
    let last = ''
    const resize = new ResizeObserver(() => {
      const shape = `${root.clientWidth} ${root.clientHeight}`
      if (last && last !== shape) draw()
      last = shape
    })
    resize.observe(root)

    return () => {
      timers.forEach((t) => clearTimeout(t))
      stopHints()
      resize.disconnect()
      meadow.style.visibility = ''
    }
  },
}
