import { shuffle } from '../shuffle.ts'
import type { Mode } from '../types.ts'

/** Die Garage, Reihenfolge wie die Kacheln in der Auswahl. Neues nur hinten anfügen, Sterne und Sticker hängen an der Stelle. */
export const CAR_IDS = ['fire', 'tractor', 'digger', 'ice', 'race', 'rocket'] as const
export type CarId = (typeof CAR_IDS)[number]

const OUTER = ['tyre', 'loose', 'motor', 'hole', 'dent', 'light', 'mud'] as const
/** Steckt hinter der Klappe, nur auf Schwierig */
const INNER = ['cable', 'cog'] as const
type Outer = (typeof OUTER)[number]
export type Damage = Outer | (typeof INNER)[number]
export type Point = readonly [x: number, y: number]

/** Kleinster Abstand zweier Stellen am Fahrzeug, damit jede auf dem iPad hochkant 2 cm Tippfläche hat */
export const SPOT_GAP = 88
/** Wo am Fahrzeug was kaputtgehen kann, viewBox 0 0 600 360. Was fehlt, gibt es dort nicht: Bagger und Rakete haben keine Reifen. */
export const SPOTS: Record<CarId, Partial<Record<Outer, Point>> & { flap: Point; light: Point }> = {
  fire: { tyre: [462, 290], loose: [150, 85], motor: [530, 190], hole: [216, 174], dent: [310, 266], light: [474, 50], mud: [72, 258], flap: [357, 172] },
  tractor: { tyre: [462, 284], loose: [461, 88], motor: [395, 184], dent: [158, 124], light: [492, 186], mud: [120, 270], flap: [300, 206] },
  digger: { loose: [430, 62], motor: [104, 200], hole: [200, 203], dent: [526, 220], light: [312, 52], mud: [150, 294], flap: [300, 205] },
  ice: { tyre: [460, 292], loose: [213, 72], motor: [76, 176], hole: [349, 158], dent: [212, 270], light: [548, 222], mud: [70, 272], flap: [308, 262] },
  race: { tyre: [446, 284], loose: [74, 128], motor: [150, 208], hole: [250, 226], dent: [428, 194], light: [540, 238], mud: [90, 286], flap: [345, 232] },
  rocket: { loose: [130, 84], motor: [112, 180], hole: [202, 178], dent: [467, 178], light: [555, 180], mud: [130, 278], flap: [291, 180] },
}

export const TOOLS = ['pliers', 'pump', 'sponge', 'wrench', 'saw', 'weld', 'oil', 'plunger'] as const
export const SHAPES = ['star', 'circle', 'hex', 'heart'] as const
export const SIZES = ['s', 'm', 'l', 'xl'] as const
/** Was im Motor steckt und dort nicht hingehört */
export const SILLY = ['duck', 'sock', 'banana'] as const

/** Ein Handgriff: etwas Passendes aus der Kiste nehmen oder auf die Stelle tippen */
export type Action = { take: string[]; tray: string[] } | 'tap'
export interface Job {
  kind: Damage
  at: Point
  /** Liegt hinter der Klappe, die muss erst auf */
  hidden: boolean
  actions: Action[]
  /** Form, Größe oder Fundstück, bei Kabeln die Zeichen der drei Buchsen */
  extra: string[]
}

const pick = <T>(list: readonly T[]) => shuffle(list)[0]!

function plan(kind: Damage, mode: Mode): { actions: Action[]; extra: string[] } {
  const hard = mode === 'hard'
  const choice = hard ? 4 : 3
  /** Kiste mit allem aus `need` und so vielen anderen, dass es etwas zu überlegen gibt */
  const box = (need: string[], all: readonly string[]) => shuffle([...need, ...shuffle(all.filter((id) => !need.includes(id))).slice(0, choice - need.length)])
  const tool = (id: string, tray = box([id], TOOLS)): Action => ({ take: [id], tray })
  const part = (type: string, id: string, all: readonly string[]): Action => tool(`${type}-${id}`, box([`${type}-${id}`], all.map((a) => `${type}-${a}`)))
  /** Auf Schwierig ein Handgriff mehr */
  const taps = (n: number): Action[] => Array<Action>(hard ? n + 1 : n).fill('tap')
  switch (kind) {
    case 'tyre': {
      const tray = box(['pliers', 'pump'], TOOLS)
      return { actions: [tool('pliers', tray), tool('pump', tray), ...taps(1)], extra: [] }
    }
    case 'loose': return { actions: [tool('wrench'), ...taps(2)], extra: [] }
    case 'motor': return { actions: ['tap', tool('oil'), ...taps(1)], extra: [pick(SILLY)] }
    case 'hole': {
      const shape = pick(SHAPES)
      return { actions: [tool('saw'), part('plate', shape, SHAPES), tool('weld'), ...taps(0)], extra: [shape] }
    }
    case 'dent': return { actions: [tool('plunger'), ...taps(2)], extra: [] }
    case 'light': {
      const shape = pick(SHAPES)
      return { actions: ['tap', part('bulb', shape, SHAPES), 'tap'], extra: [shape] }
    }
    case 'mud': return { actions: [tool('sponge'), ...taps(2)], extra: [] }
    case 'cable': {
      const extra = shuffle(SHAPES).slice(0, 3)
      const step: Action = { take: extra.map((s) => `plug-${s}`), tray: shuffle(SHAPES.map((s) => `plug-${s}`)) }
      return { actions: [step, step, step], extra }
    }
    case 'cog': {
      const size = pick(SIZES)
      return { actions: [part('cog', size, SIZES), 'tap', 'tap'], extra: [size] }
    }
  }
}

/** Jede Runde ist anderes kaputt: vier Schäden, auf Schwierig noch einer hinter der Klappe. */
export function createRound(mode: Mode, car: CarId): Job[] {
  const spots = SPOTS[car]
  const jobs = shuffle(OUTER.filter((kind) => spots[kind])).slice(0, 4).map((kind): Job => ({ kind, at: spots[kind]!, hidden: false, ...plan(kind, mode) }))
  if (mode === 'hard') {
    const kind = pick(INNER)
    jobs.push({ kind, at: spots.flap, hidden: true, ...plan(kind, mode) })
  }
  return jobs
}

/** Passt `id` zum nächsten Handgriff? `got` ist, was schon verbaut ist: Kabel dürfen in jeder Reihenfolge kommen. */
export const fits = (action: Action | undefined, id: string, got: readonly string[]): boolean =>
  !!action && action !== 'tap' && action.take.includes(id) && !got.includes(id)
