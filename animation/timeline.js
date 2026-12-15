import { focus, strideAt, page, holdPage } from './blocking.js'
import { ease } from './ease.js'
export { ease }
// Absolute seconds. Each sample is independent of frame rate and seek history.
export const duration = 54
export const station = [414, 150]
export const lines = [
  [5.6, 10, 0, 'The river road is closed. We’ll have to use the station.'],
  [11.3, 14.8, 0, 'Sergeant, how many people can the train carry?'],
  [18.5, 22.3, 1, 'Two hundred, sir. The last carriage is out of service.'],
  [25.3, 29.6, 2, 'I have the revised list from the hospital.'],
  [31, 34, 2, 'There are two hundred and twelve names.'],
  [39.8, 44.1, 1, 'Twelve more. The town bus could take them.'],
  [46, 50, 0, 'Agreed. Ask the mayor to send it to the station.'],
  [51.1, 52.5, 1, 'Yes, sir.'],
]
// Cut time, center x/y and horizontal field of view.
const shots = [
  [0, 480, 270, 960],
  [3.2, 357, 127, 316],
  [10.5, 312, 134, 347],
  [15, 476, 248, 798],
  [18.2, 529, 113, 272],
  [22.7, 675, 210, 568],
  [26.3, 743, 119, 300],
  [30, 644, 162, 456],
  [35, 640, 203, 250],
  [38, 553, 146, 386],
  [41.9, 582, 246, 752],
  [44.95, 413, 148, 505],
  [50.4, 480, 270, 960],
]
const ramp = (t, a, b) => ease((t - a) / (b - a))
const hold = (t, a, b, c, d) => ramp(t, a, b) - ramp(t, c, d)
const mix = (a, b, u) => a + (b - a) * u
export const blend = (a, b, u) => a.map((x, i) => mix(x, b[i], u))
export function shot(t) {
  const [start, x, y, width] = shots.filter((row) => row[0] <= t).pop()
  const w = width * (1 - ([3.2, 30, 44.95].includes(start) ? 0.045 : 0) * ramp(t, start, start + 4))
  return [x - w / 2, y - (w * 9) / 32, w, (w * 9) / 16]
}
function dialogue(t) {
  const line = lines.find(([a, b]) => t >= a && t < b)
  if (!line) return { speaker: -1, text: '', lip: 0, beat: 0 }
  const [a, b, speaker, text] = line
  const u = (t - a) / (b - a),
    syllable = u * text.length
  // Space the jaw openings around the written vowel groups until audio
  // alignment is available. Consonants and punctuation leave room for rests.
  const vowels = text.matchAll(/[aeiouy]+/gi)
  let lip = 0
  for (const match of vowels) {
    const distance = Math.abs(syllable - match.index - 0.5)
    lip = Math.max(lip, (1 - ease(distance / 1.32)) * (/[ao]/i.test(match[0]) ? 4 : 2.6))
  }
  return { speaker, text, lip, round: /[ou]/i.test(text[Math.floor(syllable)]) ? lip / 4 : 0 }
}

