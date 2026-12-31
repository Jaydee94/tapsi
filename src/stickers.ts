import { load, save } from './storage.ts'

/** Siehe `server/stickers.ts` */
export interface Sticker {
  id: string
  art: string
  page: number | null
  x: number
  y: number
  turn: number
}

let known: Sticker[] = []
/** Was der Server noch nicht hat, das zuletzt Bewegte am Ende */
let changed: Sticker[] = readChanged()
let running: Promise<void> | undefined

function readChanged(): Sticker[] {
  try {
    const value: unknown = JSON.parse(load('stickers') ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

/** Alle Sticker, die obersten zuletzt */
export const stickers = (): Sticker[] => [...known.filter((s) => !changed.some((c) => c.id === s.id)), ...changed]

export function keepSticker(sticker: Sticker): void {
  changed = [...changed.filter((s) => s.id !== sticker.id), sticker]
  save('stickers', JSON.stringify(changed))
  void syncStickers()
}

export function earnSticker(art: string): void {
  // Ohne HTTPS gibt es im Heimnetz kein crypto.randomUUID
  const id = Array.from({ length: 12 }, () => Math.floor(Math.random() * 36).toString(36)).join('')
  keepSticker({ id, art, page: null, x: 50, y: 50, turn: 0 })
}

/** Schickt Änderungen und holt den Stand vom Server. Ohne Verbindung bleibt alles bis zum nächsten Mal liegen. */
export const syncStickers = (): Promise<void> => (running ??= sync().finally(() => (running = undefined)))

async function sync(): Promise<void> {
  try {
    for (let next = changed[0]; next; next = changed[0]) {
      const sent = next
      const res = await fetch('/api/stickers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sent),
      })
      // 400 = unbrauchbarer Eintrag, der würde sonst alle folgenden blockieren
      if (!res.ok && res.status !== 400) return
      if (res.ok) known = [...known.filter((s) => s.id !== sent.id), sent]
      // Wurde er inzwischen weiterbewegt, steht ein neuer Eintrag darin, und der bleibt
      changed = changed.filter((s) => s !== sent)
      save('stickers', JSON.stringify(changed))
    }
    const res = await fetch('/api/stickers')
    if (res.ok) known = await res.json()
  } catch {
    // offline, nächster Versuch beim nächsten Sticker oder auf der Startseite
  }
}
