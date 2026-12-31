import type { Mode } from './games/types.ts'
import { load, save } from './storage.ts'

export const MAX_STARS = 3

interface Round {
  game: string
  age: number
  level: number
}

/** Auf dem Server liegen die Sterne aus der Zeit der vier Altersstufen. Neue zählen beim ersten Alter, alte zählen weiter. */
const AGES_OF: Record<Mode, readonly [number, number]> = { normal: [4, 3], hard: [6, 5] }

const key = (r: Round) => `${r.game}.${r.age}.${r.level}`

let known: Record<string, number> = {}
// Sterne, die der Server noch nicht hat, z. B. weil das WLAN kurz weg war
const pending: Round[] = readPending()
let sending = false

function readPending(): Round[] {
  try {
    const value: unknown = JSON.parse(load('pending') ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

/** Jede geschaffte Runde gibt einen Stern, höchstens drei je Schwierigkeit und Stufe. */
export function stars(game: string, mode: Mode, level: number): number {
  const keys = AGES_OF[mode].map((age) => key({ game, age, level }))
  const sent = keys.reduce((sum, k) => sum + (known[k] ?? 0), 0)
  return Math.min(sent + pending.filter((r) => keys.includes(key(r))).length, MAX_STARS)
}

export function addStar(game: string, mode: Mode, level: number): void {
  pending.push({ game, age: AGES_OF[mode][0], level })
  save('pending', JSON.stringify(pending))
  void syncStars()
}

/** Schickt offene Sterne und holt den Stand vom Server. Ohne Verbindung bleibt alles bis zum nächsten Mal liegen. */
export async function syncStars(): Promise<void> {
  if (sending) return
  sending = true
  try {
    for (let round = pending[0]; round; round = pending[0]) {
      const res = await fetch('/api/stars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(round),
      })
      // 400 = unbrauchbarer Eintrag, der würde sonst alle folgenden blockieren
      if (!res.ok && res.status !== 400) return
      if (res.ok) known[key(round)] = (known[key(round)] ?? 0) + 1
      pending.shift()
      save('pending', JSON.stringify(pending))
    }
    const res = await fetch('/api/stars')
    if (res.ok) known = await res.json()
  } catch {
    // offline, nächster Versuch beim nächsten Stern oder auf der Startseite
  } finally {
    sending = false
  }
}
