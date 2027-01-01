import './puzzle.css'
import { frame } from '../../art/paper.ts'
import { noise, play, tone } from '../../audio.ts'
import { burst, resizeFrom, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag } from '../../tap.ts'
import { hints, nudge, wakeGuests } from '../common.ts'
import { shuffle } from '../shuffle.ts'
import type { Game } from '../types.ts'
import { asImage, floor, icon, PICTURES, postcard } from './art.ts'
import { cell, cutOf, deal, H, measure, outlines, SIZES, touches, W, type Box, type Cut } from './logic.ts'
import { SHOWS } from './shows.ts'
import { figureEl, openTheatre } from './theatre.ts'

const HINT_AFTER_S = 6
/** So schnell rastet ein Teil ein */
const SNAP_MS = 200
/** Ein gezogenes Teil schwebt über dem Finger, sonst verdeckt ihn die Hand */
const LIFT = 54
/** Mehr Punkte hat das Bild nicht, feiner zeigt es kein iPad */
const PIXELS = 1.2
/** Bis der Vorhang fällt, darf das fertige Bild kurz wirken */
const ADMIRE_MS = 1300
/** Ab diesem Rand gehört ein Teil zur Figur. Im Kasten ist ringsum etwas Luft. */
const AIR = 34

/** Welche Vorstellung als nächste dran ist, reihum: So sieht das Kind nie zweimal nacheinander dieselbe. */
let turn = Math.floor(Math.random() * 3)

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((done) => {
    const img = new Image()
    img.onload = () => done(img)
    img.src = src
  })
function canvasOf(w: number, h: number) {
  const canvas = document.createElement('canvas')
  ;[canvas.width, canvas.height] = [Math.round(w), Math.round(h)]
  return { canvas, pen: canvas.getContext('2d')! }
}

/** Schneidet ein Teil aus Pappe: Schatten, Kante, Bild, heller Schnitt */
function paintPiece(canvas: HTMLCanvasElement, cut: Cut, i: number, outline: string, picture: HTMLCanvasElement) {
  const pen = canvas.getContext('2d')!
  const { x, y } = cell(cut, i)
  const shape = new Path2D(outline)
  const scale = canvas.width / (cut.w + 2 * cut.m)
  const at = (dx: number, dy: number) => pen.setTransform(scale, 0, 0, scale, (cut.m - x + dx) * scale, (cut.m - y + dy) * scale)
  pen.setTransform(1, 0, 0, 1, 0, 0)
  pen.clearRect(0, 0, canvas.width, canvas.height)
  at(4, 8)
  pen.fillStyle = 'rgba(29, 20, 51, 0.24)'
  pen.fill(shape)
  at(0, 4)
  pen.fillStyle = '#b99a6b'
  pen.fill(shape)
  at(0, 0)
  pen.save()
  pen.clip(shape)
  pen.drawImage(picture, 0, 0, W, H)
  pen.lineWidth = 4
  pen.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  pen.stroke(shape)
  pen.restore()
  pen.lineWidth = 1.4
  pen.strokeStyle = 'rgba(60, 35, 40, 0.45)'
  pen.stroke(shape)
}

