import * as T from './vendor/three.js'
import { V, box, mesh, group, oval, cut, gold, ink, geo, panel, material, line, morph } from './model.js'
import { portrait } from './portrait.js'
const down = V(0, -1, 0),
  up = V(0, 1, 0)
const ease = (v, a, b) => T.MathUtils.smoothstep(v, a, b)
// A twist bone through the elbow/knee maintains volume under deep bends.
function limb(root, arm, color) {
  const lengths = arm ? [30, 26] : [43, 44],
    [a, b] = lengths
  const pattern = arm
    ? [
        [-56, 4.6, 4.4],
        [-53, 4.75, 4.6],
        [-52, 4.42, 4.45],
        [-47, 5, 5.1],
        [-39, 5.53, 5.65, 0, 0, 0.04],
        [-34, 5.24, 5.45],
        [-32, 5.97, 5.86, 0, 0, 0.07],
        [-30, 5.6, 5.67],
        [-28, 6.16, 5.92, 0, 0, 0.08],
        [-26, 5.7, 5.8],
        [-21, 6.35, 6.31],
        [-12, 6.8, 7.2],
        [-4, 7.1, 7.83],
        [0, 7.1, 7.32],
        [4, 5.85, 6.3],
        [6, 3.62, 4],
        [7, 0, 0],
      ]
    : [
        [-87, 7, 7.6],
        [-83, 7.66, 8],
        [-80, 7, 7.2, 0, 0, 0.075],
        [-77, 7.5, 7.6],
        [-62, 7.85, 8.45],
        [-52, 7.25, 7.5],
        [-47, 7.34, 7.8, 0, 0, 0.054],
        [-43, 7.8, 8.2],
        [-40, 7.45, 8.16],
        [-36, 8.3, 9, 0, 0, 0.033],
        [-26, 8.73, 9.76],
        [-10, 9.37, 11.15],
        [0, 9.6, 11.75],
        [6, 8, 9],
        [8, 0, 0],
      ]
  const g = cut(pattern, 24),
    indices = [],
    weights = []
  for (const [y] of pattern) {
    const t = ease(-y, a - 11, a + 11)
    for (let i = 0; i < 24; i++) {
      indices.push(0, 1, 2, 0)
      weights.push((1 - t) ** 2, 2 * t * (1 - t), t * t, 0)
    }
  }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(indices, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  const bones = [new T.Bone(), new T.Bone(), new T.Bone()]
  const obj = new T.SkinnedMesh(g, material(color))
  obj.add(...bones)
  obj.castShadow = obj.receiveShadow = true
  obj.frustumCulled = false
  bones[1].position.y = bones[2].position.y = -a
  obj.bind(new T.Skeleton(bones))
  root.add(obj)
  const tip = group(root)
  function solve(origin, end, pole) {
    obj.position.copy(origin)
    const dir = end.clone().sub(origin),
      dist = dir.length()
    dir.normalize()
    const length = Math.min(a + b - 0.05, Math.max(dist, Math.abs(a - b) + 0.1))
    const along = (length * length + a * a - b * b) / (2 * length)
    const normal = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize()
    const mid = dir
      .clone()
      .multiplyScalar(along)
      .addScaledVector(normal, Math.sqrt(a * a - along * along))
    const lower = end.clone().sub(origin).sub(mid)
    bones[0].quaternion.setFromUnitVectors(down, mid.clone().normalize())
    bones[2].quaternion.setFromUnitVectors(down, lower.clone().normalize())
    bones[1].quaternion.slerpQuaternions(bones[0].quaternion, bones[2].quaternion, 0.5)
    bones[1].position.copy(mid)
    bones[2].position.copy(mid)
    bones[2].scale.y = lower.length() / b
    tip.position.copy(end)
    return { mid: mid.add(origin), lower, stretch: dist / (a + b) }
  }
  return { solve, tip, bones, obj }
}
function hand(parent, data, chief, s) {
  const g = geo(data.v, data.f)
  morph(g, ['curl', 'pinch'], (name, x, y, z) => {
    const knuckle = 9.8 - Math.abs(x) * 0.3
    const u = Math.max(0, z - knuckle)
    if (name === 'curl') return [0, -0.092 * u * u, -0.043 * u * u]
    const thumb = ease(x, 3.3, 6.4) * ease(z, 3, 7)
    return [-thumb * 3 - x * 0.055 * u, -thumb * 1.75 - 0.036 * u * u, thumb * 1.3]
  })
  const palm = mesh(parent, g, chief ? 0xe2a079 : 0xa15a3b)
  palm.scale.set(-s * 0.88, 0.9, 0.9)
  return palm
}
function tunic(chest, chief, color) {
  const trim = chief ? 0x2a3440 : 0x503725
  mesh(
    chest,
    cut([
      [-54, 22.5, 16],
      [-50, 22, 15.5, 0, 0, 0.025],
      [-39, 18.6, 13.25],
      [-31, 18.1, 12.6],
      [-28, 18.3, 12.95, 0, 0, 0.024],
      [-23, 18.5, 13],
      [-13, 21, 14, 1],
      [-6, 22, 13.7, 1],
      [-1, 22, 12],
      [3, 18, 10],
      [6, 7, 7],
    ]),
    color,
  )
  mesh(
    chest,
    cut([
      [-39, 18.7, 13.6],
      [-34, 18.6, 13.42],
    ]),
    0x49312b,
  )
  box(chest, gold, 0, -36.5, 13.56, 6, 4.4, 0.6)
  box(chest, trim, 0, -36.5, 13.98, 4.5, 3, 0.4)
  mesh(
    chest,
    cut([
      [-1, 8, 10, 1],
      [3.25, 6, 7, 2],
    ]),
    0xf5e3bf,
  )
  panel(chest, 0xede1c8, [
    [-6, 3, 10],
    [0, -5, 15.1],
    [6, 3, 10],
  ])
  panel(chest, 0x752e26, [
    [-2.3, -1, 15.5],
    [0, -18, 16.4],
    [2.3, -1, 15.5],
  ])
  for (const s of [-1, 1]) {
    panel(chest, trim, [
      [s * 6, 6, 9],
      [s * 13, 0, 11.5],
      [s * 8, -5, 14.5],
      [0, -21, 14.1],
    ])
    panel(chest, trim, [
      [s * 8, -4, 15],
      [s * 13, -6, 14],
      [0, -21, 14.1],
    ])
    const pocket = group(chest, s * 11, -17, 13.5)
    pocket.rotation.y = s * 0.42
    box(pocket, color, 0, 0, 0, 9.5, 10, 1.35)
    box(pocket, trim, 0, 3.2, 0.82, 9.6, 2.8, 0.44)
    oval(pocket, gold, 0, 2.7, 1.2, 0.67, 0.67, 0.31)
    if (chief && s === 1)
      for (let i = 0; i < 4; i++)
        box(pocket, [0xa62f2f, gold, 0x467185, 0xc75536][i], i * 2 - 3, 7.2, 0.6, 2, 2.2, 0.36)
    panel(chest, 0xffe9ca, [
      [s * 6, 4, 9],
      [s * 6, -2.9, 14.6],
      [s * 0.4, 0, 15.3],
    ])
    line(chest, trim, 0.093, [s * 6, 4, 9], [s * 6, -2.9, 14.6], [s * 0.4, 0, 15.3])
    const tab = box(chest, chief ? gold : trim, s * 15, 4.7, 1, 13, 0.9, 5)
    tab.rotation.z = -s * 0.17
  }
  box(chest, 0x662321, 0, -1.33, 15.7, 3.65, 2.77, 0.56)
  for (const y of [-24, -30, -44, -50]) oval(chest, gold, 0, y, y < -40 ? 14 : 13.65, 0.83, 0.83, 0.49)
}
export function performer(scene, data, chief) {
  const coat = chief ? 0x485c6a : 0x99633b,
    pants = chief ? 0x303d4b : 0x4a372c
  const root = group(scene),
    chest = group(root),
    neck = group(chest, 0, 1, 0)
  tunic(chest, chief, coat)
  mesh(
    neck,
    cut([
      [-1, 5.7, 6, 2],
      [13, 5, 5.32, 2],
    ]),
    chief ? 0xd99269 : 0x945035,
  )
  const head = portrait(neck, data.face, chief)
  const arms = [],
    legs = []
  for (const s of [-1, 1]) {
    const arm = limb(root, true, coat),
      leg = limb(root, false, pants)
    arm.palm = hand(arm.tip, data.hand, chief, s)
    mesh(
      arm.bones[2],
      cut([
        [-27, 4.41, 4.35],
        [-25.5, 4.49, 4.48],
      ]),
      0xe0cbae,
    )
    mesh(
      arm.bones[2],
      cut([
        [-24.8, 4.79, 4.77],
        [-23.9, 4.78, 4.71],
      ]),
      chief ? gold : 0x683828,
    )
    const boot = leg.tip
    mesh(
      boot,
      cut([
        [-7, 6.1, 14, 6],
        [-5, 6.4, 14, 6],
        [-2, 6.2, 13.4, 6],
        [0.5, 6, 10, 3],
        [3, 5.65, 7.2, 0],
        [9, 5.6, 6.5, 0],
      ]),
      0x322429,
    )
    mesh(
      boot,
      cut([
        [-7.4, 6.23, 14.2, 6],
        [-5.75, 6.55, 14.3, 6],
      ]),
      ink,
    )
    arms.push(arm)
    legs.push(leg)
  }
  return { root, chest, neck, head, arms, legs, chief }
}
