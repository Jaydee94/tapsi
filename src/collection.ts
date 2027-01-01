// Was es zu sammeln gibt, wie selten es ist und was es in Zauberstaub zählt. Reine Logik, gezeichnet wird woanders.
import type { Sticker } from './stickers.ts'

export const RARITIES = ['common', 'rare', 'holo', 'legendary'] as const
export type Rarity = (typeof RARITIES)[number]

/** `chance` gilt je gezogenem Sticker. `dust` bringt ein Doppelter, `cost` kostet ein fehlender. */
export const ODDS: Record<Rarity, { chance: number; dust: number; cost: number }> = {
  common: { chance: 0.72, dust: 1, cost: 4 },
  rare: { chance: 0.2, dust: 3, cost: 12 },
  holo: { chance: 0.065, dust: 8, cost: 30 },
  legendary: { chance: 0.015, dust: 20, cost: 80 },
}
export const PACK_SIZE = 3

const many = (kind: string, ids: string) => ids.split(' ').map((id) => `${kind}-${id}`)
const list = (ids: string) => ids.split(' ')

/** Das Stickeralbum, 208 Sticker auf zehn Seiten. Die Namen stehen in der Datenbank, deshalb nie umbenennen. */
export const BOOK: Record<Rarity, string[]>[] = [
  // Bauernhof
  {
    common: many('animal', 'cow-a cow-b sheep-a sheep-b horse-a pig-a pig-b duck-a duck-b rooster-a chick-a'),
    rare: [...many('animal', 'rooster-b chick-b'), ...list('goat sunflower scarecrow barn')],
    holo: ['animal-horse-b', 'bee'],
    legendary: ['goldegg'],
  },
  // Zuhause und im Wald
  {
    common: [...many('animal', 'cat-a cat-b dog-a dog-b rabbit-a rabbit-b mouse-a frog-a frog-b owl-b'), ...list('snail hedgehog')],
    rare: [...many('animal', 'mouse-b owl-a'), ...list('squirrel raccoon ladybird')],
    holo: list('fox deer'),
    legendary: ['tapsiking'],
  },
  // Grillfest
  { common: many('grill', '1 2 3 5 7 8 9 10 12 14 15 17 18 22'), rare: many('grill', '6 13 16 20 21 23 24'), holo: many('grill', '11 19'), legendary: ['grill-4'] },
  // Süßes
  {
    common: many('bakery', '1 3 4 5 6 7 8 9 11 13 14'),
    rare: [...many('bakery', '12 15 16 17'), ...list('lolly bonbon')],
    holo: ['bakery-2', 'icecream'],
    legendary: ['bakery-10'],
  },
  // Unterwegs
  {
    common: [...many('garage', '1 2 3 4'), ...many('train', '1 2 3 4'), ...list('bus police mixer sail bike scooter skate')],
    rare: list('plane heli sub steamer tram'),
    holo: [...many('garage', '5 6'), 'train'],
    legendary: ['balloon'],
  },
  // Unter Wasser
  {
    common: [...many('puzzle', '2 3'), ...list('clownfish whale crab turtle starfish shark puffer penguin seal coral anchor')],
    rare: list('octopus dolphin ray lighthouse chest'),
    holo: list('jelly shell seahorse'),
    legendary: ['narwhal'],
  },
  // Dinos
  { common: list('trice stego bronto egg ankylo para bone palm'), rare: list('plesio hatch volcano mammoth ammonite'), holo: list('amber ptero'), legendary: ['rex'] },
  // Weltall
  {
    common: list('sun moon earth mars star alien rover scope flag satellite robot'),
    rare: list('astro ufo triclops shuttle meteor'),
    holo: list('galaxy saturn comet'),
    legendary: ['astrotapsi'],
  },
  // Märchen
  {
    common: ['puzzle-1', ...list('castle frogking toadhouse key shield gnome ghost hat wand knight')],
    rare: list('crown potion crystalball fairy mermaid'),
    holo: list('dragon phoenix gem rainbow'),
    legendary: ['unicorn'],
  },
  // Zirkus und Musik
  {
    common: ['puzzle-4', ...list('guitar drum trumpet piano maracas xylo clown balloondog balloons beachball kite')],
    rare: list('note tent gift ferris lion elephant'),
    holo: list('carousel trophy'),
    legendary: ['disco'],
  },
]

const OF = new Map(BOOK.flatMap((page) => RARITIES.flatMap((rarity) => page[rarity].map((art) => [art, rarity] as const))))
export const rarityOf = (art: string): Rarity => OF.get(art) ?? 'common'
/** Motive einer Seite, das Seltenste zuletzt */
export const pageArts = (page: number): string[] => RARITIES.flatMap((rarity) => BOOK[page]![rarity])

/** Reiner Zufall, auch Doppelte in einer Tüte. Das Seltenste kommt zuletzt heraus. */
export function drawPack(random: () => number = Math.random): string[] {
  return Array.from({ length: PACK_SIZE }, () => {
    let left = random()
    const rarity = RARITIES.find((r) => (left -= ODDS[r].chance) < 0) ?? 'common'
    const all = BOOK.flatMap((page) => page[rarity])
    return all[Math.floor(random() * all.length)]!
  }).sort((a, b) => RARITIES.indexOf(rarityOf(a)) - RARITIES.indexOf(rarityOf(b)))
}

/** `dust` über 0: in Staub verwandelt und weg. Unter 0: mit Staub freigeschaltet. */
export const isGone = (s: Sticker): boolean => (s.dust ?? 0) > 0
/** Zwei Geräte ohne Verbindung können zusammen mehr ausgeben, als da ist */
export const dustOf = (all: Sticker[]): number => Math.max(0, all.reduce((sum, s) => sum + (s.dust ?? 0), 0))
/** Was sich in Staub verwandeln lässt: Doppelte, einer bleibt immer übrig. Freigeschaltetes bringt nichts zurück. */
export function spares(all: Sticker[], art: string): Sticker[] {
  const mine = all.filter((s) => s.art === art && !isGone(s))
  const drawn = mine.filter((s) => !s.dust)
  return drawn.length === mine.length ? drawn.slice(1) : drawn
}
