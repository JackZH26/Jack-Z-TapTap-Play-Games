import * as T from 'three'
import { materials } from './supplies.js'
import { grovekin } from './grovekin.js'
import { V, C, pi, tau, sin, cos, group, object } from '../../grove/common.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const sides = [-1, 1],
  { sqrt, abs, max, min, pow, exp } = Math,
  ivory = 0xffedc9,
  black = 0x130f22
const mix = (a, b, t) => a + (b - a) * t,
  clamp = (x) => min(1, max(0, x))
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
const blend = (a, b, k) => C(a).lerp(C(b), clamp(k))
const make = (r, e = 0) =>
  new T.MeshStandardMaterial({ vertexColors: true, roughness: r, side: T.DoubleSide, emissive: e })
const skin = make(0.76),
  glass = make(0.25),
  shimmer = make(0.5, 0x334018)
const shine = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
skin.onBeforeCompile = (p) => {
  p.fragmentShader = p.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float velvet=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    outgoingLight+=diffuseColor.rgb*(.16+.11*normal.y+.28*velvet);
    #include <opaque_fragment>`,
  )
}
let rnd, layer
const part = (name, x = 0, y = 0, z = 0) => group(layer, name, x, y, z)
function shape(parent, g, color, mat = skin) {
  g.deleteAttribute('uv')
  if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
  const a = g.attributes.position,
    cc = new Float32Array(a.count * 3)
  const base = typeof color === 'function' ? null : C(color)
  for (let i = 0; i < a.count; i++) {
    const c = base || C(color(a.getX(i), a.getY(i), a.getZ(i), i))
    cc[3 * i] = clamp(c.r)
    cc[3 * i + 1] = clamp(c.g)
    cc[3 * i + 2] = clamp(c.b)
  }
  g.setAttribute('color', new T.BufferAttribute(cc, 3))
  return object(parent, 'detail', g, mat)
}
function oval(p, c, x, y, z, w, h = w, d = w, n = 0, m = skin) {
  n = n || (max(w, h, d) > 0.19 ? 32 : max(w, h, d) > 0.053 ? 18 : max(w, h, d) > 0.021 ? 12 : 8)
  const o = shape(p, new T.SphereGeometry(1, n, Math.max(5, Math.ceil(n * 0.68))), c, m)
  o.position.set(x, y, z)
  o.scale.set(w, h, d)
  return o
}
function surface(p, v, ix, c, m) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return shape(p, g, c, m)
}
function tube(p, col, points, sizes, depth = 1, n = 9, steps = 0, mat = skin) {
  const path = new T.CatmullRomCurve3(points.map((a) => V(...a)))
  steps = steps || max(8, points.length * 3)
  const v = [],
    ix = [],
    dirs = [],
    sc = typeof sizes === 'number' ? points.map(() => sizes) : sizes
  const at = path.getPoints(steps)
  let edge = V(0, 0, 1)
  for (let j = 0; j <= steps; j++) {
    const t = j / steps,
      l = t * (sc.length - 1),
      i = min(sc.length - 2, Math.floor(l)),
      u = l - i
    const r = mix(sc[i], sc[i + 1], u)
    const dir = at[min(j + 1, steps)]
      .clone()
      .sub(at[max(0, j - 1)])
      .normalize()
    if (!j && abs(dir.z) > 0.94) edge.set(0, 1, 0)
    const side = edge.clone().cross(dir).normalize()
    edge = dir.clone().cross(side).normalize()
    for (let b = 0; b < n; b++) {
      const a = (b * tau) / n,
        k = v.length / 3,
        next = k - b + ((b + 1) % n)
      v.push(
        ...at[j]
          .clone()
          .addScaledVector(side, cos(a) * r)
          .addScaledVector(edge, sin(a) * r * depth)
          .toArray(),
      )
      if (j) ix.push(k - n, next - n, k, k, next - n, next)
      if (b > 1 && j === 0) ix.push(k - b, k, k - 1)
      if (b > 1 && j === steps) ix.push(k - b, k - 1, k)
      dirs.push([t, a])
    }
  }
  return surface(p, v, ix, typeof col === 'function' ? (x, y, z, i) => col(...dirs[i], x, y, z) : col, mat)
}
function loft(p, col, rows, N = 40, steps = 36) {
  const profile = new T.CatmullRomCurve3(
    rows.map(([y, w, d]) => V(w, y, d)),
    false,
    'catmullrom',
    0.43,
  )
  const offset = new T.CatmullRomCurve3(
    rows.map((a, i) => V(a[3] || 0, i, a[4] || 0)),
    false,
    'catmullrom',
    0.43,
  )
  const v = [],
    ix = []
  for (let j = 0; j <= steps; j++) {
    const t = j / steps,
      r = profile.getPoint(t),
      o = offset.getPoint(t)
    for (let i = 0; i < N; i++) {
      const a = (tau * i) / N,
        k = v.length / 3,
        u = k - i + ((i + 1) % N)
      v.push(o.x + sin(a) * max(0.001, r.x), r.y, o.z + cos(a) * max(0.001, r.z))
      if (j) ix.push(k - N, u - N, k, k, u - N, u)
      if (i > 1 && !j) ix.push(k - i, k, k - 1)
      if (i > 1 && j === steps) ix.push(k - i, k - 1, k)
    }
  }
  return surface(p, v, ix, col)
}
function eye(p, x, y, z, r, tint, iris = 0.65, dx = 0, dy = 0, white = ivory, pupil = 0.64) {
  const g = group(p, 'Eye', x, y, z)
  oval(g, white, 0, 0, 0, r, r, r * 0.81, 24, glass)
  const q = group(g, 'Iris', dx * r, dy * r, r * (0.74 - 0.35 * (dx * dx + dy * dy)))
  q.rotation.y = dx
  q.rotation.x = -dy
  const a = iris * r
  oval(
    q,
    (x, y, z) => {
      const k = Math.atan2(y, x),
        l = Math.hypot(x, y)
      if (tint === 0xffcb29)
        return blend(
          0xffdf39,
          0xd85300,
          0.17 + 0.34 * pow(l, 4) + 0.37 * exp(-((l - 0.31) ** 2) / 0.021) + 0.16 * cos(k * 17 + l * 5),
        )
      return blend(
        tint,
        0x0a1024,
        0.14 + 0.52 * smooth(0.77, 0.98, l) + 0.11 * sin(k * 47) + 0.13 * cos(k * 69) + 0.35 * y,
      )
    },
    0,
    0,
    0,
    a,
    a,
    0.19 * r,
    40,
    glass,
  )
  oval(q, 0x070916, 0, 0.022 * r, r * 0.138, a * pupil, a * pupil * 1.034, r * 0.088, 22, glass)
  oval(q, 0xffffff, -0.235 * a, 0.35 * a, 0.218 * r, a * 0.155, a * 0.177, a * 0.06, 10, shine)
  oval(q, 0xb8ecff, 0.29 * a, -0.23 * a, 0.224 * r, a * 0.079, a * 0.08, a * 0.034, 8, shine)
  return g
}
function claw(p, x, y, z, r, h, c = ivory) {
  tube(
    p,
    c,
    [
      [x, y, z],
      [x, y + 0.25 * h, z + 0.006],
      [x, y + 0.72 * h, z + 0.009],
      [x, y + h, z + 0.008],
    ],
    [r * 0.93, r, r * 0.68, 0.001],
    0.74,
    9,
    7,
  )
}
function frill(p, c, origin, tip, w, h = 0) {
  const [x, y, z] = origin,
    [a, b, d] = tip
  tube(
    p,
    c,
    [
      origin,
      [mix(x, a, 0.42), mix(y, b, 0.42) + h, mix(z, d, 0.42)],
      [mix(x, a, 0.82), mix(y, b, 0.82) + h * 0.44, mix(z, d, 0.82)],
      tip,
    ],
    [w * 0.23, w, w * 0.75, 0.0004],
    0.21,
    6,
    7,
  )
}
function toes(p, c, x, y, z, r, tips) {
  for (let i = -1; i <= 1; i++) {
    const q = x + r * i * 0.56,
      l = z + r * (0.58 - 0.17 * abs(i))
    oval(p, c, q, y, l, r * 0.435, r * 0.389, r * 0.75, 10).rotation.y = 0.25 * i
    if (tips)
      oval(p, tips, q + i * r * 0.084, y - 0.002, l + 0.59 * r, r * 0.23, r * 0.255, r * 0.365, 8, glass)
  }
}
function fork(p, c, x, y, z, s) {
  for (let i = -1; i <= 1; i++)
    tube(
      p,
      c,
      [
        [x, y, z],
        [x + i * s * 0.48, y + s * 0.41, z],
        [x + i * s * 0.72, y + s * (0.84 - 0.3 * abs(i)), z + 0.014],
      ],
      [s * 0.25, s * 0.27, 0.006],
      0.88,
      8,
    )
}
function scaleDots(a, b, f = 9) {
  return (x, y, z) => {
    const u = (Math.atan2(x, z) * f) / pi,
      v = Math.asin(y) * f * 0.59,
      k = Math.floor(v)
    const r = Math.hypot(u + 0.5 * (k % 2) - Math.round(u + 0.5 * (k % 2)), v - k - 0.5)
    return blend(a, b, 1 - smooth(0.117, 0.184, r))
  }
}
function gecko() {
  const teal = 0x119a90,
    dark = 0x10445a
  const g = part('Armour')
  oval(
    g,
    (x, y, z) => {
      const v = Math.asin(y) * 2.72,
        u = Math.atan2(x, z) * 3.24 + 0.5 * (Math.floor(v) % 2)
      const r = Math.hypot((u - Math.round(u)) * 0.94, v - Math.floor(v) - 0.5)
      return blend(
        blend(0x248348, 0x235e88, 0.2 + 0.5 * x + 0.4 * cos(10 * y)),
        0x96cc4e,
        0.51 * exp(-((r - 0.47) ** 2) / 0.0021),
      )
    },
    0,
    0.351,
    -0.087,
    0.305,
    0.3,
    0.365,
    132,
  )
  oval(g, 0x127967, 0, 0.223, 0.045, 0.26, 0.186, 0.3)
  for (let j = 0; j < 12; j++) {
    const a = -0.69 + j * 0.214,
      z = -0.082 - 0.366 * cos(a),
      y = 0.368 + 0.254 * sin(a)
    tube(
      g,
      (t) => blend(blend(0x129b89, 0x642e9b, t * 1.47), 0xf6c797, smooth(0.64, 1, t)),
      [
        [0, y, z],
        [0, y + 0.056 * sin(a), z - 0.072 * cos(a)],
        [0, y + 0.106 * sin(a), z - 0.13 * cos(a)],
        [0, y + 0.113 * sin(a), z - 0.14 * cos(a)],
      ],
      [0.023, 0.038, 0.036, 0.012],
      0.63,
    )
  }
  const h = part('Wide smile')
  loft(h, (x, y, z) => blend(0x129495, 0x49d1b0, 0.61 + 0.36 * cos(36 * y)), [
    [0.272, 0.025, 0.038, 0, 0.244],
    [0.292, 0.176, 0.142, 0, 0.247],
    [0.346, 0.298, 0.222, 0, 0.228],
    [0.425, 0.334, 0.227, 0, 0.217],
    [0.518, 0.303, 0.18, 0, 0.208],
    [0.579, 0.214, 0.142, 0, 0.201],
    [0.619, 0.072, 0.061, 0, 0.158],
    [0.624, 0.005, 0.006, 0, 0.159],
  ])
  const mouth = Array.from({ length: 27 }, (_, i) => {
    let q = i / 13 - 1
    return [0.303 * q, 0.34 + 0.05 * exp(-q * q * 17) + 0.032 * q * q, 0.23 + 0.223 * sqrt(1 - 0.897 * q * q)]
  })
  tube(h, dark, mouth, 0.0045, 1, 6, 28)
  for (let s of sides) {
    const socket = part('Brow', s * 0.195, 0.474, 0.305)
    socket.rotation.y = s * 0.42
    oval(socket, teal, 0, 0, 0, 0.171, 0.178, 0.118)
    oval(socket, dark, 0, 0, 0.066, 0.153, 0.157, 0.08)
    eye(socket, 0, 0, 0.104, 0.143, 0x387693, 0.574, -s * 0.19, 0.018, 0xffe1ba, 0.683)
    oval(h, 0x79d1a3, 0.043 * s, 0.412, 0.444, 0.024, 0.021, 0.013)
    oval(h, dark, 0.043 * s, 0.416, 0.456, 0.01, 0.009, 0.006)
    for (let j of [0, 1]) {
      const z = j ? 0.176 : -0.27,
        x = s * (j ? 0.22 : 0.234),
        p = part(j ? 'Foreleg' : 'Haunch', x, 0, z)
      tube(
        p,
        (t) => blend(0x0c7467, 0x209d97, t),
        [
          [0, 0.21, 0],
          [s * 0.073, 0.134, -0.056],
          [s * 0.08, 0.049, -0.024],
          [s * 0.061, 0.023, 0.068],
        ],
        [0.058, j ? 0.056 : 0.086, 0.048, 0.024],
        1.12,
        12,
      )
      toes(p, teal, s * 0.064, 0.016, 0.069, 0.049, 0xd2875e)
    }
  }
  for (let i = 0; i < 40; i++) {
    const a = i * 0.1571,
      q = 0.293 * cos(a)
    const y = 0.315 + 0.039 * sin(a)
    const z = 0.227 + 0.194 * sin(a)
    tube(
      h,
      i % 2 ? 0x098989 : 0x23878c,
      [
        [q, y, z],
        [q * 0.944, y - 0.014, z],
        [q * 0.87, y - 0.019 - rnd() * 0.023, z],
      ],
      [0.014, 0.011, 0.001],
      1,
      5,
      5,
    )
  }
  for (let i = 0; i < 60; i++) {
    const a = rnd() * tau,
      r = 0.023 + rnd() * 0.085
    oval(
      h,
      i % 2 ? 0x297798 : 0x1f3c7f,
      cos(a) * r,
      0.625 - r * 0.57 + 0.025 * rnd(),
      0.243 + r * sin(a),
      0.008 + rnd() * 0.008,
    )
  }
  const p = part('Spiral antennae')
  for (let j = 0; j < 2; j++) {
    const center = j ? [-0.309, 0.116, -0.444] : [-0.244, 0.881, 0.035]
    const pts = j
      ? [
          [0, 0.202, -0.26],
          [0, 0.098, -0.43],
          [-0.191, 0.052, -0.54],
        ]
      : [
          [0, 0.58, 0.163],
          [0, 0.703, 0.14],
          [-0.078, 0.875, 0.077],
          [-0.159, 0.944, 0.035],
        ]
    const R = j ? 0.099 : 0.059
    const radii = j ? [0.097, 0.077, 0.06] : [0.039, 0.029, 0.023, 0.014]
    for (let i = 0; i < 29; i++) {
      const a = i * 0.34 + 0.6,
        k = R * (1 - i / 34)
      pts.push([center[0] + cos(a) * k, center[1] + sin(a) * k, center[2]])
      radii.push((j ? 0.037 : 0.016) * (1 - (0.57 * i) / 28))
    }
    tube(
      p,
      (t, a) => blend(teal, 0x064669, 0.24 + 0.19 * cos(t * 244) + 0.13 * sin(a * 5)),
      pts,
      radii,
      1,
      9,
      88,
    )
    const [x, y, z] = center
    const disk = group(p, 'Coiled spot', x - (j ? 0.059 : 0.029), y, z + 0.036)
    disk.rotation.y = -0.729
    for (let i = 0; i < 5; i++)
      oval(
        disk,
        [teal, 0xe0a752, 0x0e4151, 0x96e37d, black][i],
        0,
        0,
        0.012 * i,
        R * (1.14 - i * 0.211),
        R * (1.14 - i * 0.211),
        0.024,
        18,
      )
  }
}
function orchid() {
  const stem = 0x253a5b,
    p = part('Roots')
  const grad = (t, a) => blend(0x19304f, 0x699caa, 0.72 * t + 0.16 * sin(7 * a + 5 * t))
  for (const s of sides) {
    const d = s === -1 ? 1 : 0.78
    const path = [
      [0.05, 0.089],
      [0.226, 0.049],
      [0.317, 0.11],
      [0.341, 0.283],
      [0.313, 0.389],
      [0.249, 0.397],
      [0.232, 0.319],
      [0.268, 0.303],
      [0.28, 0.34],
    ]
    tube(
      p,
      grad,
      path.map(([x, y]) => [s * x, y * d, -0.062]),
      [0.056, 0.032, 0.027, 0.019, 0.026, 0.021, 0.015, 0.009, 0.0001],
      1,
      13,
      42,
    )
    tube(
      p,
      stem,
      [
        [0.04 * s, 0.15, 0],
        [s * 0.051, 0.092, 0],
        [0.071 * s, 0.025, 0.011],
      ],
      [0.052, 0.046, 0.026],
    )
    toes(p, 0x304766, 0.073 * s, 0.015, 0.045, 0.039)
  }
  loft(
    p,
    (x, y, z) => blend(0x121d3b, 0x73a5a3, 0.35 + 0.24 * sin(18 * Math.atan2(x, z) + 19 * y) + 0.45 * y),
    [
      [0.092, 0.058, 0.054],
      [0.158, 0.073, 0.078],
      [0.31, 0.043, 0.051],
      [0.401, 0.049, 0.066],
      [0.537, 0.171, 0.097],
      [0.583, 0.14, 0.074],
    ],
  )
  for (let s of sides) {
    const arm = part('Vine arm')
    const pts =
      s > 0
        ? [
            [0.023, 0.351, 0],
            [0.09, 0.272, 0.063],
            [0.094, 0.385, 0.084],
            [0.076, 0.443, 0.107],
          ]
        : [
            [-0.036, 0.349, 0],
            [-0.106, 0.28, 0.039],
            [-0.04, 0.243, 0.102],
            [-0.066, 0.22, 0.113],
          ]
    tube(arm, grad, pts, [0.019, 0.014, 0.016, 0.012])
    const [x, y, z] = pts.at(-1)
    for (let j = -1; j <= 1; j++)
      tube(
        arm,
        0x4a6984,
        [
          [x, y, z],
          [x - 0.017, y + 0.005 * j, z + 0.01],
          [x - 0.025, y + 0.014 * j, z + 0.015],
        ],
        [0.006, 0.006, 0.0025],
      )
  }
  const petals = part('Violet petals')
  for (let s of sides) {
    for (let j = 0; j < 2; j++) {
      const body = group(petals, 'Veined petal', s * 0.071, j ? 0.575 : 0.649, -0.069)
      body.rotation.z = -s * (j ? 2.044 : s > 0 ? 0.625 : 0.843)
      const v = [],
        ix = [],
        cc = [],
        M = 36,
        N = 78
      for (let i = 0; i <= M; i++)
        for (let k = 0; k <= N; k++) {
          const t = i / M,
            q = (2 * k) / N - 1,
            a = q * pi * 0.5,
            f = pow(max(0, sin(t * pi)), 0.62)
          const w = (j ? 0.082 : 0.194) * (0.32 + t) * 1.29 * f
          const vein = sin(76 * q + 2.5 * sin(t * 5 + 3 * q) + 1.1 * sin(q * 14 + t * 7))
          const idx = v.length / 3
          v.push(
            w * sin(a),
            (j ? 0.213 : s > 0 ? 0.417 : 0.34) * t,
            0.104 * sin(t * 2.89) + q * q * f * 0.068 + 0.003 * vein,
          )
          const c = blend(0x190f3a, j ? 0xd65fa2 : s > 0 ? 0xa268bf : 0xfd9fdb, t + 0.2 * cos(a))
          c.multiplyScalar(0.83 + 0.16 * vein + 0.13 * sin(111 * q + 6 * t) - 0.27 * pow(0.5 - 0.5 * vein, 3))
          cc.push(c)
          if (i && k) ix.push(idx - N - 2, idx - N - 1, idx, idx - N - 2, idx, idx - 1)
        }
      surface(body, v, ix, (_, y, z, i) => cc[i])
    }
    tube(
      petals,
      (t, a) => blend(0x203252, 0xcb529b, t + 0.3 * cos(a)),
      [
        [s * 0.074, 0.524, 0],
        [s * 0.226, 0.573, 0.03],
        [s * 0.33, 0.559, 0.052],
        [s * 0.343, 0.494, 0.05],
        [s * 0.297, 0.473, 0.057],
        [s * 0.279, 0.5, 0.045],
      ],
      [0.011, 0.037, 0.049, 0.036, 0.012, 0.001],
      0.54,
      16,
      24,
    )
  }
  const head = part('Golden eye')
  oval(head, 0x183956, 0, 0.622, 0.059, 0.177, 0.169, 0.128, 32)
  eye(head, 0, 0.623, 0.144, 0.142, 0xffcb29, 0.987, 0, 0, 0xbd5420, 0.337)
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 0.066,
      y = 0.869 - 0.585 * abs(x) + 0.062 * cos(j * 2)
    tube(
      head,
      0x2e4344,
      [
        [0, 0.595, -0.06],
        [x * 0.71, 0.716, 0.094],
        [x, y, 0.101],
      ],
      [0.005, 0.004, 0.0015],
      1,
      5,
    )
    for (let i = -1; i <= 1; i++)
      oval(
        head,
        i === 0 ? 0xea6235 : 0xffbb37,
        x + 0.011 * i,
        y + 0.014,
        0.102,
        0.008,
        0.017,
        0.01,
      ).rotation.z = -i * 0.68
  }
}
function sprout() {
  const p = part('Striped belly')
  const yellow = 0xffb443,
    spot = scaleDots(yellow, 0xf06135, 6.3)
  loft(
    p,
    (x, y, z) =>
      blend(
        0xf79940,
        blend(0x4bd7c8, 0x198bac, 0.35 + 0.28 * sin(y * 156)),
        smooth(0.28, 0.74, cos(Math.atan2(x, z))),
      ),
    [
      [0, 0.059, 0.05],
      [0.021, 0.089, 0.063],
      [0.083, 0.103, 0.084],
      [0.201, 0.079, 0.065],
      [0.353, 0.031, 0.034],
      [0.441, 0.029, 0.027],
      [0.495, 0.064, 0.058],
    ],
    42,
    69,
  )
  const h = part('Honey mask')
  oval(
    h,
    (x, y, z) => blend(spot(x, y, z), 0xff8665, 0.8 * pow(abs(y), 4)),
    0,
    0.599,
    0,
    0.245,
    0.143,
    0.159,
    76,
  )
  for (let s of sides) {
    const g = group(h, 'Glossy eye', s * 0.169, 0.606, 0.102)
    g.rotation.y = s * 0.552
    oval(g, 0xf17c48, 0, 0, 0, 0.099, 0.098, 0.047)
    oval(
      g,
      (x, y, z) => blend(0x112942, 0x603357, 0.55 - 0.42 * y - 0.22 * smooth(-0.11, 0.02, y)),
      0,
      0,
      0.012,
      0.095,
      0.093,
      0.055,
      28,
      glass,
    )
    oval(g, 0xffffff, 0.035, 0.021, 0.061, 0.008, 0.006, 0.003, 8, shine)
    const q = s < 0 ? 1 : 0.781
    tube(
      h,
      (t) => blend(0xffbb47, 0xec6537, t),
      [
        [0.111 * s, 0.711, 0],
        [s * 0.134, 0.71 + 0.094 * q, 0],
        [0.197 * s, 0.712 + 0.197 * q, 0],
        [s * 0.27, 0.72 + 0.25 * q, 0],
      ],
      [0.016, 0.009, 0.006, 0.003],
    )
    oval(h, 0x243356, s * 0.27, 0.72 + 0.25 * q, 0, 0.015, 0.015, 0.015, 12, glass)
    tube(
      p,
      0xef7a30,
      [
        [s * 0.031, 0.312, 0],
        [0.078 * s, 0.21, 0.024],
        [s * 0.056, 0.169, 0.085],
      ],
      [0.011, 0.009, 0.005],
    )
    fork(p, 0xe78a43, s * 0.056, 0.17, 0.085, -0.011)
    oval(p, 0xde7034, 0.078 * s, 0.008, 0.031, 0.021, 0.01, 0.021)
  }
  tube(
    h,
    0x572213,
    [
      [-0.03, 0.545, 0.147],
      [0, 0.536, 0.146],
      [0.03, 0.545, 0.147],
    ],
    0.0021,
    1,
    5,
  )
}
function stalk() {
  const c = 0xe3a443,
    p = part('Honey body'),
    h = part('Turned head', 0, 0.68, 0.353)
  h.rotation.y = -0.61
  tube(
    p,
    (t, a) => blend(0xad5125, 0xfbc052, 0.55 + 0.23 * sin(a) + t * 0.26),
    [
      [0, 0.064, -0.81],
      [0, 0.049, -0.644],
      [0, 0.108, -0.522],
      [0, 0.187, -0.382],
      [0, 0.22, -0.24],
      [0, 0.21, 0.012],
      [0, 0.239, 0.191],
      [0, 0.365, 0.332],
      [0, 0.512, 0.358],
      [0, 0.654, 0.356],
      [0, 0.708, 0.355],
      [0, 0.754, 0.355],
      [0, 0.802, 0.355],
    ],
    [0.002, 0.017, 0.046, 0.069, 0.116, 0.143, 0.151, 0.164, 0.141, 0.145, 0.169, 0.142, 0.004],
    1,
    30,
    64,
  )
  oval(h, c, 0, -0.005, 0, 0.205, 0.127, 0.171, 32)
  for (let s of sides) {
    for (let j = 0; j < 2; j++)
      tube(
        p,
        c,
        [
          [s * 0.048, 0.198, j ? 0.174 : -0.273],
          [s * 0.139, 0.115, j ? 0.143 : -0.338],
          [s * 0.148, 0.012, j ? 0.135 : -0.351],
          [s * 0.15, 0.002, j ? 0.135 : -0.352],
        ],
        [0.075, 0.049, 0.013, 0.003],
        1,
        12,
      )
    const eyeStem = group(h, 'Eye stalk')
    tube(
      eyeStem,
      c,
      [
        [s * 0.069, -0.005, 0],
        [s * 0.187, 0.016, 0],
        [s * 0.31, 0.027, 0],
        [s * 0.379, 0.028, 0.003],
        [s * 0.446, 0.04, 0.007],
      ],
      [0.109, 0.053, 0.026, 0.035, 0.079],
      1,
      17,
    )
    oval(eyeStem, 0xd18939, 0.454 * s, 0.042, 0.011, 0.095)
    eye(eyeStem, 0.454 * s, 0.042, 0.051, 0.087, 0x311a1e, 0.39, -s * 0.35, 0.101)
  }
  oval(h, 0x5a2117, 0, -0.011, 0.161, 0.09, 0.023, 0.016)
  for (let i = -1; i <= 1; i++) claw(h, 0.044 * i, 0.004, 0.174, 0.01, -0.026)
}

