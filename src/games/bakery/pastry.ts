import { caseArt, fillingColor, glossArt, rollFace, SHAPES, underArt, type Tool } from '../../art/bakery.ts'
import { calm } from '../../effects.ts'
import { tint } from '../../art/shade.ts'
import type { FillingId, ShapeId } from './logic.ts'

/** Gemalt wird auf einem Canvas, das bleibt auch nach hundert Strichen schnell. Rechnet in 100 x 100 wie die SVGs. */
const PX = 600
/** Mehr passt nicht darauf, jede Deko ist ein eigenes Bild */
const MAX_TOPPINGS = 24
/** Farbe, Länge und Breite. Was fehlt, ist bunt. */
const GRAINS: Record<string, readonly [color: string, length: number, width: number]> = {
  seeds: ['#fff0c9', 1.8, 2.4], cheese: ['#ffd84d', 7, 1.8], poppy: ['#3b3550', 0.1, 2], herbs: ['#4fae5b', 3, 2.2],
  stars: ['#ffd546', 2.4, 3.4], pearls: ['#ffffff', 0.1, 3.6], coconut: ['#ffffff', 5, 1.6],
}
const SPRINKLES = ['#5aa2f0', '#f0508c', '#5fc96d', '#ffb21f', '#c07be0', '#ffffff']

export type Point = [x: number, y: number]
export interface Pastry {
  shape: ShapeId
  el: HTMLElement
  ctx: CanvasRenderingContext2D
  path: Path2D
  /** Werkzeuge, deren Spuren noch zu sehen sind */
  paint: Set<string>
  /** Was innen steckt, von unten nach oben */
  filling: FillingId[]
  /** Farbe der letzten Glasur */
  icing?: string
  /** Gestreute Portionen */
  handfuls: number
}

const line = (ctx: CanvasRenderingContext2D, path: Path2D, color: string, width: number, dx = 0, dy = 0) => {
  ctx.save()
  ctx.translate(dx, dy)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke(path)
  ctx.restore()
}

/** Roher Teigling. Alles Weitere landet mit `source-atop` nur auf dem Teig, nie daneben. */
export function createPastry(shape: ShapeId): Pastry {
  const { d, stroke, color, marks } = SHAPES[shape]
  const el = document.createElement('span')
  el.className = 'pastry raw'
  el.dataset.shape = shape
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${underArt(shape)}</svg><canvas width="${PX}" height="${PX}"></canvas><svg viewBox="0 0 100 100" aria-hidden="true">${glossArt(shape)}${caseArt(shape)}</svg>`
  const ctx = el.querySelector('canvas')!.getContext('2d')!
  ctx.scale(PX / 100, PX / 100)
  ctx.lineCap = ctx.lineJoin = 'round'
  const path = new Path2D(d)
  ctx.fillStyle = color
  if (!stroke) ctx.fill(path)
  line(ctx, path, color, stroke ?? 5)
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = tint(color, -0.18)
  for (const [x, y] of [[30, 34], [62, 28], [46, 52], [70, 60], [28, 66], [54, 78], [80, 44]] as Point[]) dot(ctx, x, y, 1.6)
  if (marks) line(ctx, new Path2D(marks), tint(color, -0.28), 4)
  return { shape, el, ctx, path, paint: new Set(), filling: [], handfuls: 0 }
}

/** Creme kommt erst nach dem Backen hinein. Aus Windbeuteln quillt sie über den Rand. */
export function addCream(p: Pastry, filling: FillingId[] = []): void {
  const { ctx, shape } = p
  p.filling = filling
  if (shape === 'swissroll') return p.el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" aria-hidden="true">${rollFace(filling[0]!)}</svg>`)
  const paths = SHAPES[shape].cream ?? []
  const spills = paths.length === 1 && !!filling.length
  const width = spills ? 12 : paths.length > 1 ? 4.5 : 6
  ctx.save()
  if (spills) ctx.globalCompositeOperation = 'source-over'
  paths.forEach((d, i) => {
    const path = new Path2D(d)
    const [cream, bits] = filling[i] ? fillingColor(filling[i]!) : ['#fff6e2']
    if (spills) line(ctx, path, tint(cream, -0.25), width, 0, 2)
    line(ctx, path, cream, width)
    if (!bits) return
    // Striche fast ohne Länge sind runde Punkte
    ctx.setLineDash([0.1, width * 1.7])
    line(ctx, path, bits, width * 0.85)
    ctx.setLineDash([])
  })
  ctx.restore()
}

