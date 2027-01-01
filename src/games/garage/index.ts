import './garage.css'
import { ANIMAL_IDS, tapsiFace } from '../../art/animals.ts'
import { backdrop, barrier, CARS, carSvg, cloud, finish, hall, icon, item, ITEMS, key, lift, PAINTS, picture, pot, STENCILS, stencil, STOPS, THROWN, ZOOM, type State } from '../../art/garage.ts'
import { star, undo } from '../../art/icons.ts'
import { noise, play, tone } from '../../audio.ts'
import { bounce, calm, isPhone, MOVE_MS, moveScene, puff, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag, settle } from '../../tap.ts'
import { askTwice, buddy, cheer, ghost, guestHead, hints, inside, nudge, wakeGuests } from '../common.ts'
import { shuffle } from '../shuffle.ts'
import type { Game } from '../types.ts'
import { CAR_IDS, createRound, fits, SPOTS, type Damage, type Job, type Point } from './logic.ts'

const NAMES: Record<Damage, string> = {
  tyre: 'Platter Reifen', loose: 'Lockeres Teil', motor: 'Motor qualmt', hole: 'Loch im Blech', dent: 'Beule', light: 'Licht kaputt', mud: 'Schlamm', cable: 'Kabel lose', cog: 'Zahnrad fehlt',
}
/** Ausschnitt um das ganze Fahrzeug, in dessen Maßen */
const BOX = { x: -10, y: -30, w: 620, h: 380 }
/** Kurz das Ergebnis ansehen. Nach dem Schweißen klappt noch die Maske hoch. */
const lookMs = (kind: Damage) => (kind === 'hole' ? 2900 : 1000)
/** Erst arbeitet das Werkzeug, dann sieht man, was es bewirkt hat. Lagen um die Spitze des Werkzeugs */
const WORK_MS = 300
const WORK: Partial<Record<Damage, string[]>> = {
  tyre: ['none', 'translate(0, 7px) scale(1, 0.84)', 'none'],
  loose: ['none', 'rotate(75deg)'],
  motor: ['none', 'rotate(-20deg)', 'rotate(-14deg)'],
  hole: ['none', 'translate(9%, 6%)', 'translate(-9%, 10%)', 'translate(9%, 16%)', 'translate(-6%, 20%)'],
  dent: ['none', 'translate(0, 8px) scale(1.08, 0.78)', 'translate(0, -12px) scale(0.92, 1.2)'],
  mud: ['none', 'translate(-14px, 5px)', 'translate(12px, -5px)', 'translate(-6px, 3px)'],
}
/** Breite, in der ein Teil ankommt, in Maßen des Fahrzeugs: so groß, wie es dann dort sitzt */
const PART_W: Record<string, number> = { plate: 71, bulb: 26, cog: 45, plug: 32 }
const TOOL_W = 52
const DRIVE_MS = 15_000
/** Ab hier ist es ein Pinselstrich, darunter ein Tipp */
const PAINT_START = 14
const BRUSH = 26
const MAX_UNDO = 8
const HINT_AFTER_S = { first: 2, later: 6 }

