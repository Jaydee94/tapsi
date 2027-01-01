// Kulissen der vier Landschaften, am Abend und in der Nacht umgefärbt
import { rosette } from '../../art/paper.ts'
import { toy } from '../../art/scene.ts'
import { shade } from '../../art/shade.ts'
import type { AnimalId } from '../../art/animals.ts'
import { flower, places } from './art.ts'
import type { Rails } from './rails.ts'

const cloud = (x: number, y: number, s: number, c = '#fffaef') => toy(440, `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 34q-16-34 20-40 6-38 46-30 34-26 58 10 40-6 44 34 4 26-24 26z" fill="${c}"/></g>`)
const pine = (x: number, y: number, s: number, snow = false) => toy(330, `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="10" width="18" height="54" fill="#8a5a37"/><path d="M0-54L64 36H-64Z" fill="${snow ? '#3d8a86' : '#3b9270'}"/><path d="M0-96L52-10H-52Z" fill="${snow ? '#f4fafd' : '#2c7d62'}"/></g>`)
const palm = (x: number, y: number, s: number) => toy(294, `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 60Q-14 0 10-56l12 4Q4 4 10 60z" fill="#b57a45"/>${[-160, -115, -65, -20, 25].map((a) => `<path d="M0 0q34-26 74 4-40-4-74 10z" fill="#3b9270" transform="translate(16 -56) rotate(${a})"/>`).join('')}<circle cx="12" cy="-46" r="9" fill="#8a5a37"/><circle cx="26" cy="-44" r="9" fill="#8a5a37"/></g>`)
/** Sonne und Mond wandern beim Wechsel der Tageszeit, siehe `train.css` */
const orb = (body: string) => `<g class="train-orb">${body}</g>`
const sun = (x: number, y: number) => orb(toy(1047, `<path d="${rosette(92, 16, 0.14)}" transform="translate(${x} ${y})" fill="#ffd27a"/><circle cx="${x}" cy="${y}" r="58" fill="#f6b73c"/>`))
const moonDisc = (x: number, y: number) => orb(toy(988, `<circle cx="${x}" cy="${y}" r="60" fill="#ffeab0"/><circle cx="${x - 20}" cy="${y - 14}" r="11" fill="#e9c878"/><circle cx="${x + 18}" cy="${y + 18}" r="15" fill="#e9c878"/>`))
/** Immer gleicher Zufall, sonst läge der Schnee in Reihen */
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }
const starsAt = (n: number, seed: number, maxY = 330) => Array.from({ length: n }, (_, i) => {
  const x = 20 + rnd(seed + i * 3.1) * 1040, y = 30 + rnd(seed * 2 + i * 5.7) * maxY, s = 0.12 + rnd(i * 9.3) * 0.16
  return `<path d="M50 9l12 26 28 4-20 20 5 28-25-14-25 14 5-28L10 39l28-4z" transform="translate(${x} ${y}) scale(${s})" fill="#ffe07a" opacity="1"/>`
}).join('')
const hill = (y: number, a: number, c: string, phase = 0) => `<path d="M-60 ${y + a}C${140 + phase} ${y - a} ${330 + phase} ${y - a} ${540 + phase} ${y}S${900 + phase} ${y + a} 1160 ${y - a * 0.6}V900H-60Z" fill="${c}"/>`
export const TIMES = ['day', 'dusk', 'night'] as const
export type Time = (typeof TIMES)[number]
const SKY = { day: '#cdeeea', dusk: '#ffc79a', night: '#1b2352' }
/** Faktor und Zuschlag je Farbkanal. Mischen mit einer Farbe würde alles grau machen. */
const LIGHT = { dusk: [[1, 0], [0.82, 6], [0.8, 14]], night: [[0.36, 6], [0.47, 8], [0.72, 26]] } as const
const LAMPS = ['#ffe07a', '#ffeab0', '#e9c878']

/** Abendrot und Nacht. Lampen, Sterne und Mond leuchten weiter. */
export const recolor = (markup: string, time: Time): string =>
  time === 'day'
    ? markup
    : markup.replace(/#[0-9a-f]{6}/g, (hex) =>
        LAMPS.includes(hex) ? hex : `#${LIGHT[time].map(([k, plus], i) => Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * k + plus).toString(16).padStart(2, '0')).join('')}`,
      )
