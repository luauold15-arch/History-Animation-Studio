import { Skin, lerp, mix, smooth } from './skin.js'
import { base, dark, ink, rim, skin, tan, gold, path, dot, portrait, hand, shoe } from './art.js'
const offset = ([x, y], dx, dy) => [x + dx, y + dy]
// Bend in projection. A pole value below one represents a joint that
// passes toward the camera rather than all the way out in the image plane.
function joint(a, b, length, pole) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    d = Math.hypot(x, y) || 1
  const h = (pole * Math.sqrt(Math.max(0, length * length - d * d * 0.25))) / d
  return [(a[0] + b[0]) * 0.5 - y * h, (a[1] + b[1]) * 0.5 + x * h]
}
export function skeleton(p) {
  const { hip, chest, head, hands, feet, turn, think, reach } = p
  const q = Math.sin((turn * Math.PI) / 180),
    width = 1 - 0.39 * q * q
  const spine = lerp(chest, hip, 0.55)
  spine[0] -= p.angle * 8
  const torso = [head, chest, spine, offset(hip, 0, 17), offset(hip, 0, 52)]
  const legs = [],
    arms = []
  for (let k = 0; k < 2; k++) {
    const s = k === 0 ? 1 : -1
    const pelvis = offset(hip, s * (16 - 9 * p.travel), s * p.travel * p.swing * 4)
    const ankle = feet[k]
    const knee = joint(pelvis, ankle, 96, -0.46 - (0.31 * (445 - ankle[1])) / 19)
    legs.push([offset(pelvis, 0, -40), pelvis, knee, ankle, offset(ankle, 5, 32)])
    const shoulder = offset(
      chest,
      s * (38 * width + reach * 4),
      s * (35 * p.angle + p.travel * p.swing * 3) - (k === 0 ? reach * 7 : think * 3),
    )
    const wrist = hands[k]
    const bend = k === 0 ? mix(-0.22, 0.95, reach) : mix(0.19, -0.64, think)
    let elbow = joint(shoulder, wrist, 67, bend)
    if (k === 1)
      elbow = lerp(elbow, offset(chest, -43 - 22 * 4 * think * (1 - think), 48), smooth(think * 1.6))
    if (k === 0) elbow = lerp(elbow, offset(shoulder, 10, 63), reach * smooth((p.t - 8.6) / 1.04) * 0.62)
    const parent = offset(shoulder, -s * 9, -36)
    const orient =
      k === 0 ? mix(0.08, -Math.PI / 2 + p.paper.angle, reach) : mix(-0.12, 2.45 - 2 * Math.PI, think)
    const tip = offset(wrist, -32 * Math.sin(orient), 32 * Math.cos(orient))
    arms.push([parent, shoulder, elbow, wrist, tip])
  }
  return { torso, legs, arms, width }
}
function uniform(c, p, mesh, width) {
  const back = p.turn > 120,
    profile = p.turn > 64
  const q = Math.sin((p.turn * Math.PI) / 180)
  mesh.paint(c, base, dark, rim)
  mesh.patch(c, dark, 0, 0.91, 1, 0.91, 1, 0.97, 0, 0.97)
  mesh.patch(c, '#806141', 0, 0.91, 1, 0.91, 1, 0.925, 0, 0.925)
  mesh.patch(c, '#1f303f', 0.31, 0.66, 0.04, 0.49, 0.18, 0.78, 0.06, 0.88, 0.44, 0.79)
  c.save()
  c.translate(...p.chest)
  c.rotate(p.angle)
  path(c, 'M-15 -9L-11 -37H12L15 -10L1 5Z', tan)
  path(c, 'M-15 -9L-39 1L-31 19L0 2L30 15L39 1L15 -10Z', base, 0)
  if (back) {
    path(c, 'M-16 -12Q0 -5 16 -12L14 -3Q0 2 -14 -3Z', dark)
    path(c, 'M0 -2V116M-32 17Q0 31 32 17M-28 75L-8 96M28 75L8 96', null, 1)
  } else if (profile) {
    path(c, 'M-16 -9L12 -13L26 2L19 9L26 12L24 47L12 22Z', dark)
    path(c, 'M13 -12L23 0L19 4Z', '#f6ddae')
    path(c, 'M16 16Q26 25 23 55L20 99M-11 61L10 77L-9 73', null, 0.9)
    path(c, 'M9 38L24 35V56L11 59Z', base)
    path(c, 'M10 30L23 28V33L10 35Z', '#c95938')
  } else {
    const seam = q * 19
    c.beginPath()
    c.moveTo(-15, -10)
    c.lineTo(seam, 45)
    c.lineTo(15, -10)
    c.lineTo(q * 8, -4)
    c.closePath()
    c.fillStyle = '#f8e5c2'
    c.fill()
    c.save()
    c.translate(q * 7, -5)
    c.rotate(-q * 0.32)
    path(c, 'M-5 0H5L2 6L4 28L0 47L-4 28L-2 6Z', '#823939')
    c.restore()
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(s * 13, -12)
      c.lineTo(s * 26, 1)
      c.lineTo(s * 17, 5)
      c.lineTo(s * 23, 10)
      c.lineTo(seam, 53)
      c.closePath()
      c.fillStyle = dark
      c.fill()
      c.strokeStyle = ink
      c.stroke()
      c.save()
      c.translate(s * 19 * width + q * 6, 44)
      path(c, 'M-10 0H10L9 25L-9 25ZM-10 1L0 7L10 1M-2 7V24M2 7V24', base, 0.9)
      dot(c, 0, 5, 1.3, 1.3, gold)
      if (s === 1) {
        path(c, 'M-11 -10H10V-4H-11Z', '#ad4534')
        path(c, 'M-7 -10H-4V-4H-7ZM2 -10H5V-4H2Z', gold, 0)
      }
      c.restore()
    }
    c.save()
    c.translate(seam, 0)
    path(c, 'M0 53V107', null, 0.8)
    for (const y of [58, 79, 99]) dot(c, 4, y, 2.2, 2.2, gold)
    path(c, 'M-7 108H7V119H-7Z', gold)
    path(c, 'M-4 110H4V116H-4Z', '#493336')
    c.restore()
  }
  c.restore()
}
export class Officer {
  constructor() {
    this.torso = new Skin([39, 43, 40, 38, 34, 33, 35, 38, 41])
    this.legs = [0, 1].map(() => new Skin([19, 20, 18, 16, 14, 15, 13, 11, 11]))
    this.arms = [0, 1].map(() => new Skin([14, 16, 15, 14, 13, 13, 11, 10, 9]))
    this.meshes = [this.torso, ...this.legs, ...this.arms]
  }
  draw(c, p, mesh, bones) {
    const rig = skeleton(p)
    const { torso, legs, arms, width } = rig
    this.torso.deform(torso, width, p.hem)
    for (let i = 0; i < 2; i++) {
      this.legs[i].deform(legs[i], 1, p.hem * 0.18)
      this.arms[i].deform(arms[i], 1, p.hem * 0.1)
      const [x, y] = legs[i][3]
      dot(c, x + 7, 460, 37, 4, '#100f1c55')
    }
    for (let i = 0; i < 2; i++) {
      this.legs[i].paint(c, i ? dark : '#1d2c38', '#17212f', '#425460')
      c.save()
      c.translate(...legs[i][3])
      const lift = 445 - legs[i][3][1]
      c.rotate(lift * 0.011)
      shoe(c, p.turn > 120, p.study && p.turn === 0, i)
      c.restore()
    }
    const sleeve = (i) => {
      const m = this.arms[i]
      m.paint(c, i ? base : '#384e5e', dark, rim)
      m.patch(c, '#d6ba86', 0, 0.883, 1, 0.883, 1, 0.91, 0, 0.91)
      m.patch(c, '#f1dbb9', 0, 0.96, 1, 0.96, 1, 1, 0, 1)
      c.save()
      c.translate(...arms[i][1])
      dot(c, 0, 0, 14, 10, i ? base : '#384e5e')
      c.rotate(p.angle)
      path(c, i ? 'M-12 0Q-11 -9 20 -10L20 -4L-8 2Z' : 'M12 0Q11 -9 -20 -10L-20 -4L8 2Z', '#7a8c8b', 0.8)
      dot(c, i ? 15 : -15, -6, 1.8, 1.8, gold)
      c.restore()
    }
    if (p.turn > 28 && p.turn < 120) sleeve(0)
    uniform(c, p, this.torso, width)
    if (p.turn <= 28 || p.turn >= 120) sleeve(0)
    c.save()
    c.translate(...p.head)
    portrait(c, p.face)
    c.restore()
    sleeve(1)
    c.save()
    c.translate(...p.hands[1])
    c.rotate(mix(-0.12, 2.45 - 2 * Math.PI, p.think))
    hand(c, p.think > 0.79 ? 5 : p.think > 0.31 ? 1 : 0)
    c.restore()
    if (mesh) for (const m of this.meshes) m.debug(c)
    if (bones)
      for (const chain of [torso, ...legs, ...arms]) {
        c.beginPath()
        c.moveTo(...chain[1])
        c.lineTo(...chain[2])
        c.lineTo(...chain[3])
        c.strokeStyle = '#ffba39'
        c.lineWidth = 2
        c.stroke()
        for (let i = 1; i <= 3; i++) dot(c, ...chain[i], 3, 3, '#fff0aa')
      }
  }
}
export function pickup(c, p) {
  const {
    t,
    paper: { x, y, angle, up },
  } = p
  if (p.study) {
    c.save()
    c.translate(...p.hands[0])
    hand(c, 0)
    c.restore()
    return
  }
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.transform(1, -0.025, mix(-0.74, 0.11, up), mix(0.19, 0.94, up), 0, 0)
  path(c, 'M0 0L1 -85L65 -82L63 3Z', '#f3d8a5')
  path(c, 'M2 -84L63 -81L59 -72L60 -78L5 -81Z', '#fff0c6', 0)
  path(c, 'M62 -71L56 -62L63 -4L45 2L63 3Z', '#d9b482', 0)
  path(c, 'M8 -74H46M8 -70H39M8 -58H54M8 -51H53M8 -44H50M8 -37H53M8 -30H40', '#ac856b', 0.36)
  dot(c, 49, -16, 7, 6, '#a84732')
  c.restore()
  c.save()
  c.translate(...p.hands[0])
  c.rotate(mix(0.08, -Math.PI / 2 + angle, p.reach))
  hand(c, t < 7.41 ? 0 : t < 7.81 ? 1 : t < 8.1 ? 2 : t < 8.28 ? 3 : 4)
  c.restore()
}
