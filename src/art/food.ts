// Essen, Gewürze und Soßen, viewBox 0 0 100 100. Alles unterscheidet sich auch ohne Farbe an Form oder Muster.
import { mix, shade } from './shade.ts'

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
    svg: `<path d="M70 50 95 26c3 14 3 34 0 48z" fill="#5f8fa3"/><path d="M34 28q18-18 30 4z" fill="#5f8fa3"/><ellipse cx="42" cy="51" rx="37" ry="24" fill="#86b6c6"/>
      <path d="M8 58q34 16 66 0-10 17-32 17T8 58z" fill="#e6f0ee"/><path d="M40 54q14 2 16 12-14 2-18-6z" fill="#5f8fa3"/><circle cx="20" cy="46" r="5" fill="#fff"/><circle cx="19" cy="46" r="3" fill="#3b2a24"/>
      <path d="M31 38q8 12 0 25M44 36q4 5 0 10M54 37q4 5 0 10M64 41q3 4 0 8" fill="none" stroke="#5f8fa3" stroke-width="3" stroke-linecap="round"/>`,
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
    svg: `<path d="M42 94q8 5 16 0l4 5M46 94l-6 5M50 94v6" fill="none" stroke="#c9a56a" stroke-width="3" stroke-linecap="round"/><path d="M46 6q4-4 8 0 0 14 10 20 28 10 30 34-2 34-44 36Q8 94 6 60 8 36 36 26 46 20 46 6z" fill="#a65cb4"/>
      <path d="M50 24Q18 50 40 92M50 24q32 26 10 68M50 24v68" fill="none" stroke="#d3a0dc" stroke-width="4" stroke-linecap="round"/>`,
  },
  salad: {
    name: 'Salat',
    svg: `<path d="M50 94C36 88 30 90 24 80 10 78 8 66 12 58 2 48 8 36 18 34 20 20 32 14 42 18 50 6 66 8 70 18 84 16 92 30 86 40 96 50 92 64 82 66 80 80 68 86 58 84z" fill="#6cc04a"/>
      <path d="M52 88Q46 56 58 24M50 66 28 52M51 54 76 42M50 76l22-10" fill="none" stroke="#c9ec9c" stroke-width="5" stroke-linecap="round"/>`,
  },
  zucchini: {
    name: 'Zucchini',
    svg: `<g transform="rotate(-34 50 50)"><path d="M-2 50q2-18 26-20 34-2 58 6v28q-24 8-58 6Q0 68-2 50z" fill="#2f7a34"/><path d="M80 38l14-3q6 15 0 30l-14-3z" fill="#a9c766"/><path d="M12 44q30-8 60-2M10 54q32 8 62 2" fill="none" stroke="#6fae58" stroke-width="3" stroke-linecap="round" stroke-dasharray="9 6"/></g>`,
  },
  pineapple: {
    name: 'Ananas',
    svg: `<path d="M50 40C44 28 30 20 20 22c8 2 12 6 14 10-6-2-12 0-16 4 12 0 22 6 32 8 10-2 20-8 32-8-4-4-10-6-16-4 2-4 6-8 14-10-10-2-24 6-30 18zM50 40C40 26 42 10 50 2c8 8 10 24 0 38z" fill="#4c9a3c"/><path d="M50 38c22 0 30 14 30 30S68 97 50 97 20 84 20 68s8-30 30-30z" fill="#f2b233"/>
      <path d="M26 54l36 40M38 42l40 38M56 40l22 22M22 72l22 22M74 54 38 94M62 42 24 82M44 40 22 62M78 72 58 94" stroke="#c07f16" stroke-width="3" stroke-linecap="round"/>`,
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
  ribs: {
    name: 'Rippchen',
    svg: `<g fill="#fbf1dc">${[12, 28, 44, 60, 76].map((x) => `<rect x="${x}" y="8" width="11" height="84" rx="5.500"/>`).join('')}</g>
      <path d="M8 26q42-12 84 0 5 24 0 48-42 12-84 0-5-24 0-48z" fill="#b5573a"/>
      <g fill="#8c3b26">${[24, 40, 56, 72].map((x) => `<rect x="${x}" y="28" width="4" height="44" rx="2"/>`).join('')}</g><path d="M14 33q36-9 72 0" fill="none" stroke="#e0906b" stroke-width="4" stroke-linecap="round"/>`,
  },
  butter: {
    name: 'Butter',
    svg: `<path d="M12 40 40 22h50L64 40z" fill="#fff0a6"/><path d="M12 40h52v34H12z" fill="#ffdf6b"/><path d="M64 40 90 22v32L64 74z" fill="#eebf3c"/><path d="M30 41v32M47 41v32" stroke="#eebf3c" stroke-width="3"/>`,
  },
  chicken: {
    name: 'Hähnchenkeule',
    svg: `<g transform="rotate(38 50 50)"><rect x="66" y="44" width="28" height="12" rx="5" fill="#fbf1dc"/><circle cx="94" cy="43" r="7" fill="#fbf1dc"/><circle cx="94" cy="57" r="7" fill="#fbf1dc"/>
      <path d="M2 50c0-22 18-33 36-31 18 1 24 19 40 23v16C62 62 56 80 38 81 20 82 2 72 2 50z" fill="#d98a4a"/><path d="M12 44c4-10 14-15 26-14" fill="none" stroke="#f2b987" stroke-width="5" stroke-linecap="round"/>
      <g fill="#b4642c"><circle cx="30" cy="62" r="3"/><circle cx="44" cy="68" r="3"/><circle cx="48" cy="46" r="3"/><circle cx="22" cy="54" r="2.500"/></g></g>`,
  },
  cucumber: {
    name: 'Gurke',
    svg: `<g transform="rotate(-28 50 50)"><rect x="2" y="32" width="80" height="36" rx="18" fill="#3b8a3c"/><path d="M16 41h46M12 50h50M16 59h46" stroke="#6cb35a" stroke-width="3" stroke-linecap="round" stroke-dasharray="12 7"/>
      <ellipse cx="82" cy="50" rx="13" ry="18" fill="#3b8a3c"/><ellipse cx="83" cy="50" rx="10" ry="15" fill="#dcf0b4"/><g fill="#9cc56a"><circle cx="83" cy="43" r="2"/><circle cx="79" cy="51" r="2"/><circle cx="86" cy="53" r="2"/></g></g>`,
  },
  pita: {
    name: 'Fladenbrot',
    svg: `<ellipse cx="50" cy="57" rx="46" ry="36" fill="#b9793a"/><ellipse cx="50" cy="51" rx="46" ry="36" fill="#e8b46d"/><path d="M20 40l22 26M36 28l28 40M58 26l22 32M80 40 58 68M64 27 34 68M42 28 18 60" stroke="#c98a45" stroke-width="3" stroke-linecap="round"/>
      <g fill="#fdf3d8"><ellipse cx="30" cy="46" rx="3" ry="2"/><ellipse cx="50" cy="36" rx="3" ry="2"/><ellipse cx="70" cy="46" rx="3" ry="2"/><ellipse cx="50" cy="60" rx="3" ry="2"/><ellipse cx="40" cy="74" rx="3" ry="2"/><ellipse cx="66" cy="70" rx="3" ry="2"/></g>`,
  },
  doner: {
    name: 'Dönerfleisch',
    svg: `<path d="M8 62q14-14 30-6 12 6 24-2l4 12q-16 12-30 4-12-6-24 4z" fill="#8f4a2a"/><path d="M34 38q16-14 32-4 10 6 22 0l4 12q-16 10-30 2-12-6-24 4z" fill="#a85c34"/><path d="M30 72q18-10 32-2 12 6 24-2l4 12q-18 12-32 3-12-6-24 3z" fill="#b96a3e"/>
      <path d="M12 42q12-14 26-8 8 4 16-2l4 12q-14 10-26 4-8-4-16 4z" fill="#c0764a"/><path d="M44 54q14-12 26-4 8 4 18-2l4 12q-14 10-26 3-10-5-18 3z" fill="#8f4a2a"/>`,
  },
  flatbread: {
    name: 'Flammkuchenteig',
    svg: `<path d="M6 34q2-12 16-12h56q14 0 16 12 4 18 0 36-2 12-16 12H22Q8 82 6 70 2 52 6 34z" fill="#d79b57"/><path d="M14 38q0-9 10-9h52q10 0 10 9 3 14 0 28 0 9-10 9H24q-10 0-10-9-3-14 0-28z" fill="#f7e3b8"/>
      <g fill="#8a5426"><ellipse cx="20" cy="26" rx="5" ry="2.500"/><ellipse cx="62" cy="25" rx="6" ry="2.200"/><ellipse cx="90" cy="48" rx="2.200" ry="6"/><ellipse cx="9" cy="60" rx="2.200" ry="5"/><ellipse cx="44" cy="79" rx="6" ry="2.200"/><ellipse cx="78" cy="78" rx="5" ry="2.200"/></g>`,
  },
  cream: {
    name: 'Crème fraîche',
    svg: `<path d="M10 48q6-14 22-14 6-16 22-10 16-6 20 10 12 2 16 14z" fill="#fffdf6"/><path d="M6 46h88q-2 24-14 40-4 6-12 6H32q-8 0-12-6Q8 70 6 46z" fill="#a7c4e4"/><path d="M14 62q36 12 72 0" fill="none" stroke="#fffdf6" stroke-width="5" stroke-linecap="round"/>`,
  },
  waffle: {
    name: 'Waffel',
    svg: `<g fill="#dd9a4c">${[0, 72, 144, 216, 288].map((a) => `<path d="M50 52C34 40 26 24 32 13q9-13 18 0 9-13 18 0C74 24 66 40 50 52z" transform="rotate(${a} 50 52)"/>`).join('')}</g>
      <g stroke="#b06f2e" stroke-width="3" stroke-linecap="round" fill="none">${[0, 72, 144, 216, 288].map((a) => `<path d="M36 18l19 23M45 12l13 18M64 18 45 41M55 12 42 30" transform="rotate(${a} 50 52)"/>`).join('')}</g>`,
  },
  ice: {
    name: 'Eis',
    svg: `<path d="M30 50h40L52 96q-2 4-4 0z" fill="#dd9a4c"/><path d="M38 54l18 26M62 54 44 80" stroke="#b06f2e" stroke-width="3"/><path d="M20 46c0-24 12-40 30-40s30 16 30 40q-2 10-10 6-6 8-12 1-6 8-14 0-7 7-13-1-9 4-11-6z" fill="#fff3cf"/><path d="M34 28q6-10 16-11" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>`,
  },
  blueberry: {
    name: 'Blaubeere',
    svg: `<g fill="#4a5fb0"><circle cx="34" cy="38" r="23"/><circle cx="69" cy="44" r="22"/><circle cx="47" cy="70" r="23"/></g><g fill="#2c3a7c"><path d="M34 26l3 7 8 0-6 5 2 8-7-4-7 4 2-8-6-5 8 0z"/><path d="M71 32l3 7 7 0-6 5 2 7-6-4-7 4 2-7-6-5 8 0z"/><path d="M47 58l3 7 8 0-6 5 2 8-7-4-7 4 2-8-6-5 8 0z"/></g>`,
  },
  apple: {
    name: 'Apfel',
    svg: `<path d="M50 30C38 18 8 20 8 50c0 24 16 44 30 44 6 0 8-2 12-2s6 2 12 2c14 0 30-20 30-44 0-30-30-32-42-20z" fill="#d9402f"/><path d="M22 40q4-9 13-10" fill="none" stroke="#f3978a" stroke-width="6" stroke-linecap="round"/><rect x="47" y="8" width="7" height="24" rx="3.500" fill="#7a5a28"/><path d="M54 20q10-16 28-12-6 16-28 12z" fill="#5fae4a"/>`,
  },
  nut: {
    name: 'Nüsse',
    svg: `<path d="M8 66q0-24 24-28 24 4 24 28 0 20-24 24Q8 86 8 66z" fill="#c58a4e"/><path d="M32 40v48M20 48q6 8 0 16 6 8 0 16M44 48q-6 8 0 16-6 8 0 16" fill="none" stroke="#8a5426" stroke-width="3.500" stroke-linecap="round"/>
      <path d="M46 40q-2-30 32-30 16 2 14 20-4 28-30 28-14-2-16-18z" fill="#a96a34"/><path d="M58 46q-2-22 22-26M70 50q12-6 14-18" fill="none" stroke="#7a4820" stroke-width="3" stroke-linecap="round"/><path d="M64 78q2-14 16-14t14 14-15 13-15-13z" fill="#dca766"/>`,
  },
  chocolate: {
    name: 'Schokolade',
    svg: `<g transform="rotate(-14 50 50)"><rect x="12" y="16" width="76" height="68" rx="6" fill="#5a3019"/><g fill="#7d4727">${[17, 42, 67].map((x) => [21, 53].map((y) => `<rect x="${x - 1}" y="${y}" width="21" height="26" rx="3"/>`).join('')).join('')}</g><path d="M8 50h84v36q-6-5-12 0-6-5-12 0-6-5-12 0-6-5-12 0-6-5-12 0-6-5-12 0-6-5-12 0z" fill="#e4574c"/><path d="M14 58h72" stroke="#ffd1c4" stroke-width="5"/></g>`,
  },
  rice: {
    name: 'Reis',
    svg: `<path d="M12 48q4-14 16-14 4-14 20-14t20 14q14-2 20 14z" fill="#fffdf6"/><g fill="#d9cfb4">${[[30, 42, 20], [44, 32, -30], [58, 40, 40], [70, 44, -20], [50, 46, 10], [38, 26, 60], [62, 28, 10]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="4.500" ry="1.800" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>
      <path d="M6 48h88q0 26-20 38H26Q6 74 6 48z" fill="#e4574c"/><path d="M16 60q34 14 68 0" fill="none" stroke="#ffd15c" stroke-width="5" stroke-linecap="round"/>`,
  },
  salmon: {
    name: 'Lachs',
    svg: `<path d="M6 48q2-18 24-22 30-6 54 4 12 6 10 18-2 16-22 22-28 8-52 0Q4 64 6 48z" fill="#8a99a8"/><path d="M6 44q2-18 24-22 30-6 54 4 12 6 10 18-2 14-22 20-28 8-52 0Q4 58 6 44z" fill="#f58d66"/>
      <path d="M26 26q12 18 2 38M44 23q12 20 2 44M62 24q12 18 2 40M78 28q8 14 2 30" fill="none" stroke="#ffd0b8" stroke-width="4" stroke-linecap="round"/>`,
  },
  lemon: {
    name: 'Zitrone',
    svg: `<g transform="rotate(-20 50 50)"><path d="M4 50q4-6 10-8 8-22 36-22t36 22q6 2 10 8-4 6-10 8-8 22-36 22T14 58q-6-2-10-8z" fill="#ffd93b"/><path d="M26 38q8-9 20-9" fill="none" stroke="#fff3a8" stroke-width="6" stroke-linecap="round"/><g fill="#e5b41c"><circle cx="40" cy="56" r="2"/><circle cx="58" cy="44" r="2"/><circle cx="66" cy="60" r="2"/><circle cx="50" cy="68" r="2"/></g></g>`,
  },
  stickbread: {
    name: 'Stockbrot',
    svg: `<g transform="rotate(-40 50 50)"><rect x="-10" y="46" width="120" height="8" rx="4" fill="#8f623a"/><g fill="#efc98c">${[82, 68, 54, 40, 26].map((x) => `<rect x="${x - 9}" y="33" width="18" height="34" rx="9" transform="rotate(16 ${x} 50)"/>`).join('')}</g></g>`,
  },
} satisfies Record<string, Item>

