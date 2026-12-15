import { film } from './film.js'
import { duration } from './score.js'
const section = document.querySelector('#illustrated')
const get = (s) => section.querySelector(s)
const canvas = get('canvas'),
  seek = get('input'),
  ratio = get('select'),
  play = get('#lantern-play'),
  pause = get('#lantern-pause')
let render,
  elapsed = 0,
  origin,
  last,
  request
function paint() {
  render ??= film(canvas)
  const text = render(elapsed, ratio.selectedIndex === 1)
  if (get('figcaption').textContent !== text) get('figcaption').textContent = text
  seek.value = elapsed
  get('output').value =
    (elapsed === duration ? '1:00' : '0:' + String(Math.floor(elapsed)).padStart(2, '0')) + ' / 1:00'
}
function stop() {
  cancelAnimationFrame(request)
  play.disabled = false
  pause.disabled = true
}
function tick(now) {
  if (now - last >= 32) {
    elapsed = Math.min(duration, Math.max(0, (now - origin) / 1000))
    paint()
    last = now
  }
  if (elapsed >= duration) stop()
  else request = requestAnimationFrame(tick)
}
function start() {
  stop()
  if (elapsed >= duration) elapsed = 0
  paint()
  play.disabled = true
  pause.disabled = false
  last = performance.now()
  origin = last - elapsed * 1000
  request = requestAnimationFrame(tick)
}
play.onclick = start
pause.onclick = stop
get('#lantern-restart').onclick = () => {
  elapsed = 0
  start()
}
seek.oninput = () => {
  elapsed = seek.valueAsNumber
  origin = performance.now() - elapsed * 1000
  paint()
}
ratio.onchange = () => {
  const v = ratio.selectedIndex === 1
  canvas.classList.toggle('tall', v)
  canvas.width = v ? 720 : 1280
  canvas.height = v ? 1280 : 720
  paint()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
const observer = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    if (!render) paint()
    observer.disconnect()
  }
})
observer.observe(section)
