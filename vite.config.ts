import { defineConfig } from 'vite'

export default defineConfig({
  // In Familien landen oft alte iPads bei den Kindern, daher bewusst niedrig.
  // Spielstände beim Entwickeln: npm start in einem zweiten Terminal
  server: { proxy: { '/api': 'http://localhost:8080' } },
  build: { target: 'safari14' },
})
