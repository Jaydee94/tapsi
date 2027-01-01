import { request } from './api.ts'
import { loadList, newId, save } from './storage.ts'

/** Siehe `server/stickers.ts` */
export interface Sticker {
  id: string
  art: string
  page: number | null
  x: number
  y: number
  turn: number
  dust?: number
}

let known: Sticker[] = []
/** Was der Server noch nicht hat, das zuletzt Bewegte am Ende */
const changed = () => loadList<Sticker>('stickers')
const keep = (list: Sticker[]) => save('stickers', JSON.stringify(list))
let running: Promise<void> | undefined

/** Alle Sticker, die obersten zuletzt */
export const stickers = (): Sticker[] => {
  const waiting = changed()
  return [...known.filter((s) => !waiting.some((c) => c.id === s.id)), ...waiting]
}

export function keepSticker(sticker: Sticker): void {
  keep([...changed().filter((s) => s.id !== sticker.id), sticker])
  void syncStickers()
}

/** `cost`: mit so viel Zauberstaub freigeschaltet statt gezogen */
export function earnSticker(art: string, cost = 0): void {
  keepSticker({ id: newId(), art, page: null, x: 50, y: 50, turn: 0, dust: -cost })
}

/**
 * Neue Motive, die das Kind noch auf ihren Platz kleben darf. Nur auf diesem Gerät gemerkt: Der Sticker gehört ihm
 * schon, auf jedem anderen klebt er einfach.
 */
export const unstuck = (): string[] => loadList<string>('unstuck').filter((art) => stickers().some((s) => s.art === art))
export const addUnstuck = (arts: string[]): void => save('unstuck', JSON.stringify([...loadList<string>('unstuck'), ...arts]))
export const stickDown = (art: string): void => save('unstuck', JSON.stringify(loadList<string>('unstuck').filter((a) => a !== art)))

/** Schickt Änderungen und holt den Stand vom Server. Ohne Verbindung bleibt alles bis zum nächsten Mal liegen. */
export const syncStickers = (): Promise<void> => (running ??= sync().finally(() => (running = undefined)))

async function sync(): Promise<void> {
  try {
    for (let next = changed()[0]; next; next = changed()[0]) {
      const sent = next
      const status = await request('/api/stickers', sent)
      // 400 = unbrauchbarer Eintrag, der würde sonst alle folgenden blockieren
      if (status !== 204 && status !== 400) return
      if (status === 204) known = [...known.filter((s) => s.id !== sent.id), sent]
      // Wurde er inzwischen weiterbewegt, steht ein neuer Eintrag darin, und der bleibt
      keep(changed().filter((s) => JSON.stringify(s) !== JSON.stringify(sent)))
    }
    known = (await request<Sticker[]>('/api/stickers')) ?? known
  } catch {
    // offline, nächster Versuch beim nächsten Sticker oder auf der Startseite
  }
}
