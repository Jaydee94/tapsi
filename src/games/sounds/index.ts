import './sounds.css'
import { animalName, animalSvg, guestSvg } from '../../art/animals.ts'
import { barnBack, barnFront, waves } from '../../art/barn.ts'
import { paw } from '../../art/icons.ts'
import { loadSamples, play, sample, soundEnabled, stopSample } from '../../audio.ts'
import { isPhone, puff, sparkle } from '../../effects.ts'
import { onTap } from '../../tap.ts'
import { guestHead, hints } from '../common.ts'
import type { Game } from '../types.ts'
import { CALL_MS, createRounds, LEVELS, type Caller } from './logic.ts'

const FILES = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../../sounds/*.mp3', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [path.split('/').pop()!.slice(0, -4), url]),
)
const ARRIVE_MS = 900
const PAUSE_MS = 250
/** Bei langsamem WLAN wartet der erste Ruf so lange auf die Aufnahmen */
const LOAD_MS = 3000
const WIN_MS = 2300
/** Nach so vielen Fehlversuchen oder Wiederholungen zeigt das Fenster den Schatten. */
const HELP_AFTER = 2

const icon = `<svg viewBox="0 0 120 100" aria-hidden="true"><svg x="6" y="8" width="84" height="84" viewBox="0 0 100 100">${animalSvg('cow', 'a')}</svg>
  <g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M92 58q6 9 0 18"/><path d="M103 50q11 17 0 34"/></g></svg>`