export const garage: Game = {
  id: 'garage',
  name: 'Tapsis Werkstatt',
  icon,
  levels: CAR_IDS.length,
  variants: CAR_IDS.map((id) => ({ name: CARS[id].name, icon: picture(id) })),

  start(stage, mode, level, onDone) {
    const id = CAR_IDS[level - 1]!
    type Repair = Job & State
    const jobs = createRound(mode, id).map((job): Repair => ({ ...job, done: 0, total: job.actions.length, got: [], flap: job.hidden ? 'shut' : undefined }))
    const isDone = (j: Repair) => j.done === j.total
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))

    const wall = document.createElement('div')
    wall.innerHTML = hall
    document.querySelector('#scene')!.append(wall)

    const root = document.createElement('div')
    root.className = 'garage'
    root.dataset.car = id
    // `fed`: Das Tier am Steuer schaut dem Finger nach, reißt aber nicht vor jedem Werkzeug den Mund auf
    root.innerHTML = `<div class="garage-lot guest fed"><svg viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}" aria-hidden="true">${lift}<g></g></svg></div>
      <button class="garage-near guest fed" aria-label="Reparieren"></button><div class="garage-card">${'<span></span>'.repeat(jobs.length)}</div><div class="garage-tray"></div>`
    const find = (selector: string) => root.querySelector<HTMLElement>(selector)!
    const lot = find('.garage-lot')
    const picture = root.querySelector('.garage-lot > svg > g:last-child')!
    const near = find('.garage-near')
    const card = find('.garage-card')
    const tray = find('.garage-tray')

    const makeButton = (className: string, label: string, html: string) => {
      const el = document.createElement('button')
      el.className = className
      el.setAttribute('aria-label', label)
      el.innerHTML = html
      return el
    }
    const fillTray = (...items: HTMLElement[]) => {
      tray.replaceChildren(...items)
      settle(tray)
      layout()
    }

    let phase: 'arrive' | 'fix' | 'paint' | 'drive' = 'arrive'
    const enter = (next: typeof phase) => {
      root.dataset.phase = phase = next
      target = () => undefined
      layout()
    }
    /** Was die Hand zeigt, wenn das Kind eine Weile nichts tut */
    let target: () => Element | null | undefined = () => undefined

    let paint: { c: string; strokes: string[]; stuck: { art: string; at: Point }[] } = { c: CARS[id].paint, strokes: [], stuck: [] }
    const stuck = () => paint.stuck.map(({ art, at: [x, y] }) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g>${art}</g></g>`).join('')
    const draw = () => (picture.innerHTML = carSvg(id, { c: paint.c, strokes: paint.strokes.join(''), stuck: stuck(), jobs }))
    draw()
    /** Der Kunde am Steuer zeigt kurz, wie es ihm geht. */
    const feel = (how: 'happy' | 'hungry', ms: number) => {
      lot.classList.add(how)
      later(() => lot.classList.remove(how), ms)
    }
    /** Je mehr noch kaputt ist, desto stärker zittert das Fahrzeug. */
    const shake = () => root.style.setProperty('--ill', String(jobs.filter((j) => !isDone(j)).length / jobs.length))
    shake()

    // --- Probelauf: Erst wenn der Motor läuft, zeigt sich, was kaputt ist

    const start = makeButton('garage-key', 'Motor starten', key)
    /** Ausschnitt des Fahrzeugs auf der Auftragskarte */
    const drawCard = (i: number) => {
      const j = jobs[i]!
      const size = ZOOM[j.kind] * 0.86
      card.children[i]!.className = isDone(j) ? 'known fixed' : 'known'
      card.children[i]!.innerHTML = `<svg viewBox="${j.at[0] - size / 2} ${j.at[1] - size / 2} ${size} ${size}" aria-hidden="true">${backdrop}${carSvg(id, { jobs })}</svg><b><svg viewBox="0 0 100 100" aria-hidden="true">${star}</svg></b>`
    }
    onTap(start, () => {
      if (phase !== 'arrive') return
      start.remove()
      enter('fix')
      noise('motor')
      root.classList.add('running')
      // Vor Schreck bleibt dem Kunden der Mund offen
      feel('hungry', 1500)
      jobs.forEach((_, i) => later(() => {
        drawCard(i)
        sparkle(card.children[i]!, 6)
        tone([523, 587, 659, 698, 784][i]!)
      }, 700 + i * 320))
      later(() => {
        lot.append(...spots)
        settle(lot)
        target = () => spots.find((s) => s.isConnected)
      }, 700 + jobs.length * 320)
    })

    const spots = jobs.map((j, i) => {
      const el = makeButton('garage-spot', j.hidden ? 'Klappe' : NAMES[j.kind], '')
      el.style.left = `${((j.at[0] - BOX.x) / BOX.w) * 100}%`
      el.style.top = `${((j.at[1] - BOX.y) / BOX.h) * 100}%`
      onTap(el, () => {
        if (current) return
        if (j.flap === 'shut') {
          j.flap = 'open'
          el.setAttribute('aria-label', NAMES[j.kind])
          play('flip')
          noise('crack')
          draw()
          drawCard(i)
          sparkle(el, 10)
        } else approach(j)
      })
      return el
    })
    // Daneben getippt hupt es
    lot.addEventListener('pointerdown', (e) => {
      if (phase !== 'fix' || current || (e.target as Element).closest('button')) return
      play('honk')
      nudge(lot)
    })

    // --- Reparieren: Nahaufnahme, jeder Handgriff bringt die Zeichnung einen Schritt weiter

    let current: Repair | undefined
    /** Während etwas fliegt oder das Ergebnis zu sehen ist */
    let busy = false
    const drawNear = (j: Repair) => {
      const w = ZOOM[j.kind]
      near.innerHTML = `<svg viewBox="${j.at[0] - w / 2} ${j.at[1] - w * 0.44} ${w} ${w * 0.88}" aria-hidden="true">${backdrop}${carSvg(id, { c: paint.c, jobs, near: j })}</svg><span class="garage-center"></span>`
    }
    const center = () => find('.garage-center')
    /** Kiste zum nächsten Griff in die Kiste. Bleibt sie gleich, bleibt sie stehen. */
    let box: string[] | undefined
    const restock = (j: Repair) => {
      const next = j.actions.slice(j.done).find((a) => a !== 'tap')
      if (!next || next.tray === box) return
      box = next.tray
      fillTray(...box.map((itemId) => {
        const el = makeButton('garage-tool', ITEMS[itemId]!.name, item(itemId))
        el.dataset.id = itemId
        onTapOrDrag(el, (from, point) => {
          if (busy || current !== j || (point && !inside(near, point))) return false
          const action = j.actions[j.done]
          // Wer das Werkzeug noch einmal antippt, statt auf die Stelle zu tippen, meint dasselbe
          if (action === 'tap' && j.got[j.got.length - 1] === itemId) {
            step(j)
            return true
          }
          if (!fits(action, itemId, j.got)) {
            nudge(el)
            return false
          }
          busy = true
          // Kabel sind danach verbaut, Werkzeug bleibt in der Kiste
          if (j.kind === 'cable') el.classList.add('given')
          noise('whoosh')
          const spot = document.createElement('span')
          spot.className = 'garage-target'
          const scale = near.querySelector('svg')!.getScreenCTM()!.a
          spot.style.width = spot.style.height = `${(PART_W[itemId.split('-')[0]!] ?? TOOL_W) * scale}px`
          near.append(spot)
          ghost('flying', item(itemId), spot, from)
          later(() => {
            busy = false
            j.got.push(itemId)
            if (itemId === 'saw') spot.innerHTML = `<span class="flying using">${item(itemId)}</span>`
            step(j)
          }, MOVE_MS)
          return true
        })
        return el
      }))
    }
    const approach = (j: Repair) => {
      current = j
      lot.style.transformOrigin = `${((j.at[0] - BOX.x) / BOX.w) * 100}% ${((j.at[1] - BOX.y) / BOX.h) * 100}%`
      const spot = spots[jobs.indexOf(j)]!.getBoundingClientRect()
      box = undefined
      restock(j)
      drawNear(j)
      const r = near.getBoundingClientRect()
      if (!calm.matches)
        near.animate(
          [{ transform: `translate(${spot.left + spot.width / 2 - r.left - r.width / 2}px, ${spot.top + spot.height / 2 - r.top - r.height / 2}px) scale(0.16)`, opacity: 0 }, { opacity: 1, offset: 0.5 }, { transform: 'none' }],
          { duration: MOVE_MS, easing: 'ease-in-out' },
        )
      noise('whoosh')
      root.classList.add('close')
      settle(root, MOVE_MS)
      target = () => {
        const action = j.actions[j.done]
        return busy ? undefined : action === 'tap' ? center() : [...tray.children].find((el) => fits(action, (el as HTMLElement).dataset.id!, j.got))
      }
    }
    onTap(near, () => {
      const j = current
      if (!j) return
      // Was während eines Handgriffs getippt wird, zählt danach
      if (busy) return void (again = true)
      if (j.actions[j.done] === 'tap') step(j)
      // Hier fehlt erst das Werkzeug
      else nudge(tray)
    })

    let again = false
    const step = (j: Repair) => {
      // Öl, Pumpe und Co. sind erst nach dem Aufnehmen im Bild, die Säge arbeitet sofort
      const tool = near.querySelector('.mine .using, .garage-target > .using')
      const moves = WORK[j.kind]
      if (calm.matches || !tool || !moves) return result(j)
      busy = true
      again = false
      if (j.kind !== 'dent') sound(j)
      const ms = j.kind === 'hole' ? 2 * WORK_MS : WORK_MS
      tool.animate(moves.map((transform) => ({ transform })), { duration: ms, easing: 'ease-in-out', fill: 'forwards' })
      // Die Schraube dreht sich mit
      if (j.kind === 'loose') near.querySelector('.mine .wobble')?.animate([{ transform: 'none' }, { transform: 'rotate(180deg)' }], { duration: ms, easing: 'ease-in-out' })
      later(() => {
        busy = false
        result(j, j.kind !== 'dent')
        if (again && !busy && j.actions[j.done] === 'tap') step(j)
      }, ms)
    }
    const sound = (j: Repair, done = j.done + 1) => {
      const last = done === j.total
      switch (j.kind) {
        case 'tyre': if (done === 1) play('plop'); else noise('puff'); break
        case 'loose': noise('ratchet'); break
        case 'motor': if (done === 1) play('giggle'); else noise('pour'); break
        case 'hole': if (done === 1) noise('saw'); else if (done === 2) play('plop'); else noise('sizzle'); break
        case 'dent': if (last) play('plop'); else noise('knead'); break
        case 'mud': noise('stir'); break
        case 'cog': if (done === 1) play('plop'); else noise('ratchet'); break
        default: play('plop')
      }
    }
    /** `heard`: Das Geräusch kam schon mit dem Werkzeug. */
    const result = (j: Repair, heard = false) => {
      if (!heard) sound(j)
      j.done++
      drawNear(j)
      const last = isDone(j)
      if (j.kind === 'tyre' && j.done > 1) puff(center(), 3)
      // Geht der Handgriff an derselben Stelle weiter, federt sie nach
      if (!last && j.actions[j.done - 1] === 'tap') nudge(near.firstElementChild)
      if (!last) return restock(j)
      busy = true
      later(() => {
        play('match')
        sparkle(center(), 22)
      }, lookMs(j.kind) - 700)
      later(() => leave(j), lookMs(j.kind) + 300)
    }
    const leave = (j: Repair) => {
      const i = jobs.indexOf(j)
      current = undefined
      busy = false
      if (j.flap) j.flap = 'shut'
      root.classList.remove('close')
      tray.replaceChildren()
      layout()
      draw()
      drawCard(i)
      sparkle(card.children[i]!, 14)
      spots[i]!.remove()
      settle(root, MOVE_MS)
      shake()
      feel('happy', MOVE_MS + 1200)
      later(() => nudge(lot), MOVE_MS)
      target = () => spots.find((s) => s.isConnected)
      if (!jobs.every(isDone)) return
      // Läuft wieder rund
      root.classList.remove('running')
      target = () => undefined
      later(() => {
        lot.classList.add('happy')
        noise('motor')
        play('honk')
        sparkle(lot, 30)
      }, MOVE_MS)
      later(color, MOVE_MS + 1600)
    }

    // --- Lackieren: Tippen färbt alles um, Wischen malt, Aufkleber landen unter dem Finger

    const color = () => {
      lot.classList.remove('happy')
      let tool = PAINTS.findIndex((p) => p.color !== paint.c)
      const buttons = [
        ...PAINTS.map((p) => makeButton('garage-tool tool', p.name, pot(p.color))),
        ...STENCILS.map((s) => makeButton('garage-tool tool', s.name, stencil(s.art))),
      ]
      const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === tool)))
      buttons.forEach((b, i) => onTap(b, () => {
        tool = i
        mark()
        play('tap')
        doubt()
      }))
      mark()

      let touched = false
      let history: (typeof paint)[] = []
      const back = makeButton('round undo', 'Rückgängig', undo)
      back.hidden = true
      /** Vor jeder Änderung merken, was war */
      const change = (next: typeof paint) => {
        history = [...history, paint].slice(-MAX_UNDO)
        paint = next
        touched = true
        back.hidden = false
        doubt()
        draw()
      }
      onTap(back, () => {
        finger = undefined
        paint = history.pop() ?? paint
        back.hidden = !history.length
        doubt()
        draw()
        noise('whoosh')
      })
      const done = makeButton('round ready', 'Fertig lackiert', `<svg viewBox="0 0 100 100" aria-hidden="true">${tapsiFace}</svg>`)
      const doubt = askTwice(done, later, () => nudge(lot), () => {
        lot.removeEventListener('pointerdown', down)
        done.remove()
        back.remove()
        play('match')
        sparkle(lot, 24)
        later(drive, 700)
        target = () => undefined
      })

      let finger: { id: number; x: number; y: number; line: Point[]; moved: boolean } | undefined
      const local = (e: PointerEvent): Point => {
        const r = lot.getBoundingClientRect()
        return [((e.clientX - r.left) / r.width) * BOX.w + BOX.x, ((e.clientY - r.top) / r.height) * BOX.h + BOX.y]
      }
      /** Neben dem Lack rutscht ein Aufkleber zur Mitte, bis er auf dem Blech klebt */
      const onBody = (p: Point): Point => {
        const body = picture.querySelector<SVGGeometryElement>('clipPath[id^="garage-coat"] path')!
        const [mx, my] = SPOTS[id].flap
        for (let t = 0; t < 1; t += 0.05) {
          const at: Point = [p[0] + (mx - p[0]) * t, p[1] + (my - p[1]) * t]
          const point = root.querySelector<SVGSVGElement>('.garage-lot > svg')!.createSVGPoint()
          ;[point.x, point.y] = at
          if (body.isPointInFill(point)) return at
        }
        return [mx, my]
      }
      const down = (e: PointerEvent) => {
        // Der neueste Finger gilt, sonst sperrt ein aufliegender Handballen alles
        if (e.button !== 0) return
        const at = local(e)
        finger = { id: e.pointerId, x: e.clientX, y: e.clientY, line: [at], moved: false }
        lot.setPointerCapture(e.pointerId)
        const art = STENCILS[tool - PAINTS.length]?.art
        if (!art) return
        change({ ...paint, stuck: [...paint.stuck, { art, at: onBody(at) }] })
        bounce(picture.querySelector('.stuck > g:last-child > g'), ['scale(1.5)', 'scale(0.92)'], 220, { origin: '0 0' })
        play('plop')
      }
      const move = (e: PointerEvent) => {
        if (e.pointerId !== finger?.id) return
        if (!finger.moved && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) < PAINT_START) return
        const first = !finger.moved
        finger.moved = true
        finger.line.push(local(e))
        const art = STENCILS[tool - PAINTS.length]?.art
        if (art) {
          paint = { ...paint, stuck: [...paint.stuck.slice(0, -1), { art, at: onBody(local(e)) }] }
          picture.querySelector('.stuck')!.innerHTML = stuck()
          return
        }
        const stroke = `<path d="M${finger.line.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${PAINTS[tool]!.color}" stroke-width="${BRUSH}" stroke-linecap="round" stroke-linejoin="round"/>`
        if (first) {
          noise('squirt')
          change({ ...paint, strokes: [...paint.strokes, stroke] })
        } else {
          paint = { ...paint, strokes: [...paint.strokes.slice(0, -1), stroke] }
          picture.querySelector('.coat')!.innerHTML = paint.strokes.join('')
        }
      }
      const up = (e: PointerEvent) => {
        if (e.pointerId !== finger?.id) return
        const tapped = !finger.moved
        const [[x, y]] = finger.line as [Point]
        finger = undefined
        const pot = PAINTS[tool]
        if (!tapped || !pot || e.type === 'pointercancel') return
        const old = `<path d="${picture.querySelector('clipPath[id^="garage-coat"] path')!.getAttribute('d')}" fill="${paint.c}"/>${paint.strokes.join('')}`
        change({ ...paint, c: pot.color, strokes: [] })
        noise('squirt')
        feel('happy', 900)
        if (calm.matches) return
        // Der neue Lack läuft vom Finger aus übers Blech, bis dahin liegt der alte noch darüber
        const coat = picture.querySelector('.coat')!
        coat.innerHTML = `${old}<circle cx="${x}" cy="${y}" r="640" fill="${pot.color}"/>`
        const origin = { transformOrigin: `${x}px ${y}px` }
        coat.lastElementChild!.animate([{ ...origin, transform: 'scale(0.03)' }, { ...origin, transform: 'scale(1)' }], { duration: 450, easing: 'ease-in' }).onfinish = () => {
          // Wer inzwischen malt, hat eine neue Zeichnung, dann ist `coat` schon weg
          coat.innerHTML = ''
        }
      }
      lot.addEventListener('pointerdown', down)
      lot.addEventListener('pointermove', move)
      for (const type of ['pointerup', 'pointercancel'] as const) lot.addEventListener(type, up)

      root.append(back, done)
      tray.replaceChildren(...buttons)
      settle(tray)
      enter('paint')
      target = () => (touched ? done : lot)
    }

    // --- Probefahrt: fährt und endet von allein. Jeder Tipp löst aus, was nur dieses Fahrzeug kann.

    const drive = () => {
      // Kiste und Hebebühne fahren nach unten weg
      if (!calm.matches)
        tray.animate([{}, { transform: side() ? 'translate(140%, -50%)' : 'translateY(140%)' }], { duration: 400, easing: 'ease-in', fill: 'forwards' })
      later(() => tray.replaceChildren(), calm.matches ? 0 : 400)
      wall.classList.add('away')
      const road = document.createElement('div')
      // Ohne Bewegung steht alles, was es zu entdecken gibt, schon im Bild
      const count = calm.matches ? 3 : 11
      road.className = 'garage-drive'
      // Am Ziel warten Tapsi und zwei Tiere
      const fans = shuffle(ANIMAL_IDS.filter((a) => a !== CARS[id].driver[0])).slice(0, 2)
      road.innerHTML = `<div class="garage-road"></div><div class="garage-strip"><i></i><div class="garage-goal">${finish}<div class="garage-fans">${fans.map((a) => `<div class="guest">${guestHead(a, 'a')}</div>`).join('')}</div>${barrier}${id === 'rocket' ? cloud : ''}</div>${Array.from({ length: count }, (_, i) => {
        const { back = '', before, after, front = '' } = STOPS[id](i)
        return `<span class="garage-stop" style="left:${calm.matches ? 62 + i * 13 : 75 + i * 40}%"><svg viewBox="0 0 100 100" aria-hidden="true">${back}<g class="before">${before}</g><g class="after">${after}</g>${front}</svg></span>`
      }).join('')}</div>`
      root.prepend(road)
      const go = makeButton('garage-go', CARS[id].name, '')
      root.append(go)
      enter('drive')
      root.classList.add('rolling')
      noise('motor')
      road.querySelector('.garage-fans')!.firstElementChild!.after(buddy('goal-tapsi'))
      // Die Landschaft zieht langsam mit, die Rakete fliegt hoch am Himmel
      const sky = id === 'rocket' ? 55 : calm.matches ? 0 : -9
      moveScene(calm.matches ? 0 : 12, sky, calm.matches ? 1 : 1.26, 0)
      if (!calm.matches) {
        later(() => moveScene(-12, sky, 1.26, DRIVE_MS), 50)
        road.querySelector('.garage-strip')!.animate([{ transform: 'none' }, { transform: 'translateX(-480%)' }], { duration: DRIVE_MS, easing: 'cubic-bezier(0.14, 0, 0.72, 1)', fill: 'forwards' })
      }
      target = () => lot
      const stops = [...road.querySelectorAll<HTMLElement>('.garage-stop')]
      onTap(go, () => {
        if (phase !== 'drive' || arrived) return
        // Sprung und Looping laufen zu Ende, das Ziel reagiert trotzdem auf jeden Tipp
        if (!lot.classList.contains('nudge')) nudge(lot)
        const car = lot.getBoundingClientRect()
        const thrown = THROWN[id]
        const ahead = (part: number) =>
          stops.find((s) => {
            const r = s.getBoundingClientRect()
            return !s.classList.contains('on') && r.left + r.width / 2 > car.left + car.width * part && r.left + r.width * 0.6 < innerWidth
          })
        // Der Wurf dauert, bis dahin ist das Auto weiter. Deshalb lieber etwas treffen, das noch ganz vor ihm steht.
        const next = (thrown && ahead(1.25)) || ahead(0.75)
        if (id === 'race' || id === 'rocket') noise('whoosh')
        else if (id === 'fire') noise('pour')
        else if (!next) play('honk')
        if (!next) return
        next.classList.add('on')
        if (thrown) ghost('flying', thrown, next, new DOMRect(car.left + car.width * 0.72, car.top + car.height * 0.12, car.width * 0.12, car.width * 0.12))
        if (id === 'ice') play('ding')
        later(() => {
          play(id === 'ice' ? 'giggle' : 'plop')
          next.querySelector('.guest')?.classList.add('happy')
          sparkle(next, 12)
        }, thrown ? MOVE_MS : 150)
      })
      let arrived = false
      later(() => {
        arrived = true
        target = () => undefined
        root.classList.remove('rolling')
        lot.classList.add('happy')
        play('honk')
        sparkle(road.querySelector('.garage-goal')!, 30)
        // Beim Bremsen nickt das Fahrzeug
        bounce(lot.firstElementChild, ['rotate(0)', 'rotate(1.8deg)', 'rotate(-0.8deg)'], 700, { origin: '78% 96%' })
        for (const fan of road.querySelectorAll('.garage-fans .guest')) fan.classList.add('happy')
        cheer(road.querySelector<HTMLElement>('.buddy'), true)
      }, DRIVE_MS)
      later(() => onDone([CARS[id].driver[0], ...fans]), DRIVE_MS + 1600)
    }

    // --- Größen: Alles richtet sich nach dem Platz, so passt es auf iPad und Smartphone

    const side = () => root.classList.contains('side')
    const layout = () => {
      const w = stage.clientWidth
      const h = stage.clientHeight
      const phone = isPhone()
      const wide = w > h
      // Quer am Smartphone steht die Kiste rechts, unten wäre für das Fahrzeug kein Platz mehr
      const sideways = phone && wide
      const gap = phone ? 6 : 12
      const touch = phone ? 60 : 106
      const edge = phone ? 12 : 24
      const px = (name: string, value: number) => root.style.setProperty(`--${name}`, `${Math.floor(value)}px`)

      // Kiste: so wenige Reihen, dass die Tippflächen gerade noch groß genug sind
      const n = tray.children.length
      let lines = 0
      let size = 0
      do {
        lines++
        size = Math.min(phone ? 84 : 124, ((sideways ? h : w) - 3 * gap) / Math.ceil(n / lines) - gap)
      } while (n && size < (phone ? 48 : 106) && lines < 4)
      const thick = n ? lines * (size + gap) + 2 * gap : 0

      // Karte: quer als Spalte links, hochkant als Zeile neben dem Haus
      const shown = phase === 'arrive' || phase === 'fix'
      const row = w - touch - edge
      const cell = wide ? Math.min(phone ? 58 : 88, (h - (sideways ? 0 : 150) - 2 * gap) / jobs.length - gap) : Math.min(touch - 2 * gap, (row - 2 * gap) / jobs.length - gap)
      const left = wide && shown ? cell + 3 * gap : 0
      const buttons = wide && phase === 'paint' ? touch + 2 * gap : 0
      const area = { w: w - left - (sideways ? thick : 0) - buttons, h: h - (sideways ? 0 : thick) }

      const ratio = BOX.w / BOX.h
      const driving = phase === 'drive'
      const road = h * 0.24
      const lotW = driving ? Math.min(w * 0.6, h * 0.55 * ratio) : Math.min(area.w, (area.h - (phone ? 10 : 50)) * ratio)
      const lotH = lotW / ratio
      px('lot', lotW)
      px('lot-h', lotH)
      px('lot-x', driving ? w * 0.03 : left + (area.w - lotW) / 2)
      px('lot-y', driving ? (id === 'rocket' ? (h - lotH) * 0.45 : h - road * 0.55 - lotH * 0.96) : (area.h - lotH) * 0.6)
      // Rund und so groß, dass sich zwei Stellen nicht überlappen
      px('spot', Math.max(phone ? 44 : 105, (lotW / BOX.w) * 88))
      px('near-x', left)
      px('near-w', area.w)
      px('near-h', area.h)
      px('road', road)
      px('stop', Math.min(w * 0.3, h * (id === 'fire' ? 0.48 : 0.33)))
      px('head', wide ? 0 : -(touch + edge))
      px('cell', cell)
      px('card', wide ? cell + 2 * gap : jobs.length * (cell + gap) + gap)
      px('g', gap)
      px('tap', size)
      px('thick', thick)
      px('tray', sideways ? thick : Math.ceil(n / lines) * (size + gap) + 2 * gap)
      px('touch', touch)
      root.classList.toggle('wide', wide)
      root.classList.toggle('side', sideways)
    }
    const resize = new ResizeObserver(layout)
    resize.observe(stage)
    wakeGuests(root)
    const stopHints = hints(root, () => HINT_AFTER_S[jobs.some(isDone) ? 'later' : 'first'], () => target())

    root.append(start)
    stage.append(root)
    enter('arrive')
    target = () => start
    noise('motor')
    if (!calm.matches) {
      root.classList.add('rolling')
      // Nur das Fahrzeug kommt herein, die Hebebühne steht schon da und gibt unter ihm nach
      picture.animate([{ transform: 'translateX(-1400px)' }, { transform: 'translateX(12px)', offset: 0.85 }, { transform: 'none' }], { duration: 1500, easing: 'ease-out' })
      bounce(picture, ['translateY(0)', 'translateY(8px)', 'translateY(-3px)'], 350, { delay: 1500 })
      later(() => root.classList.remove('rolling'), 1300)
    }

    return () => {
      timers.forEach((t) => clearTimeout(t))
      stopHints()
      resize.disconnect()
      wall.remove()
      moveScene()
    }
  },
}
