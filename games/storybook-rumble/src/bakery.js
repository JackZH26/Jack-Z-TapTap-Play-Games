import { T, mesh, group, cyl, ball, hoop, box, rod } from './shapes.js'

import { form } from './sculpt.js'

import { random, tau } from './sim.js'

const { sin, cos, PI } = Math

export const milk = 0xfff4e3,
  cream = 0xffdfbd,
  berry = 0xf32949,
  pink = 0xff7099,
  blue = 0x53d3e8,
  mint = 0x55d8a5,
  jam = 0xb82650,
  cocoa = 0x803733,
  gold = 0xffb449,
  sponge = 0xffbf66,
  baked = 0xcc652d,
  vanilla = 0xffda91

export const coat = (o, n = 8) => {
  o.userData.finish = n
  return o
}

export const dot = (o, c, x, y, z, w, h = w, d = w, n = 10) => coat(ball(o, c, x, y, z, w, h, d, n))

export function ring(o, c, y, r, w, n = 32) {
  let q = coat(hoop(o, c, 0, y, 0, r, w, n))
  q.rotation.x = 0.5 * PI
  return q
}

function skin(o, n, m, color, fn, id = 8) {
  let v = [],
    idx = [],
    col = []
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      let [x, y, z, l = 1] = fn((i * tau) / n, j, i)
      v.push(x, y, z)
      col.push(l, l, l)
      if (j) {
        let k = (j - 1) * n + i,
          b = (j - 1) * n + ((i + 1) % n)
        idx.push(k, b, b + n, k, b + n, k + n)
      }
    }
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.userData.rings = [n, m, !0, 8 === id && 9 === m]
  g.setIndex(idx)
  g.computeVertexNormals()
  return coat(mesh(o, g, color), id)
}

export function bun(o, c, y, r, h, n = 24) {
  let f = coat(
    form(
      o,
      c,
      [
        [0, 0.001],
        [0.003, 0.86, 0.86, 0, 0.53],
        [0.068, 0.97, 0.97, 0, 0.75],
        [0.24, 1],
        [0.73, 1],
        [0.92, 0.97],
        [1, 0.85],
        [1, 0.001],
      ],
      n,
    ),
    7,
  )
  f.scale.set(r, h, r)
  f.position.y = y
  return f
}

export function glaze(o, c, y, r, h, n = 10, hole = 0) {
  return skin(o, n * (r > 1.2 ? 13 : 9), 9, c, (a, j) => {
    let d =
      (0.5 + 0.5 * cos(n * a + 0.42 * sin(3 * a))) ** 0.832 *
      (0.701 + 0.226 * sin(3 * a + 0.9) + 0.139 * cos(5 * a))
    let [w, t, k] = [
      [0.913, -0.008 - d, 0.48],
      [0.996, -0.17 - d, 0.742],
      [1.043, -0.079 - 0.949 * d, 0.98],
      [1.066, 0.266 - 0.592 * d, 1],
      [1.005, 0.68 - 0.14 * d, 1.04],
      [0.88, 0.932, 1.07],
      [hole ? 0.59 : 0.62, 1, 1.04],
      [hole ? hole + 0.055 : 0.27, hole ? 0.78 : 1, 1],
      [hole || 0.002, hole ? -0.145 : 1, 0.97],
    ][j]
    return [sin(a) * w * r, y + h * t, cos(a) * w * r, k]
  })
}

export function whip(o, x, y, z, r, h = 0.9 * r, c = milk, segments = 28) {
  let p = group(o, x, y, z)
  p.scale.set(r, h, r)
  let rows = [
    [0, 0.005],
    [0.012, 0.77],
    [0.136, 0.946],
    [0.318, 0.899],
    [0.511, 0.704],
    [0.657, 0.47],
    [0.751, 0.376],
    [0.833, 0.247],
    [0.921, 0.124],
    [1, 0.007],
  ]
  return skin(
    p,
    segments,
    rows.length,
    c,
    (a, j) => {
      let [t, w] = rows[j],
        f = cos(7 * a - 8 * t),
        u = w * (1 + 0.156 * f)
      return [
        u * sin(a) + 0.32 * t ** 5,
        t,
        u * cos(a) - 0.164 * t * t,
        0.886 + 0.127 * f - 0.25 * Math.max(0, 1 - 5 * t),
      ]
    },
    9,
  )
}