const kit = {
  part,
  oval,
  tube,
  loft,
  shape,
  eye,
  claw,
  frill,
  toes,
  surface,
  skin,
  glass,
  shine,
  shimmer,
  blend,
  mix,
  smooth,
  clamp,
  rnd: () => rnd(),
}
export const stock = materials(kit)
export const species = [
  ['01-Coilback', '卷须蜥', 0.52, 0.64, gecko],
  ['02-Orchid', '独眼兰', 0.9, 0, orchid],
  ['03-Sprout', '橘点芽', 0.37, 0.31, sprout],
  ['04-Stalk', '蜜眼兽', 0.43, 0.94, stalk],
  ['05-Patchwork', '拼布鹿', 1.57, 0.24, patchwork],
  ['06-Imp', '咧嘴怪', 1.39, 0.41, imp],
  ['07-Yeti', '蓝茸团', 0.73, -0.12, yeti],
  ['08-Moss', '苔光灵', 0.31, 0.61, moss],
  ['09-Sage', '藤杖长老', 1.21, -0.32, sage],
  ['10-Valentine', '粉绒怪', 1.86, 0.04, valentine],
  ['11-Fish', '薄荷鳍', 0.68, 0.09, fish],
  ...grovekin(kit),
]
// Bake within a named part. Feet are on Y=0, the standard unit is a metre.
export const supply = (i) => creature(i, stock)
export function creature(i, table = species) {
  const [id, name, height, yaw, build] = table[i]
  let seed = 6029 + i
  rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const root = new T.Group()
  root.name = id
  layer = group(root, 'Body')
  build()
  const parts = layer.children.slice()
  const bounds = new T.Box3().setFromObject(layer, true)
  const c = bounds.getCenter(V()),
    factor = height / (bounds.max.y - bounds.min.y)
  let n = 0
  for (const obj of parts) {
    const node = group(root, id + '_' + String(++n).padStart(2, '0') + '_' + obj.name.replaceAll(' ', '_'))
    const buckets = new Map()
    obj.traverse((m) => {
      if (!m.isMesh) return
      const g = m.geometry
      g.applyMatrix4(m.matrixWorld)
      g.translate(-c.x, -bounds.min.y, -c.z)
      g.scale(factor, factor, factor)
      if (!buckets.has(m.material)) buckets.set(m.material, [])
      const a = g.attributes.normal,
        v = V()
      for (let j = 0; j < a.count; j++) {
        v.fromBufferAttribute(a, j)
        if (v.lengthSq() < 0.001) a.setXYZ(j, 0, 1, 0)
      }
      buckets.get(m.material).push(g)
    })
    for (const [mat, geos] of buckets) {
      const m = object(
        node,
        node.name + '_' + node.children.length,
        mergeGeometries(geos),
        mat,
        0,
        0,
        0,
        mat !== shine,
      )
      m.castShadow = mat !== shine
    }
  }
  layer.removeFromParent()
  root.userData = { height, name, yaw }
  return root
}

