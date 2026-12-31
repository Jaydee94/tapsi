/** Mischt eine Farbe (#rrggbb) mit Weiß (amount > 0) oder einem warmen Dunkelton (amount < 0). */
export function tint(hex: string, amount: number): string {
  const target = amount > 0 ? [255, 255, 255] : [45, 20, 50]
  const mix = target.map((t, i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
    return Math.round(c + (t - c) * Math.abs(amount))
      .toString(16)
      .padStart(2, '0')
  })
  return `#${mix.join('')}`
}

/**
 * Macht aus flachen Flächen plastische: Jede Füllung `fill="#rrggbb"` wird zu einem Verlauf
 * mit Licht von oben links. Neue Zeichnungen bekommen die 3D-Optik so ohne Mehrarbeit.
 * Die IDs hängen nur an der Farbe, mehrfach vorhandene Verläufe sind also identisch.
 */
export function shade(markup: string): string {
  const colors = new Set<string>()
  const body = markup.replace(/fill="(#[0-9a-f]{6})"/g, (_, color: string) => {
    colors.add(color)
    return `fill="url(#s${color.slice(1)})"`
  })
  const gradients = [...colors].map(
    (c) => `<radialGradient id="s${c.slice(1)}" cx=".36" cy=".24" r=".86">
      <stop offset="0" stop-color="${tint(c, 0.42)}"/><stop offset=".38" stop-color="${c}"/>
      <stop offset=".78" stop-color="${tint(c, -0.16)}"/><stop offset="1" stop-color="${tint(c, -0.38)}"/></radialGradient>`,
  )
  return `<defs>${gradients.join('')}</defs>${body}`
}
