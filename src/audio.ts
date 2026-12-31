// Töne werden erzeugt statt geladen: keine Dateien, keine Lizenzen, keine Verzögerung.

import { load, save } from './storage.ts'

type Note = [frequency: number, startSeconds: number, seconds: number]

const SOUNDS = {
  tap: [[520, 0, 0.09]],
  flip: [[330, 0, 0.07], [440, 0.05, 0.08]],
  match: [[523, 0, 0.16], [659, 0.11, 0.16], [784, 0.22, 0.3]],
  done: [[523, 0, 0.18], [659, 0.14, 0.18], [784, 0.28, 0.18], [1047, 0.42, 0.5], [784, 0.42, 0.5]],
  // lustig, soll nicht nach Fehler klingen
  boing: [[300, 0, 0.1], [450, 0.09, 0.1], [320, 0.18, 0.1], [560, 0.27, 0.2]],
} satisfies Record<string, Note[]>

/** Rauschen: Filterfrequenz, Lautstärke und [Start, Dauer] je Stoß */
const NOISES = {
  sizzle: { hz: 5200, volume: 0.09, bursts: [[0, 1.4]] },
  shake: { hz: 7000, volume: 0.2, bursts: [[0, 0.07], [0.13, 0.07], [0.26, 0.07]] },
  squirt: { hz: 1100, volume: 0.16, bursts: [[0, 0.32]] },
}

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

export function noise(name: keyof typeof NOISES): void {
  if (!enabled || ctx?.state !== 'running') return
  const { hz, volume, bursts } = NOISES[name]
  for (const [start, seconds] of bursts as [number, number][]) {
    const at = ctx.currentTime + start
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(volume, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + seconds)
    source.connect(filter).connect(gain).connect(ctx.destination)
    source.start(at)
  }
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
