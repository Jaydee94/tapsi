import type { AnimalId, Variant } from '../../art/animals.ts'
import type { FoodId, ItemId, SauceId, SpiceId } from '../../art/food.ts'
import { shuffle } from '../shuffle.ts'
import type { Age } from '../types.ts'

export type RecipeId = 'hotdog' | 'burger' | 'skewer' | 'pizza' | 'toast' | 'taco' | 'platter'
/** Grillgut, das den Unterschied macht, z. B. Fisch statt Bratling im Burger */
type Meal = [recipe: RecipeId, food: FoodId]

/** Lieblingsgerichte, höchstens zwei je Tier. Schwein und Küken fehlen mit Absicht, auf dem Grill liegen auch Würstchen. */
export const FAVORITES: readonly (readonly [AnimalId, ...Meal])[] = [
  ['dog', 'hotdog', 'sausage'],
  ['dog', 'burger', 'patty'],
  ['cat', 'burger', 'fish'],
  ['cat', 'platter', 'fish'],
  ['rabbit', 'skewer', 'pepper'],
  ['rabbit', 'pizza', 'pepper'],
  ['owl', 'skewer', 'corn'],
  ['owl', 'taco', 'corn'],
  ['frog', 'pizza', 'mushroom'],
  ['frog', 'taco', 'mushroom'],
  ['mouse', 'toast', 'cheese'],
  ['mouse', 'pizza', 'cheese'],
]
const VEGGIES: readonly FoodId[] = ['pepper', 'mushroom', 'tomato', 'corn']
const GRILLABLE: readonly FoodId[] = ['sausage', 'patty', 'fish', 'dough', 'bread', 'tortilla', ...VEGGIES]
/** Mehr passt auf dem Smartphone nicht gut auf den Tisch. */
const MAX_FOODS = 8
const SPICES: readonly SpiceId[] = ['salt', 'herbs', 'chili']
const SAUCES: readonly SauceId[] = ['ketchup', 'mustard', 'yogurt']

export interface Level {
  /** Drei reichen: Mit 3 Zutaten sind das schon rund 40 Tipps. */
  guests: number
  /** So viele Gäste warten gleichzeitig. */
  atOnce: number
  /** Wie viel auf Gericht liegt, 1 bis 3 */
  size: number
  /** Zutaten auf dem Tisch, die gerade niemand braucht */
  decoys: number
  spices: number
  sauces: number
  /** Nur Hotdog, Burger und Toast */
  simple?: boolean
  /** Tiere bestellen auch mal etwas anderes als ihr Lieblingsgericht. */
  surprise?: boolean
}

export const LEVELS: Record<Age, readonly Level[]> = {
  3: [
    { guests: 3, atOnce: 1, size: 1, decoys: 0, spices: 1, sauces: 1, simple: true },
    { guests: 3, atOnce: 1, size: 1, decoys: 0, spices: 1, sauces: 2 },
    { guests: 3, atOnce: 1, size: 1, decoys: 1, spices: 2, sauces: 2 },
  ],
  4: [
    { guests: 3, atOnce: 1, size: 2, decoys: 0, spices: 2, sauces: 2 },
    { guests: 3, atOnce: 1, size: 2, decoys: 1, spices: 2, sauces: 2 },
    { guests: 3, atOnce: 1, size: 2, decoys: 2, spices: 2, sauces: 3 },
  ],
  5: [
    { guests: 3, atOnce: 1, size: 3, decoys: 0, spices: 2, sauces: 3 },
    { guests: 3, atOnce: 1, size: 3, decoys: 1, spices: 3, sauces: 3 },
    { guests: 3, atOnce: 1, size: 3, decoys: 2, spices: 3, sauces: 3, surprise: true },
  ],
  6: [
    { guests: 3, atOnce: 2, size: 2, decoys: 1, spices: 3, sauces: 3, surprise: true },
    { guests: 3, atOnce: 2, size: 3, decoys: 2, spices: 3, sauces: 3, surprise: true },
    { guests: 3, atOnce: 3, size: 3, decoys: 2, spices: 3, sauces: 3, surprise: true },
  ],
}

export interface Step {
  /** `grill` kommt vom Grill, `fresh` direkt vom Tisch. */
  kind: 'grill' | 'fresh' | 'spice' | 'sauce'
  id: ItemId
  grilled?: boolean
  /** Was das Kind genommen hat. Bei Gewürz und Soße darf es etwas anderes sein. */
  used?: ItemId
}

export interface Order {
  recipe: RecipeId | 'free'
  /** In dieser Reihenfolge wird nachgekocht. */
  steps: Step[]
}

export interface Wish extends Order {
  animal: AnimalId
  variant: Variant
  /** Zutaten, die beim Nachkochen auf dem Tisch liegen */
  tray: FoodId[]
}

