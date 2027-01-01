import './style.css'
import { book } from './art/album.ts'
import { ANIMAL_IDS, tapsiFace, type AnimalId } from './art/animals.ts'
import { again, gear, home, paw, star } from './art/icons.ts'
import { logo } from './art/logo.ts'
import { bunting, frame, initPaper } from './art/paper.ts'
import { scene } from './art/scene.ts'
import { shade } from './art/shade.ts'
import { pack } from './art/stickers.ts'
import { initAudio, noise, play, setSoundEnabled, soundEnabled } from './audio.ts'
import { affordable, openBook } from './book.ts'
import { drawPack } from './collection.ts'
import { bounce, burst, calm, initTouchSparks, land, moveScene, resizeFrom, sparkle } from './effects.ts'
import { guestHead, hints, lookAt } from './games/common.ts'
import { games } from './games/index.ts'
import { shuffle } from './games/shuffle.ts'
import { MODES, type Game, type Mode } from './games/types.ts'
import { openPack } from './pack.ts'
import { addStar, MAX_STARS, stars, syncStars } from './progress.ts'
import { addUnstuck, earnSticker, stickers, syncStickers, unstuck } from './stickers.ts'
import { load, save } from './storage.ts'
import { onHold, onRelease, onTap, settle } from './tap.ts'
import { initToys } from './toys.ts'

const HOLD_MS = 1500
/** Mehr Kacheln passen nicht auf einen Bildschirm, dann wird gewischt */
const FITTING = 14
/** So lange nimmt die Feier noch keine Tipps an, die eigentlich dem Spiel galten */
const PARTY_REST_MS = 1300
/** Der neue Stern ist gelandet, siehe `.newest` */
const STAR_MS = 700
/** So lange kippt ein alter Bildschirm weg, und so schnell geht der Vorhang zu und wieder auf */
const LEAVE_MS = 350
const CURTAIN_MS = { shut: 250, open: 450 }
/** Wer auf Start und Stufenwahl so lange nichts tut, dem zeigt die Hand eine Kachel */
const HINT_AFTER_S = 8
const BALLOONS = ['#f0604a', '#f6b73c', '#35a1a8', '#4fa36b', '#7b4b94']
const CONFETTI = ['#f0604a', '#f6b73c', '#4fa36b', '#35a1a8', '#7b4b94', '#fffaef']

initPaper()
document.querySelector('#scene')!.innerHTML = scene + frame
const app = document.querySelector<HTMLElement>('#app')!
let mode: Mode = load('mode') === 'hard' ? 'hard' : 'normal'
let stopGame: (() => void) | undefined

/** Leert den Bildschirm. Jeder Wechsel läuft hier durch, damit kein Spiel im Hintergrund weiterläuft. */
function screen(className: string): HTMLElement {
  stopGame?.()
  stopGame = undefined
  const el = document.createElement('main')
  el.className = `screen ${className}`
  // Im Spiel rückt der Bühnenrand nach außen
  document.body.classList.toggle('playing', className === 'play')
  // Der Fokus der Tastatur ginge mit dem alten Bildschirm verloren
  el.tabIndex = -1
  // Die alte Kulisse kippt nach unten weg, die neue steht schon dahinter. Hinter dem Vorhang wird einfach getauscht.
  const old = app.querySelector<HTMLElement>('.screen:not(.leaving)')
  app.replaceChildren(el)
  if (old && !calm.matches && !curtain.isConnected) {
    old.classList.add('leaving')
    old.setAttribute('aria-hidden', 'true')
    app.append(old)
    setTimeout(() => old.remove(), LEAVE_MS)
  }
  el.focus({ preventScroll: true })
  settle(el)
  return el
}

const curtain = document.createElement('div')
curtain.className = 'curtain'
curtain.innerHTML = '<i></i><i></i>'
/** Papiervorhang zu, dahinter umbauen, wieder auf. Nur zum Start einer Runde. */
function behindCurtain(build: () => void) {
  if (calm.matches) return build()
  if (curtain.isConnected) return
  curtain.classList.remove('opening')
  document.body.append(curtain)
  setTimeout(() => {
    build()
    curtain.classList.add('opening')
    setTimeout(() => curtain.remove(), CURTAIN_MS.open)
  }, CURTAIN_MS.shut)
}

function button(className: string, label: string, html: string, action?: () => void, listen: typeof onRelease = onTap): HTMLButtonElement {
  const el = document.createElement('button')
  el.className = className
  el.setAttribute('aria-label', label)
  el.innerHTML = html
  if (action) {
    listen(el, () => {
      play('tap')
      action()
    })
  }
  return el
}

