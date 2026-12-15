// Coordinates in the scene are measured in points, with y increasing down.
const library = new Map()
export const ink = '#201d29',
  ivory = '#ffe4af',
  brass = '#db9652'
export const mix = (a, b, t) => a + (b - a) * t
export const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
export const cue = (t, a, b) => ease((t - a) / (b - a))
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function paper(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
export class Brush {
  constructor(c) {
    this.c = c
    c.lineJoin = c.lineCap = 'round'
  }
  push(x = 0, y = 0, s = 1, a = 0, sy = s) {
    const c = this.c
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.scale(s, sy)
  }
  pop() {
    this.c.restore()
  }
  finish(p, color, w, stroke) {
    const c = this.c
    if (color) {
      c.fillStyle = color
      c.fill(p)
    }
    if (w) {
      c.lineWidth = w
      c.strokeStyle = stroke
      c.stroke(p)
    }
  }
  path(d, color, w = 1.55, stroke = ink) {
    let p = library.get(d)
    if (!p) {
      p = new Path2D(d)
      if (library.size < 750) library.set(d, p)
    }
    this.finish(p, color, w, stroke)
  }
  poly(color, ...v) {
    const c = this.c
    c.beginPath()
    c.moveTo(v[0], v[1])
    for (let i = 2; i < v.length; i += 2) c.lineTo(v[i], v[i + 1])
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  line(color, w, ...v) {
    const c = this.c
    c.beginPath()
    c.moveTo(v[0], v[1])
    for (let i = 2; i < v.length; i += 2) c.lineTo(v[i], v[i + 1])
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  box(x, y, w, h, color) {
    this.c.fillStyle = color
    this.c.fillRect(x, y, w, h)
  }
  oval(x, y, w, h, color, angle = 0) {
    const c = this.c
    c.beginPath()
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  light(x, y, r, col) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    this.box(x - r, y - r, 2 * r, 2 * r, g)
  }
  wash(y, h, ...colors) {
    const g = this.c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  type(str, x, y, size, col = ivory, font = 'Georgia,serif', align = 'center') {
    const c = this.c
    c.font = 'bold ' + size + 'px ' + font
    c.textAlign = align
    c.fillStyle = col
    c.fillText(str, x, y)
  }
}