/** Orte stehen nachts im Licht: Sie behalten ihre Farben, sonst passt das Bild in der Gedankenblase nicht mehr dazu. */
export const paintPlace = (markup: string, time: Time): string => (time === 'night' ? markup.replace(/#7a2a22|#bfe6e6/g, '#ffe07a') : recolor(markup, time))

const sky = (color: string) => `<rect x="-10" y="-10" width="1100" height="830" fill="${color}" opacity="1"/>`
/** Kulisse, 1080 x 810 */
const outdoors = (body: string) => (time: Time) =>
  shade(sky(SKY[time]) + (time === 'night' ? starsAt(22, 3) + moonDisc(470, 130) : time === 'dusk' ? sun(520, 250) : sun(470, 140)), 2) + recolor(shade(body, 2), time)

export interface Land {
  name: string
  rails: Rails
  /** Vier Orte und wer dort wohnt */
  places: { name: string; art: string; animal: AnimalId }[]
  back: (time: Time) => string
  /** Steht am Rand der Strecke, 160 x 200, Boden bei y=190 */
  decor: string[]
  surprise: 'sheep' | 'whale' | 'snow' | 'loop'
  /** Farbe der Kachel */
  sky: string
  ground: string
}

export const LANDS: Land[] = [
  {
    name: 'Wiese',
    rails: ['#d9b98a', '#8a5a37', '#5b6480'],
    places: [{ name: 'Teich', art: places.teich, animal: 'frog' }, { name: 'Stall', art: places.stall, animal: 'sheep' }, { name: 'Bienenkorb', art: places.bienen, animal: 'chick' }, { name: 'Mühle', art: places.muehle, animal: 'mouse' }],
    back: outdoors(`${cloud(250, 120, 0.9)}${cloud(640, 90, 0.7)}${hill(262, 34, '#c6de8c')}${pine(560, 236, 0.55)}${pine(625, 250, 0.42)}${hill(405, 44, '#a9cf6b', -60)}${pine(350, 372, 0.7)}${pine(436, 396, 0.5)}${hill(560, 40, '#79b964', 60)}${flower(600, 580, '#ffffff', 1.3)}${flower(760, 590, '#e4574c', 1.3)}${hill(724, 26, '#4fa36b', -30)}${flower(570, 768, '#a75cc4', 1.4)}${flower(420, 764, '#e4574c', 1.4)}${flower(700, 780, '#ffffff', 1.4)}`),
    decor: [pine(80, 118, 1.1), pine(80, 146, 0.75), flower(80, 172, '#e4574c', 1.7), flower(80, 172, '#ffffff', 1.7)],
    surprise: 'sheep',
    sky: '#cdeeea',
    ground: '#79b964',
  },
  {
    name: 'Strand',
    rails: ['#d9a45c', '#8a5a37', '#5b6480'],
    places: [{ name: 'Leuchtturm', art: places.leuchtturm, animal: 'owl' }, { name: 'Sandburg', art: places.sandburg, animal: 'dog' }, { name: 'Hafen', art: places.hafen, animal: 'duck' }, { name: 'Eisbude', art: places.eis, animal: 'cat' }],
    back: outdoors(`${cloud(250, 110, 0.9)}${cloud(620, 84, 0.7)}<path d="M-60 236q40-16 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0V900H-60z" fill="#7cc7e4"/><path d="M-60 330q50-20 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0V900H-60z" fill="#4aa7d3"/>${hill(430, 34, '#ffe9b8', -60)}${palm(400, 400, 1)}${palm(490, 424, 0.7)}${hill(585, 34, '#f8d893', 40)}${hill(728, 24, '#eec476', -30)}<path d="M560 762l8 16 18 2-13 12 3 18-16-9-16 9 3-18-13-12 18-2z" fill="#f0604a"/><path d="M400 780q0-26 26-26t26 26l-26 10z" fill="#ff9fc0"/>`),
    decor: [palm(70, 118, 1.2), palm(70, 142, 0.8), '<path d="M80 122l12 24 27 3-19 18 5 27-25-13-25 13 5-27-19-18 27-3z" fill="#f0604a"/>'],
    surprise: 'whale',
    sky: '#7cc7e4',
    ground: '#f8d893',
  },
  {
    name: 'Schneeberge',
    rails: ['#b9c9d8', '#7a5238', '#4c5674'],
    places: [{ name: 'Iglu', art: places.iglu, animal: 'duck' }, { name: 'Höhle', art: places.hoehle, animal: 'owl' }, { name: 'Hütte', art: places.huette, animal: 'dog' }, { name: 'Eissee', art: places.eissee, animal: 'rabbit' }],
    back: outdoors(`${cloud(240, 110, 0.8)}<path d="M-60 420L190 130 330 290 520 70 760 330 900 190 1160 420V900H-60z" fill="#a7bfd6"/><path d="M190 130l66 76-30 10-34-18-40 26-24-22zM520 70l88 96-40 16-46-26-46 30-34-26zM900 190l62 56-34 10-28-14-34 18-18-18z" fill="#ffffff"/>${hill(330, 34, '#dcebf5')}${pine(560, 330, 0.6, true)}${pine(640, 350, 0.44, true)}${hill(450, 36, '#c9deee', -60)}${pine(390, 420, 0.7, true)}${hill(590, 34, '#e6f1f8', 60)}${hill(728, 24, '#f6fbfe', -30)}${pine(610, 742, 0.4, true)}${Array.from({ length: 40 }, (_, i) => `<circle cx="${(10 + rnd(i * 2.3) * 1060).toFixed(0)}" cy="${(30 + rnd(i * 7.9 + 1) * 680).toFixed(0)}" r="${4 + (i % 3) * 1.6}" fill="#ffffff"/>`).join('')}`),
    decor: [pine(80, 118, 1.1, true), pine(80, 146, 0.75, true), '<path d="M10 192q8-44 44-40 20-30 54-8 34 2 42 48z" fill="#ffffff"/>'],
    surprise: 'snow',
    sky: '#a7bfd6',
    ground: '#f6fbfe',
  },
  {
    name: 'Weltall',
    rails: ['#a59ad6', '#ffe07a', '#fffaef'],
    places: [{ name: 'Mond', art: places.mond, animal: 'cow' }, { name: 'Ringplanet', art: places.ring, animal: 'pig' }, { name: 'Rakete', art: places.rakete, animal: 'mouse' }, { name: 'Raumstation', art: places.raumstation, animal: 'rabbit' }],
    // Hier gibt es keinen Himmel, es wird trotzdem mit jeder Fahrt dunkler
    back: (time) => recolor(shade(sky('#232a5a') + `<path d="M-60 170Q220 60 420 190T820 150t340 60V900H-60z" fill="#31386e"/>${starsAt(26, 5, 760)}<path d="M-60 420Q200 300 460 420t380-30 320 20V900H-60z" fill="#3d3f80"/><path d="M-60 640Q240 540 480 640t420-20 260 10V900H-60z" fill="#54498f"/>${starsAt(16, 9, 780)}<circle cx="440" cy="300" r="30" fill="#7ccac8"/><circle cx="430" cy="292" r="8" fill="#5aaeb0"/><path d="M-60 770Q240 690 520 770t640-20V900H-60z" fill="#7a68b3"/>`, 2), time),
    decor: ['<circle cx="80" cy="120" r="44" fill="#7ccac8"/><circle cx="64" cy="106" r="12" fill="#5aaeb0"/><circle cx="96" cy="134" r="9" fill="#5aaeb0"/>', '<path d="M80 70l16 34 37 5-27 25 7 36-33-18-33 18 7-36-27-25 37-5z" fill="#ffe07a"/>', '<path d="M40 150q-10-34 24-40 20-26 48-4 26 8 16 40-20 26-46 18-30 6-42-14z" fill="#8d86b5"/>'],
    surprise: 'loop',
    sky: '#31386e',
    ground: '#54498f',
  },
]
