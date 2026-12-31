// Schreibt die Tierlaute nach src/sounds/: node scripts/sounds.ts (braucht ffmpeg und Internet)
// Echte Aufnahmen, wo es saubere mit CC0 gibt, sonst erzeugt. Quellen: docs/tiergeraeusche.md
import { execFileSync } from 'node:child_process'

const RATE = 44100
type Curve = [second: number, value: number][]
const at = (curve: Curve, t: number) => {
  const i = curve.findIndex(([s]) => s >= t)
  if (i < 1) return curve[i < 0 ? curve.length - 1 : 0]![1]
  const [[a, from], [b, to]] = [curve[i - 1]!, curve[i]!]
  return from + ((to - from) * (t - a)) / (b - a)
}

const length = (curve: Curve) => curve[curve.length - 1]![0]

const NONE: [number, number] = [0, 0]

interface Call {
  start: number
  /** Tonhöhe in Hz über die Zeit, das Ende bestimmt die Dauer */
  pitch: Curve
  volume?: number
  /** Klangfarbe: Resonanzen als [Hz, Breite, Stärke]. Ohne sie klingt es rein wie eine Flöte. */
  formants?: [number, number, number][]
  /** Zittern der Tonhöhe: [Hz, Anteil] */
  vibrato?: [number, number]
  /** Schnarren: [Hz, Tiefe 0 bis 1] */
  growl?: [number, number]
  breath?: number
}

function render(calls: Call[]): Float32Array {
  const end = Math.max(...calls.map((c) => c.start + length(c.pitch)))
  const out = new Float32Array(Math.ceil((end + 0.05) * RATE))
  for (const { start, pitch, volume = 1, formants, vibrato = NONE, growl = NONE, breath = 0 } of calls) {
    const seconds = length(pitch)
    let phase = 0
    let air = 0
    for (let n = 0; n < seconds * RATE; n++) {
      const t = n / RATE
      const hz = at(pitch, t) * (1 + vibrato[1] * Math.sin(2 * Math.PI * vibrato[0] * t))
      phase += (2 * Math.PI * hz) / RATE
      let value = 0
      if (!formants) value = Math.sin(phase) + 0.18 * Math.sin(2 * phase) + 0.05 * Math.sin(3 * phase)
      else
        for (let k = 1; k * hz < 9000 && k <= 40; k++)
          value += formants.reduce((sum, [f, width, gain]) => sum + gain * Math.exp(-(((k * hz - f) / width) ** 2)), 0.04) * Math.sin(k * phase + k * k)
      air += 0.25 * (Math.random() * 2 - 1 - air)
      const edge = Math.min(1, t / 0.018, (seconds - t) / Math.min(0.09, seconds / 2))
      const rough = 1 - growl[1] * (0.5 + 0.5 * Math.sin(2 * Math.PI * growl[0] * t)) ** 2
      out[Math.floor(start * RATE) + n]! += volume * edge * edge * rough * (value + breath * air * 3)
    }
  }
  return out
}

const quack = (start: number, seconds: number, volume: number): Call => ({
  start, volume, breath: 0.12, growl: [58, 0.35],
  pitch: [[0, 210], [0.05, 262], [seconds, 185]],
  formants: [[1150, 420, 1], [2500, 600, 0.7], [600, 200, 0.3]],
})
const croak = (start: number, seconds: number): Call => ({
  start, growl: [34, 0.95], breath: 0.1,
  pitch: [[0, 105], [seconds * 0.6, 135], [seconds, 175]],
  formants: [[620, 200, 1], [1500, 380, 0.8]],
})
const peep = (start: number, volume = 1): Call => ({ start, volume, pitch: [[0, 3300], [0.03, 4300], [0.13, 2900]] })
const squeak = (start: number, seconds: number): Call => ({ start, vibrato: [28, 0.035], pitch: [[0, 1900], [seconds * 0.45, 2700], [seconds, 2050]] })
const hoot = (start: number, seconds: number, tremble = 0): Call => ({ start, breath: 0.05, vibrato: [7, tremble], pitch: [[0, 400], [seconds * 0.3, 450], [seconds, 395]] })

