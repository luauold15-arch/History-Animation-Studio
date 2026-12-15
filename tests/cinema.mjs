import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from '../cinema/vendor/three.js'
import { performer } from '../cinema/performer.js'
import { direct, perform, length, shots } from '../cinema/direction.js'
const world = new T.Scene(),
  page = new T.Group(),
  camera = new T.PerspectiveCamera(40, 16 / 9, 8, 1400)
const cast = ['clerk', 'chief'].map((name, i) =>
  performer(
    world,
    JSON.parse(fs.readFileSync(new URL('../cinema/assets/' + name + '.json', import.meta.url))),
    i === 1,
  ),
)
for (const a of cast) {
  assert.equal(a.head.face.morphTargetInfluences.length, 4)
  for (const limb of [...a.legs, ...a.arms]) {
    const w = limb.obj.geometry.attributes.skinWeight
    assert(limb.obj.isSkinnedMesh)
    let mixed = 0
    for (let i = 0; i < w.count; i++) {
      assert(Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) - 1) < 1e-6)
      if (w.getY(i) > 0) mixed++
    }
    assert(mixed > 0)
  }
}
let arms = 0,
  legs = 0,
  both = 0,
  contact = 0,
  last
for (let i = 0; i <= length * 30; i++) {
  const t = i / 30,
    poses = perform(t, page, cast)
  const dist = direct(camera, t)
  assert(Number.isFinite(dist) && dist > 0)
  let holders = 0
  poses.forEach((pair, k) => {
    assert(pair.some((p) => p.ankle.y === 7.4))
    pair.forEach((m, s) => {
      arms = Math.max(arms, m.arm)
      legs = Math.max(legs, m.leg)
      const actor = cast[k]
      const foot = actor.legs[s].tip.getWorldPosition(new T.Vector3())
      assert(foot.distanceTo(m.ankle) < 1e-5)
      if (last && m.ankle.y === 7.4 && last[k][s].ankle.y === 7.4)
        assert(m.ankle.distanceTo(last[k][s].ankle) < 1e-5)
      if (m.reach === 1) {
        const palm = actor.arms[s].tip.localToWorld(new T.Vector3(0, 0, 11))
        assert(palm.distanceTo(m.contact) < 1e-5)
        contact++
        holders++
      }
    })
  })
  if (holders === 2) both++
  if (t > 5.63) assert(holders >= 1)
  if (t < 5.63) assert.equal(page.position.y, 83.55)
  last = poses
}
console.log({ arms, legs, both, contact, shots: shots.length })
assert(arms < 1.06 && legs < 1.06 && both > 4)
