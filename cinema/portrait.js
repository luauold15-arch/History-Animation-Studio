import * as T from './vendor/three.js'
import { V, group, mesh, oval, line, geo, cut, panel, ink, gold, morph } from './model.js'
const gaussian = (u, v) => Math.exp(-u * u - v * v)
export function portrait(parent, asset, chief) {
  const node = group(parent, 0, 17.6, -5)
  const skin = chief ? 0xe2a079 : 0xa15a3b,
    hair = chief ? 0x53413d : 0x251b23
  const points = asset.v.map((x, i) => (i % 3 === 2 ? x + 11.52 : x))
  const g = geo(points, asset.f)
  morph(g, ['blink', 'concern', 'breath', 'relief'], (name, x, y, z) => {
    const u = Math.abs(x) - 3.05
    if (z < 11.92) return [0, 0, 0]
    if (name === 'blink') {
      const w = gaussian(u / 1.65, y / 1.04)
      return [0, y > 0.05 ? -w * 0.99 : w * 0.43, w * 0.21]
    }
    if (name === 'concern')
      return [
        0,
        0.58 * gaussian((Math.abs(x) - 1.7) / 1.8, (y - 1.8) / 1.5) -
          0.29 * gaussian((Math.abs(x) - 2.1) / 1.2, y + 6.6),
        0,
      ]
    if (name === 'breath')
      return [0, -0.75 * gaussian(x / 4, (y + 8) / 2), -0.25 * gaussian(x / 4, (y + 8) / 2)]
    const smile = gaussian((Math.abs(x) - 2.1) / 1.6, (y + 6.6) / 1.5)
    return [x * 0.1 * smile, 0.76 * smile + 0.21 * gaussian(u / 2.5, (y + 2) / 2), 0]
  })
  const face = mesh(node, g, skin)
  const eyes = [],
    brows = []
  for (const s of [-1, 1]) {
    const eye = group(node, s * 2.98, 0, 11.55)
    oval(eye, 0xffe8ce, 0, 0, 0, 1.41, 1.32, 1.53)
    oval(eye, 0x483028, 0, 0, 1.46, 0.57, 0.57, 0.14)
    oval(eye, 0x161724, 0, 0, 1.56, 0.34, 0.34, 0.09)
    oval(eye, 0xffefd5, -0.13, 0.19, 1.64, 0.105, 0.105, 0.05)
    eyes.push(eye)
    const brow = group(node, 3 * s, 1.75, 11.6)
    line(
      brow,
      hair,
      0.255,
      [-1.54 * s, -0.12, 2.82],
      [0, 0.16, 2.64],
      [1.12 * s, 0.16, 2.33],
      [2.25 * s, -0.24, 1.21],
    )
    brows.push(brow)
    line(node, 0x643c36, 0.055, [s * 1.8, -0.83, 13.44], [3 * s, -1, 13.15], [4.5 * s, -0.68, 12.63])
    if (chief) {
      line(node, hair, 0.39, [s * 0.15, -5.93, 14.5], [1.3 * s, -6, 14.26], [2.55 * s, -6.45, 13.4])
      line(node, 0x97624f, 0.055, [s * 1.77, -4.74, 13.69], [s * 2.74, -5.85, 13.18], [s * 3, -7, 12.67])
    }
  }
  const lips = line(
    node,
    chief ? 0x63342f : 0x50252b,
    0.098,
    [-2.45, -6.74, 13.51],
    [-1.2, -6.66, 14.25],
    [0, -6.63, 14.54],
    [1.2, -6.66, 14.25],
    [2.45, -6.74, 13.51],
  )
  // The hairline is cut from the cranial surface, with sculpted sideburns.
  const tri = []
  for (let i = 0; i < asset.f.length; i += 3) {
    const idx = asset.f.slice(i, i + 3)
    if (
      idx.every((k) => {
        const [x, y, z] = points.slice(k * 3, k * 3 + 3)
        return y > Math.min(6, Math.max(-6, (z - 3) * 0.98 - 0.6)) && Math.abs(x) < 7.59
      })
    )
      tri.push(...idx)
  }
  const crop = mesh(node, geo(points, tri), hair)
  crop.scale.set(1.035, 1.04, 1.035)
  crop.position.z = -0.13
  for (const s of [-1, 1]) oval(node, hair, s * 6.78, 1.9, 7.5, 0.74, 3.36, 1.45)
  if (chief) {
    const cap = group(node, 0, 0.94, 5)
    mesh(
      cap,
      cut([
        [3, 8.24, 10.6],
        [5.2, 8.5, 10.8],
        [8.1, 11, 13.3, 1],
        [10, 10.4, 12.2, 1],
        [11.45, 6, 8],
        [11.8, 0, 0],
      ]),
      0x364756,
    )
    mesh(
      cap,
      cut([
        [2.92, 8.42, 10.7],
        [5.34, 8.65, 11],
      ]),
      0x242736,
    )
    oval(cap, 0x221f27, 0, 2.65, 9, 7.5, 0.45, 5.95).rotation.x = 0.12
    line(
      cap,
      gold,
      0.145,
      [-7, 3.8, 6.25],
      [-4, 3.5, 9.95],
      [0, 3.43, 11],
      [4, 3.5, 9.95],
      [7, 3.8, 6.25],
    )
    oval(cap, gold, 0, 6.74, 13.25, 1.18, 1.41, 0.35)
    oval(cap, ink, 0, 6.74, 13.56, 0.63, 0.8, 0.15)
  } else {
    const locks = group(node, 0, 4.9, 4.9)
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.64
      oval(locks, hair, x, 2.15 - 0.065 * x * x, 1.7, 3.08, 4.34, 7.9 - Math.abs(i) * 0.52).rotation.z =
        -0.36
    }
  }
  return {
    node,
    face,
    act({ blink, worry, shock, relief, look, down }) {
      const weights = face.morphTargetInfluences
      weights[0] = blink
      weights[1] = worry
      weights[2] = shock
      weights[3] = relief
      eyes.forEach((eye, i) => {
        eye.rotation.set(down, look + 0.038 * (1 - 2 * i), 0)
        const b = brows[i]
        b.position.y = 1.75 + shock * 0.68 + worry * 0.27
        b.rotation.z = (1 - 2 * i) * (0.19 * worry - 0.06 * relief)
      })
      lips.position.y = -shock * 0.19 + relief * 0.16
      lips.position.z = chief ? 0 : 0.89
    },
  }
}