export interface Round {
  foods: FoodId[]
  spices: SpiceId[]
  sauces: SauceId[]
  wishes: Wish[]
}

const isFood = (step: Step) => step.kind === 'grill' || step.kind === 'fresh'

export function createSteps([recipe, food]: Meal, size: number, spice: SpiceId, sauce: SauceId, random = Math.random): Step[] {
  const grill = (id: FoodId): Step => ({ kind: 'grill', id })
  const fresh = (id: FoodId): Step => ({ kind: 'fresh', id })
  const others = shuffle(VEGGIES.filter((v) => v !== food), random)
  const extras = (['cheese', 'tomato'] as const).slice(0, size - 1).map(fresh)
  const spiced: Step = { kind: 'spice', id: spice }
  const sauced: Step = { kind: 'sauce', id: sauce }
  switch (recipe) {
    case 'hotdog':
      return [fresh('bun'), grill(food), ...extras, spiced, sauced]
    case 'burger':
      return [fresh('bunBottom'), grill(food), ...extras, spiced, sauced, fresh('bunTop')]
    case 'skewer':
      return [...[food, ...others].slice(0, size + 1).map(grill), spiced, sauced]
    case 'platter':
      return [...[food, ...others].slice(0, size + 1).map(grill), spiced, sauced]
    case 'toast':
      return [grill('bread'), fresh('cheese'), ...others.slice(0, size - 1).map(fresh), spiced, sauced]
    case 'taco':
      return [grill('tortilla'), fresh(food), ...extras, spiced, sauced]
    case 'pizza': {
      const toppings = food === 'cheese' ? others.slice(0, size - 1) : [food, ...others].slice(0, size)
      return [grill('dough'), sauced, fresh('cheese'), ...toppings.map(fresh), spiced]
    }
  }
}

export function createRound(level: Level, random: () => number = Math.random): Round {
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!
  const spices = shuffle(SPICES, random).slice(0, level.spices)
  const sauces = shuffle(SAUCES, random).slice(0, level.sauces)
  const menu = FAVORITES.filter(([, recipe]) => !level.simple || ['hotdog', 'burger', 'toast'].includes(recipe))
  const seen: AnimalId[] = []

  const wishes = shuffle(menu, random)
    .slice(0, level.guests)
    .map(([animal, ...favorite]): Wish => {
      const meal = level.surprise && random() < 0.4 ? (pick(menu).slice(1) as Meal) : favorite
      const steps = createSteps(meal, level.size, pick(spices), pick(sauces), random)
      const foods = steps.filter(isFood).map((s) => s.id as FoodId)
      const decoys = shuffle([...VEGGIES, 'cheese' as const].filter((f) => !foods.includes(f)), random)
      // Kommt ein Tier zweimal, dann in der anderen Variante
      const variant = seen.includes(animal) ? 'b' : 'a'
      seen.push(animal)
      return { animal, variant, recipe: meal[0], steps, tray: shuffle([...foods, ...decoys.slice(0, level.decoys)], random) }
    })

  const needed = new Set(wishes.flatMap((w) => w.steps.filter((s) => s.kind === 'grill').map((s) => s.id as FoodId)))
  const spare = shuffle(GRILLABLE.filter((f) => !needed.has(f)), random).slice(0, Math.max(0, Math.min(level.decoys, MAX_FOODS - needed.size)))
  return { foods: shuffle([...needed, ...spare], random), spices, sauces, wishes }
}

/** Was noch auf den Grill muss, abzüglich dessen, was schon darauf liegt. */
export function toGrill(orders: readonly Order[], onGrill: readonly ItemId[]): ItemId[] {
  const open = orders.flatMap((o) => o.steps.filter((s) => s.kind === 'grill' && !s.grilled).map((s) => s.id))
  for (const id of onGrill) {
    const i = open.indexOf(id)
    if (i >= 0) open.splice(i, 1)
  }
  return open
}

/** Alles Grillgut fertig, jetzt kann nachgekocht werden. */
export const isGrilled = (order: Order): boolean => order.steps.every((s) => s.kind !== 'grill' || s.grilled)

export const nextStep = (order: Order): Step | undefined => order.steps.find((s) => !s.used)

/** Nimmt etwas für den nächsten Schritt. Zutaten müssen passen, Gewürz und Soße sind frei wählbar. */
export function take(order: Order, id: ItemId): boolean {
  const step = nextStep(order)
  if (!step || (isFood(step) && step.id !== id)) return false
  step.used = id
  return true
}

/** Der Gast probiert. Falsches Gewürz und falsche Soße sind danach wieder offen, der Rest bleibt. */
export function taste(order: Order): boolean {
  const wrong = order.steps.filter((s) => s.used !== s.id)
  for (const step of wrong) step.used = undefined
  return !wrong.length
}