const bear = (className: string) => `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true">${tapsiFace}</svg>`
/** Schwierig: Tapsi mit Stirnband, bereit für etwas Großes */
const heroBear = `<svg viewBox="0 0 100 100" aria-hidden="true">${tapsiFace}${shade(
  '<path d="M84 36q14-8 15 4-6 8-15 4zM84 42q10 6 7 18-9-2-10-14z" fill="#c8362c"/><path d="M13 34q37-18 74 0l2 11q-39-17-78 0z" fill="#e4342a"/><path d="M50 21l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd546"/>',
)}</svg>`
const homeButton = () => button('round', 'Zur Startseite', home, showHome)

function showHome() {
  void syncStars()
  const el = screen('home')
  moveScene()
  el.innerHTML = `<div class="logo">${logo}</div>`
  // Tapsi schaut dem Finger nach und kichert, wenn man ihn antippt
  const face = el.querySelector<HTMLElement>('.logo')!
  for (const type of ['pointerdown', 'pointermove'] as const) el.addEventListener(type, (e) => lookAt(face, e))
  face.addEventListener('pointerdown', () => {
    if (face.classList.contains('happy')) return
    play('giggle')
    face.classList.add('happy')
    setTimeout(() => face.classList.remove('happy'), 1200)
  })
  const list = document.createElement('div')
  list.className = 'games'
  games.forEach((game, i) => {
    const tile = button('game', game.name, game.icon, () => showLevels(game, tile.firstElementChild!.getBoundingClientRect()))
    tile.style.setProperty('--i', String(i))
    list.append(tile)
  })
  const settings = button('round settings-button', 'Einstellungen: lange drücken', gear)
  onHold(settings, HOLD_MS, showSettings)
  const album = button('round album-button', 'Stickeralbum', book, showAlbum)
  const waiting = () => album.classList.toggle('waiting', unstuck().length > 0 || affordable())
  waiting()
  void syncStickers().then(waiting)
  el.append(list, album, settings)
  // Die Hand zeigt auf das erste Spiel ohne Stern
  const fresh = games.findIndex((g) => !MODES.some((m) => Array.from({ length: g.levels }, (_, i) => stars(g.id, m, i + 1)).some(Boolean)))
  stopGame = hints(el, () => HINT_AFTER_S, () => list.children[Math.max(0, fresh)])
}

/** Bühne neben dem Haus-Knopf, `start` füllt sie und gibt die Stopp-Funktion zurück */
function show(start: (stage: HTMLElement) => () => void) {
  const el = screen('play')
  moveScene(0, 2, 1.1)
  const stage = document.createElement('div')
  stage.className = 'stage'
  el.append(homeButton(), stage)
  stopGame = start(stage)
}
const showAlbum = () => show(openBook)

const starRow = (earned: number) =>
  Array.from({ length: MAX_STARS }, (_, i) =>
    `<svg class="${i < earned ? 'earned' : ''}" viewBox="0 0 100 100" aria-hidden="true">${star}</svg>`,
  ).join('')

/**
 * Schwierigkeit und Stufe, für jedes Spiel gleich. Die Schwierigkeit gilt für alle Spiele und bleibt auf dem Gerät gespeichert.
 * `from`: Dort lag das Bild der Kachel, es wandert als Schild neben die Gesichter.
 */
