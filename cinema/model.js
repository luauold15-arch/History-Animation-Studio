import * as T from './vendor/three.js'
export const V = (...a) => new T.Vector3(...a)
export const gold = 0xe4ad58,
  ink = 0x231d29
const palette = new Map()
export function material(color) {
  if (color.isMaterial) return color
  if (!palette.has(color)) {
    const m = new T.MeshLambertMaterial({ color, side: T.DoubleSide })
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 float key=dot(normalize(normal),normalize(vec3(-.52,.64,.55)));
 float band=.64+.28*smoothstep(-.14,-.06,key)+.15*smoothstep(.52,.59,key);
 float edge=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 outgoingLight=outgoingLight*band+vec3(.014,.012,.023)+edge*vec3(.18,.106,.05)*smoothstep(-.2,.5,normal.x);
 #include <opaque_fragment>`,
      )
    }
    palette.set(color, m)
  }
  return palette.get(color)
}
export function place(parent, node, x = 0, y = 0, z = 0) {
  parent.add(node)
  node.position.set(x, y, z)
  return node
}
export const group = (parent, ...p) => place(parent, new T.Group(), ...p)
export function mesh(parent, geometry, color, ...p) {
  const o = place(parent, new T.Mesh(geometry, material(color)), ...p)
  o.castShadow = o.receiveShadow = true
  return o
}
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 22, 16)
export function box(parent, color, x, y, z, w, h, d) {
  const o = mesh(parent, cube, color, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function oval(parent, color, x, y, z, w, h, d) {
  const o = mesh(parent, sphere, color, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function line(parent, color, r, ...pts) {
  return mesh(
    parent,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((p) => V(...p))),
      Math.max(6, pts.length * 3),
      r,
      6,
    ),
    color,
  )
}
export function geo(v, f) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(f)
  g.computeVertexNormals()
  return g
}
// Tailor cross-sections given as height, lateral and depth radii, forward
// displacement, horizontal displacement, and pleat amplitude.
export function cut(rows, n = 32) {
  const v = [],
    f = []
  rows.forEach(([y, w, d, z = 0, x = 0, pleat = 0], j) => {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        k = j * n + i,
        l = j * n + ((i + 1) % n)
      const r = 1 + pleat * Math.sin(a * 6 + j * 0.7)
      v.push(x + w * r * Math.sin(a), y, z + d * r * Math.cos(a))
      if (j) f.push(k - n, l - n, k, k, l - n, l)
    }
  })
  return geo(v, f)
}
export function panel(parent, color, points) {
  const f = []
  for (let i = 2; i < points.length; i++) f.push(0, i - 1, i)
  return mesh(parent, geo(points.flat(), f), color)
}
export function morph(g, names, displace) {
  const a = g.attributes.position
  g.morphTargetsRelative = true
  g.morphAttributes.position = names.map((name) => {
    const data = []
    for (let i = 0; i < a.count; i++) data.push(...displace(name, a.getX(i), a.getY(i), a.getZ(i)))
    const attr = new T.Float32BufferAttribute(data, 3)
    attr.name = name
    return attr
  })
}

// Bake static, untextured descendants once. Preserve separate shadow
// casters so a decorative curtain cannot black out the room.
export function batch(parent, skip = null) {
  parent.updateWorldMatrix(true, true)
  const inverse = parent.matrixWorld.clone().invert()
  const batches = [[], []]
  function collect(node) {
    if (node === skip) return
    if (
      node.isMesh &&
      node.material.isMeshLambertMaterial &&
      !node.material.map &&
      !node.isSkinnedMesh &&
      !node.morphTargetInfluences
    ) {
      batches[Number(node.castShadow)].push(node)
    }
    node.children.forEach(collect)
  }
  collect(parent)
  for (const parts of batches) {
    if (parts.length < 2) continue
    const pos = [],
      normal = [],
      colors = [],
      indices = []
    for (const part of parts) {
      const g = part.geometry.clone().applyMatrix4(inverse.clone().multiply(part.matrixWorld))
      const index = g.index?.array
      const start = pos.length / 3
      for (let i = 0; i < g.attributes.position.count; i++) {
        colors.push(...part.material.color.toArray())
        if (!index) indices.push(start + i)
      }
      pos.push(...g.attributes.position.array)
      normal.push(...g.attributes.normal.array)
      if (index) for (const n of index) indices.push(start + n)
      part.removeFromParent()
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setIndex(indices)
    const mat = material(0xffffff)
    mat.vertexColors = true
    const result = mesh(parent, g, mat)
    result.castShadow = parts[0].castShadow
  }
}
