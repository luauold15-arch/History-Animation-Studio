import { blend, station } from './timeline.js'
// Measurements are stage units. Local +Y runs down each bone.
const ink = '#241f28',
  linen = '#fff0ce',
  brass = '#e6b762'
const path = (d, c = 'none', w = 1) => `<path d="${d}" fill="${c}" stroke-width="${w}"/>`
const part = (name, art) => `<g data-part="${name}">${art}</g>`
const pair = (fn) => [-1, 1].map(fn).join('')
const mirror = (s, art) => `<g transform="scale(${s} 1)">${art}</g>`
const palettes = {
  Officer: ['#526874', '#253343', '#849597', '#df996a', '#a25740', '#59433b'],
  Soldier: ['#858359', '#434536', '#b4a573', '#a96042', '#6c372e', '#241e23'],
  Diplomat: ['#614959', '#342938', '#987075', '#eaba8b', '#b67054', '#d1c3ad'],
}
export const roles = Object.keys(palettes)
export const expressions = {
  Neutral: [0, 0, 0],
  Angry: [-2, -1, -1],
  Sad: [2, -1, -2],
  Surprised: [0, 3, 2],
  Worried: [1.6, 1, -1],
}

function portrait(role) {
  const [cloth, dark, light, skin, tan, hair] = palettes[role]
  const civilian = role === 'Diplomat',
    officer = role === 'Officer'
  const hat = civilian
    ? path(
        'M-19 2Q-26 -16 -18 -21L-20 -25Q-9 -34 5 -29Q19 -29 21 -16L16 -7L11 -17Q-4 -13 -11 -19L-15 3Z',
        hair,
      ) + path('M-18 -16Q-12 -26 4 -26M-15 -15Q-11 -21 -3 -22M14 -21L18 -13', 'none', 0.7)
    : officer
      ? path('M-21 -9L-32 -21Q-35 -28 2 -34Q29 -34 33 -24L22 -11Z', cloth) +
        path('M-21 -15Q0 -22 22 -15L21 -9H-20Z', dark) +
        path('M-18 -11Q0 -15 21 -11L32 -7Q28 -3 12 -6Z', ink) +
        path('M-19 -13Q2 -10 21 -14M-5 -24L1 -21L8 -25L4 -18L0 -17Z', brass, 0.6)
      : path('M-21 -7L-22 -22L8 -31L22 -19L20 -10Q-2 -14 -21 -7Z', cloth) +
        path('M-21 -7L-21 -16L15 -24L21 -11Q-2 -14 -21 -7Z', dark) +
        path('M8 -19L12 -20L11 -16L8 -15Z', brass, 0.6)
  return part(
    'head',
    path(
      civilian
        ? 'M-19 -10Q-19 -27 4 -24Q22 -22 18 1L16 17L6 26L-6 25L-17 15Z'
        : 'M-18 -12Q-14 -28 8 -23Q20 -20 18 1L16 14L8 24L-5 24L-16 15Z',
      skin,
    ) +
      path('M-18 -12L14 -11L-7 -7L-12 3L-6 10L-9 16L2 23L-5 23L-16 14Z', tan, 0) +
      path('M14 -8L18 -7L17 8L13 15L15 5Z', '#ffe3a4', 0) +
      path('M-10 16L-4 20L6 21L12 17L8 23L-5 23Z', tan, 0) +
      path('M-18 -8L-12 -11L-15 7L-19 5Z', hair) +
      part(
        'ear',
        path('M-16 1Q-24 -5 -20 7Q-19 12 -15 10', skin, 0.8) + path('M-19 3L-17 6L-18 8', 'none', 0.6),
      ) +
      part(
        'features',
        pair((s) =>
          mirror(
            s,
            path('M2 -5L13 -6L11 1L4 3Z', tan, 0) +
              part(
                'eye' + s,
                path('M3 0Q7 -3.4 11 -.4Q7 2.7 3 0Z', linen, 0.65) +
                  part('pupil' + s, '<circle cx="7" cy="0" r="1.55" fill="#271e22" stroke="none"/>'),
              ) +
              part('brow' + s, path('M2 -4L3 -6L9 -7L13 -5L9 -5.5Z', hair, 0.45)) +
              path('M5 3L10 2M7 9L10 14', 'none', 0.45) +
              (civilian ? path('M1 -3Q7 -5 13 -3Q15 6 7 5Q2 5 1 -3Z', 'none', 0.9) : ''),
          ),
        ) +
          (civilian ? path('M-1 -2H1M-7 -10L4 -11', 'none', 0.6) : '') +
          part('nose', path('M0 -3L4 7L0 8L-2 7', tan, 0.75)) +
          (officer ? path('M-9 13L-6 9L0 8L6 9L9 13L1 11Z', hair, 0.6) : '') +
          '<path data-part="mouth" fill="#562c2b" stroke-width=".8"/>' +
          path('M-3 18L3 18', 'none', 0.6),
      ) +
      hat,
  )
}
function jacket(role) {
  const [cloth, dark, light, skin, tan] = palettes[role]
  const civil = role === 'Diplomat'
  return part(
    'coat',
    path('M-12 4L-13 -37H13L12 4Z', tan) +
      path(
        'M-12 -15L-45 -3L-39 42L-31 91L-39 145Q0 151 39 145L31 91L40 42L45 -3L13 -15L0 32Z',
        cloth,
        1.6,
      ) +
      path('M20 -10L41 -4L32 12L29 28L22 16L27 4Z', light, 0) +
      path('M-43 -2L-27 10L-21 45L-9 61L-26 54L-13 77L-20 116L-10 147L-38 144L-30 90Z', dark, 0) +
      path('M-14 -14L0 -6L14 -14L0 51Z', linen) +
      path('M-6 -6L5 -6L2 1L6 27L0 50L-5 25L-2 1Z', '#793436') +
      pair((s) =>
        mirror(
          s,
          path('M13 -17L27 3L17 6L25 10L0 55Z', dark) +
            path('M14 -14L23 2L17 4M6 39L21 11', 'none', 0.7) +
            path('M12 113L32 109L32 116L13 121Z', cloth) +
            (civil
              ? ''
              : path('M11 43H34L32 69L13 70ZM11 43L22 51L34 43M20 51V69', cloth) +
                path('M23 -10L45 -4L42 1L22 -5Z', light)),
        ),
      ) +
      path('M0 54V145M-30 85L-19 89M31 77L14 87') +
      [60, 78, 99, 131]
        .map((y) => `<circle cx="4" cy="${y}" r="2.2" fill="${civil ? ink : brass}"/>`)
        .join('') +
      (civil
        ? path('M12 42L21 34L24 38L30 34L32 41Z', linen)
        : path('M-33 87H33V98H-33Z', '#57362d') +
          path('M-7 86H7V99H-7Z', brass) +
          (role === 'Officer'
            ? path('M12 32H34V39H12Z', '#ac4835') + path('M17 32H20V39H17ZM25 32H29V39H25Z', brass, 0)
            : path('M-33 -6L32 87H20L-43 -2Z', '#70503b'))),
  )
}
export function build(svg, role) {
  const [cloth, dark, light, skin, tan] = palettes[role]
  const root = document.createElementNS(svg.namespaceURI, 'g')
  root.setAttribute('data-role', role)
  root.innerHTML =
    '<ellipse data-part="shadow" rx="82" ry="12" opacity=".45" fill="#1b1523" stroke="none"/>' +
    pair(
      (s) =>
        part(
          'thigh' + s,
          path('M-18 -9L19 -9L15 57L11 97H-13L-19 45Z', dark) + path('M8 8L14 42L5 89L8 48Z', cloth, 0),
        ) +
        part(
          'shin' + s,
          path('M-13 -4L11 -5L15 22L10 94H-10L-14 18Z', dark) +
            path('M-11 2L6 7L-9 9M8 12L4 80M-9 78L7 84', 'none', 1.2),
        ) +
        part(
          'shoe' + s,
          path('M-11 -7H10L17 2Q35 4 32 12H-12Z', '#31252a') + path('M11 1L18 5L28 7', light, 0.3),
        ),
    ) +
    jacket(role) +
    portrait(role) +
    pair(
      (s) =>
        part(
          'upper' + s,
          path('M-13 1Q-9 -14 8 -9L15 -2L12 34L14 56L11 68H-12L-15 56L-12 37Z', cloth) +
            path('M-13 3L-6 11L-7 48L3 56L-8 54L1 64H-11L-14 56Z', dark, 0) +
            path('M-6 -7Q5 -11 13 0L9 19L9 3Z', light, 0),
        ) +
        part(
          'lower' + s,
          '<circle r="11" fill="' +
            cloth +
            '"/>' +
            path('M-12 -3Q0 -8 12 -4L13 12L9 62H-10L-14 17Z', cloth) +
            path('M-12 0L-4 12L-5 57L-9 58L-13 13Z', dark, 0) +
            path('M-10 49H10V58H-10Z', dark) +
            path('M5 51L8 52L7 55L4 54Z', brass, 0.45) +
            path('M-8 60H8V64H-8Z', linen),
        ) +
        part(
          'hand' + s,
          path('M-7 0H7L10 13L5 24L-4 23L-8 15Z', skin) +
            part('index' + s, path('M4 11L5 30Q7 34 9 30V11', skin, 0.9)) +
            path('M-6 2Q-12 9 -8 17L-4 11L0 8', tan, 0.8) +
            path('M-4 20L-2 15M0 21L2 16', 'none', 0.7),
        ),
    )
  svg.append(root)
  return Object.fromEntries([...root.querySelectorAll('[data-part]')].map((el) => [el.dataset.part, el]))
}

