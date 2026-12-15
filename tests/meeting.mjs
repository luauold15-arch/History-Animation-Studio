import assert from 'node:assert/strict'
import { sample, duration, station, lines } from '../animation/timeline.js'
import { pose, solve } from '../animation/rig.js'

// Run the same pose writer against a small transform recorder.
function record(time, index) {
  const { cast, paper } = sample(time)
  const nodes = new Proxy(
    {},
    {
      get(store, name) {
        return (store[name] ??= {
          style: {},
          getAttribute(k) {
            return this[k]
          },
          setAttribute(k, v) {
            this[k] = v
          },
        })
      },
    },
  )
  pose(nodes, cast[index], paper, index)
  return nodes
}
function position(node) {
  return node.transform
    .match(/translate\(([^)]+)\)/)[1]
    .split(' ')
    .map(Number)
}
assert.deepEqual(solve([0, 0], [6, 0], 5, 5, 1), [3, 4])
for (let frame = 0; frame <= duration * 30; frame++) {
  const t = frame / 30
  const {
    camera: [x, y, w, h],
    cast,
    paper,
    speech,
  } = sample(t)
  assert(x >= 0 && y >= 0 && x + w <= 960 && y + h <= 540)
  assert(cast.every((p, i) => i === speech.speaker || p.lip === 0))
  for (let i = 0; i < 3; i++) {
    const nodes = record(t, i)
    for (const node of Object.values(nodes)) assert(!/NaN|Infinity/.test(node.transform))
    if (i === 0 && t >= 5.5 && t <= 9.65) {
      const hand = nodes.hand1
      assert.match(hand.transform, /rotate\(-90\)/)
      const [x, y] = position(hand)
      assert.deepEqual([x + 32, y - 7], station)
    }
    if ((i === 1 && t >= 36.05) || (i === 2 && t <= 36.5)) {
      const [x, y] = position(nodes[i === 1 ? 'hand1' : 'hand-1'])
      assert(Math.abs(x - paper[0]) <= 32.001 && Math.abs(y - paper[1]) <= 17.001)
    }
  }
}
for (const [start, end, speaker] of lines) {
  assert.equal(sample((start + end) / 2).speech.speaker, speaker)
}
assert.equal(sample(15).cast[1].x, 620)
assert.equal(sample(18).cast[1].x, 545)
assert.equal(sample(54).cast[1].x, 545)
assert.deepEqual(
  [0, 28, 54].map((t) => sample(t).cast[2].sit),
  [1, 0, 1],
)
console.log('Meeting checks passed')
