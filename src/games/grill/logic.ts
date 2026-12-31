import { ANIMAL_IDS, type AnimalId } from '../../art/animals.ts'
import type { FoodId, ItemId, SauceId, SpiceId } from '../../art/food.ts'
import { shuffle } from '../shuffle.ts'
import type { Mode } from '../types.ts'

/** Das Kochbuch, Reihenfolge wie die Kacheln in der Auswahl. Neues nur hinten anfügen, die Sterne hängen an der Stelle. */
export const RECIPES = ['hotdog', 'burger', 'skewer', 'pizza', 'toast', 'taco', 'platter', 'wrap', 'sandwich', 'smores', 'fruit', 'potato',
  'ribs', 'cob', 'chicken', 'doner', 'quesadilla', 'tarte', 'waffle', 'apple', 'banana', 'stuffed', 'salmon', 'stickbread'] as const
export type RecipeId = (typeof RECIPES)[number]

const GRILLABLE: readonly FoodId[] = ['sausage', 'patty', 'fish', 'pepper', 'mushroom', 'tomato', 'corn', 'zucchini', 'onion', 'pineapple']
const FRESH: readonly FoodId[] = ['cheese', 'tomato', 'salad', 'onion']
/** Wird vor dem Grillen gewaschen */
export const GROWN: readonly FoodId[] = ['pepper', 'mushroom', 'tomato', 'corn', 'zucchini', 'onion', 'pineapple', 'berry', 'banana', 'apple', 'potato']
/** Hier bleibt es danach am Stück, sonst wird geschnitten. */
const WHOLE: readonly RecipeId[] = ['cob', 'potato', 'apple', 'banana', 'stuffed']
/** Mehr passt auf dem Smartphone nicht gut auf den Tisch. */
const MAX_FOODS = 8

const SPICES: readonly SpiceId[] = ['salt', 'herbs', 'chili', 'curry']
const SAUCES: readonly SauceId[] = ['ketchup', 'mustard', 'yogurt', 'pesto']
const SWEET_SPICES: readonly SpiceId[] = ['cinnamon', 'stars', 'coconut']
const SWEET_SAUCES: readonly SauceId[] = ['choco', 'honey', 'jam']
const SWEET: readonly RecipeId[] = ['smores', 'fruit', 'waffle', 'apple', 'banana']
/** Auf dem Grill liegen auch Würstchen, und bei der Keule soll kein Vogel mitessen. */
const stayHome = (recipe: RecipeId): AnimalId[] => ['pig', 'chick', ...(recipe === 'chicken' ? (['rooster', 'duck', 'owl'] as const) : [])]

export interface Level {
  guests: number
  /** Wie viel auf das Gericht kommt, 1 bis 4 */
  size: number
  /** Zutaten auf dem Tisch, die gerade niemand braucht */
  decoys: number
  /** Auswahl bei Gewürzen und bei Soßen */
  choices: number
}

export const LEVELS: Record<Mode, Level> = {
  normal: { guests: 3, size: 2, decoys: 1, choices: 3 },
  hard: { guests: 4, size: 4, decoys: 3, choices: 4 },
}

export interface Step {
  /** `grill` kommt vom Grill, `fresh` direkt vom Tisch. */
  kind: 'grill' | 'fresh' | 'spice' | 'sauce'
  /** Fehlt bei Gewürz und Soße, die sucht das Kind aus. */
  id?: FoodId
  /** Was das Kind genommen hat */
  used?: ItemId
}

export interface Order {
  recipe: RecipeId | 'free'
  /** In dieser Reihenfolge wird nachgekocht. */
  steps: Step[]
}

export interface Round extends Order {
  recipe: RecipeId
  /** Was auf den Grill muss. Hat das Gericht nur ein Grillgut, dann eins für jeden Gast. */
  toGrill: FoodId[]
  /** Was vorher gewaschen wird, jede Sorte einmal */
  wash: FoodId[]
  /** Danach auch schneiden? */
  chop: boolean
  /** Grillgut auf dem Tisch */
  foods: FoodId[]
  /** Zutaten auf dem Tisch neben dem Teller */
  tray: FoodId[]
  spices: readonly SpiceId[]
  sauces: readonly SauceId[]
  guests: AnimalId[]
}

const isFood = (step: Step) => step.kind === 'grill' || step.kind === 'fresh'

