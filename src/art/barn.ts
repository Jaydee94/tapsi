import { shade } from './shade.ts'

const plank = (x: number) => `<path d="M${x} 78v112" stroke="#9c2f2a" stroke-width="2" opacity=".5"/>`
const door = (className: string, x: number) =>
  `<g class="door ${className}"><rect x="${x}" y="112" width="36" height="78" fill="#d95a4c"/><path d="M${x + 3} 115h30v72h-30zM${x + 3} 115l30 72M${x + 33} 115l-30 72" fill="none" stroke="#fff8e7" stroke-width="5" stroke-linejoin="round"/></g>`

/** Stall, viewBox 0 0 200 196. Rundes Fenster in der Mitte bei 100/70, Tor von 64/112 bis 136/190. */
export const barnBack = shade(`<ellipse cx="100" cy="190" rx="98" ry="8" fill="#2d1432" opacity=".18"/>
  <path d="M20 86 46 44l54-30 54 30 26 42v104H20z" fill="#cf4436"/>${[36, 52, 148, 164].map(plank).join('')}
  <rect x="62" y="110" width="76" height="80" fill="#4a2318"/>
  <circle cx="100" cy="70" r="29" fill="#fff8e7"/><circle cx="100" cy="70" r="24" fill="#ffe9a8"/>`)
export const barnFront = shade(`${door('left', 64)}${door('right', 100)}
  <path d="M62 190v-80h76v80" fill="none" stroke="#fff8e7" stroke-width="5" stroke-linejoin="round"/>
  <path d="M12 92 41 40l59-33 59 33 29 52" fill="none" stroke="#7b4a27" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M12 89 41 37l59-33 59 33 29 52" fill="none" stroke="#b9783f" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`)

/** Lautsprecherwellen links und rechts vom Fenster */
export const waves = `<g class="waves" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round">${[0, 1, 2]
  .map((i) => `<path style="animation-delay:${i * 0.16}s" d="M${60 - i * 15} ${52 - i * 7}q-${11 + i * 2} ${18 + i * 7} 0 ${36 + i * 14}M${140 + i * 15} ${52 - i * 7}q${11 + i * 2} ${18 + i * 7} 0 ${36 + i * 14}"/>`)
  .join('')}</g>`
