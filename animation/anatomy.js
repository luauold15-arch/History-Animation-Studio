// Continuous contours in stage coordinates. The two ends have independent
// tangents, so the fabric wraps around the joint even in deep flexion.
export const add = ([x, y], [a, b], k = 1) => [x + a * k, y + b * k]
const unit = ([x, y]) => {
  const d = Math.hypot(x, y) || 1
  return [x / d, y / d]
}
const normal = ([x, y]) => [-y, x]
export function limb(a, b, c, r, m, n) {
  const u = unit(add(b, a, -1)),
    v = unit(add(c, b, -1))
  const start = (s, k = 0) => add(add(a, normal(u), s * r), u, k)
  const end = (s, k = 0) => add(add(c, normal(v), s * n), v, k)
  const turn = (s, k = 0) => add(add(b, normal(unit(add(u, v))), s * m), v, k)
  const bend = (s) => `Q${add(turn(s), u, -12)} ${turn(s)} Q${turn(s, 12)}`
  // Rounded outside seam; gather the inside instead of pinching the cuff.
  const edge = (s, reverse) => {
    if ((u[0] * v[1] - u[1] * v[0]) * s > 0) {
      const inside = turn(s * 1.23)
      const first = add(inside, u, -6),
        last = add(inside, v, 6)
      return reverse ? `L${last}Q${inside} ${first}` : `L${first}Q${inside} ${last}`
    }
    const A = add(b, normal(u), m * s),
      B = add(b, normal(v), m * s)
    const before = add(A, u, -14),
      after = add(B, v, 14)
    const curve = add(turn(s), normal(unit(add(u, v))), m * s * 0.32)
    return reverse ? `L${after}Q${curve} ${before}` : `L${before}Q${curve} ${after}`
  }
  const outline = `M${start(1)} ${edge(1, false)} L${end(1)}L${end(-1)} ${edge(-1, true)} L${start(-1)} C${start(-1, -18)} ${start(1, -15)} ${start(1)}Z`
  return {
    outline,
    shade: `M${start(0.93)} ${bend(0.93)} ${end(0.89)}L${end(0.35)} Q${turn(0.45, 14)} ${turn(0.19, 6)} L${turn(0.63)} L${turn(-0.28, -4)} Q${add(turn(0.55), u, -11)} ${start(0.93)}`,
    rim: `M${start(-0.95)} Q${start(-0.7, -14)} ${start(0.38, -9)} Q${start(-0.48, -9)} ${start(-0.56, 9)} L${add(turn(-0.85), u, -12)}Z`,
    seam: `M${end(-1, -10)}L${end(1, -10)} M${turn(-0.76, 4)}L${turn(0.22, -2)}`,
    cuff: `M${end(-1, -4)}L${end(1, -4)}L${end(1)}L${end(-1)}Z`,
  }
}

