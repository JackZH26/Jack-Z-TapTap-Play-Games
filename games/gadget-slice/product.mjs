import * as T from './three.mjs'

import { catalog } from './catalog.js'

const TAU = 2 * Math.PI,
  V = T.Vector3,
  cs = Math.cos,
  sn = Math.sin

const metal = (name, color, roughness = 0.3, metalness = 0, opt = {}) =>
  Object.assign(
    new T.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      ...opt,
    }),
    {
      name,
    },
  )

const plastic = (name, color, roughness = 0.21, cc = 0.38) =>
  Object.assign(
    new T.MeshPhysicalMaterial({
      color,
      roughness,
      clearcoat: cc,
      clearcoatRoughness: 0.14,
    }),
    {
      name,
    },
  )

export const M = {
  shell: plastic('01 • Porcelain cream', 0xffe6d2, 0.19),
  warm: metal('02 • Moulding', 0xd1ad89, 0.46),
  seam: metal('03 • Warm reveals', 0x674838, 0.52),
  bone: metal('04 • Cut ABS', 0xffebcf, 0.46),
  red: plastic('05 • Vermilion lacquer', 0xd71c29, 0.17, 0.68),
  redB: metal('06 • Turned ruby', 0x970f19, 0.23),
  rim: plastic('07 • Seafoam enamel', 0x93deda, 0.19),
  seal: metal('08 • Mint silicone', 0x86bea3, 0.44),
  deep: metal('09 • Gasket shade', 0x324a40, 0.62),
  black: metal('10 • Black rubber', 0x19161c, 0.46),
  shadow: metal('11 • Inner well', 0x382c29, 0.64),
  steel: metal('12 • Brushed inox', 0xa9a4a3, 0.315, 0.84),
  bright: metal('13 • Edge chrome', 0xd3d0ca, 0.18, 0.88),
  glass: plastic('14 • Smoked crystal', 0x242025, 0.139, 0.78),
  glassedge: metal('15 • Obsidian edge', 0x342931, 0.15, 0.52),
  navy: metal('16 • Midnight PCB', 0x242849, 0.46, 0.13),
  pad: metal('17 • Gold contact', 0xf9b557, 0.26, 0.68),
  chip: metal('18 • Graphite IC', 0x332f34, 0.55),
  trace: metal('19 • Track', 0x4b4a70, 0.3, 0.47),
  copper: metal('20 • Wound copper', 0xee772c, 0.245, 0.78),
  varnish: metal('21 • Coil core', 0x73270d, 0.33, 0.68),
  blue: metal('22 • Harness / blue', 0x396abd),
  yellow: metal('23 • Harness / citrus', 0xffab12),
  green: metal('24 • Harness / teal', 0x188575),
  foot: metal('25 • Feet', 0xae7d5a, 0.59),
  cutmetal: metal('26 • Polished cut', 0xeed7ba, 0.26, 0.7),
  ice: metal('27 • Glass section', 0x675b58, 0.13, 0.42),
}

const {
  shell,
  warm,
  seam,
  bone,
  red,
  redB,
  rim,
  seal,
  deep,
  black,
  shadow,
  steel,
  bright,
  glass,
  glassedge,
  navy,
  pad,
  chip,
  trace,
  copper,
  varnish,
  blue,
  yellow,
  green,
  foot,
  cutmetal,
  ice,
} = M

export const O = [-0.029, 0.048]

let geometries = []

let label = 'Cabinet',
  section = 'outer',
  serial = 0

function put(g, m, x = 0, y = 0, z = 0, cut = m) {
  ;(x || y || z) && g.translate(x, y, z)
  g.attributes.normal || g.computeVertexNormals()
  g.computeBoundingBox()
  const trim =
    'body' === section && [shell, milk, lilac, peach, lemon, rim, pink, sky, red, panel, glass, black].includes(m)
  geometries.push({
    g,
    m,
    cut,
    label,
    section,
    trim,
    id: serial++,
  })
  return g
}

function geom(p, idx, normal) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setIndex(idx)
  normal && g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  return g
}

function loft(loops, cycle = !0) {
  const p = [],
    idx = [],
    n = loops[0].length,
    K = loops.length
  for (let row of loops) {
    for (let v of row) {
      p.push(...v)
    }
  }
  for (let i = 0; i < K - (cycle ? 0 : 1); i++) {
    for (let j = 0; j < n; j++) {
      let a = i * n + j,
        b = i * n + ((j + 1) % n),
        c = (a + n) % (K * n),
        d = (b + n) % (K * n)
      idx.push(a, b, c, b, d, c)
    }
  }
  return geom(p, idx)
}

function rounded(w, h, r, z, N = 12, L = 12) {
  const p = []
  for (let j = 0; j < 4; j++) {
    let x = 0 == j || 3 == j ? w - r : r - w,
      y = j < 2 ? h - r : r - h
    for (let k = 0; k < N; k++) {
      let a = ((j + k / N) * TAU) / 4
      p.push([x + r * cs(a), y + r * sn(a), z])
    }
    let a = ((j + 1) * TAU) / 4
    for (let k = 0; k < L; k++) {
      let t = 1 - (2 * k) / L
      p.push([x * (j % 2 ? 1 : t) + r * cs(a), y * (j % 2 ? t : 1) + r * sn(a), z])
    }
  }
  return p
}

function circle(r, z, N = 128, x = 0, y = 0) {
  return Array.from(
    {
      length: N,
    },
    (_, i) => [x + r * cs((i / N) * TAU), y + r * sn((i / N) * TAU), z],
  )
}

function turn(m, x, y, profile, cut = m, N = 128) {
  return put(loft(profile.map(([r, z]) => circle(r, z, N))), m, x, y, 0, cut)
}

function band(m, x, y, r, R, a, b, e = 0.002, N = 128, cut = m) {
  e = Math.min(e, 0.38 * (R - r), 0.38 * (b - a))
  return turn(
    m,
    x,
    y,
    [
      [R - e, a],
      [R, a + e],
      [R, b - e],
      [R - e, b],
      [r + e, b],
      [r, b - e],
      [r, a + e],
      [r + e, a],
    ],
    cut,
    N,
  )
}

function disc(m, x, y, r, a, b, e = 0.002, N = 64, cut = m) {
  const g = new T.CylinderGeometry(r, r, b - a, N).rotateX(Math.PI / 2)
  return put(g, m, x, y, (b + a) / 2, cut)
}

function box(m, x, y, z, w, h, d, angle = 0, cut = m) {
  return put(new T.BoxGeometry(w, h, d).rotateZ(angle), m, x, y, z, cut)
}

function tile(m, x, y, z, w, h, d, r, bevel = 0.002, angle = 0, cut = m) {
  const outer = (f, Z) => rounded(w / 2 - f, h / 2 - f, r - f, Z, 4, 1)
  const g = loft(
    [
      outer(bevel, 0.5 * -d),
      outer(0, 0.5 * -d + bevel),
      outer(0, 0.5 * d - bevel),
      outer(bevel, 0.5 * d),
      outer(bevel + 0.0001, 0.5 * d),
    ],
    !1,
  )
  const p = g.attributes.position.array,
    idx = Array.from(g.index.array),
    l = p.length / 15
  for (let j = 1; j < l - 1; j++) {
    idx.push(0, j + 1, j, 4 * l, 4 * l + j, 4 * l + j + 1)
  }
  g.setIndex(idx)
  g.rotateZ(angle)
  return put(g, m, x, y, z, cut)
}

function wire(m, points, r, N = 24, k = 10, cut = copper) {
  const path = new T.CatmullRomCurve3(points.map((p) => new V(...p)))
  const g = new T.TubeGeometry(path, N, r, k, !1),
    idx = Array.from(g.index.array),
    a = N * (k + 1)
  for (let j = 1; j < k - 1; j++) {
    idx.push(0, j + 1, j, a, a + j, a + j + 1)
  }
  g.setIndex(idx)
  return put(g, m, 0, 0, 0, cut)
}

const [X, Y] = O

