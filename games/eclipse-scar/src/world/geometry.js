import * as T from 'three'
const templates = new Map()
const vert = new T.Vector3(),
  nor = new T.Vector3(),
  rot = new T.Quaternion(),
  up = new T.Vector3(0, 1, 0),
  tmp = new T.Vector3()
const pos = new T.Vector3(),
  sc = new T.Vector3(),
  angles = new T.Euler(),
  transform = new T.Matrix4(),
  m3 = new T.Matrix3(),
  color = new T.Color()
const cached = (key, make) => {
  if (!templates.has(key)) templates.set(key, make())
  return templates.get(key)
}
const cube = new T.BoxGeometry()
const orb = new T.IcosahedronGeometry(1, 0)
export const TAU = Math.PI * 2
export const v = (x, y, z) => new T.Vector3(x, y, z)
export function initObject(obj, x, y, z, rx = 0, ry = 0, rz = 0) {
  obj.position.set(x, y, z)
  obj.rotation.set(rx, ry, rz)
  return obj
}
// Geometry is batched per moving assembly. A small extra attribute identifies its atlas tile.
export class Batch {
  constructor() {
    this.p = []
    this.n = []
    this.c = []
    this.q = []
    this.idx = []
    this.base = new T.Matrix4()
  }
  with(x, y, z, angle, run) {
    const old = this.base
    this.base = old.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x, y, z))
    run(this)
    this.base = old
  }
  add(geo, x, y, z, w, h, d, tint = 0xffffff, mat = 0, rx = 0, ry = 0, rz = 0, u = 1, l = 1) {
    const a = geo.attributes,
      idx = geo.index,
      off = this.p.length / 3
    const q = rx?.isQuaternion ? rx : rot.setFromEuler(angles.set(rx, ry, rz, 'YXZ'))
    transform.compose(pos.set(x, y, z), q, sc.set(w, h, d)).premultiply(this.base)
    m3.getNormalMatrix(transform)
    color.set(tint)
    for (let i = 0; i < a.position.count; i++) {
      vert.fromBufferAttribute(a.position, i).applyMatrix4(transform)
      nor.fromBufferAttribute(a.normal, i).applyNormalMatrix(m3)
      this.p.push(vert.x, vert.y, vert.z)
      this.n.push(nor.x, nor.y, nor.z)
      this.c.push(color.r, color.g, color.b)
      this.q.push((a.uv?.getX(i) || 0) * u, (a.uv?.getY(i) || 0) * l, mat)
    }
    if (idx) for (let i = 0; i < idx.count; i++) this.idx.push(off + idx.getX(i))
    else for (let i = 0; i < a.position.count; i++) this.idx.push(off + i)
    return this
  }
  box(x, y, z, w, h, d, col, m = 0, ry = 0, rx = 0, rz = 0, u = 1, l = 1) {
    return this.add(cube, x, y, z, w, h, d, col, m, rx, ry, rz, u, l)
  }
  cyl(x, y, z, r0, r1, h, col, m = 0, n = 12, rx = 0, ry = 0, rz = 0, u = 1, l = 1) {
    let ratio = Math.round((r1 / Math.max(0.00001, r0)) * 1000) / 1000
    const g = cached('c' + n + '_' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, n, 1))
    return this.add(g, x, y, z, r0, h, r0, col, m, rx, ry, rz, u, l)
  }
  ell(x, y, z, w, h, d, col, m = 0, rx = 0, ry = 0, rz = 0, s = 10) {
    return this.add(
      cached('e' + s, () => new T.SphereGeometry(1, s, Math.floor(0.7 * s))),
      x,
      y,
      z,
      w,
      h,
      d,
      col,
      m,
      rx,
      ry,
      rz,
    )
  }
  rock(x, y, z, w, h, d, col, m = 0, rx = 0, ry = 0, rz = 0) {
    return this.add(orb, x, y, z, w, h, d, col, m, rx, ry, rz)
  }
  rod(a, b, r, col, m = 0, r2 = r, n = 8) {
    tmp.subVectors(b, a)
    const len = tmp.length()
    if (len <= 0.0001) return this
    const q = rot.setFromUnitVectors(up, tmp.normalize())
    return this.cyl((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, r2, len, col, m, n, q)
  }
  beam(a, b, w, d, col, m = 0, u = 1, l = 1) {
    tmp.subVectors(b, a)
    const len = tmp.length(),
      q = rot.setFromUnitVectors(up, tmp.normalize())
    return this.add(cube, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, w, len, d, col, m, q, 0, 0, u, l)
  }
  ring(x, y, z, r, t, col, m = 0, rx = 0, ry = 0, rz = 0, n = 32, arc = TAU) {
    const k = Math.max(1, Math.round((t / r) * 1500)) / 1500
    const g = cached('r' + n + '_' + k + '_' + arc, () => new T.TorusGeometry(1, k, 6, n, arc))
    return this.add(g, x, y, z, r, r, r, col, m, rx, ry, rz)
  }
  lathe(x, y, z, points, col, m = 0, n = 16, s = 1) {
    const geom = cached(
      'L' + points.join() + '_' + n,
      () =>
        new T.LatheGeometry(
          points.map(([r, h]) => new T.Vector2(r, h)),
          n,
        ),
    )
    return this.add(geom, x, y, z, s, s, s, col, m)
  }
  curve(points, r, tint, m = 0, segments = 12, sides = 6) {
    const geo = new T.TubeGeometry(new T.CatmullRomCurve3(points), segments, r, sides, false)
    this.add(geo, 0, 0, 0, 1, 1, 1, tint, m)
    geo.dispose()
    return this
  }
  panel(points, z, depth, tint, m = 0, bevel = 0.01) {
    const path = new T.Shape(points.map((p) => new T.Vector2(...p)))
    const geo = new T.ExtrudeGeometry(path, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
    })
    this.add(geo, 0, 0, z - depth / 2, 1, 1, 1, tint, m)
    geo.dispose()
    return this
  }
  geometry() {
    const g = new T.BufferGeometry()
    for (const [key, list] of [
      ['position', this.p],
      ['normal', this.n],
      ['color', this.c],
      ['tile', this.q],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(list, 3))
    g.setIndex(this.idx)
    g.computeBoundingSphere()
    return g
  }
  mesh(material, shadows = true) {
    const mesh = new T.Mesh(this.geometry(), material)
    mesh.receiveShadow = true
    mesh.castShadow = shadows
    return mesh
  }
}
export function destroy(root, skipMaterial = false) {
  root.traverse((a) => {
    if (a.isInstancedMesh) a.dispose()
    if (a.geometry && !a.geometry.userData.shared) a.geometry.dispose()
    if (!skipMaterial && a.material && !a.material.userData.shared) a.material.dispose()
  })
  root.removeFromParent()
}
export const gold = 0xe0ab5d,
  brass = 0xa4793c,
  iron = 0x47424b,
  dark = 0x211f27,
  bone = 0xded5b6,
  red = 0xa21e26
export function gleam(x) {
  return new T.Color(x).multiplyScalar(3.8)
}
export const matBase = () =>
  new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.48, roughness: 0.41 })
