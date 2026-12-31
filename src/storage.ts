// Nur für Einstellungen dieses Geräts und noch nicht übertragene Sterne, Spielstände liegen auf dem Server.
// Safari kann den Speicher sperren. Dann läuft das Spiel weiter, merkt sich aber nichts.

export function load(key: string): string | null {
  try {
    return localStorage.getItem(`tapsi.${key}`)
  } catch {
    return null
  }
}

export function save(key: string, value: string): void {
  try {
    localStorage.setItem(`tapsi.${key}`, value)
  } catch {
    // siehe oben
  }
}
