import * as T from 'three'
import { Batch, v, TAU, gold, brass, dark, bone, red, iron } from './geometry.js'
import { post } from './inlay.js'
import { palettes } from './radiance.js'
const PI = Math.PI,
  half = PI / 2
const stone = 0xd6cfc5,
  slate = 0x9facca
const mould = [
  [0.94, 0],
  [1, 0.12],
  [0.98, 0.2],
  [0.82, 0.27],
  [0.8, 0.4],
  [0.85, 0.49],
  [0.78, 0.56],
  [0.71, 0.6],
  [0.67, 0.78],
  [0.6, 0.93],
  [0.6, 1],
]
export function candelabra(b, x, y, z, rand, n = 4, stem = true) {
  if (stem) {
    b.lathe(
      x,
      y,
      z,
      [
        [0.32, 0],
        [0.34, 0.06],
        [0.24, 0.13],
        [0.1, 0.18],
        [0.07, 0.42],
        [0.12, 0.48],
        [0.055, 0.55],
        [0.055, 0.96],
        [0.21, 1.08],
        [0.37, 1.14],
        [0.4, 1.19],
        [0.38, 1.23],
        [0.02, 1.21],
      ],
      brass,
      13,
    )
    b.cyl(x, y + 0.87, z, 0.09, 0.09, 0.09, gold, 13)
    y += 1.22
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2.399,
      r = i === 0 ? 0 : 0.21 * Math.sqrt(i / n) * 1.4,
      X = x + r * Math.sin(a),
      Z = z + r * Math.cos(a),
      h = 0.13 + 0.31 * rand()
    b.cyl(X, y + h / 2, Z, 0.049, 0.04, h, 0xffe7bc, 0, 7)
    b.ell(X, y + h + 0.061, Z, 0.029, 0.081, 0.029, 0xffab31, 14, 0.06, 0, 0.19, 5)
    if (!i) b.ell(X, y + h + 0.044, Z, 0.022, 0.04, 0.022, 0xffef96, 14, 0, 0, 0, 5)
  }
}
export function chain(b, a, c, n = 15, tint = brass, sag = 0.33, s = 0.1) {
  // Sample by arc length. Both planes of the link contain the tangent,
  // preventing the vertical gaps of alternating world-aligned rings.
  const axis = c.clone().sub(a),
    span = axis.length()
  if (span < 0.002) return
  const N = 42,
    arc = [0]
  let old = a
  const point = (t) =>
    a
      .clone()
      .addScaledVector(axis, t)
      .addScaledVector(v(0, -sag, 0), Math.sin(PI * t))
  for (let k = 1; k <= N; k++) {
    const p = point(k / N)
    arc.push(arc[k - 1] + old.distanceTo(p))
    old = p
  }
  const count = Math.max(2, Math.min(Math.ceil(n * 1.58), Math.round(arc[N] / (1.44 * s))))
  const radius = arc[N] / (count * 1.43)
  const side = v(-axis.z, 0, axis.x)
  if (side.lengthSq() < 0.0001) side.set(0.94, 0, -0.28)
  side.normalize()
  const tangent = v(),
    y = v(),
    up = v(),
    m = new T.Matrix4(),
    q = new T.Quaternion()
  let k = 1
  for (let i = 0; i <= count; i++) {
    const length = (i / count) * arc[N]
    while (k < N && arc[k] < length) k++
    const t = (k - 1 + (length - arc[k - 1]) / Math.max(1e-7, arc[k] - arc[k - 1])) / N,
      p = point(t)
    tangent.copy(axis)
    tangent.y -= sag * PI * Math.cos(PI * t)
    tangent.normalize()
    y.copy(side).applyAxisAngle(tangent, (i % 2) * half + 0.16)
    up.crossVectors(tangent, y).normalize()
    q.setFromRotationMatrix(m.makeBasis(tangent, y, up))
    b.ring(p.x, p.y, p.z, radius, radius * 0.234, tint, 13, q, 0, 0, 8)
  }
}
export function chime(b, x, y, z, s, col = brass) {
  b.lathe(
    x,
    y,
    z,
    [
      [0.02, 0.99],
      [0.12, 1.03],
      [0.23, 0.97],
      [0.244, 0.94],
      [0.3, 0.86],
      [0.31, 0.66],
      [0.345, 0.39],
      [0.403, 0.25],
      [0.54, 0.15],
      [0.555, 0.11],
      [0.52, 0.08],
      [0.49, 0.08],
      [0.35, 0.24],
      [0.22, 0.54],
      [0.001, 0.88],
    ],
    col,
    13,
    24,
    s,
  )
  for (const [r, h] of [
    [0.49, 0.187],
    [0.39, 0.287],
    [0.322, 0.695],
    [0.31, 0.825],
  ])
    b.ring(x, y + s * h, z, r * s, 0.017 * s, gold, 13, half, 0, 0, 24)
  b.cyl(x, y + 0.39 * s, z, 0.027 * s, 0.032 * s, 0.795 * s, iron, 13)
  b.ell(x, y, z, 0.1 * s, 0.14 * s, 0.1 * s, gold, 13)
  b.ring(x, y + 1.07 * s, z, 0.101 * s, 0.038 * s, gold, 13, 0, 0, 0, 10)
}
export function rose(b, x, y, z, r, col = brass, tips = 12, glow = true) {
  b.ring(x, y, z, r, 0.034 * r, col, 13, 0, 0, 0, 40)
  b.ring(x, y, z, r * 0.88, 0.012 * r, gold, 13, 0, 0, 0, 32)
  for (let i = 0; i < tips; i++) {
    const a = (TAU * i) / tips,
      s = Math.sin(a),
      c = Math.cos(a)
    b.rod(
      v(x + s * r * 0.22, y + c * r * 0.22, z),
      v(x + s * r * 0.9, y + c * r * 0.9, z),
      0.018 * r,
      col,
      13,
      0.011 * r,
      5,
    )
    b.ring(x + s * r * 0.65, y + c * r * 0.65, z, 0.14 * r, 0.014 * r, col, 13, 0, 0, 0, 9)
    if (i % 2 === 0) b.rock(x + s * r, y + c * r, z, 0.04 * r, 0.147 * r, 0.027 * r, gold, 13, 0, 0, -a)
  }
  b.ring(x, y, z, r * 0.285, r * 0.04, col, 13, 0, 0, 0, 20)
  b.ell(x, y, z - 0.027 * r, 0.18 * r, 0.18 * r, 0.06 * r, glow ? 0xff9129 : brass, glow ? 14 : 13)
}
export function arch(b, x, y, z, width, h, col = stone, trim = brass, t = 0.24, depth = 0.62, style = 0) {
  // The mouldings share the same two pointed arcs as the actual doorway.
  const rise = width * 0.73,
    base = h - rise,
    w = width * 0.5
  for (const side of [-1, 1]) {
    const a = x + side * (w + t * 0.52)
    b.box(a, y + base * 0.5, z, t, base, depth, col, 2)
    b.cyl(a, y + base * 0.5, z + depth * 0.5, t * 0.266, t * 0.26, base, col, 2, 8, 0, 0, 0, 1, 2)
    for (const k of [0, 0.16, base - 0.15, base])
      b.box(a, y + k + 0.012, z, t * 1.42, 0.117, depth * 1.24, k === base ? trim : col, k === base ? 13 : 2)
    let curve = []
    for (let j = 0; j <= 12; j++) {
      let p = j / 12
      const cx = Math.cos(p * 1.366),
        cy = Math.sin(p * 1.366)
      const pt = v(x + side * (((w + t * 0.52) * (cx - 0.203)) / 0.797), y + base + (rise * cy) / 0.979, z)
      if (j) b.beam(curve.at(-1), pt, t, depth, j === 11 && style ? trim : col, j === 11 && style ? 13 : 2)
      curve.push(pt)
    }
    b.curve(
      curve.map((p) => v(p.x, p.y, p.z + depth * 0.54)),
      t * 0.215,
      trim,
      13,
      12,
      5,
    )
  }
  b.rock(x, y + h, z + depth * 0.51, t * 0.72, t * 1.76, 0.13, trim, 13)
}
export function doorway(b, r, g, rand, sources) {
  const p = palettes[r.id],
    col = r.id === 4 ? 0xffebd1 : 0xbcb7ac
  const angle = Math.atan2(-g.dx, -g.dz)
  b.with(g.fx, 0, g.fz, angle, (b) => {
    b.box(0, 0.025, 0.81, 4.84, 0.08, 1.82, 0xa6a6ac, 1)
    b.box(0, 0.084, 0.7, 3.75, 0.06, 1.58, 0xd0c9bf, 7)
    arch(b, 0, 0, 0, 3.88, 5.92, col, gold, 0.59, 1.17, 1)
    arch(b, 0, 0, 0.32, 3.41, 5.49, 0xcebba5, brass, 0.158, 0.46, 1)
    arch(b, 0, 0, 0.29, 3.21, 5.31, brass, 0xffdf9d, 0.069, 0.21, 0)
    for (const k of [-1, 1]) {
      const x = k * 2.28
      b.box(x, 2.36, 0.13, 0.92, 4.78, 1.06, col, 6, 0, 0, 0, 1 / 10, 1)
      b.box(x, 0.61, 0.29, 1.37, 1.17, 1.48, col, 2)
      b.box(x, 1.18, 0.29, 1.45, 0.157, 1.58, brass, 13)
      for (let i = -1; i <= 1; i++)
        b.cyl(x + i * 0.245, 2.47, 0.87, 0.14, 0.125, 2.53, 0xcdbdaf, 2, 9, 0, 0, 0, 1, 3)
      for (const h of [1.4, 3.42, 3.78, 4.2]) b.box(x, h, 0.37, 1.1, 0.136, 1.19, gold, 13)
      post(b, g.to, x, k)
      candelabra(b, x, 1.3, 1.06, rand, 5, false)
      b.cyl(x, 4.71, 0.29, 0.68, 0.18, 1.21, col, 2, 4, 0, 0.78)
      b.cyl(x, 5.73, 0.29, 0.18, 0.005, 1.24, gold, 13, 7)
      b.rod(v(x, 4, 0.06), v(0.28 * k, 6.21, 0.06), 0.147, col, 2, 0.104)
      chain(b, v(k * 2.52, 4.38, 0.7), v(0.64 * k, 5.96, 0.67), 14, brass, 0.46)
    }
    rose(b, 0, 6.05, 0.77, 0.67, brass, 16)
    b.cyl(0, 7.14, 0.75, 0.05, 0.008, 1, gold, 13, 6)
  })
  sources.push({
    x: g.fx - g.dx,
    z: g.fz - g.dz,
    color: g.to === 16 ? 0xff5928 : 0x46dfff,
    gain: 1.21,
    radius: 2.55,
  })
}
export function landmarkColumn(b, x, z, h, rad, kind, r, random) {
  const cool = [1, 3, 7, 8].includes(r.id)
  const col = kind === 'tree' ? 0xfff3dc : cool ? 0xb1c0d0 : 0xe0cec0
  b.box(x, 0.12, z, rad * 2.18, 0.26, rad * 2.18, col, 2, PI / 4)
  b.lathe(x, 0.19, z, mould, col, 2, 12, rad * 1.15)
  b.cyl(x, h * 0.5, z, rad * 0.64, rad * 0.47, h - 0.12, col, 2, 12, 0, 0, 0, 2, h * 0.39)
  for (let j = 0; j < 8; j++) {
    let a = (j * PI) / 4,
      X = x + Math.sin(a) * rad * 0.59,
      Z = z + Math.cos(a) * rad * 0.59
    b.cyl(X, h * 0.5, Z, rad * 0.115, rad * 0.096, h * 0.81, col, 2, 6, 0, 0, 0, 1, h * 0.35)
  }
  for (const [k, s, l] of [
    [0.46, 0.88, 0.076],
    [0.81, 0.817, 0.062],
    [1.24, 0.76, 0.12],
    [1.49, 0.72, 0.14],
    [h - 0.56, 0.71, 0.16],
    [h - 0.3, 0.81, 0.14],
    [h, 0.955, 0.18],
  ])
    if (k < h + 0.1) b.cyl(x, k, z, rad * s, rad * s, l, l === 0.14 ? gold : col, l === 0.14 ? 13 : 2, 12)
  if (kind === 'tree') {
    for (let j = 0; j < 5; j++) {
      const a = (TAU * j) / 5,
        S = Math.sin(a),
        C = Math.cos(a)
      b.rod(
        v(x + 0.24 * S, h * 0.68, z + 0.24 * C),
        v(x + 1.46 * S, h + 1, z + 1.46 * C),
        0.385,
        col,
        2,
        0.29,
      )
      for (let f of [-1, 1])
        b.rod(
          v(x + 1.4 * S, h + 0.93, z + 1.4 * C),
          v(x + 3.7 * S + f * C, h + 3.02, z + 3.7 * C - f * S),
          0.28,
          col,
          2,
          0.133,
        )
    }
    b.ring(x, h, z, 1.23, 0.047, gold, 13, half, 0, 0, 32)
  } else if (kind === 'ruin') {
    for (let i = 0; i < 9; i++) {
      let a = i * 2.4
      b.rock(
        x + rad * 0.38 * Math.sin(a),
        h + 0.13,
        z + rad * 0.38 * Math.cos(a),
        0.31,
        0.16 + 0.66 * random(),
        0.29,
        col,
        2,
        0,
        a,
        0.29,
      )
    }
  }
}

