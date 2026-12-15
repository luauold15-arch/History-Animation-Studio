import { Brush, random, cue, mix, ink } from './paint.js'
import { acting, walk, beat, camera, track } from './score.js'
import { character } from './cast.js'
import { plate, grain } from './places.js'
import { desk, train, lantern, envelope, chart } from './props.js'

function hold(p, x, y, angle = -1.35) {
  p.hands[1] = [x + 11 * Math.sin(angle), y - 11 * Math.cos(angle)]
  p.angles[1] = angle
  p.grips[1] = 'grip'
}
function chair(b, x) {
  b.push(x, -97)
  b.path('M-49 97L-43 0L-54 -124Q-54 -137 -40 -129L-30 -6H54L49 97H41L38 8H-32L-40 97Z', '#703832', 3)
  b.box(-46, -9, 103, 5, '#b76642')
  b.pop()
}
const captions = {
  establishing: 'Bellwater, November 1936. Floodwater had torn out the East Bridge.',
  tracking: 'Mara carried the warning through the rain.',
  close: 'From the pass came the whistle of the evening train.',
  exchange: 'She reached the station as the last light faded.',
  overhead: 'The 6:10 was already on its way.',
  shoulder: 'The line to the signal box was dead.',
  rise: 'The keeper had one red lamp.',
  train: 'Snow muffled the sound of the train.',
  stride: 'He hurried to the far end of the platform.',
  signal: 'Would the driver see him in time?',
  brakes: 'The driver applied the brakes.',
  arrival: 'The 6:10 stopped at Bellwater. Beyond it lay the broken bridge.',
}
export function film(canvas) {
  const c = canvas.getContext('2d', { alpha: false }),
    b = new Brush(c)
  const mara = character('courier'),
    keeper = character('keeper')
  const texture = c.createPattern(grain(), 'repeat'),
    r = random(321)
  const motes = Array.from({ length: 200 }, () => [r(), r(), r()])
  let location, plates
  function actor(p, x, y, s, dir = 1) {
    b.push(x, y, s * dir, 0, s)
    ;(p.role === 'keeper' ? keeper : mara)(b, p)
    b.pop()
  }
  return function frame(t, v) {
    const W = v ? 303.75 : 960,
      { id, place, x, zoom, u } = camera(t, v)
    if (location !== place) {
      plates = place === 'map' ? [] : [0, 1, 2].map((d) => plate(place, d))
      location = place
    }
    c.setTransform(canvas.height / 540, 0, 0, canvas.height / 540, canvas.width / 2, 0)
    c.lineJoin = c.lineCap = 'round'
    b.box(-W / 2, 0, W, 540, ink)
    function layer(i) {
      b.push(0, 270, zoom)
      c.drawImage(plates[i], -640 - x * [0.38, 1, 1.16][i], -360, 1280, 720)
      b.pop()
    }
    if (plates.length) {
      layer(0)
      layer(1)
    }
    const m = acting('courier', t),
      k = acting('keeper', t)
    if (id === 'establishing') {
      b.box(-W / 2, 0, W, 198, b.wash(0, 198, '#18182ac9', '#26192700'))
      b.type('THE RED LANTERN', 0, 94, v ? 23 : 44)
      b.type('B E L L W A T E R   /   1 9 3 6', 0, 123, v ? 10 : 15)
    } else if (id === 'tracking' || id === 'stride') {
      const out = id === 'stride',
        p = out ? k : m,
        s = v ? 0.88 : 1.03,
        d = out ? -1 : 1
      const pos = walk(
        p,
        t,
        out ? 41 : 6,
        out ? 45.85 : 11.72,
        v ? -211 : -330,
        v ? 96 : 213,
        s,
        out ? 8 : 10,
      )
      const hx = out ? 70 : 58,
        hy = (out ? -176 : -215) + p.step * 4
      hold(p, hx, hy)
      b.push(d * pos - x, 471, d * s, 0, s)
      if (out) lantern(b, hx, hy, 1, p.swing * 0.005)
      else envelope(b, hx + 25, hy - 6, 0.93, -0.2)
      actor(p, 0, 0, 1)
      b.pop()
    } else if (id === 'close') {
      const s = v ? 2.05 : 2.95
      m.view = t < 12.46 ? 'side' : t < 13.17 ? 'quarter' : 'front'
      m.look = track(t, [
        [12, 0.8],
        [12.32, -0.84],
        [13.7, -0.84],
        [14, 0.76],
      ])
      m.tilt = -0.1 * beat(t, 12.13, 12.96, 13.6, 14.4)
      m.nod = 0.46 * cue(t, 13.88, 14.6)
      actor(m, v ? -14 : -75, 207 + 335 * s, s)
    } else if (id === 'exchange') {
      const s = v ? 0.76 : 1.27
      b.push(0, v ? 427 : 546, s)
      chair(b, 123)
      const settle = cue(t, 18.8, 20.48)
      k.sit = settle
      const shift = 39 * (1 - settle)
      k.feet = [
        [51 - shift, 0],
        [84 - shift, 0],
      ]
      m.lean = 15 * beat(t, 15, 17.5, 18.6, 20)
      k.lean = 21 * beat(t, 18.6, 19.2, 19.4, 20.62)
      m.down = 0.6
      k.down = 0.74
      k.tilt = 0.1
      const tx = track(t, [
        [15, -50],
        [15.4, -56],
        [18, 0],
        [18.8, 0],
        [20.8, 43],
      ])
      const ty = track(t, [
        [15, -215],
        [17.8, -183],
        [18.8, -183],
        [20.8, -205],
      ])
      const release = cue(t, 18.7, 20.5),
        reach = cue(t, 16, 18)
      hold(m, mix(87 + tx, 27, release), mix(ty, -152, release))
      hold(k, mix(39, 87 - tx - shift, reach), mix(-145, ty, reach))
      if (release > 0.1) m.grips[1] = 'reach'
      if (reach < 0.96) k.grips[1] = 'reach'
      envelope(b, tx, ty, 1)
      actor(m, -119, 0, 1)
      actor(k, 119 - shift, 0, 1, -1)
      desk(b, 0, -109, 129)
      b.pop()
    } else if (id === 'overhead') chart(b, v, u)
    else if (id === 'shoulder') {
      const s = v ? 1.78 : 2.76
      k.down = 0.95 - cue(t, 28.4, 29)
      k.tilt = 0.21 * (1 - cue(t, 28.56, 29.6))
      k.nod = 0.72 * beat(t, 29.8, 30.34, 30.34, 30.96)
      actor(k, v ? 27 : 115, 192 + 335 * s, s, -1)
      envelope(b, v ? -28 : -91, 487, s * 1.55, 0.24)
      m.view = 'rear'
      actor(m, v ? -157 : -346, 329 + 335 * s * 1.5, s * 1.5)
    } else if (id === 'rise') {
      const s = v ? 1 : 1.19,
        rise = cue(t, 31.93, 33.74),
        reach = cue(t, 33.85, 35.1),
        lift = cue(t, 35.21, 36.75)
      b.push(v ? 42 : 80, 493, -s, 0, s)
      chair(b, -38)
      k.sit = 1 - rise
      k.lean = 32 * beat(t, 31.24, 32.07, 32.5, 33.84) + 17 * (reach - lift)
      const hip = -38 * (1 - rise)
      k.feet = [
        [2 - hip, 0],
        [38 - hip, 0],
      ]
      k.down = 0.91 * (1 - lift)
      const lx = 111 - 40 * lift,
        ly = -230 + 66 * lift - 18 * beat(t, 35.2, 35.64, 35.66, 36.4)
      hold(k, mix(50, lx - hip, reach), mix(-98 - 55 * rise, ly, reach))
      if (reach < 0.97) k.grips[1] = 'reach'
      desk(b, 196, -132, 193)
      lantern(b, lx, ly, 1, 0.13 * beat(t, 35.4, 36, 36, 37))
      actor(k, hip, 0, 1)
      b.pop()
    } else if (id === 'train' || id === 'brakes' || id === 'arrival') {
      const arrived = id === 'arrival',
        fast = id === 'train',
        s = v ? 0.83 : 1.28
      const tx = fast
        ? mix(v ? 176 : 390, v ? -115 : -351, (t - 37) / 4)
        : mix(v ? -50 : -135, v ? 140 : 329, arrived ? 0 : (1 - (t - 51) / 4) ** 2)
      const y = arrived ? 353 : 400
      b.box(-W / 2, y, W, 7, '#96878a')
      train(b, tx, y, s, t, tx / s, !fast)
      for (let j = 0; j < 19; j++) {
        const f = (t * 0.54 + j / 19) % 1
        b.oval(
          tx + s * (-44 + f * 215),
          y - s * (192 + f * 128),
          s * (15 + f * 64),
          s * (16 + f * 29),
          '#c2ccdb26',
        )
      }
      if (arrived) {
        m.view = k.view = 'rear'
        const a = v ? 0.72 : 1.05
        hold(k, 85, -268 + 88 * cue(t, 55.3, 58.5))
        actor(m, v ? -86 : -223, 588, a)
        actor(k, v ? 91 : 176, 582, a, -1)
        lantern(b, (v ? 91 : 176) - 85 * a, 582 + (-268 + 88 * cue(t, 55.3, 58.5)) * a, a)
      }
    } else if (id === 'signal') {
      const s = mix(v ? 0.99 : 1.16, v ? 1.23 : 1.7, cue(t, 46.1, 48.58))
      b.push(v ? 60 : 122, mix(115, 190, cue(t, 46.1, 48.58)) + 335 * s, -s, 0, s)
      const hx = track(t, [
        [46, 71],
        [46.42, 62],
        [47.23, 128],
        [48.14, 95],
        [48.72, 102],
      ])
      const hy = track(t, [
        [46, -176],
        [46.42, -160],
        [47.2, -255],
        [48, -367],
        [48.66, -353],
      ])
      k.lean = 12 * beat(t, 46.39, 47.16, 47.3, 48.65)
      k.look = 0.87
      k.view = 'side'
      hold(k, hx, hy)
      lantern(
        b,
        hx,
        hy,
        1,
        0.25 * beat(t, 46.39, 47.14, 47.18, 48.25) - 0.13 * beat(t, 47.5, 48.05, 48.06, 48.84),
      )
      actor(k, 0, 0, 1)
      b.light(hx, hy + 62, 162, '#ff592c56')
      b.pop()
    }
    if (plates.length) layer(2)
    if (place !== 'map') {
      const rain = t < 15,
        dust = place === 'office'
      if (!dust) b.box(-W / 2, 288, W, 252, b.wash(288, 252, '#aec9df00', '#aec9df18', '#aec9df00'))
      for (const [a, h, z] of motes) {
        const y = ((h + t * (rain ? 1.18 : dust ? 0.016 : 0.13) * (0.6 + z)) % 1) * 552
        const px = (((a + 10 - t * (rain ? 0.25 : 0.029) * (0.5 + z)) % 1) - 0.5) * W
        if (rain) b.line('#d2e7fa49', 0.85, px, y, px - 3, y + 15)
        else b.oval(px, y, 1.8 * z, 2 * z, dust ? '#ffedb940' : '#dcecf7ad')
      }
    }
    const shade = c.createRadialGradient(0, 246, 107, 0, 246, v ? 350 : 568)
    shade.addColorStop(0, '#130d2300')
    shade.addColorStop(1, '#100b2099')
    b.box(-W / 2, 0, W, 540, shade)
    c.resetTransform()
    b.box(0, 0, canvas.width, canvas.height, texture)
    return captions[id]
  }
}