const degrees = 180 / Math.PI
const angle = ([x, y], [u, v]) => Math.atan2(x - u, v - y) * degrees
// Two-link inverse kinematics. Clamp at full extension and use a fixed
// bend side to avoid flipping the elbow when a target crosses the body.
export function solve([x, y], [u, v], a, b, side) {
  const dx = u - x,
    dy = v - y,
    len = Math.hypot(dx, dy) || 0.001
  const d = Math.min(a + b, Math.max(Math.abs(a - b) + 0.001, len))
  const along = (a * a - b * b + d * d) / (2 * d)
  const normal = side * Math.sqrt(Math.max(0, a * a - along * along))
  return [x + (dx * along - dy * normal) / len, y + (dy * along + dx * normal) / len]
}
export function pose(parts, p, paper, i) {
  const move = (id, [x, y], r = 0, sx = 1, sy = 1) => {
    const el = parts[id]
    const next = `translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`
    if (el.getAttribute('transform') !== next) el.setAttribute('transform', next)
  }
  const bone = (id, a, b, length) =>
    move(id, a, angle(a, b), 1, Math.hypot(a[0] - b[0], a[1] - b[1]) / length)
  const {
    x,
    dir,
    sit = 0,
    stride,
    point = 0,
    think = 0,
    beat = 0,
    read = 0,
    reach = 0,
    gaze,
    pitch,
    nod = 0,
    shift = 0,
  } = p
  const step = stride ? stride.lift[0] - stride.lift[1] : 0
  const hipY = 250 + 91 * sit + 4 * Math.abs(step)
  const hipX = x + (stride?.weight || 0) + dir * (point * 4 + beat * 2)
  const lean = dir * (point * 6 + beat * 2 + shift + think * 3 + read * 3 + Math.abs(step) * 3)
  const rad = lean / degrees
  const cx = hipX + 119 * Math.sin(rad),
    cy = hipY - 119 * Math.cos(rad)
  move('shadow', [x - 39 * sit, 448])
  move('coat', [cx, cy], lean)
  const head = [cx + 45 * Math.sin(rad) + gaze * 3, cy - 47 + nod * 4 + pitch * 0.12]
  move('head', head, lean * 0.6 + dir * (pitch + nod * 13 + beat * 3))
  move('features', [gaze * 6, pitch * 0.09], 0, 1 - Math.abs(gaze) * 0.14)
  move('ear', [0, 0], 0, gaze > 0 ? 1 : -1)
  parts.ear.style.opacity = Math.min(1, Math.abs(gaze) * 3)
  move('nose', [0, 0], 0, gaze)
  const [slant, lift, curve] = blend(expressions.Neutral, expressions[p.mood], p.intensity ?? 1)
  parts.mouth.setAttribute('d', `M-6 14q6 ${curve - p.lip} 12 0q-6 ${curve + p.lip} -12 0Z`)
  for (const s of [-1, 1]) {
    move('eye' + s, [0, 0], 0, 1, p.blink ? 0.08 : 1 + lift * 0.1)
    move('pupil' + s, [gaze * 1.85, pitch * 0.034])
    move('brow' + s, [0, -lift * 0.65], s * slant * 6)
    const k = s === -1 ? 0 : 1
    const ankle = [
      (stride ? (stride.origin ?? 620) + stride.feet[k] : x) + s * 23 + dir * 86 * sit,
      436 - (stride ? stride.lift[k] * 17 : 0),
    ]
    const hip = [hipX + s * 17, hipY]
    const knee = solve(hip, ankle, 94, 93, -dir)
    bone('thigh' + s, hip, knee, 94)
    bone('shin' + s, knee, ankle, 93)
    move('shoe' + s, ankle, 0, dir)
    const shoulder = [cx + s * 40, cy + s * 40 * Math.sin(rad)]
    let wrist = [cx + s * (54 + step * 13), cy + 128 - 16 * Math.abs(step)]
    let rotation = -s * 6
    const speaking = s === dir
    if (speaking) {
      wrist = blend(wrist, [cx + s * 122, cy + 42], beat)
      rotation -= s * 72 * beat
    }
    if (s === dir) {
      wrist = blend(wrist, [head[0] + dir * 11, head[1] + 47], think)
      rotation = rotation * (1 - think) - dir * 163 * think
    }
    const grip = i === 1 ? (s === 1 ? reach : read) : i === 2 ? (s === -1 ? reach : read) : 0
    if (grip) {
      const side = s * (2 * read - 1)
      wrist = blend(wrist, [paper[0] + side * 32, paper[1] + 17], grip)
      rotation = rotation * (1 - grip) + (s * 180 - side * 29) * grip
    }
    const aim = s === dir ? point : 0
    wrist = blend(wrist, i === 0 ? [station[0] - 32, station[1] + 7] : [cx + dir * 127, cy + 20], aim)
    rotation = rotation * (1 - aim) - dir * 90 * aim
    // Project the bend into depth as the hand moves from the chest to a reach.
    const outward = s * (wrist[0] - shoulder[0])
    const bend = Math.max(-1, Math.min(1, (outward - 18) / 22))
    const elbow = solve(shoulder, wrist, 66, 64, s * bend)
    // Reading draws both upper arms in, forearms angled toward the viewer.
    elbow[0] -= s * 25 * read * grip
    elbow[1] += 20 * read * grip
    bone('upper' + s, shoulder, elbow, 66)
    bone('lower' + s, elbow, wrist, 64)
    move('hand' + s, wrist, rotation)
    move('index' + s, [0, 0], 0, 1, 0.64 + 0.36 * aim)
  }
}
