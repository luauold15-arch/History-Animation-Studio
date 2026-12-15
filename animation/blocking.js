import { ease } from './ease.js'

// The projected paper has a front and a reverse. Both actors use the same
// basis vectors, including through the edge-on part of the exchange.
export function page(center, yaw, roll) {
  const a = (roll * Math.PI) / 180
  const width = Math.cos((yaw * Math.PI) / 180)
  const vertical = 0.72 + 0.28 * Math.abs(Math.sin((yaw * Math.PI) / 180))
  const matrix = [
    width * Math.cos(a),
    width * Math.sin(a),
    -vertical * Math.sin(a),
    vertical * Math.cos(a),
    ...center,
  ]
  const local = (x, y) => [
    center[0] + matrix[0] * x + matrix[2] * y,
    center[1] + matrix[1] * x + matrix[3] * y,
  ]
  return { matrix, local, width }
}
export function holdPage(sheet, side, edge, amount, close) {
  const contact = sheet.local(edge * 28, 9)
  const angle = side * 180 - 27 * edge * sheet.width
  const a = (angle * Math.PI) / 180
  return {
    amount,
    contact,
    angle,
    wrist: [contact[0] + 13 * Math.sin(a), contact[1] - 13 * Math.cos(a)],
    curl: close,
    open: Math.max(0, amount - close),
  }
}

// Sample gaze first, then neck, rib cage and waist. Events are absolute
// [arrival, direction, duration] cues so a seek needs no warm-up frames.
export function focus(t, events) {
  function track(delay) {
    let v = events[0][1]
    for (const [at, to, length] of events.slice(1)) {
      const u = ease((t - at - delay) / length)
      v += (to - v) * u
    }
    return v
  }
  return {
    gaze: track(0),
    yaw: track(0.13) * 78,
    turn: track(0.31) * 54,
    twist: (track(0.62) - track(0.31)) * 4,
  }
}

export function strideAt(t, start, origin, distance) {
  const u = t - start
  const phase = (a, b) => ease((u - a) / (b - a))
  const a = phase(0.26, 1.02),
    b = phase(1.18, 2)
  const lead = distance < 0 ? 0 : 1
  const feet = [distance * b, distance * b]
  feet[lead] = distance * a
  const lift = [Math.sin(b * Math.PI), Math.sin(b * Math.PI)]
  lift[lead] = Math.sin(a * Math.PI)
  return {
    origin,
    feet,
    lift,
    x: origin + distance * phase(0.36, 1.88),
    weight: Math.sign(distance) * (-8 * phase(0, 0.25) + 17 * phase(0.35, 1.24) - 9 * phase(1.34, 2.26)),
  }
}
