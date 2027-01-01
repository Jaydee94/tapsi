// Vor dem Grillen: einen Grill aussuchen und anheizen. Feuer macht immer Tapsi, das Kind legt nach und facht an.
import './light.css'
import { shade } from '../../art/shade.ts'
import { noise, play } from '../../audio.ts'
import { calm, fly, MOVE_MS, puff, resizeFrom, sparkle } from '../../effects.ts'
import { onTap, onTapOrDrag, settle } from '../../tap.ts'
import { flame, gasFlame, ghost, inside, nudge } from '../common.ts'

const KINDS = ['kettle', 'gas', 'bowl', 'oven'] as const
type Kind = (typeof KINDS)[number]
const NAMES: Record<Kind, string> = { kettle: 'Kohlegrill', gas: 'Gasgrill', bowl: 'Feuerschale', oven: 'Steinofen' }
const FUELS = 3
const PUMPS = 2
const BURNERS = 4
const FLAMES = 8

const coal = shade('<g fill="#4a4a5c"><path d="M8 62l14-20 24 2 8 20-14 20-24-2z"/><path d="M50 74l10-20 26-2 10 20-12 18-26 0z"/></g><g fill="#63637a"><path d="M32 40l12-20 26-2 12 20-14 20-26-2z"/></g><path class="glow" d="M14 62l12-14 14 6M54 70l12-12 16 4M40 38l12-12 18 2M46 50l20 2M20 74l14 2M64 84l14-4" fill="none" stroke="#ff9d3b" stroke-width="6" stroke-linecap="round"/>')
const log = shade('<g transform="rotate(-10 50 50)"><rect x="4" y="34" width="84" height="32" rx="12" fill="#9a6238"/><path d="M20 44h34M36 56h34" stroke="#6f4424" stroke-width="4" stroke-linecap="round"/><ellipse cx="86" cy="50" rx="11" ry="16" fill="#e0b070"/><ellipse cx="86" cy="50" rx="5" ry="8" fill="#c08a4c"/><path class="glow" d="M14 62h62M12 52h20" fill="none" stroke="#ff9d3b" stroke-width="6" stroke-linecap="round"/></g>')
const knob = shade('<circle cx="50" cy="50" r="46" fill="#2b3350"/><circle cx="50" cy="50" r="35" fill="#fffaef"/><rect x="44" y="12" width="12" height="42" rx="6" fill="#f0604a"/>')
const fan = shade('<rect x="44" y="56" width="12" height="42" rx="6" fill="#9a6238"/><path d="M50 2c32 0 46 24 36 44-6 14-20 18-36 18s-30-4-36-18C4 26 18 2 50 2z" fill="#e4574c"/><path d="M50 58V14M50 58 26 20M50 58l24-38M50 58 16 38M50 58l34-20" stroke="#f79a8c" stroke-width="3" stroke-linecap="round"/>')
const bellows = shade('<g transform="rotate(-24 50 50)"><path d="M-2 46h26v8H-2z" fill="#8a94a6"/><path d="M22 50 62 20q22 0 24 30-2 30-24 30z" fill="#7b4b94"/><path d="M34 46 80 34M34 50h52M34 54l46 12" stroke="#4f2c62" stroke-width="4" stroke-linecap="round"/><path d="M20 46 60 14q10-6 14 0l26 10v8L70 24 24 50z" fill="#c98a4b"/><path d="M20 54l40 32q10 6 14 0l26-10v-8L70 76 24 50z" fill="#c98a4b"/></g>')

