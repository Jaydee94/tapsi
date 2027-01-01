// Bilder und Figuren des Puzzles. Alles in Bildmaßen, 1200 x 900.
import { animalSvg, cheeks, INK, line, tapsiFace, type AnimalId } from '../../art/animals.ts'
import { paw } from '../../art/icons.ts'
import { url } from '../../art/paper.ts'
import { shade, tint } from '../../art/shade.ts'
import { motif } from '../../art/stickers.ts'
import { cutOf, H, outlines, W, type Box } from './logic.ts'

const p = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`
const r = (x: number, y: number, w: number, h: number, fill: string, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`
const c = (x: number, y: number, radius: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}"/>`
const e = (x: number, y: number, rx: number, ry: number, fill: string) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`
/** Zeichnung und ihr Spiegelbild, für viewBox 0 0 100 100 */
const both = (body: string) => `${body}<g transform="matrix(-1 0 0 1 100 0)">${body}</g>`
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const mirror = (body: string, x: number) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${body}</g>`

/** Zeichnung für viewBox 0 0 100 100 mit der Mitte bei x, y und `size` Breite */
const at = (x: number, y: number, size: number, body: string, turn = 0, flip = false) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${((flip ? -1 : 1) * size) / 100} ${size / 100}) translate(-50 -50)">${body}</g>`
/** Tapsi mit Körper, die Füße bei y */
const stand = (x: number, y: number, h: number, body: string, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${h / 150}) translate(-50 -150)">${body}</g>`

/** Steht frei im Bild und kann deshalb allein aufwachen. `box` ist ihr Platz. */
export interface Figure {
  body: string
  box: Box
}
const figure = (body: string, x: number, y: number, w: number, h = w): Figure => ({ body, box: [x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28] })
/** Aufkleber-Motiv als Figur */
export const sticker = (id: string, x: number, y: number, size: number, turn = 0, flip = false): Figure => figure(at(x, y, size, motif(id)!, turn, flip), x, y, size)
export const animal = (id: AnimalId, x: number, y: number, size: number, variant: 'a' | 'b' = 'a'): Figure => figure(at(x, y, size, animalSvg(id, variant)), x, y, size)

// --- Drache und Tapsi

/** Derselbe Drache wie auf dem Sticker, aber mit Mimik */
export function dragon(mood: 'calm' | 'inhale' | 'sneeze' | 'joy' = 'calm', x = 960, y = 575, size = 470, turn = 0): Figure {
  const full = mood === 'inhale'
  const eyes = {
    calm: both(c(39, 28, 5.5, INK)) + c(40.8, 26.2, 1.8, '#fff') + c(62.8, 26.2, 1.8, '#fff'),
    inhale: both(c(39, 27, 7, '#fff') + c(39, 25, 4.5, INK)),
    sneeze: both(line('M34 23l9 5-9 5', 3.5)),
    joy: both(line('M33 30q6-9 12 0', 3.5)),
  }[mood]
  const mouth = { calm: line('M43 44q7 8 14 0'), joy: line('M43 44q7 8 14 0'), inhale: e(50, 46, 3.5, 4, '#6e1f33'), sneeze: `<g opacity="1">${e(50, 46, 11, 9, '#6e1f33')}${e(50, 51, 7, 4, '#ec6f7b')}</g>` }[mood]
  const belly = full
    ? shade(e(50, 72, 38, 27, '#4fb89a') + e(50, 74, 27, 20, '#f6e6a8')) + line('M28 70h44M30 80h40', 2.5, '#dcc06a')
    : shade(p('M50 46c20 0 26 16 26 28S66 94 50 94 24 88 24 74s6-28 26-28z', '#4fb89a') + p('M50 56c12 0 16 10 16 20s-6 16-16 16-16-6-16-16 4-20 16-20z', '#f6e6a8')) + line('M38 72h24M39 82h22', 2.5, '#dcc06a')
  const body = shade(both(p(full ? 'M26 58Q2 40 0 10q12 4 14 14 8-4 14 6 8 0 8 10z' : 'M26 58Q2 48 4 22q10 0 12 8 8-4 14 6 8 0 8 10z', '#2f8a7a'))) + belly +
    shade(both(p('M36 18 28 2l16 10z', '#ffc72e')) + p(full ? 'M50 10c20 0 32 10 32 23-1 14-14 21-32 21S19 47 18 33C18 20 30 10 50 10z' : 'M50 10c18 0 26 10 25 22-1 14-12 22-25 22S26 46 25 32C24 20 32 10 50 10z', '#5cc8a8') + both(e(34, 94, 11, 6, '#3f9f85'))) +
    eyes + both(c(45, 39, 1.8, INK)) + mouth + cheeks(full ? 27 : 32, full ? 73 : 68, 41, '#ffb3a0')
  return figure(at(x, y, size, body, turn), x, y, size)
}

