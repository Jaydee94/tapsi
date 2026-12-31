// Nur für Einstellungen dieses Geräts und noch nicht übertragene Sterne, Spielstände liegen auf dem Server.
// Safari kann den Speicher sperren. Dann läuft das Spiel weiter, merkt sich aber nur bis zum Neuladen etwas.
const memory: Record<string, string> = {}

export function load(key: string): string | null {
  try {
    return memory[key] ?? localStorage.getItem(`tapsi.${key}`)
  } catch {
    return null
  }
}

/** Liste aus dem Speicher. Immer frisch lesen, ein zweiter Tab ändert sie auch. */
export function loadList<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(load(key) ?? '[]')
    return Array.isArray(value) ? value.filter(Boolean) : []
  } catch {
    return []
  }
}

/** Zwölf Zeichen. Ohne HTTPS gibt es im Heimnetz kein crypto.randomUUID. */
export const newId = (): string => Array.from({ length: 12 }, () => Math.floor(Math.random() * 36).toString(36)).join('')

export function save(key: string, value: string): void {
  try {
    localStorage.setItem(`tapsi.${key}`, value)
    delete memory[key]
  } catch {
    memory[key] = value
  }
}