export function walls(b, r, random, sources) {
  const p = palettes[r.id],
    col = r.id === 4 ? 0xf2e7d2 : [1, 7, 8].includes(r.id) ? 0x99a6b9 : 0xc0afa1
  const ruin = [1, 5, 7, 9, 13, 16].includes(r.id)
  for (let side = 0; side < 4; side++) {
    const [x, z] = [
        [0, -r.h],
        [r.w, 0],
        [0, r.h],
        [-r.w, 0],
      ][side],
      w = side % 2 ? r.h : r.w
    const door = r.doors.find((g) => g.side === side),
      ang = -side * half
    if (door) doorway(b, r, door, random, sources)
    b.with(x, 0, z, ang, (b) => {
      const bays = 3,
        start = door ? 2.6 : 0,
        W = (w - start) / bays
      for (const s of [-1, 1]) {
        const cx = s * (w + start) * 0.5,
          span = w - start
        b.box(cx, -0.32, 0, span, 0.84, 1.8, col, 1, 0, 0, 0, span / 3, 0.61)
        b.box(cx, 0.48, 0, span, 0.9, 1.34, col, 2, 0, 0, 0, span / 4, 1)
        b.box(cx, 1, 0, span, 0.22, 1.45, col, 2, 0, 0, 0, span / 3, 0.27)
        for (let j = 0; j < bays; j++) {
          const a = s * (start + W * (j + 0.5)),
            h = r.id === 4 || r.id === 3 ? 10.75 : ruin ? 3.1 + random() * 4.25 : 7.58
          const broken = ruin && random() < 0.43
          if (!broken) {
            if (!ruin) b.box(a, h * 0.5, -0.87, W + 0.09, h + 2, 0.42, col, 2, 0, 0, 0, 1.1, 3)
            arch(b, a, 1.04, -0.094, W - 0.68, h - 1.02, col, r.id === 4 ? gold : col, 0.34, 1)
            if ([3, 4].includes(r.id)) {
              const k = r.id === 3 ? (j === 0 ? 2 : 0) : (side < 2 ? s : -s) > 0 ? 2 : 0
              for (let u = 0; u < 2; u++) {
                const m = a + (u - 0.5) * (W - 0.92) * 0.47
                b.box(m, h * 0.48, -0.42, (W - 1) * 0.48, h * 0.751, 0.11, 0xedd6bd, 9 + k + ((j + u) % 2))
                arch(b, m, 1.1, -0.155, (W - 1) * 0.48, h * 0.73, col, brass, 0.12, 0.33)
              }
              rose(b, a, h * 0.835, 0.31, W * 0.15, gold, 10, true)
            } else if (!ruin) {
              b.box(a, h * 0.48, -0.45, W - 0.65, h * 0.58, 0.33, col, 6, 0, 0, 0, 3 / 11, 1)
              b.box(a, 1.78, 0.05, W - 0.43, 1.16, 0.36, col, 5)
              if (r.id === 14) {
                for (let n = 0; n < 6; n++) {
                  b.box(a, 1.42 + n * 0.73, 0.44, W - 0.59, 0.105, 0.62, 0x492722)
                  let t = -W * 0.5 + 0.48
                  while (t < W * 0.5 - 0.54) {
                    const thick = 0.1 + random() * 0.22,
                      H = 0.34 + random() * 0.3
                    b.box(
                      a + t,
                      1.5 + n * 0.73 + H * 0.5,
                      0.435,
                      thick,
                      H,
                      0.49,
                      [0x573628, 0x723526, 0x836045, 0x374b45][Math.floor(random() * 4)],
                      0,
                      0,
                      0,
                      (random() - 0.5) * 0.18,
                    )
                    t += thick + 0.014
                  }
                }
              }
            } else if (r.id === 1) {
              for (let m = -3; m <= 3; m++)
                b.cyl(a + m * 0.34, h * 0.32, -0.37, 0.023, 0.022, h * 0.578, iron, 13, 5)
              rose(b, a, h * 0.64, -0.29, W * 0.19, iron, 10, false)
            }
          }
          if (j > 0 || (!door && s === 1)) {
            const X = s * (start + W * j)
            b.box(X, h * 0.5, -0.29, 1.03, h, 1.58, col, 2, 0, 0, 0, 1, h / 3)
            b.cyl(X, h * 0.5, 0.55, 0.325, 0.28, h, col, 2, 8, 0, 0, 0, 1, h / 3)
            b.box(X, 1.31, 0.245, 1.134, 0.22, 1.58, brass, 13)
            b.box(X, h - 0.2, 0.06, 1.253, 0.46, 1.87, col, 2)
            if (j === 1 || r.id === 1) {
              candelabra(b, X, 0.14, 1.24, random, 4)
              sources.push({
                x: x + X * Math.cos(ang) + Math.sin(ang) * 1.24,
                z: z - X * Math.sin(ang) + Math.cos(ang) * 1.24,
                radius: 2.21,
                gain: 1.5,
                color: p[6],
              })
            }
          }
          if (!ruin) {
            b.box(a, h + 0.19, 0, W + 0.034, 0.729, 1.28, col, 5)
            for (const y of [h - 0.22, h + 0.66])
              b.box(a, y, 0, W + 0.045, 0.16, 1.46, col, 2, 0, 0, 0, 1, 0.1)
          } else {
            for (let j = 0; j < 4; j++) {
              const R = 1.65 + random() * 3.4
              b.rock(
                a + random() * 3 - 1.5,
                random() * 1.26 - 1,
                -5.5 - random() * 4,
                R,
                R * (0.37 + random() * 1.5),
                R,
                slate,
                1,
                0,
                random() * TAU,
                random() * 0.5,
              )
            }
          }
        }
      }
    })
  }
}
export function prop(b, o, r, rand, sources) {
  const { x, z, r: rad, kind } = o,
    p = palettes[r.id]
  const h = kind === 'tree' ? 7.5 : 2.77 + rand() * 2.35
  switch (kind) {
    case 'tomb':
      for (let i = 0; i < 3; i++)
        b.box(
          x,
          0.22 + 0.33 * i,
          z,
          1.58 + (i === 1 ? -0.29 : 0),
          0.36,
          2.15 + (i === 1 ? -0.32 : 0),
          0xb5a999,
          i === 1 ? 5 : 2,
          0.02,
        )
      b.box(x, 1.13, z, 1.38, 0.08, 2.12, 0xa49b87, 7, 0.073)
      b.ell(x, 1.21, z, 0.29, 0.18, 0.82, bone, 2)
      b.ell(x, 1.37, z - 0.65, 0.18, 0.19, 0.2, bone, 2)
      candelabra(b, x + 0.45, 1.205, z + 0.7, rand, 3, false)
      break
    case 'pipe':
      for (let j = -3; j <= 3; j++) {
        const k = h * 1.4 + 0.65 * (3 - Math.abs(j)),
          u = x + j * 0.32
        b.cyl(u, k * 0.5, z, 0.159, 0.159, k, 0x948051, 13, 12)
        b.cyl(u, k + 0.009, z, 0.139, 0.138, 0.014, 0x0e1014, 0, 10)
        for (const y of [1.22, 2, k - 0.21]) b.cyl(u, y, z, 0.179, 0.179, 0.124, gold, 13, 10)
        b.box(u, 1.76, z + 0.141, 0.18, 0.25, 0.056, dark)
      }
      b.box(x, 0.42, z, 2.42, 0.9, 1.04, stone, 6)
      break
    case 'pier':
    case 'reed':
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4,
          t = h * (0.36 + 0.28 * rand()),
          X = x + Math.cos(a) * 0.38,
          Z = z + Math.sin(a) * 0.38
        b.cyl(X, t / 2, Z, 0.215, 0.17, t, 0x895f43, 1, 7, rand() * 0.12)
        b.cyl(X, t * 0.64, Z, 0.238, 0.233, 0.135, brass, 13, 8, rand() * 0.12)
      }
      for (let i = 0; i < 42; i++) {
        let a = i * 2.41,
          R = 0.54 + rand() * 0.91,
          X = x + R * Math.sin(a),
          Z = z + R * Math.cos(a)
        b.rod(
          v(X, -0.12, Z),
          v(X + 0.34 * rand(), 0.24 + 0.85 * rand(), Z + 0.22),
          0.031,
          i % 2 ? 0x796e39 : 0xaca063,
          0,
          0.001,
          4,
        )
      }
      break
    case 'library':
      break
    case 'cage':
      for (const y of [0.2, 2.4, 2.7]) b.cyl(x, y, z, 1, 1, 0.23, brass, 13, 12)
      for (let j = 0; j < 14; j++) {
        const a = (j * TAU) / 14,
          X = x + 0.968 * Math.sin(a),
          Z = z + 0.968 * Math.cos(a)
        b.cyl(X, 1.53, Z, 0.057, 0.05, 2.67, iron, 13, 6)
        b.rod(v(X, 2.83, Z), v(x, 3.54, z), 0.056, brass, 13)
      }
      chime(b, x, 0.77, z, 1.21)
      break
    case 'obelisk':
      b.box(x, 0.28, z, 1.96, 0.58, 1.96, stone, 2)
      b.box(x, 0.74, z, 1.67, 0.36, 1.67, 0xffcc92, 7)
      b.cyl(x, 2.91, z, 1.04, 0.55, 4.17, stone, 1, 4, 0, PI / 4, 0, 2, 1)
      b.cyl(x, 5.55, z, 0.59, 0.001, 1.24, gold, 13, 4, 0, PI / 4)
      for (let i = 0; i < 4; i++) b.with(x, 0, z, i * half, (b) => rose(b, 0, 3.3, 0.592, 0.431, gold, 8))
      break
    case 'ice':
      for (let i = 0; i < 10; i++) {
        const a = i * 2.41,
          H = (0.37 + rand()) * 3.68
        b.rod(
          v(x + 0.48 * Math.sin(a), -0.05, z + 0.48 * Math.cos(a)),
          v(x + Math.sin(a), H, z + Math.cos(a)),
          0.29,
          0x83bad4,
          13,
          0.012,
          5,
        )
      }
      chime(b, x, 3.42, z, 1.55)
      break
    case 'chain':
      b.cyl(x, 0.28, z, 1.17, 0.87, 0.61, stone, 2)
      chain(b, v(x, 0.1, z), v(x + 0.86, 11.9, z), 27, brass, 0, 0.312)
      b.ring(x, 1.23, z, 0.78, 0.18, iron, 13)
      break
    case 'spout':
      b.lathe(
        x,
        0,
        z,
        [
          [0.9, 0],
          [1, 0.3],
          [0.75, 0.5],
          [0.61, 1.3],
          [0.98, 1.7],
          [0.91, 1.88],
          [0.58, 1.77],
          [0.41, 1.51],
          [0, 1.5],
        ],
        brass,
        13,
        12,
      )
      b.cyl(x, 1.72, z, 0.81, 0.81, 0.07, 0xff6a18, 15)
      for (let j = 0; j < 9; j++)
        b.rock(
          x + rand() - 0.5,
          1.76,
          z + rand() - 0.5,
          0.11,
          0.061 + rand() * 0.13,
          0.19,
          j % 3 ? dark : 0xfa7d12,
          j % 3 ? 4 : 14,
          0,
          rand() * 2,
          0.23,
        )
      break
    default:
      landmarkColumn(b, x, z, h, rad, kind, r, rand)
      if (kind === 'votive' || kind === 'ruin') candelabra(b, x, h + 0.11, z, rand, 6, false)
  }
  if (!['ice', 'chain', 'pipe', 'pier', 'reed'].includes(kind)) {
    const X = x - Math.sign(x) * rad * 0.78,
      Z = z - Math.sign(z) * rad * 0.78
    candelabra(b, X, 0.06, Z, rand, rand() > 0.4 ? 5 : 3, false)
    sources.push({
      x: X,
      z: Z,
      color: p[6],
      gain: kind === 'spout' ? 2.8 : 0.98,
      radius: kind === 'spout' ? 2.92 : 1.48,
    })
  }
}