export function fruit(o, x, y, z, r, full = !0) {
  let p = group(o, x, y, z)
  p.scale.setScalar(r)
  p.rotation.z = -0.179
  coat(
    form(
      p,
      berry,
      [
        [0, 0.1],
        [0.06, 0.68],
        [0.23, 0.925],
        [0.55, 0.991],
        [0.929, 0.877],
        [1.332, 0.643],
        [1.654, 0.394],
        [1.773, 0.19],
        [1.79, 0.008],
      ],
      full ? 22 : 12,
    ),
    8,
  )
  for (let k = 0; k < 5; k++) {
    let q = group(p)
    q.rotation.y = (k * tau) / 5 + 0.23
    let l = dot(q, 0x78bc53, 0.06, 0.103, 0.786, 0.306, 0.085, 0.515, 6)
    l.rotation.x = -0.27
  }
  if (full) {
    for (let j = 0; j < 3; j++) {
      let count = 9 - 2 * j
      for (let k = 0; k < count; k++) {
        let a = (tau * (k + 0.47 * j)) / count,
          w = [0.985, 0.882, 0.652][j]
        let s = dot(p, 0xffdc84, w * sin(a), 0.504 + 0.408 * j, w * cos(a), 0.046, 0.086, 0.046, 4)
        s.rotation.y = a
      }
    }
  }
  dot(p, 0xffafb7, -0.417, 1.231, 0.599, 0.08, 0.134, 0.06, 6)
  return p
}

export function scatter(o, y, r, n, seed, hole = 0.28) {
  let rng = random(seed)
  for (let k = 0; k < n; k++) {
    let a = ((k + 0.53 * rng()) * tau) / n,
      w = hole + (0.815 - hole) * rng()
    let m = dot(
      o,
      [milk, 0xff4767, 0xffd131, 0x21cbcf, 0xff77c1][k % 5],
      sin(a) * w * r,
      y + 0.025 * r,
      cos(a) * w * r,
      0.11 * r,
      0.036 * r,
      0.043 * r,
      6,
    )
    m.rotation.y = rng() * PI
  }
}

export function twist(o, path, width, c = berry, turns = 6, n = 44) {
  const N = Math.max(n, 11 * turns),
    F = path.computeFrenetFrames(N, !1)
  let v = [],
    normals = [],
    arr = [],
    idx = []
  for (let j = 0; j <= N; j++) {
    let t = j / N,
      a = path.getPointAt(t)
    for (let k = 0; k < 2; k++) {
      let rgb = new T.Color(k ? milk : c)
      for (let i = 0; i <= 6; i++) {
        let b = (i / 12 + 0.5 * k + turns * t) * tau
        let d = F.normals[j].clone().multiplyScalar(cos(b)).addScaledVector(F.binormals[j], sin(b))
        let index = arr.length / 3
        v.push(...a.clone().addScaledVector(d, width).toArray())
        normals.push(...d.toArray())
        arr.push(rgb.r, rgb.g, rgb.b)
        if (j && i) {
          let z = index - 12 - 2
          idx.push(z - 1, z, index, z - 1, index, index - 1)
        }
      }
    }
  }
  let B = new T.BufferGeometry()
  for (let [key, value] of [
    ['position', v],
    ['color', arr],
    ['normal', normals],
  ]) {
    B.setAttribute(key, new T.Float32BufferAttribute(value, 3))
  }
  B.setIndex(idx)
  return coat(mesh(o, B, 0xffffff))
}

export function pole(o, x, y, z, r, h, c = berry) {
  return twist(o, new T.LineCurve3(new T.Vector3(x, y, z), new T.Vector3(x, y + h, z)), r, c, 3, 14)
}