const FUR = '#a86a3c'
const SUITS = { knight: '#8fa0bd', pirate: '#fffaef', diver: '#f6b73c', director: '#d9362e' }
/** Tapsi verkleidet, die Füße bei y. `up`: winkt mit einer Hand */
export function tapsi(role: keyof typeof SUITS, x: number, y: number, h: number, { up = false, sit = false, turn = 0 } = {}): Figure {
  const suit = SUITS[role]
  const arm = (d: string, hx: number, hy: number) => line(d, 15, tint(suit, -0.1)) + shade(c(hx, hy, 9, FUR))
  const legs = shade(both(sit ? e(28, 140, 17, 11, FUR) : e(36, 142, 15, 9, FUR)))
  const front = {
    pirate: line('M25 104h50M21 117h58M20 130h60', 6, '#d9362e'),
    knight: shade(p('M36 98h28v28q-14 12-28 0z', '#d9362e')) + `<g transform="translate(40 101) scale(.2)">${paw('#ffd546')}</g>`,
    diver: line('M50 92v46', 4, '#c98a1e') + shade(r(24, 122, 52, 9, '#2b3350', 3) + r(44, 120, 12, 13, '#fffaef', 3)),
    director: shade(p('M40 90h20l-4 46H44z', '#fffaef') + p('M50 96l-14-8v16zM50 96l14-8v16z', '#2b3350')) + c(50, 112, 2.5, '#f6b73c') + c(50, 124, 2.5, '#f6b73c'),
  }[role]
  const hat = {
    knight: shade(p('M12 44C10 14 30 4 50 4s40 10 38 40q-8-14-38-14T12 44z', '#a9b4c8') + p('M46 6Q40-14 60-16 78-14 70 2 62-6 54 6z', '#e4574c') + r(46, 4, 8, 30, '#7b889f', 2)),
    pirate: shade(p('M4 28Q10 8 32 8 50-16 68 8 90 8 96 28 74 20 50 20T4 28z', '#2b2f42')) + `<g transform="translate(39 -5) scale(.22)">${paw('#fffaef')}</g>`,
    diver: '<circle cx="50" cy="48" r="50" fill="#cfeef7" opacity=".16"/><circle cx="50" cy="48" r="50" fill="none" stroke="#c98a1e" stroke-width="7"/><circle cx="50" cy="48" r="50" fill="none" stroke="#f6b73c" stroke-width="5"/>' + line('M16 34q6-14 18-20', 5, '#ffffff') + shade(r(28, 92, 44, 10, '#f6b73c', 5)),
    director: shade(p('M30 18V-18h40v36z', '#2b2f42') + r(20, 12, 60, 10, '#3c425c', 5)) + r(30, 2, 40, 8, '#d9362e'),
  }[role]
  const body = legs + (role === 'diver' ? shade(r(70, 88, 18, 44, '#8795ab', 8)) : '') + shade(p('M20 140C16 106 30 84 50 84s34 22 30 56z', suit)) + front +
    arm('M26 104Q10 108 10 122', 10, 124) + (up ? arm('M74 104Q92 96 92 74', 92, 70) : arm('M74 104Q90 108 90 122', 90, 124)) + tapsiFace + hat
  return figure(stand(x, y, h, body, turn), x, y - h * 0.57, h * 0.72, h * 1.2)
}
/** Auf dem Drachen durch die Nacht */
export const rider = (): Figure => {
  const [beast, bear] = [dragon('joy', 950, 400, 360, -10), tapsi('knight', 922, 264, 180, { up: true, sit: true, turn: -8 })]
  return { body: beast.body + bear.body, box: [706, 26, 488, 588] }
}
/** Tapsi sucht mit dem Fernrohr das Meer ab, `right`: schaut nach rechts */
export function lookout(right: boolean): Figure {
  const scope = `<g transform="translate(748 470) rotate(-8)">${shade(r(-150, -15, 62, 30, '#f6b73c', 4) + r(-92, -12, 52, 24, '#2b3350', 4) + r(-44, -9, 48, 18, '#f6b73c', 4), 2)}</g>`
  const body = tapsi('pirate', 790, 590, 250).body + scope
  return { body: right ? mirror(body, 790) : body, box: [560, 290, 460, 314] }
}
export const conductor = (): Figure => ({
  body: at(590, 420, 400, motif('octopus')!) + line('M450 490Q380 470 330 360M730 490Q800 470 850 370', 34, '#b0508e') + line('M330 360L290 250M850 370L890 260', 9, '#fffaef'),
  box: [256, 206, 668, 428],
})

