// Tapsis Werkstatt: Fahrzeuge, Schäden, Werkzeug und Kulisse. Jeder Schaden ist eine Zeichnung um die Stelle herum, an der er
// sitzt. Dieselbe Zeichnung steckt klein im ganzen Fahrzeug, groß in der Nahaufnahme und auf der Auftragskarte.
import { SPOTS, type CarId, type Damage } from '../games/garage/logic.ts'
import { animalSvg, guestSvg, type AnimalId, type Variant } from './animals.ts'
import { star } from './icons.ts'
import { toy } from './scene.ts'
import { shade, tint } from './shade.ts'

const C = { navy: '#2b3350', steel: '#c5cbdc', dark: '#8d97b0', paper: '#fffaef', mustard: '#f6b73c', coral: '#e8503c', teal: '#35a1a8', green: '#4fa36b', glass: '#cdeeea', wood: '#c98a4b', ink: '#2a1c33', brown: '#8a5a37' }
const f = (n: number) => n.toFixed(1)
const at = (x: number, y: number, body: string, more = '') => `<g transform="translate(${x} ${y}) ${more}">${body}</g>`
const nest = (x: number, y: number, w: number, h: number, box: string, body: string) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box}">${body}</svg>`
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
/** Zacken um einen Mittelpunkt: Stern, Zahnrad, Funke */
const spikes = (x: number, y: number, r: number, inner = 0.5, n = 5, turn = -90) =>
  `M${range(n * 2).map((i) => {
    const a = ((turn + (i * 180) / n) * Math.PI) / 180
    const q = i % 2 ? r * inner : r
    return `${f(x + q * Math.cos(a))} ${f(y + q * Math.sin(a))}`
  }).join('L')}Z`
const ring = (n: number, r: number, size: number, color: string, x = 0, y = 0) =>
  `<g fill="${color}">${range(n).map((i) => {
    const a = ((i * 360) / n - 90) * (Math.PI / 180)
    return `<circle cx="${f(x + Math.cos(a) * r)}" cy="${f(y + Math.sin(a) * r)}" r="${size}"/>`
  }).join('')}</g>`

// --- Fahrzeuge: viewBox 0 0 600 360, Boden bei 336, sie fahren nach rechts

interface Look {
  c: string
  /** 0 prall, 1 platt */
  sag: number
  /** Klasse für das Teil, das wackelt */
  loose: string
}
interface Car {
  name: string
  paint: string
  driver: [AnimalId, Variant]
  /** Farbe unter der Beule, wenn sie nicht im Lack sitzt */
  dent?: string
  /** Fläche, die lackiert wird */
  body: string
  /** Hinter und vor dem Lack */
  back(l: Look): string
  front(l: Look): string
  /** Radius des Rads, das platt sein kann */
  tyre?: number
}

/** Rad, dessen Unterseite mit `sag` in die Breite geht. Die Schrauben drehen sich beim Fahren mit. */
function wheel(x: number, y: number, r: number, { rim = C.paper, hub = C.mustard, sag = 0, unit = 3 } = {}): string {
  const p = (fx: number, fy: number) => `${f(x + r * fx)} ${f(y + r * fy)}`
  // Halb aufgepumpt fehlt unten nur noch ein Stück vom Kreis
  const low = 1 - 0.14 * sag
  const half = Math.sqrt(1 - low * low)
  const tyre =
    sag === 1
      ? `<path d="M${p(-0.88, 0.47)}A${r} ${r} 0 1 1 ${p(0.88, 0.47)}Q${p(1.14, 0.6)} ${p(1.1, 0.75)}Q${p(1.06, 0.86)} ${p(0.86, 0.86)}L${p(-0.86, 0.86)}Q${p(-1.06, 0.86)} ${p(-1.1, 0.75)}Q${p(-1.14, 0.6)} ${p(-0.88, 0.47)}Z" fill="${C.navy}"/>`
      : sag
        ? `<path d="M${p(-half, low)}A${r} ${r} 0 1 1 ${p(half, low)}Z" fill="${C.navy}"/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.navy}"/>`
  return `${shade(`${tyre}<circle cx="${x}" cy="${y}" r="${f(r * 0.58)}" fill="${rim}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.2)}" fill="${hub}"/>`, unit)}<g class="spin"><circle cx="${x}" cy="${y}" r="${f(r * 0.5)}" fill="none"/>${ring(5, r * 0.36, r * 0.065, C.dark, x, y)}</g>`
}
const arch = (x: number, y: number, r: number) => `<path d="M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0z" fill="${C.navy}" opacity=".85"/>`
const handle = (x: number, y: number) => `<rect x="${x}" y="${y}" width="26" height="8" rx="4" fill="${C.dark}"/>`
/** Scheibe, hinter der das Tier sitzt. Alles außerhalb der Scheibe ist abgeschnitten. */
const pane = (id: CarId, d: string, x: number, y: number, size: number, glass = C.glass) =>
  `<path d="${d}" fill="${glass}"/><clipPath id="garage-pane-${id}"><path d="${d}"/></clipPath><g clip-path="url(#garage-pane-${id})">${driver(id, x, y, size)}</g><path d="${d}" fill="none" stroke="#1d1433" stroke-opacity=".25" stroke-width="5"/>`
const driver = (id: CarId, x: number, y: number, size: number) => nest(x, y, size, size, '0 0 100 100', animalSvg(...CARS[id].driver))
const cone = (x: number, y: number, k: number, balls: string[]) =>
  at(x, y, shade(`${balls.map((b, i) => `<circle cx="${(i - (balls.length - 1) / 2) * 22}" cy="${balls.length > 1 && i === 1 ? -26 : -12}" r="17" fill="${b}"/>`).join('')}<path d="M-26-6H26L0 48Z" fill="#e2a45a"/>`, 2), `scale(${k})`)

