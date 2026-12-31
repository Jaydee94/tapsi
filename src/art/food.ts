// Essen, Gewürze und Soßen, viewBox 0 0 100 100. Alles unterscheidet sich auch ohne Farbe an Form oder Muster.
import { shade } from './shade.ts'

const FOODS = {
  corn: {
    name: 'Mais',
    svg: `<g transform="rotate(-22 50 50)"><path d="M34 50C24 30 8 30 3 34c4 4 2 10-1 16 3 6 5 12 1 16 5 4 21 4 31-16z" fill="#5fae4a"/>
      <ellipse cx="57" cy="50" rx="39" ry="18" fill="#f2b90f"/><g fill="#ffdc52">${[26, 36, 46, 56, 66, 76, 86]
        .map((x, i) => [39, 50, 61].map((y) => (Math.abs(i - 3) === 3 && y !== 50 ? '' : `<circle cx="${x + 1}" cy="${y}" r="5.600"/>`)).join(''))
        .join('')}</g></g>`,
  },
  cheese: {
    name: 'Käse',
    svg: `<path d="M8 56 66 20c14 4 25 18 26 36z" fill="#ffdf73"/><path d="M8 56h84v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#f7bd36"/>
      <g fill="#d98f12"><circle cx="28" cy="70" r="7"/><circle cx="54" cy="66" r="5"/><circle cx="74" cy="73" r="8"/><ellipse cx="62" cy="40" rx="8" ry="5"/></g>`,
  },
  pepper: {
    name: 'Paprika',
    svg: `<path d="M50 28c-8-8-36-8-38 18-2 24 14 44 26 44 6 0 8-3 12-3s6 3 12 3c12 0 28-20 26-44-2-26-30-26-38-18z" fill="#e8402f"/>
      <path d="M50 30c-9 14-9 38 0 56 9-18 9-42 0-56z" fill="#f4604c"/><path d="M34 27q16-12 32 0-8 8-16 5-8 3-16-5z" fill="#4c9a3c"/><rect x="45" y="6" width="10" height="22" rx="5" fill="#4c9a3c" transform="rotate(12 50 17)"/>`,
  },
  mushroom: {
    name: 'Pilz',
    svg: `<path d="M36 50h28c-2 14 2 24 6 32 2 6-4 9-20 9s-22-3-20-9c4-8 8-18 6-32z" fill="#f7e8cf"/>
      <path d="M6 52C6 26 26 10 50 10s44 16 44 42c0 6-6 8-12 8H18c-6 0-12-2-12-8z" fill="#b9794a"/><g fill="#f7e8cf"><circle cx="32" cy="34" r="7"/><circle cx="56" cy="24" r="6"/><circle cx="72" cy="42" r="8"/></g>`,
  },
  fish: {
    name: 'Fisch',
    svg: `<path d="M70 50 95 26c3 14 3 34 0 48z" fill="#3f8fc4"/><path d="M38 28q16-20 28 2z" fill="#3f8fc4"/><ellipse cx="42" cy="51" rx="37" ry="24" fill="#6dbbe6"/>
      <path d="M40 58q14 2 16 14-14 2-18-6z" fill="#3f8fc4"/><circle cx="20" cy="46" r="5" fill="#fff"/><circle cx="19" cy="46" r="3" fill="#3b2a24"/><path d="M31 38q8 13 0 26" fill="none" stroke="#3f8fc4" stroke-width="3" stroke-linecap="round"/>`,
  },
  sausage: {
    name: 'Würstchen',
    svg: `<g transform="rotate(-24 50 50)"><circle cx="5" cy="50" r="5" fill="#a8482a"/><circle cx="95" cy="50" r="5" fill="#a8482a"/><rect x="7" y="33" width="86" height="34" rx="17" fill="#d0663d"/></g>`,
  },
  tomato: {
    name: 'Tomate',
    svg: `<ellipse cx="50" cy="56" rx="41" ry="36" fill="#ea3d34"/><path d="M50 26 30 18l8 14-14 8 18-1 8 13 8-13 18 1-14-8 8-14z" fill="#4c9a3c"/><rect x="46" y="8" width="8" height="20" rx="4" fill="#4c9a3c"/>`,
  },
  patty: {
    name: 'Bratling',
    svg: `<ellipse cx="50" cy="56" rx="43" ry="36" fill="#6b3a22"/><ellipse cx="50" cy="48" rx="43" ry="36" fill="#a5603c"/>
      <g fill="#7f4529"><circle cx="30" cy="40" r="4"/><circle cx="50" cy="28" r="3"/><circle cx="68" cy="44" r="5"/><circle cx="44" cy="58" r="4"/><circle cx="62" cy="66" r="3"/></g>`,
  },
  dough: {
    name: 'Pizzateig',
    svg: `<circle cx="50" cy="53" r="46" fill="#b9793a"/><circle cx="50" cy="49" r="46" fill="#e5ad66"/><circle cx="50" cy="49" r="37" fill="#fae6bd"/>`,
  },
  bread: {
    name: 'Brot',
    svg: `<path d="M12 42C2 28 14 12 50 12s48 16 38 30v40a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z" fill="#c98240"/><path d="M20 42c-8-12 4-22 30-22s38 10 30 22v35a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z" fill="#f8dfae"/>`,
  },
  tortilla: {
    name: 'Taco-Fladen',
    svg: `<ellipse cx="50" cy="56" rx="46" ry="38" fill="#b9862f"/><ellipse cx="50" cy="51" rx="46" ry="38" fill="#f5cf6d"/>
      <g fill="#c98a35"><circle cx="30" cy="42" r="4"/><circle cx="56" cy="30" r="3"/><circle cx="70" cy="52" r="5"/><circle cx="42" cy="66" r="4"/><circle cx="60" cy="72" r="3"/><circle cx="20" cy="58" r="3"/></g>`,
  },
  bun: {
    name: 'Hotdog-Brötchen',
    svg: `<g transform="rotate(-24 50 50)"><rect x="3" y="18" width="94" height="66" rx="33" fill="#b06f2e"/><rect x="3" y="15" width="94" height="66" rx="33" fill="#dc9a4c"/><rect x="12" y="31" width="76" height="34" rx="17" fill="#fae6bd"/></g>`,
  },
  bunBottom: {
    name: 'Brötchen unten',
    svg: `<path d="M8 44h84v14a24 24 0 0 1-24 24H32A24 24 0 0 1 8 58z" fill="#dc9a4c"/><ellipse cx="50" cy="44" rx="42" ry="13" fill="#fae6bd"/>`,
  },
  bunTop: {
    name: 'Brötchen oben',
    svg: `<path d="M8 66C8 34 26 18 50 18s42 16 42 48c0 8-6 12-14 12H22c-8 0-14-4-14-12z" fill="#dc9a4c"/>
      <g fill="#fdf3d8"><ellipse cx="34" cy="38" rx="5" ry="3"/><ellipse cx="52" cy="28" rx="5" ry="3"/><ellipse cx="68" cy="40" rx="5" ry="3"/><ellipse cx="50" cy="46" rx="5" ry="3"/><ellipse cx="26" cy="54" rx="5" ry="3"/><ellipse cx="74" cy="56" rx="5" ry="3"/></g>`,
  },
}

