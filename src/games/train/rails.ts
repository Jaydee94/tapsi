// Gleise: Kurven, gleichmäßige Punkte darauf und ihre Zeichnung
import { tint } from '../../art/shade.ts'

export type P = [number, number]
export type Seg = [P, P, P, P]
/** Geschwungenes Stück, das waagerecht beginnt und endet. Ist es steil, holt es seitlich aus statt zu knicken. */
export const curve = (a: P, b: P): Seg => {
  const reach = Math.max((b[0] - a[0]) * 0.5, Math.min(Math.abs(b[1] - a[1]) * 0.35, (b[0] - a[0]) * 1.2))
  return [a, [a[0] + reach, a[1]], [b[0] - reach, b[1]], b]
}
export const straight = (a: P, b: P): Seg => [a, [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [b[0] - (b[0] - a[0]) / 3, b[1] - (b[1] - a[1]) / 3], b]
export interface Spot {
  x: number
  y: number
  /** Richtung im Bogenmaß */
  a: number
}
const at = (s: Seg, t: number): Spot => {
  const u = 1 - t, f = (i: 0 | 1) => u ** 3 * s[0][i] + 3 * u * u * t * s[1][i] + 3 * u * t * t * s[2][i] + t ** 3 * s[3][i]
  const g = (i: 0 | 1) => 3 * u * u * (s[1][i] - s[0][i]) + 6 * u * t * (s[2][i] - s[1][i]) + 3 * t * t * (s[3][i] - s[2][i])
  return { x: f(0), y: f(1), a: Math.atan2(g(1), g(0)) }
}
/** Gleichmäßig verteilte Punkte */
export function walk(segs: Seg[], step: number): Spot[] {
  const out: Spot[] = []
  let acc = step
  let last: Spot | undefined
  for (const s of segs) {
    const fine = 60 + Math.ceil(Math.hypot(s[3][0] - s[0][0], s[3][1] - s[0][1]) / 2)
    for (let i = 0; i <= fine; i++) {
      const p = at(s, i / fine)
      if (last) acc += Math.hypot(p.x - last.x, p.y - last.y)
      if (acc >= step) {
        out.push(p)
        acc -= step
      }
      last = p
    }
  }
  return out
}
/** Farben von Bett, Schwellen und Schienen */
export type Rails = readonly [bed: string, tie: string, rail: string]
/** Gleise auf mehreren Wegen. `z` ist der Maßstab, bei 1 sind sie 44 breit und eine Schwelle kommt alle 21. */
export function tracks(routes: Seg[][], [bed, tie, rail]: Rails, z: number): string {
  const d = (r: Seg[]) => 'M' + walk(r, 6).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')
  const all = (fn: (r: Seg[]) => string) => routes.map(fn).join('')
  const off = (r: Seg[], o: number) => 'M' + walk(r, 6).map((p) => `${(p.x - Math.sin(p.a) * o).toFixed(1)} ${(p.y + Math.cos(p.a) * o).toFixed(1)}`).join('L')
  const st = (dd: string, w: number, c: string, o = '') => `<path d="${dd}" fill="none" stroke="${c}" stroke-width="${w * z}" stroke-linejoin="round" ${o}/>`
  return all((r) => st(d(r), 44, '#1d1433', `opacity=".2" transform="translate(${2 * z} ${7 * z})"`)) + all((r) => st(d(r), 44, tint(bed, -0.3), `transform="translate(0 ${3.5 * z})"`)) + all((r) => st(d(r), 44, bed)) +
    all((r) => walk(r, 21 * z).map((p) => `<rect x="${-4.5 * z}" y="${-17 * z}" width="${9 * z}" height="${34 * z}" rx="${2 * z}" fill="${tie}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.a * 57.3).toFixed(1)})"/>`).join('')) +
    all((r) => st(off(r, -10 * z), 5, rail) + st(off(r, 10 * z), 5, rail))
}
/** Papierpfeile auf dem gestellten Weg. Sie tauchen nacheinander auf, so sieht man, wohin die Weiche jetzt führt. */
export const arrows = (route: Seg[], z: number, skip: P[], from: number) => walk(route, 74 * z).filter((p) => p.x > from && !skip.some((s) => Math.hypot(s[0] - p.x, s[1] - p.y) < 78 * z)).map((p, i) => `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.a * 57.3).toFixed(1)}) scale(${z})"><g class="train-arrow" style="animation-delay:${i * 40}ms"><path d="M-8-15L12 0-8 15-3 0z" transform="translate(1 3)" fill="#1d1433" opacity=".3"/><path d="M-8-15L12 0-8 15-3 0z" fill="#fffaef" stroke="#fffaef" stroke-width="4" stroke-linejoin="round"/></g></g>`).join('')