export const CARS: Record<CarId, Car> = {
  fire: {
    name: 'Feuerwehr', paint: C.coral, driver: ['dog', 'b'], tyre: 46,
    body: 'M34 134q0-12 12-12H398V88q0-12 12-12H508q13 0 20 12l36 72q6 10 6 22V286q0 12-12 12H46q-12 0-12-12Z',
    back: (l) => `<g class="${l.loose}" style="transform-origin:380px 100px">${shade(`<rect x="42" y="62" width="352" height="13" rx="6" fill="${C.mustard}"/><rect x="42" y="96" width="352" height="13" rx="6" fill="${C.mustard}"/>`, 3)}<g fill="#c98715">${[70, 120, 170, 220, 270, 320, 365].map((x) => `<rect x="${x}" y="74" width="10" height="24"/>`).join('')}</g></g>${shade(`<rect x="440" y="66" width="68" height="14" rx="4" fill="${C.steel}"/>`, 3)}`,
    front: (l) => `${pane('fire', 'M428 105H498q6 0 9 6l28 53H428Z', 432, 86, 88)}${shade(`<rect x="34" y="214" width="536" height="22" fill="${C.paper}"/><rect x="58" y="142" width="92" height="62" rx="6" fill="${C.steel}"/><circle cx="357" cy="172" r="32" fill="${C.mustard}"/><circle cx="357" cy="172" r="13" fill="${C.coral}"/>`, 3)}
      <path d="M58 157h92M58 172h92M58 187h92" stroke="${C.dark}" stroke-width="4"/><circle cx="357" cy="172" r="23" fill="none" stroke="#c98715" stroke-width="4"/>${handle(424, 180)}
      ${shade(`<rect x="540" y="272" width="44" height="22" rx="8" fill="${C.steel}"/><circle cx="553" cy="252" r="13" fill="#ffe48a"/>`, 3)}${arch(140, 298, 58)}${arch(462, 298, 58)}${wheel(140, 290, 46)}${wheel(462, 290, 46, { sag: l.sag })}`,
  },
  tractor: {
    name: 'Traktor', paint: C.green, driver: ['cow', 'a'], tyre: 52,
    body: 'M120 172H300V146H508q24 0 28 26l6 66q0 14-14 14H120ZM54 196Q158 14 262 196Z',
    back: (l) => `<g class="${l.loose}" style="transform-origin:461px 146px">${shade(`<rect x="452" y="50" width="18" height="100" rx="6" fill="${C.dark}"/><path d="M446 40h30l-4 16h-22z" fill="${C.navy}"/>`, 3)}</g>
      ${shade(`<rect x="120" y="22" width="196" height="20" rx="8" fill="${l.c}"/><rect x="136" y="40" width="12" height="146" fill="${C.navy}"/><rect x="288" y="40" width="12" height="146" fill="${C.navy}"/>`, 3)}${pane('tractor', 'M148 42H288V180H148Z', 174, 34, 112)}`,
    front: (l) => `<path d="M330 158h118M330 236h100" stroke="${tint(l.c, -0.35)}" stroke-width="7" stroke-linecap="round"/>${shade(`<rect x="514" y="166" width="20" height="66" rx="6" fill="${C.steel}"/>`, 3)}
      ${wheel(160, 240, 96, { rim: C.mustard, hub: C.coral })}${wheel(462, 284, 52, { rim: C.mustard, hub: C.coral, sag: l.sag })}`,
  },
  digger: {
    name: 'Bagger', paint: C.mustard, driver: ['pig', 'a'], dent: C.dark,
    body: 'M184 170V52q0-14 14-14H300q14 0 18 12l26 120ZM62 162H352q14 0 14 14V232q0 10-10 10H62q-20 0-20-20V182q0-20 20-20z',
    back: (l) => `${shade(`<path d="M300 172L420 50l28 22L336 206z" fill="${tint(l.c, -0.12)}"/>`, 3)}<g class="${l.loose}" style="transform-origin:430px 62px">${shade(`<path d="M412 50l36-10 92 128-26 20z" fill="${l.c}"/><circle cx="430" cy="62" r="17" fill="${C.steel}"/><path d="M480 166l76 0q30 52-6 100l-22-10-17 15-15-17-22 9q-20-58 6-97z" fill="${C.dark}"/><circle cx="522" cy="176" r="12" fill="${C.steel}"/>`, 3)}</g>`,
    front: () => `${pane('digger', 'M202 62H292q8 0 11 8l20 88H202z', 204, 56, 108)}
      ${shade(`<rect x="34" y="248" width="368" height="86" rx="43" fill="${C.navy}"/><rect x="52" y="264" width="332" height="54" rx="27" fill="${C.dark}"/>`, 3)}${[84, 173, 263, 352].map((x) => wheel(x, 291, 24, { rim: C.paper, hub: C.coral })).join('')}`,
  },
  ice: {
    name: 'Eiswagen', paint: '#f28fb1', driver: ['rabbit', 'a'], tyre: 44,
    body: 'M40 100q0-14 14-14H420q14 0 24 12l54 66 52 14q18 6 18 26V288q0 12-12 12H52q-12 0-12-12Z',
    back: (l) => `<g class="${l.loose}" style="transform-origin:213px 88px">${cone(213, 36, 1.2, ['#fff1d2', '#fff4f7', '#8fd6b8'])}</g>`,
    front: (l) => `${pane('ice', 'M398 112H424q6 0 10 5l44 55H398z', 388, 96, 84)}${shade(`<rect x="40" y="236" width="528" height="20" fill="${C.paper}"/><rect x="120" y="130" width="188" height="76" rx="6" fill="#5b3a56"/><rect x="110" y="200" width="208" height="16" rx="6" fill="${C.wood}"/>`, 3)}
      ${[146, 192, 238, 284].map((x, i) => cone(x, 176, 0.55, [['#fff1d2', '#ff9fc0', '#8fd6b8', '#9a6a4a'][i]!])).join('')}
      ${shade(`${range(5).map((i) => `<path d="M${108 + i * 42} 112h42v26a21 18 0 0 1-42 0z" fill="${i % 2 ? C.paper : C.teal}"/>`).join('')}<rect x="544" y="272" width="40" height="22" rx="8" fill="${C.steel}"/>`, 3)}${handle(400, 196)}
      ${arch(140, 300, 56)}${arch(460, 300, 56)}${wheel(140, 292, 44, { hub: C.teal })}${wheel(460, 292, 44, { hub: C.teal, sag: l.sag })}`,
  },
  race: {
    name: 'Rennauto', paint: '#3f8fe8', driver: ['cat', 'a'], tyre: 54,
    body: 'M40 214q4-24 32-26L214 184H392q120 8 176 62 12 14-4 24l-24 22H60q-20 0-22-20z',
    back: (l) => `<g class="${l.loose}" style="transform-origin:74px 200px">${shade(`<path d="M22 112h104l8 26H30z" fill="${C.navy}"/><rect x="64" y="134" width="20" height="74" fill="${C.dark}"/>`, 3)}</g>${shade(`<rect x="196" y="122" width="22" height="80" rx="8" fill="${C.navy}"/>`, 3)}${driver('race', 224, 82, 130)}${shade(`<path d="M352 148l54 44H344z" fill="${C.glass}"/>`, 3)}`,
    front: (l) => `${shade(`<path d="M500 282h92q4 18-10 20h-96z" fill="${C.navy}"/><circle cx="345" cy="234" r="34" fill="${C.paper}"/><path d="${spikes(345, 235, 25)}" fill="${C.mustard}"/>`, 3)}${arch(136, 300, 72)}${arch(446, 300, 66)}${wheel(136, 278, 60, { hub: C.coral })}${wheel(446, 284, 54, { hub: C.coral, sag: l.sag })}`,
  },
  rocket: {
    name: 'Rakete', paint: '#a56bd0', driver: ['mouse', 'b'],
    body: 'M92 118Q300 62 456 98 560 128 592 180 560 232 456 262 300 298 92 242Q78 180 92 118Z',
    back: (l) => `<g class="${l.loose}" style="transform-origin:150px 116px">${shade(`<path d="M84 128L36 34h70q70 24 104 72z" fill="${C.coral}"/>`, 3)}</g>${shade(`<path d="M84 232L36 326h70q70-24 104-72z" fill="${C.coral}"/><path d="M96 138L44 122v116l52-16z" fill="${C.dark}"/><path d="M250 262h22v62h-22zM420 252h22v72h-22z" fill="${C.dark}"/><rect x="222" y="318" width="250" height="18" rx="8" fill="${C.navy}"/>`, 3)}<g class="rocket-fire">${shade('<path d="M46 134Q-10 150-46 180-10 210 46 226Z" fill="#f0604a"/><path d="M46 154Q8 164-14 180 8 196 46 206Z" fill="#ffd15c"/>', 3)}</g>`,
    front: () => `${shade(`<path d="M510 116Q568 144 592 180 568 216 510 244Q494 180 510 116Z" fill="${C.coral}"/><circle cx="380" cy="178" r="50" fill="${C.steel}"/>`, 3)}${pane('rocket', 'M340 178a40 40 0 1 1 80 0a40 40 0 1 1-80 0z', 337, 142, 86, '#bfe6fb')}${ring(8, 45, 3, C.dark, 380, 178)}<path d="M240 96q-12 84 0 166" fill="none" stroke="${C.paper}" stroke-width="9"/>`,
  },
}

