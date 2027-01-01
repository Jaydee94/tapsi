// Was mehrere Spiele brauchen
import './common.css'
import { animalName, guestSvg, tapsiFace, type AnimalId, type Variant } from '../art/animals.ts'
import { hand } from '../art/icons.ts'
import { shade } from '../art/shade.ts'
import { noise, play } from '../audio.ts'
import { bounce, fly, MOVE_MS, sparkle } from '../effects.ts'
import { onTap, onTapOrDrag } from '../tap.ts'

const flameOf = (outer: string, inner: string) =>
  shade(`<path d="M50 4c6 22 30 30 30 58a30 32 0 0 1-60 0c0-16 10-20 12-34 8 4 12 10 12 18 8-10 10-24 6-42z" fill="${outer}"/><path d="M50 44c2 12 14 16 14 30a14 16 0 0 1-28 0c0-12 10-14 14-30z" fill="${inner}"/>`)
export const flame = flameOf('#f0604a', '#ffd15c')
export const gasFlame = flameOf('#3f8fe8', '#bfe6fb')

export const inside = (el: Element, p: { x: number; y: number }) => {
  const r = el.getBoundingClientRect()
  return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom
}

/** Das nächste Tier zum Punkt, wenn er nah genug ist. So nah macht es auch den Mund auf. */
export function nearest(guests: HTMLElement[], p: { x: number; y: number }): HTMLElement | undefined {
  const far = (el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    return Math.hypot(p.x - r.left - r.width / 2, p.y - r.top - r.height / 2) / r.width
  }
  const [guest] = [...guests].sort((a, b) => far(a) - far(b))
  return guest && far(guest) < REACH ? guest : undefined
}
const REACH = 1.4

/** Spielt die Animation der Klasse `nudge` einmal ab. */
export function nudge(el: Element | null | undefined): void {
  if (!el) return
  el.classList.remove('nudge')
  void el.getBoundingClientRect() // startet die Animation neu
  el.classList.add('nudge')
  // Was sich in `el` bewegt, meldet sich hier auch, zählt aber nicht
  const end = (e: Event) => {
    if (e.target !== el) return
    el.classList.remove('nudge')
    el.removeEventListener('animationend', end)
  }
  el.addEventListener('animationend', end)
}

/** Fliegendes Abbild, das nach der Landung verschwindet */
export function ghost(className: string, content: string | Element, target: Element, from: DOMRect): void {
  const el = document.createElement('span')
  el.className = className
  if (typeof content === 'string') el.innerHTML = content
  else el.append(content)
  target.append(el)
  fly(el, from)
  setTimeout(() => el.remove(), MOVE_MS)
}

/** Gast am Tisch, gehört in ein Element mit der Klasse `guest` */
export const guestHead = (animal: AnimalId, variant: Variant) =>
  `<div class="head" role="img" aria-label="${animalName(animal, variant)}"><svg viewBox="0 0 100 132" aria-hidden="true">${guestSvg(animal, variant)}</svg></div>`

/** Dreht die Augen in `el` zum Finger oder zu einem anderen Element. `far`: so weit ist es weg */
export function lookAt(el: HTMLElement | SVGElement, to: Element | { clientX: number; clientY: number }): { far: number; width: number } {
  const r = el.getBoundingClientRect()
  const t = to instanceof Element ? to.getBoundingClientRect() : { left: to.clientX, top: to.clientY, width: 0, height: 0 }
  const [dx, dy] = [t.left + t.width / 2 - r.left - r.width / 2, t.top + t.height / 2 - r.top - r.height / 2]
  const far = Math.hypot(dx, dy) || 1
  el.style.setProperty('--look-x', `${(dx / far) * 3.5}px`)
  el.style.setProperty('--look-y', `${(dy / far) * 3.5}px`)
  return { far, width: r.width }
}

