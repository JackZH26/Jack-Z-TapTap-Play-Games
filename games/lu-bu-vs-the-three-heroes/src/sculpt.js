import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export const V = (...v) => new T.Vector3(...v)
export const up = V(0, 1, 0),
  pair = [-1, 1],
  pi = Math.PI
export const pos = (g, ...p) => {
  g.position.set(...p)
  return g
}
export function group(root, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  root.add(o)
  return pos(o, x, y, z)
}
const tmp = new T.MeshBasicMaterial()
export function shape(root, color, geo, x = 0, y = 0, z = 0) {
  const g = new T.Mesh(geo, tmp)
  g.userData.dye = color
  root.add(g)
  return pos(g, x, y, z)
}
export function oval(r, c, x, y, z, w, h, l, seg = 10) {
  const g = shape(r, c, new T.SphereGeometry(1, seg, Math.max(4, Math.floor(seg * 0.7))), x, y, z)
  g.scale.set(w, h, l)
  return g
}
export function box(r, c, x, y, z, w, h, l) {
  return shape(r, c, new T.BoxGeometry(w, h, l), x, y, z)
}
export function cyl(r, c, x, y, z, top, btm, h, n = 12) {
  return shape(r, c, new T.CylinderGeometry(top, btm, h, n), x, y, z)
}
export function bar(r, c, a, b, r1, r2 = r1, n = 8) {
  const v = V(...b).sub(V(...a)),
    m = V(...a).addScaledVector(v, 0.5)
  const g = cyl(r, c, ...m.toArray(), r2, r1, v.length(), n)
  g.quaternion.setFromUnitVectors(up, v.normalize())
  return g
}
// A swept oval with hand-set cross-sections. The first three values are the
// centre of each ring; the other two control transverse and sagittal radii.
export function loft(r, c, rings, n = 10, ref = V(1, 0, 0)) {
  const geo = new T.BufferGeometry(),
    p = [],
    idx = [],
    pt = (i) => V(...rings[i].slice(0, 3))
  const k = rings.length
  let prior = ref
  for (let j = 0; j < k; j++) {
    const center = pt(j),
      dir = pt(Math.min(k - 1, j + 1))
        .sub(pt(Math.max(j - 1, 0)))
        .normalize()
    let v = dir.clone().cross(prior)
    if (v.length() < 0.001) v = dir.clone().cross(V(0, 0, 1))
    v.normalize()
    const u = v.clone().cross(dir).normalize()
    prior = u
    const [, , , a, b = a] = rings[j]
    for (let i = 0; i < n; i++) {
      const angle = (i * 2 * pi) / n
      const q = center
        .clone()
        .addScaledVector(u, Math.cos(angle) * a)
        .addScaledVector(v, Math.sin(angle) * b)
      p.push(...q.toArray())
      const m = j * n + i,
        l = j * n + ((i + 1) % n)
      if (j) idx.push(m - n, l - n, m, l - n, l, m)
    }
  }
  for (let i = 2; i < n; i++) {
    const q = (k - 1) * n
    idx.push(0, i, i - 1, q, q + i - 1, q + i)
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return shape(r, c, geo)
}
export function plate(g, c, points, depth = 0.04, bevel = 0.009) {
  const profile = new T.Shape(points.map((p) => new T.Vector2(...p)))
  const geo = new T.ExtrudeGeometry(profile, {
    depth,
    steps: 1,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
  })
  geo.translate(0, 0, -depth / 2)
  return shape(g, c, geo)
}
export function paintMat() {
  return new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.76, side: T.DoubleSide })
}
export function bake(g, mat, deep = false) {
  const list = []
  const add = (o, m) => {
    o.updateMatrix()
    const matrix = m.clone().multiply(o.matrix)
    if (o.isMesh && o.userData.dye !== undefined) {
      // Each dyed component owns its geometry and is consumed by this bake.
      // Retain shared vertices and their original normals in the merged mesh.
      const geo = o.geometry
      if (!geo.index) {
        const index = new Uint32Array(geo.attributes.position.count)
        for (let i = 0; i < index.length; i++) index[i] = i
        geo.setIndex(new T.BufferAttribute(index, 1))
      }
      geo.deleteAttribute('uv')
      geo.applyMatrix4(matrix)
      const c = new T.Color(o.userData.dye),
        array = new Float32Array(geo.attributes.position.count * 3)
      for (let i = 0; i < array.length; i += 3) c.toArray(array, i)
      const tint = geo.attributes.color
      if (tint) for (let j = 0; j < array.length; j++) array[j] *= tint.array[j]
      geo.setAttribute('color', new T.BufferAttribute(array, 3))
      list.push(geo)
      o.geometry.dispose()
      o.removeFromParent()
    } else if (deep) for (const kid of [...o.children]) add(kid, matrix)
  }
  for (const o of [...g.children]) add(o, new T.Matrix4())
  if (!list.length) return
  const obj = new T.Mesh(mergeGeometries(list), mat)
  obj.castShadow = obj.receiveShadow = true
  g.add(obj)
  return obj
}
export const bronze = 0xd49a4c,
  gold = 0xffd382,
  black = 0x211b22,
  hair = 0x21181c,
  iron = 0x363343,
  leather = 0x492a22,
  steel = 0xd6e5e8