// --- Schäden, gezeichnet um 0 0

/** Wie weit die Reparatur ist */
export interface State {
  kind: Damage
  /** Erledigte Handgriffe und wie viele es insgesamt sind */
  done: number
  total: number
  extra: string[]
  got: string[]
  /** Klappe davor: zu, offen oder keine */
  flap?: 'shut' | 'open'
}
interface Draw extends State {
  c: string
  near: boolean
  tyre: Car['tyre']
}

const shapeD: Record<string, (r: number) => string> = {
  star: (r) => spikes(0, r * 0.06, r, 0.55),
  circle: (r) => `M${-r} 0a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1${-2 * r} 0Z`,
  hex: (r) => spikes(0, 0, r, 1, 3, 0),
  heart: (r) => `M0 ${f(r * 0.92)}C${f(-r * 0.7)} ${f(r * 0.4)} ${f(-r * 1.1)} 0 ${f(-r)} ${f(-r * 0.4)} ${f(-r * 0.9)} ${f(-r * 0.95)} ${f(-r * 0.25)} ${f(-r)} 0 ${f(-r * 0.45)} ${f(r * 0.25)} ${f(-r)} ${f(r * 0.9)} ${f(-r * 0.95)} ${f(r)} ${f(-r * 0.4)} ${f(r * 1.1)} 0 ${f(r * 0.7)} ${f(r * 0.4)} 0 ${f(r * 0.92)}Z`,
}
const smoke = (x: number, y: number, k: number, cls = '') =>
  at(x, y, `<g class="smoke ${cls}">${shade('<path d="M-30 20q-18-22 8-34 0-30 30-26 26-14 36 12 28 2 20 28-8 22-30 14-14 16-34 6-18 12-30 0z" fill="#e6e8f0"/>', 1.6)}</g>`, `scale(${k})`)
/** Bewegungsstriche, nur bei laufendem Motor zu sehen */
const jig = (x: number, y: number, k: number, turn = 0) =>
  at(x, y, `<path class="jig" d="M0-14q8 14 0 28M11-20q12 20 0 40" fill="none" stroke="${C.paper}" stroke-width="5" stroke-linecap="round"/>`, `rotate(${turn}) scale(${k})`)
/** Werkzeug in Benutzung. `x`, `y` ist seine Spitze, `[tx, ty]` dieselbe Spitze in der Zeichnung des Werkzeugs. */
const using = (id: string, x: number, y: number, [tx, ty]: [number, number], k: number, turn = 0) => at(x, y, `<g class="using">${at(-tx, -ty, ITEMS[id]!.art)}</g>`, `rotate(${turn}) scale(${k})`)
/** Fliegt gerade heraus, danach ist es weg */
const gone = (body: string) => `<g class="gone">${body}</g>`
const cogArt = (r: number, color: string, unit = 1) => shade(`<path d="${spikes(0, 0, r, 0.78, Math.round(r * 0.9 + 1))}" fill="${color}"/><circle r="${f(r * 0.3)}" fill="${C.ink}"/>`, unit)
const COG_R: Record<string, number> = { s: 8, m: 11.5, l: 15, xl: 19 }
const bulbArt = (shape: string, r: number, color: string, unit: number) => shade(`<rect x="${f(-r * 0.38)}" y="${f(r * 0.6)}" width="${f(r * 0.76)}" height="${f(r * 0.7)}" rx="${f(r * 0.12)}" fill="${C.dark}"/><path d="${shapeD[shape]!(r)}" fill="${color}"/>`, unit)
const SYMBOL: Record<string, string> = { star: '#f6b73c', circle: '#3f8fe8', hex: '#4fa36b', heart: '#f0508c' }
const symbol = (shape: string, r: number) => `<path d="${shapeD[shape]!(r)}" fill="${SYMBOL[shape]!}" stroke="#fffaef" stroke-width="${f(r * 0.24)}"/>`