// --- Kulissen

const cloud = (x: number, y: number, s: number, fill = '#fffaef') => `<g transform="translate(${x} ${y}) scale(${s})">${shade(p('M-70 34q-26-34 12-46 2-40 48-34 30-36 66-4 40-6 42 34 14 30-18 50z', fill), 2)}</g>`
const tree = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">${shade(r(-9, 10, 18, 54, '#8a5a37') + p('M0-96L52-10H-52Z', '#2c7d62') + p('M0-54L64 36H-64Z', '#3b9270'), 1.6)}</g>`
const petals = (fill: string) => range(5).map((i) => `<circle cx="0" cy="-9" r="8" transform="rotate(${i * 72})" fill="${fill}"/>`).join('') + c(0, 0, 5.5, '#fbd34d')
const flower = (x: number, y: number, fill: string) => `<g transform="translate(${x} ${y}) scale(1.5)">${line('M0 6v22', 4, '#3b8a4f')}${shade(petals(fill))}</g>`
const bird = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">${line('M-26-8q14-12 26 6 12-18 26-6', 7, '#2b3350')}</g>`
const flag = (x: number, y: number, fill: string, left = false) => line(`M${x} ${y}v-58`, 6, '#8a5a37') + shade(p(left ? `M${x - 3} ${y - 58}l-58 17 58 19z` : `M${x + 3} ${y - 58}l58 17-58 19z`, fill), 2)
const arch = (x: number, y: number, w: number, h: number, fill: string) => p(`M${x} ${y + h}V${y + w / 2}q0-${w / 2} ${w / 2}-${w / 2}t${w / 2} ${w / 2}V${y + h}z`, fill)
const many = (list: [id: string, x: number, y: number, size: number, turn?: number, flip?: boolean][]) => list.map(([id, x, y, size, turn, flip]) => at(x, y, size, motif(id)!, turn, flip)).join('')

/** Sterne am Nachthimmel, sie winken beim Nachtflug */
export const NIGHT_STARS = [[250, 60], [420, 70], [700, 60], [830, 180], [1000, 60], [60, 300], [690, 190]] as const

