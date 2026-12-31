import type { AnimalId } from '../../art/animals.ts'
import { shuffle } from '../shuffle.ts'
import type { Age } from '../types.ts'

/** Wer einen typischen Laut hat (der Hase hat keinen) und wie viele Millisekunden er dauert. Dateien: `src/sounds/` */
export const CALL_MS = {
  cat: 900, dog: 950, pig: 900, frog: 1030, mouse: 790, chick: 1100, owl: 1660, cow: 1800, sheep: 850, horse: 1400, duck: 870, rooster: 2000,
} as const satisfies Partial<Record<AnimalId, number>>
export type Caller = keyof typeof CALL_MS
export const CALLERS = Object.keys(CALL_MS) as Caller[]

/** Klingen ähnlich und stehen deshalb bei den Jüngeren nie zusammen zur Wahl. */
const ALIKE: readonly (readonly Caller[])[] = [['mouse', 'chick'], ['duck', 'frog'], ['cow', 'sheep']]

export interface Level {
  /** Tiere zur Wahl */
  choices: number
  /** Je Runde, wie viele Laute nacheinander kommen. Ab 2 ist es ein Konzert. */
  calls: number[]
  alike?: boolean
}

export const LEVELS: Record<Age, Level[]> = {
  3: [
    { choices: 2, calls: [1, 1, 1, 1] },
    { choices: 3, calls: [1, 1, 1, 1] },
    { choices: 4, calls: [1, 1, 1, 1] },
  ],
  4: [
    { choices: 3, calls: [1, 1, 1, 1, 1] },
    { choices: 4, calls: [1, 1, 1, 1, 1] },
    { choices: 6, calls: [1, 1, 1, 1, 1] },
  ],
  5: [
    { choices: 6, calls: [1, 1, 1, 1, 1], alike: true },
    { choices: 3, calls: [2, 2, 2, 3] },
    { choices: 4, calls: [2, 3, 3, 3] },
  ],
  6: [
    { choices: 4, calls: [2, 3, 3, 4] },
    { choices: 5, calls: [3, 3, 4, 4] },
    { choices: 6, calls: [3, 4, 4, 5] },
  ],
}

export interface Round {
  choices: Caller[]
  /** Wer ruft, in dieser Reihenfolge */
  calls: Caller[]
}

export function createRounds(level: Level, random: () => number = Math.random): Round[] {
  // Reihum drankommen, damit sich kein gesuchtes Tier wiederholt
  const first = shuffle(CALLERS, random)
  return level.calls.map((count, i) => {
    const start = first[i]!
    const choices = [start]
    for (const animal of shuffle(CALLERS, random)) {
      if (choices.length === level.choices) break
      const clash = !level.alike && ALIKE.some((group) => group.includes(animal) && choices.some((c) => group.includes(c)))
      if (!choices.includes(animal) && !clash) choices.push(animal)
    }
    const calls = [start]
    // Nie zweimal dasselbe Tier hintereinander, das klänge wie ein einziger Ruf
    while (calls.length < count) calls.push(shuffle(choices.filter((c) => c !== calls[calls.length - 1]), random)[0]!)
    return { choices: shuffle(choices, random), calls }
  })
}
