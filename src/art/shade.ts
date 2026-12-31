/** Mischt eine Farbe (#rrggbb) mit einer anderen (Rot, Grün, Blau). */
export const mix = (hex: string, target: readonly number[], amount: number): string =>
  `#${target
    .map((t, i) => {
      const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
      return Math.round(c + (t - c) * amount)
        .toString(16)
        .padStart(2, '0')
    })
    .join('')}`
/** Mit Weiß (amount > 0) oder einem warmen Dunkelton (amount < 0) */
export const tint = (hex: string, amount: number): string => mix(hex, amount > 0 ? [255, 255, 255] : [45, 20, 50], Math.abs(amount))

const ARGS: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }
/** Schmale Seite eines Pfads. shortcut: Kurven zählen nur mit ihren Endpunkten, für die Dicke der Kante reicht das. */
export function pathSize(d: string): number {
  let x = 0
  let y = 0
  const xs: number[] = []
  const ys: number[] = []
  for (const [, command, rest] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const kind = command!.toLowerCase()
    const relative = command === kind
    const n = (rest!.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map(Number)
    for (let i = ARGS[kind]!; i && i <= n.length; i += ARGS[kind]!) {
      if (kind !== 'v') x = n[kind === 'h' ? i - 1 : i - 2]! + (relative ? x : 0)
      if (kind !== 'h') y = n[i - 1]! + (relative ? y : 0)
      xs.push(x)
      ys.push(y)
    }
  }
  return Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
}

const attr = (attrs: string, name: string) => attrs.match(new RegExp(` ${name}="([^"]*)"`))?.[1]
function size(tag: string, attrs: string): number {
  const n = (name: string) => Number(attr(attrs, name))
  if (tag === 'circle') return n('r') * 2
  if (tag === 'ellipse') return Math.min(n('rx'), n('ry')) * 2
  return tag === 'rect' ? Math.min(n('width'), n('height')) : pathSize(attr(attrs, 'd') ?? '')
}

/**
 * Macht aus flachen Flächen Papier: Jede Form mit `fill="#rrggbb"` bekommt eine Pappkante, einen Schatten nach unten
 * rechts und eine helle Schnittkante, kleine Teile weniger davon. Formen mit Klasse oder Deckkraft bleiben flach.
 * `unit` gleicht den Maßstab aus, 1 passt für viewBox 0 0 100 100.
 * Fertige Farben stehen in einfachen Anführungszeichen, verschachteltes Papier wird so nicht doppelt gefaltet.
 */
export function shade(markup: string, unit = 1): string {
  const groups: (string | undefined)[] = []
  return markup.replace(/<(\/?)([a-zA-Z]+)((?:\s[^>]*?)?)(\/?)>/g, (all, closing: string, tag: string, attrs: string, selfClosing: string) => {
    if (closing) {
      groups.pop()
      return all
    }
    const own = attr(attrs, 'fill')
    const color = own ?? groups[groups.length - 1]
    const plain = attrs.replace(/ fill="(#[0-9a-f]{6})"/, " fill='$1'")
    if (!selfClosing) {
      groups.push(color)
      return `<${tag}${plain}>`
    }
    if (!color || !/^#[0-9a-f]{6}$/.test(color) || !/^(path|circle|ellipse|rect)$/.test(tag)) return all
    const thick = size(tag, attrs) / unit
    if (/ (class|opacity)="/.test(attrs) || !(thick >= 8)) return `<${tag}${plain}/>`

    const outline = attr(attrs, 'stroke')
    const shape = attrs.replace(/ (fill|transform|stroke)="[^"]*"/g, '')
    const move = attr(attrs, 'transform') ?? ''
    const layer = (x: number, y: number, paint: string, extra = '') =>
      `<${tag}${shape} fill='${paint}'${outline ? ` stroke='${paint}'` : ''} transform="translate(${x * unit} ${y * unit}) ${move}"${extra}/>`
    const rim = thick > 20 && !outline ? ` stroke="#fff" stroke-opacity=".34" stroke-width="${0.9 * unit}"` : ''
    return `${layer(1, 3.3, '#1d1433', ' opacity=".2"')}${thick > 13 ? layer(0, 1.5, tint(color, -0.3)) : ''}<${tag}${own ? plain : `${attrs} fill='${color}'`}${rim}/>`
  })
}