// Profile construction uses independent jaw, brow ridge, nose and ear
// landmarks. The far eye disappears behind the bridge during rotation.
export function face(draw, move, p, role) {
  const yaw = Math.abs(p.yaw),
    side = Math.sign(p.yaw) || 1
  const q = Math.min(1, yaw / 85),
    back = yaw > 120
  const jaw = p.lip * 0.37,
    nose = q * 16.4,
    y = 24 + jaw
  const [slope, lift, curve] = p.emotion
  move('skull', [0, 0], 0, side)
  draw(
    'jaw',
    back
      ? 'M-18 -10Q0 -32 18 -10L16 10L10 16H-10L-16 10Z'
      : `M-19 -8 Q-18 -25 0 -25 Q20 -25 18 -4 L${17 + q} 0 L${17 + 6 * q} 7 L17 9 L${16 + 3 * q} 14 Q${16 + 3 * q} ${y} ${6 + 9 * q} ${y} L${-6 + 13 * q} ${y} L${-16 + 9 * q} 14Z`,
  )
  draw(
    'temple',
    back
      ? ''
      : `M-18 -10L17 -10L${1 + 9 * q} -6L${-10 + 10 * q} 5L${-4 + 10 * q} 11L${-8 + 10 * q} 14L${1 + 11 * q} ${y - 1}L${-6 + 13 * q} ${y - 1}L${-16 + 9 * q} 14Z`,
  )
  draw(
    'beard',
    back
      ? ''
      : `M${-13 + 8 * q} 12L${-5 + 12 * q} 19 L${7 + 9 * q} 20 L${14 + 2 * q} 17 Q${13 + 4 * q} ${y} ${6 + 7 * q} ${y - 0.5}L${-5 + 12 * q} ${y - 1}Z`,
  )
  draw(
    'hairline',
    back
      ? 'M-19 -12H19L17 12L11 17L-10 17L-18 12Z'
      : `M-19 -11H${-10 + 11 * q}L${-13 + 10 * q} 3L${-16 + 10 * q} 9L-18 4Z`,
  )
  draw('ear', back ? '' : `M${-15 + 10 * q} 1q-8 -6 -6 5q4 9 7 4m-4 -6l2 4`)
  draw('farEar', `M16 1q7 -5 4 6l-4 4`, 1 - Math.min(1, q * 4))
  move('face', [0, 0], 0, 1, back ? 0 : 1)
  for (const s of [-1, 1]) {
    const far = s === 1
    const x = 7 * s + q * (far ? 11 : 15),
      width = far ? Math.max(0, 1 - q ** 3 * 2.5) : 1 - 0.22 * q
    move('orbit' + s, [x, p.pitch * 0.07], 0, width)
    const lid = Math.max(0.05, (1 - p.blink) * (1 + 0.15 * lift - 0.16 * p.squint))
    draw('lid' + s, `M-4 0 Q0 ${-3.55 * lid} 4 -.15 Q0 ${2.6 * lid} -4 0Z`)
    move('iris' + s, [1.8 * p.gaze * side, p.pitch * 0.043], 0, 1, lid)
    draw(
      'brow' + s,
      `M${-s * 5} ${-4 - lift * 0.46 - slope} Q${s} ${-7 - lift} ${s * 5} -4 L${s * 3} -6 Q${s} ${-9 - lift * 0.85} ${-s * 5} ${-5.4 - slope - lift * 0.46}Z`,
    )
    draw('cheek' + s, `M-5 3Q-2 ${6 - lift * 0.46 - p.squint} 4 2L1 5Z`)
    draw('lens' + s, 'M-6 -3Q0 -5 6 -3Q7 6 0 5Q-6 5 -6 -3Z', role === 'Diplomat' ? 1 : 0)
  }
  draw('bridge', `M${nose - 1} -3L${nose + 1 + 5 * q} 7L${nose - 1} 8L${nose - 3} 7`)
  const mx = q * 15,
    w = 6 - q * 2 - p.round * 1.6
  draw(
    'lips',
    `M${mx - w} 14q${w} ${curve - p.lip * 0.7} ${2 * w} 0q${-w} ${curve + p.lip * 1.24} ${-2 * w} 0Z`,
  )
  draw('chin', `M${mx - 4} ${18 + jaw}l5 .3`)
  draw(
    'moustache',
    `M${mx - 9} 13Q${mx - 3} 5 ${mx + 4} 10L${mx + 8 - 5 * q} 13L${mx} 11Z`,
    role === 'Officer' ? 1 : 0,
  )
  move('cap', [0, 0], 0, 1, back ? 0 : 1)
  move('rearCap', [0, 0], 0, 1, back ? 1 : 0)
  draw('nape', 'M-18 -10Q0 -17 18 -10L15 13L7 17L-1 15L-10 17L-16 11Z', back ? 1 : 0)
  draw(
    'visor',
    `M-19 -12Q0 -16 20 -12L${20 + 13 * q} -7Q${q * 15} -4 -19 -12Z`,
    role === 'Officer' && !back ? 1 : 0,
  )
}

