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
  const body = pose(nodes, cast[index], paper, index)
  return { body, nodes }
}
function position(node) {
  return node.transform
    .match(/translate\(([^)]+)\)/)[1]
    .split(' ')
    .map(Number)
}
assert.deepEqual(solve([0, 0], [6, 0], 5, 5, 1), [3, 4])
const previous = []
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const maxima = { wrist: 0, elbow: 0, knee: 0, shoulder: 0, forearm: 0 }
for (let frame = 0; frame <= duration * 30; frame++) {
  const t = frame / 30
  const {
    camera: [x, y, w, h],
    cast,
    sheet,
    speech,
  } = sample(t)
  assert(x >= 0 && y >= 0 && x + w <= 960 && y + h <= 540)
  assert(cast.every((p, i) => i === speech.speaker || p.lip === 0))
  assert(cast.some((p) => p.grips?.some((g) => g.amount === 1 && g.curl > 0.45)))
  for (let i = 0; i < 3; i++) {
    const { nodes, body } = record(t, i)
    for (const node of Object.values(nodes)) assert(!/NaN|Infinity/.test(node.transform))
    if (i === 0 && t >= 5.5 && t <= 9.65) {
      const hand = nodes.hand1
      assert.match(hand.transform, /rotate\(-90\)/)
      const [x, y] = position(hand)
      assert.deepEqual([x + 32, y - 7], station)
    }
    for (let k = 0; k < 2; k++) {
      const s = k * 2 - 1
      const leg = body.legs[k],
        arm = body.arms[k]
      const prev = previous[i]
      assert(leg.ankle[1] <= 436)
      if (!leg.lift && prev && !prev.legs[k].lift) assert(gap(leg.ankle, prev.legs[k].ankle) < 1e-6)
      if (prev) {
        for (const name of ['shoulder', 'elbow', 'wrist']) {
          maxima[name] = Math.max(maxima[name], gap(arm[name], prev.arms[k][name]))
        }
        maxima.knee = Math.max(maxima.knee, gap(leg.knee, prev.legs[k].knee))
      }
      maxima.forearm = Math.max(maxima.forearm, gap(arm.elbow, arm.wrist))
      assert(!/NaN|Infinity/.test(nodes['arm' + s + 'outline'].d))
      const grip = cast[i].grips?.[k]
      if (grip?.amount === 1) {
        const [x, y] = position(nodes['hand' + s])
        const angle = (grip.angle * Math.PI) / 180
        const palm = [x - 13 * Math.sin(angle), y + 13 * Math.cos(angle)]
        const edge = -s
        assert(gap(palm, sheet.local(edge * 28, 9)) < 1e-6)
      }
      if (i === 2 && cast[i].sit === 1) assert.equal(leg.hip[1] + 14, 334)
    }
    previous[i] = body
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
assert(maxima.knee < 8 && maxima.elbow < 7 && maxima.wrist < 8 && maxima.shoulder < 5)
assert(maxima.forearm < 70)
assert.notEqual(record(12, 0).nodes.jaw.d, record(6, 0).nodes.jaw.d)
assert.notEqual(record(2.8, 0).nodes.lid1.d, record(2, 0).nodes.lid1.d)
assert.notEqual(record(2, 0).nodes.brow1.d, record(12, 0).nodes.brow1.d)
assert(sample(25).cast[1].yaw > 0 && sample(41).cast[1].yaw < 0)
assert(sample(31).sheet.width < 0 && sample(36).sheet.width > 0 && sample(41).sheet.width < 0)
console.log('Meeting checks passed', maxima)
