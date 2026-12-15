// Local coordinates in each joint start at its pivot. The floor is y=360.
export const costumes = {
  Officer: ['#59767c', '#283c4b', '#edac77', '#be6546'],
  Soldier: ['#979051', '#505337', '#ab6042', '#71372f'],
  Diplomat: ['#80505a', '#402e40', '#ffd09b', '#d98362'],
}
export const faces = {
  Neutral: [0, 1, 0, 1],
  Angry: [7, 0.72, -6, 2],
  Sad: [-6, 0.76, -12, 1],
  Surprised: [-1, 1.25, 0, 13],
  Worried: [-8, 1, -7, 6],
}
export const actions = ['Idle', 'Turn', 'Walk', 'Point', 'Gesture']
const ink = '#251d29',
  gold = '#ffca69',
  paper = '#fff1cb'
const path = (d, c = 'none', w = 3) => `<path d="${d}" fill="${c}" stroke-width="${w}"/>`
const oval = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`
const joint = (id, art) => `<g data-part="${id}">${art}</g>`
const at = (transform, art) => `<g transform="${transform}">${art}</g>`
const pair = (draw) => [-1, 1].map(draw).join('')

export function character(role, x, y, size, direction) {
  const [cloth, shade, skin, tan] = costumes[role]
  const civilian = role === 'Diplomat',
    chief = role === 'Officer'
  const legs = pair((s) =>
    joint(
      'leg' + s,
      path('M-18 -9L17 -8L13 60H-14Z', shade) +
        joint(
          'knee' + s,
          path('M-14 -7L14 -7L11 43Q35 45 30 57H-15Z', civilian ? shade : '#493336') +
            path('M-14 41Q-2 45 12 41Q34 45 30 57H-15Z', ink) +
            path('M-10 1L-9 34', '#0000', 2),
        ),
    ),
  )
  const coat =
    path('M-22 135Q-56 138 -58 156L-46 217L-53 265Q-2 276 53 265L46 217L59 154Q55 138 22 135Z', cloth) +
    path('M-51 151L-29 173L-22 229L-6 267L-51 264L-44 216Z', shade, 0) +
    path('M-23 133L0 201L23 133Z', paper) +
    path('M-8 148L0 154L-5 183L0 197L6 182L2 154L9 148Z', '#9f3936', 2) +
    pair((s) =>
      at(
        'scale(' + s + ' 1)',
        path('M22 131L37 148L24 153L32 162L0 204Z', shade, 2) +
          (civilian
            ? path('M24 190L42 187M24 237H45')
            : path('M15 192H42V213H15ZM15 192L29 201L42 192', cloth, 2) +
              path('M30 140L55 146L53 153L28 146Z', chief ? gold : shade, 2)),
      ),
    ) +
    path('M0 204V268', 'none', 2) +
    [209, 234, 254].map((y) => oval(6, y, 3, 3, civilian ? ink : gold)).join('') +
    (civilian
      ? path('M23 189L28 180L32 185L38 179L41 187Z', paper, 2)
      : path('M-47 219H47V232H-47Z', '#513336') +
        path('M-9 218H9V233H-9Z', gold) +
        (chief
          ? path('M15 176H40V185H15Z', '#c84135', 2) + path('M23 177H31V184H23Z', gold, 0)
          : path('M-43 150L37 219H20L-51 164Z', '#724530')))
  const arm = (s) =>
    joint(
      'arm' + s,
      path('M-14 1Q-3 -17 13 -3L15 57L-16 59L-18 29Z', cloth) +
        path('M-15 4L-4 37L-7 55L-14 55Z', shade, 0) +
        joint(
          'elbow' + s,
          path('M-16 -5Q0 -12 15 -4L13 50H-13Z', cloth) +
            path('M-13 34H13V45H-13Z', chief ? gold : shade, 2) +
            joint(
              'hand' + s,
              path('M-10 0L10 0Q18 14 8 24Q-6 31 -12 19Z', skin) +
                joint('finger' + s, path('M-4 4L-4 30Q0 37 4 30L5 4', skin)) +
                path('M-11 17Q-21 4 -11 2L0 11Q3 19 -5 16L-9 13', skin, 2) +
                path('M-6 24V19M0 25V20', 'none', 2),
            ),
        ),
    )
  const hat = civilian
    ? path(
        'M-57 77Q-78 29 -48 17Q-52 -1 -19 6Q35 -13 56 21L65 16Q62 49 33 43Q-11 18 -33 52L-47 79Z',
        '#cdc0a7',
      ) + path('M-50 34Q-29 8 15 16M-41 39Q-15 17 20 26', '#0000', 2)
    : chief
      ? path('M-59 49L-77 20Q-82 4 -5 -4Q51 -9 78 13Q86 26 57 44L55 59L-50 58Z', cloth) +
        path('M-58 40Q8 28 59 38L57 54H-55Z', shade) +
        path('M-48 53Q10 45 56 51Q97 68 37 65Z', ink) +
        path('M-52 43Q5 53 56 42M-3 20L13 26L29 18L23 34L13 40L2 32Z', gold, 2)
      : path('M-60 66Q-76 19 -54 23L30 1L64 36L54 55Q-7 39 -60 66Z', cloth) +
        path('M-60 66L-62 35L39 13L58 47Q-10 40 -60 66Z', shade) +
        oval(29, 31, 6, 7, gold)
  const face =
    pair((s) =>
      at(
        'translate(' + s * 23 + ' 81) scale(' + s + ' 1)',
        joint(
          'eye' + s,
          oval(0, 0, 15, 12, paper) +
            joint('iris' + s, oval(0, 0, 5, 8, ink) + oval(2, -3, 1, 1, paper)),
        ) +
          joint('brow' + s, path('M-15 0Q1 -8 16 0L9 -6Q-2 -12 -15 -6Z', civilian ? '#ad9481' : ink, 2)),
      ),
    ) +
    path('M2 82L12 99L0 101', tan, 2) +
    (chief ? path('M1 104Q-15 96 -29 115L-4 111L1 107L7 112L31 113Q18 98 1 104Z', '#543433') : '') +
    (civilian ? oval(-23, 82, 20, 17, 'none') + oval(23, 82, 20, 17, 'none') + path('M-3 80H3') : '') +
    '<path data-part="mouth" fill="#632935"/>'
  const head = joint(
    'head',
    path('M-54 75Q-69 12 6 18Q67 18 56 82L58 105Q50 138 16 144L-25 138Q-49 131 -54 75Z', skin) +
      path('M-55 55L-22 44L-37 71L-30 110L-3 139L-26 136Q-51 126 -55 55Z', tan, 0) +
      path('M-45 84Q-70 65 -66 93Q-60 112 -44 104', skin) +
      path('M-59 90Q-52 86 -52 98', 'none', 2) +
      joint('features', face) +
      hat,
  )
  const root = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  root.setAttribute(
    'transform',
    `translate(${x} ${y}) scale(${size * direction} ${size}) translate(0 -360)`,
  )
  root.innerHTML = joint('actor', legs + joint('body', arm(-1) + coat + arm(1) + head))
  const parts = Object.fromEntries(
    [...root.querySelectorAll('[data-part]')].map((n) => [n.dataset.part, n]),
  )
  return { root, parts, role }
}

export function pose({ parts, role }, t, weights, [brow, open, curve, gap]) {
  const move = (name, x, y, r = 0, scale = 1) =>
    parts[name].setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(1 ${scale})`)
  const { Turn, Walk, Point, Gesture } = weights
  const wave = Math.sin(t * 5 + 0.7),
    breath = Math.sin(t * 2),
    turn = Turn * Math.sin(t * 1.6 + 0.9)
  const blink = Math.min(1, Math.abs((t % 3.7) - 2) * 11)
  move('actor', Walk * 51 * Math.sin(t * 1.25), -Walk * Math.abs(wave) * 5)
  move('body', 0, breath * 2, 0, 1 - breath * 0.008)
  move('head', turn * 4, 2, breath * 1.6 + Gesture * 3)
  move('features', 6 + turn * 10, 0)
  for (const s of [-1, 1]) {
    move('eye' + s, 0, 0, 0, Math.max(0.05, blink * open))
    move('iris' + s, s * (3 + turn * 2), 0)
    move('brow' + s, 0, -15 - (open - 1) * 16, brow * 2)
    move('leg' + s, s * 22, 249, Walk * (s * wave * 12 * Math.cos(t * 1.25) - 5))
    move('knee' + s, 0, 54, Walk * (1 + s * Math.cos(t * 5 + 0.7)) * 10)
    const point = s === 1 ? Point : 0
    move('arm' + s, s * 52, 155, -s * (9 + breath * 2 + Walk * wave * 28 + Gesture * 31 + point * 65))
    move('elbow' + s, 0, 54, -s * (4 + point * 17 + Gesture * (51 + 17 * Math.sin(t * 4))))
    move('hand' + s, 0, 48, s * Gesture * 12 * breath)
    move('finger' + s, 7 * point, 9, 0, 0.25 + 0.75 * point)
  }
  const y = role === 'Officer' ? 121 : 116
  parts.mouth.setAttribute('d', `M-14 ${y}q14 ${curve - gap} 28 0q-14 ${curve + gap} -28 0Z`)
}