export function castle(night = false): string {
  const tower = (x: number, w: number, top: number, fill: string) =>
    r(x, top, w, 690 - top, fill, 2) + r(x - 10, top - 12, w + 20, 30, tint(fill, -0.08), 4) + p(`M${x - 22} ${top - 6}L${x + w / 2} ${top - 150}L${x + w + 22} ${top - 6}z`, '#e4577c')
  const [puffs, dark, light] = [night ? '#8b8cc0' : '#fffaef', night ? '#ffe08a' : '#5f4580', '#ffe08a']
  const stones = [[275, 470], [320, 540], [268, 600], [420, 470], [470, 510], [610, 470], [650, 560], [400, 570], [700, 500], [740, 570], [700, 640], [515, 350], [565, 390], [300, 640]]
  return `<rect width="1200" height="900" fill="${night ? '#4a4a86' : '#8fd3de'}"/>` +
    (night ? many([['moon', 110, 120, 190]]) : many([['sun', 115, 115, 210]]) + bird(390, 80, 1) + bird(450, 130, 0.7) + bird(905, 215, 0.9) + bird(1010, 290, 0.7)) +
    cloud(250, 215, 0.8, puffs) + cloud(800, 95, 0.95, puffs) + cloud(60, 330, 0.7, puffs) +
    shade(p('M-50 560Q200 400 500 500T1250 440V950H-50z', night ? '#3f6f6c' : '#a9cf6b'), 3) + tree(1080, 385, 0.95) + tree(1160, 420, 0.7) + tree(60, 470, 0.9) + tree(215, 480, 0.75) +
    flag(320, 168, '#f6b73c', true) + flag(560, 60, '#f0604a') + flag(742, 200, '#35a1a8') +
    shade(tower(500, 120, 200, '#c9b2dc'), 3) +
    shade(r(330, 430, 420, 260, '#d3c0e4', 2) + range(6).map((i) => r(385 + i * 52, 404, 32, 36, '#d3c0e4', 2)).join(''), 3) +
    shade(tower(255, 126, 306, '#b9a0d0') + tower(682, 120, 338, '#b9a0d0'), 3) +
    stones.map(([x, y]) => `<rect x="${x}" y="${y}" width="34" height="14" rx="5" fill="#8f7bb0" opacity=".45"/>`).join('') +
    shade(arch(272, 318, 92, 104, dark) + arch(514, 208, 92, 104, dark) + arch(702, 380, 80, 96, light) + arch(405, 490, 50, 74, light) + arch(640, 490, 50, 74, light), 2.5) +
    line('M742 380v96M702 424h80', 5, '#c98a4b') + line('M430 490v74M405 524h50M665 490v74M640 524h50', 4, '#c98a4b') +
    shade(arch(482, 530, 130, 170, '#7b4a27'), 3) + line('M515 560v130M547 535v155M580 560v130', 5, '#5a3318') + c(592, 625, 7, '#f6b73c') +
    shade(p('M-50 740Q180 640 480 690T1250 670V950H-50z', night ? '#2f5a52' : '#4fa36b'), 3) +
    shade(p('M490 692h114q10 60 70 90H420q62-30 70-90z', '#e6c48a'), 2) + shade(e(560, 842, 220, 66, '#3f9fd0') + e(545, 836, 160, 42, '#6cc3e6'), 3) +
    many([['toadhouse', 300, 800, 175], ['goldegg', 1120, 830, 130]]) +
    flower(50, 800, '#e4574c') + flower(140, 845, '#ffffff') + flower(205, 760, '#a75cc4') + flower(420, 745, '#f6b73c') + flower(715, 735, '#e4574c') + flower(760, 850, '#ffffff') + flower(850, 860, '#f6b73c') + flower(980, 855, '#a75cc4')
}

const wave = (y: number, fill: string, odd = 0) => p(`M-60 ${y}${range(9).map((i) => `q40 ${i % 2 === odd ? -34 : 20} 150 0`).join('')}V960H-60z`, fill)
/** Alles vor dem Schiff. Liegt in der Vorstellung noch einmal davor, damit Wal und Krake dahinter auftauchen. */
const surf = shade(wave(700, '#3f9fd8', 1), 3) + shade(wave(770, '#2f86b8'), 3) + shade(p('M-40 880Q20 740 150 750T400 900z', '#f2d596'), 3) +
  many([['chest', 125, 770, 180], ['palm', 55, 590, 230], ['starfish', 420, 850, 84, 12], ['clownfish', 760, 840, 120], ['turtle', 925, 845, 120], ['puffer', 1120, 845, 110]])