export function createSteps(recipe: RecipeId, size: number, random: () => number = Math.random): Step[] {
  const some = (from: readonly FoodId[], count: number) => shuffle(from, random).slice(0, count)
  const grill = (id: FoodId): Step => ({ kind: 'grill', id })
  const fresh = (id: FoodId): Step => ({ kind: 'fresh', id })
  const extras = some(FRESH, size - 1).map(fresh)
  const spice: Step = { kind: 'spice' }
  const sauce: Step = { kind: 'sauce' }
  switch (recipe) {
    case 'hotdog':
      return [fresh('bun'), grill('sausage'), ...extras, spice, sauce]
    case 'burger':
      return [fresh('bunBottom'), ...some(['patty', 'fish'], 1).map(grill), ...extras, spice, sauce, fresh('bunTop')]
    case 'skewer':
      return [...some(['sausage', 'pepper', 'mushroom', 'tomato', 'corn', 'zucchini', 'onion'], Math.min(size + 1, 4)).map(grill), spice, sauce]
    case 'pizza':
      return [grill('dough'), sauce, fresh('cheese'), ...some(['pepper', 'mushroom', 'tomato', 'corn', 'onion', 'pineapple'], Math.min(size, 3)).map(fresh), spice]
    case 'toast':
      return [grill('bread'), fresh('cheese'), ...some(['tomato', 'mushroom', 'pepper', 'pineapple', 'corn'], Math.min(size, 3)).map(fresh), spice, sauce]
    case 'taco':
      return [grill('tortilla'), ...some(['corn', 'mushroom', 'pepper', 'fish'], 1).map(fresh), ...extras.slice(0, 2), spice, sauce]
    case 'platter':
      return [fresh('salad'), ...some(['fish', 'patty', 'sausage'], 1).map(grill), ...some(['pepper', 'mushroom', 'corn', 'zucchini'], Math.min(size, 3)).map(grill), spice, sauce]
    case 'wrap':
      return [grill('tortilla'), fresh('salad'), ...some(['fish', 'sausage', 'pepper', 'zucchini'], size > 2 ? 2 : 1).map(grill), ...some(['tomato', 'cheese', 'corn'], size - 2).map(fresh), spice, sauce]
    case 'sandwich':
      return [grill('bread'), fresh('cheese'), ...some(['tomato', 'salad', 'onion', 'fish'], size - 1).map(fresh), spice, sauce, fresh('breadTop')]
    case 'smores':
      return [fresh('cookie'), grill('marshmallow'), ...some(['banana', 'berry', 'pineapple'], size - 1).map(fresh), spice, sauce, fresh('cookieTop')]
    case 'fruit':
      return [...some(['pineapple', 'banana', 'marshmallow', 'berry'], Math.min(size + 1, 4)).map(grill), spice, sauce]
    case 'potato':
      return [grill('potato'), ...some(['cheese', 'corn', 'tomato', 'mushroom', 'onion'], size).map(fresh), spice, sauce]
    case 'ribs':
      return [grill('ribs'), ...some(['corn', 'cucumber', 'tomato', 'salad'], size).map(fresh), spice, sauce]
    case 'cob':
      return [grill('corn'), fresh('butter'), ...some(['cheese', 'onion', 'pepper'], size - 1).map(fresh), spice, sauce]
    case 'chicken':
      return [grill('chicken'), fresh('salad'), ...some(['tomato', 'cucumber', 'lemon', 'corn'], size - 1).map(fresh), spice, sauce]
    case 'doner':
      return [grill('pita'), grill('doner'), ...some(['salad', 'tomato', 'onion', 'cucumber'], size).map(fresh), spice, sauce]
    case 'quesadilla':
      return [grill('tortilla'), fresh('cheese'), ...some(['corn', 'pepper', 'mushroom', 'tomato', 'onion'], size - 1).map(fresh), spice, sauce]
    case 'tarte':
      return [grill('flatbread'), fresh('cream'), ...some(['onion', 'mushroom', 'zucchini', 'tomato'], size - 1).map(fresh), spice, sauce]
    case 'waffle':
      return [grill('waffle'), fresh('ice'), ...some(['berry', 'banana', 'blueberry', 'pineapple'], size - 1).map(fresh), spice, sauce]
    case 'apple':
      return [grill('apple'), fresh('nut'), ...some(['berry', 'blueberry', 'ice', 'marshmallow'], size - 1).map(fresh), spice, sauce]
    case 'banana':
      return [grill('banana'), fresh('chocolate'), ...some(['berry', 'blueberry', 'nut', 'marshmallow'], size - 1).map(fresh), spice, sauce]
    case 'stuffed':
      return [grill('pepper'), fresh('rice'), ...some(['corn', 'mushroom', 'tomato', 'onion'], size - 1).map(fresh), fresh('cheese'), spice, sauce]
    case 'salmon':
      return [grill('salmon'), fresh('lemon'), ...some(['cucumber', 'tomato', 'salad', 'corn'], size - 1).map(fresh), spice, sauce]
    case 'stickbread':
      return [grill('stickbread'), ...some(['cheese', 'tomato', 'cucumber', 'onion'], size).map(fresh), spice, sauce]
  }
}

export function createRound(mode: Mode, recipe: RecipeId, random: () => number = Math.random): Round {
  const { guests, size, decoys, choices } = LEVELS[mode]
  const steps = createSteps(recipe, size, random)
  const grilled = steps.flatMap((s) => (s.kind === 'grill' ? s.id! : []))
  const all = steps.flatMap((s) => (isFood(s) ? s.id! : []))
  const pad = (needed: FoodId[], from: readonly FoodId[]) =>
    shuffle([...needed, ...shuffle(from.filter((f) => !all.includes(f)), random).slice(0, Math.max(0, Math.min(decoys, MAX_FOODS - needed.length)))], random)
  const sweet = SWEET.includes(recipe)
  const wash = grilled.filter((f) => GROWN.includes(f))
  return {
    recipe,
    steps,
    toGrill: grilled.length === 1 ? Array(guests).fill(grilled[0]) : grilled,
    wash,
    chop: wash.length > 0 && !WHOLE.includes(recipe),
    foods: pad(grilled, GRILLABLE),
    tray: pad(all, sweet ? ['banana', 'berry', 'pineapple'] : ['cheese', 'tomato', 'salad', 'corn']),
    spices: shuffle(sweet ? SWEET_SPICES : SPICES, random).slice(0, choices),
    sauces: shuffle(sweet ? SWEET_SAUCES : SAUCES, random).slice(0, choices),
    guests: shuffle(ANIMAL_IDS.filter((a) => !stayHome(recipe).includes(a)), random).slice(0, guests),
  }
}

export const nextStep = (order: Order): Step | undefined => order.steps.find((s) => !s.used)

/** Nimmt etwas für den nächsten Schritt. Zutaten müssen passen, Gewürz und Soße sind frei wählbar. */
export function take(order: Order, kind: 'food' | 'spice' | 'sauce', id: ItemId): boolean {
  const step = nextStep(order)
  if (!step || (kind === 'food' ? step.id !== id : step.kind !== kind)) return false
  step.used = id
  return true
}
