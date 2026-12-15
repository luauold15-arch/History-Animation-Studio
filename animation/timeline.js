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
  [10.5, 308, 115, 269],
  [15, 476, 248, 798],
  [18.2, 529, 113, 272],
  [22.7, 678, 196, 559],
  [26.3, 743, 119, 300],
  [30, 644, 162, 456],
  [35, 640, 203, 250],
  [38, 565, 132, 334],
  [44.6, 389, 140, 466],
  [50.4, 480, 270, 960],
]
export const ease = (x) => {
  x = Math.max(0, Math.min(1, x))
  return x * x * (3 - 2 * x)
}
const ramp = (t, a, b) => ease((t - a) / (b - a))
const hold = (t, a, b, c, d) => ramp(t, a, b) - ramp(t, c, d)
const mix = (a, b, u) => a + (b - a) * u
export const blend = (a, b, u) => a.map((x, i) => mix(x, b[i], u))
export function shot(t) {
  const [start, x, y, width] = shots.filter((row) => row[0] <= t).pop()
  const w = width * (1 - (width === 960 ? 0 : 0.035) * ramp(t, start, start + 4))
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
  return { speaker, text, lip, beat: hold(u, 0, 0.23, 0.35, 0.74) + 0.45 * hold(u, 0.71, 0.81, 0.84, 1) }
}
// Two planted steps. The trailing foot closes at the destination.
function walk(t) {
  const a = ramp(t, 15.3, 16.37),
    b = ramp(t, 16.29, 17.62)
  return {
    x: 620 - (75 * (a + b)) / 2,
    feet: [-75 * a, -75 * b],
    lift: [Math.sin(a * Math.PI), Math.sin(b * Math.PI)],
    weight: hold(t, 15, 15.25, 15.32, 15.69) * 5 - 6 * hold(t, 15.7, 16.2, 16.7, 17.7),
  }
}
export function sample(t) {
  const speech = dialogue(t)
  const h = (...args) => hold(t, ...args),
    r = (a, b) => ramp(t, a, b)
  const sit = 1 - h(23.25, 25.18, 42, 44.55)
  const stride = walk(t)
  const pass = r(33.5, 36.2),
    received = r(36.65, 38.65)
  const paper = blend(blend([738 + 43 * sit, 182 + 88 * sit], [645, 207], pass), [548, 187], received)
  const turn = h(23, 24, 38.8, 39.65)
  const cast = [
    {
      x: 275,
      dir: 1,
      gaze: 1 - 0.55 * r(10, 11) + 0.46 * h(23, 24, 38, 39) + 0.47 * h(43, 44, 45, 46),
      pitch: 17 - 16 * r(10, 11) + 10 * h(34, 35, 38, 39),
      point: h(4.2, 5.5, 9.65, 10.97),
      think: h(0.35, 1.8, 3.25, 4.25),
      mood: t < 10 ? 'Worried' : 'Neutral',
      nod: h(44.65, 45.1, 45.24, 45.64),
    },
    {
      x: stride.x,
      dir: -1,
      gaze: -0.78 + 1.65 * turn - 0.85 * h(37, 38, 39, 39.6),
      pitch: 8 * h(5, 6, 10, 11) + 25 * h(34, 36, 39, 40),
      stride,
      reach: r(34.05, 36.05),
      read: r(36.8, 38.95),
      mood: t >= 30 && t < 44 ? 'Worried' : 'Neutral',
      nod: h(14.6, 15, 15.1, 15.5) + h(51, 51.45, 51.55, 52.1),
    },
    {
      x: 741 + 49 * sit,
      dir: -1,
      sit,
      gaze: -0.3 - 0.65 * r(22.7, 23.6) + 0.5 * h(29.6, 30.5, 33, 34),
      pitch: 26 * (1 - r(22.6, 23.6)) + 23 * h(29.6, 30.6, 33, 34) + 10 * h(34, 35, 36.5, 37.8),
      reach: 1 - r(36.5, 38.25),
      read: 1 - r(33.45, 35.55),
      mood: t < 36 ? 'Worried' : 'Neutral',
      nod: h(49, 49.55, 49.7, 50.3),
    },
  ]
  cast.forEach((p, i) => {
    p.intensity = [1 - r(9.4, 10), h(30, 30.6, 43, 44), 1 - r(35.5, 36)][i]
    p.lip = i === speech.speaker ? speech.lip : 0
    p.beat = i === speech.speaker ? speech.beat : 0
    p.blink = [2.8, 10.52, 14.9, 22.9, 29.95, 38.8, 45.1, 51.6].some(
      (a) => Math.abs(t - a - i * 0.56) < 0.075,
    )
    p.shift = i === 2 ? 13 * (h(23, 23.7, 24, 25.4) + h(41.7, 42.35, 44, 44.8)) : 0
  })
  return { cast, paper, speech, camera: shot(t) }
}
