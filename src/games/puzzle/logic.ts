// Teile, Ablage und Aufteilung des Bildschirms, ohne Bildschirm
import type { Mode } from '../types.ts'

/** Spalten und Reihen je Größe. Die erste ist die leichteste. */
export const SIZES: Record<Mode, [cols: number, rows: number][]> = {
  normal: [[2, 2], [3, 2], [3, 3]],
  hard: [[4, 3], [4, 4], [6, 4]],
}
/** Maße jedes Bildes. In dieser Einheit ist alles gezeichnet. */
export const W = 1200
export const H = 900
/** Ausschnitt des Bildes: links, oben, Breite, Höhe */
export type Box = [x: number, y: number, w: number, h: number]

export interface Cut {
  cols: number
  rows: number
  /** Feld eines Teils ohne Nasen */
  w: number
  h: number
  /** So weit dürfen Nasen und Schatten über das Feld hinausragen */
  m: number
}
export const cutOf = ([cols, rows]: [number, number]): Cut => ({ cols, rows, w: W / cols, h: H / rows, m: Math.min(W / cols, H / rows) * 0.27 })
export const cell = (cut: Cut, i: number): { x: number; y: number } => ({ x: (i % cut.cols) * cut.w, y: Math.floor(i / cut.cols) * cut.h })

interface Edge {
  /** Seite der Nase */
  side: number
  /** Versatz aus der Mitte, damit sich die Teile unterscheiden */
  off: number
}
/** Nase je innerer Kante, für jede Größe immer gleich: rechts und unten von jedem Feld */
function edges({ cols, rows }: Cut) {
  let seed = cols * 31 + rows * 17 + 5
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  random()
  const edge = (): Edge => ({ side: random() < 0.5 ? -1 : 1, off: (random() - 0.5) * 0.14 })
  return Array.from({ length: cols * rows }, () => ({ right: edge(), below: edge() }))
}