const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const LEAF = 'M0-7q7 7 0 14-7-7 0-14z'
const chili = `<path d="M34 34c-2 24 12 40 36 38-14-6-20-18-22-38z" fill="#e2341d"/><path d="M33 35q8-6 16 0" fill="none" stroke="#3f8a34" stroke-width="6" stroke-linecap="round"/>`
const shaker = (body: string, sign: string) =>
  `<path d="M26 34h48l6 52a8 8 0 0 1-8 9H28a8 8 0 0 1-8-9z" fill="${body}"/><path d="M26 34c0-18 10-28 24-28s24 10 24 28z" fill="#b8c0cc"/>
  <g fill="#3b2a24"><circle cx="40" cy="20" r="2.500"/><circle cx="50" cy="16" r="2.500"/><circle cx="60" cy="20" r="2.500"/></g>${sign}`

const SPICES = {
  salt: {
    name: 'Salz',
    svg: shaker('#eef3fa', `<g fill="#ffffff" stroke="#7d8ca3" stroke-width="2.500"><rect x="33" y="50" width="13" height="13"/><rect x="54" y="54" width="13" height="13"/><rect x="42" y="72" width="13" height="13"/></g>`),
    bit: ['M-3-3h6v6h-6z', '#fff', '#7d8ca3'],
  },
  herbs: {
    name: 'Kräuter',
    svg: shaker('#fdf3d8', `<path d="M50 88V60" stroke="#2f7a34" stroke-width="4"/><path d="M50 66C30 66 30 48 32 44c12 0 18 8 18 22zM50 74c18 0 20-14 18-20-12 0-18 8-18 20z" fill="#4fae5b"/>`),
    bit: [LEAF, '#4fae5b', '#256b2c'],
  },
  chili: {
    name: 'Chili',
    svg: shaker('#ffe2cf', `<g transform="translate(-1 12) scale(.98)">${chili}</g>`),
    bit: ['M-1.500-6h3l1 9-3 3z', '#e2341d', '#8c1a0c'],
  },
  curry: {
    name: 'Curry',
    svg: shaker('#fbd35a', `<g transform="translate(50 66)" fill="#e5631c">${[0, 60, 120].map((a) => `<rect x="-3" y="-16" width="6" height="32" rx="3" transform="rotate(${a})"/>`).join('')}</g>`),
    bit: ['M0-4 4 3H-4z', '#f2a51d', '#a65f08'],
  },
  cinnamon: {
    name: 'Zimt',
    svg: shaker('#f6e2cc', `<g transform="rotate(18 50 66)"><rect x="34" y="46" width="13" height="40" rx="6" fill="#a4582a"/><rect x="52" y="46" width="13" height="40" rx="6" fill="#a4582a"/></g>`),
    bit: ['M-5-1.500h10v3h-10z', '#a4582a', '#6b3413'],
  },
  coconut: {
    name: 'Kokos',
    svg: shaker('#cdeef0', `<circle cx="50" cy="67" r="18" fill="#7a4a2a"/><circle cx="50" cy="65" r="12" fill="#ffffff"/>`),
    bit: ['M-6-2q6-3 12 0-6 5-12 0z', '#ffffff', '#b9c4d4'],
  },
  stars: {
    name: 'Zuckersterne',
    svg: shaker('#e6d6f7', `<path d="M50 46l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#a75cc4"/>`),
    bit: ['M0-7l2 5 5 0-4 4 2 5-5-3-5 3 2-5-4-4 5 0z', '#ffd546', '#b9770c'],
  },
}

