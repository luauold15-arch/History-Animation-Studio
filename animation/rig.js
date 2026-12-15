import { face, torso, fingers, limb, add } from './anatomy.js'
import { blend, station } from './timeline.js'
// Measurements are stage units. Local +Y runs down each bone.
const ink = '#241f28',
  linen = '#fff0ce',
  brass = '#e6b762'
const path = (d, c = 'none', w = 1) => `<path d="${d}" fill="${c}" stroke-width="${w}"/>`
const part = (name, art) => `<g data-part="${name}">${art}</g>`
const pair = (fn) => [-1, 1].map(fn).join('')
const line = (id, c = 'none', w = 1) => `<path data-part="${id}" fill="${c}" stroke-width="${w}"/>`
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
        path('M-19 -13Q2 -10 21 -14M-5 -24L1 -21L8 -25L4 -18L0 -17Z', brass, 0.6)
      : path('M-21 -7L-22 -22L8 -31L22 -19L20 -10Q-2 -14 -21 -7Z', cloth) +
        path('M-21 -7L-21 -16L15 -24L21 -11Q-2 -14 -21 -7Z', dark) +
        path('M8 -19L12 -20L11 -16L8 -15Z', brass, 0.6)
  return part(
    'head',
    part(
      'skull',
      line('jaw', skin) +
        line('temple', tan, 0) +
        line('beard', tan, 0) +
        line('hairline', hair, 0.5) +
        line('ear', skin, 0.7) +
        line('farEar', skin, 0.7) +
        part(
          'face',
          pair((s) =>
            part(
              'orbit' + s,
              line('cheek' + s, tan, 0) +
                line('lid' + s, linen, 0.68) +
                part(
                  'iris' + s,
                  '<ellipse rx="1.52" ry="1.48" fill="#231d24" stroke="none"/><circle cx=".45" cy="-.55" r=".35" fill="#fff" stroke="none"/>',
                ) +
                line('brow' + s, hair, 0.5) +
                line('lens' + s, 'none', 0.83),
            ),
          ) +
            line('bridge', tan, 0.72) +
            line('lips', '#60272a', 0.8) +
            line('chin', 'none', 0.55) +
            line('moustache', hair, 0.6),
        ) +
        line('nape', hair) +
        part('cap', hat) +
        part(
          'rearCap',
          civilian
            ? path('M-18 5Q-26 -8 -19 -20Q-8 -33 12 -26Q24 -22 18 4L11 16L3 14L-11 17Z', hair) +
                path('M-14 -17Q0 -26 12 -17M-9 7L-6 13M14 -4L10 9', 'none', 0.65)
            : path(
                officer ? 'M-20 -8L-30 -23Q-2 -38 30 -23L20 -8Z' : 'M-20 -8L-21 -22L6 -30L21 -21L19 -8Z',
                cloth,
              ) + path('M-20 -15Q0 -11 20 -15V-7Q0 -3 -20 -7Z', dark),
        ) +
        line('visor', ink),
    ),
  )
}
export function build(svg, role) {
  const [cloth, dark, light, skin, tan] = palettes[role]
  const civil = role === 'Diplomat'
  const root = document.createElementNS(svg.namespaceURI, 'g')
  root.setAttribute('data-role', role)
  const fabric = (id, c, shade, rim) =>
    line(id + 'outline', c, 1.25) +
    line(id + 'shade', shade, 0) +
    line(id + 'rim', rim, 0) +
    line(id + 'seam', 'none', 0.75) +
    line(id + 'cuff', id.startsWith('arm') ? linen : dark, 0.7)
  root.innerHTML =
    '<ellipse data-part="shadow" rx="72" ry="9" opacity=".42" fill="#211829" stroke="none"/>' +
    pair(
      (s) =>
        fabric('leg' + s, dark, ink, cloth) +
        part(
          'shoe' + s,
          path('M-11 -7H10L17 2Q34 4 31 12H-12Z', '#31252a') + path('M11 1L18 5L28 7', light, 0.4),
        ),
    ) +
    part(
      'coat',
      line('neck', tan) +
        line('jacket', cloth, 1.5) +
        line('collar', dark) +
        line('fold', dark, 0) +
        line('edge', light, 0) +
        line('back') +
        part(
          'front',
          line('shirt', linen) +
            line('tie', '#783532') +
            pair(
              (s) =>
                line('lapel' + s, dark) +
                part(
                  'pocket' + s,
                  civil
                    ? s === 1
                      ? path('M-8 0L-3 -6L3 -3L7 -7L9 0Z', linen)
                      : ''
                    : path('M-10 0H10L9 23H-9ZM-10 1L0 7L10 1M0 7V22', cloth, 0.85) +
                        (s === 1 && role === 'Officer'
                          ? path('M-10 -10H10V-4H-10Z', '#b34b35') +
                            path('M-6 -10H-3V-4H-6ZM2 -10H6V-4H2Z', brass, 0)
                          : ''),
                ),
            ) +
            line('stitch', 'none', 0.85) +
            part('belt', civil ? '' : path('M-32 86H32V97H-32Z', '#55322b')) +
            part(
              'buttons',
              [59, 76, 108, 130]
                .map((y) => `<circle cx="1" cy="${y}" r="1.9" fill="${civil ? ink : brass}"/>`)
                .join('') + (civil ? '' : path('M-6 85H6V98H-6Z', brass)),
            ),
        ) +
        line('sidePanel', cloth) +
        line('sideSeam'),
    ) +
    portrait(role) +
    pair(
      (s) =>
        part(
          'sleeve' + s,
          fabric('arm' + s, cloth, dark, light) +
            line('yoke' + s, cloth, 0) +
            line('trim' + s, role === 'Diplomat' ? dark : light, 0.7),
        ) +
        part(
          'hand' + s,
          part(
            'palmView' + s,
            line('palm' + s, skin, 0.9) +
              [0, 1, 2, 3].map((n) => line('digit' + n + s, skin, 0.65)).join('') +
              line('thumb' + s, skin, 0.8),
          ),
        ),
    )
  svg.append(root)
  return Object.fromEntries([...root.querySelectorAll('[data-part]')].map((el) => [el.dataset.part, el]))
}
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

