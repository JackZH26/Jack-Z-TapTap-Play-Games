// A fractured cast of the last hour. Each cell has its own recessed sides,
// chipped shoulder and faulted crown. The melt is visible through real gaps.
import * as T from 'three'
import { v, TAU } from './geometry.js'
import { rng } from '../game/dungeon.js'
const { sin, cos, hypot, floor } = Math
const mix = (x, y, t) => x + (y - x) * t
function clip(poly, a, b, c) {
  let next = []
  let last = poly.at(-1),
    old = a * last[0] + b * last[1] - c
  for (const p of poly) {
    const h = a * p[0] + b * p[1] - c
    if (old <= 0 !== h <= 0) {
      const t = old / (old - h)
      next.push([mix(last[0], p[0], t), mix(last[1], p[1], t)])
    }
    if (h <= 0) next.push(p)
    last = p
    old = h
  }
  return next
}
function basalt(b, x, z, poly, color, rand) {
  const off = b.p.length / 3
  const tilt = (rand() - 0.5) * 0.082,
    Y = rand() * 0.071 - 0.018
  const w = rand() ** 2 * 0.038 + 0.006,
    bevel = 0.017 + rand() ** 2 * 0.071
  const a = rand() * TAU,
    t = cos(a),
    s = sin(a)
  const n = poly.length
  const corner = (X, Z, y, slope, u, shade = 1) => {
    const m = hypot(X, Z) || 1
    const q = (m - u) / m,
      xx = x + X * q,
      zz = z + Z * q
    const f = 1 / Math.sqrt(1 + slope * slope)
    const wX = xx + 0.12 * sin(zz * 2.16 + xx * 1.31) + 0.047 * sin(0.46 * xx + zz * 5.51)
    const wZ = zz + 0.101 * sin(xx * 2.51 - zz * 0.44) + 0.041 * cos(zz * 1.6 - xx * 5.51)
    b.p.push(wX, y, wZ)
    b.n.push((X / m) * f * slope, f, (Z / m) * f * slope)
    b.c.push(color.r * shade, color.g * shade, color.b * shade)
    b.q.push((t * xx + zz * s) * 0.374, (t * zz - s * xx) * 0.374, 19)
  }
  for (let j = 0; j < n; j++) {
    const X = poly[j][0] - x,
      Z = poly[j][1] - z
    const d = hypot(X, Z)
    const cut = rand() * 0.015,
      edge = Math.min(w + cut, 0.13 * d)
    const rise = Y + tilt * X - 0.016 * rand()
    corner(X, Z, -0.24, 5.2, edge * 0.92, 0.28)
    corner(X, Z, rise - 0.045, 0.63, edge, 0.76)
    corner(X, Z, rise, 0.131, Math.min(0.38 * d, edge + bevel + rand() * 0.026), 1.18)
  }
  corner(0, 0, Y + rand() * 0.027, 0.0, 0)
  for (let j = 0; j < n; j++) {
    const l = off + j * 3,
      r = off + ((j + 1) % n) * 3
    b.idx.push(
      l,
      l + 1,
      r,
      r,
      l + 1,
      r + 1,
      l + 1,
      l + 2,
      r + 1,
      r + 1,
      l + 2,
      r + 2,
      l + 2,
      off + n * 3,
      r + 2,
    )
  }
}
export function caldera(b, r) {
  const rand = rng(1756123),
    cell = 1.334,
    N = Math.ceil((r.w + 0.4) / cell)
  const seed = []
  for (let i = -N - 1; i <= N + 1; i++)
    for (let j = -N - 1; j <= N + 1; j++) {
      const x = (i + 0.955 * (rand() - 0.5)) * cell,
        z = (j + 0.955 * (rand() - 0.5)) * cell
      seed.push([x, z])
      const compressed = sin(x * 1.13 + 0.42 * z) + 0.96 * cos(z * 0.581 - x * 0.49)
      if (rand() < 0.31 + compressed * 0.273) {
        const t = rand() * TAU,
          c = 1 + (rand() < 0.48 ? Math.floor(rand() * 4) : 0)
        for (let m = 0; m < c; m++)
          seed.push([
            x + (0.187 + 0.49 * rand()) * sin(t + m * 1.82),
            z + (0.176 + 0.417 * rand()) * cos(t + m * 1.86),
          ])
      }
    }
  b.box(0, -0.237, 0, 2 * r.w + 2, 0.18, 2 * r.h + 2, 0x342627, 20)
  const palette = [0x96939b, 0x7d8292, 0x9a94ae, 0xb3afac, 0x86869b, 0x77768b]
  const m = new T.Color()
  for (let i = 0; i < seed.length; i++) {
    const [x, z] = seed[i]
    if (Math.abs(x) > r.w + 0.85 || Math.abs(z) > r.h + 0.85) continue
    let poly = [
      [x - 1.9, z - 1.9],
      [x + 1.9, z - 1.9],
      [x + 1.9, z + 1.9],
      [x - 1.9, z + 1.9],
    ]
    for (let j = 0; j < seed.length; j++) {
      if (i === j) continue
      const a = seed[j][0] - x,
        c = seed[j][1] - z
      if (a * a + c * c > 11.2) continue
      poly = clip(poly, a, c, a * x + c * z + 0.5 * (a * a + c * c))
    }
    basalt(b, x, z, poly, m.set(palette[floor(rand() * palette.length)]), rand)
  }
  // Fine cinders drift between rock plates. A gently rippled, intersecting
  // bed of ash hides the narrower seams and leaves stone outcrops exposed.
  const size = 104,
    offset = b.p.length / 3
  for (let i = 0; i <= size; i++)
    for (let j = 0; j <= size; j++) {
      const x = ((2 * i) / size - 1) * (r.w + 0.271),
        z = ((2 * j) / size - 1) * (r.h + 0.271)
      const y =
        0.069 * sin(0.97 * x + 0.28 * z + sin(0.76 * z)) +
        0.043 * cos(1.12 * z - x * 0.316) +
        0.032 * sin(x * 2.4 + z * 1.6) +
        rand() * 0.061
      b.p.push(x, Math.max(-0.134, Math.min(0.061, y - 0.073)), z)
      b.n.push(0.04 * sin(x), 0.996, 0.051 * cos(z))
      b.c.push(0.147, 0.134, 0.168)
      b.q.push(0.242 * x, 0.242 * z, 21)
      if (i < size && j < size) {
        const h = offset + i * (size + 1) + j
        b.idx.push(h, h + 1, h + size + 1, h + size + 1, h + 1, h + size + 2)
      }
    }
  // A fragmentary instrument of brass remains trapped in the lava.
  const point = (a, r, y) => v(r * sin(a), y, r * cos(a))
  for (let k = 0; k < 80; k++) {
    const a = (k * TAU) / 80
    if (cos(a * 3 - 0.28) + 0.4 * sin(a * 7) < -0.46 || rand() < 0.14) continue
    const y = 0.014 + 0.045 * rand()
    for (let d of [5.27, 5.47])
      b.beam(point(a, d, y), point(a + 0.079, d, y + 0.006), d < 5.3 ? 0.029 : 0.056, 0.033, 0xa88a61, 13)
    b.beam(
      point(a, 5.29, y),
      point(a, 5.31 + (k % 5 ? 0.138 : 0.583), y + 0.012),
      k % 5 ? 0.04 : 0.108,
      0.062,
      0xb88047,
      13,
    )
  }
  // Thin fractured flakes collect along the edges of the old floods.
  // A band of broad dry plates separates two streams of small shards.
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9,
      h = 2.16 + rand() * 9.48
    for (let j = 0; j < 72; j++) {
      const dist = (rand() - 0.5) * 9.2
      const across =
        h + 1.16 * sin(a + dist * 0.53) + 0.57 * sin(0.76 * a + dist * 1.7) + 1.37 * (rand() - 0.5)
      const x = sin(a) * across + cos(a) * dist,
        z = cos(a) * across - sin(a) * dist
      if (hypot(x, z) > 13.26) continue
      const size = 0.016 + rand() ** 3 * 0.115
      const y = 0.029 + 0.033 * rand()
      const glow = rand() < 0.062
      b.rock(
        x,
        y,
        z,
        size * 0.87,
        size * 0.29,
        size * 1.39,
        glow ? 0xab5631 : 0x606376,
        glow ? 20 : 19,
        -0.24,
        a + rand() * 0.59,
        0.31,
      )
    }
  }
  // Scree collects in narrow fans. Leave the walkable gate mouths clear.
  for (let k = 0; k < 131; k++) {
    const x = (rand() - 0.5) * 33,
      z = (rand() - 0.5) * 33,
      angle = rand() * TAU
    const span = hypot(x, z)
    if ((span < 4.3 && rand() < 0.16) || (Math.min(Math.abs(x), Math.abs(z)) < 2.7 && span > 11)) continue
    for (let n = 0; n < 11; n++) {
      const p = rand() ** 3 * 0.24 + 0.023,
        d = rand() * 2.5,
        t = angle + rand() * 0.7
      const a = x + d * sin(t),
        c = z + d * cos(t)
      const size = p * (span > 12 ? 1.7 : span > 6 ? 1 : 0.66)
      b.rock(
        a,
        0.032,
        c,
        size,
        size * (0.24 + rand() * 0.59),
        size * 0.74,
        rand() < 0.068 ? 0xba4e21 : 0x777680,
        rand() < 0.027 ? 20 : 19,
        0.17,
        rand() * TAU,
        -0.42,
      )
    }
  }
}