export function onDough({ ctx, path, shape }: Pastry, [x, y]: Point): boolean {
  const { stroke } = SHAPES[shape]
  ctx.lineWidth = stroke ?? 5
  // Der Punkt zählt in Pixeln, der Pfad ist schon vergrößert
  const [px, py] = [(x * PX) / 100, (y * PX) / 100]
  return (!stroke && ctx.isPointInPath(path, px, py)) || ctx.isPointInStroke(path, px, py)
}
/** Die nächste Stelle auf dem Teig, zum Beispiel neben dem Loch im Donut */
export function pullToDough(p: Pastry, [x, y]: Point): Point {
  if (onDough(p, [x, y])) return [x, y]
  for (let far = 2; far < 100; far += 2)
    for (let i = 0; i < 24; i++) {
      const near: Point = [x + far * Math.cos((i * Math.PI) / 12), y + far * Math.sin((i * Math.PI) / 12)]
      if (onDough(p, near)) return near
    }
  return [50, 50]
}

/** Plätze für Kerzen auf dem Teig, so weit wie möglich auseinander, hintere zuerst */
export function candleSpots(p: Pastry, count: number): Point[] {
  const free: Point[] = []
  for (let y = 8; y < 96; y += 4)
    for (let x = 8; x < 96; x += 4) if (([[0, 0], [-6, 0], [6, 0], [0, -6], [0, 6]] as Point[]).every(([dx, dy]) => onDough(p, [x + dx, y + dy]))) free.push([x, y])
  const spots = [free[0]!]
  const far = ([x, y]: Point) => Math.min(...spots.map(([a, b]) => Math.hypot(x - a, y - b)))
  while (spots.length < count) spots.push(free.reduce((best, spot) => (far(spot) > far(best) ? spot : best)))
  return spots.sort((a, b) => a[1] - b[1])
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fill()
}

/** Überzieht alles mit Glasur, auch was schon gemalt war. */
export function coat(p: Pastry, tool: Tool): void {
  const { ctx, shape } = p
  const color = tool.color!
  p.paint = new Set([tool.id])
  p.icing = color
  p.handfuls = 0
  const { d, rim, color: dough } = SHAPES[shape]
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 100, 100)
  // Beim Windbeutel guckt die Creme auch unter der Glasur noch heraus
  if (p.filling.length === 1 && shape !== 'swissroll') addCream(p, p.filling)
  if (!rim) return
  const path = new Path2D(d)
  line(ctx, path, tint(color, -0.25), 12)
  line(ctx, path, dough, 10)
}

/** Glasur läuft vom Finger aus über das Gebäck: So lange liegt das alte Bild noch darunter. */
export function pour(p: Pastry, tool: Tool, [x, y]: Point): void {
  const { canvas } = p.ctx
  if (calm.matches) return coat(p, tool)
  const old = canvas.cloneNode() as HTMLCanvasElement
  old.getContext('2d')!.drawImage(canvas, 0, 0)
  canvas.before(old)
  coat(p, tool)
  canvas.animate([{ clipPath: `circle(4% at ${x}% ${y}%)` }, { clipPath: `circle(145% at ${x}% ${y}%)` }], { duration: 350, easing: 'ease-out' }).onfinish = () => old.remove()
}

