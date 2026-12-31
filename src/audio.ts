// Töne werden erzeugt statt geladen: keine Dateien, keine Lizenzen, keine Verzögerung. Nur Tierlaute sind Aufnahmen.

import { load, save } from './storage.ts'

type Note = [frequency: number, startSeconds: number, seconds: number]

const SOUNDS = {
  tap: [[520, 0, 0.09]],
  flip: [[330, 0, 0.07], [440, 0.05, 0.08]],
  match: [[523, 0, 0.16], [659, 0.11, 0.16], [784, 0.22, 0.3]],
  done: [[523, 0, 0.18], [659, 0.14, 0.18], [784, 0.28, 0.18], [1047, 0.42, 0.5], [784, 0.42, 0.5]],
  // lustig, soll nicht nach Fehler klingen
  boing: [[300, 0, 0.1], [450, 0.09, 0.1], [320, 0.18, 0.1], [560, 0.27, 0.2]],
  ding: [[1319, 0, 0.12], [1760, 0.1, 0.35]],
  plop: [[380, 0, 0.06], [600, 0.05, 0.1]],
  giggle: [[784, 0, 0.07], [988, 0.09, 0.07], [784, 0.18, 0.07], [1047, 0.27, 0.12]],
  hello: [[523, 0, 0.1], [784, 0.1, 0.16]],
} satisfies Record<string, Note[]>

/** Rauschen: Filterfrequenz (`to`: gleitet dorthin), Lautstärke und [Start, Dauer] je Stoß */
const NOISES = {
  sizzle: { hz: 5200, volume: 0.09, bursts: [[0, 2.4]] },
  crackle: { hz: 2400, volume: 0.22, bursts: [[0.1, 0.03], [0.36, 0.02], [0.52, 0.04], [0.95, 0.02], [1.2, 0.03], [1.55, 0.04], [1.9, 0.02], [2.2, 0.03]] },
  whoosh: { hz: 400, to: 1800, volume: 0.24, bursts: [[0, 0.35]] },
  puff: { hz: 800, to: 220, volume: 0.24, bursts: [[0, 0.9]] },
  fan: { hz: 900, to: 400, volume: 0.16, bursts: [[0.3, 0.2], [0.65, 0.2], [1, 0.2], [1.35, 0.2], [1.7, 0.2]] },
  munch: { hz: 1500, volume: 0.32, bursts: [[0, 0.09], [0.24, 0.09], [0.48, 0.11]] },
  fire: { hz: 350, to: 1500, volume: 0.3, bursts: [[0, 0.9]] },
  shake: { hz: 7000, volume: 0.2, bursts: [[0, 0.07], [0.13, 0.07], [0.26, 0.07]] },
  // Zunge raus und Rülpser: viele kurze Stöße flattern
  raspberry: { hz: 420, to: 300, volume: 0.6, bursts: Array.from({ length: 11 }, (_, i) => [i * 0.05, 0.035]) },
  burp: { hz: 300, to: 170, volume: 1, bursts: Array.from({ length: 9 }, (_, i) => [i * 0.04, 0.045]) },
  rain: { hz: 3800, volume: 0.05, bursts: [[0, 1.9]] },
  crack: { hz: 3200, volume: 0.35, bursts: [[0, 0.03], [0.05, 0.04]] },
  stir: { hz: 500, to: 1100, volume: 0.2, bursts: [[0, 0.22], [0.24, 0.22]] },
  knead: { hz: 380, to: 200, volume: 0.5, bursts: [[0, 0.2]] },
  pour: { hz: 420, to: 1300, volume: 0.2, bursts: [[0, 0.6]] },
  scratch: { hz: 2600, to: 1600, volume: 0.2, bursts: [[0, 0.16]] },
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
    // iOS 14.0 bis 14.4 kennt nur den alten Namen
    ctx ??= new (window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (ctx.state !== 'running') void ctx.resume().catch(() => {})
  }
  for (const type of ['pointerup', 'touchend', 'click']) document.addEventListener(type, unlock)
}

const samples = new Map<string, AudioBuffer>()
let playing: { source: AudioBufferSourceNode; gain: GainNode } | undefined
/** Tierlaute sind Aufnahmen und viel lauter. Damit ist auch alles Erzeugte gut zu hören. */
const NOISE_GAIN = 2.5

/** Lädt Aufnahmen. Fehlt eine, meldet `sample` das, das Spiel geht weiter. */
export async function loadSamples(urls: Record<string, string>): Promise<void> {
  await Promise.all(
    Object.entries(urls).map(async ([name, url]) => {
      if (samples.has(name)) return
      const data = await (await fetch(url)).arrayBuffer()
      // Safari 14.0 kennt nur die Form mit Rückruf
      samples.set(name, await new Promise<AudioBuffer>((ok, fail) => ctx!.decodeAudioData(data, ok, fail)))
    }),
  ).catch(() => {})
}

/** Spielt eine Aufnahme und beendet die vorige. `false`, wenn (noch) nichts zu hören ist. */
export function sample(name: string): boolean {
  stopSample()
  const buffer = samples.get(name)
  if (!enabled || !ctx || !buffer) return false
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  source.buffer = buffer
  source.connect(gain).connect(ctx.destination)
  source.start()
  playing = { source, gain }
  // Nach einem App-Wechsel ruht der Ton bis zum Loslassen des Fingers, dann kommt der Laut von selbst nach
  return ctx.state === 'running'
}
export function stopSample(): void {
  if (playing && ctx) {
    // Kurz ausblenden, hartes Abschneiden knackt
    playing.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.005)
    playing.source.stop(ctx.currentTime + 0.04)
  }
  playing = undefined
}

export function noise(name: keyof typeof NOISES): void {
  if (!enabled || ctx?.state !== 'running') return
  const { hz, volume, bursts, to = hz }: { hz: number; volume: number; bursts: number[][]; to?: number } = NOISES[name]
  for (const [start, seconds] of bursts as [number, number][]) {
    const at = ctx.currentTime + start
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(hz, at)
    filter.frequency.exponentialRampToValueAtTime(to, at + seconds)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(volume * NOISE_GAIN, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + seconds)
    source.connect(filter).connect(gain).connect(ctx.destination)
    source.start(at)
  }
}

export const play = (name: keyof typeof SOUNDS): void => sing(SOUNDS[name])
/** Einzelner Ton, z. B. für Gläser im Regal */
export const tone = (frequency: number): void => sing([[frequency, 0, 0.45]])

function sing(notes: Note[]): void {
  if (!enabled || ctx?.state !== 'running') return
  for (const [frequency, start, seconds] of notes) {
    const at = ctx.currentTime + start
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = frequency
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(0.35, at + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, at + seconds)
    osc.connect(gain).connect(ctx.destination)
    osc.start(at)
    osc.stop(at + seconds)
  }
}
