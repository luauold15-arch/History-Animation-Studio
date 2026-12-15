import { cue, mix, ease } from './paint.js'
export const duration = 60
// Start, location, shot, landscape camera positions and portrait positions.
// Each format gets its own stage marks as well as its own lens.
export const shots = [
  [0, 'valley', 'establishing', [-87, 22, 0.9, 1.11], [-56, 0, 0.94, 1.04]],
  [6, 'street', 'tracking', [-135, 116, 1, 1], [-186, 110, 0.93, 0.93]],
  [12, 'street', 'close', [101, 145, 1.39, 1.44], [113, 133, 1.13, 1.18]],
  [15, 'office', 'exchange', [-4, 4, 1, 1.05], [0, 0, 0.98, 1]],
  [21, 'map', 'overhead', [0, 0, 1, 1.09], [0, 0, 1, 1]],
  [26, 'office', 'shoulder', [48, 91, 1.36, 1.53], [0, 18, 1.04, 1.15]],
  [31, 'office', 'rise', [102, 70, 1, 1], [0, 12, 0.93, 0.93]],
  [37, 'forest', 'train', [-97, 18, 0.96, 1.04], [-30, 0, 1, 1]],
  [41, 'platform', 'stride', [135, -105, 0.97, 1], [125, -80, 0.92, 0.93]],
  [46, 'platform', 'signal', [66, 80, 1.05, 1.17], [34, 34, 0.94, 0.97]],
  [51, 'forest', 'brakes', [74, 55, 1.1, 1], [40, 25, 1, 1]],
  [55, 'platform', 'arrival', [12, -6, 1.07, 0.95], [3, 3, 1, 0.91]],
]
export function camera(t, portrait) {
  let i = 0
  while (i + 1 < shots.length && shots[i + 1][0] <= t) i++
  const [start, place, id, wide, tall] = shots[i],
    end = shots[i + 1]?.[0] ?? duration
  const [x, y, a, b] = portrait ? tall : wide
  const u = cue(t, start, end)
  return { place, id, x: mix(x, y, u), zoom: mix(a, b, u), u, start, end }
}
export function beat(t, a, b, c, d) {
  return cue(t, a, b) - cue(t, c, d)
}
export function track(t, keys) {
  if (t < keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [a, x] = keys[i - 1],
      [b, y] = keys[i]
    if (t < b) return mix(x, y, cue(t, a, b))
  }
  return keys.at(-1)[1]
}
export function acting(role, t) {
  const courier = role === 'courier'
  const blink = (
    courier
      ? [7.52, 10.1, 13.31, 16.17, 20.16]
      : [15.57, 18.55, 26.93, 29.6, 32.22, 35.15, 43.15, 47.38, 49.91]
  ).reduce((v, a) => v + beat(t, a - 0.09, a, a + 0.02, a + 0.14), 0)
  const shock = courier ? beat(t, 11.95, 12.3, 12.97, 13.8) : beat(t, 26.6, 27.19, 27.63, 28.45)
  const resolve = courier ? cue(t, 13.24, 14.22) : cue(t, 29.42, 30.36)
  return {
    role,
    view: 'quarter',
    blink,
    open: 1 + shock * 0.36 - resolve * 0.16,
    brow: shock * 3 + 1 - resolve * 2,
    slope: 0.23 - 0.45 * resolve,
    asym: 1.2 * shock,
    cheek: shock + 0.4,
    look: 0.56,
    down: 0,
    jaw: shock * 3 + 0.17,
    mouth: -3 + resolve,
    nod: 0,
    turn: 0,
    tilt: 0,
    sit: 0,
    step: 0,
    breath: -1.9 * shock,
    lean: 0,
    roll: 0,
    wind: 0,
    feet: [
      [-18, 0],
      [18, 0],
    ],
    hands: [null, null],
    angles: [null, null],
    grips: ['loose', 'loose'],
    swing: 0,
  }
}
// Preserve a world-space footprint between consecutive swing phases.
export function walk(p, t, start, end, from, to, scale, count) {
  const step = (end - start) / count
  const distance = (to - from) / count
  const u = Math.max(0, Math.min(count, (t - start) / step))
  const travel = cue(u, 0, 0.47) - cue(u, count - 0.69, count)
  const x = from + distance * u
  for (let k = 0; k < 2; k++) {
    let pos = from + (k ? 1 : -1) * 16 * scale,
      up = 0
    for (let j = k; j < count; j += 2) {
      const f = cue(u, j + 0.06, j + 0.95)
      pos = mix(
        pos,
        j === count - 1
          ? to + 16 * scale
          : j === count - 2
            ? to - 16 * scale
            : from + distance * (j + 1.54),
        f,
      )
      up += 4 * f * (1 - f) * 18
    }
    p.feet[k] = [(pos - x) / scale, up]
  }
  p.step = (p.feet[0][1] + p.feet[1][1]) / 18
  p.swing = (p.feet[1][0] - p.feet[0][0]) * -0.52 * travel
  p.roll = p.swing * 0.13
  p.lean = 8 * travel + beat(u, count - 0.55, count - 0.1, count, count + 0.37) * 4
  p.wind = 0.1 + travel * 0.29 + p.swing * 0.002
  p.view = 'side'
  return x
}
