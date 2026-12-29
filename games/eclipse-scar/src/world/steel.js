// Geometry in the hand's local frame, in metres. The faces of a fuller, bevel
// and cutting edge have their own normals, even where they meet at the temper line.
import * as T from 'three'
import { v, TAU, dark, iron, gold, brass, bone } from './geometry.js'
const silver = 0xd7e6f3,
  twine = 0x4b2d27,
  low = 0x322f38,
  tip = 0xffdfa1
export const iSteel = 15,
  iGem = 14,
  iGlass = 16,
  iCloth = 17,
  iVoid = 18,
  iFlame = 19

export function face(b, corners, tint, id = 13) {
  const off = b.p.length / 3,
    col = new T.Color(tint)
  const [a, c, d] = corners,
    normal = c.clone().sub(a).cross(d.clone().sub(a)).normalize()
  if (!normal.lengthSq()) return
  // Batch.with is a rigid change of basis.
  normal.transformDirection(b.base)
  for (const point of corners) {
    const p = point.clone().applyMatrix4(b.base)
    b.p.push(p.x, p.y, p.z)
    b.n.push(normal.x, normal.y, normal.z)
    b.q.push(point.x, point.y, id)
    b.c.push(col.r, col.g, col.b)
  }
  for (let i = 2; i < corners.length; i++) b.idx.push(off, off + i - 1, off + i)
}
export function jewel(b, x, y, z, r, h, tint, spokes = 7, depth = r * 0.72) {
  for (let i = 0; i < spokes; i++) {
    const p = (j, s, d) =>
      v(x + r * s * Math.sin((j * TAU) / spokes), y + h * s * Math.cos((j * TAU) / spokes), z + d * depth)
    const a = p(i, 1, 0),
      c = p(i + 1, 1, 0)
    for (let f of [-1, 1]) {
      const q = p(i + 0.38, 0.58, 0.7 * f),
        t = p(i + 1.38, 0.58, 0.7 * f)
      face(b, [a, q, c], tint, iGem)
      face(b, [q, t, c], i % 3 ? tint : 0xe3c78c, i % 3 ? iGem : 13)
      face(b, [q, v(x, y, z + depth * f), t], i % 3 ? tint : 0xffeed4, iGem)
    }
  }
}
export function chain(b, a, c, n, r, col = gold) {
  const dir = c.clone().sub(a)
  for (let i = 0; i < n; i++) {
    const p = a.clone().addScaledVector(dir, (i + 0.5) / n)
    b.ring(p.x, p.y, p.z, r, r * 0.215, i % 2 ? col : brass, 13, 0, i % 2 ? 0.2 : 1.45, 0, 9)
  }
}
export function binding(b, start, end, r, col, wraps = 9) {
  const p = []
  for (let i = 0; i <= wraps * 5; i++) {
    const t = i / (wraps * 5)
    p.push(v(r * Math.cos(t * TAU * wraps), start + (end - start) * t, r * Math.sin(t * TAU * wraps)))
  }
  b.curve(p, r * 0.113, col, 13, wraps * 7, 4)
}
export function blade(b, profile, tint, mode) {
  // A shallow concave central channel leaves the spine glowing in shade.
  const great = mode === 'king',
    pike = mode === 'spear'
  const zones = great
    ? [0xe3cd96, low, 0x665654, 0x282433, 0xb1afbc, 0xffecc0]
    : pike
      ? [0xcaf9ff, 0x30546a, 0x426581, 0x637895, 0xc6dbeb, 0xe5feff]
      : [0xff7031, 0x2e1720, 0x711526, 0x412932, 0x8ba0bb, 0xdbeef3]
  const cuts = [
    [0, 0.64],
    [0.073, 0.64],
    [0.156, 1.09],
    [0.42, 0.87],
    [0.638, 1],
    [0.934, 0.14],
    [1, 0.011],
  ]
  for (let d of [-1, 1])
    for (let side of [-1, 1]) {
      const point = (i, k) => {
        const [y, w, z] = profile[i]
        return v(w * side * cuts[k][0], y, d * z * cuts[k][1])
      }
      for (let i = 0; i < profile.length - 1; i++)
        for (let k = 0; k < zones.length; k++) {
          const col = k === 0 ? tint : k === 4 && d * side < 0 ? 0xa8b7c6 : zones[k]
          face(
            b,
            [point(i, k), point(i + 1, k), point(i + 1, k + 1), point(i, k + 1)],
            col,
            k === 0 ? iGem : k > 3 ? iSteel : 13,
          )
        }
      // A chiseled warm line along the spine and a second cold edge.
      for (const j of [2, 4])
        for (let i = 1; i < profile.length - 2; i++) {
          b.rod(
            point(i, j),
            point(i + 1, j),
            j === 4 ? 0.0031 : 0.0019,
            j === 4 ? silver : gold,
            j === 4 ? iSteel : 13,
            0.0021,
            4,
          )
        }
    }
}
export function sword(b, tint, great) {
  const w = great ? 0.16 : 0.091
  const profile = [
    [0.21, 0.046, 0.019],
    [0.311, w * 0.77, 0.036],
    [0.382, w, 0.034],
    [0.43, w * 0.94, 0.031],
    [0.5, w, 0.029],
    [1.23, w * 0.698, 0.026],
    [1.38, w * 0.61, 0.022],
    [1.64, 0.0004, 0.001],
  ]
  blade(b, profile, tint, great ? 'king' : 'cinder')
  const h = great ? 0.286 : 0.252
  for (let f of [-1, 1]) {
    // pierced cross guard with swept, split quillons
    const shape = [
      [0.011, 0.137],
      [0.081, 0.155],
      [0.177, 0.242],
      [0.222, 0.233],
      [0.283, 0.271],
      [0.34, 0.383],
      [0.236, 0.319],
      [0.177, 0.331],
      [0.093, 0.265],
      [0.041, 0.28],
    ]
    const cut = shape.map(([x, y]) => [x * f * (great ? 1.08 : 0.855), great ? 0.442 - y : y])
    b.panel(cut, 0, 0.046, 0x825333, 13, 0.007)
    for (let d of [-1, 1]) {
      const stripe = cut.map(([x, y]) => v(x, y, d * 0.03))
      b.curve(stripe.slice(1, 7), 0.006, tip, 13, 15, 5)
      b.curve(stripe.slice(6), 0.005, gold, 13, 13, 4)
      const cx = cut[3][0],
        cy = cut[3][1]
      b.rock(cx, cy, d * 0.033, 0.021, 0.041, 0.017, low, 13, 0, 0, -0.85 * f)
      b.rock(cx, cy, d * 0.046, 0.012, 0.025, 0.012, tint, 14, 0, 0, -0.85 * f)
      const strip = (pts, rad, t) =>
        b.curve(
          pts.map(([x, y]) => v(x * f, y, d * 0.048)),
          rad,
          t,
          13,
          17,
          5,
        )
      strip(
        [
          [0.002, 0.088],
          [0.109, 0.119],
          [0.142, 0.176],
          [0.112, 0.229],
          [0.087, 0.192],
        ],
        0.0085,
        brass,
      )
      strip(
        [
          [0, h],
          [0.023, 0.313],
          [0.072, 0.362],
          [0.029, 0.413],
          [0.005, 0.511],
        ],
        0.0073,
        gold,
      )
      strip(
        [
          [0.007, 0.334],
          [0.025, 0.352],
          [0.047, 0.373],
          [0.011, 0.422],
        ],
        0.0032,
        tip,
      )
    }
    for (let j = 0; j < 3; j++) {
      const a = 0.017 + 0.054 * j,
        y = 0.322 - j * 0.035
      b.panel(
        [
          [0, 0.182],
          [a * f, y - 0.091],
          [(a + 0.039) * f, y + 0.098],
          [(a - 0.012) * f, y],
        ].map(([x, y]) => [x, y]),
        0,
        0.069,
        j % 2 ? iron : brass,
        13,
        0.003,
      )
    }
    b.rod(v(0.012 * f, 0.164, 0), v(0.24 * f, 0.086, 0), 0.028, brass, 13, 0.003)
    for (let k = 0; k < 8; k++) {
      const y = 0.514 + k * 0.083,
        z = 0.031 - (y - 0.5) * 0.005,
        x = 0.033 * (1 - k * 0.049)
      b.rock(0, y, f * z, 0.012, k % 2 ? 0.022 : 0.032, 0.005, brass, 13)
      for (let s of [-1, 1])
        b.rod(v(0, y, f * z), v(s * x, y + 0.025, f * z - 0.004), 0.002, tip, 13, 0.003, 4)
    }
    b.rock(0, 0.209, f * 0.052, 0.087, 0.12, 0.036, low, 13)
    b.rock(0, 0.209, f * 0.064, 0.071, 0.107, 0.035, gold, 13)
    jewel(b, 0, 0.208, f * 0.093, 0.047, 0.067, tint, 7)
  }
  for (let j = 0; j < 6; j++) b.rock(0, 0.06 - 0.037 * j, 0, 0.049, 0.011, 0.049, j % 2 ? twine : dark)
  binding(b, -0.172, 0.156, 0.043, brass, 12)
}
export function spearPoint(b, tint) {
  const profile = [
    [1.18, 0.038, 0.019],
    [1.32, 0.044, 0.042],
    [1.414, 0.094, 0.019],
    [1.446, 0.103, 0.023],
    [1.517, 0.058, 0.024],
    [1.72, 0.041, 0.019],
    [1.932, 0.001, 0.001],
  ]
  blade(b, profile, tint, 'spear')
  for (const f of [-1, 1]) {
    // Swept barbs echo the ice crystal. The opening between them is real air.
    const pts = [
      [0.028, 1.218],
      [0.065, 1.232],
      [0.147, 1.359],
      [0.213, 1.634],
      [0.139, 1.506],
      [0.093, 1.36],
      [0.051, 1.295],
    ]
    b.panel(
      pts.map(([x, y]) => [x * f, y]),
      0,
      0.032,
      0x597594,
      13,
      0.003,
    )
    for (let d of [-1, 1])
      b.curve(
        pts.slice(1, 4).map(([x, y]) => v(f * x, y, d * 0.017)),
        0.006,
        silver,
        iSteel,
        14,
        4,
      )
    for (let j = 0; j < 4; j++) {
      const y = 1.327 - j * 0.064,
        u = 0.262 - j * 0.025
      const a = v(f * 0.026, y - 0.092, 0),
        c = v(f * u, y + 0.017, 0.005),
        q = v(f * 0.117, y - 0.062, 0.039)
      face(b, [a, v(f * 0.105, y - 0.012, 0), c, q], silver, iSteel)
      face(b, [a, q, c, v(f * 0.099, y - 0.082, 0)], j % 2 ? 0x376281 : brass, 13)
      b.rod(a, c, 0.005, tip, 13, 0.002, 4)
    }
    b.rock(0, 1.267, 0.052 * f, 0.052, 0.096, 0.04, brass, 13)
    jewel(b, 0, 1.27, 0.091 * f, 0.03, 0.066, tint)
  }
  for (const [a, c] of [
    [-0.643, -0.478],
    [0.18, 0.302],
    [0.878, 1.031],
  ])
    binding(b, a, c, 0.036, brass, 6)
  // Torn, pleated silk in three dimensions. The tails pass behind the socket.
  for (let j = 0; j < 2; j++) {
    const sample = (k, w) => {
      const t = k / 10,
        p = t * 6.2 + 0.91 * j
      return v(
        -0.04 - 0.42 * t - 0.051 * Math.sin(p) + 0.026 * w,
        1.18 - 0.46 * t + 0.087 * Math.sin(p) - (0.057 - 0.02 * t) * w - 0.018 * j,
        -0.029 + 0.059 * Math.cos(p) + 0.085 * j + 0.037 * w * Math.cos(p * 2),
      )
    }
    for (let i = 0; i < 10; i++) {
      for (let l = 0; l < 2; l++) {
        let h = l === 1 ? 0.94 : 0.0,
          end = l === 1 ? 1 : 0.94
        face(
          b,
          [sample(i, h), sample(i, end), sample(i + 1, end), sample(i + 1, h)],
          l ? tip : j ? 0x4e1521 : 0x931b24,
          l ? 13 : iCloth,
        )
      }
    }
  }
}