export const chefHat = shade('<g fill="#ffffff"><circle cx="30" cy="-14" r="17"/><circle cx="50" cy="-22" r="20"/><circle cx="70" cy="-14" r="17"/><path d="M26-10h48v26q-24-7-48 0z"/></g>')
/** Tapsi als Zuschauer, im Kochspiel mit Mütze (`hat`). Schaut zum Finger, sobald `wakeGuests` läuft, und kichert beim Antippen. */
export function buddy(className: string, hat = ''): HTMLElement {
  const el = document.createElement('div')
  el.className = `buddy ${className}`
  el.innerHTML = `<svg viewBox="0 ${hat ? -34 : 0} 100 ${hat ? 134 : 100}" aria-hidden="true">${tapsiFace}${hat && `<g class="hat">${hat}</g>`}</svg>`
  return el
}

/** Freut sich kurz mit: frohe Augen und ein Hüpfer. Wer gerade isst, macht einfach weiter. */
export function cheer(el: HTMLElement | null | undefined, sound = false): void {
  if (!el || el.matches('.cheering, .chewing, .yucky, .watching')) return
  el.classList.add('cheering')
  bounce(el.querySelector('.head') ?? el.firstElementChild, ['scale(1)', 'scale(1.08, 0.88)', 'translateY(-14%) scale(0.96, 1.08)', 'scale(1.06, 0.92)'], 600)
  if (sound) play('giggle')
  setTimeout(() => el.classList.remove('cheering'), 1100)
}

/**
 * Macht die Gäste und Tapsi in `root` lebendig: Sie schauen dem Finger nach, kichern beim Antippen und machen den Mund auf,
 * wenn Essen näher kommt. Wischen über ein bekleckertes Gesicht macht es sauber.
 */
export function wakeGuests(root: HTMLElement): void {
  const types = ['pointerdown', 'pointermove', 'pointerup'] as const
  // Am Dokument, damit Wischen auch ganz am Bildschirmrand beginnen darf
  const look = (e: PointerEvent) => {
    if (!root.isConnected) return types.forEach((type) => document.removeEventListener(type, look))
    const food = !!root.querySelector('.dragging')
    // Auch der Tapsi im Fertig-Knopf schaut hin
    for (const tapsi of root.querySelectorAll<HTMLElement>('.buddy, .ready')) lookAt(tapsi, e)
    const poked = e.type === 'pointerdown' && (e.target as Element).closest?.<HTMLElement>('.head, .buddy')
    // Knöpfe im Gesicht, etwa Kleckse, haben ihre eigene Aufgabe
    if (poked && root.contains(poked) && !(e.target as Element).closest('button')) cheer(poked.closest<HTMLElement>('.guest, .buddy'), true)
    for (const guest of root.querySelectorAll<HTMLElement>('.guest')) {
      const { far, width } = lookAt(guest, e)
      // Wer satt ist, will nichts mehr
      if (guest.classList.contains('fed')) continue
      if (food) guest.classList.remove('happy', 'licked')
      guest.classList.toggle('watching', food)
      // Was schon in den Mund fliegt, hält ihn offen
      if (!guest.querySelector('.bite')) guest.classList.toggle('hungry', food && far < width * REACH)
    }
    if (food || e.type !== 'pointermove') return
    for (const smear of root.querySelectorAll<HTMLElement>('.smear')) if (inside(smear, { x: e.clientX, y: e.clientY })) smear.click()
  }
  types.forEach((type) => document.addEventListener(type, look))
}

/** Lässt etwas aus einem Kopf aufsteigen. */
export function float(head: Element, className: string, html = '') {
  const el = document.createElement('span')
  el.className = `floaty ${className}`
  el.innerHTML = html
  head.append(el)
  setTimeout(() => el.remove(), 1400)
}
export const heart = `<svg viewBox="0 0 100 100" aria-hidden="true">${shade('<path d="M50 90C18 66 5 48 7 30 10 12 36 6 50 26 64 6 90 12 93 30 95 48 82 66 50 90z" fill="#f0508c"/>')}</svg>`