function ship(): string {
  const sail = (x: number, y: number, w: number, h: number, fill: string) => p(`M${x} ${y}h${w}q-26 ${h / 2} 0 ${h}H${x}q26-${h / 2} 0-${h}z`, fill)
  return `<rect width="1200" height="900" fill="#a5dbe6"/>${many([['sun', 115, 115, 205]])}${cloud(300, 90, 0.8) + cloud(900, 90, 1) + cloud(1130, 230, 0.6) + cloud(90, 320, 0.7)}` + bird(660, 110, 0.9) + bird(730, 160, 0.7) + bird(960, 290, 0.8) +
    many([['lighthouse', 1095, 400, 260]]) + shade(wave(520, '#58b1dc'), 3) +
    line('M500 560V60M720 560V220', 16, '#8a5a37') + line('M500 130L280 470M500 130L720 250M720 230L890 520', 5, '#8a5a37') +
    shade(r(435, 118, 130, 44, '#c98a4b', 8), 3) + shade(sail(370, 190, 260, 130, '#fffaef') + sail(350, 335, 300, 150, '#f0604a') + sail(640, 250, 170, 90, '#fffaef'), 3) + `<g transform="translate(452 205)">${paw('#2b3350')}</g>` +
    line('M372 384q120 26 256 0M366 430q130 26 268 0', 16, '#fffaef') + shade(p('M503 62h-90l22-24-22-22h90z', '#2b2f42'), 2) +
    shade(p('M150 480h90v80h690l60-50q0 150-120 200H300Q170 690 150 480z', '#b06a35') + p('M150 480h90v34h-88zM240 560h690l-14 30H236z', '#f6b73c'), 3) + line('M200 625h720M232 668h640', 6, '#8a4f24') +
    shade([360, 500, 640, 780].map((x) => c(x, 642, 30, '#f6b73c') + c(x, 642, 19, '#2b3350')).join(''), 2) + many([['star', 930, 505, 80, 10], ['anchor', 215, 640, 90]]) + surf
}

