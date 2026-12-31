// Töne werden erzeugt statt geladen: keine Dateien, keine Lizenzen, keine Verzögerung.

import { load, save } from './storage.ts'

type Note = [frequency: number, startSeconds: number, seconds: number]

const SOUNDS = {
  tap: [[520, 0, 0.09]],
  flip: [[330, 0, 0.07], [440, 0.05, 0.08]],
  match: [[523, 0, 0.16], [659, 0.11, 0.16], [784, 0.22, 0.3]],
  done: [[523, 0, 0.18], [659, 0.14, 0.18], [784, 0.28, 0.18], [1047, 0.42, 0.5], [784, 0.42, 0.5]],
} satisfies Record<string, Note[]>

let ctx: AudioContext | undefined
let enabled = load('sound') !== 'off'

export const soundEnabled = (): boolean => enabled

export function setSoundEnabled(on: boolean): void {
  enabled = on
  save('sound', on ? 'on' : 'off')
}

/** Safari gibt Ton erst nach einer Berührung frei und sperrt ihn nach App-Wechseln erneut. */
export function initAudio(): void {
  const unlock = () => {
    ctx ??= new AudioContext()
    if (ctx.state !== 'running') void ctx.resume().catch(() => {})
  }
  for (const type of ['pointerup', 'touchend', 'click']) document.addEventListener(type, unlock)
}

export function play(name: keyof typeof SOUNDS): void {
  if (!enabled || ctx?.state !== 'running') return
  for (const [frequency, start, seconds] of SOUNDS[name]) {
    const at = ctx.currentTime + start
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = frequency
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(0.22, at + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, at + seconds)
    osc.connect(gain).connect(ctx.destination)
    osc.start(at)
    osc.stop(at + seconds)
  }
}