// Chest and waist are drawn around different centerlines. At profile the
// breast pockets occlude each other and the near lapel follows the sternum.
export function torso(draw, move, p, role) {
  const { turn, twist } = p
  const q = Math.sin((turn * Math.PI) / 180),
    back = Math.abs(turn) > 120
  const w = 43 - 14 * q * q,
    seam = q * 29,
    waist = q * 23 + twist
  draw('neck', `M-14 -8Q-9 -19 ${q * 4 - 12} -35L${q * 4 + 12} -34 Q10 -20 15 -9L0 0Z`)
  draw('collar', back ? 'M-15 -14Q0 -9 15 -14L14 -6H-14Z' : `M-15 -14L${q * 12} -8L14 -15L${q * 13} 2Z`)
  draw(
    'jacket',
    `M-12 -16Q${-w} -7 ${-w} 1Q${-w} 40 ${twist - 31} 85L${twist - 37} 140 Q${twist} 149 ${twist + 37} 140 L${twist + 31} 85 Q${w} 40 ${w} 1 Q${w} -8 12 -16Z`,
  )
  draw(
    'fold',
    `M${-w + 2} 1L${-w + 16} 18L${twist - 19} 55L${twist - 6} 68L${twist - 24} 63L${twist - 14} 83L${twist - 23} 118L${twist - 10} 143L${twist - 36} 139L${twist - 30} 84Z`,
  )
  draw('edge', `M10 -14L${w} 0L${w - 7} 31L${w - 8} 5Z`)
  draw(
    'back',
    `M-15 -13Q0 1 15 -13M0 -6L${twist} 140M${twist - 28} 67Q0 86 ${twist + 28} 67`,
    back ? 1 : 0,
  )
  const profile = Math.max(0, (Math.abs(q) - 0.82) / 0.18)
  move('front', [0, 0], 0, 1, back ? 0 : 1)
  draw(
    'sidePanel',
    `M${-q * 23} -2 Q${q * 5} -7 ${q * 21} -4L${q * 30} 31L${q * 26} 90L${q * 32} 139L${-q * 26} 140L${-q * 21} 75Z`,
    profile,
  )
  draw(
    'sideSeam',
    `M${q * 12} -13L${q * 26} 31L${q * 19} 44L${q * 26} 87 M${-q * 27} 85L${q * 26} 85M${-q * 18} 104L${q * 4} 99`,
    profile,
  )
  draw('shirt', `M-13 -15L${q * 13} -7L13 -15L${seam} 44Z`)
  draw('tie', `M${q * 13 - 4} -7h8l-2 6L${seam} 44L${q * 13 - 2} 1Z`)
  for (const s of [-1, 1]) {
    const f = 1 - s * q
    const lapel = 14 * s + 10 * q
    draw(
      'lapel' + s,
      `M${s * 12} -15L${lapel + s * 10} 2L${lapel} 5L${lapel + s * 8} 9L${seam} 51Z`,
      Math.min(1, 2 * f),
    )
    move('pocket' + s, [s * 21 + 13 * q, 42], 0, Math.min(1.08, f))
  }
  draw('stitch', `M${seam} 51L${waist} 90L${waist} 141M${twist - 31} 116l16 3M${twist + 31} 116l-16 3`)
  move('belt', [twist, 0])
  move('buttons', [waist, 0])
}

export function fingers(draw, point, grip, open) {
  draw('palm', 'M-6 0L6 0Q10 9 7 15L-6 16Q-9 8 -6 0Z')
  for (let n = 0; n < 4; n++) {
    const x = -6 + n * 3.45,
      spread = (n - 1.5) * open * 2
    const end = 21 + Math.sin(n) * 2 + open * 5 - grip * 5 + (n === 3 ? 11 * point : -5 * point)
    draw('digit' + n, `M${x} 13 Q${x - 1} 17 ${x + spread} ${end} q1.6 2.3 3.1 0 L${x + 3.3} 12`)
  }
  draw('thumb', `M-5 3 Q${-12 - open * 3} 6 ${-10 - open * 4} 15Q-8 18 -6 13L${-2 + grip * 5} 8`)
}
