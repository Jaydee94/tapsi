// Das Theater nach dem letzten Teil: Vorhang zu, Umbau, Vorhang auf, Vorstellung
import type { AnimalId } from '../../art/animals.ts'
import { noise, play } from '../../audio.ts'
import { bounce, calm, sparkle } from '../../effects.ts'
import { onTap } from '../../tap.ts'
import { guestHead, nudge } from '../common.ts'
import { asImage, LODGE, SNEEZES, VALANCE, type Figure, type Picture } from './art.ts'
import { H, W } from './logic.ts'

/** Dauer, bis der Vorhang ganz auf oder zu ist */
const CURTAIN_MS = 1100
export const AUDIENCE: AnimalId[] = ['cow', 'frog', 'sheep', 'pig', 'rabbit', 'duck']
/** In den letzten Augenblicken jeder Vorstellung verbeugen sich alle */
const BOW_MS = 900
/** Mehr geworfene Blumen liegen nie auf der Bühne */
const FLOWERS = 8

/** Figur als Element in Bildmaßen, der Kasten sitzt an ihrem Platz */
export function figureEl({ body, box: [x, y, w, h] }: Figure, className: string): HTMLElement {
  const el = document.createElement('div')
  el.className = className
  el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`
  el.innerHTML = `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${body}</svg>`
  return el
}

/** Wohin und wie: Verschiebung vom Platz im Bild, Größe, Drehung in Grad und Dauer */
export interface Move {
  scale?: number
  turn?: number
  ms?: number
}
export class Actor {
  el: HTMLElement
  private turn = 0
  private scale = 1
  /** Was beim Antippen zusätzlich passiert */
  onPoke = () => {}
  constructor(figure: Figure) {
    this.el = figureEl(figure, 'puzzle-actor guest')
    onTap(this.el, () => {
      play('giggle')
      sparkle(this.el, 8)
      nudge(this.el.firstElementChild)
      this.onPoke()
    })
  }
  private at(x: number, y: number, { scale = 1, turn = 0 }: Move) {
    ;[this.turn, this.scale] = [turn, scale]
    return `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${scale})`
  }
  /** Gleitet dorthin, mit `ms: 0` ist die Figur sofort da. */
  go(x: number, y: number, move: Move = {}): this {
    const { ms = 600 } = move
    if (!ms) this.el.style.transition = 'none'
    this.el.style.transform = this.at(x, y, move)
    void this.el.offsetWidth
    this.el.style.transition = `transform ${ms}ms ease-in-out`
    return this
  }
  /** Fliegt im Bogen dorthin, `high` über dem höheren der beiden Punkte */
  arc(x: number, y: number, high: number, move: Move = {}): this {
    // Startet, wo die Figur gerade zu sehen ist, auch mitten in der Bewegung
    const { e, f } = new DOMMatrix(getComputedStyle(this.el).transform)
    const from = this.at(e, f, { turn: this.turn, scale: this.scale })
    const top = `translate(${(e + x) / 2}px, ${Math.min(f, y) - high}px) rotate(${(move.turn ?? 0) / 2}deg) scale(${move.scale ?? 1})`
    const to = this.at(x, y, move)
    this.el.style.transition = 'none'
    this.el.style.transform = to
    if (!calm.matches) this.el.animate([{ transform: from, easing: 'cubic-bezier(.3,.6,.6,1)' }, { transform: top, easing: 'cubic-bezier(.4,0,.7,.4)' }, { transform: to }], move.ms ?? 700)
    return this
  }
  /** Bewegung und Miene: `dance`, `shiver`, `sway`, `float`, dazu `happy` und `hungry` (staunt) aus common.css */
  mood(names = ''): this {
    this.el.className = `puzzle-actor guest ${names}`
    return this
  }
  /** Andere Zeichnung an derselben Stelle */
  swap(figure: Figure): this {
    const next = figureEl(figure, '')
    for (const side of ['left', 'top', 'width', 'height'] as const) this.el.style[side] = next.style[side]
    this.el.replaceChildren(...next.childNodes)
    return this
  }
}

export interface Theatre {
  /** Die Figuren des Bildes, sie stehen schon da */
  cast: Record<string, Actor>
  at(ms: number, fn: () => void): void
  /** Neue Figur ganz vorne, oder hinter `behind` */
  put(figure: Figure, behind?: Actor): Actor
  /** Ganzes Bild, eingeblendet vor der Kulisse und hinter allen Figuren */
  backdrop(body: string): void
  /** Vordergrund des Bildes, falls es einen hat */
  front?: Actor
  /** Die Zuschauer: staunen, ducken sich, jubeln */
  crowd(mood: '' | 'hungry' | 'duck' | 'happy'): void
  /** Schleudert Teilchen in einen Winkelbereich, sie fallen herunter */
  spray(x: number, y: number, bits: string[], count: number, angles: [number, number], far: number): void
  /** Lässt das ganze Bild einmal hüpfen */
  quake(): void
}

/** `run` bestimmt den Ablauf und gibt zurück, wie lange er dauert. Die Uhr läuft ab offenem Vorhang. */
export type Show = (t: Theatre) => number

export function openTheatre(root: HTMLElement, { back, front, figures }: Picture, show: Show, later: (fn: () => void, ms: number) => void, onDone: (dancers: AnimalId[]) => void): () => void {
  const el = document.createElement('div')
  el.className = 'puzzle-theatre'
  el.innerHTML = `<div class="puzzle-house"><div class="puzzle-set"><img class="puzzle-back" alt=""></div></div><div class="puzzle-crowd">${AUDIENCE.map((a) => `<div class="guest">${guestHead(a, 'a')}</div>`).join('')}</div>
    <div class="puzzle-lodge"></div><div class="puzzle-curtain"></div><div class="puzzle-curtain right"></div><div class="puzzle-valance"></div>`
  const part = (name: string) => el.querySelector<HTMLElement>(`.puzzle-${name}`)!
  const set = part('set')
  part('back').setAttribute('src', asImage(back))
  part('lodge').style.backgroundImage = LODGE
  part('valance').style.backgroundImage = VALANCE
  const imageOf = (body: string): Figure => ({ body: `<image width="${W}" height="${H}" href="${asImage(body)}"/>`, box: [0, 0, W, H] })

  const put = (figure: Figure, behind?: Actor) => {
    const actor = new Actor(figure)
    set.insertBefore(actor.el, behind?.el ?? null)
    return actor
  }
  // Der Vordergrund ist Teil der Kulisse und nimmt keine Tipps an
  const ahead = front ? put(imageOf(front)) : undefined
  if (ahead) ahead.el.className = 'puzzle-actor'
  const cast = Object.fromEntries(Object.entries(figures).map(([name, figure]) => [name, put(figure)]))
  const first = Object.values(cast)[0]!

  /** Bildmaße auf den Bildschirm: 4 : 3, unten bleibt Platz für die Zuschauer */
  const fit = () => {
    const [w, h] = [root.clientWidth, root.clientHeight]
    const k = Math.min(w / (W + 100), h / (H + 110))
    const [left, top] = [(w - W * k) / 2, (h - (H + 20) * k) / 2]
    // Gerafft bedeckt jede Hälfte nur noch den Streifen neben dem Bild, zugezogen ist sie 51 % breit
    for (const [name, value] of Object.entries({ k, gather: Math.max(0.02, left / (w * 0.51)), left: `${left}px`, top: `${top}px`, wide: `${w / k}px`, rest: `${h - top - (H - 30) * k}px` })) el.style.setProperty(`--${name}`, String(value))
  }
  fit()
  root.append(el)
  const watch = new ResizeObserver(fit)
  watch.observe(root)

  const t: Theatre = {
    cast, put, front: ahead,
    at: (ms, fn) => later(fn, ms),
    backdrop: (body) => {
      const night = put(imageOf(body), first)
      night.el.className = 'puzzle-actor puzzle-fade'
    },
    crowd: (mood) => {
      part('crowd').className = `puzzle-crowd open ${mood}`
      for (const guest of part('crowd').children) guest.className = `guest ${mood}`
    },
    spray: (x, y, bits, count, [from, to], far) => {
      if (calm.matches) return
      for (let i = 0; i < count; i++) {
        const b = document.createElement('div')
        b.className = 'puzzle-bit'
        b.style.cssText = `left:${x - 28}px;top:${y - 28}px`
        b.innerHTML = bits[i % bits.length]!
        set.append(b)
        const angle = ((from + Math.random() * (to - from)) * Math.PI) / 180
        const way = far * (0.2 + 0.8 * Math.sqrt(Math.random()))
        const [dx, dy, spin] = [Math.cos(angle) * way, Math.sin(angle) * way, Math.random() * 540]
        b.animate([
          { transform: 'scale(.2)', easing: 'cubic-bezier(.1,.7,.3,1)' },
          { transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg)`, offset: 0.3, easing: 'ease-in' },
          { transform: `translate(${dx * 1.1}px, ${H - y + 60}px) rotate(${spin * 2}deg)` },
        ], 2800 + Math.random() * 1800).onfinish = () => b.remove()
      }
    },
    quake: () => nudge(set),
  }

  /** Mitspielen: Wer ins Publikum tippt, löst eine Welle aus. Sonst fliegt von dort eine Blume an die Stelle. Der Ablauf wartet nie darauf. */
  const seats = [...part('crowd').children]
  onTap(el, (e) => {
    const at = e.target as Element
    if (!el.classList.contains('staged') || at.closest('.puzzle-actor')) return
    const seat = seats.findIndex((guest) => guest.contains(at))
    if (seat >= 0) return seats.forEach((guest, i) => i !== seat && bounce(guest.querySelector('.head'), ['scale(1)', 'translateY(-18%)', 'scale(1.04, 0.94)'], 450, { delay: Math.abs(i - seat) * 90 }))
    const r = set.getBoundingClientRect()
    const [x, y] = [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]
    if (calm.matches || x < 0 || x > W || y < 0 || y > H || set.querySelectorAll('.puzzle-flower').length >= FLOWERS) return
    const flower = document.createElement('div')
    flower.className = 'puzzle-bit puzzle-flower'
    flower.style.cssText = `left:${x - 45}px;top:${y - 45}px`
    flower.innerHTML = SNEEZES[2]![Math.floor(Math.random() * 4)]!
    set.append(flower)
    noise('whoosh')
    const from = ((Math.round((x / W) * 5) + 0.5) / 6) * W - x
    flower.animate([
      { transform: `translate(${from}px, ${H - y}px) scale(0.6)`, easing: 'cubic-bezier(.2,.7,.5,1)' },
      { transform: `translate(${from / 3}px, -70px) rotate(200deg) scale(1.2)`, offset: 0.22, easing: 'ease-in' },
      { transform: 'rotate(360deg)', offset: 0.35 },
      { transform: 'rotate(360deg)', opacity: 1, offset: 0.85 },
      { transform: 'rotate(360deg) scale(0.5)', opacity: 0 },
    ], 2200).onfinish = () => flower.remove()
  })

  // Auf, zu, umbauen, auf: Solange der Vorhang zu ist, wird aus dem Puzzle die Bühne.
  void el.offsetWidth
  el.classList.add('closed')
  noise('whoosh')
  later(() => {
    el.classList.add('staged')
    // Was das Theater verdeckt, soll auf alten iPads keine Rechenzeit kosten
    root.classList.add('showing')
    t.crowd('')
  }, CURTAIN_MS)
  later(() => {
    el.classList.remove('closed')
    play('done')
    // Der Vorhang bleibt offen, dahinter wird gefeiert
    const ms = show(t)
    later(() => set.querySelectorAll('.puzzle-actor.guest > svg').forEach((actor) => bounce(actor, ['scale(1)', 'scale(1.06, 0.8)', 'scale(1.06, 0.8)'], BOW_MS - 100)), ms - BOW_MS)
    later(() => onDone(AUDIENCE), ms)
  }, CURTAIN_MS + 300)
  return () => watch.disconnect()
}
