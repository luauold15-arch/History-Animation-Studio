import { batch } from './model.js'
import { player } from './frames.js'
import * as T from './vendor/three.js'
import { performer } from './performer.js'
import { station } from './scene.js'
import { direct, perform, length } from './direction.js'

const get = (id) => document.getElementById('cel-' + id)
const canvas = get('stage'),
  quality = get('quality'),
  seek = get('time'),
  play = get('play'),
  pause = get('pause')
let renderer,
  world,
  camera,
  target,
  post,
  screen,
  uniforms,
  actors,
  page,
  time = 0,
  raf = 0,
  last,
  light
const baked = get('baked'),
  sheet = get('sheet'),
  message = get('message')
let waiting = false,
  live = false
const fallback = player(
  sheet,
  () => {
    waiting = false
    last = performance.now()
    if (!message.dataset.reason) message.textContent = ''
  },
  () => {
    stop()
    waiting = false
    message.textContent = 'Frame unavailable. Retry playback or switch to live rendering.'
  },
)
const modes = [
  [512, 0, 0],
  [960, 1024, 1],
  [1920, 2048, 2],
]
async function start() {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false })
  if (!gl) throw Error('WebGL 2 unavailable. Try the Phase 2.6 Canvas prototype above.')
  renderer = new T.WebGLRenderer({ canvas, context: gl })
  world = new T.Scene()
  camera = new T.PerspectiveCamera(40, 16 / 9, 8, 1400)
  const data = await Promise.all(
    ['clerk', 'chief'].map(async (name) =>
      (await fetch(new URL('assets/' + name + '.json', import.meta.url))).json(),
    ),
  )
  page = station(world)
  batch(world, page)
  actors = data.map((asset, i) => performer(world, asset, i === 1))
  for (const actor of actors) batch(actor.chest, actor.neck)
  world.add(new T.HemisphereLight(0xffedd8, 0xb7a6c9, 1.56))
  light = new T.DirectionalLight(0xffe0af, 2.55)
  light.position.set(-240, 410, 240)
  Object.assign(light.shadow.camera, {
    left: -305,
    right: 240,
    bottom: -205,
    top: 235,
    near: 20,
    far: 950,
  })
  light.shadow.normalBias = 0.25
  light.shadow.bias = -0.00035
  world.add(light)
  const rim = new T.DirectionalLight(0xffbc75, 2.3)
  rim.position.set(150, 210, -230)
  world.add(rim)
  const lamp = new T.PointLight(0xffaf51, 3800, 160)
  lamp.position.set(-111, 108, 67)
  world.add(lamp)
  post = new T.Scene()
  screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  uniforms = {
    image: { value: null },
    depth: { value: null },
    pixel: { value: new T.Vector2() },
    focus: { value: 200 },
    quality: { value: 1 },
  }
  post.add(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms,
        vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `
 varying vec2 uv0;
 uniform sampler2D image,depth;
 uniform vec2 pixel;
 uniform float focus,quality;
 float distanceAt(vec2 p){return 11200./(1400.-texture2D(depth,p).x*1392.);}
 void main(){
 float d=distanceAt(uv0),edge=0.,occlusion=0.;
 vec3 col=texture2D(image,uv0).rgb;
 float blur=quality>1.5?smoothstep(.15,.75,abs(d-focus)/focus):0.;
 float amount=1.;
 for(int i=0;i<8;i++){
 if(quality<.5 && (i==1||i==3||i==5||i==7))continue;
 float theta=float(i)*.785398;
 vec2 dir=vec2(cos(theta),sin(theta))*pixel;
 float diff=d-distanceAt(uv0+dir);
 edge=max(edge,smoothstep(.012,.052,abs(diff)/d));
 if(quality>.5){
 float gap=d-distanceAt(uv0+dir*5.);
 occlusion+=smoothstep(.4,3.,gap)*(1.-smoothstep(4.,17.,gap));
 }
 if(blur>.01){
 col+=texture2D(image,uv0+dir*blur*2.8).rgb*blur;amount+=blur;
 }
 }
 col/=amount;
 col*=1.-.032*occlusion;
 col=mix(col,vec3(.016,.013,.026),edge*(.51-.35*blur));
 col=col*vec3(1.05,.99,.94)+vec3(.006,.005,.012);
 col*=1.-.56*dot(uv0-.5,uv0-.5);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
      }),
    ),
  )
  resize()
  live = true
}
function resize() {
  const [w, size, q] = modes[quality.selectedIndex]
  renderer.setSize(w, (w * 9) / 16, false)
  renderer.shadowMap.enabled = light.castShadow = !!size
  renderer.shadowMap.type = T.PCFSoftShadowMap
  light.shadow.map?.dispose()
  light.shadow.map = null
  light.shadow.mapSize.set(size || 512, size || 512)
  target?.dispose()
  target = new T.WebGLRenderTarget(w, (w * 9) / 16, {
    depthTexture: new T.DepthTexture(w, (w * 9) / 16),
  })
  uniforms.image.value = target.texture
  uniforms.depth.value = target.depthTexture
  uniforms.quality.value = q
  uniforms.pixel.value.set(1 / w, 16 / (9 * w)).multiplyScalar(w / 920)
  draw()
}
function draw() {
  if (baked.checked) {
    waiting = !fallback.show(time, play.disabled)
    if (waiting && !message.dataset.reason) message.textContent = 'Loading frames…'
  } else {
    const poses = perform(time, page, actors)
    poses.flat().forEach(({ ankle }, i) => {
      const shadow = page.userData.feet[i]
      shadow.position.set(ankle.x, 0.18, ankle.z)
      shadow.scale.setScalar(7.4 / ankle.y)
    })
    uniforms.focus.value = direct(camera, time)
    renderer.setRenderTarget(target)
    renderer.render(world, camera)
    renderer.setRenderTarget(null)
    renderer.render(post, screen)
  }
  seek.value = time
  get('clock').textContent = time.toFixed(2) + ' / 24 s'
}
function stop() {
  cancelAnimationFrame(raf)
  raf = 0
  pause.disabled = true
  play.disabled = false
}
function tick(now) {
  if (!waiting && now - last >= 32) {
    // In the highest mode preserve the performance even when a frame
    // costs longer than its presentation interval.
    const maximum = !baked.checked && quality.selectedIndex === 2
    time = Math.min(length, time + Math.min(maximum ? 1 / 24 : Infinity, (now - last) / 1000))
    last = now
    draw()
  }
  if (time === length) stop()
  else raf = requestAnimationFrame(tick)
}
play.onclick = () => {
  if (time === length) time = 0
  play.disabled = true
  pause.disabled = false
  last = performance.now()
  raf = requestAnimationFrame(tick)
}
pause.onclick = stop
get('reset').onclick = () => {
  stop()
  time = 0
  draw()
  play.click()
}
seek.oninput = () => {
  time = Number(seek.value)
  last = performance.now()
  draw()
}
quality.onchange = () => {
  resize()
  last = performance.now()
  message.textContent = quality.selectedIndex === 2 ? 'Maximum quality slows playback if rendering takes longer than 1/24 second.' : ''
}
function switchMode() {
  waiting = false
  quality.disabled = baked.checked
  canvas.style.display = baked.checked ? 'none' : 'block'
  sheet.hidden = !baked.checked
  if (!message.dataset.reason) message.textContent = ''
  if (!baked.checked) {
    fallback.clear()
    message.textContent = ''
  }
  last = performance.now()
  draw()
}
baked.onchange = switchMode
function ready(reason) {
  for (const button of [play, seek, get('reset')]) button.disabled = false
  baked.disabled = !live
  if (reason) {
    message.dataset.reason = 'fallback'
    message.textContent = 'Live 3D unavailable. Using pre-rendered frames.'
    console.warn(reason)
    baked.checked = true
  } else message.textContent = ''
  switchMode()
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  live = false
  ready('WebGL context lost')
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && raf) stop()
})
if (matchMedia('(max-width:600px)').matches) quality.selectedIndex = 0
const observer = new IntersectionObserver(
  (entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      observer.disconnect()
      start()
        .then(() => ready())
        .catch(ready)
    }
  },
  { rootMargin: '220px' },
)
observer.observe(canvas)
