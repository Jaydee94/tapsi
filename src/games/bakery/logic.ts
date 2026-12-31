import { ANIMAL_IDS, type AnimalId } from '../../art/animals.ts'
import { shuffle } from '../shuffle.ts'
import type { Mode } from '../types.ts'

export const CUTTERS = [
  'star', 'heart', 'moon', 'flower', 'tree', 'cat', 'rabbit', 'fish', 'paw', 'car', 'rocket', 'train', 'longneck', 'trex', 'stego',
  'sun', 'butterfly', 'crown', 'duckling', 'plane', 'boat', 'apple', 'umbrella', 'bone', 'cloud',
] as const
export const CASES = ['dots', 'stripes', 'hearts', 'zigzag', 'stars', 'checks', 'waves'] as const

interface Recipe {
  /** Welche Handgriffe es braucht: ausstechen, in Förmchen füllen, als Ganzes backen oder formen */
  kind: 'cookies' | 'muffins' | 'cake' | 'bread'
  ingredients: readonly string[]
  shapes: readonly string[]
}
/** Das Backbuch, Reihenfolge wie die Kacheln in der Auswahl. Neues nur hinten anfügen, die Sterne hängen an der Stelle. */
export const RECIPES = {
  cookies: { kind: 'cookies', ingredients: ['flour', 'butter', 'sugar'], shapes: CUTTERS },
  cake: { kind: 'cake', ingredients: ['egg', 'flour', 'milk'], shapes: ['cake'] },
  muffins: { kind: 'muffins', ingredients: ['egg', 'milk', 'flour'], shapes: CASES },
  bread: { kind: 'bread', ingredients: ['flour', 'water', 'yeast'], shapes: ['loaf', 'pretzel', 'baguette', 'sunroll'] },
  donuts: { kind: 'cookies', ingredients: ['flour', 'milk', 'yeast'], shapes: ['ring', 'heartring', 'bearring', 'krapfen'] },
  gingerbread: { kind: 'cookies', ingredients: ['honey', 'flour', 'cinnamon'], shapes: ['man', 'house', 'bell', 'stocking', 'snowman', 'gingerheart'] },
  waffles: { kind: 'muffins', ingredients: ['milk', 'egg', 'sugar'], shapes: ['waffleheart', 'wafflesquare', 'waffleflower', 'wafflebear'] },
  tart: { kind: 'cake', ingredients: ['apple', 'flour', 'butter'], shapes: ['tart'] },
  cakepops: { kind: 'muffins', ingredients: ['cocoa', 'butter', 'egg'], shapes: ['popball', 'popheart', 'popstar', 'popbear'] },
  tower: { kind: 'cake', ingredients: ['egg', 'sugar', 'flour'], shapes: ['tower'] },
  breakfast: { kind: 'bread', ingredients: ['butter', 'flour', 'milk'], shapes: ['croissant', 'roll', 'braid', 'bagel'] },
  lovecake: { kind: 'cake', ingredients: ['cocoa', 'banana', 'egg'], shapes: ['lovecake', 'hedgehog', 'caterpillar', 'bearcake', 'fishcake', 'castle', 'loco', 'rocketcake'] },
} as const satisfies Record<string, Recipe>
export type Bake = keyof typeof RECIPES
export const BAKES = Object.keys(RECIPES) as Bake[]
export type IngredientId = (typeof RECIPES)[Bake]['ingredients'][number]
export type ShapeId = (typeof RECIPES)[Bake]['shapes'][number]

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
  /** Menge je Zutat, wird gemischt */
  amounts: number[]
  /** Plätzchen, Muffins oder Tortenstücke, eins je Gast */
  pieces: number
  /** So viele Formen liegen bereit */
  shapes: number
  /** Bestellung: so viele Stück je Form. Ohne Bestellung wählt das Kind frei. */
  order?: number[]
  work: number
  logs: number
  /** Kerzen auf der Geburtstagstorte */
  candles: number
}

export const LEVELS: Record<Mode, Level> = {
  normal: { amounts: [2, 2, 1], pieces: 3, shapes: 4, work: 3, logs: 3, candles: 4 },
  hard: { amounts: [4, 3, 2], pieces: 4, shapes: 5, order: [2, 2], work: 5, logs: 4, candles: 6 },
}

export function createRound(mode: Mode, bake: Bake, random: () => number = Math.random): Round {
  const level = LEVELS[mode]
  const { kind, ingredients, shapes } = RECIPES[bake]
  const tray: IngredientId[] = [...ingredients]
  const amounts = shuffle(level.amounts, random)
  const mix: Phase = { kind: 'mix', tray, places: tray.flatMap((id, i) => Array.from({ length: amounts[i]! }, () => ({ id }))) }
  const work = (move: Move, times = level.work): Phase => ({ kind: 'work', move, times })

  const cut = (): Phase => {
    const some = shuffle<ShapeId>(shapes, random).slice(0, level.shapes)
    const places: Place<ShapeId>[] = level.order
      ? level.order.flatMap((count, i) => Array.from({ length: count }, () => ({ id: some[i]! })))
      : Array.from({ length: level.pieces }, () => ({}))
    return { kind: 'cut', places, tray: shuffle(some, random), ordered: !!level.order }
  }
  /** Eine Form für das ganze Gebäck, alle liegen bereit */
  const pick: Phase = { kind: 'cut', places: [{}], tray: [...shapes], ordered: false }
  const oven: Phase = { kind: 'oven', logs: level.logs }
  const decorate: Phase = { kind: 'decorate' }
  const serve: Phase = { kind: 'serve' }

  const phases: Record<Recipe['kind'], () => Phase[]> = {
    cookies: () => [mix, work('knead'), work('roll', 3), cut(), oven, decorate, serve],
    cake: () => [mix, work('stir'), ...(shapes.length > 1 ? [pick] : []), work('pour', 3), oven, decorate, ...(bake === 'cake' ? [{ kind: 'candles' } as const] : []), serve],
    muffins: () => [mix, work('stir'), cut(), oven, decorate, serve],
    // Brot wird vor dem Backen geritzt und bestreut
    bread: () => [mix, work('knead'), pick, work('shape', 3), decorate, oven, serve],
  }
  return { phases: phases[kind](), guests: shuffle(ANIMAL_IDS, random).slice(0, level.pieces) }
}

/** Füllt den nächsten passenden Platz. `false`: davon wird nichts mehr gebraucht. */
export function take<T extends string>(places: Place<T>[], id: T): boolean {
  const place = places.find((p) => !p.got && (!p.id || p.id === id))
  if (place) place.got = id
  return !!place
}

export const isFull = (places: Place[]) => places.every((p) => p.got)