export const sounds: Game = {
  id: 'sounds',
  name: 'Tiergeräusche',
  icon,
  levels: LEVELS.normal.length,

  start(stage, mode, levelNumber, onDone) {
    const rounds = createRounds(LEVELS[mode][levelNumber - 1]!)
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))
    const loaded = loadSamples(FILES)
    const ready = soundEnabled() ? Promise.race([loaded, new Promise<void>((ok) => later(ok, LOAD_MS))]) : Promise.resolve()

    const root = document.createElement('div')
    root.className = 'sounds'
    root.innerHTML = `<button class="barn" aria-label="Noch einmal hören">
        <svg viewBox="0 0 200 196" aria-hidden="true">${barnBack}</svg>
        <span class="shadow"></span><span class="inside"></span><svg viewBox="0 0 200 196" aria-hidden="true">${barnFront}${waves}</svg><span class="callers"></span></button>
      <div class="herd"></div>`
    stage.append(root)
    const barn = root.querySelector<HTMLElement>('.barn')!
    const shadow = barn.querySelector('.shadow')!
    const inside = barn.querySelector('.inside')!
    const slots = barn.querySelector('.callers')!
    const herd = root.querySelector<HTMLElement>('.herd')!
    let round = rounds[0]!
    let index = 0
    /** Wie viele Laute schon richtig zugeordnet sind */
    let found = 0
    let help = 0
    let won = true
    /** Der Stall ruft gerade, auch in den Pausen eines Konzerts */
    let calling = false
    /** Zählt hoch, sobald etwas Neues passiert. Was für einen älteren Stand geplant war, fällt aus. */
    let turn = 0
    const thisTurn = (fn: () => void, ms: number) => {
      const mine = turn
      later(() => mine === turn && fn(), ms)
    }
    const animals = () => [...herd.querySelectorAll<HTMLElement>('.guest')]

    const quiet = () => {
      turn++
      calling = false
      stopSample()
      barn.classList.remove('calling')
      shadow.classList.remove('shown')
      for (const slot of slots.children) slot.classList.remove('now')
      for (const el of animals()) el.classList.remove('hungry', 'no')
    }

    const show = (id: Caller) => {
      shadow.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${animalSvg(id, 'a')}</svg>`
      shadow.classList.add('shown')
    }

    /** Der Stall ruft die Laute der Runde nacheinander, `only` nur diesen einen. */
    function call(only?: number) {
      quiet()
      calling = true
      let wait = 0
      let silent = false
      for (const [i, id] of round.calls.entries()) {
        if (only !== undefined && i !== only) continue
        thisTurn(() => {
          // Neu starten, damit jeder Laut im Konzert sichtbar einzeln kommt
          barn.classList.remove('calling')
          void barn.offsetWidth
          barn.classList.add('calling')
          silent = !sample(id)
          slots.children[i]?.classList.add('now')
          if (silent || help >= HELP_AFTER) show(id)
        }, wait)
        wait += CALL_MS[id]
        thisTurn(() => {
          barn.classList.remove('calling')
          slots.children[i]?.classList.remove('now')
          shadow.classList.remove('shown')
        }, wait)
        wait += PAUSE_MS
      }
      thisTurn(() => {
        calling = false
        // Ohne Ton wäre ein einzelner Ruf sonst spurlos vorbei
        if (help >= HELP_AFTER || (silent && round.calls.length === 1)) show(round.calls[found]!)
      }, wait - PAUSE_MS)
    }

    function answer(el: HTMLElement, id: Caller) {
      // Solange es selbst ruft, ist ein weiterer Tipp nur ein Doppeltipp
      if (won || el.classList.contains('hungry')) return
      quiet()
      sample(id)
      el.classList.add('hungry')
      if (id !== round.calls[found]) {
        // Das Tier ruft selbst und schüttelt den Kopf, dann kommt der gesuchte Laut noch einmal
        help++
        thisTurn(() => {
          el.classList.remove('hungry')
          el.classList.add('no')
          play('boing')
        }, CALL_MS[id])
        thisTurn(() => call(found), CALL_MS[id] + 900)
        return
      }
      const slot = slots.children[found++]
      if (slot) {
        slot.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${animalSvg(id, 'a')}</svg>`
        slot.classList.add('filled')
      }
      won = found === round.calls.length
      thisTurn(() => {
        el.classList.remove('hungry')
        if (won) win(el, id)
        else if (help >= HELP_AFTER) show(round.calls[found]!)
      }, CALL_MS[id])
    }

    function win(el: HTMLElement, id: Caller) {
      play('match')
      // Aus dem Tor kommt ein Freund, das Tier selbst steht ja am Zaun
      inside.innerHTML = `<svg viewBox="0 0 100 132" aria-hidden="true">${guestSvg(id, 'b')}</svg>`
      inside.classList.add('guest', 'happy')
      barn.classList.add('open')
      puff(barn.querySelector('.door')!, 6)
      for (const other of round.calls.length > 1 ? animals() : [el]) other.classList.add('happy')
      later(() => sparkle(inside, 20), 350)
      later(() => {
        index++
        if (index === rounds.length) return onDone()
        begin()
      }, WIN_MS)
    }

    function begin() {
      round = rounds[index]!
      found = help = 0
      won = false
      barn.classList.remove('open')
      inside.classList.remove('guest', 'happy')
      inside.innerHTML = ''
      shadow.innerHTML = ''
      slots.innerHTML = round.calls.length > 1 ? `<i><svg viewBox="0 0 100 100" aria-hidden="true">${paw('#d9bd84')}</svg></i>`.repeat(round.calls.length) : ''
      herd.innerHTML = ''
      for (const id of round.choices) {
        const el = document.createElement('button')
        el.className = 'guest'
        el.dataset.animal = id
        el.setAttribute('aria-label', animalName(id, 'a'))
        el.innerHTML = guestHead(id, 'a')
        onTap(el, () => answer(el, id))
        herd.append(el)
      }
      layout()
      turn++
      thisTurn(() => {
        const mine = turn
        void ready.then(() => mine === turn && call())
      }, ARRIVE_MS)
    }

    onTap(barn, () => {
      // Wer hämmert, soll den Ruf trotzdem zu Ende hören
      if (won || calling) return
      help++
      call()
    })

    const stopHints = hints(
      root,
      () => (index ? 7 : 5),
      () => (won || calling ? undefined : help < HELP_AFTER ? barn : herd.querySelector(`[data-animal=${round.calls[found]}]`)),
    )

    // --- Größen: quer steht der Stall links, hochkant oben

    const layout = () => {
      const w = stage.clientWidth
      const h = stage.clientHeight
      const phone = isPhone()
      const wide = w > h
      const gap = phone ? 8 : 20
      const barnWidth = wide ? Math.min(w * 0.42, h * 0.9) : Math.min(w * 0.72, h * 0.4)
      const width = wide ? w - barnWidth - 3 * gap : w - 2 * gap
      const height = wide ? h : h - barnWidth * 0.98 - 3 * gap
      const count = round.choices.length
      let columns = 1
      let size = 0
      for (let c = 1; c <= count; c++) {
        const s = Math.min(width / c - gap, (height / Math.ceil(count / c) - gap) / 1.32, 250)
        if (s > size) [size, columns] = [s, c]
      }
      root.classList.toggle('wide', wide)
      for (const [name, value] of Object.entries({ barn: barnWidth, head: size, gap, herd: columns * (size + gap) })) root.style.setProperty(`--${name}`, `${Math.floor(value)}px`)
    }
    window.addEventListener('resize', layout)
    begin()

    return () => {
      turn++
      timers.forEach(clearTimeout)
      stopHints()
      stopSample()
      window.removeEventListener('resize', layout)
    }
  },
}