type Item = { name: string; svg: string }
const MORE_FOODS = {
  onion: {
    name: 'Zwiebel',
    svg: `<ellipse cx="50" cy="54" rx="44" ry="37" fill="#b46bc0"/><ellipse cx="50" cy="50" rx="39" ry="32" fill="#f8eefa"/><g fill="none" stroke="#c58fd0" stroke-width="5"><ellipse cx="50" cy="50" rx="28" ry="22"/><ellipse cx="50" cy="50" rx="15" ry="11"/></g>`,
  },
  salad: {
    name: 'Salat',
    svg: `<path d="M50 94C36 88 30 90 24 80 10 78 8 66 12 58 2 48 8 36 18 34 20 20 32 14 42 18 50 6 66 8 70 18 84 16 92 30 86 40 96 50 92 64 82 66 80 80 68 86 58 84z" fill="#6cc04a"/>
      <path d="M52 88Q46 56 58 24M50 66 28 52M51 54 76 42M50 76l22-10" fill="none" stroke="#c9ec9c" stroke-width="5" stroke-linecap="round"/>`,
  },
  zucchini: {
    name: 'Zucchini',
    svg: `<ellipse cx="50" cy="56" rx="43" ry="37" fill="#2f7a34"/><ellipse cx="50" cy="50" rx="38" ry="32" fill="#e2f0b0"/><g fill="#a9c766">${[0, 60, 120, 180, 240, 300]
      .map((a) => `<ellipse cx="50" cy="32" rx="3.500" ry="7" transform="rotate(${a} 50 50)"/>`)
      .join('')}</g>`,
  },
  pineapple: {
    name: 'Ananas',
    svg: `<path fill-rule="evenodd" d="M50 10l12 5 13 2 6 12 9 10-1 13 2 13-10 9-6 12-13 1-12 6-12-6-13-1-6-12-10-9 2-13-1-13 9-10 6-12 13-2zM50 38a14 13 0 1 0 0 26 14 13 0 0 0 0-26z" fill="#ffcf33"/>
      <path d="M50 18v14M74 30 62 41M80 56 66 54M66 78l-7-12M34 78l7-12M20 56l14-2M26 30l12 11" stroke="#e09a12" stroke-width="4" stroke-linecap="round"/>`,
  },
  banana: {
    name: 'Banane',
    svg: `<path d="M14 22c-4 40 20 68 60 66 12 0 18-8 14-14C58 76 38 56 32 20c-4-8-16-6-18 2z" fill="#ffd93b"/><path d="M22 28c4 30 24 50 56 50" fill="none" stroke="#e5ac18" stroke-width="4" stroke-linecap="round"/><path d="M14 24l2-14h12l4 12z" fill="#7a5a28"/><circle cx="86" cy="80" r="6" fill="#7a5a28"/>`,
  },
  marshmallow: {
    name: 'Marshmallow',
    svg: `<path d="M18 30v42c0 24 64 24 64 0V30z" fill="#ffd9e6"/><ellipse cx="50" cy="30" rx="32" ry="17" fill="#fff4f8"/>`,
  },
  berry: {
    name: 'Erdbeere',
    svg: `<path d="M50 94C24 80 10 56 18 38q32-18 64 0c8 18-6 42-32 56z" fill="#ee3b4b"/><path d="M50 40 28 44l8-16-14-8 20-2 8-14 8 14 20 2-14 8 8 16z" fill="#4c9a3c"/><g fill="#ffe08a"><ellipse cx="36" cy="54" rx="2.500" ry="4"/><ellipse cx="50" cy="60" rx="2.500" ry="4"/><ellipse cx="64" cy="54" rx="2.500" ry="4"/><ellipse cx="43" cy="74" rx="2.500" ry="4"/><ellipse cx="58" cy="74" rx="2.500" ry="4"/></g>`,
  },
  potato: {
    name: 'Kartoffel',
    svg: `<path d="M10 58C6 34 28 16 52 20s44 16 40 42-28 28-48 26S12 78 10 58z" fill="#c9924a"/><g fill="#8f5f28"><ellipse cx="32" cy="46" rx="4" ry="2.500"/><ellipse cx="60" cy="38" rx="4" ry="2.500"/><ellipse cx="72" cy="62" rx="4" ry="2.500"/><ellipse cx="42" cy="70" rx="4" ry="2.500"/></g>`,
  },
  cookie: {
    name: 'Keks unten',
    svg: `<rect x="10" y="22" width="80" height="66" rx="10" fill="#a86f34"/><rect x="10" y="14" width="80" height="66" rx="10" fill="#e0a558"/><g fill="#a86f34"><circle cx="30" cy="34" r="4"/><circle cx="50" cy="34" r="4"/><circle cx="70" cy="34" r="4"/><circle cx="30" cy="60" r="4"/><circle cx="50" cy="60" r="4"/><circle cx="70" cy="60" r="4"/></g>`,
  },
  cookieTop: {
    name: 'Keks oben',
    svg: `<ellipse cx="50" cy="58" rx="42" ry="34" fill="#a86f34"/><ellipse cx="50" cy="48" rx="42" ry="34" fill="#e0a558"/><path d="M50 32c6-9 20-4 16 8-3 9-10 13-16 19-6-6-13-10-16-19-4-12 10-17 16-8z" fill="#a86f34"/>`,
  },
  breadTop: {
    name: 'Brot oben',
    svg: `<path d="M12 44C2 30 14 14 50 14s48 16 38 30v38a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z" fill="#c98240"/><path d="M30 40l12 8M52 34l12 8M34 62l12 8M58 58l12 8" stroke="#f8dfae" stroke-width="6" stroke-linecap="round"/>`,
  },
} satisfies Record<string, Item>