export function pop(o, x, y, z, r, c = pink, stick = !0) {
  let p = group(o, x, y, z)
  p.scale.setScalar(r)
  stick && coat(rod(p, milk, [0, -y / r - 0.14, 0], [0, 0, 0], 0.091))
  dot(p, c, 0, 0, 0, 1, 1, 0.29, 20)
  for (let m = 0; m < 2; m++) {
    let pts = []
    for (let k = 0; k <= 36; k++) {
      let a = 0.282 * k + m * PI,
        w = 0.019 + 0.0235 * k
      pts.push(new T.Vector3(cos(a) * w, sin(a) * w, 0.213 - 0.094 * w * w))
    }
    coat(mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 68, 0.143, 8, !1), m ? c : milk))
  }
  stick && bow(p, 0, -1.066, 0.146, 0.62, c === pink ? berry : pink)
  return p
}

export function bow(o, x, y, z, r, c) {
  let q = group(o, x, y, z)
  q.scale.setScalar(r)
  for (let a of [-1, 1]) {
    let d = dot(q, c, 0.487 * a, 0.062, 0, 0.541, 0.344, 0.22)
    d.rotation.z = 0.31 * a
    let m = coat(box(q, c, 0.272 * a, -0.37, -0.051, 0.274, 0.787, 0.14, 0.055))
    m.rotation.z = 0.34 * a
  }
  dot(q, gold, 0, 0, 0.09, 0.235, 0.242, 0.216)
}

export function cookie(o, w, d, h) {
  coat(box(o, baked, 0, 0, 0, w, 0.292, d, 0.113), 7)
  coat(box(o, sponge, 0, 0.119, 0, 0.99 * w, 0.286, 0.994 * d, 0.134), 7)
  for (let i = -1; i <= 1; i++) {
    for (let k = -1; k <= 1; k++) {
      let x = i * w * 0.296,
        z = k * d * 0.263
      cyl(o, baked, x, 0.261, z, 0.064, 0.06, 0.009, 7)
    }
  }
  o.position.y = h
}

export function slice(o, c = milk) {
  let q = group(o)
  q.rotation.y = -0.25
  for (let [y, h, col, w] of [
    [0.168, 0.321, sponge, 1.57],
    [0.55, 0.49, milk, 1.539],
    [0.908, 0.32, sponge, 1.57],
    [1.126, 0.238, c, 1.64],
  ]) {
    coat(box(q, col, 0, y, 0, w, h, w, Math.min(0.112, 0.46 * h)), col === sponge ? 7 : 9)
  }
  for (let k = 0; k < 4; k++) {
    let p = group(q)
    p.rotation.y = (k * PI) / 2
    for (let i = -1; i <= 1; i++) {
      let u = dot(p, berry, 0.477 * i, 0.536, 0.769, 0.193, 0.218, 0.046, 12)
      dot(p, 0xff9589, u.position.x, 0.524, 0.801, 0.107, 0.142, 0.024, 9)
    }
    for (let j = -2; j <= 2; j++) {
      dot(p, c, 0.299 * j, 1.079, 0.738, 0.189, j % 2 ? 0.121 : 0.195, 0.088, 7)
    }
  }
  whip(q, 0, 1.222, 0.02, 0.692, 0.522)
  fruit(q, -0.07, 1.48, 0.063, 0.382)
}

function donut(o, c) {
  bun(o, baked, 0, 0.982, 0.314)
  ring(o, cream, 0.296, 0.795, 0.123)
  ring(o, sponge, 0.647, 0.604, 0.374).scale.z = 1.08
  glaze(o, c, 0.86, 0.98, 0.239, 10, 0.251)
  scatter(o, 1.092, 0.968, 13, c, 0.46)
}

export function shortcake(o, c) {
  bun(o, sponge, 0, 0.96, 1.1)
  bun(o, milk, 0.326, 0.979, 0.346)
  for (let n = 0; n < 10; n++) {
    let a = (n * tau) / 10,
      q = dot(o, berry, 0.945 * sin(a), 0.484, 0.945 * cos(a), 0.176, 0.171, 0.071, 7)
    q.rotation.y = a
  }
  glaze(o, c, 1.019, 0.962, 0.242)
  scatter(o, 1.255, 0.922, 11, c, 0.57)
  whip(o, 0, 1.223, 0, 0.598, 0.476)
  fruit(o, 0, 1.489, 0, 0.319)
}