const DRAW: Record<Damage, (d: Draw) => string> = {
  tyre({ done, total, tyre }) {
    const r = tyre!
    const nail = at(r * 0.7, -r * 0.62, shade(`<path d="M-3-20H3V8L0 14-3 8Z" fill="${C.steel}"/><rect x="-10" y="-25" width="20" height="7" rx="3" fill="${C.dark}"/>`, 0.7), 'rotate(42)')
    return done === 0
      ? `${nail}<path class="jig" d="M${r * 0.95} ${-r * 0.2}q12 0 20 8M${r * 0.95} 0q10 4 16 12" fill="none" stroke="${C.paper}" stroke-width="5" stroke-linecap="round"/>`
      : done === 1
        ? gone(nail)
        : done < total
          ? `<path d="M${-r * 1.15} ${r * 0.5}Q${-r * 0.7} ${r * 0.9} ${-r * 0.3} ${r * 0.24}" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>${using('pump', -r * 1.35, r * 0.2, [50, 50], 0.5)}`
          : ''
  },
  loose({ done, total, near }) {
    const screws = total - 1
    const tight = Math.max(0, done - 1)
    const x = (i: number) => (i - (screws - 1) / 2) * 24
    const hex = (i: number) => {
      const head = `<path d="${shapeD.hex!(9)}" fill="${C.dark}"/>`
      const slot = `<rect x="-6" y="-1.500" width="12" height="3" rx="1.500" fill="#5e6985"/>`
      if (i < tight) return at(x(i), 0, `<g class="${i === tight - 1 && near ? 'screwing' : ''}">${shade(head, 0.7)}${slot}</g>`)
      return at(x(i) + 2, -9, `<rect x="-3" y="4" width="6" height="12" fill="#5e6985"/><g class="wobble">${shade(head, 0.7)}${slot}</g>`, 'rotate(24)')
    }
    return `${shade(`<rect x="${-screws * 12 - 6}" y="-15" width="${screws * 24 + 12}" height="30" rx="7" fill="${C.steel}"/>`, 1)}${range(screws).map(hex).join('')}
      ${done < total ? `${jig(screws * 12 + 14, -4, 0.8)}${jig(-screws * 12 - 14, -4, 0.8, 180)}` : ''}${done && done < total ? using('wrench', x(tight) + 2, -6, [32, 18], 0.44) : ''}`
  },
  motor({ done, total, extra, near }) {
    const clouds = done === total ? '' : [smoke(12, -36, 0.5), done < 2 ? smoke(-14, -48, 0.36, 'late') : '', done < 1 ? smoke(8, -66, 0.3) : ''].join('')
    if (!near) return `${shade(`<rect x="-28" y="-22" width="56" height="44" rx="6" fill="${C.navy}"/>`, 1.5)}<path d="M-18-10h36M-18 0h36M-18 10h36" stroke="${C.dark}" stroke-width="5" stroke-linecap="round"/>${clouds}`
    const piston = (x: number) => `${shade(`<rect x="${x}" y="-8" width="11" height="15" rx="2" fill="${C.steel}"/><rect x="${x + 2}" y="-12" width="7" height="6" rx="1.500" fill="${C.coral}"/>`, 0.5)}<path d="M${x + 2}-3h7M${x + 2} 0h7" stroke="${C.dark}" stroke-width="1.200"/>`
    const silly = at(-14, -20, `<g class="${done ? '' : 'bob'}">${at(0, 0, SILLY_ART[extra[0]!]!, 'scale(.28)')}</g>`)
    return `<rect x="-30" y="-24" width="60" height="48" rx="6" fill="${C.ink}"/><rect x="-30" y="-24" width="60" height="48" rx="6" fill="none" stroke="${C.steel}" stroke-width="3"/>
      ${shade(`<rect x="-26" y="4" width="52" height="17" rx="3" fill="${C.dark}"/>`, 0.6)}${[-25, 14].map(piston).join('')}
      <path d="M-13 6L4 8M-12 20L4 18" stroke="${C.ink}" stroke-width="1.800"/>${at(-13, 13, `<g class="${done === total ? 'spin runs' : ''}">${cogArt(7, C.navy, 0.5)}</g>`)}${at(4, 13, `<g class="${done === total ? 'spin runs' : ''}">${cogArt(5, C.teal, 0.5)}</g>`)}
      ${clouds}${done === 0 ? silly : done === 1 ? gone(silly) : ''}${done > 1 && done < total ? `${using('oil', -2, -4, [8, 34], 0.32, -24)}<path class="drop" d="M-2-1q-3 5 0 6 3-1 0-6z" fill="${C.mustard}"/>` : ''}`
  },
  hole({ done, total, extra, near, c }) {
    const d = shapeD[extra[0]!]!(29)
    const mouse = nest(-17, -15, 34, 34, '0 0 100 100', animalSvg('mouse', 'a'))
    if (done === 0) return `<path d="${spikes(0, 1, 31, 0.68, 9, -80)}" fill="${C.ink}" stroke="${tint(c, -0.3)}" stroke-width="2"/>${mouse}`
    if (done === 1)
      return `<path d="${d}" fill="${C.ink}" stroke="${C.paper}" stroke-width="2.500" stroke-linejoin="round"/>${at(-9, 8, cogArt(8, '#7a5a8c', 0.6))}${at(8, 10, cogArt(6, '#5e7f9c', 0.6))}<g fill="${tint(c, 0.5)}">${range(9).map((i) => `<circle cx="${-32 + i * 8}" cy="${34 + ((i * 5) % 7)}" r="${1 + (i % 3) * 0.7}"/>`).join('')}</g>${near ? gone(mouse) : ''}`
    const plate = `${shade(`<path d="${d}" fill="${C.steel}"/>`, 0.8)}${ring(5, 13, 1.6, C.dark)}`
    if (done === 2) return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><g class="placed">${plate}</g>`
    const seam = `<path d="${d}" fill="none" stroke="#6f7b97" stroke-width="4" stroke-linejoin="round" stroke-dasharray="3 1.500"/>`
    return `${plate}${done < total ? `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-dasharray="80 400"/>` : ''}${seam}${near ? welding(d) : ''}`
  },
  dent({ done, total, c, near }) {
    const deep = done < 2 ? 1 : 1 - (done - 1) / (total - 1)
    if (!deep) return near ? `<g class="pop" fill="none" stroke="${C.paper}" stroke-width="3" stroke-linecap="round">${range(8).map((i) => `<path d="M0-26v-9" transform="rotate(${i * 45})"/>`).join('')}</g>` : ''
    const oval = (rx: number, ry: number, x: number, y: number, fill: string) => `<ellipse cx="${x}" cy="${y}" rx="${f(rx * deep)}" ry="${f(ry * deep)}" fill="${fill}"/>`
    return `<g>${oval(28, 19, 0, 0, tint(c, -0.42))}${oval(25, 16, 1.5, 2.5, tint(c, -0.24))}${oval(15, 8, 3, 5, tint(c, -0.1))}<path d="M${f(-18 * deep)} ${f(16 * deep)}q${f(18 * deep)} ${f(9 * deep)} ${f(37 * deep)} ${f(-2 * deep)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.500" stroke-linecap="round"/></g>
      ${done ? using('plunger', 2, 4, [50, 90], 0.62, 18) : `<path class="jig" d="M-30-20l-7-6M0-25v-9M30-20l7-6" stroke="${C.paper}" stroke-width="4" stroke-linecap="round"/>`}`
  },
  light({ done, total, extra, near }) {
    const lit = done === total
    const shape = extra[0]!
    const old = `${bulbArt(shape, 9, '#7c7f91', 0.6)}<path d="M-5-6l5 4-4 4 6 5" fill="none" stroke="${C.paper}" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>`
    const button = near && done === 2 ? at(0, 29, `${shade(`<rect x="-9" y="-6" width="18" height="12" rx="6" fill="${C.coral}"/>`, 0.6)}<circle cx="-3" r="4" fill="${C.paper}"/>`) : ''
    return `${lit ? `<g class="shine">${range(8).map((i) => `<path d="M-2.500-23h5L0-34z" transform="rotate(${i * 45})" fill="#ffe48a"/>`).join('')}</g>` : ''}${shade(`<circle r="19" fill="${C.steel}"/><circle r="15" fill="${lit ? '#fff0b0' : '#4a4660'}"/>`, 1)}
      ${done === 0 ? `<g class="wobble">${old}</g>` : done === 1 ? `<path d="${shapeD[shape]!(10)}" fill="none" stroke="${C.paper}" stroke-width="1.400" stroke-dasharray="3 2.500"/>${gone(old)}` : `<g class="${lit ? '' : 'placed'}">${bulbArt(shape, 9, lit ? '#ffc72e' : C.paper, 0.6)}</g>`}${button}`
  },
  mud({ done, total }) {
    if (done === total) return ''
    const blobs: [number, number, number][] = [[-20, -8, 0.9], [18, -14, 0.8], [0, 6, 1.2], [-24, 16, 0.7], [24, 14, 1], [2, -20, 0.7]]
    const left = Math.ceil(blobs.length * (1 - done / total))
    const [x, y] = blobs[left - 1]!
    const blob = '<path d="M-12 2q-4-10 6-12 6-7 13 0 11 1 8 10 0 9-9 9-7 7-13 0-6-1-5-7z" fill="#8a5a37"/>'
    return `${blobs.slice(0, left).map(([bx, by, k], i) => at(bx, by, shade(blob, 1.2) + `<path d="M-3 6v${8 + (i % 3) * 5}" class="drip" stroke="#8a5a37" stroke-width="4" stroke-linecap="round"/>`, `scale(${k})`)).join('')}
      ${done ? `<g fill="#fff" fill-opacity=".85">${blobs.slice(left).map(([bx, by], i) => `<circle cx="${bx}" cy="${by}" r="${4 + (i % 3)}"/><circle cx="${bx + 8}" cy="${by + 5}" r="3"/>`).join('')}</g>${using('sponge', x + 4, y + 4, [50, 50], 0.42)}` : ''}`
  },
  cable({ extra, got }) {
    return `${cave}${extra.map((s, i) => {
      const y = (i - 1) * 18
      const wire = (d: string) => `<path d="${d}" fill="none" stroke="${C.navy}" stroke-width="6.500" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${SYMBOL[s]!}" stroke-width="4" stroke-linecap="round"/>`
      const plugged = got.includes(`plug-${s}`)
      return `${wire(plugged ? `M-42 ${y}Q-14 ${y + 8} 6 ${y}` : `M-42 ${y}Q-30 ${y + 1} -24 ${y + 6}`)}${shade(`<rect x="8" y="${y - 7}" width="28" height="14" rx="4" fill="${plugged ? C.steel : C.dark}"/>`, 0.6)}${plugged ? `<g class="${got[got.length - 1] === `plug-${s}` ? 'placed' : ''}">${shade(`<rect x="-3" y="${y - 5}" width="13" height="10" rx="2" fill="${C.steel}"/>`, 0.6)}</g>` : `<circle cx="13" cy="${y}" r="3" fill="${C.ink}"/>`}${at(26, y, symbol(s, 5.4))}`
    }).join('')}`
  },
  cog({ done, total, extra }) {
    const r = COG_R[extra[0]!]!
    const crank = done > 1 ? 'cranking' : ''
    const side = 11 + r - 1.5
    return `${cave}${[-1, 1].map((s) => at(s * side, 0, `<g class="${crank ? `${crank} back` : ''}">${cogArt(11, s < 0 ? C.teal : C.coral, 0.6)}</g>`)).join('')}
      ${done ? at(0, 0, `<g class="${crank || 'placed'}">${cogArt(r, C.steel, 0.6)}</g>`) : `<circle r="${r}" fill="none" stroke="${C.paper}" stroke-width="1.600" stroke-dasharray="4 3"/><circle r="2.500" fill="${C.steel}"/>`}
      ${done && done < total ? at(side, 0, `<g class="bob">${shade(`<path d="M-2-2h4v16h-4z" fill="${C.steel}"/><rect x="-3" y="11" width="6" height="12" rx="3" fill="${C.coral}"/>`, 0.4)}</g>`) : ''}`
  },
}
/** Hinter der Klappe */
const cave = `<rect x="-43" y="-30" width="86" height="60" rx="5" fill="${C.ink}"/><rect x="-43" y="-30" width="86" height="60" rx="5" fill="none" stroke="${C.steel}" stroke-width="3"/>`
const flapArt = (open: boolean) =>
  open
    ? shade(`<path d="M-42 29H42L50 44H-50Z" fill="${C.steel}"/>`, 1)
    : `${shade(`<rect x="-42" y="-29" width="84" height="58" rx="6" fill="${C.steel}"/><rect x="-14" y="-20" width="28" height="9" rx="4.500" fill="${C.coral}"/>`, 1.2)}<path d="M-30 25h16M14 25h16" stroke="${C.dark}" stroke-width="6" stroke-linecap="round"/><g fill="${C.dark}"><circle cx="-35" cy="-22" r="3"/><circle cx="35" cy="-22" r="3"/></g>`
/** Schweißnaht mit ruhigen Papierfunken und die Maske davor. Beides verschwindet von selbst. */
const welding = (d: string) => `<g class="weld"><path d="${d}" fill="none" stroke="#ff9d3c" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ffe48a" stroke-width="3" stroke-linejoin="round"/>
  ${[[0, -28, 8, 8], [-22, -34, 4, 4], [20, -38, 5, 8], [-30, -8, 5, 8], [32, -12, 4, 4], [24, 22, 6, 8], [-24, 24, 4, 4]].map(([x, y, r, n], i) => `<g class="chip" style="animation-delay:${i * 0.18}s">${shade(`<path d="${spikes(x!, y!, r!, 0.42, n!)}" fill="${i % 2 ? '#ffc72e' : '#fff1b8'}"/>`, 0.6)}</g>`).join('')}${using('weld', 2, -26, [12, 16], 0.5)}</g>
  <g class="visor"><path fill-rule="evenodd" d="M-900-900H900V130H-900ZM-34-46H34q14 0 14 14V28q0 14-14 14H-34q-14 0-14-14V-32q0-14 14-14Z" fill="${C.navy}"/><path d="M-34-46H34q14 0 14 14V28q0 14-14 14H-34q-14 0-14-14V-32q0-14 14-14Z" fill="#13294a" fill-opacity=".45" stroke="#5d6a92" stroke-width="4"/></g>`

// --- Alles zusammen

/** Fahrzeug mit Schäden. `strokes` liegen auf dem Lack und enden an dessen Rand, `stuck` klebt obenauf. `near`: dieser Schaden ist groß im Bild. */
export function carSvg(id: CarId, { c = CARS[id].paint, strokes = '', stuck = '', jobs = [], near }: { c?: string; strokes?: string; stuck?: string; jobs?: State[]; near?: State } = {}): string {
  const car = CARS[id]
  const of = (kind: Damage) => jobs.find((j) => j.kind === kind)
  const tyre = of('tyre')
  const loose = of('loose')
  const look: Look = {
    c,
    sag: !tyre || tyre.done === tyre.total ? 0 : tyre.done < 2 ? 1 : 1 - (tyre.done - 1) / (tyre.total - 1),
    loose: loose && loose.done < loose.total ? 'loose' : '',
  }
  const draw = (state: State, [x, y]: readonly [number, number]) => {
    const inner = state.flap === 'shut' ? `<g class="rattle">${flapArt(false)}</g>` : DRAW[state.kind]({ ...state, c: (state.kind === 'dent' && car.dent) || c, near: state === near, tyre: car.tyre }) + (state.flap === 'open' ? flapArt(true) : '')
    // In der Nahaufnahme rührt sich nur der Schaden, um den es geht
    return at(x, y, state === near ? `<g class="mine">${inner}</g>` : inner)
  }
  // Ein Licht hat jedes Fahrzeug, auch wenn es heil ist
  const lamp = of('light') ? [] : [draw({ kind: 'light', done: 3, total: 3, extra: ['circle'], got: [] }, SPOTS[id].light)]
  return `${car.back(look)}${shade(`<path d="${car.body}" fill="${c}"/>`, 3)}<clipPath id="garage-coat-${id}"><path d="${car.body}"/></clipPath><g class="coat" clip-path="url(#garage-coat-${id})">${strokes}</g>${car.front(look)}
    ${lamp.join('')}${jobs.map((j) => draw(j, j.flap ? SPOTS[id].flap : SPOTS[id][j.kind as 'light'])).join('')}<g class="stuck">${stuck}</g>`
}
/** So viel vom Fahrzeug zeigt die Nahaufnahme, in Einheiten seiner viewBox */
export const ZOOM: Record<Damage, number> = { tyre: 168, loose: 112, motor: 88, hole: 112, dent: 120, light: 88, mud: 112, cable: 108, cog: 108 }

export const picture = (id: CarId) => `<svg class="garage-car" viewBox="-10 -30 620 380" aria-hidden="true">${carSvg(id)}</svg>`

// --- Werkzeug und Teile, viewBox 0 0 100 100

const SILLY_ART: Record<string, string> = {
  duck: `${shade('<path d="M8 62q10 8 22 2Q28 50 34 44q-6-8-2-20 6-16 22-14 18 2 18 20 0 8-6 14 24 0 28 4 4 40-34 42Q14 92 8 62z" fill="#ffd34d"/><path d="M70 26q18-2 20 6-4 10-20 8z" fill="#f08a24"/>')}<circle cx="58" cy="26" r="4.500" fill="#3b2a24"/><path d="M40 64q10 14 26 2" fill="none" stroke="#d99a1f" stroke-width="5" stroke-linecap="round"/>`,
  sock: `${shade('<path d="M34 6h32v44q0 8 8 14l14 10q8 8 2 16-5 6-14 4L46 82q-12-6-12-20z" fill="#a56bd0"/><path d="M32 4h36v14H32z" fill="#fffaef"/><path d="M74 62l16 12q8 8 0 16-6 5-14 3l-8-3q-4-16 6-28z" fill="#f6b73c"/>')}<path d="M34 32h32M34 46h32" stroke="#fffaef" stroke-width="6"/>`,
  banana: shade('<path d="M18 12l10-4 6 12q2 40 50 48 10 2 6 12-6 10-24 10Q18 86 14 26z" fill="#ffd34d"/><path d="M17 12l11-5 4 10-13 5z" fill="#8a5a37"/>'),
}
const T = (body: string) => shade(body)
const metal = (shape: string) => `${at(50, 50, `${shade(`<path d="${shapeD[shape]!(44)}" fill="${C.steel}"/>`)}${ring(5, 20, 3.4, C.dark)}`)}`
const parts = (type: string, name: string, art: (shape: string) => string) =>
  Object.fromEntries(Object.entries({ star: 'Stern', circle: 'Kreis', hex: 'Sechseck', heart: 'Herz' }).map(([s, n]) => [`${type}-${s}`, { name: `${name} ${n}`, art: art(s) }]))
export const ITEMS: Record<string, { name: string; art: string }> = {
  pliers: { name: 'Zange', art: T('<path d="M44 46L18 90q-4 8 4 10 6 2 10-5L54 58zM56 46l26 44q4 8-4 10-6 2-10-5L46 58z" fill="#e8503c"/><path d="M49 56L30 26Q30 6 48 2v22l6 26zM51 56l19-30Q70 6 52 2v22l-6 26z" fill="#aab3c8"/><circle cx="50" cy="51" r="8" fill="#5e6985"/>') },
  pump: { name: 'Luftpumpe', art: `${T('<rect x="22" y="4" width="56" height="13" rx="6" fill="#e8503c"/><rect x="45" y="14" width="10" height="34" fill="#aab3c8"/><rect x="34" y="38" width="32" height="48" rx="6" fill="#35a1a8"/><rect x="20" y="84" width="60" height="12" rx="5" fill="#2b3350"/>')}<path d="M66 74q22 4 22-16t8-18" fill="none" stroke="#2b3350" stroke-width="6" stroke-linecap="round"/>` },
  sponge: { name: 'Schwamm', art: `${T('<path d="M12 42q0-12 12-12H78q12 0 12 12v26q0 12-12 12H24q-12 0-12-12z" fill="#f28fb1"/><circle cx="22" cy="28" r="13" fill="#ffffff"/><circle cx="42" cy="20" r="15" fill="#ffffff"/><circle cx="62" cy="26" r="11" fill="#ffffff"/>')}<g fill="#c9587f"><circle cx="34" cy="54" r="5"/><circle cx="56" cy="62" r="6"/><circle cx="74" cy="50" r="4"/><circle cx="28" cy="69" r="3"/></g>` },
  wrench: { name: 'Schraubenschlüssel', art: T('<path d="M30 6q-20 8-16 28 4 14 20 16l28 40q6 8 14 4t4-14L54 38q4-18-8-28l-2 18-14 4-8-12z" fill="#aab3c8"/>') },
  saw: { name: 'Säge', art: T('<path d="M4 36H66V66l-6-6-6 6-6-6-6 6-6-6-6 6-6-6-6 6-6-6-8 6z" fill="#c5cbdc"/><path d="M62 30h22q12 0 12 14v20q0 12-12 12h-8L62 66z" fill="#35a1a8"/><rect x="74" y="44" width="11" height="18" rx="5" fill="#fff1d2"/>') },
  weld: { name: 'Schweißgerät', art: T(`<path d="M10 20l26 4 6 14-16 2z" fill="#aab3c8"/><path d="M34 22h30q14 0 14 14v6H40z" fill="#3f8fe8"/><path d="M56 40h20l6 44q0 10-10 10t-12-10z" fill="#2b3350"/><path d="${spikes(12, 16, 15, 0.45, 6)}" fill="#ffe48a"/>`) },
  oil: { name: 'Ölkanne', art: `${T('<path d="M34 44L6 24l6-8 36 24z" fill="#aab3c8"/><path d="M34 40h42q10 0 10 10v32q0 10-10 10H38q-10 0-10-10V56z" fill="#4fa36b"/><rect x="44" y="28" width="22" height="13" rx="5" fill="#2b3350"/><path d="M57 54q12 16 0 24-12-8 0-24z" fill="#fffaef"/>')}<path d="M8 32q-6 10 0 12 6-2 0-12z" fill="#2b3350"/>` },
  plunger: { name: 'Saugglocke', art: T('<rect x="44" y="2" width="12" height="60" rx="6" fill="#c98a4b"/><path d="M18 84q0-34 32-34t32 34q-32 12-64 0z" fill="#e8503c"/>') },
  ...parts('plate', 'Blech', metal),
  ...parts('bulb', 'Birne', (s) => at(50, 42, bulbArt(s, 38, '#ffe48a', 1))),
  ...parts('plug', 'Stecker', (s) => `<path d="M22 50H2" stroke="${C.navy}" stroke-width="13" stroke-linecap="round"/><path d="M22 50H2" stroke="${SYMBOL[s]!}" stroke-width="8" stroke-linecap="round"/>${T(`<rect x="80" y="34" width="18" height="8" rx="3" fill="${C.dark}"/><rect x="80" y="58" width="18" height="8" rx="3" fill="${C.dark}"/><rect x="18" y="20" width="66" height="60" rx="12" fill="${C.steel}"/>`)}${at(51, 50, symbol(s, 21))}`),
  ...Object.fromEntries(Object.entries({ s: 'winzig', m: 'klein', l: 'mittel', xl: 'groß' }).map(([s, n]) => [`cog-${s}`, { name: `Zahnrad ${n}`, art: at(50, 50, cogArt(COG_R[s]!, C.steel, 0.6), 'scale(2.400)') }])),
}
export const item = (id: string) => `<svg viewBox="-4 -4 108 108" aria-hidden="true">${ITEMS[id]!.art}</svg>`

// --- Lack

export const PAINTS = [
  { name: 'Rot', color: C.coral }, { name: 'Gelb', color: C.mustard }, { name: 'Grün', color: C.green }, { name: 'Blau', color: '#3f8fe8' }, { name: 'Lila', color: '#a56bd0' }, { name: 'Rosa', color: '#f28fb1' },
]
export const pot = (color: string) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true">${shade(`<path d="M14 34H86l-7 54q-1 8-10 8H31q-9 0-10-8z" fill="${C.steel}"/><ellipse cx="50" cy="34" rx="40" ry="15" fill="${C.dark}"/><ellipse cx="50" cy="33" rx="32" ry="10" fill="${color}"/><path d="M24 40q4 26 12 24t6-20h20q0 34 8 32t8-36z" fill="${color}"/>`)}</svg>`
const flower = (r: number, color: string) => `<g fill="${color}">${range(5).map((i) => `<circle cx="${f(Math.cos((i * 72 - 90) * (Math.PI / 180)) * r * 0.62)}" cy="${f(Math.sin((i * 72 - 90) * (Math.PI / 180)) * r * 0.62)}" r="${f(r * 0.44)}"/>`).join('')}</g><circle r="${f(r * 0.34)}" fill="#ffd34d"/>`
/** Aufkleber um 0 0, etwa 40 breit. Der helle Rand hebt sie von jedem Lack ab. */
const sticker = (body: string, edge: string) => `<path d="${edge}" fill="${C.paper}" stroke="${C.paper}" stroke-width="7" stroke-linejoin="round"/>${body}`
const FLAME = 'M2-22C5-10 18-6 18 7A18 16 0 0 1-18 7C-18-2-13-5-12-12-7-9-6-5-6-1-1-6 3-14 2-22Z'
const BOLT = 'M4-22L-15 4H-2L-7 22 15-6H2L11-22Z'
export const STENCILS = [
  { name: 'Stern', art: sticker(shade(`<path d="${spikes(0, 1, 20)}" fill="${C.mustard}"/>`, 1.2), spikes(0, 1, 20)) },
  { name: 'Blume', art: sticker(shade(flower(20, '#e8508c'), 1.2), shapeD.circle!(17)) },
  { name: 'Flamme', art: sticker(shade(`<path d="${FLAME}" fill="#f08a24"/>`, 1.2), FLAME) },
  { name: 'Blitz', art: sticker(shade(`<path d="${BOLT}" fill="${C.teal}"/>`, 1.2), BOLT) },
]
export const stencil = (art: string) => `<svg viewBox="-29 -29 58 58" aria-hidden="true">${shade('<rect x="-27" y="-27" width="54" height="54" rx="6" fill="#ffe2ad"/>', 0.6)}${art}</svg>`

// --- Probefahrt: was am Weg steht, vorher und nachdem das Fahrzeug etwas getan hat. viewBox 0 0 100 100, Boden unten

const mound = (color: string) => shade(`<path d="M4 100Q14 74 34 78 50 62 68 78 88 74 96 100Z" fill="${color}"/>`)
const leaves = '<path d="M50 50q-18-10-20-26 16 0 20 14 0-18 10-26 8 14-2 28 8-10 20-10-4 16-20 22z" fill="#4fa36b"/>'
const carrot = shade(`<path d="M34 34q16-10 32 0Q64 70 50 96 36 70 34 34z" fill="#f08a24"/>`) + '<path d="M40 48h10M50 62h9" stroke="#c96a12" stroke-width="3" stroke-linecap="round"/>' + at(0, -14, shade(leaves))
const beet = shade('<circle cx="50" cy="58" r="24" fill="#b0306a"/><path d="M44 78h12l-6 18z" fill="#b0306a"/>') + at(0, -10, shade(leaves))
const FINDS = [
  shade('<path d="M20 34q-12-2-10 10 0 10 10 8l40 26q0 12 10 10 10-2 8-12 10-4 4-14-8-6-14 0L32 38q0-12-12-4z" fill="#fff1d2"/>'),
  `<g>${star}</g>`,
  shade('<path d="M14 78V34l20 20 16-32 16 32 20-20v44z" fill="#f6b73c"/><circle cx="50" cy="64" r="7" fill="#e8503c"/>'),
  shade('<path d="M50 84Q10 70 14 38q8-20 22-16 14-8 28 0 16-4 22 16 4 32-36 46z" fill="#ff9fc0"/>') + '<path d="M50 80V26M50 80L30 30M50 80l20-50" stroke="#c9587f" stroke-width="4" stroke-linecap="round"/>',
]
const GUESTS: AnimalId[] = ['chick', 'frog', 'sheep', 'owl', 'duck', 'horse', 'mouse', 'rooster']
const scoop = ['#ff9fc0', '#8fd6b8', '#fff1d2', '#9a6a4a']
const starry = (x: number, y: number, r: number, color: string, face = false) => at(x, y, `${shade(`<path d="${spikes(0, 0, r)}" fill="${color}"/>`)}${face ? '<g fill="#3b2a24"><circle cx="-6" cy="-1" r="2.500"/><circle cx="6" cy="-1" r="2.500"/></g><path d="M-5 6q5 5 10 0" fill="none" stroke="#3b2a24" stroke-width="2.500" stroke-linecap="round"/>' : ''}`)
const PALE = '#e6e8f0'
/** `before` verschwindet, `after` wächst heraus, `front` steht davor */
export const STOPS: Record<CarId, (i: number) => { before: string; after: string; front?: string; back?: string }> = {
  fire: (i) => ({
    before: shade('<path d="M46 100V80h7v20z" fill="#3b9270"/><path d="M36 84q0-18 14-22 14 4 14 22-14 8-28 0z" fill="#4fa36b"/>'),
    after: `<path d="M50 100V44" stroke="#2c7d62" stroke-width="7" stroke-linecap="round"/>${shade('<path d="M50 88q18-20 32-6-12 16-32 6z" fill="#3b9270"/>')}${at(50, 32, shade(flower(27, ['#e8508c', '#ffffff', '#8fb8ff', '#f0604a'][i % 4]!)))}`,
  }),
  tractor: (i) => ({ before: at(0, 34, shade(leaves)), after: i % 2 ? beet : carrot, front: mound(C.brown) }),
  digger: (i) => ({ before: '', after: at(12, -6, FINDS[i % 4]!, 'scale(.760)'), front: mound('#e8bd7b') }),
  ice: (i) => ({ before: '', back: `<svg class="guest" x="6" y="-16" width="88" height="116" viewBox="0 0 100 132">${guestSvg(GUESTS[i % GUESTS.length]!, i % 2 ? 'b' : 'a')}</svg>`, after: cone(50, 66, 0.75, [scoop[i % 4]!]) }),
  race: () => ({ before: starry(50, -40, 20, PALE), after: starry(50, -40, 28, '#ffc72e', true), front: shade(`<path d="M0 100L88 58V100Z" fill="${C.mustard}"/>`) + `<path d="M24 100V89M46 100V78M68 100V68" stroke="${C.navy}" stroke-width="7"/>` }),
  rocket: (i) => ({ before: starry(50, 50 - (i % 3) * 30, 22, PALE), after: starry(50, 50 - (i % 3) * 30, 34, '#ffc72e', true) }),
}
/** Fliegt vom Fahrzeug zum Ziel */
export const THROWN: Partial<Record<CarId, string>> = {
  fire: `<svg viewBox="0 0 100 100" aria-hidden="true">${range(3).map((i) => `<path d="M${22 + i * 26} ${20 + (i % 2) * 26}q18 24 0 38-18-14 0-38z" fill="${i % 2 ? '#8fd3f4' : '#4aa6e0'}"/>`).join('')}</svg>`,
  ice: `<svg viewBox="0 0 100 100" aria-hidden="true">${cone(50, 44, 0.9, ['#ff9fc0'])}</svg>`,
}

/** Zieleinlauf: Girlande zwischen zwei Masten, davor die Absperrung für die Zuschauer. Die Rakete kommt auf einer Wolke an. */
const pennant = (i: number) => { const t = (i + 0.5) / 9; return at(Number(f(20 + 260 * t)), Number(f(16 + 100 * t * (1 - t))), `<path d="M-12 0H12L0 24Z" fill="${[C.coral, C.mustard, C.teal][i % 3]!}"/>`) }
export const finish = `<svg viewBox="0 0 300 150" aria-hidden="true">${shade(`<rect x="12" y="8" width="8" height="142" rx="3" fill="${C.wood}"/><rect x="280" y="8" width="8" height="142" rx="3" fill="${C.wood}"/>`)}<path d="M18 16Q150 66 284 16" fill="none" stroke="${C.navy}" stroke-width="2.500"/>${shade(range(9).map(pennant).join(''))}</svg>`
export const barrier = `<svg viewBox="0 0 300 40" aria-hidden="true">${shade(`<rect x="0" y="6" width="300" height="34" rx="5" fill="${C.paper}"/>`)}${range(8).map((i) => `<path d="M${6 + i * 37} 38l10-30h17l-10 30z" fill="${C.coral}"/>`).join('')}</svg>`
export const cloud = `<svg viewBox="0 0 300 60" aria-hidden="true">${shade('<path d="M24 52Q-8 34 26 22 40 2 74 12 104-6 138 10 176-6 206 12 244 2 262 22 308 32 276 52z" fill="#ffffff"/>')}</svg>`

// --- Kulisse

const can = (x: number, y: number, hz: number, color: string) =>
  toy(hz, `<rect x="${x}" y="${y}" width="50" height="58" rx="5" fill="${C.steel}"/><rect x="${x}" y="${y + 16}" width="50" height="28" fill="${color}"/><rect x="${x - 3}" y="${y - 5}" width="56" height="11" rx="4" fill="${C.dark}"/>`)
/** Werkstatt mit Werkzeugwand. Durchs Tor schaut die Wiese herein. */
export const hall = `<svg class="garage-hall" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path fill-rule="evenodd" d="M-600-600h2400v2400H-600zM820 150h330v470H820z" fill="#a8d3cd"/><g stroke="#94c3bd" stroke-width="5">${range(27).map((i) => i * 90 - 600).map((x) => `<path d="M${x}-600V${x > 820 && x < 1150 ? 120 : 620}"/>`).join('')}</g>
  <path d="M820 620V150h330v470" fill="none" stroke="#7a4f33" stroke-width="20"/>
  ${shade(`<rect x="806" y="112" width="358" height="44" rx="8" fill="${C.coral}"/><path d="M806 154h358v16q-22 20-44.700 0t-44.700 0t-44.700 0t-44.700 0t-44.700 0t-44.700 0t-44.700 0t-44.700 0z" fill="${C.coral}"/>
    <rect x="330" y="70" width="400" height="216" rx="8" fill="#e8bd7b"/><rect x="40" y="270" width="230" height="20" rx="7" fill="#b5733c"/>${can(60, 212, 523, C.coral)}${can(130, 212, 659, '#3f8fe8')}${can(200, 212, 784, C.mustard)}`, 2.4)}
  <g fill="#c4935a">${range(50).map((i) => `<circle cx="${354 + (i % 10) * 39}" cy="${94 + Math.floor(i / 10) * 42}" r="3.500"/>`).join('')}</g>
  ${['pliers', 'wrench', 'saw', 'plunger', 'oil', 'pump'].map((id, i) => toy([392, 440, 494, 587, 698, 880][i]!, nest(352 + (i % 3) * 126, 78 + Math.floor(i / 3) * 102, 98, 98, '-4 -4 108 108', ITEMS[id]!.art))).join('')}
  <path d="M-600 620h2400v1200H-600z" fill="#6b7a99"/><path d="M-600 740h2400v1200H-600z" fill="#5a6886"/>${shade('<rect x="-600" y="598" width="2400" height="26" fill="#5f7f8c"/>', 2)}</svg>`
/** Hebebühne unter dem Fahrzeug, in dessen Maßen */
export const lift = `<g class="lift">${shade(`<rect x="96" y="352" width="34" height="900" fill="${C.dark}"/><rect x="470" y="352" width="34" height="900" fill="${C.dark}"/><rect x="0" y="337" width="600" height="24" rx="3" fill="${C.mustard}"/>`, 2)}<g fill="${C.navy}">${range(17).map((i) => `<path d="M${14 + i * 34} 340h14l-10 18h-14z"/>`).join('')}</g></g>`
/** Hintergrund der Nahaufnahme, sonst schaut neben dem Fahrzeug die Halle in der falschen Größe hervor */
export const backdrop = `<path d="M-3000-3000H3000V3000H-3000Z" fill="#a8d3cd"/><path d="M-3000 336H3000V3000H-3000Z" fill="${C.mustard}"/><path d="M-3000 360H3000V3000H-3000Z" fill="#6b7a99"/>`

export const key = `<svg viewBox="0 0 100 100" aria-hidden="true">${shade(`<circle cx="36" cy="36" r="26" fill="${C.mustard}"/><path d="M50 46l42 40-4 8-13-2-1-10-10-1-1-10-10-1-10-11z" fill="${C.mustard}"/><circle cx="29" cy="29" r="9" fill="${C.paper}"/>`)}</svg>`
export const icon = `<svg viewBox="0 0 100 100" aria-hidden="true">${nest(-2, 18, 104, 64, '-10 -30 620 380', carSvg('fire'))}${at(50, 44, ITEMS.wrench!.art, 'rotate(8) scale(.500)')}</svg>`
