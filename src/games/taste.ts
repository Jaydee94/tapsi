import type { AnimalId } from '../art/animals.ts'

/**
 * Was jedes Tier besonders mag oder nicht mag: Deko und Glasur aus der Backstube, Zutaten und Soßen vom Grill.
 * Hunde vertragen auch in echt keine Schokolade.
 */
const TASTES: Record<AnimalId, { love: string[]; yuck: string[] }> = {
  cat: { love: ['white', 'salt', 'fish', 'salmon', 'yogurt', 'pearls'], yuck: ['berry', 'seeds', 'orange', 'slice', 'onion', 'lemon'] },
  dog: { love: ['sprinkles', 'cheese', 'sausage', 'patty', 'ribs', 'chicken', 'cookie'], yuck: ['choc', 'chocolate', 'choco', 'onion'] },
  rabbit: { love: ['berry', 'seeds', 'salad', 'zucchini', 'cucumber', 'apple', 'carrot'], yuck: ['cheese', 'choc', 'mustard'] },
  pig: { love: ['chocolate', 'cherry', 'pink', 'seeds', 'cheese', 'salt', 'gummy'], yuck: [] },
  frog: { love: ['blue', 'cherry', 'salt', 'green', 'mushroom', 'pesto'], yuck: ['yellow', 'cheese'] },
  mouse: { love: ['yellow', 'cheese', 'cookie', 'bread', 'nut'], yuck: ['cherry', 'salt', 'curry'] },
  chick: { love: ['sprinkles', 'seeds', 'stars'], yuck: ['blue', 'cheese'] },
  owl: { love: ['choc', 'chocolate', 'seeds', 'purple', 'blueberry', 'potato', 'nut'], yuck: ['pink', 'salt', 'ketchup'] },
  cow: { love: ['white', 'salt', 'salad', 'corn', 'flower'], yuck: ['cherry', 'cheese', 'mustard'] },
  sheep: { love: ['pink', 'salt', 'herbs', 'marshmallow', 'flower'], yuck: ['chocolate', 'cheese', 'curry'] },
  horse: { love: ['berry', 'salt', 'carrot', 'corn', 'honey', 'banana', 'apple'], yuck: ['choc', 'cheese', 'onion'] },
  duck: { love: ['blue', 'seeds', 'bread', 'corn', 'coconut'], yuck: ['cherry', 'cheese', 'mustard'] },
  rooster: { love: ['sprinkles', 'seeds', 'corn', 'curry'], yuck: ['blue', 'salt', 'honey'] },
}

/** Ungeliebtes fällt zuerst auf, das ist lustiger. */
export function moodFor(animal: AnimalId, flavors: readonly string[]): 'love' | 'happy' | 'yuck' {
  const { love, yuck } = TASTES[animal]
  return flavors.some((f) => yuck.includes(f)) ? 'yuck' : flavors.some((f) => love.includes(f)) ? 'love' : 'happy'
}