const attention = [
  [
    [0, 0.98],
    [9.7, 0.68, 0.55],
    [22.65, 0.93, 0.55],
    [34.2, 0.61, 0.56],
    [39, 0.8, 0.42],
    [44.1, 0.44, 0.55],
    [45.3, 0.77, 0.56],
  ],
  [
    [0, -0.67],
    [4.45, -1, 0.66],
    [10, -0.69, 0.5],
    [14.9, -1, 0.42],
    [17.3, -0.76, 0.6],
    [22.74, 0.87, 0.82],
    [33.4, 0.61, 0.5],
    [37.2, 0.1, 0.8],
    [39, -0.85, 0.68],
  ],
  [
    [0, -0.17],
    [22.55, -0.85, 0.52],
    [29.55, -0.25, 0.62],
    [32.8, -0.92, 0.64],
    [37, -0.63, 0.5],
    [45.3, -0.91, 0.51],
  ],
]
export function sample(t) {
  const speech = dialogue(t)
  const h = (...args) => hold(t, ...args),
    r = (a, b) => ramp(t, a, b)
  const sit = 1 - h(23.52, 25, 42.6, 44.35)
  const stride = strideAt(t, 15.25, 620, -75)
  const pass = r(33.42, 36),
    received = r(36.75, 38.93)
  const shift = h(22.95, 23.7, 23.86, 25.2) + h(42, 42.95, 44.1, 44.94)
  const present = h(33.75, 35.56, 37, 38.75)
  const paper = blend(
    blend(
      [724 + 61 * sit - 24 * shift, 184 + 70 * sit + 14 * shift + 10 * h(25, 26, 29, 30)],
      [645, 207],
      pass,
    ),
    [556, 184 + 36 * r(39.1, 40.6)],
    received,
  )
  const sheet = page(paper, 148 - 115 * present, -9 + 18 * pass - 8 * present)
  const cast = [
    {
      x: 275,
      dir: 1,
      pitch: 16 - 15 * r(9.55, 10.6) + 12 * h(34, 35, 38, 39),
      point: h(4.2, 5.5, 9.65, 10.97),
      target: station,
      think: h(0.45, 1.6, 3.35, 4.25),
      weight: -4 * h(3.5, 4, 4.1, 4.6) + 8 * h(4.22, 5.42, 9.6, 11.26),
      beat: h(11.6, 12.42, 12.74, 14.44) * 0.86 + 0.53 * h(47.6, 48.32, 48.6, 49.8),
      mood: 'Worried',
      intensity: 1 - r(9.4, 10) + 0.82 * h(31.5, 32.2, 44.3, 45.7),
      nod: h(44.7, 45.08, 45.2, 45.66),
    },
    {
      x: stride.x,
      dir: -1,
      stride,
      pitch: 9 * h(4.8, 5.6, 9.7, 10.35) + 23 * h(34, 35.4, 39.3, 40.3),
      beat: 0.54 * h(20, 20.46, 20.8, 21.87),
      read: received,
      grips: [
        holdPage(sheet, -1, 1, r(37.35, 38.86), r(38.5, 39)),
        holdPage(sheet, 1, -1, r(34.16, 36), r(35.86, 36.38)),
      ],
      mood: 'Worried',
      intensity: h(29.98, 30.76, 42, 43.7),
      nod: h(14.7, 15, 15.12, 15.44) + h(51, 51.38, 51.48, 52.05),
    },
    {
      x: 741 + 66 * sit,
      base: 741,
      dir: -1,
      sit,
      shift: shift * 19,
      pitch: 25 * (1 - r(22.54, 23.5)) + 22 * h(29.55, 30.5, 32.7, 33.8) + 12 * h(34, 35, 36.5, 37.8),
      grips: [
        holdPage(sheet, -1, 1, 1 - r(36.5, 38.2), 1 - r(36.31, 36.75)),
        holdPage(sheet, 1, -1, 1 - r(33.13, 34.6), 1 - r(32.86, 33.28)),
      ],
      mood: 'Worried',
      intensity: 1 - r(36, 38),
      read: 1 - pass,
      nod: h(49.4, 49.75, 49.87, 50.33),
    },
  ]
  cast.forEach((p, i) => {
    Object.assign(p, focus(t, attention[i]))
    if (i === 1) p.yaw += 13 * h(20.32, 20.64, 20.72, 21.04) - 9 * h(20.83, 21.17, 21.23, 21.57)
    p.lip = i === speech.speaker ? speech.lip : 0
    p.round = i === speech.speaker ? speech.round : 0
    p.squint = [h(1, 1.6, 3.2, 3.7), h(37.7, 38.3, 39, 39.8), h(29.6, 30.2, 31, 31.9)][i]
    p.inhale = lines.reduce(
      (v, [a, b, who]) => v + (who === i ? 1.9 * h(a - 0.55, a - 0.1, a + 0.14, b) : 0),
      0,
    )
    p.blink = [2.8, 10.52, 14.9, 22.9, 29.95, 38.8, 45.1, 51.6].reduce(
      (v, a) => v + h(a + i * 0.56 - 0.095, a + i * 0.56, a + i * 0.56 + 0.025, a + i * 0.56 + 0.16),
      0,
    )
  })
  return { cast, paper, sheet, speech, camera: shot(t) }
}
