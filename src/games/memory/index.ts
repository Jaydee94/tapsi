import './memory.css'
import { ANIMAL_IDS, animalName, animalSvg } from '../../art/animals.ts'
import { paw } from '../../art/icons.ts'
import { shade } from '../../art/shade.ts'
import { play } from '../../audio.ts'
import { isPhone, sparkle } from '../../effects.ts'
import { onTap } from '../../tap.ts'
import { hints } from '../common.ts'
import type { Game } from '../types.ts'
import { closeOpen, createDeck, fitGrid, flip, isDone, LEVELS } from './logic.ts'

const MAX_CARD = 250
/** Das gekippte Brett wird vorne größer als seine Grundfläche. */
const TILT_SPACE = 0.91
const FLIP_MS = 420
const MISMATCH_MS = 1500
const DONE_DELAY_MS = 1900
const HINT_AFTER_S = 7

const icon = `<svg viewBox="0 0 120 100" aria-hidden="true">
  ${shade(`<g transform="rotate(-10 40 55)"><rect x="9" y="22" width="56" height="70" rx="12" fill="#2d1432" opacity=".25"/>
    <rect x="8" y="17" width="58" height="72" rx="12" fill="#1c3163"/><rect x="8" y="12" width="58" height="72" rx="12" fill="#4a74c0"/></g>`)}
  <svg x="14" y="27" width="42" height="42" viewBox="0 0 100 100">${paw('#f4b942')}</svg>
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
    table.append(board)
    const buttons = deck.map((card, i) => {
      const button = document.createElement('button')
      button.className = 'memory-card'
      button.innerHTML = `<span class="memory-shadow"></span><span class="memory-flip">
        <span class="memory-edge"></span><span class="memory-edge"></span><span class="memory-edge"></span>
        <span class="memory-back"><svg viewBox="0 0 100 100" aria-hidden="true">${paw('#f4b942')}</svg></span>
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

    function tap(i: number) {
      if (preview) return
      const result = flip(deck, i)
      if (result === 'ignored') return
      render()
      play(result === 'match' ? 'match' : 'flip')
      if (result === 'match') {
        // erst wenn die Karte liegt
        later(() => {
          deck.forEach((card, j) => {
            if (card.motif !== deck[i]!.motif) return
            sparkle(buttons[j]!)
            // Erst jubeln, wenn das Gesicht zu sehen ist
            buttons[j]!.classList.add('happy', `dance-${ANIMAL_IDS.indexOf(card.motif.animal) % 3}`)
          })
        }, FLIP_MS)
      }
      if (result === 'mismatch') {
        later(() => {
          closeOpen(deck)
          render()
        }, MISMATCH_MS)
      }
      if (isDone(deck)) later(onDone, DONE_DELAY_MS)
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
    }
    const resize = new ResizeObserver(layout)
    resize.observe(stage)

    stage.append(table)
    layout()
    render()
    if (preview) {
      later(() => {
        preview = false
        play('flip')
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
