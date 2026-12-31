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
  puffs: { kind: 'muffins', ingredients: ['water', 'butter', 'flour'], shapes: ['puff', 'eclair', 'puffheart', 'swan'] },
  numbercake: { kind: 'cake', ingredients: ['butter', 'sugar', 'egg'], shapes: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9'] },
  bundt: { kind: 'cake', ingredients: ['cocoa', 'flour', 'egg'], shapes: ['bundt'] },
  layercake: { kind: 'cake', ingredients: ['egg', 'flour', 'butter'], shapes: ['layercake'] },
  /** Gebacken wird der flache Biskuit, die Rolle entsteht erst danach. */
  swissroll: { kind: 'cake', ingredients: ['egg', 'honey', 'flour'], shapes: ['biscuit', 'swissroll'] },
} as const satisfies Record<string, Recipe>
export type Bake = keyof typeof RECIPES
export const BAKES = Object.keys(RECIPES) as Bake[]
export type IngredientId = (typeof RECIPES)[Bake]['ingredients'][number]
export type ShapeId = (typeof RECIPES)[Bake]['shapes'][number]

/** Creme und Obst für innen, heißen wie Glasur und Deko und zählen genauso beim Geschmack */
export const CREAMS = ['white', 'yellow', 'pink', 'choc'] as const
const FILLINGS = [...CREAMS, 'berry', 'blueberry'] as const
export type FillingId = (typeof FILLINGS)[number]

/** Ein Platz auf der Karte. Ohne `id` passt alles. */
export interface Place<T extends string = string> {
  id?: T
  got?: T
}

export type Move = 'stir' | 'knead' | 'roll' | 'pour' | 'shape' | 'marble' | 'rollup'
export type Phase =
  | { kind: 'mix'; places: Place<IngredientId>[]; tray: IngredientId[] }
  | { kind: 'cut'; places: Place<ShapeId>[]; tray: ShapeId[]; ordered: boolean }
  | { kind: 'work'; move: Move; times: number }
  | { kind: 'oven'; logs: number }
  | { kind: 'unmold' }
  | { kind: 'fill'; places: Place<FillingId>[]; tray: FillingId[] }
  | { kind: 'decorate' }
  | { kind: 'candles' }
  | { kind: 'slice' }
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
  const fill = (count: number, from: readonly FillingId[] = CREAMS): Phase => ({
    kind: 'fill', places: Array.from({ length: count }, () => ({})), tray: shuffle(from, random).slice(0, level.shapes),
  })
  const oven: Phase = { kind: 'oven', logs: level.logs }
  const decorate: Phase = { kind: 'decorate' }
  const serve: Phase = { kind: 'serve' }

  const phases: Record<Recipe['kind'], () => Phase[]> = {
    cookies: () => [mix, work('knead'), work('roll', 3), cut(), oven, decorate, serve],
    cake: () => {
      const inside: Partial<Record<Bake, Phase[]>> = {
        bundt: [work('marble', 3), oven, { kind: 'unmold' }],
        layercake: [oven, fill(3, FILLINGS)],
        swissroll: [oven, fill(1), work('rollup', 3)],
      }
      const make = inside[bake] ?? [...(shapes.length > 1 ? [pick] : []), work('pour', 3), oven]
      const candles: Phase[] = bake === 'cake' || bake === 'numbercake' ? [{ kind: 'candles' }] : []
      return [mix, work('stir'), ...make, decorate, ...candles, ...(inside[bake] ? [{ kind: 'slice' } as const] : []), serve]
    },
    muffins: () => [mix, work('stir'), cut(), oven, ...(bake === 'puffs' ? [fill(level.pieces)] : []), decorate, serve],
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