const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const LEAF = 'M0-7q7 7 0 14-7-7 0-14z'
const SPOTS = [[30, 40, 20], [44, 34, 80], [60, 38, 140], [70, 50, 40], [36, 54, 100], [52, 50, 10], [62, 62, 70], [44, 66, 130]]
const scatter = (d: string, fill: string, stroke: string) =>
  SPOTS.map(([x, y, turn]) => `<path d="${d}" transform="translate(${x} ${y}) rotate(${turn})" fill="${fill}" stroke="${stroke}" stroke-width="1.200"/>`).join('')
const chili = `<path d="M34 34c-2 24 12 40 36 38-14-6-20-18-22-38z" fill="#e2341d"/><path d="M33 35q8-6 16 0" fill="none" stroke="#3f8a34" stroke-width="6" stroke-linecap="round"/>`
const shaker = (body: string, sign: string) =>
  `<path d="M26 34h48l6 52a8 8 0 0 1-8 9H28a8 8 0 0 1-8-9z" fill="${body}"/><path d="M26 34c0-18 10-28 24-28s24 10 24 28z" fill="#b8c0cc"/>
  <g fill="#3b2a24"><circle cx="40" cy="20" r="2.500"/><circle cx="50" cy="16" r="2.500"/><circle cx="60" cy="20" r="2.500"/></g>${sign}`

