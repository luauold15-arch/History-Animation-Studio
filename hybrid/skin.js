// Two spans plus parent and tip bones. In bind space each bone points down,
// one unit along the strip. Width is in pixels, independent of bone length.
const rows = 24,
  cols = 6,
  stride = cols + 1
const count = (rows + 1) * stride
export const mix = (a, b, u) => a + (b - a) * u
export const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u))
export const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const topology = new Uint16Array(rows * cols * 6)
for (let j = 0, k = 0; j < rows; j++)
  for (let i = 0; i < cols; i++) {
    const a = j * stride + i
    topology.set([a, a + stride, a + 1, a + 1, a + stride, a + stride + 1], k)
    k += 6
  }
export class Skin {
  constructor(widths) {
    this.widths = widths
    this.xy = new Float32Array(2 * count)
    this.weights = new Float32Array(4 * count)
    this.bones = new Float32Array(24)
    this.triangles = topology
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const v = (2 * j) / rows,
          k = 4 * (j * stride + i)
        const root = 0.38 * (1 - smooth(v / 0.36)),
          tip = 0.12 * smooth((v - 1.72) / 0.28)
        const lower = smooth((v - 0.68) / 0.64)
        this.weights.set([root, 1 - lower - root, lower - tip, tip], k)
      }
  }
  deform(points, scale = 1, flutter = 0) {
    const b = this.bones
    for (let i = 0; i < 4; i++) {
      const [x, y] = points[i],
        dx = points[i + 1][0] - x,
        dy = points[i + 1][1] - y
      const len = Math.hypot(dx, dy) || 1,
        k = i * 6
      b[k] = x
      b[k + 1] = y
      b[k + 2] = dx
      b[k + 3] = dy
      b[k + 4] = dy / len
      b[k + 5] = -dx / len
    }
    // Deep flexion corrective: roll the inner fabric over a circular
    // fillet tangent to both bones. Keep the skinned end rings fixed.
    const cosine = b[10] * b[16] + b[11] * b[17]
    const flex = smooth((0.6 - cosine) / 0.45)
    const turn = Math.atan2(b[10] * b[17] - b[11] * b[16], cosine)
    const first = Math.hypot(b[8], b[9]),
      second = Math.hypot(b[14], b[15])
    const trim = Math.min(first, second) * 0.5
    const R = trim / (Math.tan(turn / 2) || 1)
    const arc = R * turn
    for (let j = 0; j <= rows; j++) {
      const v = (2 * j) / rows,
        f = (v * (this.widths.length - 1)) / 2,
        n = Math.min(this.widths.length - 2, Math.floor(f))
      const radius = mix(this.widths[n], this.widths[n + 1], f - n) * scale
      for (let i = 0; i <= cols; i++) {
        const id = j * stride + i
        let x = 0,
          y = 0,
          nx = 0,
          ny = 0
        for (let h = 0; h < 4; h++) {
          const w = this.weights[4 * id + h]
          if (!w) continue
          const k = 6 * h,
            d = v - h + 1
          x += w * (b[k] + d * b[k + 2])
          y += w * (b[k + 1] + d * b[k + 3])
          nx += w * b[k + 4]
          ny += w * b[k + 5]
        }
        // Normalize the blended transverse basis to keep fabric volume in flexion.
        const width =
          (((2 * i) / cols - 1) * radius + flutter * smooth(v - 1)) / Math.max(0.48, Math.hypot(nx, ny))
        this.xy[id * 2] = x + width * nx
        this.xy[id * 2 + 1] = y + width * ny
        if (flex > 0 && j > 0 && j < rows) {
          const d = v * 0.5 * (first + second - 2 * trim + arc) - first + trim
          const theta = turn * Math.max(0, Math.min(1, d / arc))
          const dx = b[10] * Math.cos(theta) - b[11] * Math.sin(theta)
          const dy = b[11] * Math.cos(theta) + b[10] * Math.sin(theta)
          const extra = d < 0 ? d : Math.max(0, d - arc)
          const lateral = ((2 * i) / cols - 1) * Math.min(radius, Math.abs(R) * 0.9) * scale
          const X = b[12] + trim * b[11] + R * (dx - b[10]) + dx * lateral - dy * extra
          const Y = b[13] - trim * b[10] + R * (dy - b[11]) + dy * lateral + dx * extra
          this.xy[id * 2] = mix(this.xy[id * 2], X, flex)
          this.xy[id * 2 + 1] = mix(this.xy[id * 2 + 1], Y, flex)
        }
      }
    }
    return this
  }
  // Barycentric material coordinates within the same triangles as the overlay.
  trace(c, u, v, first = false) {
    const x = u * cols,
      y = v * rows,
      i = Math.min(cols - 1, x | 0),
      j = Math.min(rows - 1, y | 0)
    const a = x - i,
      b = y - j,
      upper = a + b <= 1
    const k = (j * cols + i) * 6 + (upper ? 0 : 3),
      t = this.triangles,
      p = this.xy
    const m = t[k] * 2,
      n = t[k + 1] * 2,
      l = t[k + 2] * 2
    const w0 = upper ? 1 - a - b : 1 - b,
      w1 = upper ? b : 1 - a,
      w2 = 1 - w0 - w1
    const X = p[m] * w0 + p[n] * w1 + p[l] * w2,
      Y = p[m + 1] * w0 + p[n + 1] * w1 + p[l + 1] * w2
    if (first) c.moveTo(X, Y)
    else c.lineTo(X, Y)
  }
  patch(c, color, ...uv) {
    c.beginPath()
    for (let i = 0; i < uv.length; i += 2) this.trace(c, uv[i], uv[i + 1], i === 0)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  paint(c, base, shade, light) {
    c.beginPath()
    for (let j = 0; j <= rows; j++) this.trace(c, 0, j / rows, j === 0)
    for (let j = rows; j >= 0; j--) this.trace(c, 1, j / rows)
    c.closePath()
    c.fillStyle = base
    c.fill()
    c.strokeStyle = '#1c202c'
    c.lineWidth = 1.25
    c.stroke()
    c.save()
    c.clip()
    c.beginPath()
    for (let j = 0; j <= rows; j++) this.trace(c, 0, j / rows, j === 0)
    for (let j = rows; j >= 0; j--) this.trace(c, j === 12 ? 0.48 : j === 10 ? 0.18 : 0.29, j / rows)
    c.fillStyle = shade
    c.fill()
    this.patch(c, light, 0.76, 0, 1, 0, 0.99, 0.4, 0.83, 0.29)
    this.patch(c, shade, 0.1, 0.49, 0.79, 0.45, 0.37, 0.5, 0.65, 0.56, 0.17, 0.53)
    this.patch(c, light, 0.86, 0.59, 0.98, 0.52, 0.9, 0.9)
    c.restore()
  }
  debug(c) {
    const t = this.triangles,
      p = this.xy
    c.beginPath()
    for (let i = 0; i < t.length; i += 3) {
      c.moveTo(p[t[i] * 2], p[t[i] * 2 + 1])
      for (let k = 1; k <= 2; k++) c.lineTo(p[t[i + k] * 2], p[t[i + k] * 2 + 1])
      c.closePath()
    }
    c.strokeStyle = '#81ffe2b0'
    c.lineWidth = 0.58
    c.stroke()
  }
}
