import { v, gold, brass, iron, dark, bone, red, TAU } from './geometry.js'
import { chain, rose, candelabra } from './masonry.js'

const half = Math.PI * 0.5,
  steel = 0x9f9180,
  heat = 0xeb420d
const towards = (a, d, h = 0) => v(d * Math.sin(a), h, d * Math.cos(a))
function wheel(b, x, y, z, size, teeth) {
  b.ring(x, y, z, size * 0.87, 0.096 * size, steel, 13, 0, 0, 0, 32)
  b.cyl(x, y, z, 0.23 * size, 0.23 * size, 0.42 * size, iron, 13, 12, half)
  b.cyl(x, y, z + 0.27 * size, 0.137 * size, 0.137 * size, 0.199 * size, brass, 13, 7, half)
  for (let i = 0; i < teeth; i++) {
    const a = (i * TAU) / teeth,
      s = Math.sin(a),
      c = Math.cos(a)
    b.box(
      x + size * 0.971 * s,
      y + size * 0.971 * c,
      z,
      size * 0.158,
      size * 0.19,
      size * 0.175,
      steel,
      13,
      0,
      0,
      -a,
    )
    if (i % 2 === 0)
      b.rod(
        v(x, y, z),
        v(x + size * 0.86 * s, y + size * 0.86 * c, z),
        size * 0.049,
        brass,
        13,
        size * 0.042,
        5,
      )
  }
}
function anchor(b, r, rand, lamps) {
  // Four different workbenches present the steps of the same lost-wax cast.
  for (let i = 0; i < 4; i++) {
    const a = i * half + Math.PI * 0.25
    const base = towards(a, 6.58)
    b.with(base.x, 0, base.z, Math.PI + a, (b) => {
      b.cyl(0, 0.16, 0, 1.23, 1.18, 0.287, 0xb49f8e, 2, 10)
      b.cyl(0, 0.605, 0, 0.84, 0.68, 0.642, 0xb8986c, 16, 8)
      for (let j of [0.38, 0.81])
        b.cyl(0, j, 0, j === 0.38 ? 0.857 : 0.77, j === 0.38 ? 0.857 : 0.77, 0.123, iron, 13, 8)
      if (i % 2) {
        b.lathe(
          0,
          0.88,
          0,
          [
            [0.04, 0],
            [0.69, 0.08],
            [0.71, 0.19],
            [0.61, 0.28],
            [0.86, 0.71],
            [0.76, 0.8],
            [0.68, 0.77],
            [0.64, 0.61],
            [0.14, 0.32],
          ],
          iron,
          13,
          12,
        )
        b.cyl(0, 1.563, 0, 0.71, 0.71, 0.03, 0xebb660, 15)
        for (let n = 0; n < 12; n++) {
          const d = 0.42 * rand(),
            a = rand() * TAU
          b.rock(
            d * Math.sin(a),
            1.61,
            d * Math.cos(a),
            0.165,
            0.17,
            0.144,
            n % 4 ? dark : heat,
            n % 4 ? 4 : 14,
            rand(),
            a,
          )
        }
        for (let j = 0; j < 3; j++)
          b.rod(v(0.1, 0.91, -0.29), v(j * 0.39 - 0.34, 2.1 + rand(), -0.54), 0.047, steel, 13)
      } else {
        b.panel(
          [
            [-0.74, 0.86],
            [-0.69, 0.98],
            [-0.24, 1.19],
            [-0.39, 1.38],
            [-0.74, 1.43],
            [-0.74, 1.68],
            [0.73, 1.68],
            [0.73, 1.39],
            [0.35, 1.32],
            [0.26, 1.13],
            [0.64, 1],
            [0.69, 0.86],
          ],
          0,
          0.64,
          steel,
          13,
          0.034,
        )
        b.rod(v(0.57, 1.532, 0), v(1.39, 1.66, 0), 0.254, steel, 13, 0.017)
        b.box(-0.44, 1.774, 0, 0.42, 0.23, 0.25, iron, 13)
        b.rod(v(-0.44, 1.78, 0), v(0.55, 1.78, -0.23), 0.058, 0xa56331, 16)
        b.rod(v(-0.63, 1.766, 0.212), v(0.863, 1.758, 0.071), 0.033, heat, 14, 0.018)
      }
    })
    lamps.push({ x: base.x, z: base.z, gain: i % 2 ? 2.1 : 1.1, color: 0xff8923, radius: 1.71, y: 1.69 })
  }
}
function spillway(b, r, rand, lamps) {
  for (const f of [-1, 1]) {
    // The mouths, fluted gutters and the damage strip have the same width.
    for (let j = 0; j < 9; j++) {
      const d = (2 * r.h) / 9,
        z = d * (j - 4)
      b.box(f * 6, 0.017, z, 1.937, 0.068, d + 0.01, 0xff956f, 15)
      for (const s of [-1, 1]) {
        b.box(f * 6 + s * 0.981, 0.056, z, 0.116, 0.075, d - 0.024, steel, 13)
        b.box(f * 6 + s * 1.18, 0.036, z, 0.228, 0.074, d - 0.038, 0xbd8c67, 5)
        for (const t of [-1, 1])
          b.cyl(f * 6 + s * 1.094, 0.088, z + t * 0.84, 0.09, 0.084, 0.047, brass, 13, 6)
      }
      for (let k = -1; k <= 1; k++) {
        let z0 = z + k * 0.916
        b.box(6 * f, 0.081, z0, 2.09, 0.071, 0.137, iron, 13, 0.13 * f)
        if ((j + k) % 2 === 0) b.box(6 * f, 0.078, z0 + 0.348, 2.03, 0.069, 0.084, steel, 13, 0.14 * f)
      }
    }
    for (let k = -2; k <= 2; k++)
      lamps.push({ x: 6 * f, z: k * 5, color: 0xff4a09, radius: 2.37, gain: 1.4, y: 0.27 })
    for (const end of [-1, 1]) {
      b.with(6 * f, 0, end * (r.h - 1.18), end < 0 ? 0 : Math.PI, (b) => {
        for (let j = 0; j < 3; j++) {
          const h = 3.2 + j * 1.43
          b.cyl(0, h, -0.18, 1, 0.99, 0.76, steel, 13, 16, half)
          b.cyl(0, h, 0.23, 0.736, 0.746, 0.14, dark, 0, 16, half)
          b.ring(0, h, 0.296, 0.79, 0.053, j ? brass : 0xcb6038, 13)
          for (let k = 0; k < 12; k++) {
            const a = (k * TAU) / 12
            b.cyl(0.881 * Math.sin(a), h + 0.881 * Math.cos(a), 0.284, 0.059, 0.059, 0.135, iron, 13, 6, half)
          }
        }
        b.curve(
          [v(0, 3.17, 0.08), v(0, 3.02, 0.65), v(0.024, 2.29, 1.24), v(0.053, 0.19, 1.77)],
          0.367,
          heat,
          15,
          15,
          11,
        )
        for (let k = 0; k < 12; k++) {
          const X = rand() * 1.6 - 0.8
          b.rod(v(0, 0.12, 1.79), v(X, 0.12 + rand() * 0.41, 1.8 + 0.79 * rand()), 0.048, heat, 15, 0.011, 4)
        }
        for (const s of [-1, 1]) {
          b.cyl(1.46 * s, 3, -0.19, 0.419, 0.432, 6.3, 0xdca979, 13, 12)
          for (let j = 0; j < 7; j++) b.cyl(1.46 * s, 0.5 + j * 0.88, -0.19, 0.481, 0.479, 0.13, iron, 13)
          b.box(0.74 * s, 1, 0.82, 0.42, 1.9, 2.24, 0x957360, 4, 0, 0.42)
        }
      })
    }
  }
  // Gear train in a wall with no exit.
  b.with(r.w - 1.11, 0, 0, -half, (b) => {
    for (let j = -1; j < 2; j++) wheel(b, j * 5.93, j ? 2.35 : 4.74, 0, j ? 2.65 : 3.24, 24)
    for (let j = 0; j < 4; j++)
      b.rod(v(-12, 7.3 - j * 0.39, -0.63), v(12, 7.3 - j * 0.39, -0.63), 0.147, steel, 13)
  })
}
import { sockets } from './mechanisms.js'
function briar(b, r, rand, lamps) {
  sockets(b)
  b.cyl(0, -0.04, 0, 5.7, 5.7, 0.154, 0x633f36, 1, 8, 0, Math.PI / 8, 0, 3, 3)
  for (let i = 0; i < 8; i++)
    b.with(0, 0, 0, (i * Math.PI) / 4, (b) => {
      for (const d of [2.23, 2.38, 4.81, 5.26]) {
        const len = d * 0.82842
        b.box(0, 0.053, d, len + 0.049, 0.053, 0.134, 0x786659, 13)
        for (const s of [-1, 1]) b.cyl(s * len * 0.37, 0.081, d, 0.057, 0.056, 0.042, steel, 13, 6)
      }
      for (let j = -5; j <= 5; j++)
        b.box(j * 0.26, 0.044, 3.71, 0.086, 0.017, 0.84 + (j % 2 === 0 ? 0.32 : 0), dark, 0, 0.29)
      b.rod(v(0.97, 0.06, 2.34), v(2.176, 0.06, 5.22), 0.047, steel, 13)
      if (i % 2 === 0)
        for (let s of [-1, 1]) {
          b.box(1.7 * s, 0.047, 6.35, 0.046, 0.061, 2.42, brass, 13)
          for (let j = 0; j < 9; j++)
            b.box(1.7 * s, 0.061, 5.35 + 0.238 * j, 0.28, 0.034, 0.095, iron, 13, s * 0.3)
        }
    })
  for (const f of [-1, 1])
    for (const k of [-1, 1]) {
      const a = v(f * 7.45, 3.36, k * 5.4)
      const c = v(f * 11.9, 4.74, k * 12.9)
      chain(b, a, c, 27, iron, 1.42, 0.189)
      for (let i = 0; i < 7; i++) {
        let t = i / 7,
          A = a.clone().lerp(c, t)
        A.y -= 1.42 * Math.sin(t * Math.PI)
        for (const s of [-1, 1])
          b.rod(A, v(A.x + s * A.z * 0.053, A.y - 0.38, A.z - s * A.x * 0.053), 0.056, 0xceb097, 13, 0.005, 5)
      }
      const x = f * 7.45,
        z = k * 5.4
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12
        b.with(x, 0, z, a, (b) => {
          b.rod(v(0, 0.35, 1.09), v(0, 0.196, 1.63), 0.087, steel, 13, 0.004)
          b.rod(v(0, 2.56, 1.02), v(0, 2.82, 1.48), 0.085, brass, 13, 0.007)
        })
      }
      b.ring(x, 0.43, z, 0.94, 0.043, 0xeb5422, 14, half)
      lamps.push({ x, z, color: 0xff4721, gain: 2.24, radius: 1.67, y: 0.45 })
    }
  for (const [x, z, a] of [
    [0, r.h - 1.21, Math.PI],
    [-r.w + 1.21, 0, half],
  ]) {
    b.with(x, 0, z, a, (b) => {
      for (const f of [-1, 1]) {
        b.box(f * 2, 3.34, 0, 0.58, 6.68, 0.75, 0xbe8d66, 16)
        b.box(f * 2, 3.38, 0.55, 0.24, 6.23, 0.4, 0xc69e83, 13)
        wheel(b, f * 2, 4.48, 0.61, 1.01, 12)
        chain(b, v(f * 2, 4.48, 0.51), v(f * 1.37, 2.44, 0.59), 13, steel, 0.18, 0.097)
      }
      b.box(0, 6.64, 0, 5.84, 0.48, 0.7, 0xcf9366, 16)
      b.panel(
        [
          [-1.62, 3.23],
          [1.61, 3.23],
          [1.61, 1.023],
          [-1.62, 2.012],
        ],
        0.19,
        0.151,
        iron,
        13,
        0.04,
      )
      b.panel(
        [
          [-1.62, 2.23],
          [1.61, 1.23],
          [1.61, 1.09],
          [-1.62, 2.09],
        ],
        0.284,
        0.079,
        0xd1c6c4,
        13,
        0,
      )
      for (let j = -4; j <= 4; j++)
        b.rod(v(0.52 * j, 0.16, 0.41), v(0.62 * j, 0.71 + rand() * 0.36, 0.67), 0.092, steel, 13, 0.007, 5)
      for (let j = 0; j < 3; j++)
        b.box(0, 0.125 + 0.225 * j, 0.39, 6.36 - 0.45 * j, 0.238, 1.15, 0xb7764b, 16)
    })
  }
  for (let j = 0; j < 168; j++) {
    const a = TAU * rand(),
      d = rand() * 6 + 1.5
    b.box(
      d * Math.sin(a),
      0.046,
      d * Math.cos(a),
      0.009 + rand() * 0.021,
      0.018,
      0.114 + rand() * 0.784,
      j % 4 ? 0x56171d : 0xb78a5c,
      0,
      a + 0.2 + rand() * 0.36,
    )
  }
}
function eclipse(b, r, rand, lamps) {
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12 + rand() * 0.28
    const p = towards(a, 6.6 + rand() * 5.1, 0.01)
    lamps.push({ x: p.x, z: p.z, color: heat, radius: 3.18, gain: 0.62 })
  }
  for (let f of [-1, 1]) {
    for (let k of [-1, 1]) {
      const X = f * 10,
        Z = k * 9
      for (let i = 0; i < 13; i++) {
        const a = i * 0.488,
          R = rand() * 1.5 + 0.67
        b.rock(
          X + R * Math.sin(a),
          0.02,
          Z + R * Math.cos(a),
          0.375,
          0.48 + rand() * 2.29,
          0.381,
          0x7c605e,
          4,
          0.32 * Math.cos(a),
          a,
          -0.41,
        )
      }
    }
  }
  for (const [x, z, a] of [
    [0, r.h - 1.69, Math.PI],
    [r.w - 1.69, 0, -half],
  ]) {
    b.with(x, 0, z, a, (b) => {
      for (let j = -6; j <= 6; j++) {
        const k = Math.abs(j),
          sgn = j < 0 ? -1 : 1
        const H = 8.37 - k * 0.819 + 0.342 * Math.cos(4 * j) + 0.12 * Math.sin(11 * j)
        const foot = j * 0.376,
          top = j * (0.86 - 0.009 * k),
          tip = H + 0.58 - 0.09 * (k % 2)
        const x = (y) => foot + ((top - foot) * y) / H
        const axis = (y, dx = 0, z = 0.514) => v(x(y) + sgn * dx, y, z)
        const pair = (y, d) => [x(y) + sgn * d, y]
        const section = (d) => [
          pair(-0.16, -0.32 * d),
          pair(0.47 * H, -0.344 * d),
          pair(H - 1.9, -0.28 * d),
          pair(H - 1.47, -0.414 * d),
          pair(H - 0.19, -0.213 * d),
          pair(tip, 0.061 * d),
          pair(H - 0.64, 0.36 * d),
          pair(H - 1.19, 0.225 * d),
          pair(H - 1.38, 0.33 * d),
          pair(0.28 * H, 0.301 * d),
          pair(-0.16, 0.32 * d),
        ]
        b.rock(
          x(H * 0.398),
          H * 0.395,
          -0.43,
          0.695,
          H * 0.62,
          0.604,
          0x51435b,
          4,
          0.07,
          0.04,
          -Math.atan((top - foot) / H),
        )
        b.panel(section(1), 0.021, 0.74, 0x736071, 4, 0.046)
        b.panel(section(0.69), 0.434, 0.137, 0x42374a, 13, 0.013)
        // Inner glass shows the furnace through a tapered split in each casting.
        b.panel(
          [pair(1, 0), pair(H - 1.46, -0.094), pair(H - 0.237, 0.033), pair(H - 1.37, 0.107)],
          0.51,
          0.038,
          heat,
          15,
          0.002,
        )
        for (const side of [-1, 1]) {
          for (const [bottom, above] of [
            [0.35 * H, H - 1.78],
            [H - 1.69, H - 0.65],
          ]) {
            b.rod(
              axis(bottom, 0.182 * side),
              axis(above, 0.162 * side),
              0.036,
              side < 0 ? brass : iron,
              13,
              0.021,
              5,
            )
          }
          const a = axis(H - 1.42, side * 0.174),
            c = axis(H - 0.984, 0.035)
          b.beam(a, c, 0.046, 0.041, gold, 13)
          b.beam(a, axis(H - 1.74), 0.058, 0.033, brass, 13)
          b.ell(a.x, a.y, a.z, 0.064, 0.064, 0.054, 0xd39459, 13, 0, 0, 0, 5)
        }
        b.rod(axis(H - 1.07, 0), axis(tip + 0.08, 0.064), 0.085, brass, 13, 0.011, 6)
        for (const y of [H * 0.379, H - 1.917]) {
          b.beam(axis(y, -0.26), axis(y + 0.13, 0.26), 0.099, 0.149, brass, 13)
          b.ell(x(y), y + 0.06, 0.59, 0.081, 0.118, 0.062, iron, 13, 0, 0, 0, 5)
        }
      }
      for (let j = 0; j < 4; j++) {
        const h = 0.112 + j * 0.249,
          d = 2.42 - j * 0.38,
          w = 5.72 - j * 0.67
        b.box(0, h, 0.3, w, 0.279, d, 0xad8673, 4)
        b.box(0, h + 0.087, 0.312 + d * 0.5, w, 0.051, 0.067, brass, 13)
        for (const f of [-1, 1]) {
          b.box(
            f * (w * 0.5 - 0.219),
            h + 0.01,
            0.38 + d * 0.5,
            0.184,
            0.134,
            0.064,
            0xbd915f,
            13,
            0,
            0,
            0.784,
          )
          b.box(f * (w * 0.5 - 0.219), h + 0.01, 0.423 + d * 0.5, 0.088, 0.088, 0.026, dark, 13, 0, 0, 0.784)
        }
      }
      b.ring(0, 3.4, 0.981, 1.326, 0.102, iron, 13, 0, 0, 0, 48)
      b.ring(0, 3.4, 1.103, 1.293, 0.027, heat, 15, 0, 0, 0, 48)
      for (let j = 0; j < 24; j++) {
        const a = (j * TAU) / 24
        const spoke = (d) => v(d * Math.sin(a), 3.4 + d * Math.cos(a), 1.032)
        b.rod(spoke(1.39), spoke(j % 2 === 0 ? 1.794 : 1.577), 0.068, brass, 13, 0.01, 5)
      }
      b.box(0, 2.74, 0.05, 1.8, 4.1, 0.77, 0xd48e54, 7)
      for (const f of [-1, 1]) {
        b.box(f * 1.14, 1.42, 0.78, 0.45, 1.1, 1.97, brass, 13)
        const x = f * 5.82
        b.rock(x, 3.14, -0.28, 0.92, 5.84, 0.868, 0x735161, 4, 0.047, 0.12, -f * 0.023)
        b.cyl(x, 3.62, -0.14, 0.74, 0.29, 7.69, 0x4b3b47, 4, 7)
        b.ring(x, 7.18, -0.12, 0.39, 0.067, gold, 13, half, 0, 0, 12)
        b.ring(x, 7.42, 0.282, 0.306, 0.069, steel, 13, 0, 0, 0, 12)
        b.rod(v(x, 7.42, 0.49), v(x, 7.35, -0.67), 0.172, brass, 13, 0.129, 8)
        b.ell(x, 7.42, 0.52, 0.127, 0.125, 0.094, heat, 15, 0, 0, 0, 6)
        b.rod(v(x - 0.081 * f, 7.52, -0.14), v(x + 0.46 * f, 9, -0.27), 0.31, 0x745261, 4, 0.038, 5)
        chain(b, v(f * 1.33, 1.96, 0.82), v(x, 7.39, 0.367), 31, brass, 1.21, 0.166)
      }
      rose(b, 0, 3.4, 1.051, 1.09, gold, 18)
    })
  }
}
export function foundries(b, r, rand, lamps) {
  if (r.id === 6) anchor(b, r, rand, lamps)
  if (r.id === 12) spillway(b, r, rand, lamps)
  if (r.id === 15) briar(b, r, rand, lamps)
  if (r.id === 16) eclipse(b, r, rand, lamps)
}
