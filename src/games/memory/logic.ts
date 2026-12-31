import type { AnimalId, Variant } from '../../art/animals.ts'
import type { Age } from '../types.ts'

export interface Motif {
  animal: AnimalId
  variant: Variant
}

export interface Card {
  motif: Motif
  state: 'down' | 'up' | 'matched'
}

export interface Level {
  pairs: number
  /** So lange liegen die Karten zu Beginn offen. 0 = gleich verdeckt. */
  previewMs: number
  /** Beide Varianten desselben Tiers kommen vor, z. B. zwei verschiedene Katzen. */
  lookalikes: boolean
}

const level = (pairs: number, previewMs = 0, lookalikes = false): Level => ({ pairs, previewMs, lookalikes })

export const LEVELS: Record<Age, readonly Level[]> = {
  3: [level(2, 3000), level(3, 3500), level(4, 4000)],
  4: [level(4, 4000), level(5, 4500), level(6, 5000)],
  5: [level(6), level(8), level(6, 0, true)],
  6: [level(8), level(8, 0, true), level(10, 0, true)],
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

export function createDeck(level: Level, animals: readonly AnimalId[], random: () => number = Math.random): Card[] {
  const pool = shuffle(animals, random)
  const motifs: Motif[] = level.lookalikes
    ? pool.slice(0, level.pairs / 2).flatMap((animal) => [
        { animal, variant: 'a' as const },
        { animal, variant: 'b' as const },
      ])
    : pool.slice(0, level.pairs).map((animal) => ({ animal, variant: random() < 0.5 ? 'a' : 'b' }))
  return shuffle([...motifs, ...motifs], random).map((motif) => ({ motif, state: 'down' }))
}

export type FlipResult = 'ignored' | 'opened' | 'match' | 'mismatch'

/** Deckt eine Karte auf. Solange zwei ungleiche Karten offen liegen, passiert nichts. */
export function flip(deck: Card[], index: number): FlipResult {
  const card = deck[index]
  const open = deck.filter((c) => c.state === 'up')
  if (!card || card.state !== 'down' || open.length > 1) return 'ignored'
  card.state = 'up'
  const other = open[0]
  if (!other) return 'opened'
  if (other.motif.animal !== card.motif.animal || other.motif.variant !== card.motif.variant) return 'mismatch'
  card.state = other.state = 'matched'
  return 'match'
}

export function closeOpen(deck: Card[]): void {
  for (const card of deck) if (card.state === 'up') card.state = 'down'
}

export const isDone = (deck: Card[]): boolean => deck.every((c) => c.state === 'matched')

/** Größte quadratische Karte, bei der alle Reihen voll sind. */
export function fitGrid(width: number, height: number, count: number, gap: number): { cols: number; size: number } {
  let best = { cols: 1, size: 0 }
  for (let cols = 1; cols <= count; cols++) {
    if (count % cols) continue
    const rows = count / cols
    const size = Math.floor(Math.min((width - gap * (cols - 1)) / cols, (height - gap * (rows - 1)) / rows))
    if (size > best.size) best = { cols, size }
  }
  return best
}