function showLevels(game: Game, from?: DOMRect) {
  const el = screen('play')
  moveScene(0, 2, 1.1)
  const choice = document.createElement('div')
  const swipe = game.levels > FITTING
  choice.className = swipe ? 'choice swipe' : 'choice'
  const listen = swipe ? onRelease : onTap
  const modes = document.createElement('div')
  modes.className = 'modes'
  const sign = document.createElement('span')
  sign.className = 'sign'
  sign.innerHTML = game.icon
  modes.append(sign)
  const picks = MODES.map((m) => {
    const pick = button('round mode', m === 'normal' ? 'Normal' : 'Schwierig', m === 'normal' ? bear('') : heroBear, () => {
      if (m === mode) return land(pick.firstElementChild)
      mode = m
      save('mode', m)
      showMode()
      showStars()
      pick.classList.add('cheering')
      setTimeout(() => pick.classList.remove('cheering'), 1100)
      for (const tile of list.children) bounce(tile, ['rotate(0)', 'rotate(-2.5deg)', 'rotate(2deg)'], 350)
    })
    modes.append(pick)
    return pick
  })
  const showMode = () => picks.forEach((pick, i) => pick.setAttribute('aria-pressed', String(MODES[i] === mode)))
  showMode()
  const list = document.createElement('div')
  // Ein ganzes Kochbuch braucht ein Raster statt einer Reihe
  list.className = game.levels > 6 ? 'levels many' : game.variants ? `levels many few${game.levels === 4 ? ' four' : ''}` : 'levels'
  for (let level = 1; level <= game.levels; level++) {
    const variant = game.variants?.[level - 1]
    const paws = `<svg viewBox="0 0 100 100" aria-hidden="true">${paw('#f6b73c')}</svg>`.repeat(level)
    list.append(button('level', '', `${variant?.icon ?? `<span class="paws">${paws}</span>`}<span class="stars"></span>`, () => startGame(game, level), listen))
  }
  const showStars = () =>
    list.querySelectorAll('.level:not(.free)').forEach((tile, i) => {
      const earned = stars(game.id, mode, i + 1)
      tile.setAttribute('aria-label', `${game.variants?.[i]?.name ?? `Stufe ${i + 1}`}, ${earned} von ${MAX_STARS} Sternen`)
      tile.querySelector('.stars')!.innerHTML = starRow(earned)
    })
  showStars()
  // Bei langsamem WLAN treffen die Sterne erst ein, wenn die Kacheln schon stehen
  void syncStars().then(() => el.isConnected && showStars())
  // Ganz unten würde das freie Spiel niemand finden
  if (game.free) list[swipe ? 'prepend' : 'append'](button('level free', 'Freies Spiel', game.icon, () => startGame(game, 0), listen))
  ;[...list.children].forEach((tile, i) => (tile as HTMLElement).style.setProperty('--i', String(i)))
  choice.append(modes, list)
  el.append(homeButton(), choice)
  if (from) resizeFrom(sign, from)
  stopGame = hints(el, () => HINT_AFTER_S, () => [...list.children].find((tile) => !tile.matches('.free') && !tile.querySelector('.earned')) ?? list.firstElementChild)
}

function startGame(game: Game, level: number) {
  behindCurtain(() => {
    const el = screen('play')
    const stage = document.createElement('div')
    stage.className = 'stage'
    el.append(homeButton(), stage)
    stopGame = game.start(stage, mode, level, (dancers) => celebrate(el, game, level, dancers))
  })
}

/** Mehr Bilder aus dem Spiel gleichzeitig wären zu viel für alte iPads */
const MEMENTOS = 5

function confetti(layer: HTMLElement, picture: string) {
  for (let i = 0; i < MEMENTOS; i++) {
    const card = document.createElement('span')
    card.className = 'memento'
    card.style.left = `${4 + i * 21}%`
    card.style.animationDelay = `${0.3 + ((i * 3) % MEMENTOS) * 0.45}s`
    card.innerHTML = picture
    layer.append(card)
  }
  for (let i = 0; i < 48; i++) {
    const bit = document.createElement('i')
    bit.style.left = `${Math.random() * 100}%`
    bit.style.backgroundColor = CONFETTI[i % CONFETTI.length]!
    bit.style.animationDelay = `${Math.random() * 1.2}s`
    bit.style.animationDuration = `${2.2 + Math.random() * 1.6}s`
    layer.append(bit)
  }
}

/** Ballons steigen auf und platzen beim Antippen. Manche tragen ein Bild aus dem Spiel. */
function balloons(layer: HTMLElement, picture: string) {
  for (let i = 0; i < 12; i++) {
    const balloon = document.createElement('span')
    balloon.className = 'party-balloon'
    balloon.style.left = `${(i * 37) % 92}%`
    balloon.style.animationDelay = `${i * 0.45}s`
    balloon.innerHTML = `<svg viewBox="0 0 100 190" aria-hidden="true">${shade(
      `<path d="M50 112q-14 26 2 44t-4 32" fill="none" stroke="#ffffff" stroke-width="3"/><path d="M50 4c28 0 42 22 42 46 0 30-24 54-42 56C32 104 8 80 8 50 8 26 22 4 50 4zM42 118l8-14 8 14z" fill="${BALLOONS[i % BALLOONS.length]!}"/>`,
    )}</svg>${i % 3 ? '' : `<span class="memento">${picture}</span>`}`
    onTap(balloon, () => {
      const { left, top, width } = balloon.getBoundingClientRect()
      burst(left + width / 2, top + width * 0.6, 16, width, 22, true)
      noise('puff')
      balloon.remove()
    })
    layer.append(balloon)
  }
}

