// Path2D cels are compiled once, including the turn and finger substitutions.
const paths = new Map()
export const ink = '#201e29',
  base = '#435c69',
  dark = '#233342',
  rim = '#8e9e9d',
  gold = '#e7b869',
  skin = '#e4a175',
  tan = '#ac5f47'
export function path(c, d, color, width = 1) {
  let shape = paths.get(d)
  if (!shape) {
    shape = new Path2D(d)
    paths.set(d, shape)
  }
  if (color) {
    c.fillStyle = color
    c.fill(shape)
  }
  if (width) {
    c.strokeStyle = ink
    c.lineWidth = width
    c.stroke(shape)
  }
}
export function dot(c, x, y, rx, ry, color) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.fill()
}
// Keys at left three-quarter, left passing, front, right passing,
// three-quarter, near profile, profile, back. The silhouette and temples
// change independently of the gaze and eyelid layers.
const heads = [
  [
    'M-18 -12L-19 -1L-24 7L-18 9L-18 17Q-17 25 -9 25L1 24L15 11L18 -14Z',
    'M17 -11L-14 -9L4 -6L11 6L3 12L6 17L-4 23L2 23L15 10Z',
    -11,
    -15,
    -2,
    14,
  ],
  [
    'M-18 -11L-19 2L-20 7L-17 11L-16 18L-10 25L1 24L15 14L18 -13Z',
    'M17 -12L-15 -9L6 -6L12 3L5 11L9 16L0 23L15 14Z',
    -6,
    -12,
    2,
    16,
  ],
  [
    'M-18 -12L-18 3L-15 15L-6 24H6L16 14L18 1L18 -12Z',
    'M-18 -11H18L-6 -6L-12 3L-6 11L-9 15L-3 23L-15 14Z',
    0,
    -7,
    7,
    -17,
  ],
  [
    'M-18 -12L-17 5L-13 16L-2 24L9 25L16 18L19 6L18 -12Z',
    'M-18 -11H18L-5 -6L-11 4L-5 11L-8 16L1 23L-13 15Z',
    5,
    -3,
    12,
    -16,
  ],
  [
    'M-19 -11L-16 8L-13 14L0 24L10 25Q17 24 17 16L18 10L21 7L18 -2L17 -13Z',
    'M-19 -11H17L-5 -6L-9 5L0 10L-5 15L3 23L-13 13Z',
    10,
    1,
    15,
    -13,
  ],
  [
    'M-19 -12L-17 9L-11 15L3 24L13 25Q18 24 17 16L18 9L23 7L18 -2L17 -12Z',
    'M-19 -11H17L-4 -6L-7 6L3 10L-4 16L5 23L-12 13Z',
    13,
    4,
    16,
    -10,
  ],
  [
    'M-19 -12L-17 6L-12 14L5 24L14 25Q19 24 18 17L20 13L18 9L25 7L18 -3L17 -12Z',
    'M-19 -11H17L-4 -6L-6 7L3 12L-1 16L8 24L-12 13Z',
    16,
    8,
    null,
    -7,
  ],
]
function eye(c, x, y, s, f, far) {
  c.save()
  c.translate(x, y)
  const w = far ? 2.6 : 4.55,
    h = Math.max(0.08, (1 - f.blink) * f.lids)
  c.beginPath()
  c.moveTo(-w, 0.1)
  c.quadraticCurveTo(0.25, -3.9 * h, w, -0.1)
  c.quadraticCurveTo(0, 2.78 * h, -w, 0.1)
  c.fillStyle = '#ffedce'
  c.fill()
  c.strokeStyle = ink
  c.lineWidth = 0.75
  c.stroke()
  c.save()
  c.clip()
  const dx = f.eye * w * 0.42,
    dy = f.pitch * 0.049
  dot(c, dx, dy, 1.78, 2, ink)
  dot(c, dx + 0.55, dy - 0.7, 0.44, 0.44, '#fff5df')
  c.restore()
  c.save()
  c.translate(0, -4.3 - f.brow)
  c.rotate(s * f.slant * 0.155)
  path(c, 'M-5 .6Q-1 -3 5 0L4 -1.6Q0 -4 -5 -1Z', '#48332b', 0.65)
  c.restore()
  c.translate(0, -f.cheek * 0.92)
  path(c, 'M-4 3Q0 5 5 2L1 6Z', '#8c473c7d', 0)
  path(c, 'M-3 3Q1 4 4 2', null, 0.4)
  c.restore()
}
export function portrait(c, f) {
  const a = f.yaw,
    back = a > 125
  const idx = a < -32 ? 0 : a < -12 ? 1 : a < 11 ? 2 : a < 29 ? 3 : a < 51 ? 4 : a < 70 ? 5 : 6
  c.save()
  c.rotate(((f.pitch * Math.PI) / 180) * (a < 0 ? -0.6 : 0.72))
  c.scale(1.1, 1.1)
  if (back) {
    path(c, 'M-18 -14H18L17 9L12 16L3 15L-4 17L-14 15L-18 5Z', '#493437')
    path(c, 'M-20 -8L-31 -22Q0 -40 31 -22L20 -8Z', base)
    path(c, 'M-21 -14Q0 -9 21 -14L19 -6H-19Z', dark)
    c.restore()
    return
  }
  const [shape, shadow, mx, l, r, ear] = heads[idx]
  c.save()
  c.translate(0, f.jaw * 0.48)
  path(c, shape, skin, 1.2)
  path(c, shadow, tan, 0)
  c.restore()
  c.save()
  c.translate(ear, 0)
  path(c, ear > 0 ? 'M0 -9L4 -10L3 6L-1 3Z' : 'M-3 -11H4L1 4L-3 6Z', '#523534')
  path(c, 'M2 2Q-5 -5 -5 3Q-4 11 1 10L3 7', skin, 0.7)
  path(c, 'M-3 3Q-1 1 0 5L-1 7', null, 0.6)
  c.restore()
  const offset = (a - [-49, -22, 0, 20, 41, 60, 78][idx]) * 0.075
  c.save()
  c.translate(offset, 0)
  if (l !== null) eye(c, l, 0, -1, f, idx < 2)
  if (r !== null) eye(c, r, 0, 1, f, idx >= 4)
  c.translate(mx, 0)
  path(
    c,
    idx < 2 ? 'M-1 -3L-7 7L-1 8L1 7' : idx === 2 ? 'M0 -3L-2 7L2 8L4 6' : 'M0 -3L6 7L0 8L-2 7',
    tan,
    0.72,
  )
  c.translate(0, f.jaw * 0.25)
  path(
    c,
    idx >= 5
      ? 'M-10 13Q-4 7 1 9L4 12L-2 11Z'
      : idx === 0
        ? 'M-6 12L-3 9Q2 8 9 13L0 11Z'
        : 'M-9 13Q-5 8 0 9Q5 8 9 13L0 11Z',
    '#543632',
    0.75,
  )
  const w = f.viseme === 'round' ? 3 : f.viseme === 'pressed' ? 5 : idx >= 5 ? 3.6 : 5.7
  c.beginPath()
  c.moveTo(-w, 14 + f.lips * 0.45)
  c.quadraticCurveTo(0, 14 - f.jaw * 0.43, w, 14 + f.lips * 0.45)
  c.quadraticCurveTo(0, 14 + f.jaw * 1.65, -w, 14 + f.lips * 0.45)
  c.fillStyle = '#60282a'
  c.fill()
  c.strokeStyle = ink
  c.lineWidth = 0.86
  c.stroke()
  c.translate(0, f.jaw)
  path(c, 'M-4 18Q-1 17 2 18', null, 0.6)
  c.restore()
  path(c, 'M-21 -11L-32 -23Q-33 -32 0 -35Q30 -32 32 -24L21 -10Z', base, 1.3)
  path(c, 'M-31 -23Q-16 -32 27 -27L9 -31L-12 -31Z', rim, 0)
  path(c, 'M-22 -16Q1 -21 22 -15L21 -9H-21Z', dark)
  path(
    c,
    a < -12
      ? 'M-21 -11L-33 -7Q-19 -4 18 -11Z'
      : a > 12
        ? 'M-17 -11Q21 -4 34 -7L20 -12Z'
        : 'M-20 -11Q0 -3 20 -11Z',
    ink,
  )
  path(c, 'M-19 -14Q0 -10 20 -14L20 -12Q0 -8 -19 -12Z', gold, 0.45)
  c.translate(mx * 0.9, -23)
  path(c, 'M-7 -2L0 0L7 -2L3 3L0 5L-3 3Z', gold, 0.6)
  c.restore()
}