export const puzzle: Game = {
  id: 'puzzle',
  name: 'Tapsis Puzzle',
  icon,
  levels: PICTURES.length,
  variants: PICTURES.map((picture) => ({ name: picture.name, icon: postcard(picture) })),

  start(stage, mode, level, onDone) {
    const picture = PICTURES[level - 1]!
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))
    let layout = () => {}
    let target: () => Element | null | undefined = () => undefined
    let closeTheatre = () => {}

    // Der Bühnenboden reicht über den ganzen Bildschirm, deshalb liegt der Bühnenrand hier noch einmal davor
    const root = document.createElement('div')
    root.className = 'puzzle'
    root.innerHTML = `<div class="puzzle-floor">${floor}</div>${frame}`
    const meadow = document.querySelector<SVGElement>('.scene')!
    meadow.style.visibility = 'hidden'
    const button = (className: string, label: string, parent: HTMLElement) => {
      const el = document.createElement('button')
      el.className = className
      el.setAttribute('aria-label', label)
      parent.append(el)
      return el
    }

    // --- Das Bild ohne die Figuren, die schon wach sind. Die bewegen sich selbst.

    const full = canvasOf(W * PIXELS, H * PIXELS)
    full.pen.scale(PIXELS, PIXELS)
    const awake = new Set<string>()
    let compose = () => {}
    const loaded = Promise.all([loadImage(asImage(picture.back)), ...Object.values(picture.figures).map(({ body, box }) => loadImage(asImage(body, box)))]).then(([back, ...figures]) => {
      // Nur einmal aus der Zeichnung rechnen, das dauert auf alten iPads
      const scenery = canvasOf(W * PIXELS, H * PIXELS)
      scenery.pen.drawImage(back!, 0, 0, W * PIXELS, H * PIXELS)
      compose = () => {
        full.pen.drawImage(scenery.canvas, 0, 0, W, H)
        Object.entries(picture.figures).forEach(([name, { box }], i) => awake.has(name) || full.pen.drawImage(figures[i]!, ...box))
      }
      compose()
    })

    // --- Zuerst die Größe aussuchen: das Bild, auseinandergezogen in seine Teile

    const choice = document.createElement('div')
    choice.className = 'puzzle-choice'
    stage.append(root, choice)
    for (const size of SIZES[mode]) {
      const cut = cutOf(size)
      const count = cut.cols * cut.rows
      const pick = button('puzzle-pick', `${count} Teile`, choice)
      const gap = 46
      const sheet = canvasOf((W + gap * cut.cols) * 0.5, (H + gap * cut.rows) * 0.5)
      pick.append(sheet.canvas)
      onTap(pick, () => {
        if (!choice.isConnected) return
        play('tap')
        choice.remove()
        target = () => undefined
        void loaded.then(() => root.isConnected && begin(cut))
      })
      void loaded.then(() => {
        sheet.pen.scale(0.5, 0.5)
        outlines(cut).forEach((outline, i) => {
          const one = canvasOf((cut.w + 2 * cut.m) * 0.5, (cut.h + 2 * cut.m) * 0.5).canvas
          paintPiece(one, cut, i, outline, full.canvas)
          const { x, y } = cell(cut, i)
          sheet.pen.drawImage(one, x - cut.m + gap * ((i % cut.cols) + 0.5), y - cut.m + gap * (Math.floor(i / cut.cols) + 0.5), cut.w + 2 * cut.m, cut.h + 2 * cut.m)
        })
      })
    }
    target = () => choice.firstElementChild

    // --- Puzzeln

    function begin(cut: Cut) {
      const count = cut.cols * cut.rows
      const shapes = outlines(cut)
      const placed = new Set<number>()
      let slots: (number | undefined)[] = []
      let rest = shuffle(shapes.map((_, i) => i))
      /** Angetipptes Teil, es wartet auf einen Platz */
      let chosen: number | undefined
      let size = measure(root.clientWidth, root.clientHeight, cut)

      const box = (className: string) => {
        const el = document.createElement('div')
        el.className = className
        root.append(el)
        return el
      }
      const board = box('puzzle-board')
      const ground = canvasOf(W * PIXELS, H * PIXELS)
      board.append(ground.canvas)
      ground.pen.scale(PIXELS, PIXELS)
      // Bei Normal liegt das Bild blass auf dem Brett
      if (mode === 'normal') {
        ground.pen.globalAlpha = 0.36
        ground.pen.drawImage(full.canvas, 0, 0, W, H)
        ground.pen.globalAlpha = 1
        ground.pen.strokeStyle = 'rgba(110, 80, 50, 0.45)'
        ground.pen.lineWidth = 4
        ground.pen.lineCap = 'round'
        ground.pen.setLineDash([2, 11])
        for (const shape of shapes) ground.pen.stroke(new Path2D(shape))
      }
      const tray = box('puzzle-tray')
      const places = box('puzzle-places')
      const pieces = shapes.map((shape, i) => {
        const el = button('puzzle-piece', `Teil ${i + 1}`, root)
        const { canvas } = canvasOf((cut.w + 2 * cut.m) * PIXELS, (cut.h + 2 * cut.m) * PIXELS)
        paintPiece(canvas, cut, i, shape, full.canvas)
        el.append(canvas)
        onTapOrDrag(el, (from, finger) => {
          if (placed.has(i)) return true
          if (!finger) {
            choose(i)
            return true
          }
          // Es zählt, wo das Teil schwebt, und auch, wo der Finger hinzeigt
          const home = middle(i)
          const [x, y] = [from.left + from.width / 2, from.top + from.height / 2 - LIFT]
          const reach = Math.min(cut.w, cut.h) * size.k * 0.55
          if (Math.min(Math.hypot(x - home.x, y - home.y), Math.hypot(finger.x - home.x, finger.y - home.y)) > reach) {
            noise('scratch')
            return false
          }
          const [w, h] = [(cut.w + 2 * cut.m) * size.k, (cut.h + 2 * cut.m) * size.k]
          place(i, new DOMRect(x - w / 2, y - h / 2, w, h))
          return true
        })
        return el
      })
      // Felder zum Antippen, nur solange ein Teil gewählt ist
      const cells = shapes.map((_, i) => {
        const el = button('puzzle-cell', `Platz ${i + 1}`, places)
        onTap(el, () => {
          if (chosen === undefined) return
          const piece = pieces[chosen]!
          if (chosen === i) return place(i, piece.getBoundingClientRect())
          choose(undefined)
          play('boing')
          nudge(piece)
        })
        return el
      })
      const figures = box('puzzle-figures')

      // Schwierig: Das Brett ist leer, dafür hängt die Vorlage daneben. Antippen macht sie groß.
      const poster = mode === 'hard' ? button('puzzle-poster', 'Vorlage ansehen', root) : undefined
      if (poster) {
        poster.append(loadedPoster())
        const zoom = (big: boolean) => {
          if (poster.classList.contains('big') === big) return
          const from = poster.getBoundingClientRect()
          poster.classList.toggle('big', big)
          layout()
          resizeFrom(poster, from, SNAP_MS * 1.5)
        }
        onTap(poster, () => {
          play('flip')
          zoom(!poster.classList.contains('big'))
        })
        root.addEventListener('pointerdown', (e) => poster.contains(e.target as Node) || zoom(false))
      }
      function loadedPoster() {
        const small = canvasOf(W, H)
        small.pen.drawImage(full.canvas, 0, 0, W, H)
        return small.canvas
      }

      const middle = (i: number) => {
        const { x, y } = cell(cut, i)
        return { x: size.x + (x + cut.w / 2) * size.k, y: size.y + (y + cut.h / 2) * size.k }
      }
      const put = (el: HTMLElement, [x, y, w, h]: Box) => {
        for (const [side, value] of Object.entries({ left: x, top: y, width: w, height: h })) el.style.setProperty(side, `${value}px`)
      }
      layout = () => {
        size = measure(root.clientWidth, root.clientHeight, cut)
        const { x, y, k, pad, small } = size
        ;({ slots, rest } = deal(slots, rest, size.slots.length))
        put(board, [x - pad, y - pad, W * k + 2 * pad, H * k + 2 * pad])
        board.style.padding = `${pad}px`
        put(tray, size.tray)
        put(places, [x, y, W * k, H * k])
        cells.forEach((el, i) => put(el, [cell(cut, i).x * k, cell(cut, i).y * k, cut.w * k, cut.h * k]))
        figures.style.transform = `translate(${x}px, ${y}px) scale(${k})`
        const [w, h] = [(cut.w + 2 * cut.m) * k, (cut.h + 2 * cut.m) * k]
        pieces.forEach((el, i) => {
          const slot = slots.indexOf(i)
          el.classList.toggle('waiting', slot < 0 && !placed.has(i))
          if (slot < 0 && !placed.has(i)) return
          const at = placed.has(i) ? middle(i) : size.slots[slot]!
          const s = placed.has(i) ? 1 : small
          put(el, [at.x - (w * s) / 2, at.y - (h * s) / 2, w * s, h * s])
          // Beim Ziehen so groß wie auf dem Brett, die Hinweis-Hand zieht es dorthin. 1.15 vergrößert `onTapOrDrag` schon.
          el.style.setProperty('--grow', String(1.03 / s / 1.15))
          el.style.setProperty('--lift', `${-LIFT / 1.15}px`)
          el.style.setProperty('--to-x', `${middle(i).x - at.x}px`)
          el.style.setProperty('--to-y', `${middle(i).y - at.y}px`)
        })
        if (poster) put(poster, poster.classList.contains('big') ? [x - pad, y - pad, W * k + 2 * pad, H * k + 2 * pad] : size.poster)
      }

      function choose(i: number | undefined) {
        if (chosen !== undefined) pieces[chosen]!.classList.remove('chosen')
        chosen = i
        root.classList.toggle('choosing', i !== undefined)
        if (i === undefined) return
        pieces[i]!.classList.add('chosen')
        play('flip')
      }

      function place(i: number, from: DOMRect) {
        choose(undefined)
        placed.add(i)
        slots = slots.map((s) => (s === i ? undefined : s))
        const el = pieces[i]!
        el.classList.add('placed')
        el.tabIndex = -1
        cells[i]!.remove()
        layout()
        resizeFrom(el, from, SNAP_MS)
        play('plop')
        const { x, y } = middle(i)
        burst(x, y, 12, cut.w * size.k * 0.7, 20, true)
        wake()
        if (placed.size < count) return
        target = () => undefined
        later(() => {
          play('match')
          sparkle(board, 30)
        }, 300)
        later(() => {
          root.classList.add('finished')
          closeTheatre = openTheatre(root, picture, SHOWS[level - 1]![turn++ % 3]!, later, onDone)
        }, ADMIRE_MS)
      }

      /** Liegt eine Figur ganz, verlässt sie das Bild und wird lebendig. */
      function wake() {
        for (const [name, figure] of Object.entries(picture.figures)) {
          if (awake.has(name) || shapes.some((_, i) => !placed.has(i) && touches(cut, i, figure.box, AIR))) continue
          awake.add(name)
          compose()
          shapes.forEach((shape, i) => touches(cut, i, figure.box, -cut.m) && paintPiece(pieces[i]!.firstElementChild as HTMLCanvasElement, cut, i, shape, full.canvas))
          const el = figureEl(figure, 'puzzle-figure guest')
          const cheer = () => {
            el.classList.add('happy')
            nudge(el)
            later(() => el.classList.remove('happy'), 1400)
          }
          onTap(el, () => {
            play('giggle')
            cheer()
          })
          figures.append(el)
          cheer()
          const order = awake.size
          later(() => tone([523, 587, 659, 784, 880, 1047][order - 1]!), 150)
        }
      }

      layout()
      target = () => (chosen === undefined ? pieces[slots.find((s) => s !== undefined)!] : cells[chosen])
    }

    wakeGuests(root)
    const stopHints = hints(stage, () => HINT_AFTER_S, () => target())
    const resize = new ResizeObserver(() => layout())
    resize.observe(root)

    return () => {
      timers.forEach((t) => clearTimeout(t))
      stopHints()
      closeTheatre()
      resize.disconnect()
      meadow.style.visibility = ''
    }
  },
}
