import { ink, ivory, brass, mix, ease, Brush } from './paint.js'
import { Skin } from '../hybrid/skin.js'

const red = '#ad3036',
  ruby = '#661f30',
  yellow = '#e5a340',
  peel = '#9c4d29',
  blue = '#324456',
  deep = '#1b2739'
const poses = {
  courier: ['#f3b485', '#c86b4a', '#492435', '#772f2c', '#ba5534', yellow, peel, '#ffcd66'],
  keeper: ['#dc9164', '#a85340', '#41303a', '#a39883', '#ffe0af', blue, deep, '#657884'],
}
const faces = {
  front: ['M-38 -22Q-22 -54 10 -45Q46 -38 39 1L35 24Q28 42 7 49L-6 49Q-30 42 -36 22Z', 0, -17, 17],
  quarter: [
    'M-37 -23Q-25 -53 14 -44Q40 -39 40 -8L38 3L41 13L36 28Q32 42 15 49L5 50Q-21 45 -32 25Z',
    10,
    -10,
    26,
  ],
  side: [
    'M-39 -24Q-21 -52 10 -45Q39 -38 39 -13L36 -4L48 10Q50 14 38 15L40 22L37 26Q40 42 28 46L12 45L-19 29Z',
    29,
    18,
    null,
  ],
  rear: ['M-38 -19Q-12 -58 23 -39L39 -15L33 26L15 36L-18 38L-35 22Z', 0, 0, 0],
}
function eye(b, x, s, p, far, color) {
  const lift = p.brow + s * p.asym,
    open = Math.max(0.02, p.open * (1 - p.blink))
  b.push(x, -1, far ? 0.75 : 1, 0, 1)
  b.path('M-15 -2Q-12 -17 1 -14Q12 -14 15 -5Q8 -2 3 3Z', '#78373859', 0)
  b.push(0, 0, 1, 0, open)
  const lid = 'M-12 0Q-4 -12 7 -6L12 0Q7 8 -4 6Q-10 5 -12 0Z'
  b.path(lid, '#fff0cf', 1.5)
  b.c.clip(new Path2D(lid))
  b.oval(p.look * 5, 1 + p.down * 3, 6.55, 7.6, ink)
  b.oval(p.look * 5, 2 + p.down * 3, 4.8, 5.5, color)
  b.oval(p.look * 5, 1 + p.down * 3, 3.35, 5, ink)
  b.oval(-1.8 + p.look * 5, -2 + p.down * 3, 1.8, 1.7, '#fff9dc')
  b.pop()
  b.push(0, 0, 1, 0, open)
  b.path('M-13 0Q-5 -13 8 -7L14 0L8 -4Q-2 -9 -13 0Z', ink, 0.6)
  b.pop()
  b.push(0, 9 - p.cheek * 2)
  b.path('M-10 -2Q-5 3 9 0L2 4L-7 2Z', '#ad443c58', 0)
  b.pop()
  b.push(0, -12 - lift, 1, s * p.slope)
  b.path('M-13 1Q-3 -6 12 0L14 3Q0 -1 -11 4Z', '#39222c', 0.75)
  b.pop()
  b.pop()
}
function cap(b, side, back) {
  b.path(
    'M-44 -19Q-63 -28 -62 -40Q-62 -53 -22 -60Q35 -71 58 -49Q69 -38 43 -25L41 -13L-38 -15Z',
    blue,
    2.4,
  )
  b.path('M-60 -41Q-36 -52 29 -54L43 -50Q-3 -54 -42 -36L-44 -24Z', '#566775', 0)
  b.path('M-43 -28Q-6 -38 44 -27L42 -13Q0 -22 -41 -13Z', deep)
  b.path('M-42 -18Q2 -29 43 -17L42 -14Q-3 -23 -41 -15Z', brass, 0.7)
  if (!back) {
    b.path(
      side ? 'M-15 -17Q23 -21 43 -15L68 -9Q56 0 24 -7Z' : 'M-36 -16Q6 -23 43 -16L56 -10Q4 -3 -36 -16Z',
      ink,
    )
    b.push(side ? 30 : 7, -37)
    b.path('M-14 -6L-5 -3Q0 -12 5 -3L14 -6L9 1L4 3L0 9L-6 3L-11 1Z', brass)
    b.oval(0, 0, 3.4, 4, deep)
    b.pop()
  }
}
function beret(b, side) {
  b.path(
    'M-43 -17C-65 -16 -69 -33 -56 -42Q-32 -68 15 -60C39 -57 57 -41 44 -24Q40 -18 30 -17Q-11 -29 -43 -17Z',
    red,
    2.35,
  )
  b.path('M-58 -29Q-55 -52 -11 -57Q-35 -48 -38 -38L-25 -42Q-42 -28 -22 -27L-49 -19Z', ruby, 0)
  b.path('M-23 -56Q8 -65 34 -51Q10 -56 -23 -56M40 -47Q51 -36 43 -30L40 -40Z', '#fa8757', 0)
  b.path('M-47 -22Q-9 -36 39 -23L36 -16Q5 -25 -43 -14Z', '#752534')
  b.path('M-18 -59Q-28 -69 -19 -69L-10 -60Z', red)
  b.oval(side ? -24 : -30, -25, 5, 5, brass)
  b.oval(side ? -24 : -30, -25, 2, 2, ruby)
}
export function portrait(b, role, p) {
  const woman = role === 'courier',
    side = p.view === 'side',
    back = p.view === 'rear'
  const [skin, shadow, dark, hair, shine] = poses[role]
  const [jaw, nose, left, right] = faces[p.view]
  b.push(p.turn * 5, p.nod * 4, 1, p.nod * 0.19 + p.tilt)
  if (woman) {
    b.path(
      'M-36 -22Q-55 -8 -49 9Q-69 18 -55 33Q-62 55 -42 56Q-20 68 -10 39L14 36Q45 60 47 34Q58 24 44 2L36 -29Z',
      dark,
      2,
    )
    b.path('M-40 13Q-59 22 -42 28Q-59 46 -39 51L-29 44L-23 16Z', hair, 0)
  }
  if (!back) {
    b.path(jaw, skin, 2.3)
    b.path(
      side
        ? 'M-35 -18L35 -17L5 -7L-6 13L13 21L2 28L22 44L12 43L-19 27Z'
        : 'M-36 -18L36 -16L-20 -9L-23 8L-14 18L-19 25Q-9 40 8 47Q-14 45 -29 25Z',
      shadow,
      0,
    )
    b.push(side ? -13 : -32, 5)
    b.path('M0 3C-6 -13 -18 -7 -13 5Q-10 18 2 15', skin)
    b.path('M-10 1Q-6 -4 -3 6L-6 10', null, 1.1, '#9f4838')
    if (woman) b.oval(-5, 15, 2.4, 3, ivory)
    b.pop()
    if (woman) {
      b.path(
        side
          ? 'M-40 -26Q-43 4 -18 15L-10 11Q-14 -2 4 -16Q28 -5 39 -21Z'
          : 'M-39 7Q-52 -12 -34 -29L37 -23Q23 -3 0 -13Q-7 -7 -24 -7L-31 12Z',
        hair,
      )
      b.path('M-27 -10Q-10 -14 -5 -22Q-6 -12 -27 -10M6 -18Q20 -9 30 -20Q23 -13 6 -18', shine, 0)
    } else {
      b.path(
        side ? 'M-41 -24L-36 11L-22 26L-17 13L-23 3L-6 -16Z' : 'M-39 -23L-29 -17L-25 8L-31 12L-36 1Z',
        hair,
      )
      b.path('M-19 20Q-9 42 11 45L21 43L14 49L5 49L-15 41Z', '#76392f61', 0)
      b.path('M-17 -19L5 -20M-9 -16L15 -17', null, 0.9, '#a85941')
    }
    eye(b, left, -1, p, false, woman ? '#397477' : '#87603b')
    if (right !== null) eye(b, right, 1, p, p.view === 'quarter', woman ? '#397477' : '#87603b')
    if (woman)
      for (let i = 0; i < 4; i++) b.oval(left - 6 + i * 4, 12 + (i % 2) * 2, 0.92, 0.88, '#9a443a')
    b.push(nose, 0)
    b.path(side ? 'M7 -5L19 11L4 14L1 11' : 'M1 -3L8 12L-2 14L-5 12', shadow, 1.15)
    b.path('M-4 12L0 13L4 12', null, 1)
    b.push(side ? -2 : 0, 25 + p.jaw, side ? 0.66 : 1, 0, 1)
    const c = b.c,
      w = woman ? 11 : 13
    c.beginPath()
    c.moveTo(-w, 0)
    c.quadraticCurveTo(0, p.mouth - p.jaw * 2, w, -0.6)
    c.quadraticCurveTo(0, p.mouth + p.jaw * 2, -w, 0)
    c.fillStyle = '#591e29'
    c.fill()
    c.lineWidth = 1.35
    c.strokeStyle = ink
    c.stroke()
    b.path('M-5 5Q0 7 6 4L1 8Z', shadow, 0)
    b.pop()
    if (!woman) {
      b.path(
        side
          ? 'M-18 25Q-14 13 3 16L10 21L4 20L0 19Q-7 27 -18 25Z'
          : 'M-19 27Q-16 14 0 16Q14 13 18 24L9 22L1 19Q-6 26 -19 27Z',
        hair,
        1.25,
      )
      b.path('M-14 22L-5 17L-8 21L0 17Q-4 21 -14 22', shine, 0)
    }
    b.pop()
  } else {
    b.path('M-39 -20Q-45 8 -28 31Q-12 47 15 39Q41 25 37 -18Z', woman ? hair : dark)
    b.path('M-32 -9Q-28 27 -11 31L-23 8Q-20 20 0 31L-5 -9Z', woman ? dark : hair, 0)
    if (woman) b.path('M-28 25Q0 50 28 21Q41 57 15 60Q-17 71 -28 25Z', dark)
  }
  if (woman) beret(b, side)
  else cap(b, side, back)
  b.pop()
}
function palm(b, kind, skin, shade) {
  const outline = {
    loose: 'M-7 -2L7 -2L10 9L7 22Q4 26 1 23L-4 23L-8 18L-9 6Z',
    grip: 'M-7 -2L7 -2L10 6Q12 13 7 16L0 19L-7 17L-10 10Z',
    reach: 'M-7 -2H6L11 11L9 22Q7 25 5 20L3 27Q0 30 -2 25L-5 26L-9 18Z',
  }
  b.path(outline[kind], skin, 1.2)
  b.path(
    kind === 'grip' ? 'M-6 2Q-14 7 -9 14L2 12Q7 10 1 7L-4 8' : 'M-6 1Q-14 7 -11 15Q-8 17 -7 11L-3 8',
    shade,
    1,
  )
  b.path(
    kind === 'grip' ? 'M6 6L8 13M2 12L3 17M-3 12L-2 17' : 'M-4 21L-5 13M1 22V14M5 20L6 13',
    null,
    0.94,
  )
}
export function character(role) {
  const woman = role === 'courier'
  const [skin, shade, , , , base, dark, light] = poses[role]
  const sleeves = [0, 1].map(() => new Skin([13, 15, 14, 13, 12, 13, 11, 10, 8.4]))
  const legs = [0, 1].map(() => new Skin([18, 19, 17, 15, 13, 14, 12, 10, 10]))
  return function draw(b, p) {
    const { sit, step, lean, swing, view } = p,
      back = view === 'rear',
      side = view === 'side'
    const rootY = -195 + sit * 86 - Math.abs(step) * 3
    const top = [lean, rootY - 140 + p.breath]
    b.push(0, 0)
    b.oval(0, 1, 91, 10, '#140f2080')
    for (let k = 0; k < 2; k++) {
      const s = k ? 1 : -1
      const hip = [s * (side ? 8 : 16), rootY]
      const foot = [p.feet[k][0], -12 - p.feet[k][1]]
      const dx = foot[0] - hip[0],
        dy = foot[1] - hip[1],
        d = Math.hypot(dx, dy)
      const bow =
        Math.sqrt(Math.max(0, 93 * 93 - (d * d) / 4)) * (0.44 + 0.55 * sit + (0.38 * p.feet[k][1]) / 22)
      const knee = [hip[0] + dx / 2 + (dy / d) * bow, hip[1] + dy / 2 - (dx / d) * bow]
      legs[k]
        .deform([[hip[0], hip[1] - 40], hip, knee, foot, [foot[0] + 2, 15]])
        .paint(b.c, woman ? '#423343' : '#273346', '#171e2f', '#545665')
      b.push(...foot)
      b.path(back ? 'M-10 -6H10L12 13H-12Z' : 'M-10 -7L10 -6Q12 2 24 3Q32 5 30 13H-12Z', '#32232d')
      b.path('M-10 8H10V12H-10Z', ink, 0)
      b.pop()
    }
    const arm = (k) => {
      const s = k ? 1 : -1
      const shoulder = [top[0] + s * (side ? 20 : 35), top[1] + 71 + s * p.roll]
      const wrist = p.hands[k] || [
        top[0] + s * (side ? 25 : 48) + s * swing,
        top[1] + 189 - Math.abs(swing) * 0.29,
      ]
      const dx = wrist[0] - shoulder[0],
        dy = wrist[1] - shoulder[1],
        d = Math.hypot(dx, dy) || 1
      const h = Math.sqrt(Math.max(0, 62 ** 2 - d * d * 0.25))
      const bend = p.hands[k] ? 1 : s * -0.28
      const elbow = [
        shoulder[0] + dx * 0.5 - (dy / d) * h * bend,
        shoulder[1] + dy * 0.5 + (dx / d) * h * bend,
      ]
      const a = p.angles[k] ?? Math.atan2(elbow[0] - wrist[0], wrist[1] - elbow[1])
      sleeves[k].deform([
        [shoulder[0] - s * 6, shoulder[1] - 32],
        shoulder,
        elbow,
        wrist,
        [wrist[0] - Math.sin(a) * 20, wrist[1] + Math.cos(a) * 20],
      ])
      sleeves[k].paint(b.c, base, dark, light)
      sleeves[k].patch(b.c, dark, 0, 0.85, 1, 0.85, 1, 0.96, 0, 0.96)
      sleeves[k].patch(b.c, brass, 0, 0.9, 1, 0.9, 1, 0.93, 0, 0.93)
      b.oval(...shoulder, 13.4, 11, base)
      b.push(...wrist, 1, a)
      palm(b, p.grips[k], skin, shade)
      b.pop()
    }
    arm(0)
    b.push(...top, 1, lean / 152)
    b.path('M-12 32L12 33L15 70L-18 65Z', shade)
    b.path(
      woman
        ? 'M-14 52L-39 64Q-46 83 -30 137L-48 245Q-15 256 43 243L31 132L39 67L11 53Z'
        : 'M-13 53L-42 65L-33 141L-41 217Q4 226 46 216L36 135L45 66L14 51Z',
      base,
      2,
    )
    b.path(
      woman
        ? 'M-35 66L-21 87L-17 139L-7 155L-22 152L-19 246L-46 244L-29 136Z'
        : 'M-37 70L-19 113L-10 137L-26 130L-20 214L-39 214L-31 140Z',
      dark,
      0,
    )
    b.path('M11 54L37 67L32 92L28 69Z', light, 0)
    if (back) {
      b.path('M-30 74Q0 87 30 74M0 83V210M-30 140H32', null, 1.2)
    } else {
      b.push(side ? 20 : view === 'front' ? 0 : 9, 0)
      b.path('M-20 60L0 112L17 60Z', ivory)
      b.path('M-6 66L5 67L1 74L6 101L1 114L-5 95L-2 74Z', ruby)
      b.path('M-13 52L-28 66L-18 72L-26 79L1 119L13 79L8 73L16 68L10 55L0 105Z', dark)
      b.path('M0 119V211M-26 170L-10 174', null, 1)
      for (const y of [124, 143, 175, 201]) {
        b.oval(5, y, 3.4, 3.4, ink)
        b.oval(4, y - 1, 2.5, 2.5, brass)
      }
      if (!woman) b.path('M-27 101H-9V109H-27ZM-20 101V109', brass, 1)
      b.pop()
    }
    b.path('M-33 145L35 143L36 154L-35 157Z', woman ? '#62332c' : '#241f2b')
    if (!back) b.path('M3 142H17V156H3Z', brass)
    if (woman) {
      b.push(-17, 70, 1, p.wind)
      b.path('M0 0L-48 11L-67 20L-55 23L-64 31L-24 19L4 11Z', '#28555a')
      b.pop()
      b.path('M-25 44Q-2 65 27 44L25 66Q9 78 -20 68L-30 55Z', '#246163')
      b.path('M-23 57Q-8 71 16 62L-1 70L-20 67Z', '#13363f', 0)
    }
    b.pop()
    b.push(...top)
    portrait(b, role, p)
    b.pop()
    arm(1)
    b.pop()
  }
}