function casing() {
  const profiles = []
  for (let j = 0; j <= 12; j++) {
    let a = ((j / 12 - 1) * TAU) / 4
    profiles.push([0.91 + 0.14 * cs(a), 1.01 + 0.14 * cs(a), 0.215 + 0.14 * cs(a), 0.14 * sn(a) - 0.71])
  }
  profiles.push([1.05, 1.15, 0.355, 0.399])
  for (let j = 0; j <= 12; j++) {
    let a = ((j / 12) * TAU) / 4
    profiles.push([0.86 + 0.19 * cs(a), 0.96 + 0.19 * cs(a), 0.165 + 0.19 * cs(a), 0.4 + 0.19 * sn(a)])
  }
  const R = (w, h, r, z) => rounded(w, h, r, z, 24, 24),
    front = R(0.86, 0.96, 0.165, 0.59)
  const inner = (r, z) =>
    front.map(([x, y]) => {
      let a = Math.atan2(y - Y, x - X)
      return [X + r * cs(a), Y + r * sn(a), z]
    })
  const loops = profiles.map((p) => R(...p))
  loops.push(
    inner(0.826, 0.59),
    inner(0.813, 0.59),
    inner(0.808, 0.585),
    inner(0.808, 0.551),
    inner(0.815, 0.545),
    inner(0.826, 0.545),
    R(0.86, 0.96, 0.165, 0.545),
  )
  for (let j = 12; j >= 0; j--) {
    let a = ((j / 12) * TAU) / 4
    loops.push(R(0.86 + 0.145 * cs(a), 0.96 + 0.145 * cs(a), 0.165 + 0.145 * cs(a), 0.4 + 0.145 * sn(a)))
  }
  loops.push(R(1.005, 1.105, 0.31, -0.71), R(1.005, 1.105, 0.31, -0.712))
  for (let j = 1; j <= 12; j++) {
    let a = ((-j / 12) * TAU) / 4
    loops.push(R(0.91 + 0.095 * cs(a), 1.01 + 0.095 * cs(a), 0.215 + 0.095 * cs(a), 0.095 * sn(a) - 0.71))
  }
  put(loft(loops), shell, 0, 0, 0, bone)
  label = 'Rear lid'
  tile(shell, 0, 0, -0.829, 1.84, 2.04, 0.045, 0.228, 0.012, 0, bone)
  tile(seam, 0, 0, -0.854, 1.56, 1.78, 0.009, 0.21, 0.002)
  tile(shell, 0, 0, -0.86, 1.548, 1.77, 0.015, 0.203, 0.005)
  for (let s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      tile(seam, 0.45 * s, 0.038 * i - 0.136, -0.87, 0.296, 0.016, 0.008, 0.007, 0.001)
    }
  }
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      disc(bright, 0.655 * s, 0.765 * t, 0.025, -0.876, -0.863, 0.002, 20)
      box(seam, 0.655 * s, 0.765 * t, -0.876, 0.03, 0.004, 0.002, 0.58)
    }
  }
  label = 'Aperture'
  section = 'art'
  put(
    loft([
      R(0.934, 1.032, 0.22, -0.843),
      R(0.934, 1.032, 0.22, -0.81),
      circle(0.535, -0.81, 192, X, Y),
      circle(0.535, -0.843, 192, X, Y),
    ]),
    warm,
    0,
    0,
    0,
    bone,
  )
  section = 'outer'
  label = 'Access hatch'
  tile(seam, 0.656, -0.822, 0.591, 0.404, 0.295, 0.009, 0.093, 0.002)
  tile(shell, 0.656, -0.822, 0.594, 0.396, 0.287, 0.013, 0.09, 0.004, 0, bone)
  label = 'Feet'
  for (let x of [-0.721, 0.721]) {
    for (let z of [-0.52, 0.295]) {
      put(new T.CylinderGeometry(0.118, 0.104, 0.055, 48), foot, x, -1.169, z)
      put(new T.CylinderGeometry(0.104, 0.096, 0.014, 48), seam, x, -1.203, z)
    }
  }
  label = 'Dial'
  const startDial = geometries.length
  const x = 0.718,
    y = 0.873
  disc(seam, x, y, 0.182, 0.577, 0.598)
  band(bright, x, y, 0.133, 0.177, 0.583, 0.621, 0.008, 96, cutmetal)
  disc(black, x, y, 0.152, 0.598, 0.625)
  disc(redB, x, y, 0.144, 0.617, 0.738, 0.001, 96)
  turn(
    red,
    x,
    y,
    [
      [0.142, 0.621],
      [0.149, 0.629],
      [0.15, 0.736],
      [0.149, 0.746],
      [0.146, 0.754],
      [0.141, 0.76],
      [0.133, 0.764],
      [0.125, 0.765],
      [0.121, 0.764],
      [0.121, 0.734],
      [0.132, 0.73],
      [0.132, 0.621],
    ],
    redB,
    96,
  )
  disc(red, x, y, 0.125, 0.739, 0.764, 0.001, 96, redB)
  for (let k = startDial; k < geometries.length; k++) {
    let g = geometries[k].g
    g.translate(-x, -y, -0.581)
    g.scale(0.95, 0.95, 1.38)
    g.translate(0.693, 0.879, 0.581)
    g.computeBoundingBox()
  }
  label = 'Door trim'
  band(seam, X, Y, 0.783, 0.832, 0.575, 0.599, 0.004, 192)
  band(rim, X, Y, 0.77, 0.826, 0.587, 0.641, 0.012, 192, bone)
  band(deep, X, Y, 0.758, 0.781, 0.605, 0.646, 0.005, 192)
  band(bright, X, Y, 0.747, 0.766, 0.62, 0.652, 0.004, 192, cutmetal)
  label = 'Glass'
  turn(
    glass,
    X,
    Y,
    [
      [0.742, 0.601],
      [0.754, 0.63],
      [0.754, 0.659],
      [0.749, 0.68],
      [0.736, 0.702],
      [0.709, 0.728],
      [0.68, 0.753],
      [0.63, 0.783],
      [0.568, 0.812],
      [0.515, 0.829],
      [0.432, 0.851],
      [0.325, 0.872],
      [0.19, 0.891],
      [0.00001, 0.898],
      [0.00001, 0.87],
      [0.19, 0.863],
      [0.325, 0.844],
      [0.432, 0.823],
      [0.51, 0.801],
      [0.56, 0.784],
      [0.627, 0.755],
      [0.68, 0.725],
      [0.705, 0.688],
      [0.721, 0.658],
      [0.724, 0.61],
    ],
    ice,
    192,
  )
  band(glassedge, X, Y, 0.736, 0.755, 0.593, 0.644, 0.004, 192, ice)
}

function basket() {
  section = 'liner'
  label = 'Seal'
  band(shadow, X, Y, 0.64, 0.676, -0.649, 0.51, 0.009, 176)
  band(bright, X, Y, 0.637, 0.694, 0.495, 0.565, 0.009, 160, cutmetal)
  band(deep, X, Y, 0.55, 0.666, 0.501, 0.584, 0.012, 176)
  turn(
    seal,
    X,
    Y,
    [
      [0.648, 0.552],
      [0.655, 0.561],
      [0.656, 0.573],
      [0.647, 0.603],
      [0.63, 0.616],
      [0.586, 0.626],
      [0.579, 0.625],
      [0.568, 0.614],
      [0.566, 0.589],
      [0.572, 0.553],
    ],
    seal,
    176,
  )
  band(bright, X, Y, 0.536, 0.573, 0.545, 0.61, 0.008, 176, cutmetal)
  band(steel, X, Y, 0.523, 0.562, 0.484, 0.6, 0.005, 176, cutmetal)
  band(bright, X, Y, 0.511, 0.536, 0.491, 0.572, 0.006, 176, cutmetal)
  label = 'Porthole'
  band(black, X, Y, 0.532, 0.55, -0.686, 0.481, 0.005, 144)
  section = 'barrel'
  label = 'Drum'
  const R = 0.508,
    D = 0.012,
    z0 = -0.568,
    step = TAU / 48,
    dz = 1.053 / 14
  const p = [],
    idx = [],
    norm = []
  function vertex(a, z, r, s, t = 0, az = 0) {
    let x = cs(a),
      y = sn(a)
    p.push(X + r * x, Y + r * y, z)
    norm.push(x * s - y * t, y * s + x * t, az)
    return p.length / 3 - 1
  }
  function quad(a, b, c, d, reverse) {
    reverse ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d)
  }
  for (let j = 0; j < 14; j++) {
    for (let i = 0; i < 48; i++) {
      let A = step * i,
        Z = z0 + j * dz
      const holes = []
      for (let k = 0; k < 10; k++) {
        let f = (k * TAU) / 10
        holes.push([A + 0.5 * step + (0.0185 * cs(f)) / R, Z + 0.5 * dz + 0.0185 * sn(f)])
      }
      for (let s of [-1, 1]) {
        let r = R + (s > 0 ? D : 0),
          corners = [
            [A, Z],
            [A + step, Z],
            [A + step, Z + dz],
            [A, Z + dz],
          ],
          all = corners.concat(holes)
        let base = p.length / 3
        for (let [a, z] of all) {
          vertex(a, z, r, s)
        }
        const cuts = triang
        for (let [a, b, c] of cuts) {
          s < 0 ? idx.push(base + a, base + c, base + b) : idx.push(base + a, base + b, base + c)
        }
      }
      for (let k = 0; k < 10; k++) {
        let a = (k * TAU) / 10,
          r0 = p.length / 3
        for (let [r, f, h] of [
          [R, 0.0185, -0.7],
          [0.51, 0.0165, 0],
          [R + D, 0.0185, 0],
        ]) {
          vertex(
            A + 0.5 * step + (f * cs(a)) / R,
            Z + 0.5 * dz + f * sn(a),
            r,
            h,
            -cs(a) * Math.sqrt(1 - h * h),
            -sn(a) * Math.sqrt(1 - h * h),
          )
        }
        let next = 9 === k ? r0 - 27 : r0 + 3
        for (let q = 0; q < 2; q++) {
          quad(r0 + q, next + q, next + q + 1, r0 + q + 1, !0)
        }
      }
      if (0 === j || 13 === j) {
        let z = j ? 0.485 : z0,
          S = j ? 1 : -1,
          b = p.length / 3
        vertex(A, z, R, 0, 0, S)
        vertex(A, z, R + D, 0, 0, S)
        vertex(A + step, z, R + D, 0, 0, S)
        vertex(A + step, z, R, 0, 0, S)
        quad(b, b + 1, b + 2, b + 3, 0 === j)
      }
    }
  }
  put(geom(p, idx, norm), steel, 0, 0, 0, cutmetal)
  band(bright, X, Y, 0.504, 0.524, 0.481, 0.523, 0.005, 144, cutmetal)
  band(bright, X, Y, 0.479, 0.524, -0.593, z0 + 0.028, 0.007, 144, cutmetal)
  label = 'Basket hub'
  disc(steel, X, Y, 0.511, -0.616, -0.57, 0.002, 128, cutmetal)
  for (let r of [0.455, 0.428, 0.21, 0.156]) {
    band(bright, X, Y, r - 0.009, r, -0.573, -0.557, 0.003, 128, cutmetal)
  }
  disc(shadow, X, Y, 0.146, -0.57, -0.538, 0.002, 64)
  disc(bright, X, Y, 0.118, -0.554, -0.526, 0.002, 64)
  disc(steel, X, Y, 0.09, -0.526, -0.507, 0.002, 64)
  for (let i = 0; i < 6; i++) {
    let a = (i * TAU) / 6
    tile(bright, X + 0.32 * cs(a), Y + 0.32 * sn(a), -0.563, 0.15, 0.039, 0.028, 0.018, 0.008, a, cutmetal)
  }
}

