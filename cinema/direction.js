import * as T from './vendor/three.js'
import { V } from './model.js'
export const length = 24
const ease = T.MathUtils.smoothstep
const axis = V(0, 1, 0)
const mix = T.MathUtils.lerp
function track(t, keys) {
  for (let i = 1; i < keys.length; i++) {
    const [b, x] = keys[i],
      [a, y] = keys[i - 1]
    if (t <= b) {
      const slope = (j) => {
        if (j === 0 || j === keys.length - 1) return 0
        const [time, pos] = keys[j],
          [previous, from] = keys[j - 1],
          [next, to] = keys[j + 1]
        const l = (pos - from) / (time - previous),
          r = (to - pos) / (next - time)
        return l * r > 0 ? (2 * l * r) / (l + r) : 0
      }
      const u = Math.max(0, (t - a) / (b - a))
      return mix(y, x, ease(t, a, b)) + (b - a) * u * (1 - u) * ((1 - u) * slope(i - 1) - u * slope(i))
    }
  }
  return keys.at(-1)[1]
}
// Stage dimensions are centimetres. Page coordinates are the source of
// truth from first contact to release, including during camera cuts.
function dispatch(t, page) {
  const r = (a, b) => ease(t, a, b)
  const take = r(5.63, 7.28),
    offer = r(7.08, 9.39),
    read = r(11.42, 13.45),
    lower = r(16.9, 19.85)
  page.position.set(
    -83 + take * 25 + offer * 65 + read * 23 + lower * 6,
    83.55 + take * 23 + offer * 2 - read * 16 + lower * 12 + 7 * Math.sin(take * Math.PI),
    74 - take * 26 - r(8.42, 10.41) * 20 + read * 11 + lower * 15,
  )
  page.rotation.set(
    (-Math.PI / 2) * (1 - take) - read * 0.26,
    read * 0.75 - lower * 0.45,
    0.11 * take - 0.17 * offer + 0.16 * read - 0.42 * lower,
    'YXZ',
  )
  page.updateMatrixWorld()
}
function route(t) {
  const at = (a, b) => ease(t, a, b)

  const foot = (initial, steps) => {
    let x = initial,
      lift = 0
    for (const [a, to] of steps) {
      const u = at(a, a + 0.59)
      x = mix(x, to, u)
      if (u > 0 && u < 1) lift += Math.sin(Math.PI * u) * 9
    }
    return [x, lift]
  }
  const feet = [
    foot(-262, [
      [0.55, -215],
      [1.92, -147],
      [3.28, -113],
      [7.23, -62],
    ]),
    foot(-239, [
      [1.23, -177],
      [2.6, -119],
      [3.96, -104],
      [7.94, -43],
    ]),
  ]
  const x = track(t, [
    [0, -250],
    [0.43, -255],
    [1.17, -224],
    [1.83, -194],
    [2.6, -158],
    [3.48, -122],
    [4.33, -108],
    [7, -108],
    [7.82, -81],
    [8.86, -54],
  ])
  return { x, feet }
}
export function perform(t, page, actors) {
  dispatch(t, page)
  const r = (a, b) => ease(t, a, b),
    h = (a, b, c, d) => r(a, b) - r(c, d)
  const path = route(t)
  return actors.map((actor, i) => {
    const { root, chest, neck, head, arms, legs, chief } = actor
    const rise = r(17.42, 19.35),
      sit = chief ? r(0.33, 2.21) - rise : 0
    const bend = chief
      ? h(0.05, 0.71, 1.95, 2.67) + h(16.88, 17.61, 17.87, 19.54)
      : h(4.2, 5.28, 5.86, 7.16)
    const yaw = chief
      ? -1.12 + 0.29 * h(9.1, 10.8, 16.75, 18.92) - 0.44 * r(20.48, 21.6)
      : 1.53 - 0.71 * h(3.25, 4.8, 6.83, 8.53) - 0.48 * r(21.42, 22.83)
    const lift = chief ? 0 : path.feet[0][1] + path.feet[1][1]
    const hip = chief
      ? V(42 + 32 * sit, 94 - 39 * sit, 18 - 18 * sit)
      : V(path.x, 94 - lift * 0.23 - bend * 12, 19)
    root.position.copy(hip)
    root.rotation.y = yaw
    const local = (v) => v.clone().sub(hip).applyAxisAngle(axis, -yaw)
    const breathing = h(0.1, 1.1, 1.2, 2.87) + h(12.75, 13.5, 13.75, 15) + h(18.7, 19.9, 20.1, 22.5)
    chest.rotation.set(
      0.035 + bend * (chief ? 0.58 : 0.51) + 0.09 * h(9, 10.42, 11.4, 12.75),
      0.1 * bend + (chief ? 0 : (path.feet[0][0] - path.feet[1][0]) * 0.0023),
      chief ? 0 : (path.feet[0][1] - path.feet[1][1]) * 0.004,
    )
    chest.position.set(0, 45 + breathing * 0.74, 0).applyQuaternion(chest.quaternion)
    const lookDown = chief ? 0.22 * h(9.16, 10.25, 15.12, 16.52) : 0.43 * h(2.79, 4.51, 6.35, 7.62)
    neck.rotation.set(
      lookDown - 0.48 * chest.rotation.x + 0.15 * h(16.5, 16.86, 17, 17.25),
      chief
        ? 0.18 - 0.23 * h(15.96, 16.62, 20, 20.6) - 0.33 * r(20.32, 21.12)
        : -0.18 + 0.25 * h(6.94, 7.95, 20.9, 21.55) + 0.76 * r(21.34, 22.44),
      chief ? -0.08 * h(13, 14, 16, 16.8) : 0.06 * h(7, 8, 10.8, 11.7),
    )
    let blink = 0
    for (const a of [0.25, 3.3, 6.7, 9, 12.2, 15.9, 19.7, 22.1])
      blink += h(a + i * 0.39, a + i * 0.39 + 0.068, a + i * 0.39 + 0.1, a + i * 0.39 + 0.19)
    head.act({
      blink,
      worry: chief ? 1 - r(15.6, 16.8) : 1 - r(20, 21),
      shock: chief ? h(14.82, 15.54, 16.04, 17.2) : 0,
      relief: chief ? r(16.4, 17.45) : r(20.6, 21.8),
      look: chief ? -0.16 - 0.22 * r(20.09, 20.56) : 0.13 + 0.29 * r(21.2, 21.54),
      down: lookDown * 0.61 + (chief ? 0.08 * h(13.34, 14.2, 15, 15.6) : 0),
    })
    const metrics = []
    for (let k = 0; k < 2; k++) {
      const s = k * 2 - 1
      const ankle = chief
        ? V(34 + s * 6, 7.4, 22 + s * 11)
        : V(path.feet[k][0], 7.4 + path.feet[k][1], hip.z - s * 10)
      const leg = legs[k],
        arm = arms[k]
      const legPose = leg.solve(V(s * 9, 0, 0), local(ankle), V(0.1 * s, 0, 1))
      leg.tip.rotation.y = 0.12 * s
      const shoulder = V(s * 18, 0, 0)
        .applyQuaternion(chest.quaternion)
        .add(chest.position)
      const swing = chief ? 0 : (path.feet[0][0] - path.feet[1][0]) * 0.39
      const idle = V(s * 25, -7 + sit * 15, 5 + sit * 23 + s * swing)
      const reach = chief ? (k === 1 ? r(9.08, 10.79) : 0) : k === 0 ? h(4.26, 5.37, 11.06, 12.25) : 0
      const edge = chief ? 1 : -1
      const contact = page.localToWorld(V(edge * 10.4, -5, 0))
      const handDir = V(-edge, 0, 0).applyQuaternion(page.quaternion)
      const grip = local(contact.clone().addScaledVector(handDir, -11))
      const wrist = idle.clone().lerp(grip, reach)
      wrist.y += 12 * Math.sin(reach * Math.PI)
      const signal = chief && k === 0 ? h(19.6, 20.94, 21.59, 23.34) : 0
      wrist.lerp(V(-33, 36, 48), signal)
      const armPose = arm.solve(shoulder, wrist, V(s * 0.42, -1, -0.5))
      const handRot = new T.Quaternion().setFromUnitVectors(
        V(0, 0, 1),
        armPose.lower.clone().normalize(),
      )
      const aimed = new T.Quaternion().setFromAxisAngle(axis, edge < 0 ? Math.PI / 2 : -Math.PI / 2)
      aimed.premultiply(page.quaternion).premultiply(new T.Quaternion().setFromAxisAngle(axis, -yaw))
      aimed.multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), (edge * Math.PI) / 2))
      arm.tip.quaternion.copy(handRot).slerp(aimed, reach)
      arm.palm.morphTargetInfluences[0] = 0.38 * (1 - reach) * (1 - signal)
      arm.palm.morphTargetInfluences[1] = reach
      arm.palm.position.y = -1.8 * reach
      arm.palm.scale.z = 0.9 - 0.119 * reach
      metrics.push({ reach, contact, arm: armPose.stretch, leg: legPose.stretch, ankle })
    }
    root.updateMatrixWorld()
    return metrics
  })
}
export const shots = [
  [0, [-134, 134, 395], [-109, 97, 15], 46],
  [3.65, [-31, 164, 229], [-97, 121, 38], 34],
  [6.04, [-19, 137, 143], [-91, 144, 26], 26],
  [7.85, [-16, 145, 336], [-4, 104, 18], 32],
  [9.73, [6, 132, 171], [7, 109, 28], 27],
  [11.83, [113, 139, 141], [30, 92, 39], 19],
  [14.65, [-40, 101, 142], [71, 113, 2], 15],
  [17.04, [-12, 133, 340], [10, 96, 16], 36],
  [19.73, [-76, 148, 202], [35, 139, 12], 26],
  [21.83, [-42, 123, 360], [-15, 96, 14], 37],
]
export function direct(camera, t) {
  const [start, eye, focus, fov] = shots.filter((x) => x[0] <= t).pop()
  const target = V(...focus)
  camera.position.copy(V(...eye)).lerp(target, 0.045 * ease(t, start, start + 3))
  camera.lookAt(target)
  camera.fov = fov
  camera.updateProjectionMatrix()
  return camera.position.distanceTo(target)
}
