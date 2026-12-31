import { shade } from './shade.ts'

const star = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6c8"/>`
const fish = (x: number, y: number, color: string) => `<g transform="translate(${x} ${y})" fill="${color}"><path d="M-12 0Q0-11 12 0 0 11-12 0z"/><path d="M10 0l10-8v16z"/></g>`
const weed = (x: number, h: number, color: string) => `<path d="M${x} 300q-12-${h / 4} 0-${h / 2}t0-${h / 2}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`
const tree = (x: number, y: number) => `<rect x="${x - 5}" y="${y}" width="10" height="34" rx="4" fill="#9a6238"/><circle cx="${x}" cy="${y - 12}" r="26" fill="#4fae5b"/><circle cx="${x - 17}" cy="${y + 2}" r="16" fill="#4fae5b"/><circle cx="${x + 17}" cy="${y + 2}" r="17" fill="#4fae5b"/>`

const page = (body: string) => `<svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">${shade(body)}</svg>`

/** Seiten im Stickeralbum, viewBox 0 0 400 300. Neue hinten anfügen, die Sticker merken sich die Nummer. */
export const PAGES = [
  // Bauernhof
  page(`<rect width="400" height="300" fill="#a5dcf5"/><circle cx="340" cy="52" r="26" fill="#ffd84a"/>
    <g fill="#ffffff"><circle cx="78" cy="56" r="16"/><circle cx="100" cy="48" r="21"/><circle cx="124" cy="57" r="16"/><rect x="66" y="56" width="70" height="17" rx="8"/></g>
    <ellipse cx="300" cy="260" rx="220" ry="110" fill="#a5d977"/><ellipse cx="90" cy="300" rx="260" ry="130" fill="#7cc566"/>${tree(48, 150)}${tree(366, 142)}
    <path d="M150 178V126l42-34 42 34v52z" fill="#d9453a"/><path d="M142 130l50-42 50 42" fill="none" stroke="#fff4dd" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="176" y="140" width="32" height="38" rx="3" fill="#8a2f28"/>
    <ellipse cx="292" cy="236" rx="66" ry="24" fill="#5ab4e6"/>`),
  // Unter Wasser
  page(`<rect width="400" height="300" fill="#4aa8de"/><rect width="400" height="46" fill="#a5dcf5"/><path d="M0 44q25-16 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v20H0z" fill="#79c6ee"/>
    <path d="M230 44h96l-16 28h-64z" fill="#d9453a"/><path d="M276 42V8l34 26z" fill="#fff8e7"/>
    <path d="M0 262q70-34 150-12t250-6v56H0z" fill="#f0d08c"/>${weed(40, 120, '#3f9a5a')}${weed(62, 80, '#5fb857')}${weed(350, 130, '#3f9a5a')}${weed(376, 90, '#5fb857')}
    <path d="M196 292v-30m0 8q-20-6-20-24m20 16q20-6 20-28" fill="none" stroke="#f0728c" stroke-width="10" stroke-linecap="round"/>${fish(110, 130, '#ffa94a')}${fish(296, 170, '#ffd546')}${fish(190, 96, '#f78fb8')}`),
  // Weltall
  page(`<rect width="400" height="300" fill="#2b3a7a"/>${[[30, 40, 3], [88, 22, 2], [150, 60, 3], [214, 24, 2], [270, 70, 3], [372, 30, 2], [380, 130, 3], [24, 150, 2], [120, 140, 2], [330, 180, 2], [60, 90, 2], [190, 120, 2]].map(([x, y, r]) => star(x!, y!, r!)).join('')}
    <circle cx="322" cy="78" r="30" fill="#f6a623"/><ellipse cx="322" cy="78" rx="50" ry="11" fill="none" stroke="#ffe08a" stroke-width="6" transform="rotate(-18 322 78)"/><circle cx="84" cy="196" r="17" fill="#e4574c"/>
    <ellipse cx="200" cy="330" rx="290" ry="100" fill="#c9cfe0"/><g fill="#a9b1c9"><ellipse cx="120" cy="268" rx="26" ry="9"/><ellipse cx="262" cy="282" rx="34" ry="10"/><ellipse cx="206" cy="250" rx="14" ry="5"/></g>
    <g transform="rotate(14 190 80)"><path d="M190 30c22 18 24 50 14 74h-28c-10-24-8-56 14-74z" fill="#ffffff"/><circle cx="190" cy="68" r="9" fill="#5aa2f0"/><path d="M177 92l-14 24 18-8zM203 92l14 24-18-8z" fill="#e4574c"/><path d="M182 108h16l-8 24z" fill="#ffc72e"/></g>`),
]

export const book = `<svg viewBox="0 0 100 100" aria-hidden="true">${shade(
  '<rect x="16" y="14" width="70" height="76" rx="9" fill="#c23a6a"/><rect x="22" y="12" width="66" height="70" rx="6" fill="#fff8e7"/><rect x="14" y="10" width="68" height="74" rx="9" fill="#f0508c"/><rect x="14" y="10" width="13" height="74" rx="6" fill="#c23a6a"/><path d="M54 24l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffd546"/>',
)}</svg>`