/** Zeichnet einen Strich ganz neu, sonst gäbe es an jeder Nahtstelle einen Schattenfleck. */
export function stroke(p: Pastry, tool: Tool, points: Point[]): void {
  const { ctx } = p
  p.paint.add(tool.id)
  p.icing = tool.color ?? p.icing
  const [first, ...rest] = points
  const path = new Path2D()
  path.moveTo(...first!)
  if (!rest.length) path.lineTo(...first!)
  rest.forEach(([x, y], i) => {
    const [nx, ny] = rest[i + 1] ?? [x, y]
    path.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2)
  })
  if (tool.kind === 'knife') {
    line(ctx, path, '#8f5522', 5)
    line(ctx, path, '#fbe3b4', 3, 0, 0.8)
  } else {
    line(ctx, path, tint(tool.color!, -0.3), 8, 0, 1.2)
    line(ctx, path, tool.color!, 7.5)
    line(ctx, path, 'rgba(255, 255, 255, 0.6)', 1.5, -1.2, -1.6)
  }
}

/** Streut eine Handvoll um einen Punkt. */
export function sprinkle(p: Pastry, tool: Tool, [x, y]: Point): void {
  const { ctx } = p
  p.paint.add(tool.id)
  p.handfuls++
  for (let i = 0; i < 8; i++) {
    const far = 13 * Math.sqrt(Math.random())
    const angle = Math.random() * 2 * Math.PI
    ctx.save()
    ctx.translate(x + far * Math.cos(angle), y + far * Math.sin(angle))
    ctx.rotate(Math.random() * Math.PI)
    if (tool.id === 'salt') {
      ctx.fillStyle = '#8d9bb0'
      ctx.fillRect(-1.5, -1.5, 3.4, 3.4)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(-1.5, -1.5, 2.7, 2.7)
    } else {
      const [color, length, width] = GRAINS[tool.id] ?? [SPRINKLES[i % SPRINKLES.length]!, 3.4, 2]
      const bit = new Path2D(`M${-length / 2} 0H${length / 2}`)
      line(ctx, bit, 'rgba(70, 30, 20, 0.45)', width, 0.4, 0.7)
      line(ctx, bit, color, width)
    }
    ctx.restore()
  }
}

/** Setzt eine Deko auf, sie bleibt verschiebbar. */
export function putTopping({ el }: Pastry, tool: Tool, at: Point): HTMLElement | undefined {
  if (el.querySelectorAll('.topping').length >= MAX_TOPPINGS) return
  const top = document.createElement('span')
  top.className = 'topping'
  top.dataset.id = tool.id
  top.innerHTML = tool.svg
  moveTopping(top, at)
  el.append(top)
  return top
}

export function moveTopping(top: HTMLElement, [x, y]: Point): void {
  top.style.left = `${Math.max(4, Math.min(96, x))}%`
  top.style.top = `${Math.max(4, Math.min(96, y))}%`
}

/** Alles, was auf dem Gebäck zu sehen ist */
export const flavors = (p: Pastry): string[] => [...p.paint, ...p.filling, ...[...p.el.querySelectorAll<HTMLElement>('.topping')].map((t) => t.dataset.id!)]

/** Merkt sich, wie das Gebäck gerade aussieht. Der Aufruf des Ergebnisses stellt es wieder her. */
export function snapshot(p: Pastry): () => void {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = PX
  canvas.getContext('2d')!.drawImage(p.ctx.canvas, 0, 0)
  const { icing, handfuls } = p
  const paint = new Set(p.paint)
  const tops = [...p.el.querySelectorAll<HTMLElement>('.topping')].map((el) => ({ el, left: el.style.left, top: el.style.top }))
  return () => {
    p.ctx.save()
    p.ctx.setTransform(1, 0, 0, 1, 0, 0)
    p.ctx.globalCompositeOperation = 'copy'
    p.ctx.drawImage(canvas, 0, 0)
    p.ctx.restore()
    Object.assign(p, { paint, icing, handfuls })
    p.el.querySelectorAll('.topping').forEach((el) => el.remove())
    for (const { el, left, top } of tops) {
      Object.assign(el.style, { left, top })
      p.el.append(el)
    }
  }
}

/** Dasselbe Gebäck noch einmal, samt allem, was darauf ist */
export function copy(p: Pastry): HTMLElement {
  const el = p.el.cloneNode(true) as HTMLElement
  el.querySelector('canvas')!.getContext('2d')!.drawImage(p.ctx.canvas, 0, 0)
  return el
}
