import { defineConfig, devices } from '@playwright/test'

// Chromium im iPad-Format. Safari-Eigenheiten deckt das nicht ab, die gehören aufs echte Gerät.
const ipad = (name: string) => ({ ...devices[name], defaultBrowserType: undefined, browserName: 'chromium' as const })

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // Die Tests warten meist nur auf Animationen, daher auch auf kleinen CI-Runnern vier zugleich
  workers: 4,
  webServer: { command: 'npm run build && npm start', port: 4173, env: { PORT: '4173' } },
  // Ohne Animationen ist die Suite schnell. Die Effekte schaltet ein eigener Test ein.
  use: { baseURL: 'http://localhost:4173', contextOptions: { reducedMotion: 'reduce' } },
  timeout: 60_000,
  projects: [
    { name: 'iPad hoch', use: ipad('iPad (gen 7)') },
    { name: 'iPad quer', use: ipad('iPad (gen 7) landscape') },
    { name: 'iPad mini quer', use: ipad('iPad Mini landscape') },
  ],
})
