import { gold, brass, iron, dark, bone, red, TAU, v } from './geometry.js'
import { rose, chain, candelabra, arch, chime } from './masonry.js'
const pi = Math.PI,
  half = pi * 0.5
const pale = 0xe4d7c6,
  rope = 0xa99264,
  ice = 0xa7dcec
import { folio } from './stonework.js'
export function skull(b, x, y, z, turn, k, tint = bone, shine = false) {
  b.with(x, y, z, turn, (b) => {
    const tintMat = shine ? 13 : 0
    b.ell(0, 0.1 * k, 0, 0.38 * k, 0.409 * k, 0.37 * k, tint, tintMat, 0.09, 0, 0, 8)
    b.box(0, -0.19 * k, 0.136 * k, 0.447 * k, 0.311 * k, 0.35 * k, tint, tintMat, 0, 0.22)
    for (let s of [-1, 1]) {
      b.ell(
        s * 0.165 * k,
        0.052 * k,
        0.311 * k,
        0.122 * k,
        0.116 * k,
        0.069 * k,
        0x110c0d,
        0,
        0.11,
        0,
        s * 0.22,
        6,
      )
      b.rock(
        s * 0.149 * k,
        0.154 * k,
        0.327 * k,
        0.182 * k,
        0.049 * k,
        0.072 * k,
        tint,
        tintMat,
        0,
        0,
        0.219 * s,
      )
      b.rock(s * 0.259 * k, -0.103 * k, 0.232 * k, 0.12 * k, 0.102 * k, 0.137 * k, tint, tintMat)
    }
    b.rock(0, -0.099 * k, 0.33 * k, 0.068 * k, 0.102 * k, 0.067 * k, dark)
    b.box(0, -0.27 * k, 0.311 * k, 0.369 * k, 0.041 * k, 0.032 * k, dark)
    if (k > 0.49)
      for (let j = -2; j <= 2; j++)
        b.box(j * 0.077 * k, -0.26 * k, 0.333 * k, 0.055 * k, 0.119 * k, 0.06 * k, tint, tintMat)
  })
}
function ossuary(b, r, rand, lamps) {
  // Four low, candle-dripped racks echo the two dangerous reliquaries.
  for (const { x, z, kind } of r.solids) {
    if (kind !== 'votive') continue
    b.with(x, 0, z, x > 0 ? -half : half, (b) => {
      b.cyl(0, 1.05, 0, 1.14, 1.24, 0.172, 0xc8a07a, 5, 10)
      for (let j = 0; j < 7; j++) {
        const a = j * 0.69 - 2.07
        skull(b, 0.874 * Math.sin(a), 1.314, 0.874 * Math.cos(a), a, 0.42 + rand() * 0.09)
      }
      for (let j = 0; j < 15; j++) {
        let a = j * 2.4,
          H = 0.13 + rand() * 0.57
        b.cyl(1.16 * Math.sin(a), 1.06 - H * 0.5, 1.16 * Math.cos(a), 0.016, 0.047, H, 0xd2bd95, 0, 6)
      }
      b.ring(0, 1.59, 0, 0.756, 0.064, brass, 13, half)
    })
  }
  for (let k of [-1, 1]) {
    b.with(k * 5.63, 0, -r.h + 1.19, 0, (b) => {
      b.box(0, 2.44, 0, 7.44, 4.86, 1.16, 0xaf8d6e, 6)
      for (let j = 0; j < 3; j++) {
        const y = 0.55 + 1.15 * j
        b.box(0, y, 0.62, 7.61, 0.191, 0.87, 0xcebc94, 5)
        for (let i = -4; i <= 4; i++)
          skull(b, i * 0.739, y + 0.39, 0.824, (rand() - 0.5) * 0.55, 0.71, 0.5 > rand() ? 0xddcfaa : bone)
      }
      for (let j = 0; j < 10; j++) {
        const y = 3.73 + 0.344 * rand()
        b.cyl(j * 0.71 - 3.2, y, 0.75, 0.119, 0.097, (y - 3.3) * 2, 0xffca81, 0, 7)
        b.ell(j * 0.71 - 3.2, y * 2 - 3.208, 0.752, 0.047, 0.132, 0.043, 0xff7f12, 14, 0, 0, 0.26, 5)
      }
    })
    lamps.push({ x: k * 5.63, z: -r.h + 2.46, radius: 2.44, color: 0xff6421, gain: 1.73, y: 3.9 })
  }
}
function scales(b, r, rand, lamps) {
  for (let [x, z, a] of [
    [-r.w + 1.82, 0, half],
    [0, r.h - 1.82, pi],
  ]) {
    b.with(x, 0, z, a, (b) => {
      if (a === pi) {
        for (let f of [-1, 1]) {
          b.cyl(f * 4.18, 3.42, 0, 0.59, 0.42, 6.87, 0xb6a093, 2, 10)
          chain(b, v(f * 4.18, 6.81, 0.12), v(f * 1.11, 7.78, 0.12), 19, gold, 0.79, 0.15)
        }
        b.box(0, 7.79, 0, 10.47, 0.41, 0.61, iron, 13)
        skull(b, 0, 7.27, 0.47, 0, 1.66)
        for (const f of [-1, 1]) {
          let X = f * 5.67,
            y = 5.44 + f * 0.75
          b.beam(v(f * 1.51, 7.19, 0.183), v(X, y, 0.16), 0.26, 0.378, gold, 13)
        }
      } else {
        b.box(0, 0.34, 0, 5.2, 0.678, 1.62, 0xcab89b, 2)
        b.cyl(0, 3.25, 0, 0.619, 0.459, 5.91, 0xb79574, 7, 8)
        for (let y of [1.12, 1.29, 4.19, 5.91]) b.cyl(0, y, 0, 0.692, 0.685, 0.18, 0xb2905f, 13, 8)
        rose(b, 0, 5.53, 0.69, 1.57, brass, 12, true)
        skull(b, 0, 5.58, 0.94, 0, 1.62, pale)
      }
      for (const f of [-1, 1]) {
        let X = f * 5.67,
          y = 5.44 + f * 0.75
        if (a !== pi) {
          b.beam(v(0, 5.42, 0.16), v(X, y, 0.16), 0.26, 0.378, gold, 13)
          b.curve(
            [
              v(0, 4.66, 0.19),
              v(X * 0.41, 4.61 + f * 0.131, 0.19),
              v(X * 0.79, y + 0.48, 0.19),
              v(X, y, 0.19),
            ],
            0.113,
            brass,
            13,
          )
        }
        b.ring(X, y, 0.16, 0.312, 0.101, brass, 13)
        for (let j = 0; j < 3; j++) {
          let m = (j * TAU) / 3
          chain(
            b,
            v(X, y - 0.18, 0.16),
            v(X + Math.sin(m) * 1.9, y - 3.42, 0.16 + Math.cos(m) * 1.53),
            19,
            brass,
            0,
            0.106,
          )
        }
        b.lathe(
          X,
          y - 3.78,
          0.16,
          [
            [0.01, 0],
            [1, 0.16],
            [1.98, 0.31],
            [2.04, 0.39],
            [1.96, 0.47],
            [0.77, 0.26],
            [0, 0.16],
          ],
          gold,
          13,
        )
        if (f < 0) {
          for (let j = 0; j < 13; j++) {
            let h = Math.sqrt(j / 12) * 1.46,
              ang = j * 2.44
            skull(
              b,
              X + h * Math.sin(ang),
              y - 3.17 + 0.15 * rand(),
              0.16 + h * Math.cos(ang) * 0.83,
              ang,
              0.64 + rand() * 0.19,
            )
          }
        } else {
          b.cyl(X, y - 3.27, 0.16, 0.78, 0.88, 0.36, 0xf3c878, 13, 10)
          for (let j = 0; j < 10; j++) {
            const a = (j * TAU) / 10
            b.rock(
              X + Math.sin(a) * 0.89,
              y - 2.96,
              0.16 + Math.cos(a) * 0.89,
              0.24,
              j % 2 ? 0.42 : 0.68,
              0.067,
              gold,
              13,
              0,
              a,
            )
          }
        }
      }
    })
  }
  for (let { kind, x, z } of r.solids)
    if (kind === 'tomb') {
      skull(b, x, 1.58, z - 0.61, x > 0 ? -0.94 : 0.94, 0.482, pale)
      for (let j = 0; j < 17; j++) {
        const a = j * 2.4,
          R = 1.36 + 0.16 * rand(),
          X = x + Math.sin(a) * R,
          Z = z + Math.cos(a) * R
        b.rod(v(X, 0.067, Z), v(X + 0.19 * rand(), 0.065, Z + 0.29), 0.034, pale, 0, 0.044, 6)
        b.rock(X, 0.083, Z, 0.075, 0.071, 0.046, pale)
      }
    }
  for (let k of [-1, 1]) {
    // Pair of inset weights, kept low enough to cross during combat.
    b.with(0, 0, 0, k === 1 ? 0 : pi, (b) => {
      for (let R of [2.34, 2.553, 2.7]) b.ring(0, 0.03, 4.78, R, 0.028, gold, 13, half, 0, 0, 40)
      for (let j = -4; j <= 4; j++)
        b.box(
          0,
          0.023,
          4.78 + j * 0.508,
          4.56 * Math.sqrt(1 - (j * 0.201) ** 2),
          0.046,
          0.386,
          j === 0 ? 0xaaa075 : 0xc99677,
          5,
        )
      for (let j = 0; j < 18; j++) {
        const a = (j * TAU) / 18
        b.box(2.43 * Math.sin(a), 0.05, 4.78 + 2.43 * Math.cos(a), 0.151, 0.028, 0.151, brass, 13, a + 0.786)
      }
    })
  }
}
function archive(b, r, rand, lamps) {
  for (let { kind, x, z } of r.solids)
    if (kind === 'library') {
      b.with(x, 0, z, x > 0 ? -half : half, (b) => {
        b.box(0, 0.145, 0, 1.91, 0.28, 1.82, 0xe0c395, 5)
        b.box(0, 1.887, -0.54, 1.75, 3.26, 0.124, 0xaf6f49, 16)
        for (let i of [-1, 1]) b.box(i * 0.849, 1.91, 0, 0.124, 3.67, 1.202, 0xa7754e, 16)
        const color = [0x813929, 0x301f2a, 0xc28952, 0x364744, 0x713c2a]
        for (let j = 0; j <= 5; j++) {
          const y = 0.34 + j * 0.65
          b.box(0, y, 0, 1.93, 0.113, 1.28, 0xa17a62, 16)
          if (j === 5) break
          for (let n = -4; n <= 4; n++) {
            if (rand() < 0.1) continue
            const X = n * 0.162,
              H = 0.33 + rand() * 0.199,
              S = rand() - 0.5
            b.box(
              X,
              y + 0.055 + H / 2,
              0.22,
              0.15,
              H,
              0.609,
              color[Math.floor(rand() * 5)],
              0,
              0,
              0,
              S * 0.139,
            )
            b.box(X, y + 0.134, 0.532, 0.137, 0.037, 0.031, 0xfbd58c, 13)
          }
        }
        for (let j = 0; j < 4; j++)
          b.cyl(j * 0.316 - 0.48, 3.75, -0.245, 0.124, 0.118, 0.81, bone, 0, 6, 0, 0, 0.235)
        for (let k = 0; k < 10; k++) {
          const a = k * 2.31,
            R = 1.37 + 0.918 * rand(),
            X = R * Math.sin(a),
            Z = R * Math.cos(a)
          folio(b, X, 0.037 + (k % 3) * 0.006, Z, a, 0.316 + 0.041 * (k % 3), k)
          if (k % 4 === 0) {
            b.box(X, 0.058, Z, 0.51, 0.08, 0.717, k % 2 ? 0x843d31 : 0x4e2725, 0, a + 0.27)
            b.box(X, 0.101, Z, 0.39, 0.014, 0.627, 0xc49c67, 5, a + 0.27)
          }
        }
      })
    }
  for (const x of [-5.2, 5.2]) {
    const z = Math.sign(x) * 1.78
    for (let i = 0; i < 26; i++) {
      const a = (i * TAU) / 26,
        R = 1.6 + 0.66 * rand()
      const curl = 0.59 * Math.sin(i * 7231)
      folio(
        b,
        x + R * Math.sin(a),
        0.034 + 0.008 * (i % 4),
        z + R * Math.cos(a),
        a + 0.15 + curl,
        0.25 + curl * 0.075,
        i,
      )
    }
    for (const R of [1.24, 1.43]) b.ring(x, 0.045, z, R, 0.022, brass, 13, half)
    lamps.push({ x, z, y: 0.41, color: 0xff8313, radius: 1.87, gain: 1.64 })
  }
}
function throne(b, r, rand, lamps) {
  const z = -r.h + 2
  for (let j = -7; j <= 7; j++) {
    const H = 3.39 + 1.82 * Math.cos(j * 0.714) + rand() * 0.719
    b.rod(
      v(j * 0.53, 0.61, z - 0.16),
      v(j * 0.83, 3.18 + H, z - 0.78),
      0.261,
      j % 2 ? brass : gold,
      13,
      0.012,
      5,
    )
  }
  for (let f of [-1, 1])
    for (let j = 0; j < 4; j++) {
      let x = f * (5.7 + j * 2.4)
      const top = 6.1 + 0.53 * Math.cos(j),
        end = 0.86 + rand() * 1.56
      b.panel(
        [
          [x - 0.62, top],
          [x + 0.62, top],
          [x + 0.62, end + 0.43],
          [x, end],
          [x - 0.62, end + 0.43],
        ],
        z - 0.46,
        0.067,
        0x852224,
        8,
        0,
      )
      b.rod(v(x - 0.77, top, z - 0.44), v(x + 0.77, top, z - 0.44), 0.071, gold, 13)
      skull(b, x, top - 1.961, z - 0.294, 0, 1.12, gold, true)
      b.ring(x, top - 1.961, z - 0.304, 0.625, 0.038, brass, 13)
    }
  for (let i = 0; i < 3; i++) {
    const a = [0.03, 2.13, 4.21][i],
      X = 4.6 * Math.sin(a),
      Z = 4.6 * Math.cos(a)
    b.cyl(X, 0.011, Z, 1.09, 1.06, 0.097, 0xb68e69, 7, 12)
    b.ring(X, 0.062, Z, 1.112, 0.036, brass, 13, half)
  }
}
export function chambers(b, r, rand, lamps) {
  if (r.id === 2) ossuary(b, r, rand, lamps)
  if (r.id === 10) scales(b, r, rand, lamps)
  if (r.id === 11) throne(b, r, rand, lamps)
  if (r.id === 14) archive(b, r, rand, lamps)
}
