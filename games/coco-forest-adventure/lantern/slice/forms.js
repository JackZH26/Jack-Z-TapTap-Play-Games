import * as T from 'three'
import { V, C, group, object, rod, sin, cos, tau } from '../../grove/common.js'
export const red = 0xd32218,
  ember = 0xfc4220,
  ox = 0x841921,
  gold = 0xf2ab51,
  ivory = 0xffebc4,
  ink = 0x201926,
  tea = 0x693424,
  skin = 0xee9c62,
  navy = 0x383653
export const both = [-1, 1]
export const up = V(0, 1, 0)
export const unlit = (c) => new T.MeshBasicMaterial({ color: c })
const spheres = [
  new T.SphereGeometry(1, 7, 4),
  new T.SphereGeometry(1, 11, 7),
  new T.SphereGeometry(1, 24, 17),
]
export function oval(g, c, x, y, z, a, b = a, d = a, res = Math.max(a, b, d) < 0.055 ? 0 : 1) {
  const m = object(g, 'form', spheres[res], c, x, y, z)
  m.scale.set(a, b, d)
  return m
}
export function box(g, c, x, y, z, w, h, d) {
  return object(g, 'block', new T.BoxGeometry(w, h, d), c, x, y, z)
}
export const stick = (g, c, A, B, r, q = r, n = 8) => rod(g, 'rod', c, V(...A), V(...B), r, q, n)
export function line(g, c, pts, r, n = 10, s = 4) {
  return object(g, 'seam', new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, s), c)
}
export function mesh(g, c, pos, index, colors) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  if (colors) geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return object(g, 'sculpt', geo, c)
}
// Ring sections [height, half width, half depth, horizontal offset, depth offset].
// Section coordinates can be reshaped and painted before stitching.
export function form(g, c, rows, n = 12, shape = null) {
  const p = [],
    idx = [],
    colors = []
  rows.forEach(([y, w, d = w, x = 0, z = 0], i) => {
    for (let j = 0; j < n; j++) {
      const a = (tau * j) / n,
        k = p.length / 3,
        t = i / (rows.length - 1)
      const v = V(x + w * sin(a), y, z + d * cos(a)),
        rgb = C(0xffffff)
      shape?.(v, a, t, rgb, i, j)
      p.push(...v.toArray())
      colors.push(...rgb.toArray())
      if (i) {
        let b = i * n + ((j + 1) % n)
        idx.push(k - n, b - n, b, k - n, b, k)
      }
    }
  })
  for (let j = 2; j < n; j++) {
    let k = (rows.length - 1) * n
    idx.push(0, j, j - 1, k, k + j - 1, k + j)
  }
  return mesh(g, c, p, idx, colors)
}
// Swept locks of hair, fur tufts, and ribbons. The width follows the curve.
export function lock(g, c, points, widths, depth = 0.45, axis = [1, 0, 0], n = 6, shade = 0.82) {
  const pts = points.map((v) => V(...v)),
    tangent = V(),
    side = V(...axis),
    out = V()
  const rows = points.map((_, i) => [i, widths[i], widths[i] * depth])
  return form(g, c, rows, n, (v, a, t, rgb, i) => {
    if (a === 0) {
      tangent.subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(0, i - 1)]).normalize()
      side.addScaledVector(tangent, -side.dot(tangent)).normalize()
      out.crossVectors(side, tangent).normalize()
    }
    const x = v.x,
      z = v.z
    v.copy(pts[i]).addScaledVector(side, x).addScaledVector(out, z)
    rgb.multiplyScalar((shade + (1 - shade) * sin(t * 2.8)) * (0.94 + 0.13 * cos(2 * a)))
  })
}
export function knot(g, x, y, z, k = 1) {
  const q = group(g, 'silk knot', x, y, z)
  q.scale.setScalar(k)
  for (const s of both)
    line(
      q,
      red,
      [
        [0, 0, 0],
        [0.044 * s, 0.028, 0],
        [0.059 * s, 0.003, 0],
        [0.04 * s, -0.018, 0.003],
        [0, 0, 0.007],
      ],
      0.009,
      9,
    )
  oval(q, ember, 0, 0, 0.013, 0.018)
  return q
}
export function tassel(g, x, y, z, k = 1) {
  const q = group(g, 'tassel', x, y, z)
  q.scale.setScalar(k)
  stick(q, ox, [0, 0, 0], [0, -0.051, 0], 0.006)
  oval(q, red, 0, -0.052, 0, 0.018)
  stick(q, gold, [0, -0.063, 0], [0, -0.072, 0], 0.015)
  form(
    q,
    ember,
    [
      [-0.146, 0.028],
      [-0.134, 0.027],
      [-0.085, 0.018],
      [-0.071, 0.013],
    ],
    10,
    (v, a, t, r) => r.multiplyScalar(0.63 + 0.32 * t + 0.18 * cos(5 * a)),
  )
  return q
}
// Almond shaped eyelids with curved sclera and iris. Local +Z looks forward.
export function gaze(parent, s, dog = false) {
  const x = dog ? 0.078 : 0.102,
    y = dog ? 0.014 : -0.031,
    z = dog ? 0.164 : 0.226
  const eye = group(parent, 'eye', s * x, y, z)
  eye.rotation.y = s * (dog ? 0.435 : 0.38)
  eye.rotation.z = s * (dog ? 0.2 : 0.288)
  if (dog) eye.scale.setScalar(0.77)
  eye.scale.z = dog ? 0.49 : 0.53
  function lens(c, w, h, depth) {
    const p = [],
      idx = []
    for (let i = 0; i <= 12; i++) {
      const t = i / 12,
        u = 2 * t - 1,
        m = Math.pow(sin(Math.PI * t), 0.8)
      for (let j = 0; j <= 4; j++) {
        const v = j / 2 - 1,
          k = p.length / 3
        p.push(w * u, m * h * v, depth + 0.009 * (1 - u * u) * (1 - v * v) - 0.012 * u * u)
        if (i && j) idx.push(k - 6, k - 1, k, k - 6, k, k - 5)
      }
    }
    mesh(eye, c, p, idx)
  }
  lens(0x24151b, 0.077, 0.036, 0.012)
  lens(0xffdea6, 0.068, 0.03, 0.016)
  line(
    eye,
    0x22111b,
    [
      [-s * 0.069, 0.002, 0.005],
      [-s * 0.034, 0.029, 0.016],
      [s * 0.024, 0.032, 0.018],
      [s * 0.081, 0.009, 0.002],
    ],
    0.0065,
  )
  oval(eye, 0x402022, -s * 0.008, 0, 0.024, 0.036, 0.033, 0.009)
  oval(eye, 0xb55c25, -s * 0.008, -0.008, 0.029, 0.031, 0.022, 0.006)
  oval(eye, 0x160f17, -s * 0.008, 0.004, 0.032, 0.026, 0.025, 0.007)
  oval(eye, unlit(0xfff3d5), -0.009 - s * 0.008, 0.013, 0.04, 0.006)
  oval(eye, unlit(0xffbd64), 0.008 - s * 0.008, -0.014, 0.038, 0.0034)
  const lid = group(parent, 'closed eye', s * x, y, z + 0.008)
  lid.rotation.y = eye.rotation.y
  if (dog) lid.scale.setScalar(0.8)
  line(
    lid,
    0x1a111c,
    [
      [-0.061, 0, 0],
      [0, -0.016, 0.012],
      [0.061, 0, 0],
    ],
    0.006,
    10,
  )
  return { eye, lid }
}
export function blink(eyes, val) {
  for (const { eye, lid } of eyes) {
    const f = val > 0.65
    eye.scale.y = (f ? 0.0001 : 1 - val) * eye.scale.x * (eye.scale.x < 1 ? 1.13 : 0.86)
    lid.scale.y = (f ? 1 : 0.0001) * lid.scale.x
    eye.visible = !f
    lid.visible = f
  }
}
