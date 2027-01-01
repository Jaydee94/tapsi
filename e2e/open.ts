import type { Page } from '@playwright/test'

/**
 * Tippt sich durch die Menüs. Nach jedem Wechsel sind Tipps kurz gesperrt, siehe `settle()`. Echt gewartet kostet das fast
 * eine Sekunde je Bildschirm, deshalb stellt der Test die Uhr vor. Braucht `page.clock.install()`.
 */
export async function through(page: Page, ...names: string[]) {
  await page.clock.runFor(500)
  for (const name of names) {
    await page.getByRole('button', { name }).tap()
    await page.clock.runFor(500)
  }
}

/**
 * Hält die Uhr an, ab jetzt läuft sie nur noch mit `runFor()`. Für Doppeltipps: Auf einem vollen Runner liegen zwei Tipps
 * sonst weiter auseinander als die Sperre, die sie prüfen. Braucht `page.clock.install()`.
 */
export const freeze = async (page: Page) => page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
