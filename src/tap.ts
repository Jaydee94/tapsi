/**
 * Reagiert schon beim Auflegen des Fingers. `click` fällt auf dem iPad aus, wenn ein Kind
 * beim Tippen wischt oder ein zweiter Finger auf dem Display liegt.
 */
export function onTap(el: HTMLElement, fn: () => void): void {
  el.addEventListener('pointerdown', (e) => {
    if (e.button === 0) fn()
  })
  // detail 0 = Tastatur oder Bedienungshilfe, also ohne vorheriges pointerdown
  el.addEventListener('click', (e) => {
    if (e.detail === 0) fn()
  })
}

/** Elternsperre: löst erst nach langem Halten aus. */
export function onHold(el: HTMLElement, ms: number, fn: () => void): void {
  let timer = 0
  el.style.setProperty('--hold', `${ms}ms`)
  const cancel = () => {
    clearTimeout(timer)
    el.classList.remove('holding')
  }
  el.addEventListener('pointerdown', () => {
    cancel()
    el.classList.add('holding')
    timer = window.setTimeout(() => {
      cancel()
      fn()
    }, ms)
  })
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(type, cancel)
}
