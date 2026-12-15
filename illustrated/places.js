import { Brush, random, paper, ink, ivory, brass } from './paint.js'

// Scenic flats are painted in depth order. Noise is seeded so a cut or
// a seek never changes the mountains, individual branches or masonry.
function pine(b, r, x, y, h, tone, lit) {
  const w = h * (0.12 + r() * 0.095)
  b.line(tone, h * 0.017, x, y, x + 1, y - h)
  for (let i = 0; i < 42; i++) {
    const t = i / 43,
      top = y - h + t * h * 0.87,
      s = i % 2 ? -1 : 1,
      d = s * w * (0.18 + t * 0.87) * (0.67 + r() * 0.54)
    b.poly(
      tone,
      x,
      top - h * 0.08,
      x + d * 0.5,
      top,
      x + d,
      top + h * 0.044,
      x + d * 0.62,
      top + h * 0.047,
      x + d * 0.83,
      top + h * 0.076,
      x,
      top + h * 0.036,
    )
    if (lit && i % 4 === 0)
      b.poly(
        lit,
        x,
        top - h * 0.035,
        x + d,
        top + h * 0.045,
        x + d * 0.48,
        top + h * 0.026,
        x + d * 0.32,
        top + h * 0.05,
      )
  }
}
function ridge(b, r, y, height, color, sun) {
  let last = -690,
    level = y
  for (let i = 0; i <= 172; i++) {
    const x = i * 8 - 684
    const z =
      y +
      height *
        (0.29 * Math.sin(x * 0.019) +
          0.5 * Math.sin(x * 0.006 - 1.4) +
          0.19 * Math.cos(x * 0.042) +
          0.11 * r())
    b.poly(color, last - 1, level, x, z, x + 1, 640, last - 1, 640)
    if (sun && z < level)
      b.poly(sun, last - 1, level, x, z, x - 24 - r() * 43, z + height * (0.45 + r() * 0.52))
    last = x
    level = z
  }
}
function valley(b, r, night) {
  b.box(
    -680,
    -120,
    1360,
    760,
    night
      ? b.wash(-80, 390, '#172339', '#485779', '#bf8581')
      : b.wash(-45, 380, '#515075', '#e99270', '#ffd898', '#fff1be'),
  )
  const x = night ? 93 : -91
  b.light(x, 133, 171, night ? '#c7defa55' : '#ffcf7899')
  b.oval(x, 133, night ? 26 : 43, night ? 26 : 43, night ? '#ffe9c3' : '#fff4c7')
  for (let i = 0; i < 410; i++) {
    const x = r() * 1400 - 700,
      y = r() * 217
    b.oval(x, y, 12 + r() * 112, 0.5 + r() * 6, night ? '#bdc7de0f' : '#ffdba51c', -0.04)
    if (night) b.oval(x, y, 0.6, 0.6, '#ffe0b78c')
  }
  ridge(b, r, 203, 90, night ? '#5a617a' : '#b67668', night ? '#bdabac77' : '#ffe5b0ac')
  ridge(b, r, 241, 70, night ? '#454f69' : '#775968', '#ffcc913d')
  ridge(b, r, 303, 69, night ? '#263952' : '#42435a')
  for (let i = 0; i < 140; i++) {
    const x = r() * 1370 - 685
    pine(b, r, x, 315 + Math.sin(x * 0.01) * 34, 20 + r() * 96, night ? '#304057' : '#474154')
  }
  b.box(-680, 240, 1360, 175, b.wash(240, 175, '#ffedca00', '#d6a4977a', '#44445b'))
}
function tower(b, r, x, y, s) {
  b.push(x, y, s)
  b.box(-11, -63, 22, 67, '#be8564')
  b.box(-11, -63, 9, 67, '#573d4c')
  b.poly('#302d40', -17, -60, 0, -112, 17, -60)
  b.line('#332433', 1, 0, -122, 0, -108)
  b.oval(3, -48, 5, 5, ivory)
  b.line(ink, 0.7, 3, -48, 3, -51, 3, -48, 6, -47)
  for (let i = 0; i < 3; i++) b.box(-6 + i * 6, -30, 3, 10, '#443442')
  b.pop()
}
function house(b, r, x, y, s) {
  b.push(x, y, s)
  const plaster = ['#ae6960', '#cc8964', '#ca9d77', '#714452', '#926668'][Math.floor(r() * 5)]
  b.poly(plaster, -38, 0, -38, -79, 4, -116, 42, -79, 42, 0)
  b.poly('#483545', -38, 0, -38, -79, -71, -72, -71, 0)
  b.box(21, -120, 10, 32, '#53343e')
  b.box(20, -120, 13, 4, '#2f2334')
  b.poly('#32283a', -78, -68, -46, -108, 4, -116, -36, -76)
  b.line('#392834', 6, -43, -74, 4, -117, 47, -77)
  b.line('#e5ac86', 2, -43, -78, 4, -120, 47, -81)
  b.line('#684039', 2, -36, -35, 40, -35)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const X = -28 + i * 24,
        Y = -67 + 35 * j
      b.box(X - 2, Y - 2, 16, 23, '#da9b70')
      b.box(X, Y, 12, 20, '#332a38')
      b.box(X + 2, Y + 2, 8, 15, r() > 0.46 ? '#ffc46f' : '#625561')
      b.box(X + 5, Y + 2, 1.3, 15, '#3c2a31')
      b.box(X, Y + 8, 11, 1.6, '#322c38')
      b.box(X - 3, Y + 19, 18, 2, '#553340')
      if (j === 0) {
        b.box(X - 6, Y, 4, 18, '#404449')
        b.box(X + 14, Y, 4, 18, '#404449')
      }
    }
  b.box(-5, -30, 18, 30, '#3f2831')
  b.box(-3, -27, 13, 10, '#b27250')
  for (let j = 0; j < 53; j++) b.box(r() * 70 - 35, -r() * 75, 1 + r() * 3, r() * 3, '#3a1c301b')
  b.pop()
}
function bridge(b, r) {
  for (let i = 0; i < 23; i++) house(b, r, -620 + i * 56, 316 + (i % 4) * 4, 0.3 + r() * 0.24)
  tower(b, r, 121, 297, 0.86)
  b.box(-680, 341, 1360, 300, b.wash(342, 210, '#845e65', '#38384b', '#233144'))
  for (let i = 0; i < 930; i++) {
    const x = r() * 1350 - 675
    b.oval(
      x,
      r() * 205 + 341,
      r() * 32 + 0.1,
      r() * 1.6,
      Math.abs(x + 99) < r() * 162 ? '#ffae686b' : '#dde1e822',
    )
  }
  for (const s of [-1, 1]) {
    b.push(0, 0, s, 0, 1)
    for (let j = 0; j < 5; j++) {
      const x = 41 + j * 123
      b.push(x, 0)
      b.path('M0 408V273H124V408H108V356C108 292 19 292 16 356V408Z', '#443140', 0)
      b.path('M0 404V281H123V383H117V349C104 279 12 289 9 347V404Z', '#90584e', 0)
      b.box(0, 267, 125, 10, '#332637')
      b.box(0, 267, 125, 2, '#e9ad79')
      for (let i = 0; i < 13; i++) b.box(10 * i, 257, 2, 14, '#2a2533')
      b.line('#312633', 2, 0, 256, 126, 256)
      for (let i = 0; i < 38; i++) b.box(r() * 119, 281 + r() * 16, 3 + r() * 8, 2, '#471e304d')
      b.pop()
    }
    b.poly('#362837', 44, 269, 17, 285, 39, 285, 30, 319, 51, 298)
    b.line('#322532', 3, 49, 259, 19, 268, 10, 305)
    b.line('#553746', 4, 51, 266, 29, 274, 6, 388)
    b.pop()
  }
  for (let i = 0; i < 130; i++) b.oval(r() * 155 - 80, 388 + r() * 42, r() * 21, r() * 4, '#f5b59064')
}
function street(b, r) {
  tower(b, r, 45, 313, 1.46)
  for (let j = 0; j < 2; j++)
    for (let i = -8; i < 9; i++) {
      const x = i * 115 + 65 * j
      house(b, r, x, 351 + j * 53, 1.02 + j * 0.54 + r() * 0.33)
    }
  b.box(-680, 398, 1360, 244, b.wash(398, 193, '#966a64', '#4b3948', '#232438'))
  for (let i = 0; i < 1450; i++)
    b.oval(r() * 1350 - 675, 401 + r() * 163, r() * 16, 1 + r() * 3, i % 3 ? '#ffbb702c' : '#271a3640')
  for (let i = -2; i <= 2; i++) {
    const x = i * 275 + 78
    b.line('#241e2e', 5, x, 407, x, 224)
    b.poly('#352435', x - 17, 205, x, 188, x + 18, 205, x + 11, 231, x - 11, 231)
    b.box(x - 8, 206, 16, 18, ivory)
    b.light(x, 214, 82, '#ffb4489c')
    b.line('#282434', 1.7, x, 211, x + 97, 242, x + 170, 244, x + 275, 211)
  }
}
function windowFrame(b, r, x) {
  b.push(x, 0)
  b.box(-124, -80, 248, 428, '#2a2230')
  b.box(-114, -70, 228, 410, b.wash(-20, 300, '#423e68', '#ad6964', '#ffa65d'))
  for (let i = 0; i < 23; i++) pine(b, r, r() * 222 - 111, 324, r() * 110 + 40, '#3d364d')
  for (let i = -2; i <= 2; i++) b.box(i * 56 - 3, -20, 7, 364, '#372833')
  for (const y of [62, 189, 304]) b.box(-115, y, 230, 8, '#372833')
  b.box(-135, 338, 270, 10, '#211e2b')
  b.pop()
}
function inside(b, r) {
  b.box(-680, -110, 1360, 760, b.wash(-50, 640, '#282338', '#68403d', '#39212c'))
  for (let i = -15; i < 16; i++) {
    b.box(i * 46, -80, 44, 510, i % 2 ? '#8d664122' : '#c8916522')
    b.box(i * 46, 348, 42, 90, '#31232c')
    b.box(i * 46 + 3, 354, 36, 84, '#543336')
  }
  b.box(-680, 339, 1360, 6, '#c58154')
  windowFrame(b, r, -243)
  windowFrame(b, r, 313)
  b.box(-91, 45, 219, 203, '#242131')
  b.box(-86, 50, 209, 193, brass)
  b.box(-79, 56, 195, 180, '#bb926e')
  for (let j = 0; j < 95; j++)
    b.oval(r() * 176 - 69, r() * 154 + 66, 4 + r() * 11, 4 + r() * 10, '#5c665b4f')
  b.line('#714230', 3, -67, 208, 32, 173, 19, 113, 110, 76)
  b.line('#d9bd89', 6, -70, 97, -7, 135, 27, 136, 60, 178, 111, 205)
  for (let i = 0; i < 5; i++) {
    b.box(147, 181 + i * 29, 55, 26, '#291f2e')
    b.box(153, 199 + i * 29, 43, 5, '#cf9965')
  }
  b.box(-680, 437, 1360, 194, '#352333')
  for (let x = -600; x < 600; x += 36) b.line('#8b5546', 1, x, 438, x * 1.42, 631)
  b.poly('#ffcb7535', -345, 0, -240, 0, 320, 520, -84, 480)
  b.light(-178, 240, 371, '#ffbd674f')
}
function platform(b, r) {
  b.box(-680, 330, 1360, 308, b.wash(330, 220, '#423951', '#191e31'))
  for (let i = -30; i < 30; i++) b.line('#211e2e', 2, i * 24, 330, i * 51, 608)
  b.box(-680, 388, 1360, 5, '#f8ca92')
  for (let x = -630; x <= 635; x += 240) {
    b.box(x, -35, 17, 387, '#262332')
    b.box(x + 14, -12, 3, 350, '#966155')
    b.line('#282534', 11, x + 9, 136, x + 109, 31)
    b.line('#282534', 11, x + 9, 136, x - 86, 34)
    b.line('#201d30', 3, x + 81, 22, x + 81, 121)
    b.oval(x + 81, 122, 12, 15, ivory)
    b.poly('#392b32', x + 54, 120, x + 72, 98, x + 91, 98, x + 108, 120)
    b.light(x + 81, 127, 91, '#ffb95185')
  }
  b.box(-680, -90, 1360, 129, '#181b2c')
  b.box(-680, 34, 1360, 5, '#9e6545')
  b.box(-113, 46, 218, 45, '#2b2d3a')
  b.box(-110, 49, 212, 39, '#d6b585')
  b.box(-108, 51, 208, 35, '#283446')
  b.type('B E L L W A T E R', -3, 76, 21)
}
export function plate(scene, depth) {
  const board = paper(1920, 1080),
    c = board.getContext('2d'),
    b = new Brush(c),
    r = random(987 + depth)
  c.scale(1.5, 1.5)
  c.translate(640, 90)
  if (!depth) {
    if (scene === 'office') inside(b, r)
    else valley(b, r, scene === 'forest' || scene === 'platform')
  } else if (depth === 1) {
    if (scene === 'valley') bridge(b, r)
    if (scene === 'street') street(b, r)
    if (scene === 'platform') platform(b, r)
    if (scene === 'forest') {
      for (let i = 0; i < 150; i++)
        pine(b, r, r() * 1330 - 665, 376, 82 + r() * 244, '#1a293d', '#7283987a')
      b.box(-680, 369, 1360, 260, '#212638')
    }
  } else {
    if (scene === 'valley' || scene === 'forest') {
      for (const s of [-1, 1])
        for (let i = 0; i < 23; i++)
          pine(b, r, s * (315 + r() * 344), 590, 192 + r() * 445, '#151c2b', '#434059')
      b.poly('#161927', -680, 420, -122, 548, 173, 524, 680, 407, 680, 640, -680, 640)
    } else if (scene === 'office') {
      b.box(-690, 513, 1380, 124, '#231925')
      for (const x of [-415, 379]) {
        b.oval(x, 512, 76, 10, '#100f1c')
        b.box(x - 10, 389, 19, 128, '#2c202b')
        b.oval(x, 378, 55, 33, '#282632')
      }
    } else {
      for (const x of [-479, 443]) b.box(x, -90, 48, 730, '#1b1a2a')
    }
  }
  return board
}
// A tiled, deterministic paper tooth over all painted layers.
export function grain() {
  const tile = paper(384, 384),
    c = tile.getContext('2d'),
    img = c.createImageData(384, 384),
    r = random(1936)
  for (let k = 0; k < img.data.length; k += 4) {
    const v = r() > 0.51 ? 255 : 0
    img.data[k] = img.data[k + 1] = img.data[k + 2] = v
    img.data[k + 3] = r() * 19
  }
  c.putImageData(img, 0, 0)
  return tile
}