function sea(): string {
  const bubble = ([x, y, radius]: number[]) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="#dff5fb" opacity=".55"/><circle cx="${x! - radius! / 3}" cy="${y! - radius! / 3}" r="${radius! / 4}" fill="#fff"/>`
  const weed = (x: number, y: number, h: number, fill: string) => [22, 18].map((width, i) => line(`M${x} ${y - i * 4}q-26-${h / 4} 0-${h / 2}t0-${h / 2}`, width, i ? fill : tint(fill, -0.25))).join('')
  return `<rect width="1200" height="900" fill="#6cc6e0"/>${shade(p('M-50 150q160-60 320 0t320 0 320 0 340 0V950H-50z', '#4fb0d6') + p('M-50 360q200-70 400 0t400 0 500 0V950H-50z', '#3b94c4'), 3)}` +
    many([['sub', 150, 130, 220], ['ray', 700, 110, 190, -8], ['dolphin', 1050, 130, 210]]) +
    shade(p('M-50 560Q120 470 260 600T560 690 900 640 1250 590V950H-50z', '#2f7dad'), 3) + weed(60, 760, 230, '#4fa36b') + weed(115, 770, 160, '#7cc26b') + weed(800, 760, 190, '#4fa36b') + weed(850, 770, 130, '#7cc26b') + weed(1165, 760, 260, '#4fa36b') +
    shade(p('M-50 790Q150 710 420 760T860 750 1250 740V950H-50z', '#f2d596'), 3) +
    many([['coral', 470, 700, 190], ['drum', 700, 740, 190], ['shell', 90, 830, 160], ['starfish', 270, 830, 120, -10], ['xylo', 470, 845, 120], ['chest', 880, 830, 150], ['turtle', 1110, 835, 130], ['seahorse', 90, 590, 170], ['maracas', 780, 540, 120], ['trumpet', 330, 430, 110, -12]]) +
    [[560, 130, 18], [590, 80, 12], [820, 190, 14], [240, 260, 16], [60, 290, 20], [1000, 300, 16], [1140, 350, 22], [960, 420, 12], [440, 560, 14], [30, 430, 12], [1165, 250, 12], [780, 380, 16]].map(bubble).join('')
}

function circus(): string {
  const podium = (x: number, y: number, w: number, fill: string) => p(`M${x - w / 2} ${y}h${w}l${w * 0.14} 90h-${w * 1.28}z`, fill) + e(x, y, w / 2, 14, tint(fill, 0.35))
  return `<rect width="1200" height="900" fill="#7b2f4f"/>${range(12).map((i) => r(i * 100, 0, 50, 900, '#8c3a5c')).join('')}` +
    range(13).map((i) => p(`M600-260L${-360 + i * 160} 310h160z`, i % 2 ? '#fffaef' : '#e0483e')).join('') + shade(range(12).map((i) => p(`M${i * 100} 290h100v40a50 40 0 0 1-100 0z`, i % 2 ? '#f6b73c' : '#35a1a8')).join(''), 3) +
    many([['disco', 600, 75, 170], ['balloons', 110, 150, 190], ['balloondog', 1085, 150, 200], ['star', 330, 150, 130, -10], ['kite', 860, 150, 130]]) +
    line('M500 0V296M720 0V296', 6, '#f6e6c8') + shade(r(480, 290, 260, 16, '#c98a4b', 8), 2) +
    shade(p('M-50 720Q600 560 1250 720V950H-50z', '#e6a95c') + p('M-50 800Q600 660 1250 800V950H-50z', '#f2c77d'), 3) +
    shade(podium(215, 600, 200, '#4a7fc4') + podium(985, 610, 230, '#4fa36b'), 3) +
    many([['star', 215, 650, 54], ['star', 985, 662, 54], ['carousel', 420, 480, 150], ['ferris', 795, 490, 150], ['hat', 800, 740, 175], ['drum', 95, 800, 160], ['beachball', 240, 815, 130], ['seal', 1105, 800, 170, 0, true], ['trumpet', 950, 825, 130], ['trophy', 600, 830, 110]]) +
    shade(range(9).map((i) => r(i * 140 - 20, 866, 130, 60, i % 2 ? '#fffaef' : '#e0483e', 10)).join(''), 3)
}

// --- Die vier Bilder

export interface Picture {
  name: string
  back: string
  /** Vordergrund, hinter dem in der Vorstellung etwas auftauchen kann */
  front?: string
  figures: Record<string, Figure>
}
/** Neue Bilder hinten anfügen: Sterne, Sticker und Vorstellungen hängen an der Stelle in der Liste. */
export const PICTURES: Picture[] = [
  {
    name: 'Drachenburg',
    back: castle(),
    figures: {
      dragon: dragon(), tapsi: tapsi('knight', 130, 730, 300), cat: animal('cat', 318, 372, 92), owl: animal('owl', 560, 262, 92),
      frog: sticker('frogking', 560, 800, 150), balloon: sticker('balloon', 1085, 135, 230),
    },
  },
  {
    name: 'Piratenschiff',
    back: ship(),
    front: surf,
    figures: {
      tapsi: tapsi('pirate', 790, 590, 250), whale: sticker('whale', 1055, 675, 300), mouse: animal('mouse', 500, 92, 96), cat: animal('cat', 330, 500, 120, 'b'),
      dolphin: sticker('dolphin', 560, 800, 190), crab: sticker('crab', 290, 830, 120),
    },
  },
  {
    name: 'Unterwasserwelt',
    back: sea(),
    figures: {
      octopus: sticker('octopus', 590, 420, 400), tapsi: tapsi('diver', 1030, 720, 310), clownfish: sticker('clownfish', 190, 400, 190, 0, true),
      crab: sticker('crab', 300, 640, 190), puffer: sticker('puffer', 905, 290, 150), jelly: sticker('jelly', 390, 170, 170),
    },
  },
  {
    name: 'Zirkus',
    back: circus(),
    figures: {
      tapsi: tapsi('director', 600, 760, 310, { up: true }), lion: sticker('lion', 215, 500, 250), elephant: sticker('elephant', 985, 500, 260),
      clown: sticker('clown', 400, 745, 180), cat: animal('cat', 610, 245, 110), mouse: animal('mouse', 985, 352, 90),
    },
  },
]

/** Eigenes Bild statt vieler hundert Formen in der Seite. Mimik zum Umschalten geht darin nicht. */
export const asImage = (body: string, [x, y, w, h]: Box = [0, 0, W, H]): string =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${body}</svg>`)}`

/** Dieselbe Figur mit geschlossenen Augen: Jede Pupille wird samt Papierschatten zum Lid, ihr Lichtpunkt fällt weg. */
export const asleep = (body: string): string =>
  body.replace(/(?:<circle[^>]* transform="translate\([^>]*\/>)*<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill=['"](#3b2a24|#fff)['"]\/>/g, (all, x: string, y: string, radius: string, fill: string) => {
    const size = Number(radius)
    if (fill === '#fff') return size < 3.2 ? '' : all
    return size < 3.2 ? all : line(`M${Number(x) - size - 1} ${y}q${size + 1} ${size + 1} ${2 * size + 2} 0`)
  })

/** Foto mit Papierrand für Kachel und Sticker */
export const postcard = ({ back, figures }: Picture): string =>
  `<svg viewBox="0 0 120 92" aria-hidden="true"><rect width="120" height="92" rx="6" fill="#fffaef"/><image x="4" y="4" width="112" height="84" href="${asImage(back + Object.values(figures).map((f) => f.body).join(''))}"/></svg>`

// --- Requisiten der Vorstellungen

const bear = (x: number, y: number) => `<g transform="translate(${x} ${y}) scale(.3)">${paw('#8a4f24')}</g>`
/** Beide Hälften haben denselben Kasten, sonst drehen sie sich um verschiedene Punkte. `open`: man sieht das Gold darin */
const CHEST: Box = [406, 420, 368, 300]
export const lid = (open = false): Figure => ({
  body: at(590, 560, 330, (open ? shade(p('M10 46h80v24H10z', '#4a2b12') + p('M14 66q4-14 14-9 4-10 14-4 8-8 16 0 10-6 14 4 10-4 14 9z', '#ffd546')) : '') + shade(p('M8 50Q8 16 32 14h36q24 2 24 36z', '#b9743a') + r(20, 15, 10, 35, '#6b3f1c') + r(70, 15, 10, 35, '#6b3f1c'))),
  box: CHEST,
})
export const chest = (): Figure => ({ body: at(590, 560, 330, shade(p('M10 50h80v38q0 4-4 4H14q-4 0-4-4z', '#a0622f') + r(22, 50, 8, 42, '#6b3f1c') + r(70, 50, 8, 42, '#6b3f1c') + r(42, 46, 16, 22, '#ffc72e', 4)) + c(50, 56, 3.5, INK) + line('M50 57v5')), box: CHEST })
/** Was in der Schatztruhe sitzt */
export const TREASURES: Figure[] = [
  animal('duck', 590, 560, 190),
  figure(at(590, 560, 190, shade(p('M22 34h56q12 10 12 26v22q0 12-12 12H22q-12 0-12-12V60q0-16 12-26z', '#f6a623') + r(18, 20, 64, 16, '#c98a4b', 5) + r(24, 52, 52, 30, '#fffaef', 4)) + bear(35, 52)), 590, 560, 190),
  figure(at(590, 560, 190, shade(p('M18 10h28v44l20 16q8 14-10 18-12 2-20-6L18 66z', '#e4574c') + p('M54 4h26v44l14 14q8 14-8 18-12 2-20-6L54 60z', '#35a1a8')) + line('M19 24h26M19 40h26M55 18h24M55 34h24', 6, '#fffaef')), 590, 560, 190),
]
const [HX, HY] = [600, 690]
const HAT: Box = [HX - 230, HY - 145, 460, 265]
/** Großer Zylinder in zwei Teilen: Dazwischen kommt heraus, was darin steckt. */
export const hatBack = (): Figure => ({ body: shade(e(HX, HY - 90, 215, 44, '#3c425c') + e(HX, HY - 92, 150, 26, '#14182a'), 3), box: HAT })
export const hatFront = (): Figure => ({ body: shade(p(`M${HX - 150} ${HY - 90}q150 52 300 0l24 180q-174 50-348 0z`, '#2b2f42') + p(`M${HX - 155} ${HY - 52}q155 50 310 0l7 46q-162 52-324 0z`, '#e4574c') + p(`M${HX - 215} ${HY - 90}q0 44 215 44t215-44q-40 26-215 26t-215-26z`, '#3c425c'), 3), box: HAT })
export const butterfly = (): Figure => figure(`<g transform="translate(600 100) scale(1.7) rotate(-10)">${shade(`<g class="wings" fill="#ff9fc0"><ellipse cx="-13" cy="-8" rx="13" ry="16"/><ellipse cx="13" cy="-8" rx="13" ry="16"/><circle cx="-9" cy="11" r="9"/><circle cx="9" cy="11" r="9"/></g>`)}<rect x="-2.500" y="-14" width="5" height="32" rx="2.500" fill="#3b2a24"/></g>`, 600, 100, 90)
export const soapBubble = (x: number, y: number, radius: number): Figure =>
  figure(`<circle cx="${x}" cy="${y}" r="${radius}" fill="#dff5fb" opacity=".22"/><circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="#e9fbff" stroke-width="6" opacity=".9"/>${line(`M${x - radius * 0.68} ${y - radius * 0.3}q${radius * 0.16}-${radius * 0.3} ${radius * 0.42}-${radius * 0.42}`, 9, '#ffffff')}`, x, y, radius * 2)
/** Lichtkegel der Diskokugel, hängt bei 600, 90 */
export const beam = (fill: string): Figure => ({ body: `<path d="M600 90L470 1000H730z" fill="${fill}" opacity=".3"/>`, box: [470, 90, 260, 910] })

/** Was der Drache niest: jedes Mal etwas anderes */
const bit = (body: string) => `<svg viewBox="-20 -20 40 40" aria-hidden="true">${body}</svg>`
export const SNEEZES: string[][] = [
  ['#f0604a', '#f6b73c', '#4fa36b', '#35a1a8', '#7b4b94', '#fffaef'].map((fill) => bit(r(-12, -9, 24, 18, fill, 3))),
  [14, 10, 18].map((size) => bit(`<circle r="${size}" fill="#e9fbff" opacity=".7"/><circle cx="${-size / 3}" cy="${-size / 3}" r="${size / 4}" fill="#fff"/>`)),
  ['#e4574c', '#a75cc4', '#ffffff', '#ff9fc0'].map((fill) => bit(shade(petals(fill)))),
]
export const DROPS = [bit(p('M0-16q14 18 0 28-14-10 0-28z', '#3f9fd8')), bit(p('M0-12q10 14 0 22-10-8 0-22z', '#8fd3ee'))]

// --- Theater

/** Bühnenboden vor dem Vorhang, auf dem Brett und Ablage stehen */
export const floor = `<svg viewBox="0 0 1080 810" preserveAspectRatio="none" aria-hidden="true">${range(18).map((i) => r(i * 60, -10, 61, 740, i % 2 ? '#7d3049' : '#88374f')).join('')}${shade(r(-10, 732, 1100, 100, '#c98a4b'), 3)}${[766, 796].map((y) => r(0, y, 1080, 4, '#a66d35')).join('')}</svg>`
/** Bogen der Schabracke und Girlande der Loge, als Kachel nebeneinander */
export const VALANCE = url(240, 90, shade([0, 1].map((i) => p(`M${i * 120} -60h120v100a60 38 0 0 1-120 0z`, '#f6b73c')).join('') + [0, 1].map((i) => p(`M${i * 120} -60h120v88a60 38 0 0 1-120 0z`, i ? '#c23b3f' : '#d0484a')).join(''), 2.4))
export const LODGE = url(120, 70, `${r(0, 0, 120, 70, '#7b2f4f')}${r(0, 0, 120, 20, '#d9962a')}${r(0, 0, 120, 15, '#f6b73c')}<path d="M10 34q50 34 100 0" fill="none" stroke="#f6b73c" stroke-width="5"/>`)

/** Spielbild: drei Teile liegen, das vierte schwebt noch darüber */
const PIECES = outlines(cutOf([2, 2]))
export const icon = `<svg viewBox="0 0 120 104" aria-hidden="true"><g transform="translate(6 16) scale(.084)">${shade(['#fffaef', '#35a1a8', '#4fa36b'].map((fill, i) => p(PIECES[i]!, fill)).join(''), 11)}<g transform="translate(330 -10) scale(5)">${tapsiFace}</g><g transform="translate(70 30) rotate(9 900 675)">${shade(p(PIECES[3]!, '#f0604a'), 11)}</g></g></svg>`
