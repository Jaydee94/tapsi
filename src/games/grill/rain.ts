// Regenschauer: höchstens einmal je Runde und nur ein Spaß. Das Essen brät weiter, ohne Schirm hört er auch auf.
import './rain.css'
import { shade } from '../../art/shade.ts'
import { noise, play } from '../../audio.ts'
import { burst, MOVE_MS, puff, sparkle } from '../../effects.ts'
import { onTap } from '../../tap.ts'
import { cheer } from '../common.ts'

/** So lange prasselt es noch auf den offenen Schirm */
const PATTER_MS = 3200
const RAINBOW_MS = 9000
const DROPS = 30

const cloud = `<svg viewBox="0 0 200 120" aria-hidden="true">${shade(
  '<g fill="#b9c8de"><circle cx="46" cy="70" r="36"/><circle cx="92" cy="50" r="46"/><circle cx="146" cy="66" r="40"/><rect x="20" y="62" width="160" height="44" rx="22"/></g>',
)}<g fill="#3b2a24"><circle cx="78" cy="68" r="5"/><circle cx="116" cy="68" r="5"/></g><g fill="#f28f8f" opacity=".6"><circle cx="64" cy="80" r="7"/><circle cx="130" cy="80" r="7"/></g><path d="M88 80q9 8 18 0" fill="none" stroke="#3b2a24" stroke-width="3.500" stroke-linecap="round"/></svg>`
const canopy = `<svg viewBox="0 0 300 130" preserveAspectRatio="none" aria-hidden="true">${shade(
  `<rect x="147" y="20" width="6" height="110" fill="#9a6238"/>
  <path d="M150 6C70 6 10 50 4 104q24-20 48 0 24-20 49 0 24-20 49 0 24-20 49 0 24-20 49 0 24-20 48 0C290 50 230 6 150 6z" fill="#e4574c"/>
  <path d="M150 6C96 14 58 54 52 104q24-20 49 0C104 58 122 20 150 6zM150 6c54 8 92 48 98 98q-24-20-49 0C196 58 178 20 150 6z" fill="#ffd546"/>
  <circle cx="150" cy="6" r="5" fill="#ffffff"/>`,
)}</svg>`
const folded = `<svg viewBox="0 0 100 100" aria-hidden="true">${shade(
  `<g transform="rotate(28 50 50)"><path d="M50 60v26a9 9 0 0 1-18 0" fill="none" stroke="#9a6238" stroke-width="7" stroke-linecap="round"/><path d="M50 2v12" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
  <path d="M50 8 66 62q-16 10-32 0z" fill="#e4574c"/><path d="M50 8l5 58q-5 1-10 0z" fill="#ffd546"/><rect x="33" y="46" width="34" height="8" rx="4" fill="#5aa2f0"/></g>`,
)}</svg>`
const rainbow = `<svg viewBox="0 0 200 104" aria-hidden="true"><g fill="none" stroke-width="8">${['#e4574c', '#f6a623', '#ffd546', '#5fc96d', '#5aa2f0', '#a75cc4']
  .map((color, i) => `<path d="M${8 + i * 8} 104a${92 - i * 8} ${92 - i * 8} 0 0 1 ${184 - i * 16} 0" pathLength="1" stroke="${color}"/>`)
  .join('')}</g></svg>`

/** `hot`: belegte Plätze auf dem Rost, dort zischen die Tropfen */
export function createRain(root: HTMLElement, tapsi: HTMLElement, hot: () => Element[], later: (fn: () => void, ms: number) => void) {
  const back = document.createElement('div')
  back.className = 'rain-back'
  const front = document.createElement('div')
  front.className = 'rain-front'
  const button = document.createElement('button')
  button.className = 'umbrella'
  button.setAttribute('aria-label', 'Regenschirm aufspannen')
  button.innerHTML = folded
  let state: 'dry' | 'rain' | 'open' | 'over' = 'dry'

  function start() {
    if (state !== 'dry') return
    state = 'rain'
    back.innerHTML = `<div class="rainbow">${rainbow}</div><div class="rain-cloud">${cloud}</div><div class="rain-cloud second">${cloud}</div><div class="canopy">${canopy}</div>`
    front.innerHTML = Array.from({ length: DROPS }, (_, i) => `<i style="left:${(i * 61) % 100}%;animation-delay:${((i * 37) % 90) / -100}s"></i>`).join('')
    root.prepend(back)
    root.append(front, button)
    root.classList.add('raining')
    patter()
  }
  function patter() {
    if (state !== 'rain' && state !== 'open') return
    noise('rain')
    if (state === 'rain') hot().forEach((el) => puff(el, 1))
    // Auf dem Schirm zerspringen die Tropfen
    else for (const x of [0.25, 0.5, 0.75]) burst(innerWidth * x, innerHeight * 0.17, 4, 28, 9, false, ['#8fc6f7', '#d5eafc'])
    later(patter, 1900)
  }
  /** Der Schauer zieht ab, danach kommt der Regenbogen. */
  function stop() {
    if (state !== 'rain' && state !== 'open') return
    state = 'over'
    button.remove()
    front.remove()
    root.classList.remove('raining')
    root.classList.add('bright')
    play('match')
    later(() => root.classList.remove('sheltered'), 1200)
    later(() => {
      root.classList.remove('bright')
      later(() => back.remove(), MOVE_MS)
    }, RAINBOW_MS)
  }
  onTap(button, () => {
    if (state !== 'rain') return
    state = 'open'
    noise('whoosh')
    sparkle(button, 14)
    button.remove()
    root.classList.add('sheltered')
    cheer(tapsi)
    later(stop, PATTER_MS)
  })
  return { start, stop, button: () => (state === 'rain' ? button : undefined) }
}