const SPICES = {
  salt: {
    name: 'Salz',
    svg: shaker('#eef3fa', `<g fill="#ffffff" stroke="#7d8ca3" stroke-width="2.500"><rect x="33" y="50" width="13" height="13"/><rect x="54" y="54" width="13" height="13"/><rect x="42" y="72" width="13" height="13"/></g>`),
    top: scatter('M-3-3h6v6h-6z', '#fff', '#7d8ca3'),
  },
  herbs: {
    name: 'Kräuter',
    svg: shaker('#fdf3d8', `<path d="M50 88V60" stroke="#2f7a34" stroke-width="4"/><path d="M50 66C30 66 30 48 32 44c12 0 18 8 18 22zM50 74c18 0 20-14 18-20-12 0-18 8-18 20z" fill="#4fae5b"/>`),
    top: scatter(LEAF, '#4fae5b', '#256b2c'),
  },
  chili: {
    name: 'Chili',
    svg: shaker('#ffe2cf', `<g transform="translate(-1 12) scale(.98)">${chili}</g>`),
    top: scatter('M-1.500-6h3l1 9-3 3z', '#e2341d', '#8c1a0c'),
  },
  curry: {
    name: 'Curry',
    svg: shaker('#fbd35a', `<g transform="translate(50 66)" fill="#e5631c">${[0, 60, 120].map((a) => `<rect x="-3" y="-16" width="6" height="32" rx="3" transform="rotate(${a})"/>`).join('')}</g>`),
    top: scatter('M0-4 4 3H-4z', '#f2a51d', '#a65f08'),
  },
  cinnamon: {
    name: 'Zimt',
    svg: shaker('#f6e2cc', `<g transform="rotate(18 50 66)"><rect x="34" y="46" width="13" height="40" rx="6" fill="#a4582a"/><rect x="52" y="46" width="13" height="40" rx="6" fill="#a4582a"/></g>`),
    top: scatter('M-5-1.500h10v3h-10z', '#a4582a', '#6b3413'),
  },
  coconut: {
    name: 'Kokos',
    svg: shaker('#cdeef0', `<circle cx="50" cy="67" r="18" fill="#7a4a2a"/><circle cx="50" cy="65" r="12" fill="#ffffff"/>`),
    top: scatter('M-6-2q6-3 12 0-6 5-12 0z', '#ffffff', '#b9c4d4'),
  },
  stars: {
    name: 'Zuckersterne',
    svg: shaker('#e6d6f7', `<path d="M50 46l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#a75cc4"/>`),
    top: scatter('M0-7l2 5 5 0-4 4 2 5-5-3-5 3 2-5-4-4 5 0z', '#ffd546', '#b9770c'),
  },
}

