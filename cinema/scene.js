import * as T from './vendor/three.js'
import { box, mesh, group, oval, line, cut, ink, gold, V } from './model.js'
function print(width, height, paint) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  paint(el.getContext('2d'))
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide })
}
const wood = 0x643927,
  oak = 0x9d6240,
  black = 0x291f26
export function station(scene) {
  scene.background = new T.Color(0xf5bc81)
  scene.fog = new T.FogExp2(0xe1be96, 0.00056)
  box(scene, wood, -80, -4, 0, 970, 8, 800)
  for (let i = -14; i < 11; i++) box(scene, i % 3 ? 0x925638 : 0x794531, i * 36, -0.6, 0, 35.5, 1.2, 790)
  box(scene, 0x405863, -50, 170, -188, 1150, 355, 10)
  for (let i = -12; i <= 8; i++) {
    box(scene, wood, 40 * i, 51, -178, 39.5, 102, 7)
    box(scene, 0x4a3028, 40 * i, 49, -173, 32, 84, 4)
  }
  for (const h of [8, 101, 105, 283, 289]) box(scene, oak, -50, h, -170, 940, 4, 15)
  for (const x of [-522, 419]) {
    box(scene, 0x394657, x, 180, 0, 13, 355, 410)
    for (let j = -3; j < 5; j++) box(scene, wood, x - Math.sign(x) * 8, 52, j * 50, 9, 104, 48)
    box(scene, oak, x - Math.sign(x) * 8, 104, 0, 12, 5, 410)
  }
  const sky = print(512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, '#8899aa')
    g.addColorStop(0.68, '#ffdaa0')
    g.addColorStop(1, '#fb9661')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#ffecc6'
    c.beginPath()
    c.arc(185, 272, 51, 0, 7)
    c.fill()
    for (let i = 0; i < 27; i++) {
      const y = 352 + Math.sin(i * 15) * 42
      c.fillStyle = '#807174'
      c.fillRect(i * 21, y, 23, 200)
      c.fillRect(i * 21 + 5, y - 20, 6, 22)
      c.fillStyle = '#ffd996'
      for (let k = 0; k < 4; k++) c.fillRect(i * 21 + 12, y + 12 + k * 24, 5, 10)
    }
  })
  for (const x of [-340, -138, 248]) {
    const pane = mesh(scene, new T.PlaneGeometry(156, 172), sky, x, 194, -167)
    pane.castShadow = false
    for (let i = -2; i <= 2; i++) box(scene, black, x + i * 39, 194, -162, i % 2 ? 3 : 6, 178, 9)
    for (const y of [109, 176, 239, 280]) box(scene, black, x, y, -162, 164, 5, 9)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const curtain = mesh(
          scene,
          cut([
            [32, 6, 8],
            [65, 5, 6, 0, -s * 6],
            [145, 4, 4],
            [237, 9, 6, 0, -s * 13],
            [287, 10, 8, 0, -s * 22],
          ]),
          i % 2 ? 0x6e2932 : 0x8c3d3b,
          x + s * (70 + i * 5),
          0,
          -148 + i,
        )
        curtain.castShadow = false
      }
      box(scene, gold, x + s * 80, 146, -142, 26, 6, 15)
    }
  }
  const board = print(900, 620, (c) => {
    c.fillStyle = '#182d35'
    c.fillRect(0, 0, 900, 620)
    c.fillStyle = '#f4cf84'
    c.font = 'bold 54px serif'
    c.fillText('DEPARTURES', 43, 78)
    c.font = '28px serif'
    c.fillText('OCT. 1944', 660, 72)
    c.fillRect(40, 100, 820, 4)
    const rows = [
      '05.15      COASTAL MAIL       3',
      '06.00      NORTH LINE          1',
      '07.35      LOCAL EXPRESS     4',
      '08.45      HILL JUNCTION      2',
      '11.00      COASTAL MAIL       3',
    ]
    c.font = 'bold 39px monospace'
    rows.forEach((txt, i) => {
      c.fillStyle = i === 1 ? '#ffcb77' : '#d0c8ab'
      c.fillText(txt, 45, 184 + i * 90)
      c.fillRect(40, 205 + i * 90, 820, 1)
    })
  })
  box(scene, oak, 56, 185, -167, 166, 118, 7)
  mesh(scene, new T.PlaneGeometry(158, 110), board, 56, 185, -162)
  const clock = print(512, 512, (c) => {
    c.fillStyle = '#ffe4ad'
    c.fillRect(0, 0, 512, 512)
    c.translate(256, 256)
    c.fillStyle = '#1b2431'
    for (let i = 0; i < 60; i++) {
      c.rotate(Math.PI / 30)
      c.fillRect(-4, -230, 8, i % 5 ? 12 : 28)
    }
    c.rotate(-0.45)
    c.fillRect(-5, -193, 10, 220)
    c.rotate(3.42)
    c.fillRect(-9, -121, 18, 144)
  })
  mesh(scene, new T.CircleGeometry(35, 64), clock, 56, 265, -152)
  mesh(scene, new T.TorusGeometry(36, 2, 8, 48), gold, 56, 265, -151)
  // Sorting table and desk lamp
  box(scene, wood, -94, 78, 82, 108, 8, 57)
  box(scene, oak, -94, 82, 82, 111, 2, 59)
  box(scene, 0x234140, -90, 83.2, 80, 88, 0.36, 48)
  for (const x of [-138, -50]) for (const z of [61, 103]) box(scene, wood, x, 39, z, 7, 78, 7)
  for (let i = 0; i < 4; i++)
    box(scene, i % 2 ? 0xdcb879 : 0x744331, -125, 85 + 3 * i, 91, 31, 3, 20).rotation.y = i * 0.04
  oval(scene, black, -133, 85, 64, 10, 2, 10)
  line(scene, gold, 1.15, [-133, 85, 64], [-133, 120, 64], [-128, 125, 64], [-118, 125, 64])
  mesh(
    scene,
    cut([
      [0, 13, 10],
      [5, 12, 9],
      [10, 5, 5],
      [11, 0, 0],
    ]),
    0x12514c,
    -116,
    113,
    64,
  )
  oval(scene, 0xffe597, -116, 113, 64, 11, 0.9, 9)
  // Station chair
  const chair = group(scene, 74, 0, 0)
  chair.rotation.y = -1.12
  box(chair, wood, 0, 42, 0, 49, 5, 46)
  box(chair, 0x863e31, 0, 45, 0, 47, 4, 45)
  for (const x of [-21, 21])
    for (const z of [-20, 20]) box(chair, wood, x, z < 0 ? 55 : 22, z, 4, z < 0 ? 110 : 44, 4)
  box(chair, wood, 0, 92, -21, 46, 29, 6)
  for (let i = 0; i < 5; i++) box(chair, oak, i * 8 - 16, 91, -17, 5, 25, 2)
  // Foreground luggage
  for (const [x, y, z] of [
    [164, 24, 68],
    [165, 65, 65],
    [-291, 22, 71],
  ]) {
    box(scene, 0x5d3527, x, y, z, 81, 40, 46)
    for (const s of [-1, 1]) box(scene, 0xb88149, x + 24 * s, y, z, 5, 41, 47)
    box(scene, black, x, y + 21, z, 18, 4, 4)
  }
  // Baked soft contact patches complement the moving directional shadows.
  const shade = document.createElement('canvas')
  shade.width = shade.height = 96
  const context = shade.getContext('2d'),
    gradient = context.createRadialGradient(48, 48, 3, 48, 48, 48)
  gradient.addColorStop(0, 'rgba(20,12,25,.63)')
  gradient.addColorStop(1, 'rgba(20,12,25,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 96, 96)
  const contact = new T.MeshBasicMaterial({
    transparent: true,
    map: new T.CanvasTexture(shade),
    depthWrite: false,
  })
  function patch(x, z, w, d) {
    const shadow = mesh(scene, new T.PlaneGeometry(w, d), contact, x, 0.19, z)
    shadow.rotation.x = -Math.PI / 2
    shadow.castShadow = false
    return shadow
  }
  patch(-94, 82, 180, 116)
  patch(74, 0, 100, 89)
  patch(161, 66, 130, 93)
  const card = group(scene)
  card.userData.feet = Array.from({ length: 4 }, () => patch(0, 0, 51, 28))
  const text = print(512, 640, (c) => {
    c.fillStyle = '#f7e4b9'
    c.fillRect(0, 0, 512, 640)
    c.fillStyle = '#382925'
    c.font = 'bold 48px serif'
    c.fillText('TELEGRAM', 110, 82)
    c.fillRect(30, 102, 452, 5)
    c.font = 'bold 32px monospace'
    c.fillText('05:54   STATION 12', 48, 164)
    c.font = 'bold 49px monospace'
    c.fillText('LINE REOPENED', 53, 264)
    c.fillText('SEND RELIEF', 53, 327)
    c.fillText('TRAIN  06:00', 53, 390)
    c.strokeStyle = '#9f372b'
    c.lineWidth = 8
    c.strokeRect(230, 488, 221, 82)
    c.fillStyle = '#9f372b'
    c.font = 'bold 49px serif'
    c.fillText('URGENT', 233, 548)
  })
  box(card, 0xe4ce9e, 0, 0, 0, 23, 29, 0.15)
  mesh(card, new T.PlaneGeometry(23, 29), text, 0, 0, 0.09)
  return card
}