// Hand replacements are exposed on successive frames during the pickup.
const hands = [
  'M-6 0L-7 12L-5 20Q-3 24 -1 21Q2 25 4 21Q7 21 7 17L8 10L6 0Z',
  'M-6 0L-8 9L-9 17Q-7 20 -5 16L-4 13L-4 23Q-2 26 0 23Q3 26 4 22Q7 24 7 19L8 12L6 0Z',
  'M-6 0L-10 10L-12 18Q-10 20 -7 17L-4 12L-5 26Q-3 29 -1 26L1 23Q3 26 5 21L7 19L8 9L6 0Z',
  'M-6 0L-8 8L-6 17L-1 24L2 22L6 18L9 11L6 0Z',
  'M-6 0L-7 9L-4 17Q1 22 6 18L9 11L6 0Z',
  'M-6 0L-8 10L-5 19Q-2 23 1 20L4 18L7 25Q11 28 11 23L8 11L6 0Z',
]
export function hand(c, index) {
  path(c, hands[index], skin, 0.9)
  path(
    c,
    index === 5
      ? 'M-5 19L-1 14L-2 9M1 16L3 10'
      : index === 2
        ? 'M0 23L0 13M4 21L4 13'
        : 'M-2 20L-2 13M2 21L2 14M5 18L5 12',
    null,
    0.58,
  )
  path(
    c,
    index === 4 ? 'M-5 2Q-13 8 -7 16L1 18Q4 16 1 13L-4 10' : 'M-5 2Q-11 8 -7 15L-4 12L-1 7',
    tan,
    0.7,
  )
}
export function shoe(c, heel, front, i) {
  if (front) {
    path(c, i ? 'M-11 -7H9L10 10L9 15H-19Q-21 8 -11 -7Z' : 'M-10 -7H11Q23 10 19 15H-10Z', '#342828')
    path(c, 'M-8 1H8M-8 4H8', null, 0.8)
    return
  }
  path(c, heel ? 'M-12 -8H11L13 14H-13Z' : 'M-11 -8L10 -7L16 2Q34 3 32 15H-12Z', '#362a2e', 1.4)
  path(c, heel ? 'M-12 10H12V15H-12Z' : 'M-12 10Q12 14 32 10V15H-12Z', ink)
  if (!heel) path(c, 'M10 1L20 6L28 7L19 4Z', '#967361', 0)
}
