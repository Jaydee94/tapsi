import { tone } from './audio.ts'
import { burst } from './effects.ts'

/** Alles mit `data-toy` in der Kulisse lässt sich antippen: Es hüpft und klingt. Kein Ziel, nur zum Entdecken. */
export function initToys(): void {
  document.addEventListener('pointerdown', (e) => {
    const target = e.target as Element
    // Die Kulisse liegt hinter der App oder ist Teil des Spiels. Was davor gezeichnet ist, verdeckt sie, durchsichtige Bereiche nicht.
    if ((target instanceof SVGElement && target.tagName !== 'svg' && !target.closest('[data-toy]')) || getComputedStyle(target).backgroundImage !== 'none' || target.closest('button, .guest, .pastry')) return
    const found = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.closest('[data-toy]'))
    const toy = found?.closest<SVGElement>('[data-toy]')
    if (!toy || toy.classList.contains('poke')) return
    tone(Number(toy.dataset.toy))
    burst(e.clientX, e.clientY, 10, 70, 20, true)
    toy.classList.add('poke')
    setTimeout(() => toy.classList.remove('poke'), toy.classList.contains('window') ? 2600 : 600)
  })
}
