import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const PI = Math.PI,
  TAU = PI * 2,
  HALF = PI * 0.5
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const rgb = (c) => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]
export const uniform = (value) => ({ value })
export function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function softTexture(inner, falloff = 1) {
  return canvasTexture(128, 128, (c) => {
    const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [stop, a] of [
      [0, 1],
      [inner, 0.84],
      [inner + (1 - inner) * 0.2, 0.44],
      [inner + (1 - inner) * 0.55, 0.14],
      [1, 0],
    ]) {
      grad.addColorStop(stop, 'rgba(255,255,255,' + Math.pow(a, falloff) + ')')
    }
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
  })
}
export function materialSprite(map, color, opacity = 1, additive = true) {
  const material = new T.SpriteMaterial({
    map,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: additive ? T.AdditiveBlending : T.NormalBlending,
  })
  const o = new T.Sprite(material)
  o.renderOrder = additive ? 6 : 3
  return o
}
export function releaseObject(obj) {
  const resources = new Set()
  obj.traverse((o) => {
    if (o.geometry && !o.isSprite) resources.add(o.geometry)
    for (const m of Array.isArray(o.material) ? o.material : [o.material])
      if (m) {
        if (m.map && !m.map.userData.shared) resources.add(m.map)
        resources.add(m)
      }
  })
  resources.forEach((r) => r.dispose())
  obj.removeFromParent()
}
export const MAT = {
  SOLID: 0,
  LIT: 1,
  PAINT: 2,
  GLASS: 3,
  TYRE: 4,
  CHROME: 5,
  STONE: 6,
  TOWER: 7,
  SKYGLASS: 8,
  BLINK_L: 9,
  BLINK_R: 10,
  CORRUGATED: 11,
  ROADMETAL: 12,
  LIGHT: 13,
  GRILLE: 14,
  STRIPE: 15,
  FACADE: 16,
  RETRO: 17,
  SCREEN: 18,
  LENS: 19,
  RED: 20,
  AMBER: 21,
  PARAPET: 22,
}
const cube = new T.BoxGeometry()
const cylinders = new Map(),
  spheres = new Map()
const point = V(),
  normal = V(),
  quaternion = new T.Quaternion(),
  spin = new T.Euler(),
  matrix = new T.Matrix4(),
  normals = new T.Matrix3()
const base = V(0, 1, 0)
function cached(cache, key, create) {
  if (!cache.has(key)) cache.set(key, create())
  return cache.get(key)
}
// Accumulate a whole chassis, guard rail, or tower block into one indexed mesh.
// Wheel centres are per-vertex to rotate all axles in one draw.
export class Batch {
  constructor() {
    this.p = []
    this.n = []
    this.c = []
    this.uv = []
    this.index = []
    this.wheel = null
    this.axles = null
  }
  vertex(x, y, z, nx, ny, nz, col, kind, u, v) {
    this.p.push(x, y, z)
    this.n.push(nx, ny, nz)
    this.c.push((col >>> 16) & 255, (col >>> 8) & 255, col & 255, kind)
    this.uv.push(u, v)
    if (this.axles) this.axles.push(this.wheel?.[0] || 0, this.wheel?.[1] || 0)
  }
  axle(center) {
    this.wheel = center
    if (!this.axles) this.axles = new Array((this.p.length / 3) * 2).fill(0)
  }
  add(geo, col, kind, x, y, z, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0) {
    const { position: p, normal: n, uv } = geo.attributes
    const begin = this.p.length / 3
    if (rx?.isQuaternion) quaternion.copy(rx)
    else quaternion.setFromEuler(spin.set(rx, ry, rz, 'YXZ'))
    matrix.compose(point.set(x, y, z), quaternion, normal.set(w, h, d))
    normals.getNormalMatrix(matrix)
    for (let i = 0; i < p.count; i++) {
      point.fromBufferAttribute(p, i).applyMatrix4(matrix)
      normal.fromBufferAttribute(n, i).applyNormalMatrix(normals)
      this.vertex(
        point.x,
        point.y,
        point.z,
        normal.x,
        normal.y,
        normal.z,
        col,
        kind,
        uv?.getX(i) || 0,
        uv?.getY(i) || 0,
      )
    }
    if (geo.index) for (const j of geo.index.array) this.index.push(j + begin)
    else for (let j = 0; j < p.count; j++) this.index.push(j + begin)
    return this
  }
  box(x, y, z, w, h, d, col, kind = 0, rx = 0, ry = 0, rz = 0) {
    return this.add(cube, col, kind, x, y, z, w, h, d, rx, ry, rz)
  }
  round(x, y, z, w, h, d, r, col, kind = 0, rx = 0, ry = 0, rz = 0, steps = 1) {
    const geo = new RoundedBoxGeometry(w, h, d, steps, r)
    this.add(geo, col, kind, x, y, z, 1, 1, 1, rx, ry, rz)
    geo.dispose()
    return this
  }
  cyl(x, y, z, r, h, col, kind = 0, sides = 12, rx = 0, ry = 0, rz = 0, top = 1) {
    const geo = cached(cylinders, sides + ':' + top, () => new T.CylinderGeometry(top, 1, 1, sides))
    return this.add(geo, col, kind, x, y, z, r, h, r, rx, ry, rz)
  }
  ball(x, y, z, rx, ry, rz, col, kind = 0, n = 12) {
    const geo = cached(spheres, n, () => new T.SphereGeometry(1, n, Math.max(n >> 1, 5)))
    return this.add(geo, col, kind, x, y, z, rx, ry, rz)
  }
  tube(a, b, r, col, kind = 0, sides = 8) {
    const dir = V().subVectors(b, a),
      len = dir.length()
    if (len < 1e-6) return this
    const q = new T.Quaternion().setFromUnitVectors(base, dir.normalize())
    return this.cyl((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, len, col, kind, sides, q)
  }
  quad(a, b, c, d, col, kind = 0) {
    const begin = this.p.length / 3
    const n = V().crossVectors(V().subVectors(b, a), V().subVectors(c, a)).normalize()
    for (const [p, u, v] of [
      [a, 0, 0],
      [b, 1, 0],
      [c, 1, 1],
      [d, 0, 1],
    ])
      this.vertex(p.x, p.y, p.z, n.x, n.y, n.z, col, kind, u, v)
    this.index.push(begin, begin + 1, begin + 2, begin, begin + 2, begin + 3)
    return this
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setIndex(this.index)
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3))
    g.setAttribute('ink', new T.Uint8BufferAttribute(this.c, 4, true))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    if (this.axles) g.setAttribute('axle', new T.Float32BufferAttribute(this.axles, 2))
    g.computeBoundingSphere()
    return g
  }
  mesh(material, parent) {
    const mesh = new T.Mesh(this.geometry(), material)
    if (parent) parent.add(mesh)
    return mesh
  }
}

export function decal(map, w, h, x, y, z, parent, alpha = false) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: alpha, alphaTest: alpha ? 0.025 : 0, side: T.DoubleSide }),
  )
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
