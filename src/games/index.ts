import { bakery } from './bakery/index.ts'
import { garage } from './garage/index.ts'
import { grill } from './grill/index.ts'
import { memory } from './memory/index.ts'
import { puzzle } from './puzzle/index.ts'
import { train } from './train/index.ts'
import type { Game } from './types.ts'

/** Neues Spiel: Ordner anlegen, hier eintragen, fertig. */
export const games: Game[] = [memory, grill, bakery, garage, train, puzzle]