const triang = T.ShapeUtils.triangulateShape(
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ].map((p) => new T.Vector2(...p)),
  [
    Array.from(
      {
        length: 10,
      },
      (_, k) => new T.Vector2(0.5 + 0.22 * cs((k * TAU) / 10), 0.5 + 0.2 * sn((k * TAU) / 10)),
    ),
  ],
)

function electronics() {
  section = 'core'
  label = 'Frame'
  const R = (w, h, r, z) => rounded(w, h, r, z, 12, 12)
  put(
    loft([
      R(1.002, 1.102, 0.306, 0.014),
      R(1.002, 1.102, 0.284, 0.432),
      R(0.996, 1.096, 0.282, 0.444),
      R(0.969, 1.069, 0.262, 0.444),
      R(0.966, 1.066, 0.26, 0.436),
      R(0.966, 1.066, 0.26, 0.014),
    ]),
    warm,
    0,
    0,
    0,
    bone,
  )
  for (let s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      let x = s > 0 ? 0.94 : -0.882
      box(warm, x, 0.228 * j, 0.278, s > 0 ? 0.092 : 0.18, 0.018, 0.283, 0, bone)
    }
    for (let j = -2; j <= 2; j++) {
      box(warm, 0.26 * j, 1.016 * s, 0.255, 0.019, 0.14, 0.32, 0, bone)
    }
    box(warm, s > 0 ? 0.895 : -0.803, 0, 0.293, 0.023, 1.52, 0.275, 0, bone)
  }
  put(
    loft([
      R(0.97, 1.06, 0.21, -0.09),
      R(0.97, 1.06, 0.21, 0.014),
      circle(0.567, 0.014, 96, X, Y),
      circle(0.567, -0.09, 96, X, Y),
    ]),
    shadow,
  )
  for (let s of [1]) {
    for (let j = 0; j < 6; j++) {
      let b = 0.244 * (j - 2.5)
      box(warm, -0.79, b, 0.313, 0.273, 0.022, 0.3, 0.0, bone)
    }
    box(warm, -0.701, 0.018, 0.307, 0.019, 1.056, 0.298, 0.0, bone)
  }
  box(warm, -0.86, 0.03, 0.19, 0.295, 1.48, 0.044, 0, bone)
  box(warm, -0.956, 0.0, 0.079, 0.095, 1.4, 0.257, 0, bone)
  box(warm, 0.957, 0.0, 0.067, 0.097, 1.4, 0.239, 0, bone)
  box(warm, -0.83, 0.0, 0.047, 0.26, 1.4, 0.053, 0, bone)
  box(warm, -0.992, 0.03, 0.22, 0.026, 1.43, 0.438, 0, bone)
  box(warm, 0.963, 0, 0.166, 0.094, 1.48, 0.067, 0, bone)
  box(warm, 0.989, 0, 0.21, 0.026, 1.39, 0.414, 0, bone)
  band(steel, X, Y, 0.651, 0.698, 0.328, 0.396, 0.008, 144, cutmetal)
  for (let j of [-1, 1]) {
    box(warm, -0.963, 0.274 * j, 0.244, 0.042, 0.53, 0.462, 0, bone)
    box(warm, -0.849, 0.278 * j, 0.241, 0.023, 0.62, 0.44, 0, bone)
    box(warm, 0.964, 0.278 * j, 0.249, 0.037, 0.55, 0.458, 0, bone)
  }
  label = 'Drive'
  const startDrive = geometries.length,
    x = 0.719,
    y = 0.115
  disc(black, x, y, 0.285, -0.01, 0.185, 0.002, 80)
  band(steel, x, y, 0.146, 0.282, 0.168, 0.251, 0.008, 112, cutmetal)
  band(varnish, x, y, 0.165, 0.265, 0.236, 0.303, 0.006, 128, copper)
  for (let i = 0; i < 18; i++) {
    let a = (TAU * i) / 18
    tile(varnish, x + 0.216 * cs(a), y + 0.216 * sn(a), 0.302, 0.119, 0.065, 0.092, 0.023, 0.01, a, copper)
    for (let k = 0; k < 9; k++) {
      let u = 0.00675 * (k - 4),
        pts = []
      for (let j = 0; j < 18; j++) {
        let b = (TAU * j) / 18,
          d = 0.217 + 0.059 * Math.sign(cs(b)) * Math.pow(Math.abs(cs(b)), 0.55)
        let z = 0.307 + 0.048 * Math.sign(sn(b)) * Math.pow(Math.abs(sn(b)), 0.58)
        pts.push(new V(x + d * cs(a) - u * sn(a), y + d * sn(a) + u * cs(a), z))
      }
      put(new T.TubeGeometry(new T.CatmullRomCurve3(pts, !0), 20, 0.00327, 6, !0), copper, 0, 0, 0, copper)
    }
  }
  band(bright, x, y, 0.127, 0.174, 0.22, 0.367, 0.009, 96, cutmetal)
  disc(shadow, x, y, 0.127, 0.169, 0.336, 0.001, 64)
  disc(steel, x, y, 0.089, 0.33, 0.385, 0.002, 64, cutmetal)
  disc(bright, x, y, 0.052, 0.38, 0.398, 0.002, 64)
  for (let i = startDrive; i < geometries.length; i++) {
    let g = geometries[i].g
    g.translate(-x, -y, 0)
    g.scale(0.743, 0.94, 1)
    g.translate(x, y, 0)
    g.computeBoundingBox()
  }
  label = 'Loom'
  for (let k = 0; k < 4; k++) {
    let d = 0.029 * k,
      px = 0.825 + d
    wire(
      [yellow, blue, red, green][k],
      [
        [0.3, 0.493 + d, 0.309],
        [0.655, 0.458 + d, 0.32],
        [0.791 + d, 0.392 + d, 0.322],
        [px + 0.055, 0.28, 0.333],
        [px + 0.078, 0.03, 0.315],
        [px + 0.056, -0.197, 0.306],
        [px - 0.018, -0.307 - 0.58 * d, 0.282],
        [0.551, -0.43 - d, 0.291],
        [0.338, -0.467 - d, 0.274],
      ],
      0.014,
      42,
      10,
    )
  }
  for (let [x, y, a] of [
    [0.928, 0.245, 0.25],
    [0.865, -0.268, -0.57],
    [0.651, 0.513, 1.54],
    [0.56, -0.476, 1.4],
  ]) {
    tile(bone, x, y, 0.351, 0.143, 0.034, 0.037, 0.008, 0.004, a)
  }
  for (let s of [-1, 1]) {
    const from = geometries.length
    label = s > 0 ? 'Board A' : 'Board B'
    const X0 = s > 0 ? 0.672 : 0.739,
      Y0 = s > 0 ? 0.467 : -0.218,
      ang = 0.163
    function at(x, y) {
      return [X0 + x * cs(ang) - y * sn(ang), Y0 + x * sn(ang) + y * cs(ang)]
    }
    function part(m, x, y, z, w, h, d) {
      box(m, ...at(x, y), z + 0.145, w, h, d, ang)
    }
    tile(warm, X0, Y0, 0.384, 0.625, 0.223, 0.077, 0.032, 0.006, ang, bone)
    tile(navy, X0, Y0, 0.432, 0.6, 0.201, 0.031, 0.022, 0.005, ang, navy)
    for (let i = 0; i < 6; i++) {
      part(trace, -0.107, 0.078 - 0.004 * i, 0.304, 0.242, 0.0018, 0.002)
      part(trace, 0.101, 0.004 * i - 0.079, 0.304, 0.145, 0.0018, 0.002)
    }
    for (let [a, b, s] of [
      [0.004, 0.002, 0.092],
      [-0.122, -0.017, 0.064],
      [0.221, 0.027, 0.044],
    ]) {
      part(black, a, b, 0.314, s + 0.008, s + 0.008, 0.014)
      part(chip, a, b, 0.326, s, s, 0.018)
      for (let sign of [-1, 1]) {
        for (let j = 1; j < 9; j++) {
          let v = s * (j / 9 - 0.5)
          part(pad, a + sign * (s / 2 + 0.009), b + v, 0.313, 0.013, 0.004, 0.012)
          part(pad, a + v, b + sign * (s / 2 + 0.009), 0.313, 0.004, 0.013, 0.012)
        }
      }
    }
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 3; i++) {
        part(pad, 0.1 + 0.032 * i, 0.032 * j - 0.034, 0.314, 0.021, 0.021, 0.021)
      }
    }
    for (let j = 0; j < 23; j++) {
      let x = 0.022 * j - 0.246
      part(j % 3 ? pad : bright, x, j % 2 ? 0.077 : -0.077, 0.309, 0.009, 0.012, 0.012)
    }
    for (let j of [-1, 1]) {
      let [x, y] = at(0.273 * j, 0.005)
      band(pad, x, y, 0.008, 0.014, 0.446, 0.452, 0.001, 16)
      disc(black, x, y, 0.008, 0.449, 0.452, 0.001, 12)
    }
    for (let i = from; i < geometries.length; i++) {
      let g = geometries[i].g
      g.translate(-X0, -Y0, 0)
      g.scale(s > 0 ? 0.67 : 0.56, 0.8, 1)
      g.translate(X0, Y0, 0.012)
      g.computeBoundingBox()
    }
  }
}

