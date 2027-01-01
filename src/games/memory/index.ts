import './memory.css'
import { ANIMAL_IDS, animalName, animalSvg } from '../../art/animals.ts'
import { paw } from '../../art/icons.ts'
import { shade } from '../../art/shade.ts'
import { play, tone } from '../../audio.ts'
import { bounce, isPhone, sparkle } from '../../effects.ts'
import { onTap } from '../../tap.ts'
import { buddy, cheer, hints, lookAt, wakeGuests } from '../common.ts'
import type { Game } from '../types.ts'
import { closeOpen, createDeck, fitGrid, flip, isDone, LEVELS } from './logic.ts'

const MAX_CARD = 250
/** Das gekippte Brett wird vorne größer als seine Grundfläche. */
const TILT_SPACE = 0.91
const FLIP_MS = 420
const MISMATCH_MS = 1500
const DONE_DELAY_MS = 1900
const HINT_AFTER_S = 7
/** Länger tanzt ein gefundenes Paar nicht, danach blinzelt und zuckt es weiter wie jedes offene Tier */
const DANCE_MS = 1500
/** Bei zwei verschiedenen schauen sich die Tiere erst an, dann holen die Karten aus und drehen sich nacheinander zurück */
const PUZZLED_MS = 450
const SWING_MS = 1280
const WAVE_MS = 60
/** Jedes Paar klingt höher, in Halbtönen über dem tiefen c */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]
/** So hoch muss der Platz über oder neben dem Brett sein, damit Tapsi dahinter hervorschauen kann */
const TAPSI = { least: 46, most: 130 }

const icon = `<svg viewBox="0 0 120 100" aria-hidden="true">
  ${shade(`<g transform="rotate(-10 40 55)"><rect x="9" y="22" width="56" height="70" rx="12" fill="#2d1432" opacity=".25"/>
    <rect x="8" y="17" width="58" height="72" rx="12" fill="#1c3163"/><rect x="8" y="12" width="58" height="72" rx="12" fill="#4a74c0"/></g>`)}
  <svg x="14" y="27" width="42" height="42" viewBox="0 0 100 100">${paw('#f6b73c')}</svg>
  ${shade(`<g transform="rotate(8 80 55)"><rect x="50" y="21" width="62" height="72" rx="12" fill="#2d1432" opacity=".25"/>
    <rect x="51" y="16" width="60" height="74" rx="12" fill="#d9bd84"/><rect x="51" y="11" width="60" height="74" rx="12" fill="#fff8e7"/></g>`)}
  <svg x="55" y="22" width="54" height="54" viewBox="0 0 100 100">${animalSvg('cat', 'a')}</svg>
</svg>`

