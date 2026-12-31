/** Danach gilt der Server als nicht erreichbar, sonst hielte eine hängende Anfrage alle folgenden auf. */
const TIMEOUT_MS = 10_000

/** Holt Daten, `undefined` bei einem Fehler des Servers. Mit `body` schickt es sie und gibt den Status zurück. */
export function request<T>(path: string): Promise<T | undefined>
export function request(path: string, body: object): Promise<number>
export async function request(path: string, body?: object): Promise<unknown> {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(path, {
      signal: abort.signal,
      ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    })
    return body ? res.status : res.ok ? await res.json() : undefined
  } finally {
    clearTimeout(timer)
  }
}
