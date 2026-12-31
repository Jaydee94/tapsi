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
