import type { AnimalId, Variant } from '../../art/animals.ts'
import type { FoodId, SauceId, SpiceId } from '../../art/food.ts'
import { shuffle } from '../shuffle.ts'
import type { Age } from '../types.ts'

/** Schwein und Küken fehlen mit Absicht, auf dem Grill liegen auch Würstchen. */
export const FAVORITES: Partial<Record<AnimalId, FoodId>> = {
  dog: 'sausage',
  rabbit: 'pepper',
  mouse: 'cheese',
  owl: 'corn',
  frog: 'mushroom',
  cat: 'fish',
}
const EXTRAS: readonly FoodId[] = ['tomato', 'bread']
const SPICES: readonly SpiceId[] = ['salt', 'herbs', 'chili']
const SAUCES: readonly SauceId[] = ['ketchup', 'mustard', 'yogurt']

export interface Level {
  guests: number
  /** So viele Gäste warten gleichzeitig. */
  atOnce: number
  /** Teile je Gast, mindestens und höchstens */
  items: [min: number, max: number]
  /** Auswahl auf dem Tisch */
  foods: number
  spices: number
  sauces: number
  /** Was außer dem Lieblingsessen bestellt wird */
  mix: 'favorite' | 'different' | 'surprise'
}

const level = (
  guests: number,
  atOnce: number,
  items: [number, number],
  [foods, spices, sauces]: [number, number, number],
  mix: Level['mix'],
): Level => ({ guests, atOnce, items, foods, spices, sauces, mix })

export const LEVELS: Record<Age, readonly Level[]> = {
  3: [
    level(3, 1, [1, 1], [2, 1, 1], 'favorite'),
    level(3, 1, [1, 1], [3, 1, 2], 'favorite'),
    level(3, 1, [1, 1], [3, 2, 2], 'favorite'),
  ],
  4: [
    level(4, 1, [1, 1], [4, 2, 2], 'favorite'),
    level(4, 1, [2, 2], [4, 2, 2], 'favorite'),
    level(4, 1, [2, 2], [4, 2, 3], 'different'),
  ],
  5: [
    level(5, 1, [2, 2], [5, 2, 3], 'different'),
    level(5, 1, [3, 3], [5, 3, 3], 'different'),
    level(5, 1, [3, 3], [5, 3, 3], 'surprise'),
  ],
  6: [
    level(5, 2, [1, 2], [5, 3, 3], 'surprise'),
    level(5, 2, [2, 3], [5, 3, 3], 'surprise'),
    level(5, 3, [2, 3], [5, 3, 3], 'surprise'),
  ],
}

export interface Wish {
  animal: AnimalId
  variant: Variant
  /** Noch offene Teile */
  items: FoodId[]
  spice: SpiceId
  sauce: SauceId
}

export interface Dish {
  food: FoodId
  spice?: SpiceId
  sauce?: SauceId
}

export interface Round {
  foods: FoodId[]
  spices: SpiceId[]
  sauces: SauceId[]
  wishes: Wish[]
}

export function createRound(level: Level, random: () => number = Math.random): Round {
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!
  const extras = level.mix === 'surprise' ? EXTRAS : []
  const eaters = shuffle(Object.entries(FAVORITES) as [AnimalId, FoodId][], random).slice(0, level.foods - extras.length)
  const foods = shuffle([...eaters.map(([, food]) => food), ...extras], random)
  const spices = shuffle(SPICES, random).slice(0, level.spices)
  const sauces = shuffle(SAUCES, random).slice(0, level.sauces)

  const wishes = Array.from({ length: level.guests }, (_, i): Wish => {
    const [animal, favorite] = eaters[i % eaters.length]!
    const [min, max] = level.items
    const count = min + Math.floor(random() * (max - min + 1))
    const others = shuffle(foods.filter((f) => f !== favorite), random)
    const first = level.mix === 'surprise' && random() < 0.4 ? others.shift()! : favorite
    const rest = level.mix === 'favorite' ? Array<FoodId>(count - 1).fill(favorite) : others.slice(0, count - 1)
    // Kommt ein Tier zweimal, dann in der anderen Variante
    const variant = i < eaters.length ? 'a' : 'b'
    return { animal, variant, items: [first, ...rest], spice: pick(spices), sauce: pick(sauces) }
  })
  return { foods, spices, sauces, wishes }
}

export const fits = (wish: Wish, dish: Dish): boolean =>
  wish.items.includes(dish.food) && wish.spice === dish.spice && wish.sauce === dish.sauce

/** Wer den Teller beim Antippen bekommt: wem er genau passt, sonst wer das Essen mag, sonst der erste Gast. */
export function pickGuest(wishes: readonly Wish[], dish: Dish): number {
  const exact = wishes.findIndex((w) => fits(w, dish))
  if (exact >= 0) return exact
  return Math.max(0, wishes.findIndex((w) => w.items.includes(dish.food)))
}

/** Passt das Essen, wird es vom Wunsch abgehakt. Gibt dessen Position zurück, sonst -1. */
export function serve(wish: Wish, dish: Dish): number {
  if (!fits(wish, dish)) return -1
  const index = wish.items.indexOf(dish.food)
  wish.items.splice(index, 1)
  return index
}
