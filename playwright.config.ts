import { defineConfig, devices } from '@playwright/test'

// Chromium im Format von iPad und Smartphone. Safari-Eigenheiten deckt das nicht ab, die gehören aufs echte Gerät.
const device = (name: string) => ({ ...devices[name], defaultBrowserType: undefined, browserName: 'chromium' as const })

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // Jeder Tipp wartet auf den Bildtakt, deshalb mehr Tests als Kerne. Bei 8 auf 4 Kernen blieb die Suite hängen.
  workers: 6,
  webServer: { command: 'npm run build && npm start', port: 4173, env: { PORT: '4173' } },
  // Ohne Animationen ist die Suite schnell. Die Effekte schaltet ein eigener Test ein.
  use: { baseURL: 'http://localhost:4173', contextOptions: { reducedMotion: 'reduce' } },
  timeout: 60_000,
  projects: [
    { name: 'iPad hoch', use: device('iPad (gen 7)') },
    { name: 'iPad quer', use: device('iPad (gen 7) landscape') },
    { name: 'iPad mini quer', use: device('iPad Mini landscape') },
    { name: 'Smartphone hoch', use: device('iPhone SE (3rd gen)') },
    { name: 'Smartphone quer', use: device('iPhone SE (3rd gen) landscape') },
  ],
})