const ANIMALS: Record<string, Call[]> = {
  duck: [quack(0, 0.24, 1), quack(0.32, 0.22, 0.9), quack(0.62, 0.2, 0.75)],
  frog: [croak(0, 0.42), croak(0.56, 0.42)],
  chick: [peep(0), peep(0.2), peep(0.4, 0.8), peep(0.72), peep(0.92, 0.8)],
  mouse: [squeak(0, 0.16), squeak(0.26, 0.13), squeak(0.5, 0.24)],
  owl: [hoot(0, 0.42), hoot(0.62, 0.16), hoot(0.86, 0.75, 0.025)],
  horse: [
    {
      start: 0, vibrato: [11, 0.075], growl: [11, 0.45], breath: 0.22,
      pitch: [[0, 620], [0.18, 1150], [0.5, 1050], [1.05, 640], [1.35, 430]],
      formants: [[1100, 700, 1], [2500, 800, 0.6], [3600, 700, 0.25]],
    },
  ],
}

/** Clips aus ESC-50, die dort einzeln als CC0 ausgewiesen sind: [Datei, Start, Dauer] */
const RECORDINGS: Record<string, [file: string, start: number, seconds: number]> = {
  dog: ['4-191687-A-0', 0.26, 0.95],
  rooster: ['4-208021-A-1', 0.05, 2],
  pig: ['3-257858-A-2', 0.2, 0.9],
  cow: ['5-194899-C-3', 0.72, 1.8],
  cat: ['5-214759-B-5', 0.1, 0.9],
  sheep: ['5-200329-A-8', 0, 0.85],
}
const ffmpeg = (args: string[], input?: Buffer) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { input, maxBuffer: 1e8 })
const raw = ['-f', 'f32le', '-ar', String(RATE), '-ac', '1']

function record([file, start, seconds]: [string, number, number]): Float32Array {
  const url = `https://raw.githubusercontent.com/karolpiczak/ESC-50/master/audio/${file}.wav`
  const clip = execFileSync('curl', ['-sSf', url], { maxBuffer: 1e8 })
  const bytes = ffmpeg(['-i', '-', '-af', 'highpass=f=90', ...raw, '-'], clip)
  const wave = new Float32Array(new Uint8Array(bytes).buffer).slice(start * RATE, (start + seconds) * RATE)
  return wave.map((v, n) => v * Math.min(1, n / RATE / 0.01, (wave.length - n) / RATE / 0.12))
}

/** Reine hohe Töne wirken bei gleichem Pegel lauter. */
const SHRILL: Record<string, number> = { chick: 0.5, mouse: 0.6 }
/** Gleich laut: Die lautesten 0,2 Sekunden zählen, Spitzen werden weich begrenzt. */
function level(wave: Float32Array, factor = 1): Float32Array {
  const size = RATE / 5
  let loudest = 0
  for (let from = 0; from < wave.length; from += size / 4) {
    const part = wave.subarray(from, from + size)
    loudest = Math.max(loudest, Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / size))
  }
  return wave.map((v) => 0.9 * Math.tanh((v / loudest) * 0.26 * factor))
}

const waves = { ...Object.fromEntries(Object.entries(ANIMALS).map(([k, v]) => [k, render(v)])), ...Object.fromEntries(Object.entries(RECORDINGS).map(([k, v]) => [k, record(v)])) }
for (const [name, wave] of Object.entries(waves)) {
  ffmpeg([...raw, '-i', '-', '-b:a', '64k', `src/sounds/${name}.mp3`], Buffer.from(level(wave, SHRILL[name]).buffer))
  console.log(name, Math.round((wave.length / RATE) * 1000), 'ms')
}