export const memory: Game = {
  id: 'memory',
  name: 'Memory',
  icon,
  levels: LEVELS.normal.length,

  start(stage, mode, levelNumber, onDone) {
    const level = LEVELS[mode][levelNumber - 1]!
    const deck = createDeck(level, ANIMAL_IDS)
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))
    let preview = level.previewMs > 0

    const table = document.createElement('div')
    table.className = 'memory'
    const board = document.createElement('div')
    board.className = 'memory-board'
    const tapsi = buddy('memory-tapsi')
    // Zuerst Tapsi, dann verdeckt ihn das Brett bis zur Nase
    table.append(tapsi, board)
    const buttons = deck.map((card, i) => {
      const button = document.createElement('button')
      button.className = 'memory-card'
      button.innerHTML = `<span class="memory-shadow"></span><span class="memory-flip">
        <span class="memory-edge"></span><span class="memory-edge"></span><span class="memory-edge"></span>
        <span class="memory-back"><svg viewBox="0 0 100 100" aria-hidden="true">${paw('#f6b73c')}</svg></span>
        <span class="memory-front"><svg viewBox="0 0 100 100" aria-hidden="true">${animalSvg(card.motif.animal, card.motif.variant)}</svg></span>
      </span><span class="memory-pointer"></span>`
      button.style.setProperty('--deal', `${i * 45}ms`)
      onTap(button, () => tap(i))
      board.append(button)
      return button
    })

    const render = () =>
      deck.forEach((card, i) => {
        const button = buttons[i]!
        const open = preview || card.state !== 'down'
        button.classList.toggle('open', open)
        button.classList.toggle('matched', card.state === 'matched')
        const { animal, variant } = card.motif
        button.setAttribute('aria-label', open ? animalName(animal, variant) : `Karte ${i + 1}`)
      })

    const flipOf = (i: number) => buttons[i]!.querySelector('.memory-flip')
    const wobble = (i: number) => bounce(flipOf(i), ['rotate(0)', 'rotate(-3deg)', 'rotate(3deg)'], 300, { origin: '50% 50%' })
    /** Verschiebt das nächste Umdrehen, so laufen mehrere Karten als Welle */
    const late = (i: number, ms: number) => buttons[i]!.style.setProperty('--late', `${ms}ms`)

    /** Gerade nicht dran: Verdecktes wackelt, offene Tiere hüpfen und kichern. */
    function poke(i: number) {
      if (!preview && deck[i]!.state === 'down') return wobble(i)
      play('giggle')
      bounce(buttons[i]!.querySelector('.memory-front svg'), ['scale(1)', 'scale(1.08, 0.88)', 'translateY(-12%) scale(0.96, 1.08)', 'scale(1.05, 0.94)'], 500)
    }

    /** „Nanu?“: Die beiden Tiere schauen sich an und neigen den Kopf zueinander. */
    function puzzled(pair: number[]) {
      bounce(tapsi.firstElementChild, ['rotate(0)', 'rotate(9deg)', 'rotate(9deg)'], 900)
      for (const [me, other] of [pair, [...pair].reverse()] as [number, number][]) {
        lookAt(buttons[me]!, buttons[other]!)
        const lean = buttons[me]!.getBoundingClientRect().left < buttons[other]!.getBoundingClientRect().left ? 6 : -6
        bounce(buttons[me]!.querySelector('.memory-front svg'), ['rotate(0)', `rotate(${lean}deg)`, `rotate(${lean}deg)`], 750)
      }
    }

    /** Alle Paare gefunden: Eine Welle läuft quer über das Brett. */
    function wave() {
      const [first] = buttons
      const gap = first!.offsetWidth
      for (const button of buttons) {
        const steps = Math.round((button.offsetLeft - first!.offsetLeft + button.offsetTop - first!.offsetTop) / gap)
        bounce(button.querySelector('.memory-flip'), ['scale(1)', 'translateY(-16%) scale(1.04)', 'scale(1.04, 0.96)'], 420, { delay: steps * WAVE_MS })
      }
    }

    function tap(i: number) {
      const result = preview ? 'ignored' : flip(deck, i)
      if (result === 'ignored') return poke(i)
      late(i, 0)
      render()
      lookAt(tapsi, buttons[i]!)
      later(() => bounce(flipOf(i), ['scale(1)', 'scale(1.04, 0.96)'], 160), FLIP_MS + 40)
      const found = deck.filter((c) => c.state === 'matched').length / 2
      if (result === 'match') tone(523 * 2 ** (SCALE[found - 1]! / 12))
      else play('flip')
      if (result === 'match') {
        // erst wenn die Karte liegt
        later(() => {
          deck.forEach((card, j) => {
            if (card.motif !== deck[i]!.motif) return
            sparkle(buttons[j]!)
            // Erst jubeln, wenn das Gesicht zu sehen ist
            buttons[j]!.classList.add('happy', `dance-${ANIMAL_IDS.indexOf(card.motif.animal) % 3}`)
            later(() => buttons[j]!.classList.remove('happy'), DANCE_MS)
          })
          play('match')
          cheer(tapsi)
        }, FLIP_MS)
      }
      if (result === 'mismatch') {
        const pair = [i, deck.findIndex((c, j) => c.state === 'up' && j !== i)]
        later(() => puzzled(pair), PUZZLED_MS)
        later(() => pair.forEach(wobble), SWING_MS)
        later(() => {
          late(pair[1]!, 150)
          closeOpen(deck)
          render()
        }, MISMATCH_MS)
      }
      if (isDone(deck)) {
        later(wave, FLIP_MS + 500)
        later(() => onDone([...new Set(deck.map((c) => c.motif.animal))]), DONE_DELAY_MS)
      }
    }

    // Liegt schon eine Karte offen, zeigt die Hand auf die passende, sonst auf irgendeine
    const stopHints = hints(table, () => HINT_AFTER_S, () => {
      if (preview) return
      const open = deck.filter((c) => c.state === 'up')
      if (open.length > 1) return
      const i = deck.findIndex((c) => c.state === 'down' && (!open[0] || c.motif === open[0].motif))
      return buttons[i]?.querySelector('.memory-pointer')
    })

    const layout = () => {
      const small = isPhone()
      const gap = small ? 7 : 16
      const padding = small ? 11 : 22
      const inner = (px: number) => px * TILT_SPACE - 2 * padding
      const { cols, size } = fitGrid(inner(stage.clientWidth), inner(stage.clientHeight), deck.length, gap)
      const card = Math.min(size, MAX_CARD)
      board.style.gap = `${gap}px`
      board.style.padding = `${padding}px`
      // Hochkant spaltenweise: Beim Drehen des Geräts bleiben Nachbarn Nachbarn, das Brett kippt nur
      board.style.gridAutoFlow = stage.clientWidth > stage.clientHeight ? 'row' : 'column'
      board.style.gridTemplateColumns = `repeat(${cols}, ${card}px)`
      board.style.gridTemplateRows = `repeat(${deck.length / cols}, ${card}px)`
      // Beim Umdrehen muss die Karte um ihre halbe Breite steigen, sonst taucht sie ins Brett.
      board.style.setProperty('--lift', `${card * 0.55}px`)
      // Tapsi schaut über die Oberkante, wo dort kein Platz ist, links daneben hervor
      const [b, s] = [board.getBoundingClientRect(), stage.getBoundingClientRect()]
      const [above, beside] = [b.top - s.top, b.left - s.left]
      const over = above >= TAPSI.least
      const head = Math.min(TAPSI.most, (over ? above : beside) * 1.3)
      tapsi.hidden = Math.max(above, beside) < TAPSI.least
      tapsi.style.cssText = over
        ? `width:${head}px;left:${b.left - s.left + b.width / 2 - head / 2}px;top:${above - head * 0.74}px`
        : `width:${head}px;left:${beside - head * 0.78}px;top:${above + b.height / 2 - head / 2}px;--peek:translateX(70%)`
    }
    const resize = new ResizeObserver(layout)
    resize.observe(stage)

    stage.append(table)
    layout()
    render()
    wakeGuests(table)
    if (preview) {
      later(() => buttons.forEach((_, i) => wobble(i)), level.previewMs - 350)
      later(() => {
        preview = false
        play('flip')
        buttons.forEach((_, i) => late(i, i * WAVE_MS))
        render()
      }, level.previewMs)
    }

    return () => {
      timers.forEach((t) => clearTimeout(t))
      stopHints()
      resize.disconnect()
    }
  },
}
