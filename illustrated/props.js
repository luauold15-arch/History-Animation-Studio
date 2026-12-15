import { ink, brass, ivory, mix, random, cue } from './paint.js'
export function envelope(b, x, y, s, a = 0) {
  b.push(x, y, s, a)
  b.path('M-39 -23L38 -25L40 23L-39 24Z', '#f8dea2')
  b.path('M-38 22L-6 -4L37 22M-38 -21L0 6L38 -24', '#e5b570', 1, '#a56040')
  b.oval(0, 4, 6, 6, '#b3342c')
  b.oval(0, 4, 4, 4, '#852531')
  b.pop()
}
export function lantern(b, x, y, s, turn = 0) {
  b.push(x, y, s, turn)
  b.light(0, 62, 118, '#f6442582')
  b.path('M-19 38C-26 -12 18 -12 19 38', null, 4)
  b.path('M-25 44L-16 34H16L25 44L17 49L20 78L26 87H-26L-19 78L-16 49Z', '#242031', 2)
  b.path('M-15 48H15Q26 62 14 78H-14Q-24 63 -15 48Z', '#e42622')
  b.oval(0, 63, 13, 14, '#ff6226')
  b.oval(0, 64, 7, 10, '#ffdd69')
  b.oval(1, 65, 3.5, 7, ivory)
  b.line('#472331', 2, -16, 51, 16, 76)
  b.line('#472331', 2, 16, 51, -16, 76)
  b.box(-20, 40, 40, 3, brass)
  b.box(-23, 82, 46, 2, '#b75233')
  b.light(0, 63, 41, '#ff472478')
  b.pop()
}
export function train(b, x, y, size, t, run, approach) {
  b.push(x, y, size)
  for (let k = 0; k < 3; k++) {
    const l = 187 + k * 285
    b.box(l, -120, 278, 97, '#864037')
    b.box(l, -127, 280, 13, '#1a2230')
    b.box(l, -47, 276, 3, brass)
    for (let i = 0; i < 7; i++) {
      b.box(l + 12 + i * 37, -103, 28, 42, '#271f2d')
      b.box(l + 15 + i * 37, -100, 22, 34, '#ffc477')
      b.box(l + 15 + i * 37, -89, 22, 2, '#5c3540')
    }
    for (const i of [40, 228]) b.oval(l + i, -19, 18, 18, ink)
  }
  b.path('M-110 -33V-102Q-101 -153 -49 -148L96 -144L94 -170H179V-32Z', '#263144', 3)
  b.path('M-62 -143H89V-125H-62Z', '#465066')
  for (let i = 0; i < 3; i++) b.box(-24 + i * 45, -141, 4, 88, '#ab7041')
  b.box(84, -180, 108, 12, ink)
  b.box(110, -156, 43, 47, brass)
  b.box(128, -156, 4, 47, ink)
  b.path('M-58 -148L-63 -183L-72 -204H-21L-30 -183L-35 -148Z', '#1a2030')
  b.oval(-68, -97, 48, 51, ink)
  b.oval(-68, -97, 42, 45, '#404052')
  b.oval(-68, -97, 37, 40, '#202636')
  b.oval(-72, -90, 21, 19, '#a1613c')
  b.type('42', -72, -84, 18)
  for (const v of [-59, 7, 73, 139]) {
    b.oval(v, -31, 32, 32, '#141926')
    b.oval(v, -31, 26, 26, '#93524b')
    b.push(v, -31, 1, -run / 31)
    for (let j = 0; j < 6; j++) {
      b.c.rotate(Math.PI / 6)
      b.line(ink, 4, -25, 0, 25, 0)
    }
    b.oval(0, 0, 8, 8, brass)
    b.pop()
  }
  b.box(-133, -58, 320, 12, '#ac4439')
  b.line('#c7af91', 6, -55, -27, 77, -27, 124, -38)
  b.oval(-86, -139, 12, 12, '#ffe698')
  b.light(-86, -139, 94, '#ffbb4ab5')
  if (approach) b.poly('#ffde813f', -91, -141, -422, -112, -380, 3, -95, -129)
  b.pop()
}
export function desk(b, x, y, w) {
  b.push(x, y)
  b.box(-w / 2, 0, w, 155, '#2a1c29')
  b.box(-w / 2, -11, w, 14, '#975036')
  b.box(-w / 2, -9, w, 2, '#e09857')
  b.box(-w / 2, 14, w, 3, '#644035')
  b.pop()
}
export function chart(b, portrait, u) {
  const r = random(911)
  b.box(-680, -100, 1360, 740, '#462738')
  for (let i = 0; i < 68; i++) b.line('#c4804e29', 1 + r() * 3, -680, i * 9, 680, i * 9 + r() * 10)
  b.push(portrait ? 0 : -102, portrait ? 172 : 260, portrait ? 0.68 : 1, -0.13)
  b.box(-248, -189, 496, 380, '#241824')
  b.box(-244, -194, 490, 379, '#ddb77d')
  for (let i = 0; i < 490; i++) {
    const x = r() * 460 - 219,
      y = r() * 345 - 173
    b.oval(x, y, 2 + r() * 16, 3 + r() * 9, '#61593a27')
  }
  b.path('M-140 -194Q-159 -121 -42 -64C102 7 -90 36 30 187', null, 28, '#528187')
  b.path('M-140 -194Q-159 -121 -42 -64C102 7 -90 36 30 187', null, 19, '#91b6ad')
  b.line('#302634', 6, -240, -13, -96, -20, -44, -9, 89, 3, 222, 80)
  b.c.setLineDash([4, 8])
  b.line('#302634', 14, -240, -13, -96, -20, -44, -9, 89, 3, 222, 80)
  b.c.setLineDash([])
  b.type('BELLWATER', -134, -49, 17, ink)
  b.type('EAST BRIDGE', 70, -47, 16, ink)
  b.oval(-141, -18, 10, 10, ink)
  b.oval(-141, -18, 6, 6, ivory)
  b.c.beginPath()
  b.c.arc(17, -1, 35, -1, 5.7 * cue(u, 0, 0.5) - 1)
  b.c.strokeStyle = '#9c332a'
  b.c.lineWidth = 5
  b.c.stroke()
  if (u > 0.44) {
    b.line('#9c332a', 6, -4, -26, 39, 20)
    b.line('#9c332a', 6, -3, 21, 35, -21)
  }
  b.pop()
  b.push(portrait ? 0 : 195, portrait ? 370 : 251, portrait ? 0.73 : 1, 0.075)
  b.box(-158, -109, 330, 245, '#190f1f85')
  b.box(-165, -119, 330, 244, '#ffe5ae')
  b.type('R A I L W A Y   P O S T', 0, -74, 16, '#8f4937')
  b.box(-138, -60, 276, 2, '#ad7d4f')
  b.type('EAST BRIDGE OUT', 0, -5, 27, ink)
  b.type('STOP THE 6:10', 0, 38, 29, ink)
  b.type('27 NOVEMBER 1936', 0, 93, 14, '#794439')
  b.pop()
  b.light(48, 61, 398, '#f8bc6134')
}
