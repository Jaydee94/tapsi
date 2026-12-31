import { ANIMAL_IDS, type AnimalId } from '../../art/animals.ts'
import { shuffle } from '../shuffle.ts'
import type { Age } from '../types.ts'

/** Reihenfolge wie die Kacheln in der Auswahl */
export const BAKES = ['cookies', 'cake', 'muffins', 'bread'] as const
export type Bake = (typeof BAKES)[number]

export const INGREDIENTS = {
  cookies: ['flour', 'butter', 'sugar', 'egg'],
  cake: ['egg', 'flour', 'milk', 'sugar'],
  muffins: ['egg', 'milk', 'flour', 'butter'],
  bread: ['flour', 'water', 'yeast', 'salt'],
} as const satisfies Record<Bake, readonly string[]>
export type IngredientId = (typeof INGREDIENTS)[Bake][number]

export const CUTTERS = ['star', 'heart', 'moon', 'flower', 'tree', 'cat', 'rabbit', 'fish', 'paw', 'car', 'rocket', 'train', 'longneck', 'trex', 'stego'] as const
export const CASES = ['dots', 'stripes', 'hearts', 'zigzag'] as const
export const LOAVES = ['loaf', 'pretzel'] as const
export type ShapeId = (typeof CUTTERS)[number] | (typeof CASES)[number] | (typeof LOAVES)[number] | 'cake'

/** Ein Platz auf der Karte. Ohne `id` passt alles. */
export interface Place<T extends string = string> {
  id?: T
  got?: T
}

export type Move = 'stir' | 'knead' | 'roll' | 'pour' | 'shape'
export type Phase =
  | { kind: 'mix'; places: Place<IngredientId>[]; tray: IngredientId[] }
  | { kind: 'cut'; places: Place<ShapeId>[]; tray: ShapeId[]; ordered: boolean }
  | { kind: 'work'; move: Move; times: number }
  | { kind: 'oven'; logs: number }
  | { kind: 'decorate' }
  | { kind: 'candles' }
  | { kind: 'serve' }

export interface Round {
  phases: Phase[]
  guests: AnimalId[]
}

interface Level {
  /** Menge je Zutat, die Anzahl der Einträge ist die Anzahl der Zutaten */
  amounts: number[]
  /** Plätzchen, Muffins oder Tortenstücke, eins je Gast */
  pieces: number
  /** So viele Formen liegen bereit */
  shapes: number
  /** Bestellung: so viele Stück je Form. Ohne Bestellung wählt das Kind frei. */
  order?: number[]
  work: number
  logs: number
}

export const LEVELS: Record<Age, Level> = {
  3: { amounts: [2, 1], pieces: 2, shapes: 3, work: 3, logs: 3 },
  4: { amounts: [2, 2, 1], pieces: 3, shapes: 4, work: 3, logs: 3 },
  5: { amounts: [3, 2, 2], pieces: 3, shapes: 4, order: [2, 1], work: 4, logs: 4 },
  6: { amounts: [4, 3, 2], pieces: 4, shapes: 5, order: [2, 2], work: 5, logs: 4 },
}

export function createRound(age: Age, bake: Bake, random: () => number = Math.random): Round {
  const level = LEVELS[age]
  const tray: IngredientId[] = INGREDIENTS[bake].slice(0, level.amounts.length)
  const amounts = shuffle(level.amounts, random)
  const mix: Phase = { kind: 'mix', tray, places: tray.flatMap((id, i) => Array.from({ length: amounts[i]! }, () => ({ id }))) }
  const work = (move: Move, times = level.work): Phase => ({ kind: 'work', move, times })

  const cut = (all: readonly ShapeId[]): Phase => {
    const shapes = shuffle(all, random).slice(0, level.shapes)
    const places: Place<ShapeId>[] = level.order
      ? level.order.flatMap((count, i) => Array.from({ length: count }, () => ({ id: shapes[i]! })))
      : Array.from({ length: level.pieces }, () => ({}))
    return { kind: 'cut', places, tray: shuffle(shapes, random), ordered: !!level.order }
  }
  const oven: Phase = { kind: 'oven', logs: level.logs }
  const decorate: Phase = { kind: 'decorate' }
  const serve: Phase = { kind: 'serve' }

  const phases: Record<Bake, () => Phase[]> = {
    cookies: () => [mix, work('knead'), ...(age > 3 ? [work('roll', 3)] : []), cut(CUTTERS), oven, decorate, serve],
    cake: () => [mix, work('stir'), work('pour', 3), oven, decorate, { kind: 'candles' }, serve],
    muffins: () => [mix, work('stir'), cut(CASES), oven, decorate, serve],
    // Brot wird vor dem Backen geritzt und bestreut
    bread: () => [mix, work('knead'), { kind: 'cut', places: [{}], tray: [...LOAVES], ordered: false }, work('shape', 3), decorate, oven, serve],
  }
  return { phases: phases[bake](), guests: shuffle(ANIMAL_IDS, random).slice(0, level.pieces) }
}

/** Füllt den nächsten passenden Platz. `false`: davon wird nichts mehr gebraucht. */
export function take<T extends string>(places: Place<T>[], id: T): boolean {
  const place = places.find((p) => !p.got && (!p.id || p.id === id))
  if (place) place.got = id
  return !!place
}

export const isFull = (places: Place[]) => places.every((p) => p.got)

/** Was jedes Tier besonders mag oder nicht mag, nach den Werkzeugen zum Verzieren. Hunde vertragen auch in echt keine Schokolade. */
const TASTES: Record<AnimalId, { love: string[]; yuck: string[] }> = {
  cat: { love: ['white', 'salt'], yuck: ['berry', 'seeds'] },
  dog: { love: ['sprinkles', 'cheese'], yuck: ['choc', 'chocolate'] },
  rabbit: { love: ['berry', 'seeds'], yuck: ['cheese', 'choc'] },
  pig: { love: ['chocolate', 'cherry', 'pink', 'seeds', 'cheese', 'salt'], yuck: [] },
  frog: { love: ['blue', 'cherry', 'salt'], yuck: ['yellow', 'cheese'] },
  mouse: { love: ['yellow', 'cheese'], yuck: ['cherry', 'salt'] },
  chick: { love: ['sprinkles', 'seeds'], yuck: ['blue', 'cheese'] },
  owl: { love: ['choc', 'chocolate', 'seeds'], yuck: ['pink', 'salt'] },
  cow: { love: ['white', 'salt'], yuck: ['cherry', 'cheese'] },
  sheep: { love: ['pink', 'salt'], yuck: ['chocolate', 'cheese'] },
  horse: { love: ['berry', 'salt'], yuck: ['choc', 'cheese'] },
  duck: { love: ['blue', 'seeds'], yuck: ['cherry', 'cheese'] },
  rooster: { love: ['sprinkles', 'seeds'], yuck: ['blue', 'salt'] },
}

/** Ungeliebtes fällt zuerst auf, das ist lustiger. */
export function moodFor(animal: AnimalId, flavors: string[]): 'love' | 'happy' | 'yuck' {
  const { love, yuck } = TASTES[animal]
  return flavors.some((f) => yuck.includes(f)) ? 'yuck' : flavors.some((f) => love.includes(f)) ? 'love' : 'happy'
}
