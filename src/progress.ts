import { request } from './api.ts'
import type { Mode } from './games/types.ts'
import { loadList, newId, save } from './storage.ts'

export const MAX_STARS = 3

interface Round {
  game: string
  age: number
  level: number
  /** Daran erkennt der Server eine wiederholte Anfrage */
  id: string
}

/** Auf dem Server liegen die Sterne aus der Zeit der vier Altersstufen. Neue zählen beim ersten Alter, alte zählen weiter. */
const AGES_OF: Record<Mode, readonly [number, number]> = { normal: [4, 3], hard: [6, 5] }

const key = (r: Omit<Round, 'id'>) => `${r.game}.${r.age}.${r.level}`

let known: Record<string, number> = {}
// Sterne, die der Server noch nicht hat, z. B. weil das WLAN kurz weg war
const pending = () => loadList<Round>('pending')
const keep = (rounds: Round[]) => save('pending', JSON.stringify(rounds))
// Von früher liegen noch Sterne ohne Kennung auf Geräten
keep(pending().map((r) => ({ ...r, id: r.id ?? newId() })))
let running: Promise<void> | undefined

/** Jede geschaffte Runde gibt einen Stern, höchstens drei je Schwierigkeit und Stufe. */
export function stars(game: string, mode: Mode, level: number): number {
  const keys = AGES_OF[mode].map((age) => key({ game, age, level }))
  const sent = keys.reduce((sum, k) => sum + (known[k] ?? 0), 0)
  return Math.min(sent + pending().filter((r) => keys.includes(key(r))).length, MAX_STARS)
}

export function addStar(game: string, mode: Mode, level: number): void {
  keep([...pending(), { game, age: AGES_OF[mode][0], level, id: newId() }])
  void syncStars()
}

/** Schickt offene Sterne und holt den Stand vom Server. Ohne Verbindung bleibt alles bis zum nächsten Mal liegen. */
export const syncStars = (): Promise<void> => (running ??= sync().finally(() => (running = undefined)))

async function sync(): Promise<void> {
  try {
    for (let round = pending()[0]; round; round = pending()[0]) {
      const { id } = round
      const status = await request('/api/stars', round)
      // 400 = unbrauchbarer Eintrag, der würde sonst alle folgenden blockieren
      if (status !== 204 && status !== 400) return
      if (status === 204) known[key(round)] = (known[key(round)] ?? 0) + 1
      keep(pending().filter((r) => r.id !== id))
    }
    known = (await request<typeof known>('/api/stars')) ?? known
  } catch {
    // offline, nächster Versuch beim nächsten Stern oder auf der Startseite
  }
}
