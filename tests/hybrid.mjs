import assert from 'node:assert/strict'
import { sample, views } from '../hybrid/acting.js'
import { Officer, skeleton } from '../hybrid/actor.js'
import { Skin } from '../hybrid/skin.js'

const actor = new Officer()
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
// A test bone perturbation must move intermediate rings by a fraction of
// the displacement and leave the remote part of the garment untouched.
const test = new Skin([10, 10, 10])
const straight = [
  [0, -60],
  [0, 0],
  [0, 60],
  [0, 120],
  [0, 180],
]
test.deform(straight)
const before = test.xy.slice()
test.deform([
  [0, -60],
  [0, 0],
  [0, 60],
  [30, 120],
  [60, 180],
])
const center = (row) => 2 * (row * 7 + 3)
assert.equal(test.xy[center(4)], before[center(4)])
assert(test.xy[center(14)] > 0 && test.xy[center(14)] < 10)
assert.equal(test.xy[center(24)], 30)
for (let i = 0; i < test.weights.length; i += 4) {
  const w = test.weights.subarray(i, i + 4)
  assert(w.every((x) => x >= 0) && Math.abs(w.reduce((a, b) => a + b) - 1) < 1e-6)
}
let last,
  checked = 0,
  contacts = 0
function verify(p) {
  const rig = skeleton(p)
  const chains = [rig.torso, ...rig.legs, ...rig.arms]
  actor.meshes.forEach((m, k) => {
    m.deform(chains[k], k ? 1 : rig.width, p.hem * (k === 0 ? 1 : k <= 2 ? 0.18 : 0.1))
    const v = m.xy,
      t = m.triangles
    for (let i = 0; i < t.length; i += 3) {
      const a = 2 * t[i],
        b = 2 * t[i + 1],
        d = 2 * t[i + 2]
      const area = (v[b] - v[a]) * (v[d + 1] - v[a + 1]) - (v[d] - v[a]) * (v[b + 1] - v[a + 1])
      assert(area < 0, `folded mesh ${k} at ${p.t}`)
      checked++
    }
  })
}
for (let frame = 0; frame <= 1800; frame++) {
  const p = sample(frame / 120)
  verify(p)
  const [x, y, w] = p.camera
  assert(x >= w / 2 && 960 - x >= w / 2 && y >= (w * 9) / 32 && 540 - y >= (w * 9) / 32)
  for (let k = 0; k < 2; k++) {
    assert(p.feet[k][1] <= 445)
    if (last && last.feet[k][1] === 445 && p.feet[k][1] === 445)
      assert.equal(last.feet[k][0], p.feet[k][0])
    if (last) assert(dist(last.hands[k], p.hands[k]) < 4)
  }
  assert(p.feet.some((f) => f[1] === 445))
  if (p.t <= 8.35) assert.deepEqual([p.paper.x, p.paper.y], [708, 287])
  if (p.t >= 8.1) {
    const a = p.paper.angle - Math.PI / 2
    const [u, v] = p.hands[0]
    const grasp = [u + 3 * Math.cos(a) - 16 * Math.sin(a), v + 3 * Math.sin(a) + 16 * Math.cos(a)]
    assert(dist(grasp, [p.paper.x, p.paper.y]) < 1e-6)
    contacts++
  }
  last = p
}
for (let i = 1; i < views.length; i++) verify(sample(0, i))
assert(sample(2.12).face.eye > 0.9 && sample(2.12).face.yaw < 0)
assert(sample(2.57).face.yaw > 0 && sample(2.57).turn < 0)
assert(sample(11.6).face.cheek > 0.9 && sample(14).face.viseme === 'pressed')
assert.equal(sample(12.25).face.eye, -1)
assert(sample(12.25).face.yaw > 0 && sample(14).face.yaw < 0)
console.log({ checked, contacts })
