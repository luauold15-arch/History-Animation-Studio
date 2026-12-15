import { build, roles, expressions, pose } from './rig.js'
import { sample, duration, station, ease } from './timeline.js'
import { strideAt } from './blocking.js'
import { room } from './room.js'
const get = (id) => document.getElementById(id)
const stage = document.querySelector('.meeting'),
  svg = stage.querySelector('svg')
svg.setAttribute('stroke', '#241f28')
svg.setAttribute('stroke-linejoin', 'round')
svg.setAttribute('stroke-linecap', 'round')
room(stage, station)
const actors = roles.map((role) => build(svg, role))
const sheet = document.createElementNS(svg.namespaceURI, 'g')
sheet.innerHTML = `<path fill="#f8e3b6" d="M-29 -37H29V36H-29Z"/>
<text x="-23" y="-25" font-size="5" font-family="serif" stroke="none">PASSENGER LIST</text>
<path stroke="#805c46" stroke-width=".65" d="M-24 -21H24M12 -21V29 ${Array.from({ length: 9 }, (_, i) => 'M-23 ' + (i * 5 - 15) + 'h46').join(' ')}"/>
<g font-family="serif" font-size="3.5" fill="#4c4137" stroke="none">
${['Ward A', 'Ward B', 'Ward C', 'Ward D', 'Ward E', 'Ward F', 'Ward G', 'Staff'].map((name, i) => `<text x="-20" y="${i * 5 - 11}">${name}</text><text x="16" y="${i * 5 - 11}">${[25, 32, 19, 28, 24, 34, 22, 28][i]}</text>`).join('')}</g>
<text x="11" y="32" fill="#902e23" stroke="none" font-size="7">212</text>`
const printing = document.createElementNS(svg.namespaceURI, 'g')
while (sheet.children.length > 1) printing.append(sheet.children[1])
sheet.append(printing)
svg.append(sheet)
// Fingers overlap the edge of the page while the palms support it.
for (const actor of actors) for (const side of [-1, 1]) svg.append(actor['hand' + side])
function menu(id, items) {
  const select = get(id)
  items.forEach((item) => select.add(new Option(item, item)))
  return select
}
const cast = menu('cast', roles)
const view = menu('view-angle', ['Directed', 'Front', 'Three-quarter', 'Side', 'Rear'])
const emotion = menu('emotion', ['Directed', ...Object.keys(expressions)])
const motion = menu('motion', ['Directed', 'Idle', 'Turn', 'Walk', 'Point', 'Gesture', 'Think', 'Nod'])
const play = get('film-play'),
  pause = get('film-pause'),
  seek = get('playhead')
const settings = roles.map(() => ({
  view: 'Directed',
  emotion: 'Directed',
  motion: 'Directed',
  start: 0,
}))
const previousPose = []
let time = 0,
  frame,
  last
function draw() {
  const { cast: people, paper, sheet: page, camera, speech } = sample(time)
  const rehearsal = get('rehearse').open
  const active = rehearsal && settings.some((s) => s.view !== 'Directed' || s.motion !== 'Directed')
  const [x, y, w, h] = active ? [0, 0, 960, 540] : camera
  const box = [x, y, w, h].join(' ')
  if (svg.getAttribute('viewBox') !== box) {
    svg.setAttribute('viewBox', box)
    for (const canvas of stage.querySelectorAll('canvas')) {
      canvas.style.transformOrigin = '0 0'
      canvas.style.transform = `translate(${(-100 * x) / w}%,${(-100 * y) / h}%) scale(${960 / w})`
    }
  }
  sheet.setAttribute('transform', `matrix(${page.matrix})`)
  printing.style.opacity = page.width > 0 ? '1' : '.075'
  sheet.style.display = active ? 'none' : ''
  people.forEach((person, i) => {
    const option = settings[i]
    if (active) {
      const u = Math.max(0, time - option.start)
      const phase = ease(u / 0.85) - ease((u - 1.75) / 0.95)
      const action = option.motion
      const dir = person.dir
      person = {
        x: [275, 545, 741][i],
        dir,
        gaze: dir * (action === 'Turn' ? 1 - 1.85 * phase : 0.85),
        pitch: 0,
        mood: 'Neutral',
        lip: 0,
        beat: action === 'Gesture' ? phase : 0,
        think: action === 'Think' ? phase : 0,
        nod: action === 'Nod' ? phase : 0,
        point: action === 'Point' ? phase : 0,
      }
      if (option.view !== 'Directed') {
        person.turn = person.yaw =
          dir * [0, 0, 44, 85, 180][[...view.options].findIndex((o) => o.value === option.view)]
        person.gaze = person.yaw / 90
        person.stance = option.view === 'Side' ? 8 : 19
        person.rear = option.view === 'Rear'
      } else person.turn = person.gaze * 56
      if (action === 'Walk') {
        person.stride = strideAt(u, 0, person.x, dir * 78)
        person.x = person.stride.x
      }
    }
    if (rehearsal && option.emotion !== 'Directed') {
      person.mood = option.emotion
      person.intensity = 1
    }
    // Holds are frequent. Skip the entire SVG subtree for still actors.
    const key = JSON.stringify(person)
    if (previousPose[i] !== key) {
      pose(actors[i], person, paper, i)
      previousPose[i] = key
    }
  })
  const message = active
    ? 'Character rehearsal · Close the panel to return to the meeting.'
    : speech.text
      ? roles[speech.speaker] + ' — ' + speech.text
      : time < 3.2
        ? 'A fictional reconstruction · Civilian evacuation briefing, 1944'
        : ''
  if (get('dialogue').textContent !== message) get('dialogue').textContent = message
  seek.value = time
  get('clock').textContent = '0:' + String(Math.floor(time)).padStart(2, '0') + ' / 0:' + duration
}
cast.onchange = () => {
  const setting = settings[cast.selectedIndex]
  view.value = setting.view
  emotion.value = setting.emotion
  motion.value = setting.motion
}
view.onchange = () => {
  settings[cast.selectedIndex].view = view.value
  draw()
}
emotion.onchange = () => {
  settings[cast.selectedIndex].emotion = emotion.value
  draw()
}
motion.onchange = () => {
  if (time > duration - 3) time = 0
  Object.assign(settings[cast.selectedIndex], { motion: motion.value, start: time - (frame ? 0 : 1) })
  draw()
}
get('rehearse').ontoggle = draw
seek.oninput = () => {
  time = Number(seek.value)
  draw()
}
function tick(now) {
  if (now - last >= 32) {
    time = Math.min(duration, time + (now - last) / 1000)
    last = now
    draw()
  }
  if (time >= duration) pause.click()
  else frame = requestAnimationFrame(tick)
}
play.onclick = () => {
  if (time >= duration) time = 0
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
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause.click()
})
get('film-reset').onclick = () => {
  time = 0
  settings.forEach((s) => (s.start = 0))
  draw()
  if (!frame) play.click()
}
draw()
