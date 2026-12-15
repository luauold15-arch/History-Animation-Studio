import { character, costumes, faces, actions, pose } from './rig.js'
import { room } from './room.js'

const stage = document.querySelector('.meeting')
const svg = stage.querySelector('svg')
svg.setAttribute('stroke', '#251d29')
svg.setAttribute('stroke-width', '2.6')
svg.setAttribute('stroke-linejoin', 'round')
svg.setAttribute('stroke-linecap', 'round')
const positions = [
  [210, 477, 1.12, 1],
  [474, 426, 0.94, 1],
  [742, 477, 1.1, -1],
]
room(stage, positions)
const actors = Object.keys(costumes).map((role, i) => {
  const actor = character(role, ...positions[i])
  svg.append(actor.root)
  return {
    ...actor,
    emotion: ['Neutral', 'Worried', 'Surprised'][i],
    motion: ['Point', 'Turn', 'Gesture'][i],
    weights: {},
    face: [],
  }
})
svg.prepend(actors[1].root) // The soldier stands behind the speakers.
function menu(id, items) {
  const select = document.getElementById(id)
  items.forEach((item) => select.add(new Option(item, item)))
  return select
}
const cast = menu('cast', Object.keys(costumes))
const emotion = menu('emotion', Object.keys(faces))
const motion = menu('motion', actions)
const selected = () => actors[cast.selectedIndex]
cast.onchange = () => {
  emotion.value = selected().emotion
  motion.value = selected().motion
}
cast.onchange()
let time = 0,
  frame,
  last
function draw(blend) {
  actors.forEach((actor, i) => {
    const mix = (previous, target) =>
      previous === undefined ? target : previous + (target - previous) * blend
    for (const key of actions) actor.weights[key] = mix(actor.weights[key], Number(key === actor.motion))
    faces[actor.emotion].forEach((value, j) => (actor.face[j] = mix(actor.face[j], value)))
    pose(actor, time + i * 0.78, actor.weights, actor.face)
  })
  const pan = Math.sin(time * 0.36)
  svg.style.transform = `translateX(${pan * 0.7}%) scale(1.025)`
  stage.firstElementChild.style.transform = `translateX(${pan * 0.35}%) scale(1.02)`
  stage.lastElementChild.style.transform = `translateX(${pan * 1.3}%) scale(1.04)`
}
for (const control of [emotion, motion])
  control.onchange = () => {
    selected()[control.id] = control.value
    if (!frame) draw(1)
  }
const play = document.querySelector('#film-play'),
  pause = document.querySelector('#film-pause')
function tick(now) {
  const dt = Math.min(0.06, (now - last) / 1000)
  if (dt >= 0.03) {
    last = now
    time += dt
    draw(1 - Math.exp(-dt * 9))
  }
  frame = requestAnimationFrame(tick)
}
play.onclick = () => {
  last = performance.now()
  play.disabled = true
  pause.disabled = false
  frame = requestAnimationFrame(tick)
}
pause.onclick = () => {
  cancelAnimationFrame(frame)
  frame = null
  pause.disabled = true
  play.disabled = false
}
document.querySelector('#film-reset').onclick = () => {
  time = 0
  draw(1)
  if (!frame) play.click()
}
draw(1)
