import { path, dot, ink, gold } from './art.js'
export function office() {
  const plate = document.createElement('canvas')
  plate.width = 1440
  plate.height = 810
  const c = plate.getContext('2d', { alpha: false })
  c.scale(1.5, 1.5)
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  const sky = c.createLinearGradient(0, 0, 0, 264)
  sky.addColorStop(0, '#416782')
  sky.addColorStop(0.64, '#e8ad77')
  sky.addColorStop(1, '#efb05e')
  rect(0, 0, 960, 540, '#38444a')
  for (let x = 0; x < 960; x += 50) rect(x, 0, 2, 300, '#1d28333a')
  rect(0, 291, 960, 135, '#332831')
  for (let i = 0; i < 12; i++) {
    rect(i * 80 + 5, 307, 70, 99, '#674539')
    rect(i * 80 + 7, 309, 66, 95, '#473135')
  }
  rect(0, 283, 960, 9, '#241e2b')
  rect(0, 282, 960, 2, '#ac7653')
  rect(0, 417, 960, 123, '#714937')
  for (let i = -10; i <= 10; i++) {
    c.beginPath()
    c.moveTo(470 + i * 65, 417)
    c.lineTo(470 + i * 104, 540)
    c.lineTo(474 + i * 104, 540)
    c.fillStyle = '#452f31'
    c.fill()
  }
  for (const y of [422, 435, 457, 488, 533]) rect(0, y, 960, 2, '#332332')
  for (const x of [24, 647]) {
    rect(x - 10, 0, 305, 264, '#1a1926')
    rect(x, 0, 285, 251, sky)
    for (let j = 0; j < 15; j++) {
      const y = 147 + ((j * 37) % 61),
        a = x + j * 19
      rect(a, y, 19, 251 - y, '#525160')
      rect(a + 3, y - 11, 6, 12, '#525160')
      for (let k = 0; k < 3; k++) rect(a + 4, y + 7 + k * 13, 5, 6, '#f7c476')
    }
    for (let i = 0; i < 5; i++) rect(x + 55 * i, 0, 7, 252, '#23232b')
    for (const y of [65, 169]) rect(x, y, 285, 7, '#23232b')
    rect(x - 15, 250, 316, 11, '#482e2d')
    rect(x - 18, 249, 320, 2, gold)
  }
  path(c, 'M0 0H140Q68 144 45 167L81 365H0ZM960 0H835Q874 132 928 173L878 397H960Z', '#522734')
  path(c, 'M25 0H93L35 166L48 342H19ZM892 0H930L944 175L909 322L930 174Z', '#381e32', 0)
  rect(375, 31, 219, 165, '#1d1d27')
  rect(379, 35, 211, 157, '#a47548')
  rect(386, 42, 197, 143, '#859794')
  path(
    c,
    'M387 42H563L529 65L540 79L496 97L471 88L467 112L441 125L433 151L387 174ZM583 81L555 110L543 133L507 121L493 146L453 185H583Z',
    '#cbb57e',
    0,
  )
  c.strokeStyle = '#4d49364a'
  c.lineWidth = 0.8
  for (let i = 0; i < 7; i++) {
    c.strokeRect(387 + i * 28, 42, 28, 143)
    c.strokeRect(386, 42 + i * 20, 197, 20)
  }
  // Desk, inlaid leather, folder and brass lamp
  path(c, 'M640 312H960V465L681 441L669 330Z', '#302231')
  path(c, 'M669 324H960V364L675 348Z', '#734135')
  path(c, 'M686 352L733 356L725 450H694Z', '#442936')
  path(c, 'M638 313L702 265H960V327Z', '#a15c39')
  path(c, 'M638 313L960 327V341L638 325Z', '#4b2830')
  path(c, 'M647 315L960 329V331L648 319Z', '#de9758', 0)
  path(c, 'M677 306L720 273H942L924 318Z', '#304345')
  path(c, 'M679 305L721 275H940L921 315Z', null, 1)
  for (let j = 0; j < 4; j++) rect(866 + j * 4, 283 - j * 6, 80, 6, j % 2 ? '#bb9766' : '#704333')
  dot(c, 826, 284, 41, 8, '#191a25')
  dot(c, 826, 280, 28, 6, '#ac6e37')
  rect(821, 200, 10, 82, '#573328')
  rect(823, 200, 3, 80, '#f2c16d')
  path(c, 'M771 211Q771 169 792 166H859Q877 175 878 211Z', '#1c504c', 2)
  path(c, 'M782 196Q790 164 862 176L857 181L796 183Z', '#4b8977', 0)
  dot(c, 824, 211, 54, 6, '#ffe5a0')
  const light = c.createRadialGradient(819, 225, 7, 819, 225, 222)
  light.addColorStop(0, '#ffce7080')
  light.addColorStop(1, '#ffb85700')
  rect(575, 0, 385, 480, light)
  const beam = c.createLinearGradient(690, 110, 301, 450)
  beam.addColorStop(0, '#ffd29b20')
  beam.addColorStop(1, '#ffde9b00')
  path(c, 'M666 0L926 0L550 491L130 452Z', beam, 0)
  return plate
}