type Point = [number, number]
/** Kante mit Nase von `a` nach `b`, `k` ist die Größe der Nase. Ohne `edge` gerade. */
function side([ax, ay]: Point, [bx, by]: Point, k: number, edge?: Edge): string {
  if (!edge) return `L${bx} ${by}`
  const length = Math.hypot(bx - ax, by - ay)
  const [ux, uy] = [(bx - ax) / length, (by - ay) / length]
  const mid = length * (0.5 + edge.off)
  const p = (along: number, out: number) => `${(ax + ux * along - uy * edge.side * out).toFixed(1)} ${(ay + uy * along + ux * edge.side * out).toFixed(1)}`
  const c = (...points: Point[]) => `C${points.map(([along, out]) => p(along, out)).join(' ')}`
  return c([mid * 0.5, 0], [mid - k * 0.25, -k * 0.16], [mid - k * 0.36, k * 0.12]) +
    c([mid - k * 0.42, k * 0.34], [mid - k * 0.72, k * 0.42], [mid - k * 0.66, k * 0.78]) +
    c([mid - k * 0.58, k * 1.18], [mid + k * 0.58, k * 1.18], [mid + k * 0.66, k * 0.78]) +
    c([mid + k * 0.72, k * 0.42], [mid + k * 0.42, k * 0.34], [mid + k * 0.36, k * 0.12]) +
    c([mid + k * 0.25, -k * 0.16], [(length + mid) / 2, 0], [length, 0])
}
/** Umriss jedes Teils als Pfad in Bildmaßen */
export function outlines(cut: Cut): string[] {
  const all = edges(cut)
  const { cols, rows, w, h } = cut
  const k = Math.min(w, h) * 0.2
  // Der Nachbar läuft dieselbe Kante rückwärts
  const back = (e: Edge): Edge => ({ side: -e.side, off: -e.off })
  return all.map(({ right, below }, i) => {
    const { x, y } = cell(cut, i)
    const [col, row] = [i % cols, Math.floor(i / cols)]
    const [a, b, c, d]: Point[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    return `M${x} ${y}${side(a!, b!, k, row ? all[i - cols]!.below : undefined)}${side(b!, c!, k, col < cols - 1 ? right : undefined)}${side(c!, d!, k, row < rows - 1 ? back(below) : undefined)}${side(d!, a!, k, col ? back(all[i - 1]!.right) : undefined)}Z`
  })
}

/** Liegt von Teil `i` etwas im Ausschnitt? `inset` macht den Ausschnitt kleiner, unter 0 größer. */
export function touches(cut: Cut, i: number, [x, y, w, h]: Box, inset: number): boolean {
  const c = cell(cut, i)
  return Math.min(x + w - inset, c.x + cut.w) > Math.max(x + inset, c.x) && Math.min(y + h - inset, c.y + cut.h) > Math.max(y + inset, c.y)
}

/** Füllt leere Plätze der Ablage aus dem Vorrat nach. Ändert sich ihre Zahl (Gerät gedreht), rücken die Teile zusammen. */
export function deal(slots: (number | undefined)[], rest: number[], count: number): { slots: (number | undefined)[]; rest: number[] } {
  const left = [...rest]
  if (slots.length !== count) left.unshift(...slots.filter((s) => s !== undefined))
  const kept = slots.length === count ? slots : Array.from({ length: count }, () => undefined)
  return { slots: kept.map((s) => s ?? left.shift()), rest: left }
}

export interface Size {
  /** Linke obere Ecke und Maßstab des Bildes auf dem Brett */
  x: number
  y: number
  k: number
  /** Rand des Bretts */
  pad: number
  tray: Box
  /** Mitte jedes Platzes in der Ablage */
  slots: { x: number; y: number }[]
  /** Verkleinerung der Teile in der Ablage */
  small: number
  poster: Box
}
/** Hochkant liegt die Ablage unter dem Brett, quer rechts daneben. Nichts wird gescrollt. */
export function measure(w: number, h: number, cut: Cut): Size {
  const phone = w <= 600 || h <= 500
  const [edge, touch, gap, pad] = phone ? [12, 60, 12, 9] : [24, 106, 20, 16]
  const count = cut.cols * cut.rows
  const upright = w < h
  const rows = upright && count > 12 ? 2 : 1
  const across = count > 9 ? 4 : 3
  let k: number, x: number, y: number, tray: Box
  if (upright) {
    const top = edge + touch + gap + pad
    const room = h - edge - gap - pad - top
    k = Math.min((w - 2 * edge - 2 * pad) / W, (room - rows * (phone ? 90 : 130)) / H)
    x = (w - W * k) / 2
    y = top
    const under = y + H * k + pad + gap
    const high = Math.min(h - edge - under, rows * 210)
    tray = [edge, under + (h - edge - under - high) / 2, w - 2 * edge, high]
  } else {
    const wide = phone ? 92 : Math.min(240, w * (count > 9 ? 0.155 : 0.185))
    const left = edge + touch + gap + pad
    const right = w - edge - wide - gap - pad
    k = Math.min((right - left) / W, (h - 2 * edge - 2 * pad) / H)
    x = (left + right - W * k) / 2
    y = (h - H * k) / 2
    tray = [w - edge - wide, edge, wide, h - 2 * edge]
  }
  const [tx, ty, tw, th] = tray
  const [sw, sh] = upright ? [tw / across, th / rows] : [tw, th / across]
  const slots = Array.from({ length: across * rows }, (_, i) =>
    upright ? { x: tx + sw * ((i % across) + 0.5), y: ty + sh * (Math.floor(i / across) + 0.5) } : { x: tx + tw / 2, y: ty + sh * (i + 0.5) })
  const small = Math.min(1, sw / ((cut.w + 2 * cut.m) * k), sh / ((cut.h + 2 * cut.m) * k))
  const poster: Box = upright ? [w - edge - touch * 1.25, edge, touch * 1.25, touch] : [edge, edge + touch + gap, touch, touch]
  return { x, y, k, pad, tray, slots, small, poster }
}
