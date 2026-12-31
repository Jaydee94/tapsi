// Erzeugt App-Icons und Logo aus den Zeichnungen: npm run icons
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { tapsiFace } from '../src/art/animals.ts'
import { logo } from '../src/art/logo.ts'

writeFileSync('public/logo.svg', logo)

const browser = await chromium.launch()
for (const [file, size] of [['apple-touch-icon', 180], ['icon-512', 512]] as const) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<body style="margin:0;background:radial-gradient(circle at 35% 20%,#ffe9a8,#f4b942 55%,#d98a1c)">
    <svg viewBox="-13 -11 126 126" width="${size}" height="${size}" style="display:block">
      <ellipse cx="50" cy="97" rx="34" ry="6" fill="#7a4310" opacity=".3"/>${tapsiFace}</svg>`)
  await page.screenshot({ path: `public/${file}.png` })
}
await browser.close()
