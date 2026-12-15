import { sample, views } from './acting.js'
import { Officer, pickup } from './actor.js'
import { dot } from './art.js'
import { office } from './office.js'
const el = (id) => document.getElementById('study-' + id)
const canvas = document.getElementById('study')
const c = canvas.getContext('2d', { alpha: false })
const play = el('play'),
  pause = el('pause'),
  seek = el('time'),
  speed = el('speed'),
  view = el('view')
views.forEach((v) => view.add(new Option(v, v)))
const actor = new Officer(),
  room = office()
const vignette = c.createRadialGradient(480, 242, 175, 480, 242, 570)
vignette.addColorStop(0, '#100b2500')
vignette.addColorStop(1, '#100b2599')
let time = 0,
  last,
  frame
function draw() {
  const p = sample(time, view.selectedIndex)
  const [cx, cy, width] = p.camera,
    z = 960 / width
  c.save()
  c.translate(480, 270)
  c.scale(z, z)
  c.translate(-cx, -cy)
  c.lineJoin = c.lineCap = 'round'
  c.drawImage(room, 0, 0, 960, 540)
  dot(c, p.hip[0] - 24, 461, 106, 10, '#170f215a')
  if (!p.study) dot(c, 751, 283, 50, 5, `rgba(20,16,23,${0.55 * (1 - p.paper.up)})`)
  actor.draw(c, p, el('mesh').checked, el('bones').checked)
  pickup(c, p)
  c.restore()
  c.fillStyle = vignette
  c.fillRect(0, 0, 960, 540)
  seek.value = time
  el('clock').textContent = time.toFixed(2) + ' / 15 s'
}
function stop() {
  cancelAnimationFrame(frame)
  frame = null
  play.disabled = false
  pause.disabled = true
}
function update(now) {
  if (now - last >= 32) {
    time = Math.min(15, time + ((now - last) * Number(speed.value)) / 1000)
    last = now
    draw()
  }
  if (time >= 15) stop()
  else frame = requestAnimationFrame(update)
}
play.onclick = () => {
  view.selectedIndex = 0
  if (time >= 15) time = 0
  last = performance.now()
  play.disabled = true
  pause.disabled = false
  frame = requestAnimationFrame(update)
}
pause.onclick = stop
el('reset').onclick = () => {
  stop()
  time = 0
  draw()
  play.click()
}
seek.oninput = () => {
  view.selectedIndex = 0
  time = Number(seek.value)
  last = performance.now()
  draw()
}
view.onchange = () => {
  stop()
  draw()
}
el('mesh').onchange = el('bones').onchange = draw
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
draw()
