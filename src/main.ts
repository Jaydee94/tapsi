import './style.css'
import { tapsiFace } from './art/animals.ts'
import { again, gear, home, paw, star } from './art/icons.ts'
import { logo } from './art/logo.ts'
import { scene } from './art/scene.ts'
import { initAudio, play, setSoundEnabled, soundEnabled } from './audio.ts'
import { initTouchSparks, sparkle } from './effects.ts'
import { games } from './games/index.ts'
import { AGES, type Age, type Game } from './games/types.ts'
import { addStar, MAX_STARS, stars, syncStars } from './progress.ts'
import { load, save } from './storage.ts'
import { onHold, onTap } from './tap.ts'
import { initToys } from './toys.ts'

const HOLD_MS = 1500
const CONFETTI = ['#d9534f', '#f4b942', '#2f4b7c', '#fff8e7', '#e67f96']

document.querySelector('#scene')!.innerHTML = scene
const app = document.querySelector<HTMLElement>('#app')!
let age: Age = AGES.find((a) => String(a) === load('age')) ?? 3
let stopGame: (() => void) | undefined

/** Leert den Bildschirm. Jeder Wechsel läuft hier durch, damit kein Spiel im Hintergrund weiterläuft. */
function screen(className: string): HTMLElement {
  stopGame?.()
  stopGame = undefined
  const el = document.createElement('main')
  el.className = `screen ${className}`
  app.replaceChildren(el)
  return el
}

function button(className: string, label: string, html: string, action?: () => void): HTMLButtonElement {
  const el = document.createElement('button')
  el.className = className
  el.setAttribute('aria-label', label)
  el.innerHTML = html
  if (action) {
    onTap(el, () => {
      play('tap')
      action()
    })
  }
  return el
}

const bear = (className: string) => `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true">${tapsiFace}</svg>`
const homeButton = () => button('round', 'Zur Startseite', home, showHome)

function showHome() {
  void syncStars()
  const el = screen('home')
  el.innerHTML = `<div class="logo">${logo}</div>`
  const list = document.createElement('div')
  list.className = 'games'
  for (const game of games) list.append(button('game', game.name, game.icon, () => showLevels(game)))
  const settings = button('round settings-button', 'Einstellungen: lange drücken', gear)
  onHold(settings, HOLD_MS, showSettings)
  el.append(list, settings)
}

const starRow = (earned: number) =>
  Array.from({ length: MAX_STARS }, (_, i) =>
    `<svg class="${i < earned ? 'earned' : ''}" viewBox="0 0 100 100" aria-hidden="true">${star}</svg>`,
  ).join('')

/** Alter und Stufe, für jedes Spiel gleich. Das Alter gilt für alle Spiele und bleibt auf dem Gerät gespeichert. */
function showLevels(game: Game) {
  const el = screen('play')
  const choice = document.createElement('div')
  choice.className = 'choice'
  const ages = document.createElement('div')
  ages.className = 'ages'
  for (const a of AGES) {
    const label = a === 6 ? '6 Jahre und älter' : `${a} Jahre`
    const pick = button('round age', label, a === 6 ? '6+' : String(a), () => {
      age = a
      save('age', String(a))
      showLevels(game)
    })
    pick.setAttribute('aria-pressed', String(a === age))
    ages.append(pick)
  }
  const list = document.createElement('div')
  // Ein ganzes Kochbuch braucht ein Raster statt einer Reihe
  list.className = game.levels > 6 ? 'levels many' : 'levels'
  for (let level = 1; level <= game.levels; level++) {
    const variant = game.variants?.[level - 1]
    const paws = `<svg viewBox="0 0 100 100" aria-hidden="true">${paw('#f4b942')}</svg>`.repeat(level)
    const earned = stars(game.id, age, level)
    const html = `${variant?.icon ?? `<span class="paws">${paws}</span>`}<span class="stars">${starRow(earned)}</span>`
    list.append(button('level', `${variant?.name ?? `Stufe ${level}`}, ${earned} von ${MAX_STARS} Sternen`, html, () => startGame(game, level)))
  }
  if (game.free) list.append(button('level free', 'Freies Spiel', game.icon, () => startGame(game, 0)))
  choice.append(ages, list)
  el.append(homeButton(), choice)
}

function startGame(game: Game, level: number) {
  const el = screen('play')
  const stage = document.createElement('div')
  stage.className = 'stage'
  el.append(homeButton(), stage)
  stopGame = game.start(stage, age, level, () => celebrate(el, game, level))
}

function celebrate(el: HTMLElement, game: Game, level: number) {
  play('done')
  addStar(game.id, age, level)
  const layer = document.createElement('div')
  layer.className = 'celebrate'
  for (let i = 0; i < 48; i++) {
    const bit = document.createElement('i')
    bit.style.left = `${Math.random() * 100}%`
    bit.style.background = CONFETTI[i % CONFETTI.length]!
    bit.style.animationDelay = `${Math.random() * 1.2}s`
    bit.style.animationDuration = `${2.2 + Math.random() * 1.6}s`
    layer.append(bit)
  }
  const next = button('again', 'Noch einmal', `<span class="stars">${starRow(stars(game.id, age, level))}</span>${bear('cheer')}<span class="round">${again}</span>`, () => startGame(game, level))
  layer.append(next)
  // Vor dem Haus-Knopf einfügen, damit er über der Feier erreichbar bleibt
  el.prepend(layer)
  next.querySelectorAll('.earned').forEach((s) => sparkle(s, 14))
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
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false })
}

initAudio()
initTouchSparks()
initToys()
showHome()