const SAUCES = {
  ketchup: {
    name: 'Ketchup',
    svg: `<path d="M44 4h12l4 20H40z" fill="#fff3e0"/><path d="M36 24h28c12 8 14 18 14 30v32a9 9 0 0 1-9 9H31a9 9 0 0 1-9-9V54c0-12 2-22 14-30z" fill="#e4342a"/>
      <circle cx="50" cy="66" r="19" fill="#fff3e0"/>${line('M38 66q6-12 12 0t12 0', '#e4342a', 5)}`,
    top: line('M20 54q8-22 16 0t16 0 16 0 14-6', '#8f140d', 11) + line('M20 54q8-22 16 0t16 0 16 0 14-6', '#e4342a', 8) + line('M23 47q4-6 7 0', '#ff9c92', 2.5),
  },
  mustard: {
    name: 'Senf',
    svg: `<rect x="22" y="8" width="56" height="18" rx="6" fill="#c98240"/><rect x="16" y="24" width="68" height="70" rx="14" fill="#f3b81c"/>
      <rect x="25" y="42" width="50" height="34" rx="8" fill="#fff8e7"/>${line('M32 66l9-14 9 14 9-14 9 14', '#d9920a', 5)}`,
    top: line('M20 62 32 40l12 22 12-22 12 22 12-22', '#8a5a00', 11) + line('M20 62 32 40l12 22 12-22 12 22 12-22', '#ffcf24', 8),
  },
  yogurt: {
    name: 'Joghurtsoße',
    svg: `<path d="M12 48c4-20 20-14 24-26 4-10 22-10 26 2 4 10 22 4 26 24z" fill="#ffffff" stroke="#b9c4d4" stroke-width="2"/><path d="M6 48h88c0 26-16 44-44 44S6 74 6 48z" fill="#5a93d8"/>
      <g fill="#ffffff"><circle cx="30" cy="66" r="6"/><circle cx="50" cy="72" r="6"/><circle cx="70" cy="66" r="6"/></g>`,
    top: `<g fill="#ffffff" stroke="#8795a8" stroke-width="2"><circle cx="34" cy="44" r="10"/><circle cx="58" cy="40" r="12"/><circle cx="48" cy="62" r="11"/><circle cx="72" cy="58" r="8"/></g>`,
  },
  pesto: {
    name: 'Kräutersoße',
    svg: `<path d="M20 30h60v52a12 12 0 0 1-12 12H32a12 12 0 0 1-12-12z" fill="#5fae4a"/><rect x="14" y="14" width="72" height="20" rx="8" fill="#e9eef6"/><path d="M50 84V58M50 66C32 66 32 50 34 46c12 0 16 8 16 20zM50 74c16 0 18-12 16-18-10 0-16 8-16 18z" fill="#d9f2b0" stroke="#d9f2b0" stroke-width="3"/>`,
    top: `<g fill="#4fa03a" stroke="#2a6420" stroke-width="2"><path d="M22 50q4-16 18-10 8-14 20-4 16-2 16 12 6 14-12 16-10 12-22 4-20 2-20-18z"/></g><g fill="#c9ec9c"><circle cx="38" cy="52" r="3"/><circle cx="54" cy="44" r="3"/><circle cx="62" cy="56" r="3"/></g>`,
  },
  choco: {
    name: 'Schokosoße',
    svg: `<path d="M44 4h12l4 20H40z" fill="#fff3e0"/><path d="M36 24h28c12 8 14 18 14 30v32a9 9 0 0 1-9 9H31a9 9 0 0 1-9-9V54c0-12 2-22 14-30z" fill="#7a4326"/><rect x="33" y="50" width="34" height="32" rx="5" fill="#fff3e0"/><path d="M50 50v32M33 66h34" stroke="#7a4326" stroke-width="4"/>`,
    top: line('M18 40q32 14 64-6M20 56q32 12 62-6M24 70q26 8 52-6', '#4a2616', 10) + line('M18 40q32 14 64-6M20 56q32 12 62-6M24 70q26 8 52-6', '#7a4326', 7),
  },
  honey: {
    name: 'Honig',
    svg: `<path d="M18 30h64q8 26 0 56a10 10 0 0 1-9 8H27a10 10 0 0 1-9-8q-8-30 0-56z" fill="#f2a51d"/><rect x="14" y="12" width="72" height="20" rx="8" fill="#c98240"/><path d="M36 50l14-8 14 8v16l-14 8-14-8z" fill="#fff0b8"/>`,
    top: `<path d="M16 44q34-24 68 0 2 12-6 12-6 0-7 12-6 6-10-4-5-8-10 2-2 16-10 10-3-12-10-12-6 0-6 8-8 2-9-10 0-12 0-18z" fill="#f2a51d" stroke="#a65f08" stroke-width="2"/>${line('M28 42q18-10 36-3', '#fff0b8', 4)}`,
  },
  jam: {
    name: 'Beerensoße',
    svg: `<path d="M18 34h64v50a10 10 0 0 1-10 10H28a10 10 0 0 1-10-10z" fill="#c22b5a"/><path d="M12 34q4-22 38-22t38 22q-10 6-19 0-10 6-19 0-10 6-19 0-9 6-19 0z" fill="#ffffff"/><path d="M50 82c-14-9-18-16-14-24 4-6 11-5 14 2 3-7 10-8 14-2 4 8 0 15-14 24z" fill="#ffd9e6"/>`,
    top: `<g fill="#c22b5a" stroke="#7d1236" stroke-width="2"><circle cx="30" cy="46" r="9"/><circle cx="50" cy="40" r="12"/><circle cx="70" cy="48" r="10"/><circle cx="42" cy="62" r="9"/><circle cx="61" cy="64" r="8"/></g>`,
  },
}

