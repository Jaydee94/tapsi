import type { Page } from '@playwright/test'

/** Tippt eine Kachel der Auswahl an und blättert vorher, wenn sie auf der zweiten Seite liegt. */
export async function pick(page: Page, name: string) {
  const tile = page.getByRole('button', { name })
  if (!(await tile.count())) await page.getByRole('button', { name: 'Nächste Seite' }).tap()
  await tile.tap()
}
