// Wo auf dem Bildschirm was liegt, in Pixeln des ganzen Fensters. Rechnet nur, zeichnet nichts.
import { switches, type Switch, type Track } from './logic.ts'
import { curve, straight, type P, type Seg } from './rails.ts'

/** Länge von Wagen und Lok zusammen, Maßstab 1 */
export const TRAIN = 352
export interface Size {
  w: number
  h: number
  /** Maßstab von Zug und Gleis */
  train: number
  rail: number
  /** Linkes Ende des stehenden Zuges, rechter Rand der Bühne */
  left: number
  right: number
}

export function measure(w: number, h: number): Size {
  const upright = w < h
  const train = Math.min(0.95, upright ? w / 840 : Math.min(w / 1160, h / 620))
  // Hochkant auf dem Smartphone liegt der Bühnenrand nur oben und unten
  const side = upright && w <= 600 ? 6 : w * 0.055
  return { w, h, train, rail: 0.23 + 0.83 * train, left: side, right: w - side }
}

export interface Plan {
  /** Höhe des Gleises, auf dem der Zug wartet */
  y: number
  /** Durchmesser der Weichenknöpfe und ihre Mitten, in der Reihenfolge von `switches()` */
  knob: number
  knobs: P[]
  /** Breite der Orte, dazu je Ort linker Rand und Gleishöhe */
  place: number
  spots: P[]
  /** Jedes Stück Gleis einmal */
  rails: Seg[][]
}

/** Höhe der obersten Strecke, je nach Anzahl der Orte. Die unterste liegt immer gleich. */
const TOP: Record<number, number> = { 2: 0.42, 3: 0.33, 4: 0.29 }
const BOTTOM = 0.86

const depth = (track: Track): number => (typeof track === 'number' ? 0 : 1 + Math.max(depth(track.up), depth(track.down)))

export function plan(size: Size, track: Switch): Plan {
  const { w, h, rail } = size
  const small = Math.min(w, h) < 500
  const count = switches(track).length + 1
  const row = (i: number) => h * (TOP[count]! + ((BOTTOM - TOP[count]!) * i) / (count - 1))
  const gap = row(1) - row(0)
  const y = h * 0.64
  const knob = Math.min(small ? 68 : 130, Math.max(small ? 60 : 108, 112 * rail))
  const place = Math.min(gap * 1.04, w * 0.24, 220)
  // In den Ecken ist die Bühne schmaler
  const corner = w > h ? w * (count > 3 ? 0.085 : 0.05) : 0
  const spots = Array.from({ length: count }, (_, i): P => [size.right - place - (i === 0 || i === count - 1 ? corner : 0), row(i)])
  const first = size.left + TRAIN * size.train + knob * 0.56
  const flat = Math.min(...spots.map(([x]) => x)) + place * 0.06
  const step = (flat - first) / depth(track)

  const knobs: P[] = []
  const rails: Seg[][] = [[straight([-w, y], [first, y])]]
  const visit = (at: Track, x: number, height: number) => {
    if (typeof at === 'number') return
    knobs.push([x, height])
    for (const next of [at.up, at.down]) {
      const to: P = typeof next === 'number' ? [flat, row(next)] : [x + step, middle(next)]
      const segs = [curve([x, height], to)]
      if (typeof next === 'number') segs.push(straight(to, [w * 1.6, to[1]]))
      rails.push(segs)
      visit(next, ...to)
    }
  }
  const middle = (at: Track): number => (typeof at === 'number' ? row(at) : (middle(at.up) + middle(at.down)) / 2)
  visit(track, first, y)
  return { y, knob, knobs, place, spots, rails }
}

/** Der Weg des Zuges, so wie die Weichen gerade stehen. Zuerst die Fahrt bis zur ersten Weiche. */
export function route(track: Switch, { rails }: Plan): Seg[] {
  const way = [...rails[0]!]
  // Gleiche Reihenfolge wie beim Zeichnen: je Weiche erst das obere Stück mit allem dahinter, dann das untere
  let next = 1
  const visit = (at: Track, taken: boolean) => {
    if (typeof at === 'number') return
    for (const dir of ['up', 'down'] as const) {
      const on = taken && at.set === dir
      if (on) way.push(...rails[next]!)
      next++
      visit(at[dir], on)
    }
  }
  visit(track, true)
  return way
}