function patchwork() {
  const g = part('Felt mantle'),
    tangerine = 0xff9455,
    lilac = 0x8069bc,
    butter = 0xffd156,
    peach = 0xfb625a
  const felt = (x, y, z) => {
    const v = sin(x * 728 + cos(539 * y)) * cos(y * 341 - z * 526)
    return 0.931 + v * 0.129
  }
  loft(
    g,
    (x, y, z) =>
      blend(
        blend(tangerine, lilac, 0.44 + sin(y * 15 + x * 13) * 0.51),
        peach,
        0.8 * (1 - smooth(0.79, 1, Math.hypot((x - 0.073) / 0.064, (y - 0.353) / 0.095))),
      ).multiplyScalar(felt(x, y, z)),
    [
      [0.19, 0.126, 0.078],
      [0.211, 0.189, 0.107],
      [0.382, 0.16, 0.136],
      [0.518, 0.152, 0.127],
      [0.686, 0.121, 0.112],
      [0.768, 0.07, 0.074],
      [0.781, 0.01, 0.01],
    ],
    54,
    50,
  )
  const head = part('Peach snout')
  loft(
    head,
    (x, y, z) =>
      blend(
        blend(0xf8894d, 0x914c95, 0.3 - 5 * x),
        0xee5265,
        0.88 * exp(-(x * x + (y - 0.572) ** 2) / 0.004),
      ),
    [
      [0.524, 0.013, 0.009, 0, 0.188],
      [0.547, 0.047, 0.034, 0, 0.194],
      [0.595, 0.057, 0.061, 0, 0.18],
      [0.678, 0.058, 0.052, 0, 0.117],
      [0.737, 0.084, 0.089, 0, 0.077],
      [0.804, 0.078, 0.088, 0, 0.058],
      [0.832, 0.019, 0.027, 0, 0.057],
    ],
  )
  for (let s of sides) {
    const p = part('Padded coat')
    loft(
      p,
      (x, y, z) => {
        let c = C(s < 0 ? tangerine : butter)
        for (const [a, b, w, h, c2] of [
          [-0.097, 0.518, 0.055, 0.112, 0x5689f4],
          [-0.156, 0.302, 0.061, 0.121, 0xebe19a],
          [0.118, 0.248, 0.044, 0.065, peach],
          [0.063, 0.363, 0.059, 0.058, 0x87c793],
          [0.158, 0.496, 0.052, 0.139, tangerine],
          [0.106, 0.694, 0.047, 0.054, 0xec8268],
        ]) {
          c.lerp(C(c2), 1 - smooth(0.92, 1.04, Math.hypot((x - a) / w, (y - b) / h)))
        }
        return c.multiplyScalar(felt(x, y, z))
      },
      [
        [0.19, 0.065, 0.089, 0.106 * s, 0.07],
        [0.205, 0.093, 0.125, 0.101 * s, 0.049],
        [0.353, 0.073, 0.112, 0.103 * s, 0.068],
        [0.592, 0.056, 0.111, 0.098 * s, 0.069],
        [0.731, 0.046, 0.089, 0.089 * s, 0.032],
        [0.777, 0.005, 0.018, 0.069 * s, 0.036],
      ],
      58,
      57,
    )
    const arm = part('Tricolour sleeve')
    tube(
      arm,
      (t) =>
        t < 0.339 ? (s > 0 ? 0xa4d384 : 0x8d82cd) : t < 0.601 ? (s < 0 ? tangerine : butter) : 0x915f97,
      [
        [s * 0.103, 0.619, 0],
        [s * 0.197, 0.514, 0],
        [s * 0.249, 0.393, 0.034],
        [s * 0.251, 0.332, 0.046],
        [s * 0.249, 0.295, 0.037],
        [s * 0.244, 0.279, 0.044],
      ],
      [0.054, 0.068, 0.067, 0.065, 0.042, 0.004],
      1,
      20,
      30,
    )
    const leg = part('Sock')
    tube(
      leg,
      (t) => (t < 0.51 ? (s > 0 ? 0xeb9445 : peach) : s < 0 ? 0xee6750 : lilac),
      [
        [s * 0.06, 0.249, 0],
        [s * 0.061, 0.137, 0.003],
        [s * 0.062, 0.11, 0.005],
        [s * 0.064, 0.029, 0.012],
        [s * 0.063, 0.01, 0.013],
      ],
      [0.039, 0.038, 0.042, 0.04, 0.018],
      1,
      16,
      17,
    )
    oval(leg, 0x392824, 0.102 * s, 0.018, 0.04, 0.05, 0.022, 0.044)
    oval(head, ivory, s * 0.026, 0.793, 0.137, 0.024, 0.032, 0.024)
    oval(head, black, s * 0.026 + 0.005, 0.792, 0.16, 0.0035, 0.005, 0.003)
  }
  oval(g, 0x607dda, 0.068, 0.497, 0.191, 0.024, 0.027, 0.024)
  const sprigs = part('Branching horns')
  for (const s of sides) {
    let x = s * 0.046,
      y = 0.954 - (s < 0 ? 0.065 : 0)
    tube(
      sprigs,
      s < 0 ? 0xf6ad35 : 0xffad46,
      [
        [s * 0.035, 0.777, 0],
        [s * 0.081, 0.838, 0.01],
        [s * (s > 0 ? 0.193 : 0.101), s > 0 ? y - 0.087 : 0.871, s > 0 ? 0 : 0.03],
      ],
      [0.017, 0.011, 0.009],
    )
    if (s < 0) oval(sprigs, butter, -0.101, 0.874, 0.03, 0.038, 0.032, 0.037)
    else {
      fork(sprigs, peach, 0.197, 0.852, 0, 0.044)
      tube(
        sprigs,
        butter,
        [
          [0.129, 0.837, 0],
          [0.131, 0.881, 0],
          [0.158, 0.904, 0],
        ],
        0.01,
      )
      fork(sprigs, peach, 0.158, 0.904, 0, 0.047)
      oval(sprigs, 0xff9151, 0.161, 0.821, 0.042, 0.043, 0.021, 0.025).rotation.z = -0.6
      oval(sprigs, 0x858df5, 0.198, 0.661, -0.038, 0.027)
      tube(
        sprigs,
        tangerine,
        [
          [0.128, 0.609, -0.028],
          [0.157, 0.657, -0.027],
          [0.197, 0.661, -0.038],
        ],
        0.009,
      )
    }
    const x2 = s < 0 ? -0.181 : 0,
      y2 = s < 0 ? 0.884 : 0.963
    const material = (t, a) => blend(0x291c54, 0xf7b1be, 0.54 + 0.53 * cos(41 * t + 4 * a))
    tube(
      sprigs,
      material,
      [
        [0, 0.716, -0.046],
        [x2 * 0.59, 0.838, -0.054],
        [x2, y2, -0.055],
      ],
      0.012,
      1,
      14,
      36,
    )
    for (let i = -1; i <= 1; i++)
      tube(
        sprigs,
        material,
        [
          [x2, y2, -0.055],
          [x2 + i * 0.031, y2 + 0.013, -0.053],
          [x2 + i * 0.058, y2 + 0.049 - abs(i) * 0.035, -0.052],
        ],
        [0.009, 0.011, 0.004],
      )
  }
}
// A curved, recessed mouth plate. Lip lines, teeth and tongue follow the same arc.
function grin(p, w, y, z, h, depth, lip, style) {
  const wide = style === 1
  const point = (x, t, d = 0) => {
    const r = pow(max(0, 1 - abs(x) ** (wide ? 3 : 4)), 0.52)
    const base = y + (wide ? 0.015 : 0.008) * x * x
    return [w * x, base + h * r * t, z - depth * x * x + d]
  }
  const v = [],
    ix = []
  for (let i = 0; i <= 40; i++)
    for (let j = 0; j <= 10; j++) {
      const k = v.length / 3
      v.push(...point(i / 20 - 1, j / 5 - 1))
      if (i && j) ix.push(k - 12, k - 1, k, k - 12, k, k - 11)
    }
  surface(p, v, ix, (x, b) => blend(0x230d1b, 0x6c2437, (y - b) / h))
  for (let s of sides) {
    tube(
      p,
      lip,
      Array.from({ length: 25 }, (_, j) => point(j / 12 - 1, s)),
      wide ? 0.007 : 0.014,
      1,
      9,
      34,
    )
    const count = wide ? 7 : 8
    for (let j = 0; j < count; j++) {
      const u = (j / (count - 1) - 0.5) * 1.68
      const [a, b, c] = point(u, s * 0.872, 0.003)
      const big = !wide && s < 0 && (j === 0 || j === count - 1)
      if (big) claw(p, a, b - 0.009, c + 0.004, 0.019, 0.068)
      else {
        const r = w / (count + (wide ? 0.87 : 0.15))
        const m = oval(
          p,
          ivory,
          a,
          b - s * 0.003,
          c + 0.003,
          r * 0.974,
          h * (wide ? 0.231 : 0.245) * (0.97 + 0.11 * cos(j * 4)),
          0.011,
          18,
        )
        const v = m.geometry.attributes.position
        for (let k = 0; k < v.count; k++)
          for (let q = 0; q < 3; q++) {
            const x = v.getComponent(k, q)
            v.setComponent(k, q, Math.sign(x) * pow(abs(x), wide ? 0.73 : 0.449))
          }
        m.geometry.computeVertexNormals()
        m.rotation.y = Math.atan2(2 * depth * u, w)
      }
    }
  }
  if (wide) {
    oval(p, 0x9d3b43, 0, y - h * 0.48, z + 0.004, w * 0.72, 0.05, 0.013, 24)
    const tongue = oval(p, 0xfe8549, 0.037, y - 0.016, z + 0.041, w * 0.801, 0.041, 0.053, 26)
    tongue.rotation.z = 0.23
  } else oval(p, 0xe87588, 0, y - h * 0.47, z + 0.003, w * 0.55, 0.018, 0.007)
}
function imp() {
  const c = 0xf16764,
    b = 0xa13767
  const g = part('Plum belly')
  loft(
    g,
    (x, y, z) => blend(b, 0xf96e63, smooth(0.042, 0.655, y) + 0.093 * sin(4 * x)),
    [
      [0.047, 0.092, 0.093],
      [0.055, 0.16, 0.118],
      [0.104, 0.191, 0.15],
      [0.235, 0.21, 0.174],
      [0.479, 0.218, 0.166],
      [0.662, 0.198, 0.139],
      [0.755, 0.113, 0.09],
      [0.781, 0.017, 0.02],
    ],
    56,
    46,
  )
  // The darned patch sits on the curved left side of the belly.
  const mend = part('Mended patch')
  const pos = (u, v) => {
    const a = -0.76 + u * 0.412
    return [0.213 * sin(a), 0.212 + 0.104 * v, 0.177 * cos(a)]
  }
  let patch = []
  for (let i = 0; i <= 32; i++) {
    const x = cos((i * pi) / 16),
      y = sin((i * pi) / 16)
    patch.push(pos(x, y))
    if (i < 32 && i % 2 === 0) {
      const p = pos(0.95 * x, 0.95 * y),
        q = pos(x * 1.07, y * 1.07)
      tube(mend, 0x522038, [p, [p[0] - 0.005, p[1] + 0.005, p[2] + 0.01], q], 0.0017, 1, 5, 4)
    }
  }
  tube(mend, 0x812045, patch, 0.0016, 1, 5, 46)
  tube(mend, 0x46152c, [pos(-0.26, 0.064), pos(0.05, -0.01), pos(0.31, 0.17)], [0.0001, 0.006, 0.0001], 1, 6)
  const f = part('Silly grin')
  grin(f, 0.189, 0.508, 0.18, 0.102, 0.076, c, 1)
  for (let s of sides) {
    const h = part('Pointed ear')
    tube(
      h,
      (t) => blend(c, 0xc23952, t),
      [
        [s * 0.14, 0.656, -0.008],
        [s * 0.147 - 0.016, 0.786, 0],
        [s * 0.152 - 0.051, 0.91, 0.007],
        [s * 0.151 - 0.099, 0.972, 0.018],
        [s * 0.151 - 0.104, 0.98, 0.021],
      ],
      [0.055, 0.043, 0.026, 0.009, 0.001],
      1,
      14,
      25,
    )
    const x = s * 0.116
    oval(h, 0xb74953, x, 0.665, 0.109, 0.074, 0.071, 0.059)
    oval(h, 0xfff7d8, x, 0.673, 0.118, 0.069, 0.067, 0.059, 24)
    oval(h, 0x320e17, x + 0.005, 0.681, 0.177, 0.006)
    const arm = part('Clawed hand')
    tube(
      arm,
      (t) => blend(c, 0xbb4065, t),
      [
        [0.181 * s, 0.407, 0.053],
        [0.212 * s, 0.321, 0.082],
        [(s > 0 ? 0.212 : 0.169) * s, 0.274, 0.145],
        [(s > 0 ? 0.21 : 0.128) * s, 0.231, 0.173],
      ],
      [0.044, 0.032, 0.024, 0.014],
    )
    fork(arm, b, (s > 0 ? 0.21 : 0.128) * s, 0.236, 0.175, -0.03)
    const leg = part('Paw')
    oval(leg, b, s * 0.13, 0.057, -0.01, 0.046, 0.06, 0.062)
    toes(leg, b, s * 0.134, 0.009, 0.041, 0.059)
    for (let j = 0; j < 4; j++) {
      const x = s * (0.061 + j * 0.021)
      tube(
        leg,
        0x702148,
        [
          [x, 0.094, 0.132],
          [x + 0.012, 0.107, 0.136],
        ],
        0.0016,
        1,
        4,
        3,
      )
    }
  }
  const tail = part('Hook tail')
  for (let j = 0; j < 3; j++) {
    const x = -0.159 - 0.024 * j,
      y = 0.057 + 0.038 * j
    tube(
      tail,
      b,
      [
        [x, y - 0.031, -0.297],
        [x + 0.016, y - 0.014, -0.302],
        [x + 0.021, y - 0.011, -0.304],
      ],
      [0.013, 0.01, 0.001],
    )
  }
  tube(
    tail,
    b,
    [
      [0, 0.152, -0.117],
      [-0.073, 0.054, -0.222],
      [-0.162, 0.034, -0.294],
      [-0.212, 0.063, -0.296],
      [-0.224, 0.129, -0.293],
      [-0.205, 0.164, -0.288],
    ],
    [0.046, 0.057, 0.039, 0.022, 0.012, 0.001],
  )
  oval(tail, c, -0.021, 0.79, 0, 0.017, 0.034, 0.019).rotation.z = -0.301
}
function pelt(p, center, radii, count, base, len, style = 0) {
  const v = [],
    ix = [],
    col = []
  for (let i = 0; i < count; i++) {
    const y = rnd() * 2 - 1,
      a = rnd() * tau,
      r = sqrt(1 - y * y),
      x = r * sin(a),
      z = r * cos(a)
    if (style === 2 && z > -0.2 && y < 0.73 - 0.47 * x * x && abs(x) > 0.095) continue
    if (style === 2 && z > -0.2 && abs(x) <= 0.095 && y < 0.659) continue
    if (style === 0 && center.x === 0 && z > 0.51 && y > 0.157 && y < 0.76 && abs(x) < 0.66) continue
    if (center.y + radii.y * y < len * 1.21) continue
    if (style === 1 && z > 0.38 && y > 0.279 && y < 0.888 && abs(x) < 0.47) continue
    if (style === 1 && abs(x) > 0.656 && y > 0.327 && y < 0.6) continue
    const origin = V(x, y, z).multiply(radii).add(center),
      d = V(x, y, z)
    if (style === 2) origin.addScaledVector(d, 0.007)
    if (style === 1) origin.addScaledVector(d, 0.002)
    const dir = V(0.13 * sin(a * 6 + 12 * y), -1, 0.061 * sin(y * 16))
    if (y > 0.65) dir.set(-0.54, 0.54, 0.35)
    if (style === 2)
      dir.set(0.22 * sin(5 * a + 9 * y) + x * 0.25, y > 0.946 ? 0.62 : -0.93, 0.09 * cos(a * 4) + 0.31 * z)
    if (style === 1 && y > 0.7) dir.set(-x * 2.1, 0.47 + 0.18 * sin(7 * a), 0.14)
    const side = V(cos(a), 0.14 * sin(a * 6), -sin(a))
    const l = len * (0.58 + 0.59 * rnd()),
      w = (style === 0 ? 0.483 : style === 2 ? 0.05 : 0.037) * l
    const k = v.length / 3
    const c = base(x, y, z).multiplyScalar(0.76 + 0.27 * rnd() + 0.21 * y)
    for (const [u, h, e, g] of [
      [-1, 0, -0.007, 0.71],
      [1, 0, -0.007, 0.79],
      [-0.88, 0.686, 0.007, 0.91],
      [0.88, 0.686, 0.007, 1],
      [0, 1, 0.011, 1.31],
    ]) {
      const q = origin
        .clone()
        .addScaledVector(d, e)
        .addScaledVector(dir, h * l)
        .addScaledVector(side, u * w)
      v.push(...q.toArray())
      col.push(c.clone().multiplyScalar(g))
    }
    ix.push(k, k + 1, k + 3, k, k + 3, k + 2, k + 2, k + 3, k + 4)
  }
  const tuft = surface(p, v, ix, (_, y, z, i) => col[i])
  // Bent normals carry the round body shading across the staggered tufts.
  const { position, normal } = tuft.geometry.attributes,
    d = V(),
    n = V()
  const triangle = V(),
    b = V(),
    c = V()
  for (let i = 0; i < position.count; i += 5) {
    d.fromBufferAttribute(position, i).sub(center).divide(radii).normalize()
    b.fromBufferAttribute(position, i + 1)
    c.fromBufferAttribute(position, i + 3)
    triangle.fromBufferAttribute(position, i)
    const flip = b.sub(triangle).cross(c.sub(triangle)).dot(d) < 0
    if (flip) {
      for (let j = (i / 5) * 9; j < (i / 5 + 1) * 9; j += 3) {
        const idx = tuft.geometry.index.array
        const a = idx[j]
        idx[j] = idx[j + 1]
        idx[j + 1] = a
      }
    }
    for (let j = i; j < i + 5; j++) {
      n.fromBufferAttribute(normal, j)
        .multiplyScalar(flip ? -1 : 1)
        .lerp(d, style === 0 ? 0.86 : 0.69)
        .normalize()
      normal.setXYZ(j, n.x, n.y, n.z)
    }
  }
}
function yeti() {
  const g = part('Tiled blue fur')
  const body = (x, y, z) =>
    blend(0x092c53, 0x22c4e4, 0.33 + 0.23 * z + 0.56 * y + 0.4 * exp(-((y - 0.05) ** 2) / 0.061))
  oval(g, body, 0, 0.405, 0, 0.357, 0.379, 0.285)
  pelt(g, V(0, 0.405, 0), V(0.355, 0.379, 0.284), 703, body, 0.067)
  const face = part('Bashful eyes')
  for (const s of sides) {
    const ear = part('Horn')
    tube(
      ear,
      (t) => blend(0x906d4f, 0xf6c27f, t),
      [
        [s * 0.144, 0.692, 0],
        [s * 0.18, 0.75, 0],
        [s * 0.19, 0.809, 0.016],
      ],
      [0.036, 0.028, 0.001],
    )
    const eyeX = 0.14 * s
    oval(face, 0x105170, eyeX, 0.601, 0.224, 0.062, 0.061, 0.032)
    eye(face, eyeX, 0.6, 0.237, 0.048, 0x24628d, 0.722, -s * 0.22, 0.021)
    const b = oval(face, 0x092e42, eyeX, 0.684 + s * 0.013, 0.198, 0.069, 0.035, 0.039)
    b.rotation.z = s < 0 ? 0.319 : -0.023
    const paw = part('Arm')
    oval(paw, body, s * 0.269, 0.34, -0.013, 0.129, 0.25, 0.193).rotation.z = s * 0.25
    pelt(paw, V(s * 0.274, 0.346, -0.013), V(0.13, 0.243, 0.19), 260, body, 0.051)
    oval(paw, 0x195778, 0.132 * s, 0.073, 0.045, 0.113, 0.084, 0.129)
    toes(paw, 0x206985, 0.135 * s, 0.015, 0.125, 0.065)
    for (let j = 0; j < 3; j++) {
      const x = s * (0.074 + 0.107 * j),
        y = 0.84 - 0.099 * j
      tube(
        ear,
        0x173e52,
        [
          [x * 0.63, y - 0.16, 0],
          [x, y - 0.059, 0],
          [x + 0.011 * s, y, 0],
        ],
        0.0025,
        1,
        5,
      )
      oval(ear, 0xe4542c, x + 0.011 * s, y, 0, 0.009)
    }
  }
  tube(
    face,
    0x123049,
    [
      [-0.039, 0.609, 0.25],
      [-0.02, 0.592, 0.256],
      [0.008, 0.59, 0.256],
      [0.041, 0.614, 0.25],
    ],
    0.003,
  )
  for (let s of sides) claw(face, 0.032 * s, 0.615, 0.259, 0.008, -0.017)
  const tail = part('Spade tail')
  tube(
    tail,
    0x144158,
    [
      [0, 0.149, -0.21],
      [0.144, 0.066, -0.303],
      [0.318, 0.071, -0.342],
      [0.394, 0.123, -0.346],
    ],
    [0.087, 0.067, 0.049, 0.001],
  )
}
function moss() {
  const g = part('Velvet body'),
    c = 0x14203a
  oval(g, (x, y, z) => blend(0x101627, 0x274865, 0.43 + y * 0.5), 0, 0.428, 0, 0.314, 0.378, 0.239)
  oval(g, c, 0, 0.231, 0, 0.293, 0.203, 0.221)
  const h = part('Moss mantle')
  const tone = (x, y, z) => blend(0x416729, 0xb9ea43, 0.53 + y * 0.41 + 0.18 * cos(9 * x))
  pelt(h, V(0, 0.435, -0.012), V(0.321, 0.378, 0.268), 5600, tone, 0.128, 2)
  // Comb the fringe over the brow without hiding the eyes or antlers.
  const strands = [],
    indices = [],
    pigment = []
  for (let j = 0; j < 490; j++) {
    const x = rnd() * 2 - 1,
      len = 0.065 + 0.045 * rnd(),
      y = 0.802 - 0.061 * x * x
    const z = 0.065 + 0.07 * rnd(),
      dx = 0.059 * x,
      w = 0.0018 + rnd() * 0.0029
    const color = tone(x, 0.6 - rnd() * 0.76, 0)
    for (let k = 0; k <= 4; k++) {
      const t = k / 4,
        i = strands.length / 3
      for (const side of sides) {
        strands.push(
          x * 0.185 + dx * t + side * w * (1 - 0.98 * t),
          y - (len + 0.055 * x * x) * t + 0.026 * sin(pi * t),
          z * 0.23 + t * (0.77 * z + 0.069 - 0.038 * x * x),
        )
        pigment.push(color.clone().multiplyScalar(0.67 + 0.47 * t))
      }
      if (k) indices.push(i - 2, i, i + 1, i - 2, i + 1, i - 1)
    }
  }
  surface(h, strands, indices, (x, y, z, i) => pigment[i])
  const mask = part('Sky blue eyes')
  oval(mask, 0x050d19, 0, 0.49, 0.227, 0.04, 0.056, 0.022)
  oval(mask, 0x24b6b4, 0, 0.463, 0.243, 0.019, 0.019, 0.012)
  oval(mask, c, 0, 0.545, 0.257, 0.039, 0.029, 0.031)
  const light = part('Star')
  oval(light, 0x64fcff, 0, 0.341, 0.374, 0.018, 0.018, 0.022, 9, shine)
  for (let s of sides) {
    oval(mask, 0x0c152a, 0.113 * s, 0.607, 0.178, 0.122, 0.146, 0.076)
    eye(mask, 0.103 * s, 0.608, 0.207, 0.095, 0x1e8ff3, 0.73, -s * 0.32, -0.065, 0xceebeb)
    const paw = part('Cupped hands')
    tube(
      paw,
      (t, a) => blend(c, 0x31455a, t),
      [
        [0.232 * s, 0.416, 0.018],
        [0.259 * s, 0.281, 0.111],
        [0.146 * s, 0.254, 0.249],
        [0.032 * s, 0.317, 0.334],
      ],
      [0.072, 0.09, 0.082, 0.031],
      1,
      14,
    )
    oval(paw, 0x233a53, 0.041 * s, 0.316, 0.334, 0.047, 0.047, 0.039)
    oval(paw, c, 0.156 * s, 0.088, 0, 0.098, 0.101, 0.104)
    toes(paw, c, 0.157 * s, 0.021, 0.046, 0.059, 0x384963)
    tube(
      h,
      0x835438,
      [
        [s * 0.155, 0.733, 0],
        [s * 0.209, 0.794, 0.009],
        [s * 0.243, 0.853, 0],
      ],
      [0.028, 0.015, 0.002],
    )
    fork(h, 0x825538, 0.192 * s, 0.778, 0, 0.059)
    tube(
      h,
      0x694532,
      [
        [s * 0.156, 0.764, 0.013],
        [s * 0.198, 0.804, 0.036],
        [s * 0.241, 0.81, 0.049],
        [s * 0.26, 0.838, 0.058],
      ],
      [0.013, 0.019, 0.011, 0.003],
    )
    for (let i = 0; i < 6; i++)
      frill(
        h,
        i % 2 ? 0x7cb32e : 0xceef51,
        [s * 0.07, 0.727, 0],
        [s * (0.12 + 0.133 * rnd()), 0.84 + rnd() * 0.134, rnd() * 0.135],
        0.017,
        0.035,
      )
    oval(h, 0x835237, 0.133 * s, 0.506 + s * 0.062, -0.259, 0.051, 0.045, 0.044)
    for (let j = -1; j <= 1; j++)
      frill(
        h,
        0x9962c4,
        [s * 0.133, 0.502 + s * 0.062, -0.29],
        [s * 0.178 + 0.039 * j, 0.434 + s * 0.062, -0.337],
        0.021,
        0.026,
      )
  }
  for (let i = 0; i < 60; i++) {
    const a = rnd() * pi * 1.18 + 1.29,
      y = rnd() * 1.68 - 0.694,
      r = sqrt(1 - y * y)
    oval(
      h,
      0xe6ff67,
      r * sin(a) * 0.337,
      0.43 + 0.398 * y,
      r * cos(a) * 0.277,
      0.003 + 0.006 * rnd(),
      0.009,
      0.006,
      6,
      shine,
    )
  }
  for (let i = 0; i < 132; i++) {
    const x = rnd() * 0.127 - 0.064,
      z = 0.285 + rnd() * 0.113
    frill(
      h,
      tone(x * 8, rnd(), -1),
      [x, 0.145, -z],
      [x * 0.23, 0.121 + rnd() * 0.05, -z - 0.164],
      0.005,
      -0.051,
    )
  }
  tube(
    h,
    (t) => blend(c, 0x83b34b, t),
    [
      [0, 0.174, -0.151],
      [0, 0.09, -0.32],
      [0, 0.085, -0.472],
      [0, 0.144, -0.548],
    ],
    [0.119, 0.077, 0.034, 0.001],
  )
}