export interface Taste {
  /** `yuck`: verzieht lustig das Gesicht, isst aber auf */
  mood: 'love' | 'happy' | 'yuck'
  /** Farbe von Glasur oder Soße, färbt die Zunge */
  color?: string
  /** Zu viel Zucker: wirbelt herum */
  rush?: boolean
  burp?: boolean
  /** Bekleckert sich in dieser Farbe. `wiped` meldet, wenn das Kind es weggewischt hat. */
  mess?: string
  wiped?: () => void
}
const CHEW_MS = 800
/** So lange dauert `react` insgesamt */
export const REACT_MS = 2200

/** Das Essen fliegt in den offenen Mund, danach `react` aufrufen. */
export function feed(guest: HTMLElement, content: string | Element, from: DOMRect): void {
  guest.classList.remove('happy', 'licked')
  guest.classList.add('watching', 'hungry')
  ghost('bite', content, guest.querySelector('.head')!, from)
  // Die anderen schauen gespannt zu
  for (const other of guest.parentElement!.querySelectorAll<HTMLElement>('.guest')) if (other !== guest) lookAt(other, guest)
}

/** Kauen, dann die Reaktion */
export function react(guest: HTMLElement, taste: Taste, later: (fn: () => void, ms: number) => void): void {
  const head = guest.querySelector('.head')!
  guest.classList.remove('watching', 'hungry', 'happy', 'licked')
  guest.classList.add('chewing')
  guest.style.setProperty('--tongue', taste.color ?? '#ec6f7b')
  noise('munch')
  later(() => {
    guest.classList.remove('chewing')
    guest.classList.add(taste.mood === 'yuck' ? 'yucky' : 'happy')
    guest.classList.toggle('licked', !!taste.color)
    if (taste.mood === 'yuck') noise('raspberry')
    else {
      play('match')
      sparkle(head, 14)
    }
    if (taste.mood === 'love') for (const i of [0, 1, 2]) later(() => float(head, `heart-${i}`, heart), i * 180)
    // Bei Chili und Rülpser schunkeln die Nachbarn vor Lachen
    if (taste.rush || taste.burp)
      for (const other of guest.parentElement!.querySelectorAll('.guest:not(.chewing):not(.yucky)'))
        if (other !== guest) bounce(other.querySelector('.head'), ['rotate(0)', 'rotate(-6deg)', 'rotate(6deg)', 'rotate(-4deg)'], 900)
    if (taste.rush) {
      guest.classList.add('rush')
      noise('whoosh')
      for (const i of [1, 2, 3]) later(() => sparkle(head, 12), i * 250)
    }
    if (taste.burp)
      later(() => {
        noise('burp')
        float(head, 'burp')
      }, 750)
    if (taste.mess) smear(head, taste.mess, taste.wiped)
  }, CHEW_MS)
  later(() => guest.classList.remove('yucky', 'rush'), REACT_MS)
}

function smear(head: Element, color: string, wiped = () => {}) {
  const el = document.createElement('button')
  el.className = 'smear'
  el.setAttribute('aria-label', 'Gesicht abwischen')
  el.innerHTML = `<svg viewBox="0 0 100 70" aria-hidden="true">${shade(
    `<g fill="${color}" stroke="#2d1432" stroke-opacity=".5" stroke-width="2"><path d="M22 30q8-10 15-2 8 6 0 13-6 8-13 1-9-4-2-12z"/><path d="M66 38q10-8 15 1 4 9-5 12-10 2-12-5z"/><circle cx="40" cy="58" r="4"/><circle cx="60" cy="24" r="3.500"/><circle cx="82" cy="28" r="3"/></g>`,
  )}</svg>`
  const wipe = () => {
    if (!el.isConnected) return
    sparkle(el, 10)
    el.remove()
    play('giggle')
    wiped()
  }
  onTap(el, wipe)
  head.append(el)
}

/**
 * Das Festessen am Ende einer Runde: Jeder Gast bekommt ein Stück, das Kind bestimmt durch Tippen oder Ziehen, wann und wer.
 * `onDone` kommt erst, wenn alle satt sind und jedes Gesicht sauber ist. `next` ist das Ziel für die Hinweis-Hand.
 */