export function product(id = 0) {
  geometries = []
  serial = 0
  label = 'Cabinet'
  section = 'outer'
  if (0 === id) {
    casing()
    basket()
    electronics()
  } else {
    gadget(id)
  }
  return geometries
}

const satin = metal('Satin black', 0x070810, 0.24, 0.32),
  charcoal = metal('Charcoal', 0x0d0d13, 0.36, 0.18),
  twine = metal('Twine', 0xd58c41, 0.54),
  ember = metal('Ember', 0xffb022, 0.32, 0, {
    emissive: 0xff7800,
  })

const panel = plastic('Display', 0x15152a, 0.188),
  peach = plastic('Apricot', 0xff9254),
  lemon = plastic('Saffron', 0xffb323),
  lilac = plastic('Iris', 0xada3f9),
  sky = plastic('Pool', 0x66b7e4),
  milk = plastic('Chalk', 0xfff6e6),
  pink = plastic('Blush', 0xffabb2),
  blueglass = metal('Optical coating', 0x203b66, 0.12, 0.51),
  cyan = metal('Phosphor', 0x7bffe2, 0.25, 0, {
    emissive: 0x217c85,
  }),
  lacquer = plastic('Ink', 0x282638)

function gadget(id) {
  label = 'Chassis'
  section = 'body'
  const b = (m, x, y, w, h, z, d, r = 0.23 * Math.min(w, h), a = 0, c = m) => {
    r = Math.min(r, 0.49 * w, 0.49 * h)
    tile(m, x, y, z, w, h, d, r, Math.min(0.3 * d, 0.49 * r, 0.042), a, c)
  }
  const dot = (m, x, y, r, z, d = 0.04, n = 36, c = m) => disc(m, x, y, r, z - d / 2, z + d / 2, 0.002, n, c)
  const ring = (m, x, y, r, w, z, d = 0.04, n = 48, c = m) =>
    band(m, x, y, r - w, r, z - d / 2, z + d / 2, 0.003, n, c)
  const row = (n, fn) => {
    for (let i = 0; i < n; i++) {
      fn(i, i - 0.5 * (n - 1))
    }
  }
  function rib(x, y, w, h, num, z, mat = black, vertical = !1) {
    row(num, (_, j) =>
      b(
        mat,
        x + (vertical ? j * w : 0),
        y + (vertical ? 0 : j * h),
        vertical ? 0.52 * w : w,
        vertical ? h : 0.5 * h,
        z,
        0.021,
      ),
    )
  }
  function cell(x, y, w, h, z, depth = 0.19) {
    b(chip, x, y, w, h, z, depth, 0.046)
    row(5, (i, j) => box(i % 2 ? steel : navy, x, y, z + j * depth * 0.184, w + 0.006, 0.93 * h, 0.1 * depth))
    b(aluColor, x, y, 0.85 * w, 0.78 * h, z + 0.5 * depth, 0.018, 0.03)
  }
  const aluColor = steel
  function board(x, y, w, h, z) {
    const k = Math.min(w, h)
    b(navy, x, y, w, h, z, 0.055, 0.028)
    row(6, (i, j) => {
      box(trace, x + 0.041 * w, y + 0.074 * j * h, z + 0.03, 0.79 * w, 0.008, 0.006)
      for (let s of [-1, 1]) {
        box(pad, x + 0.43 * w * s, y + j * h * 0.123, z + 0.043, 0.034, 0.045 * k, 0.03)
      }
      box(bright, x - 0.144 * w + 0.036 * j * w, y + 0.145 * k, z + 0.055, 0.018 * w, 0.053, 0.042)
      box(bright, x - 0.144 * w + 0.036 * j * w, y - 0.145 * k, z + 0.055, 0.018 * w, 0.053, 0.042)
    })
    b(chip, x - 0.144 * w, y, 0.29 * k, 0.26 * k, z + 0.082, 0.095, 0.014)
    row(3, (_, j) =>
      b(j ? pad : steel, x + 0.22 * w, y + 0.225 * h * j, 0.135 * w, 0.107 * k, z + 0.071, 0.08, 0.012),
    )
    for (let j of [-1, 1]) {
      b(copper, x + w * j * 0.353, y, 0.038 * w, 0.847 * h, z + 0.048, 0.04, 0.01)
    }
  }
  function coil(x, y, r, z) {
    dot(steel, x, y, r, z, 0.136, 48, cutmetal)
    ring(varnish, x, y, 0.98 * r, 0.38 * r, z + 0.075, 0.068)
    row(14, (i) => {
      let t = (TAU * i) / 14
      b(copper, x + 0.775 * r * cs(t), y + 0.775 * r * sn(t), 0.41 * r, 0.256 * r, z + 0.117, 0.081, 0.014, t)
      box(pad, x + 0.777 * r * cs(t), y + 0.777 * r * sn(t), z + 0.159, 0.39 * r, 0.008, 0.011, t)
    })
    ring(bright, x, y, 0.51 * r, 0.103 * r, z + 0.128, 0.085)
    dot(black, x, y, 0.387 * r, z + 0.091, 0.084)
    dot(steel, x, y, 0.235 * r, z + 0.163, 0.066)
  }
  function housing(m, x, y, w, h, z, d, r, inside = 0) {
    let f = z + d / 2,
      l = Math.min(0.05, 0.4 * r, 0.1 * d)
    b(m, x, y, w, h, z - 0.425 * d, 0.15 * d, r, 0, bone)
    const loop = (q, j) => rounded(0.5 * w - q, 0.5 * h - q, r - q, j, 7, 3)
    put(
      loft([
        loop(l, z - 0.46 * d),
        loop(0, z - 0.4 * d),
        loop(0, f - l),
        loop(l, f),
        loop(1.38 * l, f - 0.01),
        loop(1.38 * l, z - 0.46 * d),
      ]),
      m,
      x,
      y,
      0,
      bone,
    )
    b(shadow, x, y, 0.91 * w, 0.91 * h, z - 0.29 * d, 0.11 * d, 0.86 * r)
    b(m, x, y, 0.977 * w, 0.977 * h, f - 0.48 * l, 1.3 * l, 0.96 * r, 0, bone)
    if (0 === inside) {
      board(x - 0.189 * w, y, 0.48 * w, 0.71 * h, z - 0.065 * d)
      cell(x + 0.24 * w, y, 0.327 * w, 0.71 * h, z, 0.54 * d)
      for (let s of [-1, 1]) {
        box(1 === s ? copper : pad, x, y + s * h * 0.357, z + 0.042, 0.76 * w, 0.038, 0.063)
      }
    } else if (1 === inside) {
      coil(x - 0.215 * w, y, Math.min(0.212 * w, 0.39 * h), z - 0.04)
      board(x + 0.194 * w, y, 0.36 * w, 0.67 * h, z)
      for (let i = 0; i < 3; i++) {
        wire(
          [red, blue, yellow][i],
          [
            [x - 0.25 * w, y - 0.18 * h, z + 0.09],
            [x, y - h * (0.31 + 0.027 * i), z + 0.104],
            [x + 0.22 * w, y - 0.155 * h, z + 0.103],
          ],
          0.016,
          13,
          7,
        )
      }
    }
  }
  function dial(x, y, r, z, m = red) {
    dot(seam, x, y, r, z, 0.047)
    ring(bright, x, y, 0.97 * r, 0.17 * r, z + 0.03, 0.05)
    dot(m, x, y, 0.84 * r, z + 0.082, 0.136)
    ring(m, x, y, 0.864 * r, 0.105 * r, z + 0.125, 0.052)
    b(milk, x, y + 0.51 * r, 0.021, 0.38 * r, z + 0.155, 0.009)
  }
  function lens(x, y, r, z) {
    for (let j = 0; j < 4; j++) {
      let R = r * (1 - 0.089 * j)
      ring(j % 2 ? black : bright, x, y, R, 0.141 * R, z + 0.095 * j, 0.128, 72, cutmetal)
      dot(j % 2 ? blueglass : glass, x, y, 0.86 * R, z + 0.01 + 0.095 * j, 0.029, 64, ice)
    }
    ring(lacquer, x, y, 0.762 * r, 0.038, z + 0.344, 0.076)
    dot(black, x, y, 0.48 * r, z + 0.32, 0.03)
    dot(blueglass, x, y, 0.355 * r, z + 0.335, 0.033)
    dot(milk, x - 0.21 * r, y + 0.176 * r, 0.083 * r, z + 0.357, 0.016)
    dot(cyan, x - 0.08 * r, y + 0.28 * r, 0.04 * r, z + 0.354, 0.02)
  }
  function screen(x, y, w, h, z, art = 0) {
    b(black, x, y, w, h, z, 0.071, 0.12 * Math.min(w, h))
    b(panel, x, y, 0.954 * w, 0.925 * h, z + 0.048, 0.034, 0.104 * Math.min(w, h), 0, ice)
    if (1 === art) {
      let s = Math.min(w, h)
      dot(lilac, x + 0.13 * s, y + 0.12 * s, 0.297 * s, z + 0.069, 0.013, 48)
      dot(peach, x - 0.156 * s, y - 0.07 * s, 0.248 * s, z + 0.083, 0.021, 48)
      dot(pink, x + 0.108 * s, y - 0.18 * s, 0.13 * s, z + 0.097, 0.014, 48)
      b(milk, x, y - 0.38 * h, 0.27 * w, 0.025, z + 0.075, 0.015)
    } else if (2 === art) {
      for (let k of [-1, 1]) {
        b(cyan, x + k * w * 0.166, y + 0.02, 0.076 * w, 0.37 * h, z + 0.073, 0.018)
      }
      row(5, (_, j) => dot(cyan, x + 0.05 * j, y - 0.17 + 0.009 * j * j, 0.022, z + 0.08, 0.02, 12))
    }
  }
  function speaker(x, y, r, z) {
    ring(bright, x, y, r, 0.038, z, 0.085)
    dot(black, x, y, r - 0.034, z, 0.08)
    for (let j = 1; j <= 4; j++) {
      ring(j % 2 ? steel : shadow, x, y, r * (0.95 - 0.117 * j), 0.016, z + 0.04, 0.018)
    }
    dot(lacquer, x, y, 0.35 * r, z + 0.067, 0.092)
  }
  function dpad(x, y, r, z) {
    for (let a of [0, Math.PI / 2]) {
      b(red, x, y, 0.562 * r, 1.9 * r, z, 0.144, 0.04, a)
    }
  }
  function buttons(x, y, r, z) {
    row(4, (i) => {
      let a = (i * TAU) / 4,
        u = x + cs(a) * r,
        v = y + sn(a) * r
      dot(black, u, v, 0.51 * r, z, 0.065)
      dot([red, lemon, lilac, rim][i], u, v, 0.46 * r, z + 0.057, 0.104)
    })
  }
  function keys(x, y, w, h, z, cols, rows) {
    row(rows, (i, j) =>
      row(cols, (k, l) => {
        let u = x + l * w,
          v = y + j * h
        box(i % 2 ? copper : steel, u, v, z - 0.064, 0.58 * w, 0.56 * h, 0.126)
        b(
          k === cols - 1 && 0 === i
            ? red
            : 0 === k && i === rows - 1
              ? lemon
              : 0 === i
                ? lilac
                : k % 5 === 4
                  ? rim
                  : milk,
          u,
          v,
          0.9 * w,
          0.89 * h,
          z + 0.025,
          0.112,
          0.038,
        )
        box(seam, u - 0.14 * w, v + 0.095 * h, z + 0.082, 0.19 * w, 0.009, 0.005)
      }),
    )
  }
  function feet(w, y, z = 0) {
    for (let s of [-1, 1]) {
      b(foot, s * w, y, 0.24, 0.138, z, 0.51, 0.054)
    }
  }
  function vanes(x, y, r, z) {
    ring(steel, x, y, r, 0.041, z, 0.117)
    row(9, (i) => {
      const a = (i * TAU) / 9
      b(lacquer, x + 0.56 * r * cs(a), y + 0.56 * r * sn(a), 0.703 * r, 0.183 * r, z, 0.079, 0.026, a + 0.401)
    })
    dot(copper, x, y, 0.285 * r, z, 0.112)
  }
  function ribbon(x, y, z, w, h) {
    box(varnish, x, y, z, w, h, 0.059)
    row(6, (_, j) => box(pad, x + (j * w) / 7, y, z + 0.033, 0.077 * w, h, 0.019))
  }
  function driver(x, y, r, z) {
    dot(black, x, y, r, z, 0.085)
    row(6, (i) => ring(i % 2 ? copper : pad, x, y, r * (0.93 - 0.101 * i), 0.059 * r, z + 0.057, 0.074))
    dot(steel, x, y, 0.304 * r, z + 0.074, 0.107)
  }
  function heat(x, y, w, h, z) {
    row(6, (_, j) => {
      let t = y + (j * h) / 6
      b(copper, x, t, w, 0.048, z, 0.053, 0.018)
      for (let k of [-1, 1]) {
        dot(bright, x + k * w * 0.467, t, 0.023, z + 0.029, 0.018, 14)
      }
    })
  }
  switch (id) {
    case 1:
      housing(rim, 0, 0, 2.32, 1.46, 0, 0.71, 0.24, 2)
      coil(0.22, 0, 0.481, -0.11)
      board(-0.66, 0, 0.668, 1.13, -0.072)
      ribbon(-0.332, 0.028, 0.198, 0.171, 0.916)
      b(shell, -0.865, -0.05, 0.484, 1.34, 0.374, 0.25, 0.18)
      b(lacquer, 0.159, 0.704, 0.82, 0.29, 0, 0.55, 0.119)
      b(glass, 0.13, 0.732, 0.44, 0.14, 0.299, 0.065)
      lens(0.201, -0.048, 0.652, 0.385)
      b(red, -0.773, 0.776, 0.434, 0.162, 0.123, 0.36, 0.068)
      dial(-0.859, 0.417, 0.115, 0.492)
      b(milk, 0.883, 0.426, 0.306, 0.162, 0.379, 0.069)
      rib(-0.853, -0.281, 0.246, 0.078, 6, 0.509, seam)
      break

    case 2:
      housing(lilac, 0, 0, 2.31, 1.52, 0, 0.922, 0.285, 1)
      vanes(-0.452, -0.056, 0.437, 0.211)
      ring(steel, 0.489, 0.025, 0.432, 0.036, 0.227)
      dot(blueglass, 0.489, 0.025, 0.39, 0.227)
      dot(bright, 0.489, 0.025, 0.083, 0.253)
      b(shell, 0, 0.164, 2.25, 1.079, 0.467, 0.141, 0.181)
      b(lacquer, -0.088, 0.182, 1.599, 0.171, 0.556, 0.071)
      b(black, -0.09, 0.19, 1.474, 0.076, 0.6, 0.057)
      b(cyan, -0.575, 0.153, 0.386, 0.025, 0.637, 0.007)
      rib(-0.432, -0.422, 0.088, 0.218, 12, 0.48, black, !0)
      dial(0.78, -0.373, 0.179, 0.486)
      for (let x of [0.368, 0.048]) {
        b(black, x, -0.408, 0.222, 0.086, 0.487, 0.03)
      }
      feet(0.75, -0.772)
      break

    case 3:
      housing(milk, 0, 0.16, 2.211, 0.949, 0, 0.568, 0.382, 0)
      for (let k of [-1, 1]) {
        b(red, 0.826 * k, 0.565, 0.66, 0.245, -0.036, 0.335, 0.112, -0.14 * k)
        b(shell, 0.924 * k, -0.121, 0.698, 1.446, 0.008, 0.543, 0.341, 0.3 * k)
        coil(0.975 * k, -0.392, 0.217, 0.222)
        dot(lacquer, 0.419 * k, -0.194, 0.212, 0.296, 0.126)
        dot(black, 0.419 * k, -0.194, 0.161, 0.414, 0.124)
        ring(seal, 0.419 * k, -0.194, 0.14, 0.024, 0.473)
        b(rim, 0.906 * k, -0.444, 0.595, 0.801, 0.401, 0.078, 0.274, 0.3 * k)
        ring(steel, 0.419 * k, -0.194, 0.188, 0.074, 0.12, 0.116)
      }
      buttons(0.812, 0.232, 0.205, 0.354)
      dpad(-0.804, 0.219, 0.28, 0.36)
      dial(0, 0.204, 0.132, 0.288, lemon)
      break

    case 4:
      housing(rim, 0, 0, 2.697, 1.439, 0, 0.43, 0.175, 2)
      board(0, 0.046, 2.46, 1.161, -0.172)
      row(12, (_, x) =>
        row(5, (_, y) => {
          box(black, 0.206 * x, 0.226 * y, 0.084, 0.176, 0.171, 0.077)
          box(pad, 0.206 * x, 0.226 * y, 0.147, 0.094, 0.082, 0.092)
        }),
      )
      keys(-0.015, 0.157, 0.212, 0.229, 0.278, 12, 4)
      b(milk, 0, -0.449, 1.124, 0.209, 0.32, 0.139, 0.055)
      for (let s of [-1, 1]) {
        row(3, (i, j) =>
          b([pink, milk, lilac][i], s * (0.923 + 0.218 * j), -0.449, 0.19, 0.2, 0.311, 0.138, 0.048),
        )
      }
      break

    case 5:
      for (let m of [steel, peach, shell]) {
        let path = []
        row(27, (i) => {
          let a = (Math.PI * i) / 26,
            r = m === shell ? 1.07 : m === steel ? 0.99 : 0.913
          path.push([r * cs(a), r * sn(a) + 0.061, 0])
        })
        wire(m, path, m === steel ? 0.066 : 0.106, 54, 12)
        m === steel &&
          wire(
            copper,
            path.map(([x, y]) => [x, y, 0.071]),
            0.021,
            54,
            8,
          )
      }
      for (let s of [-1, 1]) {
        b(bright, 0.972 * s, -0.081, 0.145, 0.718, 0, 0.253, 0.052)
        wire(
          copper,
          [
            [0.973 * s, 0.19, 0.151],
            [0.975 * s, -0.21, 0.183],
            [0.848 * s, -0.48, 0.291],
          ],
          0.026,
          10,
          8,
        )
        b(shell, 0.838 * s, -0.582, 0.678, 1.055, 0.015, 0.581, 0.302, -0.18 * s)
        coil(0.837 * s, -0.586, 0.285, 0.287)
        ring(peach, 0.837 * s, -0.586, 0.328, 0.084, 0.382, 0.18)
        speaker(0.837 * s, -0.586, 0.236, 0.397)
        b(rim, 1.107 * s, -0.513, 0.108, 0.638, -0.08, 0.341, 0.052, -0.18 * s)
      }
      break

    case 6:
    case 27: {
      const oven = 27 === id,
        m = oven ? peach : rim,
        X = oven ? 0 : -0.297,
        Y = oven ? -0.201 : 0
      housing(m, 0, 0, 2.46, oven ? 1.859 : 1.672, 0, 1.024, 0.245, 2)
      board(oven ? 0.0 : 0.824, oven ? 0.539 : 0, oven ? 1.67 : 0.44, oven ? 0.47 : 1.335, 0.047)
      heat(X, Y, oven ? 1.887 : 1.304, 0.81, 0.071)
      for (let y of [-0.52, -0.365]) {
        b(steel, X, y, oven ? 1.96 : 1.421, 0.038, 0.279, 0.366)
      }
      oven || coil(0.818, -0.29, 0.184, 0.259)
      screen(X, Y, oven ? 2.207 : 1.687, oven ? 1.124 : 1.358, 0.548)
      if (oven) {
        for (let x of [-0.72, 0, 0.72]) {
          dial(x, 0.594, 0.2, 0.53, x ? milk : red)
        }
        for (let y of [-0.5, -0.305]) {
          b(peach, 0, y, 1.77, 0.041, 0.633, 0.02)
        }
        b(milk, 0, 0.226, 1.85, 0.102, 0.751, 0.196)
      } else {
        rib(-0.304, -0.024, 1.145, 0.071, 12, 0.624, shadow)
        b(shell, 0.437, 0, 0.135, 1.231, 0.704, 0.229)
        screen(0.891, 0.325, 0.488, 0.368, 0.523)
        rib(0.883, 0.326, 0.064, 0.159, 5, 0.603, cyan, !0)
        dial(0.878, -0.333, 0.258, 0.541)
      }
      feet(0.797, oven ? -0.907 : -0.828)
      break
    }

    case 7:
      housing(shell, 0, -0.22, 2.091, 1.544, 0, 1.489, 0.473, 2)
      heat(0, -0.652, 1.539, 0.36, -0.02)
      board(0.0, -0.133, 1.48, 0.725, 0.324)
      b(steel, 0, 0.215, 1.838, 0.23, 0.014, 0.876, 0.111)
      for (let x of [-0.803, 0.803]) {
        b(steel, x, -0.161, 0.123, 0.83, 0.043, 0.794)
      }
      driver(0, -0.238, 0.428, 0.038)
      b(shadow, 0, 0.425, 2.044, 0.259, 0, 1.52, 0.121)
      b(rim, 0, 0.656, 2.111, 0.487, 0, 1.54, 0.234)
      b(shell, 0, 0.914, 0.938, 0.244, 0, 0.485, 0.105)
      screen(0, -0.096, 1.124, 0.571, 0.748, 2)
      dial(0, -0.607, 0.155, 0.76, peach)
      feet(0.606, -0.983)
      break

    case 8:
      housing(shell, 0, 0, 1.336, 2.455, 0, 0.338, 0.252)
      ribbon(-0.077, -0.031, 0.063, 0.194, 1.728)
      driver(0.363, -0.617, 0.148, 0.066)
      screen(0, 0, 1.237, 2.324, 0.18, 1)
      b(black, 0, 0.963, 0.363, 0.102, 0.262, 0.024)
      dot(blueglass, 0.1, 0.963, 0.036, 0.281)
      b(lemon, 0.67, 0.46, 0.086, 0.485, 0, 0.215)
      b(rim, -0.673, 0.315, 0.067, 0.298, 0, 0.161)
      b(rim, -0.295, 0.813, 0.663, 0.651, -0.177, 0.13, 0.154)
      for (let [x, y] of [
        [-0.445, 0.919],
        [-0.176, 0.706],
      ]) {
        dot(black, x, y, 0.147, -0.263, 0.089)
      }
      break

    case 9: {
      housing(shell, 0, 0.381, 2.473, 1.499, -0.276, 0.268, 0.151)
      screen(0, 0.383, 2.356, 1.398, -0.13, 1)
      let start = geometries.length
      housing(rim, 0, 0, 2.48, 1.308, 0, 0.242, 0.127, 2)
      board(0, 0, 2.243, 1.093, -0.087)
      for (let x of [-0.743, 0.743]) {
        vanes(x, 0.237, 0.258, 0.022)
      }
      ribbon(0, 0.236, 0.034, 0.321, 0.61)
      keys(0, 0.145, 0.187, 0.184, 0.126, 12, 4)
      b(shell, 0, -0.421, 0.799, 0.335, 0.124, 0.047)
      for (let i = start; i < geometries.length; i++) {
        let g = geometries[i].g
        g.rotateX(-0.93)
        g.translate(0, -0.794, 0.303)
        g.computeBoundingBox()
      }
      b(steel, 0, -0.375, 2.12, 0.119, -0.171, 0.164)
      break
    }

    case 10:
      housing(lemon, 0, 0.07, 2.197, 1.947, 0, 1.208, 0.395, 1)
      b(lemon, 0, 0.866, 2.096, 0.281, 0.631, 0.368, 0.125)
      for (let x of [-0.533, 0.533]) {
        driver(x, -0.061, 0.379, 0.302)
      }
      screen(0, 0.266, 1.944, 1.15, 0.61, 2)
      rib(-0.415, -0.581, 0.926, 0.081, 4, 0.632, seam)
      for (let x of [0.255, 0.696]) {
        dial(x, -0.582, 0.177, 0.613, milk)
      }
      feet(0.681, -0.934)
      break

    case 11:
      housing(rim, 0, 0, 1.675, 2.622, 0, 1.14, 0.211, 2)
      heat(0.0, 0.31, 1.313, 1.451, -0.286)
      for (let x of [-0.657, 0.657]) {
        b(copper, x, 0, 0.035, 1.839, -0.282, 0.054)
      }
      coil(0.087, -0.743, 0.375, 0.011)
      for (let y of [-0.855, -0.398, 0.13, 0.664]) {
        b(milk, 0, y, 1.433, 0.055, 0.15, 0.731)
      }
      for (let [y, h] of [
        [0.795, 0.994],
        [-0.51, 1.559],
      ]) {
        b(rim, 0, y, 1.664, h, 0.589, 0.166, 0.137)
      }
      for (let y of [0.741, -0.149]) {
        b(peach, -0.59, y, 0.124, 0.508, 0.775, 0.219)
      }
      break

    case 12:
      housing(shell, 0, 0, 2.672, 1.388, 0, 0.572, 0.308)
      for (let x of [-0.91, 0.91]) {
        driver(x, -0.008, 0.19, 0.116)
      }
      screen(0, 0, 1.46, 1.162, 0.319, 1)
      buttons(1.019, 0.131, 0.181, 0.312)
      dpad(-1.01, 0.034, 0.233, 0.334)
      for (let s of [-1, 1]) {
        b(red, 0.868 * s, 0.664, 0.524, 0.135, -0.078, 0.313)
        dot(rim, 0.898 * s, -0.39, 0.111, 0.358, 0.154)
        ring(bright, 0.898 * s, -0.39, 0.104, 0.013, 0.435, 0.021)
      }
      break

    case 13:
      housing(rim, 0, 0.13, 1.845, 1.772, 0, 0.974, 0.303, 1)
      driver(0, 0.113, 0.576, 0.239)
      screen(0, 0.186, 1.597, 1.371, 0.515)
      row(11, (_, x) =>
        row(9, (_, y) =>
          b(
            (2 === Math.abs(x) && y >= 0 && y <= 2) || (Math.abs(x) <= 2 && y === (2 === Math.abs(x) ? 1 : 0) - 2)
              ? cyan
              : navy,
            0.123 * x,
            0.118 * y + 0.204,
            0.092,
            0.092,
            0.586,
            0.018,
          ),
        ),
      )
      b(shell, 0, -0.826, 1.979, 0.551, 0.018, 1.166, 0.145)
      row(5, (i, j) =>
        b([peach, red, lemon, lilac, rim][i], 0.309 * j, -0.772, 0.271, 0.272, 0.635, 0.154, 0.059),
      )
      break

    case 14:
      housing(pink, 0, -0.132, 2.213, 1.337, 0, 0.995, 0.321, 2)
      heat(0, -0.133, 1.879, 0.876, 0)
      for (let x of [-0.83, 0, 0.83]) {
        b(steel, x, -0.15, 0.067, 0.904, 0.113, 0.411)
      }
      for (let x of [-0.44, 0.44]) {
        b(black, x, 0.466, 0.826, 0.192, 0.244, 0.363, 0.061)
        b(peach, x, 0.602, 0.704, 0.597, 0.245, 0.181, 0.114)
        b(bone, x, 0.617, 0.613, 0.488, 0.35, 0.043, 0.105)
        row(4, (_, j) => dot(warm, x + 0.117 * j, 0.65 + 0.037 * j, 0.032, 0.372, 0.011, 12))
      }
      dial(0.653, -0.287, 0.218, 0.513, milk)
      rib(-0.395, -0.428, 0.113, 0.243, 7, 0.514, redB, !0)
      feet(0.735, -0.799)
      break

    case 15:
      housing(red, 0, 0.638, 1.909, 1.025, 0, 1.112, 0.277, 1)
      housing(red, 0, -0.42, 1.803, 1.375, -0.431, 0.358, 0.219, 2)
      board(0.401, -0.336, 0.778, 0.981, -0.509)
      coil(-0.369, -0.355, 0.329, -0.508)
      b(steel, 0, -1.034, 1.89, 0.249, 0.029, 1.205)
      for (let x of [-0.54, 0, 0.54]) {
        dial(x, 0.664, 0.202, 0.581, x ? milk : lemon)
      }
      b(bright, 0, 0.04, 0.868, 0.254, 0.304, 0.527, 0.093)
      b(black, 0.407, -0.026, 0.979, 0.132, 0.595, 0.179)
      for (let x of [-0.137, 0.137]) {
        b(bright, x, -0.14, 0.082, 0.222, 0.298, 0.095)
      }
      ring(shell, 0.38, -0.63, 0.216, 0.068, 0.213, 0.103)
      b(shell, 0, -0.646, 0.689, 0.529, 0.242, 0.538, 0.163)
      rib(-0.69, -0.536, 0.146, 0.122, 5, -0.225)
      break

    case 16:
      housing(peach, 0, -0.806, 1.658, 0.868, 0, 0.963, 0.218, 1)
      dial(0, -0.789, 0.276, 0.492, milk)
      ring(rim, 0.482, 0.421, 0.461, 0.114, 0, 0.261)
      housing(sky, -0.127, 0.281, 1.218, 1.476, 0.007, 0.841, 0.19, 2)
      b(bright, -0.127, 0.082, 0.122, 1.094, 0.057, 0.192)
      coil(-0.129, -0.146, 0.326, 0.004)
      b(rim, -0.127, 0.128, 1.073, 1.061, 0.423, 0.11, 0.112)
      rib(0.085, 0.326, 0.242, 0.133, 6, 0.486, milk)
      b(steel, -0.127, -0.163, 0.873, 0.116, 0.48, 0.074, 0.044, 0.217)
      b(shell, -0.124, 1.052, 1.451, 0.244, 0, 1.014)
      b(black, -0.124, 1.209, 0.535, 0.152, 0, 0.36)
      break

    case 17:
      b(rim, 0, -1.058, 1.56, 0.397, 0, 0.95, 0.174)
      b(milk, 0, -0.451, 0.267, 1.371, -0.24, 0.34, 0.101)
      dial(0, -1.066, 0.138, 0.506)
      coil(0, 0.245, 0.392, -0.166)
      ring(shell, 0, 0.245, 1.025, 0.095, 0, 0.485, 96)
      row(6, (i) => {
        let a = (i * TAU) / 6
        b(sky, 0.558 * cs(a), 0.245 + 0.558 * sn(a), 0.777, 0.303, 0.006, 0.113, 0.146, a + 0.295)
      })
      row(26, (i) => {
        let a = (i * TAU) / 26
        box(milk, 0.57 * cs(a), 0.245 + 0.57 * sn(a), 0.261, 0.804, 0.017, 0.026, a)
      })
      ring(bright, 0, 0.245, 0.691, 0.015, 0.27, 0.018)
      dot(shell, 0, 0.245, 0.275, 0.275, 0.154)
      dot(peach, 0, 0.245, 0.116, 0.361, 0.039)
      break

    case 18:
      b(lilac, 0, 0, 0.945, 2.679, -0.162, 0.207, 0.231)
      rib(0, -1.039, 0.344, 0.109, 4, -0.054, navy)
      housing(bright, 0, 0, 1.579, 1.666, 0, 0.398, 0.365)
      driver(0, 0, 0.572, 0.041)
      screen(0, 0, 1.495, 1.566, 0.204)
      for (let i = 0; i < 3; i++) {
        ring([red, lemon, cyan][i], 0, 0, 0.605 - 0.106 * i, 0.084, 0.291, 0.022)
      }
      b(milk, 0, 0.138, 0.041, 0.353, 0.322, 0.017)
      b(milk, 0.123, -0.073, 0.319, 0.044, 0.334, 0.022, 0.016, -0.53)
      b(red, 0.824, 0.184, 0.115, 0.313, 0.023, 0.205)
      break

    case 19:
      dot(black, 0, 0, 1.167, -0.104, 0.352, 96)
      ring(rim, 0, 0, 1.166, 0.144, 0.075, 0.287, 96)
      for (let x of [-0.478, 0.478]) {
        coil(x, 0, 0.411, 0.028)
      }
      board(0, 0.535, 1.31, 0.476, 0.018)
      dot(shell, 0, 0, 1.113, 0.242, 0.087, 96, bone)
      ring(warm, 0, 0, 1.064, 0.019, 0.291)
      dot(lacquer, 0, 0.612, 0.354, 0.376, 0.225)
      dot(peach, 0, 0.612, 0.345, 0.494, 0.059)
      dot(shell, 0, 0.612, 0.282, 0.537, 0.058)
      dial(0, -0.268, 0.137, 0.3, rim)
      b(seam, 0, -0.553, 1.813, 0.016, 0.289, 0.016)
      rib(0, -0.759, 0.088, 0.101, 9, 0.296, warm, !0)
      break

    case 20:
      housing(shell, 0, 0, 2.368, 1.571, 0, 1.214, 0.316, 1)
      vanes(0.49, -0.122, 0.392, 0.363)
      lens(-0.426, 0.029, 0.621, 0.621)
      rib(0.637, -0.137, 0.579, 0.089, 9, 0.623, black)
      dot(peach, 0.77, 0.478, 0.071, 0.639, 0.08)
      feet(0.821, -0.794)
      break

    case 21:
      housing(pink, 0, -0.074, 2.102, 1.813, 0, 1.024, 0.36, 1)
      b(shell, 0, 0.826, 1.819, 0.519, 0, 0.84, 0.151)
      for (let y of [-0.247, -0.451]) {
        b(bright, 0, y, 1.624, 0.176, 0.193, 0.169)
      }
      !(function stripes(y, z, w = 0.09) {
        row(4, (i, j) => b([red, lemon, rim, sky][i], j * w, y, w, 0.29, z, 0.028, 0.005))
      })(0.719, 0.527, 0.098)
      lens(0.114, -0.08, 0.625, 0.538)
      dial(-0.671, 0.372, 0.202, 0.53)
      b(milk, 0.668, 0.699, 0.411, 0.224, 0.496, 0.117)
      b(black, 0, -0.836, 1.389, 0.072, 0.514, 0.044)
      b(blueglass, -0.026, 0.854, 1.264, 0.095, 0.431, 0.066)
      feet(0.609, -0.985)
      break

    case 22:
      housing(lemon, 0, 0, 1.917, 2.211, 0, 0.649, 0.211, 0)
      for (let x of [-0.345, 0.345]) {
        driver(x, 0.161, 0.281, 0.116)
      }
      screen(0, 0.212, 1.686, 1.16, 0.34)
      b(warm, 0, 0.216, 1.443, 0.899, 0.419, 0.067)
      for (let x of [-0.345, 0.345]) {
        dot(black, x, 0.21, 0.315, 0.465, 0.044)
        ring(steel, x, 0.21, 0.167, 0.068, 0.495)
        row(6, (i) => {
          let a = (i * TAU) / 6
          dot(black, x + 0.132 * cs(a), 0.21 + 0.132 * sn(a), 0.021, 0.522, 0.013, 10)
        })
      }
      row(4, (i, j) => b(3 === i ? red : milk, 0.371 * j, -0.688, 0.328, 0.195, 0.383, 0.185))
      rib(0, 0.941, 0.13, 0.088, 10, 0.329, seam, !0)
      break

    case 23:
      housing(peach, 0, 0, 2.417, 2.106, 0, 0.483, 0.204, 1)
      driver(-0.163, 0.044, 0.726, 0.05)
      dot(black, -0.163, 0.044, 0.938, 0.302, 0.091, 96)
      row(10, (i) => ring(shadow, -0.163, 0.044, 0.899 - 0.047 * i, 0.016, 0.355, 0.015, 96))
      dot(lemon, -0.163, 0.044, 0.348, 0.367, 0.038)
      dot(bright, -0.163, 0.044, 0.067, 0.414, 0.068)
      dial(0.923, -0.668, 0.142, 0.268, milk)
      dot(steel, 0.917, 0.741, 0.176, 0.398, 0.222)
      wire(
        bright,
        [
          [0.91, 0.773, 0.531],
          [0.893, 0.22, 0.537],
          [0.732, -0.167, 0.515],
          [0.554, -0.391, 0.503],
        ],
        0.041,
        21,
      )
      b(shell, 0.527, -0.421, 0.174, 0.241, 0.511, 0.158, 0.042, -0.64)
      break

    case 24:
      housing(lilac, 0, 0, 1.605, 2.367, 0, 0.806, 0.697, 0)
      for (let s of [-1, 1]) {
        b(black, 0.358 * s, 0.525, 0.521, 0.527, 0.36, 0.108)
        b(milk, 0.372 * s, 0.484, 0.707, 1.146, 0.446, 0.144, 0.297)
      }
      ribbon(0, 0, 0.103, 0.192, 1.418)
      b(black, 0, 0.453, 0.248, 0.647, 0.509, 0.087, 0.099)
      b(peach, 0, 0.457, 0.179, 0.521, 0.554, 0.096, 0.086)
      rib(0, 0.445, 0.169, 0.048, 9, 0.611, seam)
      ring(milk, 0, -0.654, 0.203, 0.043, 0.419, 0.023)
      break

    case 25:
      b(shell, -0.44, -0.469, 0.574, 1.46, 0, 0.576, 0.219, -0.22)
      heat(-0.44, -0.455, 0.314, 0.68, 0.18)
      b(rim, -0.454, -0.644, 0.446, 0.989, 0.267, 0.16, 0.131, -0.22)
      housing(peach, -0.019, 0.454, 2.328, 0.992, -0.114, 0.785, 0.317, 2)
      vanes(-0.416, 0.454, 0.409, -0.138)
      heat(0.579, 0.444, 0.746, 0.554, -0.138)
      dot(shell, -0.443, 0.467, 0.697, 0.223, 0.492)
      coil(-0.443, 0.467, 0.57, 0.44)
      ring(rim, -0.443, 0.467, 0.625, 0.091, 0.619, 0.116)
      row(16, (i) => {
        let a = (i * TAU) / 16
        box(steel, 0.29 * cs(a) - 0.443, 0.467 + 0.29 * sn(a), 0.68, 0.538, 0.027, 0.035, a)
      })
      dot(shell, -0.443, 0.467, 0.135, 0.689, 0.08)
      dial(-0.417, -0.485, 0.134, 0.379)
      rib(0.717, 0.44, 0.071, 0.536, 6, 0.295, seam, !0)
      break

    case 26:
      ring(lacquer, 0.562, 0.012, 0.641, 0.173, 0, 0.35)
      b(rim, -0.885, 0.393, 0.478, 0.364, 0, 0.504, 0.12, -0.496)
      housing(rim, -0.157, -0.122, 1.645, 1.794, 0, 1.295, 0.427, 2)
      heat(-0.16, -0.66, 1.16, 0.408, 0.221)
      driver(-0.117, -0.106, 0.494, -0.205)
      board(-0.151, -0.134, 1.134, 0.669, 0.29)
      b(bright, -0.157, 0.729, 1.507, 0.15, 0, 1.05)
      b(shell, -0.157, 0.879, 1.506, 0.197, 0, 1.097)
      b(lemon, -0.14, 1.055, 0.437, 0.206, 0, 0.358)
      b(lacquer, -0.151, -1.053, 1.73, 0.199, 0, 1.21)
      b(blueglass, -0.151, -0.149, 0.218, 1.08, 0.671, 0.104, 0.091)
      rib(-0.153, -0.114, 0.141, 0.097, 9, 0.73, cyan)
      break

    case 28:
      housing(sky, 0, -0.127, 2.431, 1.572, 0, 0.755, 0.227, 1)
      wire(
        foot,
        [
          [-0.847, 0.597, 0],
          [-0.813, 0.922, 0],
          [0, 0.99, 0],
          [0.813, 0.922, 0],
          [0.847, 0.597, 0],
        ],
        0.063,
      )
      driver(-0.471, -0.12, 0.46, 0.148)
      speaker(-0.471, -0.12, 0.641, 0.418)
      screen(0.628, 0.306, 0.788, 0.296, 0.419)
      rib(0.629, 0.308, 0.058, 0.121, 10, 0.497, lemon, !0)
      for (let x of [0.411, 0.864]) {
        dial(x, -0.168, 0.208, 0.429, milk)
      }
      rib(0.646, -0.578, 0.688, 0.078, 3, 0.404, navy)
      feet(0.808, -0.878)
      break

    case 29:
      b(milk, 0, 0.636, 1.471, 0.678, -0.519, 0.038, 0.041)
      housing(rim, 0, -0.079, 2.32, 1.35, 0, 1.256, 0.208)
      b(shell, 0, 0.358, 2.279, 0.428, 0.529, 0.388, 0.115)
      for (let y of [-0.31, 0.034]) {
        b(steel, 0, y, 1.955, 0.125, 0.368, 0.119)
      }
      row(4, (i, j) => b([sky, pink, lemon, black][i], 0.191 * j, 0.047, 0.16, 0.31, 0.491, 0.201))
      b(black, 0, -0.342, 1.963, 0.413, 0.65, 0.09)
      b(steel, 0, -0.257, 1.842, 0.139, 0.702, 0.123)
      b(milk, 0, -0.581, 1.399, 0.731, 0.937, 0.042, 0.022)
      b(sky, 0, -0.579, 1.29, 0.566, 0.967, 0.02, 0.022)
      dot(lemon, -0.27, -0.533, 0.165, 0.987, 0.035)
      dial(0.857, 0.381, 0.118, 0.734)
      break

    case 30:
    case 31:
    case 32:
    case 33: {
      label = 'Arcade bomb'
      const p = catalog[id],
        a = p.lean,
        enamel = 30 === id || 33 === id ? satin : charcoal
      put(new T.SphereGeometry(p.radius, 48, 32), enamel, 0, p.centerY)
      put(
        new T.CylinderGeometry(0.22, 0.234, 0.25, 32).rotateZ(-a),
        enamel,
        0.99 * sn(a),
        p.centerY + 0.99 * cs(a),
      )
      wire(
        twine,
        [
          [1.08 * sn(a), p.centerY + 1.08 * cs(a), 0],
          [1.35 * sn(a), p.centerY + 1.35 * cs(a), 0],
          [0.64 * p.x, p.y + 0.065, 0],
          [p.x, p.y, 0],
        ],
        0.065,
      )
      put(new T.SphereGeometry(0.09, 16, 12), ember, p.x, p.y)
      break
    }

    default:
      throw Error('Unknown appliance')
  }
}
