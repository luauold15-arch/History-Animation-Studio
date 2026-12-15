import { smooth, mix, lerp } from './skin.js'

// Monotone cubic pose curves preserve held poses and carry velocity through
// passing positions. Times are seconds on the scene clock.
export function track(...keys) {
  const tangent = keys.map(([t, x], i) => {
    if (i === 0 || i === keys.length - 1) return 0
    const a = (x - keys[i - 1][1]) / (t - keys[i - 1][0]),
      b = (keys[i + 1][1] - x) / (keys[i + 1][0] - t)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1]
    for (let i = 1; i < keys.length; i++) {
      const [b, y] = keys[i]
      if (t > b) continue
      const [a, x] = keys[i - 1],
        u = (t - a) / (b - a)
      return mix(x, y, smooth(u)) + (b - a) * u * (1 - u) * ((1 - u) * tangent[i - 1] - u * tangent[i])
    }
    return keys.at(-1)[1]
  }
}
const eye = track(
  [0, -0.44],
  [1.28, -0.46],
  [1.4, -0.12],
  [2, -0.12],
  [2.11, 1],
  [3.6, 0.92],
  [6.4, 0.8],
  [9, 0.27],
  [10.05, 0.28],
  [10.8, 0.85],
  [11.65, 0.34],
  [12.14, 0.1],
  [12.25, -1],
  [14.5, -0.85],
)
const neck = track(
  [0, -27],
  [1.6, -21],
  [2.22, -21],
  [2.56, 7],
  [2.93, 51],
  [3.57, 68],
  [4.48, 83],
  [6.2, 80],
  [7.6, 64],
  [9.7, 40],
  [11.7, 36],
  [12.38, 39],
  [12.73, 6],
  [13.22, -54],
  [13.53, -48],
  [15, -48],
)
const body = track(
  [0, -14],
  [2.51, -14],
  [2.82, -7],
  [3.57, 38],
  [4.33, 77],
  [5.95, 83],
  [6.94, 49],
  [8.2, 60],
  [9.64, 22],
  [12.71, 22],
  [13.52, -23],
  [13.84, -19],
)
const tilt = track(
  [0, 7],
  [1.8, 12],
  [2.38, 1],
  [3.68, 4],
  [6.55, 9],
  [7.93, 18],
  [9.4, 11],
  [11.9, 17],
  [12.4, 9],
  [13.15, -3],
  [14, 0],
)
const breath = track(
  [0, 0],
  [1.28, 1.8],
  [1.98, 1],
  [2.43, 3],
  [3.79, 0],
  [6.63, 1],
  [7.55, 0],
  [9.66, 1.8],
  [10.6, 0.8],
  [11.42, 2.9],
  [12.3, 2.9],
  [13.7, 0.35],
  [14.68, 1],
)
const balance = track(
  [0, 0],
  [2.84, 0],
  [3.45, -9],
  [3.84, -5],
  [4.3, 29],
  [4.96, 110],
  [5.62, 191],
  [6.27, 266],
  [6.75, 292],
  [7.04, 289],
  [7.54, 296],
  [8.26, 305],
  [9.51, 287],
  [10.4, 289],
  [12.67, 289],
  [13.54, 280],
  [14.41, 283],
)
const lean = track(
  [0, -2],
  [2.53, -2],
  [3.44, 1],
  [3.85, 6],
  [4.85, 3],
  [6.12, 4],
  [6.78, -2],
  [7.12, 1],
  [8.16, 18],
  [8.47, 17],
  [9.64, -2],
  [10.09, 1],
  [11.86, 4],
  [12.4, 2],
  [13.58, -4],
  [14.26, -2],
)
const think = track([0, 1], [2.62, 1], [2.9, 0.92], [3.5, 0.15], [3.86, 0])
const reach = track([6.78, 0], [7.21, 0.16], [7.68, 0.75], [8.08, 1])
const lift = track([8.35, 0], [8.68, 0.14], [9.46, 0.94], [9.83, 1])
const release = track([12.48, 0], [13.54, 1])
const surprise = track(
  [2, 0],
  [2.3, 0.87],
  [2.61, 0.66],
  [3.65, 0],
  [10.44, 0],
  [10.76, 0.56],
  [11.36, 0],
)
const worry = track([9.56, 0], [10.4, 0.36], [11.37, 1], [12.66, 0.82], [13.69, 0])
const resolve = track([12.8, 0], [13.45, 0.94], [14.21, 0.76])
const hem = track(
  [0, 0],
  [3.74, -3],
  [4.43, 4],
  [5, -5],
  [5.68, 4],
  [6.31, -5],
  [6.93, 4],
  [7.28, 0],
  [8.3, -3],
  [9.74, 3],
  [10.11, 0],
  [13.36, 4],
  [13.99, -1],
  [14.37, 0],
)
const blinks = [1.65, 2.76, 6.76, 9.16, 11.89, 12.82, 14.64]
function foot(t, x, steps) {
  for (const [at, to] of steps) {
    if (t < at) break
    if (t >= at + 0.57) {
      x = to
      continue
    }
    const u = (t - at) / 0.57
    return [mix(x, to, smooth(u)), 445 - 19 * 16 * u * u * (1 - u) * (1 - u)]
  }
  return [x, 445]
}
const farSteps = [
  [3.91, 333],
  [5.22, 493],
  [6.49, 535],
]
const nearSteps = [
  [4.56, 412],
  [5.87, 573],
]
const handAngle = track(
  [8.41, 0],
  [8.86, -0.32],
  [9.41, -0.09],
  [9.82, -0.15],
  [11.23, -0.08],
  [12.61, -0.08],
  [13.55, 0.3],
)
export const views = ['Directed', 'Front', 'Three-quarter', 'Profile', 'Rear']
export function sample(t, view = 0) {
  const override = [0, 0, 43, 88, 180][view]
  const yaw = view ? override : neck(t),
    turn = view ? override : body(t)
  const feet = [foot(t, 286, farSteps), foot(t, 243, nearSteps)]
  const swing = (feet[0][0] - feet[1][0]) / 86
  const travel = smooth((t - 3.73) / 0.56) * (1 - smooth((t - 6.22) / 0.68))
  const rise = (890 - feet[0][1] - feet[1][1]) * 0.23
  const dip = 25 * (smooth((t - 7.1) / 0.9) - smooth((t - 8.47) / 0.85))
  const hip = [265 + balance(t), 260 - rise + 2.3 * travel + dip]
  const angle = (lean(t) * Math.PI) / 180
  const chest = [hip[0] + 123 * Math.sin(angle), hip[1] - 123 * Math.cos(angle) - breath(t)]
  const head = [chest[0] + 42 * Math.sin(angle) + yaw * 0.085, chest[1] - 45 + tilt(t) * 0.15]
  const blink = blinks.reduce((a, b) => Math.max(a, 1 - smooth(Math.abs(t - b) / 0.104)), 0)
  const startle = surprise(t),
    concern = worry(t),
    firm = resolve(t)
  const face = {
    yaw,
    eye: eye(t),
    pitch: tilt(t),
    blink,
    lids: 1 + 0.32 * startle - 0.21 * firm - 0.1 * think(t),
    brow: 2.6 * startle + concern - 1.1 * firm,
    slant: concern * 2.4 - 1.74 * firm + think(t) * 0.73,
    cheek: concern + 0.56 * firm,
    jaw: 1.6 * startle + 0.65 * concern,
    lips: concern * 2 + firm * 0.65,
    viseme: startle > 0.32 ? 'round' : firm > 0.4 ? 'pressed' : 'rest',
  }
  const up = lift(t),
    down = release(t)
  const paper = {
    x: mix(708, 634, up) - down * 15,
    y: mix(287, 211, up) + down * 52 + concern * 4,
    angle: handAngle(t),
    up,
  }
  const grip = [
    paper.x - 16 * Math.cos(paper.angle) - 3 * Math.sin(paper.angle),
    paper.y - 16 * Math.sin(paper.angle) + 3 * Math.cos(paper.angle),
  ]
  const hands = [
    [chest[0] + 30 + travel * (-swing * 42 - 21), chest[1] + 124 - travel * 13],
    [chest[0] - 48 + travel * (28 + swing * 42), chest[1] + 123 - travel * 13],
  ]
  const r = reach(t)
  hands[0] = lerp(hands[0], grip, r)
  hands[0][1] -= 23 * 4 * r * (1 - r)
  hands[1] = lerp(hands[1], [head[0] + 9, head[1] + 41], think(t))
  const camera =
    t < 3.8
      ? [278, 146, 478]
      : t < 7.1
        ? [480, 270, 960]
        : t < 9.07
          ? [624, 190, 601]
          : t < 12.45
            ? [591, 158, 395]
            : [537, 166, 473]
  const pose = {
    t,
    hip,
    chest,
    head,
    angle,
    turn,
    face,
    feet,
    hands,
    paper,
    grip,
    camera,
    swing,
    travel,
    hem: hem(t),
    reach: r,
    think: think(t),
  }
  if (!view) return pose
  const profile = view === 3,
    spread = profile ? 9 : 19
  return {
    ...pose,
    study: true,
    t: 0,
    hip: [442, 260],
    chest: [442, 137],
    head: [442, 92],
    angle: 0,
    feet: [
      [442 + spread, 445],
      [442 - spread, 445],
    ],
    hands: [
      [442 + spread * 2.65, 260],
      [442 - spread * 2.65, 260],
    ],
    face: {
      ...face,
      eye: 0,
      pitch: 0,
      blink: 0,
      lids: 1,
      brow: 0,
      slant: 0,
      cheek: 0,
      jaw: 0,
      lips: 0,
      viseme: 'rest',
    },
    camera: [442, 253, 826],
    swing: 0,
    travel: 0,
    hem: 0,
    reach: 0,
    think: 0,
  }
}