// Positions are solved from the floor up. Shoulder pitch is independent of
// pelvic rotation, so the actor can turn without dragging the planted feet.
export function pose(parts, p, paper, i) {
  const attr = (id, key, value) => {
    const el = parts[id],
      v = String(value)
    if (el.getAttribute(key) !== v) el.setAttribute(key, v)
  }
  const draw = (id, d, opacity = 1) => {
    attr(id, 'd', d)
    attr(id, 'opacity', opacity)
  }
  const move = (id, [x, y], angle = 0, sx = 1, sy = 1) =>
    attr(id, 'transform', `translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})`)
  const fabric = (id, points, radii) => {
    const shape = limb(...points, ...radii)
    for (const key in shape) draw(id + key, shape[key])
  }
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
    pitch,
    nod = 0,
    shift = 0,
    turn = dir * 32,
    yaw = p.gaze * 69,
  } = p
  const swing = stride ? stride.lift[0] - stride.lift[1] : 0
  const pelvic = p.weight ?? stride?.weight ?? 0
  const hx = x + pelvic,
    hy = 251 + 69 * sit + 3 * Math.abs(swing) + (2 * shift * (1 - sit)) / 20
  const lean = dir * (point * 4 + think * 2 + beat * 2 + shift + read * 1.8) + swing * 1.7
  const rad = (lean * Math.PI) / 180
  const twist = (p.twist || 0) + swing * 3
  const chest = [hx + 117 * Math.sin(rad) - twist, hy - 117 * Math.cos(rad) - (p.inhale || 0)]
  const [cx, cy] = chest
  const head = [
    cx + 40 * Math.sin(rad) + Math.sin((yaw * Math.PI) / 180) * 5,
    cy - 43 + nod * 2 + pitch * 0.1,
  ]
  move('shadow', [p.base ?? x, 448])
  move('coat', chest, lean)
  torso(draw, move, { turn, twist }, roles[i])
  move('head', head, lean * 0.22 + dir * (pitch * 0.42 + nod * 8), 1.04, 1.04)
  face(
    draw,
    move,
    {
      ...p,
      yaw,
      round: p.round || 0,
      squint: p.squint || 0,
      blink: p.blink || 0,
      emotion: blend(expressions.Neutral, expressions[p.mood], p.intensity ?? 1),
    },
    roles[i],
  )
  const legs = [],
    arms = []
  const profile = Math.abs(Math.sin((turn * Math.PI) / 180))
  const far = turn > 0 ? 1 : -1
  // Keep the far sleeve behind the chest at profile; bring it forward for a reach.
  if (parts.coat.parentNode) {
    const root = parts.coat.parentNode
    for (const s of [-1, 1]) {
      const arm = parts['sleeve' + s]
      const behind = s === far && profile > 0.85 && !point && !think && !beat && !p.grips
      if (behind && arm.nextSibling !== parts.coat) root.insertBefore(arm, parts.coat)
      else if (!behind && arm.nextSibling === parts.coat) root.append(arm)
    }
  }
  for (const s of [-1, 1]) {
    const k = s < 0 ? 0 : 1
    const lift = stride?.lift[k] || 0
    const stance = p.stance ?? 19
    const ankle = [
      (stride ? (stride.origin ?? 620) + stride.feet[k] : (p.base ?? x)) + s * stance,
      436 - lift * 22,
    ]
    const hip = [hx + s * (stance - 3), hy + s * pelvic * 0.13]
    const knee = solve(hip, ankle, 96, 96, -dir * (0.34 + 0.63 * sit + 0.33 * lift))
    fabric('leg' + s, [hip, knee, ankle], [18, 13, 10])
    move('shoe' + s, ankle, dir * lift * 10, p.rear ? -s * 0.65 : dir)
    if (p.rear) attr('leg' + s + 'seam', 'd', '')
    legs.push({ hip, knee, ankle, lift })
    const grip = p.grips?.[k]
    const aim = s === dir ? point : 0,
      ponder = s === dir ? think : 0
    const gesture = s === dir ? beat : 0
    const shoulder = [
      cx + s * (38 - 25 * profile ** 3) + s * aim * 6,
      cy + s * 36 * Math.sin(rad) - aim * 5 - gesture * 2 + s * swing * 2,
    ]
    const rest = blend(
      [cx + s * (50 - 15 * profile ** 4) + swing * 18, cy + 124 - 11 * Math.abs(swing)],
      [hx + (s === -1 ? -68 : 20), hy - 19],
      sit,
    )

    let wrist = blend(rest, [cx + s * 100, cy + 52 - gesture * 23], gesture)
    let rotation = -s * (5 + gesture * 86) + sit * (s === -1 ? 72 : 29)
    wrist = blend(wrist, [head[0] + dir * 12, head[1] + 45], ponder)
    rotation = rotation * (1 - ponder) - dir * 159 * ponder
    if (grip) {
      wrist = blend(wrist, grip.wrist, grip.amount)
      rotation = rotation * (1 - grip.amount) + grip.angle * grip.amount
    }
    if (aim) {
      const target = p.target ?? (i === 0 ? station : [cx + dir * 150, cy + 13])
      wrist = blend(wrist, [target[0] - dir * 32, target[1] + 7], aim)
      wrist[1] -= 27 * Math.sin(Math.PI * aim)
      rotation = rotation * (1 - aim) - dir * 90 * aim
    }
    const outward = s * (wrist[0] - shoulder[0])
    const bend = Math.tanh((outward - 22) / 24)
    const elbow = solve(shoulder, wrist, 67, 65, s * bend)
    if (ponder) {
      const relaxed = solve(
        shoulder,
        rest,
        67,
        65,
        s * Math.tanh((s * (rest[0] - shoulder[0]) - 22) / 24),
      )
      const guided = blend(relaxed, [cx + s * 48, cy + 56], ponder)
      elbow[0] = guided[0]
      elbow[1] = guided[1]
    }
    const tuck = (grip?.amount || 0) * read
    elbow[0] -= s * 26 * tuck
    elbow[1] += 18 * tuck
    fabric('arm' + s, [shoulder, elbow, wrist], [14, 12, 8])
    // Overlap the sleeve cap with the sloping shoulder and epaulette.
    const [ax, ay] = shoulder
    const collar = [cx + s * 13, cy - 14 + s * 13 * Math.sin(rad)]
    const outer = [ax + s * 10, ay - 7]
    draw('yoke' + s, `M${collar} Q${ax} ${ay - 16} ${outer} L${ax} ${ay + 9}L${ax - s * 12} ${ay + 13}Z`)
    draw(
      'trim' + s,
      `M${collar}Q${ax} ${ay - 16} ${outer}L${outer[0] - s * 5} ${ay - 4}L${collar[0] + s * 4} ${collar[1] + 5}Z`,
    )
    move('hand' + s, wrist, rotation)
    move('palmView' + s, [0, 0], 0, s)
    fingers(
      (id, d) => draw(id + s, d),
      aim + ponder * 0.36,
      grip?.curl || 0,
      gesture * 0.82 + (grip?.open || 0),
    )
    arms.push({ shoulder, elbow, wrist })
  }
  return { legs, arms, head, chest }
}
