// Fahrten und Weichen, ohne Bildschirm
import { shuffle } from '../shuffle.ts'
import type { Mode } from '../types.ts'

export type Dir = 'up' | 'down'
export const flipped = (dir: Dir): Dir => (dir === 'up' ? 'down' : 'up')
export interface Switch {
  set: Dir
  up: Track
  down: Track
}
/** Weiche oder Ziel. Ziele zählen von oben nach unten, die Zahl ist die Stelle in `Trip.places`. */
export type Track = Switch | number

/** Fehlendes Gleis: geradeaus, rauf oder runter */
export const PIECES = ['level', 'up', 'down'] as const
export type Piece = (typeof PIECES)[number]

export interface Trip {
  /** Orte von oben nach unten, als Stelle in der Liste der Landschaft */
  places: number[]
  /** Stelle in `places`, dort will der Fahrgast hin */
  goal: number
  track: Switch
  gap?: Piece
}

/** Drei Fahrten je Runde: Anzahl der Orte (eine Weiche weniger) und ob ein Gleis fehlt */
export const TRIPS: Record<Mode, { places: number; gap: boolean }[]> = {
  normal: [{ places: 2, gap: false }, { places: 2, gap: true }, { places: 3, gap: true }],
  hard: [{ places: 3, gap: false }, { places: 4, gap: false }, { places: 4, gap: true }],
}

const isSwitch = (track: Track): track is Switch => typeof track !== 'number'

/** Alle Weichen, die erste zuerst */
export const switches = (track: Track): Switch[] => (isSwitch(track) ? [track, ...switches(track.up), ...switches(track.down)] : [])

/** Wohin der Zug fährt, so wie die Weichen gerade stehen */
export const arrival = (track: Track): number => (isSwitch(track) ? arrival(track[track.set]) : track)

/** Die erste Weiche, die vom Ziel wegführt */
export function misset(track: Track, goal: number): Switch | undefined {
  if (!isSwitch(track) || arrival(track) === goal) return undefined
  const leadsTo = (t: Track): boolean => (isSwitch(t) ? leadsTo(t.up) || leadsTo(t.down) : t === goal)
  return leadsTo(track[track.set]) ? misset(track[track.set], goal) : track
}

function createTrack(from: number, count: number, random: () => number): Track {
  if (count === 1) return from
  // Oben liegt mindestens die Hälfte: Die erste Weiche sitzt tief, sonst kämen sich zwei Knöpfe in die Quere
  const least = Math.floor(count / 2)
  const above = least + Math.floor(random() * (count - least))
  return { set: random() < 0.5 ? 'up' : 'down', up: createTrack(from, above, random), down: createTrack(from + above, count - above, random) }
}

/** Die Fahrten einer Runde. `places`: So viele Orte hat die Landschaft. Jede Fahrt hat ein anderes Ziel. */
export function createTrips(mode: Mode, places: number, random: () => number = Math.random): Trip[] {
  const goals = shuffle(Array.from({ length: places }, (_, i) => i), random)
  return TRIPS[mode].map(({ places: count, gap }, i) => {
    const goal = goals[i]!
    const shown = shuffle([goal, ...shuffle(goals.filter((p) => p !== goal), random).slice(0, count - 1)], random)
    const trip: Trip = { places: shown, goal: shown.indexOf(goal), track: createTrack(0, count, random) as Switch }
    if (gap) trip.gap = PIECES[Math.floor(random() * PIECES.length)]!
    // Es gibt immer etwas zu stellen
    if (arrival(trip.track) === trip.goal) trip.track.set = flipped(trip.track.set)
    return trip
  })
}
