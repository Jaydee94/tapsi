import { shade } from './shade.ts'

/** Pfote für viewBox 0 0 100 100 */
export const paw = (color: string): string => shade(`<g fill="${color}">
  <ellipse cx="17" cy="48" rx="10" ry="14" transform="rotate(-24 17 48)"/>
  <ellipse cx="38" cy="25" rx="11" ry="16" transform="rotate(-7 38 25)"/>
  <ellipse cx="62" cy="25" rx="11" ry="16" transform="rotate(7 62 25)"/>
  <ellipse cx="83" cy="48" rx="10" ry="14" transform="rotate(24 83 48)"/>
  <path d="M50 46c13 0 28 18 28 31 0 9-7 13-14 12-6-1-9-2-14-2s-8 1-14 2c-7 1-14-3-14-12 0-13 15-31 28-31z"/>
</g>`)

/** Stern für viewBox 0 0 100 100 */
export const star = shade(
  '<path d="M50 9l12 26 28 4-20 20 5 28-25-14-25 14 5-28L10 39l28-4z" fill="#ffc72e" stroke="#b9770c" stroke-width="5" stroke-linejoin="round"/>',
)

/** Tippende Hand als Hinweis ohne Worte, die Fingerspitze liegt oben in der Mitte */
export const hand = `<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M42 12a9 9 0 0 1 18 0v40l22 6c9 3 12 9 10 18l-6 26c-2 9-8 14-17 14H50c-7 0-12-3-16-9L13 78c-4-6-3-12 2-15s10-1 14 4l13 13z" fill="#ffffff" stroke="#3b2a24" stroke-width="6" stroke-linejoin="round"/></svg>`

const icon = (body: string): string =>
  `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

export const home = icon('<path d="M14 50 50 18l36 32"/><path d="M25 45v38h50V45"/><path d="M50 83V62"/>')
export const undo = icon('<path d="M34 18 14 38l20 20"/><path d="M16 38h42a22 22 0 0 1 0 44H36"/>')
export const next = icon('<path d="M38 16l34 34-34 34"/>')
export const again = icon('<path d="M80 50a30 30 0 1 1-9-21"/><path d="M74 10v21H53"/>')
const tooth = (angle: number) => `<rect x="41" y="8" width="18" height="24" rx="5" transform="rotate(${angle} 50 50)"/>`
export const gear = `<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor">
  ${[0, 45, 90, 135, 180, 225, 270, 315].map(tooth).join('')}
  <circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" stroke-width="16"/>
</svg>`