/** Womit angeheizt wird. Der Gasgrill hat keins davon, nur Knöpfe. */
const FUEL: Partial<Record<Kind, { name: string; svg: string; tool: string; toolSvg: string }>> = {
  kettle: { name: 'Kohle', svg: coal, tool: 'Fächer', toolSvg: fan },
  bowl: { name: 'Holz', svg: log, tool: 'Fächer', toolSvg: fan },
  oven: { name: 'Holz', svg: log, tool: 'Blasebalg', toolSvg: bellows },
}
const icon = (body: string) => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`

const bricks = [0, 1, 2, 3, 4, 5, 6, 7].map((row) => Array.from({ length: 8 }, (_, i) => {
  const from = Math.max(3, i * 60 - (row % 2) * 30 + 3)
  return `<rect x="${from}" y="${row * 32 + 3}" width="${Math.min(421, i * 60 - (row % 2) * 30 + 57) - from}" height="26" rx="4" fill="${['#c96a4c', '#d77d5b', '#bd5e43'][(i * 5 + row * 2) % 3]}"/>`
}).join('')).join('')
/** Hülle um den Rost. Der liegt bei x 12 bis 412 und y 12 bis 120, im Spiel verdeckt ihn der echte. */
const SKINS: Record<Kind, string> = {
  kettle: `<path d="M112 190 84 268M312 190l28 78M212 200v60" stroke="#4a5168" stroke-width="10" stroke-linecap="round"/><circle cx="84" cy="252" r="17" fill="#2b3350"/><circle cx="340" cy="252" r="17" fill="#2b3350"/>
    <path d="M4 66h416c-2 92-98 156-208 156S6 158 4 66z" fill="#d9453a"/><path d="M40 148q22 40 74 56" fill="none" stroke="#f08a7c" stroke-width="8" stroke-linecap="round"/><circle cx="212" cy="184" r="17" fill="#8e2f2a"/><circle cx="212" cy="184" r="6" fill="#d9453a"/>
    <rect x="0" y="0" width="424" height="134" rx="67" fill="#2b3350"/>`,
  gas: `<path d="M40 160h344v106H40z" fill="#d9453a"/><path d="M212 168v98" stroke="#8e2f2a" stroke-width="5"/><rect x="186" y="186" width="10" height="42" rx="5" fill="#fffaef"/><rect x="228" y="186" width="10" height="42" rx="5" fill="#fffaef"/>
    <rect x="0" y="116" width="424" height="52" rx="10" fill="#c3ccd8"/><rect x="0" y="0" width="424" height="132" rx="16" fill="#2b3350"/>${[0, 1, 2, 3].map((i) => `<g class="dial" transform="translate(${62 + i * 100} 150)"><circle r="13" fill="#2b3350" class="k"/><rect x="-2.500" y="-11" width="5" height="13" rx="2.500" fill="#fffaef" class="k"/></g>`).join('')}`,
  bowl: `<g fill="#a7adba"><ellipse cx="70" cy="240" rx="40" ry="20"/><ellipse cx="354" cy="240" rx="42" ry="20"/></g><g fill="#bfc5d0"><ellipse cx="140" cy="250" rx="44" ry="20"/><ellipse cx="216" cy="246" rx="38" ry="18"/><ellipse cx="288" cy="252" rx="42" ry="20"/></g>
    <path d="M120 180 104 236M304 180l16 56" stroke="#5a3a2a" stroke-width="14" stroke-linecap="round"/><path d="M4 66h416c-10 84-106 128-208 128S14 150 4 66z" fill="#9a5632"/><path d="M52 140q50 32 120 38" fill="none" stroke="#c98056" stroke-width="7" stroke-linecap="round"/><path d="M250 176l30-6M310 160l22-12" stroke="#6b3a20" stroke-width="6" stroke-linecap="round"/>
    <rect x="0" y="0" width="424" height="134" rx="67" fill="#6b3a20"/>`,
  oven: `<rect x="-2" y="-4" width="428" height="272" rx="16" fill="#8d4631"/>${bricks}<path d="M120 268v-54q0-34 92-34t92 34v54z" fill="#4a2a24"/><g fill="#b07a48"><circle cx="160" cy="248" r="19"/><circle cx="200" cy="248" r="19"/><circle cx="240" cy="248" r="19"/><circle cx="180" cy="215" r="19"/><circle cx="222" cy="215" r="19"/><circle cx="268" cy="224" r="15"/></g>
    <path d="M0 134V60Q4-4 90-4h244q86 0 90 64v74z" fill="#f0d9b0"/>`,
}
const skin = (kind: Kind, extra = '') => `<svg viewBox="0 -4 424 272" aria-hidden="true">${shade(SKINS[kind], 2)}${extra}</svg>`

const ROST: Record<Kind, [radius: number, floor: string, bars: string]> = { kettle: [54, '#4a2020', '#8a94a6'], gas: [8, '#1c2440', '#5b6a96'], bowl: [54, '#3a211c', '#8b7a70'], oven: [40, '#5a3226', '#7d4a36'] }
/** Ganzer Grill für die Auswahl */
function picture(kind: Kind) {
  const [radius, floor, bars] = ROST[kind]
  const flames = [0, 1, 2, 3, 4].map((i) => `<svg x="${52 + i * 66}" y="${i % 2 ? 36 : 22}" width="${i % 2 ? 60 : 74}" height="${i % 2 ? 78 : 92}" viewBox="0 0 100 100">${kind === 'gas' ? gasFlame : flame}</svg>`).join('')
  return skin(kind, `<rect x="12" y="12" width="400" height="108" rx="${radius}" fill="${floor}"/><path d="M50 14v104M90 13v106M130 13v106M170 13v106M210 13v106M250 13v106M290 13v106M330 13v106M370 14v104" stroke="${bars}" stroke-width="5"/>${flames}`)
}

export const blaze = `<div class="heat"><div class="blaze">${icon(flame).repeat(FLAMES)}</div></div>`

/** Zeigt sofort die Auswahl. `onLit` kommt, wenn der Grill heiß ist. */
export function createLight(root: HTMLElement, later: (fn: () => void, ms: number) => void, onLit: () => void) {
  const body = root.querySelector<HTMLElement>('.grill-body')!
  const fire = root.querySelector<HTMLElement>('.grill-fire')!
  const chef = root.querySelector<HTMLElement>('.grill-chef')!
  const table = root.querySelector<HTMLElement>('.grill-fuel')!
  const flames = [...fire.querySelectorAll('.blaze > svg')]
  const heat = (value: number) => root.style.setProperty('--heat', String(value))
  root.classList.add('choosing')
  heat(0)

  const choice = document.createElement('div')
  choice.className = 'grill-choice'
  for (const kind of KINDS) {
    const el = document.createElement('button')
    el.className = 'grill-kind'
    el.setAttribute('aria-label', NAMES[kind])
    el.innerHTML = picture(kind)
    onTap(el, () => {
      if (!root.classList.contains('choosing')) return
      const from = el.getBoundingClientRect()
      play('hello')
      root.dataset.grill = kind
      root.querySelector('.grill-skin')!.innerHTML = skin(kind)
      root.classList.replace('choosing', 'lighting')
      // Der gewählte fährt auf seinen Platz, die anderen klappen nach hinten weg
      el.classList.add('taken')
      choice.classList.add('over')
      later(() => choice.remove(), calm.matches ? 0 : 300)
      resizeFrom(body, from)
      start(kind)
    })
    choice.append(el)
  }
  root.append(choice)

  const tool = (label: string, svg: string) => {
    const el = document.createElement('button')
    el.className = 'grill-item'
    el.setAttribute('aria-label', label)
    el.innerHTML = icon(svg)
    table.append(el)
    return el
  }

  function start(kind: Kind) {
    // Der Doppeltipp auf die Auswahl soll nicht gleich etwas auflegen
    settle(table, MOVE_MS)
    const fuel = FUEL[kind]
    if (!fuel) return burners()
    let missing = FUELS
    for (let i = 0; i < FUELS; i++) {
      const el = tool(`${fuel.name} auflegen`, fuel.svg)
      onTapOrDrag(el, (from, at) => {
        if (at && !inside(fire, at)) return false
        const heap = document.createElement('span')
        heap.className = 'fuel tossed'
        later(() => heap.classList.remove('tossed'), MOVE_MS)
        heap.style.left = `${8 + i * 29}%`
        heap.innerHTML = icon(fuel.svg)
        fire.append(heap)
        fly(heap, from)
        noise('crack')
        el.disabled = true
        el.classList.add('gone')
        if (!--missing) later(() => ignite(fuel.tool, fuel.toolSvg), MOVE_MS)
        return true
      })
    }
  }

  /** Tapsi wirft einen Funken, danach fehlt nur noch Luft. */
  function ignite(name: string, svg: string) {
    ghost('flying spark', icon(flame), fire, chef.getBoundingClientRect())
    later(() => {
      flames.forEach((el) => el.classList.add('on'))
      heat(0.5)
      noise('fire')
      noise('crackle')
      table.innerHTML = ''
      const el = tool(name, svg)
      settle(table, MOVE_MS)
      let pumps = 0
      onTap(el, () => {
        if (pumps >= PUMPS) return
        pumps++
        nudge(el)
        chef.classList.add('fanning')
        later(() => chef.classList.remove('fanning'), 700)
        noise('whoosh')
        noise('fire')
        for (const slot of fire.querySelectorAll('.grill-slot')) puff(slot, 1)
        heat(0.5 + (0.5 * pumps) / PUMPS)
        if (pumps === PUMPS) lit()
      })
    }, MOVE_MS)
  }

  /** Gasgrill: Jeder Knopf macht seine Flammen an. */
  function burners() {
    heat(1)
    for (const el of flames) el.innerHTML = gasFlame
    const dials = root.querySelectorAll('.dial')
    let on = 0
    for (let i = 0; i < BURNERS; i++) {
      const el = tool('Gas aufdrehen', knob)
      onTap(el, () => {
        if (el.classList.contains('turned')) return
        el.classList.add('turned')
        dials[i]!.classList.add('turned')
        noise('scratch')
        noise('fire')
        flames.forEach((f, n) => Math.floor((n * BURNERS) / FLAMES) === i && f.classList.add('on'))
        if (++on === BURNERS) lit()
      })
    }
  }

  function lit() {
    nudge(fire.querySelector('.blaze'))
    play('match')
    sparkle(fire, 20)
    later(() => {
      root.classList.remove('lighting')
      // Erst wegfahren, dann wegräumen
      later(() => (table.innerHTML = ''), MOVE_MS)
      onLit()
    }, 1000)
  }

  const choosing = () => root.classList.contains('choosing')
  return {
    busy: () => choosing() || root.classList.contains('lighting'),
    next: () => (choosing() ? choice.firstElementChild : table.querySelector('button:not(.gone):not(.turned)')),
  }
}