const SAUCES = {
  ketchup: {
    name: 'Ketchup',
    svg: `<path d="M44 4h12l4 20H40z" fill="#fff3e0"/><path d="M36 24h28c12 8 14 18 14 30v32a9 9 0 0 1-9 9H31a9 9 0 0 1-9-9V54c0-12 2-22 14-30z" fill="#e4342a"/>
      <circle cx="50" cy="66" r="19" fill="#fff3e0"/>${line('M38 66q6-12 12 0t12 0', '#e4342a', 5)}`,
    top: line('M20 54q8-22 16 0t16 0 16 0 14-6', '#8f140d', 8.5) + line('M20 54q8-22 16 0t16 0 16 0 14-6', '#e4342a', 6) + line('M23 47q4-6 7 0', '#ff9c92', 2),
  },
  mustard: {
    name: 'Senf',
    svg: `<rect x="22" y="8" width="56" height="18" rx="6" fill="#c98240"/><rect x="16" y="24" width="68" height="70" rx="14" fill="#f3b81c"/>
      <rect x="25" y="42" width="50" height="34" rx="8" fill="#fff8e7"/>${line('M32 66l9-14 9 14 9-14 9 14', '#d9920a', 5)}`,
    top: line('M20 62 32 40l12 22 12-22 12 22 12-22', '#8a5a00', 8.5) + line('M20 62 32 40l12 22 12-22 12 22 12-22', '#ffcf24', 6),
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
    top: line('M18 40q32 14 64-6M20 56q32 12 62-6M24 70q26 8 52-6', '#4a2616', 7) + line('M18 40q32 14 64-6M20 56q32 12 62-6M24 70q26 8 52-6', '#7a4326', 4.5),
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

/** `attrs` setzt das Bild an eine Stelle in einem größeren, z. B. `x="10" width="30"`. */
const svg = (body: string, attrs: string) => `<svg viewBox="0 0 100 100" aria-hidden="true" ${attrs}>${body}</svg>`
export const itemName = (id: ItemId) => ITEMS[id].name
export const itemSvg = (id: ItemId, attrs = '') => svg(shade(ITEMS[id].svg), attrs)
/** Vom Grill sind die Farben wärmer und dunkler */
export const roast = (markup: string) => markup.replace(/#[0-9a-f]{6}/g, (color) => mix(color, [138, 74, 28], 0.2))
/** Mit Grillstreifen */
export const grilledSvg = (id: ItemId, attrs = '') =>
  svg(`${shade(roast(ITEMS[id].svg))}<g opacity=".62" transform="rotate(28 50 52)">${line('M35 40v26M50 35v36M65 40v26', '#43200f', 6)}</g>`, attrs)
const isSpice = (id: ItemId): id is SpiceId => id in SPICES
const SPOTS = [[30, 40, 20], [44, 34, 80], [60, 38, 140], [70, 50, 40], [36, 54, 100], [52, 50, 10], [62, 62, 70], [44, 66, 130]]
/** Streut ein Gewürz auf die Stellen [x, y, Drehung] */
export function sprinkle(id: SpiceId, spots = SPOTS, scale = 1): string {
  const [d, fill, stroke] = SPICES[id].bit
  return spots.map(([x, y, turn = 0]) => `<path d="${d}" transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})" fill="${fill}" stroke="${stroke}" stroke-width="1.200"/>`).join('')
}
/** Gestreutes Gewürz oder aufgetragene Soße, füllt die Mitte von 100 x 100 */
export const topping = (id: ItemId) => (isSpice(id) ? sprinkle(id) : SAUCES[id as SauceId].top)
export const SAUCE_COLOR: Record<SauceId, string> = {
  ketchup: '#e4342a', mustard: '#ffcf24', yogurt: '#fdfdff', pesto: '#4fa03a', choco: '#7a4326', honey: '#f2a51d', jam: '#c22b5a',
}