function sage() {
  const g = part('Lime belly'),
    c = 0x87ad41,
    h = part('Crooked horns')
  loft(
    g,
    (x, y, z) =>
      blend(0x689138, 0xe7ef84, exp(-((x * x + (y - 0.287) ** 2) / 0.025)) * smooth(0.013, 0.13, z)),
    [
      [0.125, 0.049, 0.074],
      [0.146, 0.167, 0.146],
      [0.234, 0.219, 0.169],
      [0.383, 0.199, 0.175],
      [0.515, 0.155, 0.13],
      [0.572, 0.096, 0.091],
      [0.584, 0.014, 0.014],
    ],
    48,
    39,
  )
  const staff = part('Ivy staff')
  const spine = [
    [-0.319, 0, 0.104],
    [-0.359, 0.235, 0.132],
    [-0.434, 0.519, 0.087],
    [-0.354, 0.603, 0.076],
    [-0.419, 0.663, 0.099],
    [-0.477, 0.78, 0.043],
    [-0.39, 0.826, 0.036],
    [-0.322, 0.815, 0.056],
    [-0.312, 0.779, 0.071],
  ]
  tube(
    staff,
    (t, a) => blend(0x52382e, 0xce9874, 0.45 + 0.43 * cos(5 * a + 8 * t)),
    spine,
    [0.008, 0.021, 0.026, 0.027, 0.028, 0.048, 0.035, 0.034, 0.028],
    1,
    14,
    50,
  )
  tube(
    staff,
    0x579337,
    [
      [-0.343, 0.817, 0.045],
      [-0.284, 0.822, 0.036],
      [-0.25, 0.866, 0.04],
    ],
    [0.004, 0.002, 0.001],
    1,
    6,
  )
  const vine = []
  const curve = new T.CatmullRomCurve3(spine.map((x) => V(...x)))
  for (let j = 0; j <= 80; j++) {
    const t = 0.25 + (j * 0.75) / 80,
      point = curve.getPoint(t)
    const v = point.clone().add(V(0.048 * cos(t * 55), 0.027 * sin(t * 55), 0.036 * sin(t * 55)))
    vine.push(v.toArray())
    if (j % 4 === 0)
      frill(
        staff,
        j % 8 ? 0xa9d134 : 0x539038,
        v.toArray(),
        v
          .clone()
          .add(V(0.044 * cos(j), 0.024, 0.029))
          .toArray(),
        0.011,
      )
  }
  tube(staff, 0x6b812c, vine, 0.002, 1, 5, 130)
  for (let s of sides) {
    const x = 0.041 * s
    oval(g, 0x678132, x, 0.495, 0.143, 0.039, 0.046, 0.021)
    eye(g, x, 0.498, 0.151, 0.027, 0x282312, 0.43, -0.19, 0.4)
    tube(
      g,
      0x483221,
      [
        [0.008 * s, 0.565, 0.131],
        [0.038 * s, 0.542, 0.157],
        [0.092 * s, 0.529, 0.143],
      ],
      [0.009, 0.01, 0.004],
    )
    const leg = part('Stumpy leg')
    tube(
      leg,
      c,
      [
        [s * 0.109, 0.212, 0],
        [s * 0.113, 0.067, 0],
        [s * 0.134, 0.02, 0.045],
        [s * 0.179, 0.018, 0.082],
      ],
      [0.05, 0.042, 0.046, 0.022],
      1,
      14,
    )
    toes(leg, 0x90ab48, s * 0.15, 0.019, 0.072, 0.052, 0x646174)
    const pts = [
      [s * 0.11, 0.512, 0],
      [s * 0.213, 0.568, 0.012],
      [s * 0.269, 0.523, 0.015],
      [s * 0.303, 0.537, 0.022],
      [s * 0.294, 0.591, 0.051],
      [s * 0.263, 0.6, 0.063],
      [s * 0.258, 0.578, 0.062],
    ]
    tube(
      h,
      (t, a) => blend(0x90796c, 0xf3ecd7, 0.65 + 0.26 * sin(t * 71)),
      pts,
      [0.054, 0.043, 0.033, 0.029, 0.021, 0.017, 0.001],
      1,
      15,
      54,
    )
    oval(staff, 0xffdf35, -0.25 + 0.019 * s, 0.883, 0.04, 0.021, 0.049, 0.008, 15, shimmer).rotation.z =
      -s * 0.48
    oval(staff, 0xffad22, -0.25 + 0.028 * s, 0.872, 0.052, 0.013, 0.03, 0.007, 12, shimmer).rotation.z =
      -s * 1.02
    tube(
      staff,
      0x412e34,
      [
        [-0.25, 0.879, 0.049],
        [-0.25 + 0.012 * s, 0.91, 0.058],
        [-0.25 + 0.024 * s, 0.916, 0.064],
      ],
      [0.0016, 0.001, 0.0004],
      1,
      5,
    )
  }
  tube(
    g,
    0xa6cb5b,
    [
      [-0.108, 0.405, 0.142],
      [-0.046, 0.435, 0.183],
      [0.053, 0.432, 0.181],
      [0.101, 0.423, 0.139],
    ],
    [0.006, 0.024, 0.019, 0.003],
  )
  for (let s of sides) claw(g, 0.074 * s, 0.424, 0.174, 0.011, 0.022)
  for (let i = 0; i < 13; i++) {
    const z = 0.04 * sin(i * 2.4),
      x = 0.076 * cos(i * 2.4)
    tube(
      h,
      (t, a) => blend(0x066147, 0x4ab975, 0.4 + 0.18 * sin(a * 6) + 0.25 * cos(t * 14 + i)),
      [
        [x * 0.75, 0.521, z],
        [0.134 + x, 0.635, z - 0.043],
        [0.138 + x, 0.715, z - 0.066],
        [0.042 + x * 0.56, 0.787, z - 0.077],
        [0.039 + x * 0.19, 0.855, z - 0.081],
        [0.111, 0.887, -0.095],
        [0.106, 0.911, -0.087],
      ],
      [0.055, 0.043, 0.038, 0.026, 0.014, 0.006, 0.0004],
      1,
      8,
      31,
    )
  }
  for (let j = 0; j < 11; j++) {
    const angle = 1.09 + j * 0.271,
      y = 0.276 + 0.121 * sin(j * 11.3)
    const sz = 0.008 + 0.009 * rnd()
    oval(g, 0x668631, (0.209 - 0.104 * (y - 0.28)) * sin(angle), y, 0.17 * cos(angle), sz, sz * 1.1, sz)
  }
  const arms = part('Stone fists')
  for (let s of sides) {
    const end = s < 0 ? [-0.35, 0.213, 0.125] : [0.216, 0.094, 0.061]
    tube(
      arms,
      c,
      [
        [s * 0.151, 0.406, 0],
        [0.196 * s, 0.28, 0.02],
        s < 0 ? [-0.236, 0.182, 0.084] : [0.213, 0.154, 0.046],
        end,
      ],
      [0.053, 0.049, 0.04, 0.043],
    )
    oval(arms, 0x634a69, ...end, 0.053, 0.051, 0.051)
    for (let i = -1; i <= 1; i++)
      oval(arms, 0x795976, end[0] + i * 0.023, end[1] - 0.009, end[2] + 0.024, 0.02, 0.034, 0.026)
    for (let i = 0; i < 11; i++) {
      const y = 0.241 + 0.173 * rnd()
      oval(arms, 0x75943a, s * (0.174 + 0.029 * rnd()), y, 0.063, 0.008 + rnd() * 0.01)
    }
  }
}
// Grow a tapered coat directly on the bent upper arm, including the elbow.
function sleeveHair(parent, arm, tone) {
  const v = [],
    ix = [],
    colors = [],
    mesh = arm.geometry.attributes
  const P = (i) => V().fromBufferAttribute(mesh.position, i)
  const N = (i) => V().fromBufferAttribute(mesh.normal, i)
  for (let j = 0; j < 3300; j++) {
    const row = 2 + Math.floor(rnd() * 30),
      col = Math.floor(rnd() * 19),
      u = rnd(),
      t = rnd()
    const a = row * 19 + col,
      b = row * 19 + ((col + 1) % 19)
    const sample = (f) =>
      f(a)
        .lerp(f(b), u)
        .lerp(f(a + 19).lerp(f(b + 19), u), t)
    const p = sample(P),
      n = sample(N).normalize()
    const dir = P(a + 19)
      .sub(P(a))
      .normalize()
      .multiplyScalar(0.43)
      .addScaledVector(n, 0.66)
    dir.y -= 0.37 + rnd() * 0.42
    dir.normalize()
    const left = dir
      .clone()
      .cross(n)
      .normalize()
      .multiplyScalar(0.0007 + rnd() * 0.0017)
    const tip = p.clone().addScaledVector(dir, 0.017 + 0.035 * rnd())
    const c = tone(p.x, p.y - 0.65, p.z).multiplyScalar(0.73 + 0.49 * rnd() + 0.16 * n.y)
    const k = v.length / 3
    p.addScaledVector(n, -0.0013)
    v.push(...p.clone().sub(left).toArray(), ...p.clone().add(left).toArray(), ...tip.toArray())
    ix.push(k, k + 1, k + 2)
    colors.push(c, c, c.clone().multiplyScalar(1.45))
  }
  surface(parent, v, ix, (x, y, z, i) => colors[i])
}
function valentine() {
  const g = part('Pink fleece'),
    c = 0xcf215a
  const tone = (x, y, z) => blend(0xab1043, 0xf86389, 0.52 + 0.32 * y + 0.12 * sin(x * 7))
  oval(g, tone, 0, 0.462, 0, 0.347, 0.35, 0.248, 42)
  pelt(g, V(0, 0.461, 0), V(0.35, 0.356, 0.251), 11500, tone, 0.048, 1)
  const face = part('Toothy smile')
  for (let s of sides) {
    tube(
      face,
      (t) => blend(0xe07a34, 0xffba82, t),
      [
        [0.174 * s, 0.693, 0],
        [s * 0.211, 0.738, 0.02],
        [0.216 * s, 0.812, 0.03],
        [0.235 * s, 0.787, 0.027],
      ],
      [0.024, 0.017, 0.009, 0.0005],
      1,
      11,
    )
    oval(face, 0xbb174c, s * 0.041, 0.774, 0.073, 0.059, 0.049, 0.044)
    eye(face, s * 0.024, 0.761, 0.137, 0.024, 0x12384c, 0.548, -s * 0.148, -0.18)
    const leg = part('Broad foot')
    oval(leg, 0xb8144a, s * 0.122, 0.104, 0, 0.071, 0.097, 0.071)
    toes(leg, 0xd78150, s * 0.122, 0.035, 0.053, 0.083, 0x352535)
    const arm = part('Fuzzy arm')
    const sleeve = tube(
      arm,
      (t, a) => blend(0xb60643, 0xea3067, 0.4 + 0.14 * sin(7 * a)),
      [
        [s * 0.248, 0.607, 0],
        [s * 0.343, 0.551, 0.028],
        [s * 0.361, 0.467, 0.165],
        [s * 0.29, 0.459, 0.304],
        [s * 0.173, 0.481, 0.352],
      ],
      [0.086, 0.095, 0.101, 0.084, 0.063],
      1,
      19,
      33,
    )
    sleeveHair(arm, sleeve, tone)
    const hand = part('Heart fingers')
    oval(hand, 0xe88961, 0.134 * s, 0.476, 0.356, 0.061, 0.056, 0.047)
    const flesh = (t, a) => blend(0xc66249, 0xf7af80, 0.54 + 0.44 * sin(a))
    tube(
      hand,
      flesh,
      [
        [s * 0.132, 0.455, 0.373],
        [s * 0.073, 0.437, 0.398],
        [s * 0.019, 0.401, 0.399],
        [0, 0.385, 0.394],
      ],
      [0.031, 0.023, 0.021, 0.016],
      1,
      13,
    )
    tube(
      hand,
      flesh,
      [
        [s * 0.157, 0.482, 0.379],
        [s * 0.084, 0.545, 0.403],
        [s * 0.036, 0.554, 0.414],
        [s * 0.017, 0.521, 0.416],
        [s * 0.01, 0.506, 0.414],
      ],
      [0.029, 0.027, 0.023, 0.018, 0.009],
      1,
      14,
      24,
    )
    for (let j = 0; j < 2; j++)
      tube(
        hand,
        flesh,
        [
          [s * 0.136, 0.492, 0.366 - 0.022 * j],
          [s * 0.067, 0.552, 0.386 - 0.022 * j],
          [s * 0.012, 0.525, 0.382 - 0.022 * j],
        ],
        [0.023, 0.021, 0.013],
      )
  }
  grin(face, 0.166, 0.669, 0.23, 0.073, 0.037, 0xff8093, 2)
}
function fish() {
  const g = part('Mint globe'),
    mint = 0x4ebe96
  oval(
    g,
    (x, y, z) =>
      blend(0x168885, 0xb7ff7d, 0.23 + 0.76 * max(z, 0) ** 2 + 0.21 * y + 0.058 * cos(15 * x) * cos(10 * y)),
    0,
    0.406,
    0,
    0.256,
    0.282,
    0.204,
    44,
  )
  const face = part('Coral lips')
  oval(face, 0x672a34, 0, 0.54, 0.163, 0.163, 0.018, 0.045)
  for (let upper of sides) {
    const pts = Array.from({ length: 23 }, (_, j) => {
      const u = j / 11 - 1
      return [
        0.213 * u,
        0.54 - 0.052 * u * u + upper * 0.026 * sqrt(max(0, 1 - u * u)),
        0.212 - 0.113 * u * u,
      ]
    })
    tube(
      face,
      (t, a) => blend(0xce4925, 0xf68953, 0.4 + 0.22 * sin(a)),
      pts,
      pts.map((p, i) => 0.005 + 0.025 * sin((pi * i) / 22) ** 0.46),
      1,
      13,
      42,
      glass,
    )
  }
  for (let x of [-0.122, -0.093, 0.095]) claw(face, x, 0.538, 0.228 - 1.94 * x * x, 0.016, 0.029)
  for (let s of sides) {
    const r = s < 0 ? 0.038 : 0.052
    oval(face, 0x378e75, s * 0.044, 0.65, 0.119, r * 1.2)
    eye(face, s * 0.044, 0.65, 0.145, r, 0x281820, 0.179, -s * 0.337, 0.02)
    const fin = part('Fin')
    const pt = (t, u) => {
      const arch = sin(t * pi)
      return [
        s * (0.136 + t * (0.165 - 0.018 * sin(u * pi) ** 2)),
        0.564 + 0.042 * t + 0.033 * arch + (0.022 + 0.044 * t + 0.021 * arch) * u,
        -0.033 * t + 0.017 * cos(u * tau) * t,
      ]
    }
    const v = [],
      ix = []
    for (let j = 0; j <= 20; j++)
      for (let k = 0; k <= 24; k++) {
        const n = v.length / 3
        v.push(...pt(j / 20, k / 12 - 1))
        if (j && k) ix.push(n - 26, n - 25, n, n - 26, n, n - 1)
      }
    surface(fin, v, ix, (x, y, z) => blend(0x62bc77, 0xeeeb69, sin((abs(x) - 0.126) * 16) * 0.87 + 0.13))
    for (let j = -1; j <= 1; j++) {
      tube(
        fin,
        0x83c979,
        [pt(0, j), pt(0.32, j), pt(0.68, j), pt(1, j)],
        [0.004, 0.006, 0.005, 0.0007],
        1,
        6,
        16,
      )
    }
    const limb = part('Long flipper')
    tube(
      limb,
      (t) => blend(0x128479, 0xdadd31, t * t),
      [
        [0.228 * s, 0.43, 0],
        [0.277 * s, 0.273, 0.009],
        [s * 0.289, 0.157, 0.036],
        [s * 0.27, 0.073, 0.058],
        [s * 0.211, 0.045, 0.069],
        [s * 0.161, 0.042, 0.069],
      ],
      [0.017, 0.014, 0.024, 0.044, 0.023, 0.001],
      0.81,
      13,
      24,
    )
    tube(
      limb,
      mint,
      [
        [s * 0.038, 0.158, 0],
        [s * 0.032, 0.068, 0],
        [s * 0.054, 0.023, 0.047],
      ],
      [0.037, 0.03, 0.032],
    )
    toes(limb, 0x70df96, s * 0.056, 0.014, 0.062, 0.052)
    tube(
      face,
      (t) => blend(0x73cb7a, 0x9f482c, t),
      [
        [s * 0.009, 0.666, 0.024],
        [s * 0.015, 0.818, 0.012],
        [s * 0.049, 0.895 + 0.038 * s, 0.01],
        [s * 0.103, 0.91 + 0.04 * s, 0],
        [s * 0.136, 0.89 + 0.04 * s, 0],
      ],
      [0.009, 0.007, 0.009, 0.004, 0.0002],
    )
  }
}