export type FoodId = keyof typeof FOODS | keyof typeof MORE_FOODS
export type SpiceId = keyof typeof SPICES
export type SauceId = keyof typeof SAUCES

export type ItemId = FoodId | SpiceId | SauceId

/** Was auf der freien Grillwiese bereitliegt */
export const FREE_FOODS: FoodId[] = ['sausage', 'patty', 'fish', 'corn', 'pepper', 'mushroom', 'zucchini', 'pineapple', 'banana', 'marshmallow']

const ITEMS: Record<ItemId, { name: string; svg: string }> = { ...FOODS, ...MORE_FOODS, ...SPICES, ...SAUCES }
const TOPS: Record<SpiceId | SauceId, { top: string }> = { ...SPICES, ...SAUCES }

/** `attrs` setzt das Bild an eine Stelle in einem größeren, z. B. `x="10" width="30"`. */
const svg = (body: string, attrs: string) => `<svg viewBox="0 0 100 100" aria-hidden="true" ${attrs}>${body}</svg>`
export const itemName = (id: ItemId) => ITEMS[id].name
export const itemSvg = (id: ItemId, attrs = '') => svg(shade(ITEMS[id].svg), attrs)
/** Mit Grillstreifen */
export const grilledSvg = (id: ItemId, attrs = '') =>
  svg(`${shade(ITEMS[id].svg)}<g opacity=".62" transform="rotate(28 50 52)">${line('M35 40v26M50 35v36M65 40v26', '#43200f', 6)}</g>`, attrs)
/** Gestreutes Gewürz oder aufgetragene Soße, füllt die Mitte von 100 x 100 */
export const topping = (id: ItemId) => TOPS[id as SpiceId | SauceId].top
