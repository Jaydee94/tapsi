import { tone } from './audio.ts'
import { burst, calm } from './effects.ts'

/** So lange regnet es, und so lange ist es Nacht */
const RAIN_MS = 2400
const NIGHT_MS = 8000
let night = 0

/** Manches in der Wiese hat Folgen: Regen lässt Blumen wachsen, vom Baum fällt ein Apfel, die Sonne geht unter. */
function act(toy: SVGElement) {
  if (calm.matches) return
  const scene = toy.closest<SVGElement>('.scene')
  const show = (el: Element | null | undefined, name: string, ms: number) => {
    el?.classList.add(name)
    setTimeout(() => el?.classList.remove(name), ms)
  }
  const { does } = toy.dataset
  if (does === 'rain') {
    show(toy.querySelector('.rain'), 'now', RAIN_MS)
    show(scene, 'wet', RAIN_MS + 3000)
  }
  if (does === 'fruit') show(toy.querySelector('.fruit'), 'now', RAIN_MS)
  if (does === 'night') {
    // Der Mond holt den Tag sofort zurück
    clearTimeout(night)
    if (scene?.classList.toggle('dark')) night = window.setTimeout(() => scene.classList.remove('dark'), NIGHT_MS)
  }
}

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
    act(toy)
    setTimeout(() => toy.classList.remove('poke'), toy.classList.contains('window') ? 2600 : 600)
  })
}