export function treat(o, r, k) {
  o.scale.setScalar(0.952 * r)
  let recipe = [0, 1, 2, 4, 3, 0, 2, 1, 4, 0, 2, 3, 5, 2, 5, 4, 5, 0, 5, 3][k]
  0 === recipe && slice(o)
  1 === recipe && donut(o, blue)
  2 === recipe && shortcake(o, cocoa)
  if (3 === recipe) {
    let p = group(o)
    p.rotation.y = -0.27
    cookie(p, 1.63, 1.51, 0.156)
    coat(box(p, milk, 0, 0.579, 0, 1.584, 0.437, 1.46, 0.139), 9)
    coat(box(p, berry, 0, 0.64, 0, 1.613, 0.135, 1.47, 0.062))
    let top = group(o)
    top.rotation.y = -0.08
    cookie(top, 1.641, 1.54, 0.879)
    for (let d of [-1, 1]) {
      let b = dot(top, d < 0 ? pink : milk, 0.19 * d, 0.271, 0, 0.105, 0.066, 0.773)
      b.rotation.y = 0.37
    }
  }
  4 === recipe && donut(o, 3 === k ? blue : pink)
  5 === recipe && kiosk(o, k % 8 === 0 ? pink : blue)
}

export function awning(o, x, y, z, w, c) {
  let p = group(o, x, y, z)
  p.scale.setScalar(w / 2)
  for (let i = -3; i <= 3; i++) {
    let col = i % 2 ? c : milk,
      b = coat(box(p, col, 0.281 * i, -0.044, 0.276, 0.284, 0.113, 0.719, 0.047), 9)
    b.rotation.x = 0.452
    dot(p, col, 0.281 * i, -0.216, 0.564, 0.143, 0.143, 0.064, 8)
  }
}

function kiosk(o, c) {
  bun(o, sponge, 0, 0.891, 1.283)
  glaze(o, c, 1.274, 0.97, 0.327, 8)
  coat(box(o, cocoa, 0, 0.697, 0.862, 1.01, 0.756, 0.103, 0.051))
  coat(box(o, gold, 0, 0.726, 0.918, 0.829, 0.617, 0.066, 0.03))
  box(o, berry, 0, 0.432, 1.01, 1.122, 0.135, 0.224)
  awning(o, 0, 1.139, 0.802, 1.337, pink)
  whip(o, 0, 1.587, 0, 0.606, 0.409)
  fruit(o, 0, 1.827, 0.043, 0.304)
}

export function gift(o, i) {
  let c = i % 2 ? 0xe44860 : 0xe66751
  coat(box(o, c, 0, 0.534, 0, 1.314, 1.016, 1.101, 0.127))
  coat(box(o, jam, 0, 0.813, 0, 1.344, 0.146, 1.126, 0.066))
  coat(box(o, c, 0, 1.036, 0, 1.433, 0.332, 1.221, 0.099))
  for (let j of [0, 1]) {
    let m = group(o)
    m.rotation.y = (j * PI) / 2
    coat(box(m, 0xffdd70, 0, 0.661, 0, 0.222, 1.124, j ? 1.455 : 1.25, 0.047), 4)
  }
  for (let d of [-1, 1]) {
    let p = group(o)
    p.rotation.y = 1 === d ? 0 : PI
    let m = coat(hoop(o, 0xffdc5c, 0.221 * d, 1.329, 0, 0.212, 0.077, 12), 4)
    m.scale.y = 0.693
    m.rotation.z = 0.5 * d
    coat(box(p, cocoa, 0, 0.58, 0.577, 0.404, 0.404, 0.082, 0.034)).rotation.z = 0.785
    coat(mesh(p, new T.OctahedronGeometry(0.213), 0x67ecea, 0, 0.586, 0.636), 6)
  }
  dot(o, gold, 0, 1.276, 0, 0.145)
}