/** Sterne sprühen an wechselnden Stellen, ruhig nacheinander. */
function starShower(layer: HTMLElement) {
  for (let i = 0; i < 6; i++)
    setTimeout(() => {
      if (layer.isConnected) burst(innerWidth * (0.12 + ((i * 0.37) % 0.76)), innerHeight * (0.15 + ((i * 0.23) % 0.35)), 26, Math.min(innerWidth, innerHeight) * 0.24, 26, true)
    }, 300 + i * 550)
}
/** Die Tiere verbeugen sich reihum, von links nach rechts und wieder von vorn. */
function bows(layer: HTMLElement) {
  const order = [0, 2, 3, 1]
  const bow = (i: number) =>
    setTimeout(() => {
      if (!layer.isConnected) return
      const dancer = layer.querySelector(`.dancer-${order[i % 4]}`)
      bounce(dancer, ['scale(1)', 'scale(1.05, 0.72)', 'scale(1.05, 0.72)', 'scale(0.98, 1.05)'], 900)
      bow(i + 1)
    }, i ? 700 : 900)
  bow(0)
}
/** So wird gefeiert, jedes Mal zufällig anders als beim letzten Mal */
const PARTIES = [confetti, balloons, starShower, bows]
let lastParty: (typeof PARTIES)[number] | undefined

/** `animals`: Wer mitgespielt hat, tanzt mit. Fehlende Plätze füllen andere. */
function celebrate(el: HTMLElement, game: Game, level: number, animals: AnimalId[] = []) {
  play('done')
  addStar(game.id, mode, level)
  const arts = drawPack()
  const had = new Set(stickers().map((s) => s.art))
  const fresh = arts.map((art, i) => !had.has(art) && arts.indexOf(art) === i)
  // Gleich gutschreiben: Auch wer die Tüte liegen lässt, behält den Inhalt
  for (const art of arts) earnSticker(art)
  addUnstuck(arts.filter((_, i) => fresh[i]))
  const layer = document.createElement('div')
  layer.className = 'celebrate'
  layer.innerHTML = bunting
  const party = shuffle(PARTIES.filter((p) => p !== lastParty))[0]!
  lastParty = party
  party(layer, game.variants?.[level - 1]?.icon ?? game.icon)
  // Vier Tiere tanzen mit
  ;[...new Set([...shuffle(animals), ...shuffle(ANIMAL_IDS)])].slice(0, 4).forEach((animal, i) => {
    const dancer = document.createElement('div')
    dancer.className = `guest happy dancer dancer-${i}`
    dancer.innerHTML = guestHead(animal, 'a')
    onTap(dancer, () => {
      play('giggle')
      sparkle(dancer, 10)
    })
    layer.append(dancer)
  })
  const next = button('again', 'Noch einmal', `<span class="stars">${starRow(stars(game.id, mode, level))}</span>${bear('cheer happy')}<span class="round">${again}</span>`, () => startGame(game, level))
  layer.append(next, button('reward', 'Stickertüte öffnen', pack, () => show((stage) => openPack(stage, arts, fresh, showAlbum, () => startGame(game, level)))))
  // Vor dem Haus-Knopf einfügen, damit er über der Feier erreichbar bleibt
  el.prepend(layer)
  settle(layer, PARTY_REST_MS)
  // Gefeiert wird der neue Stern, die alten stehen schon da
  const newest = [...next.querySelectorAll('.earned')].pop()
  newest?.classList.add('newest')
  setTimeout(() => newest?.isConnected && sparkle(newest, 24), STAR_MS)
}

function showSettings() {
  const el = screen('settings')
  const panel = document.createElement('section')
  panel.innerHTML = `<h1>Für Eltern</h1>
    <p>Damit dein Kind im Spiel bleibt, schalte auf iPad und iPhone den Geführten Zugriff ein (Einstellungen, Bedienungshilfen), auf Android das Anpinnen von Apps.</p>`
  const sound = document.createElement('button')
  sound.className = 'row'
  const render = () => {
    sound.textContent = soundEnabled() ? 'Ton ist an' : 'Ton ist aus'
    sound.setAttribute('aria-pressed', String(soundEnabled()))
  }
  render()
  onTap(sound, () => {
    setSoundEnabled(!soundEnabled())
    render()
    play('match')
  })
  const close = document.createElement('button')
  close.className = 'row primary'
  close.textContent = 'Fertig'
  onTap(close, showHome)
  panel.append(sound, close)
  el.append(panel)
}

// Zoomen, Scrollen und das Kontextmenü würden Kinder aus dem Spiel werfen.
for (const type of ['gesturestart', 'touchmove', 'contextmenu', 'dragstart']) {
  document.addEventListener(type, (e) => {
    if (type !== 'touchmove' || !(e.target as Element).closest('.swipe, .sideways')) e.preventDefault()
  }, { passive: false })
}

// Außer Kochbuch und Stickeralbum scrollt nichts. Tastatur und Bedienungshilfen schieben trotzdem, wenn etwas über den Rand ragt, und dann fehlt links ein Stück.
document.addEventListener('scroll', (e) => {
  const el = e.target as Element
  if (!el.matches?.('.swipe, .sideways')) el.scrollTo?.(0, 0)
}, true)

initAudio()
initTouchSparks()
initToys()
showHome()