export function banquet(
  root: HTMLElement, guests: HTMLElement[], pieces: HTMLElement[], taste: (guest: HTMLElement, piece: number, last: boolean) => Taste,
  later: (fn: () => void, ms: number) => void, onDone: () => void,
): { next: () => Element | null | undefined } {
  const hungry = [...guests]
  let full = 0
  let over = false
  const finish = () => {
    if (over || full < pieces.length || root.querySelector('.smear')) return
    over = true
    later(onDone, 700)
  }
  pieces.forEach((el, i) =>
    onTapOrDrag(el, (from, point) => {
      const guest = point ? nearest(hungry, point) : hungry[0]
      const content = el.firstElementChild
      if (!guest || !content) return false
      hungry.splice(hungry.indexOf(guest), 1)
      guest.classList.add('fed')
      const last = !hungry.length
      root.classList.toggle('served', last)
      el.classList.add('given')
      // Der leere Teller wippt nach
      bounce(el, ['rotate(0)', 'rotate(-5deg)', 'rotate(4deg)'], 500)
      noise('whoosh')
      feed(guest, content, from)
      later(() => {
        react(guest, { ...taste(guest, i, last), wiped: finish }, later)
        later(() => {
          full++
          finish()
        }, REACT_MS)
      }, MOVE_MS)
      return true
    }),
  )
  return { next: () => pieces.find((p) => hungry.length && !p.classList.contains('given')) ?? root.querySelector('.smear') }
}

/**
 * Hilfe ohne Worte: Wer `seconds` nichts tut, dem zeigt eine Hand den nächsten Schritt. Gibt die Stopp-Funktion zurück.
 * Gezählt wird nur, solange es überhaupt etwas zu tun gibt.
 */
export function hints(root: HTMLElement, seconds: () => number, next: () => Element | null | undefined): () => void {
  const pointer = document.createElement('span')
  pointer.className = 'hand'
  pointer.innerHTML = hand
  let idle = 0
  root.addEventListener('pointerdown', () => {
    idle = 0
    clear()
  })
  // Wer gerade malt oder zieht, braucht keine Hilfe
  root.addEventListener('pointermove', () => (idle = 0))
  const clear = () => {
    pointer.remove()
    root.querySelector('.hint')?.classList.remove('hint')
  }
  const ticker = window.setInterval(() => {
    const target = next()
    idle = target ? idle + 1 : 0
    // Nichts mehr zu tun: Die Hand geht, auch ohne Tipp
    if (!target) clear()
    if (!target || idle < seconds() || pointer.isConnected) return
    target.classList.add('hint')
    target.append(pointer)
  }, 1000)
  return () => clearInterval(ticker)
}

/** Der zweite Tipp auf Fertig zählt erst nach kurzer Pause, sonst reicht Hämmern. Die Frage bleibt länger stehen, als die Hand braucht. */
const SURE_MS = { pause: 450, to: 15_000 }
/**
 * Fertig erst beim zweiten Tipp: Beim ersten fragt der Knopf nach (`asked`), beim zweiten geht es weiter (`sure`).
 * Gibt zurück, womit sich die Frage zurücknehmen lässt.
 */
export function askTwice(button: HTMLButtonElement, later: (fn: () => void, ms: number) => void, asked: () => void, sure: () => void): () => void {
  let since = 0
  let lastTap = 0
  const doubt = () => {
    since = 0
    button.classList.remove('sure')
  }
  onTap(button, () => {
    if (button.disabled) return
    const quick = Date.now() - lastTap < SURE_MS.pause
    lastTap = Date.now()
    if (since && quick) return
    if (since) {
      doubt()
      return sure()
    }
    const now = (since = Date.now())
    button.classList.add('sure')
    play('hello')
    asked()
    later(() => now === since && doubt(), SURE_MS.to)
  })
  return doubt
}
