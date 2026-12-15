import assert from 'node:assert/strict'
import { acting, camera, duration, shots, walk } from '../illustrated/score.js'
assert.equal(duration, 60)
for (const tall of [true, false]) {
  for (const [start, place, id] of shots) {
    const cut = camera(start, tall)
    assert.equal(cut.place, place)
    assert.equal(cut.id, id)
    assert.equal(cut.u, 0)
    assert.ok(cut.end > start)
  }
  for (let i = 0; i <= duration * 30; i++) {
    const t = i / 30
    const shot = camera(t, tall)
    assert.ok(shot.zoom > 0 && shot.u >= 0 && shot.u <= 1)
    for (const role of ['keeper', 'courier']) {
      const p = acting(role, t)
      assert.ok(p.blink >= 0 && p.blink <= 1)
    }
  }
}
for (const steps of [8, 10]) {
  let previous
  for (let i = 0; i <= 300; i++) {
    const pose = acting('keeper', i / 60)
    const x = walk(pose, i / 60, 0, 5, -330, 213, 1.03, steps)
    const feet = pose.feet.map(([offset, lift]) => [x + offset * 1.03, lift])
    assert.ok(feet.some(([, lift]) => lift === 0))
    if (previous)
      feet.forEach(([mark, lift], k) => {
        if (!lift && !previous[k][1]) assert.ok(Math.abs(mark - previous[k][0]) < 1e-6)
      })
    previous = feet
  }
}
console.log('Illustrated timeline, expressions and planted feet passed')
