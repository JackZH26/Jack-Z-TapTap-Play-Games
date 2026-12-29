import * as T from 'three'
import { V, group, shape, bake, bar, pos, pair, loft, pi, oval } from './sculpt.js'
export const flesh = [0xc48a6b, 0xcf987a, 0xb76746, 0xae7151]
export const silk = [0x8e1719, 0xd4cbb5, 0x134737, 0x402d27]
export const cloth = [0x211d21, 0x242e42, 0x123e30, 0x242429]
export const iron = 0x48505a,
  gun = 0x272930,
  edge = 0xddb772,
  brass = 0xab7539,
  bronze = 0x785231,
  blade = 0xd8e3ee
export const dark = 0x151317,
  hair = 0x231b1a,
  strap = 0x362221,
  wine = 0x7f1917
export const metals = new Set([iron, gun, edge, brass, bronze, blade, 0x84919c, 0x343941, 0xffe3b1, 0x734834])
export const tau = pi * 2
export const sin = Math.sin,
  cos = Math.cos
export function finish(g, material) {
  const steel = group(g)
  for (const o of [...g.children]) if (metals.has(o.userData.dye)) steel.add(o)
  bake(g, material)
  const mesh = bake(steel, material.steel)
  if (mesh) g.add(mesh)
  g.remove(steel)
}
export function materials() {
  const main = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.015,
    side: T.DoubleSide,
  })
  const steel = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.36,
    metalness: 0.53,
    side: T.DoubleSide,
  })
  main.steel = steel
  return main
}
export function tube(r, c, pts, rad = 0.01, steps = 12, sides = 5) {
  return shape(
    r,
    c,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        pts.map((p) => V(...p)),
        false,
        'centripetal',
      ),
      steps,
      rad,
      sides,
      false,
    ),
  )
}
export function ring(r, c, x, y, z, rad, th = 0.008, sy = 1) {
  const m = shape(r, c, new T.TorusGeometry(rad, th, 5, 20), x, y, z)
  m.scale.y = sy
  return m
}
// Each strip is sampled on a regular rectangular grid. The optional last three
// coordinates carry painted cavity, fabric and skin values into the GLB.
export function sheet(r, c, cols, rows, point, flip = false) {
  const p = [],
    colors = [],
    index = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const [x, y, z, red = 1, green = red, blue = red] = point(i / cols, j / rows, i, j)
      p.push(x, y, z)
      colors.push(red, green, blue)
      const m = j * (cols + 1) + i
      if (j && i) {
        const a = m - cols - 2,
          b = m - cols - 1,
          d = m - 1
        if (flip) index.push(a, m, b, a, d, m)
        else index.push(a, b, m, a, m, d)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return shape(r, c, geo)
}
export function mantle(r, c, profile, n = 24, folds = 0, start = -pi, end = pi) {
  return sheet(
    r,
    c,
    n,
    profile.length - 1,
    (u, v, i, j) => {
      const [y, w, d, z = 0, tone = 1, pleats = 1] = profile[j],
        h = start + (end - start) * u
      const f = 1 + folds * pleats * (cos(8 * h + 0.9 * v) + 0.46 * cos(15 * h - 0.6 * v))
      return [sin(h) * w * f, y, z - cos(h) * d * f, tone * (1 + (f - 1) * 1.8)]
    },
    profile[0][0] < profile.at(-1)[0],
  )
}
export function rivet(r, c, x, y, z, size = 0.009) {
  return oval(r, c, x, y, z, size, size, size, 5)
}
export function tendon(r, c, pts, n = 7, axis = V(1, 0, 0)) {
  return loft(r, c, pts, n, axis)
}
export function along(o, a, b, len = 1) {
  const dir = b.clone().sub(a)
  o.position.copy(a)
  o.scale.y = dir.length() / len
  o.quaternion.setFromUnitVectors(V(0, -1, 0), dir.normalize())
}
export function elbow(start, end, pole, upper, lower) {
  const line = end.clone().sub(start),
    dist = Math.max(0.0001, line.length())
  line.normalize()
  const mid = Math.min(upper, (upper * upper - lower * lower + dist * dist) / (2 * dist))
  const perp = pole.clone().addScaledVector(line, -pole.dot(line)).normalize()
  return start
    .clone()
    .addScaledVector(line, mid)
    .addScaledVector(perp, Math.sqrt(Math.max(0, upper * upper - mid * mid)))
}
export function distTone(x, c, w) {
  return Math.exp(-((x - c) * (x - c)) / (w * w))
}
export function eased(n) {
  return n * n * (3 - 2 * n)
}
