import { v, gold, brass, iron, dark, bone, TAU } from './geometry.js'
import { chain, rose, arch, candelabra } from './masonry.js'
import { skiffs } from '../game/dungeon.js'
const pi = Math.PI,
  half = pi * 0.5,
  wood = 0xce9874,
  sea = 0x568783
function wreck(b, rand, f) {
  // Hull strakes follow five ribs. Dark gaps separate the timber slats.
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.197
    b.box(x, -0.037, 0.08, 0.181, 0.181, 4.2 - Math.abs(i) * 0.44, wood, 16, 0, 0.023, 0, 0.32, 1.21)
  }
  for (const sign of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      let last
      for (let j = 0; j <= 10; j++) {
        const t = j / 5 - 1,
          g = t * t
        const point = v(
          sign * (0.595 + 0.083 * k) * (0.99 - g * 0.926),
          0.002 + 0.129 * k + 0.63 * g * g,
          2.59 * t * (1 + 0.051 * k),
        )
        if (last && !(k >= 2 && sign === f && j >= 5 && j <= k + 3))
          b.beam(last, point, 0.082, 0.125, wood, 16)
        else if (last && j === 5) b.rod(last, v(sign * 0.81, 0.91, 0), 0.048, wood, 16, 0.02)
        last = point
      }
    }
    for (let i = -2; i < 3; i++) {
      let p = i * 1.07
      b.beam(
        v(sign * 0.38, 0.07, p * 0.84),
        v(sign * (0.972 - 0.081 * i * i), 0.615 + 0.027 * i * i, p),
        0.103,
        0.106,
        0x946f59,
        16,
      )
      b.box(0, 0.387, p, 1.64 - 0.168 * i * i, 0.107, 0.322, wood, 16)
    }
    const top = v(0, 1.51 + 0.09 * sign, 3.18 * sign)
    b.rod(v(0, 0.13, 2.22 * sign), top, 0.14, wood, 16, 0.093)
    b.rock(0, top.y, top.z, 0.108, 0.251, 0.141, brass, 13, 0.09, 0, 0.26)
    b.ring(0, top.y - 0.131, top.z, 0.186, 0.038, gold, 13, 0, half)
  }
  const peak = v(0.48 * f, 3.03, 0.14)
  b.rod(v(0, 0.057, -0.12), peak, 0.124, wood, 16, 0.078)
  b.rod(v(-0.741, 2.53, 0.167), v(0.994, 2.18, 0.172), 0.07, wood, 16, 0.06)
  for (let i = 0; i < 8; i++) {
    b.rod(
      v(0.357 * f, 2.25 + i * 0.048, 0.073),
      v(0.46 * f, 2.25 + i * 0.048, 0.17),
      0.089,
      0xc39e71,
      0,
      0.094,
      6,
    )
  }
  for (let j = 0; j < 7; j++) {
    let x = -0.66 + j * 0.24,
      y = 2.39 - x * 0.18,
      h = 0.36 + rand()
    b.panel(
      [
        [x - 0.132, y],
        [x + 0.126, y - 0.045],
        [x + 0.17, y - h - 0.13],
        [x + 0.05, y - h + 0.13],
        [x - 0.05, y - h],
      ],
      0.22 + 0.047 * Math.cos(j),
      0.032,
      j % 3 ? 0x612726 : 0x8e452a,
      8,
      0,
    )
  }
  b.curve([peak, v(-0.23, 0.98, -1.85), v(0, 1.54, -3.18)], 0.029, 0xcead75, 0)
  b.curve([peak, v(-0.32, 1.36, 2.19), v(0, 1.36, 3.18)], 0.024, 0xcfa772, 0)
  b.rod(v(0.2, 0.5, 0.16), v(1.43 * f, 0.22, -1.46), 0.056, wood, 16)
  b.beam(v(1.43 * f, 0.22, -1.46), v(2.05 * f, 0.07, -2.1), 0.271, 0.067, wood, 16)
  candelabra(b, 0, 0.44, 1.03, rand, 5, false)
}
function wharf(b, r, rand, lamps) {
  for (let j = -21; j <= 21; j++) {
    const z = j * 0.641
    const broken = j === 3 || j === -6 || j === -5 || j === 8
    b.box(
      0.14 * rand() + (broken ? -0.6 : 0),
      0.004,
      z,
      3.87 + rand() * 0.54 - (broken ? 1.52 : 0),
      0.081,
      0.619,
      0xe4b791,
      16,
      (rand() - 0.5) * 0.033,
      0,
      0,
      1,
      0.32,
    )
    for (let k of [-1, 1]) {
      if (k < 0 || !broken) b.cyl(1.37 * k, 0.046, z, 0.042, 0.042, 0.03, brass, 13, 6)
      if (j % 5 === 0 && j !== 0) {
        b.cyl(1.96 * k, 0.078, z, 0.126, 0.122, 0.325, wood, 16, 8, 0.093)
        b.cyl(1.96 * k, 0.168, z, 0.133, 0.133, 0.047, brass, 13, 8)
      }
    }
  }
  for (let f of [-1, 1]) {
    b.box(f * 1.74, -0.043, 0, 0.297, 0.153, 27.66, wood, 16)
    for (let j = 0; j < 8; j++) {
      const s = rand() > 0.5 ? 1 : -1,
        z = rand() * 21.68 - 10.82,
        x = (rand() * 4.1 + 2.51) * f
      b.box(x, -0.002, z, 0.126, 0.086, 0.69 + rand() * 1.39, wood, 16, 0.74 * j, 0.041)
      if (j === 0) b.rod(v(x, -0.07, z), v(x + 1, 0.03, z + s), 0.047, wood, 16)
    }
  }
  for (let i = 0; i < skiffs.length; i++) {
    const { x, z, yaw } = skiffs[i]
    b.with(x, 0, z, yaw, (b) => wreck(b, rand, i % 2 ? 1 : -1))
    lamps.push({
      x: x + Math.sin(yaw),
      z: z + Math.cos(yaw),
      y: 0.87,
      radius: 1.86,
      color: 0xff7a22,
      gain: 1.71,
    })
  }
  for (let f of [-1, 1]) {
    const x = f * (r.w - 2.7),
      z = -r.h + 2.85
    b.with(x, 0, z, 0.57 * f, (b) => {
      for (const k of [-1, 1]) b.ring(0, 2.04, k * 0.55, 3.09, 0.149, wood, 16, 0, 0, 0, 32)
      for (let j = 0; j < 16; j++) {
        const a = (j * TAU) / 16
        b.rod(v(0, 2.04, 0), v(3.06 * Math.sin(a), 2.04 + 3.06 * Math.cos(a), 0), 0.164, 0x98a292, 18, 0.086)
        b.box(3.08 * Math.sin(a), 2.04 + 3.08 * Math.cos(a), 0, 0.57, 0.2, 1.29, wood, 16, 0, 0, -a)
      }
      b.cyl(0, 2.04, 0, 0.344, 0.344, 2, brass, 13, 12, half)
    })
  }
}
function waterlily(b, x, z, rand, light) {
  const s = light ? 0.22 + rand() * 0.13 : 0.104 + rand() * 0.19
  b.cyl(x, 0.047, z, s * 0.81, s, 0.028, light ? 0x888242 : 0x497358, light ? 13 : 0, 8)
  if (!light) return
  const tone = rand() < 0.67 ? 0xe5bc8b : 0x95c5b9
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6
    b.rock(
      x + Math.sin(a) * s * 0.63,
      0.147,
      z + Math.cos(a) * s * 0.63,
      0.105,
      0.073,
      0.127,
      tone,
      0,
      -0.68,
      a,
      0,
    )
  }
  b.ell(x, 0.242, z, 0.048, 0.161, 0.048, 0xffb447, 14, 0.089, 0, 0.051, 6)
}
function shoal(b, r, rand, lamps) {
  b.cyl(0, -0.08, 0, 3.35, 3.31, 0.27, 0xaac6bd, 18, 32, 0, 0.2, 0, 3, 3)
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32
    b.with(0, 0, 0, a, (b) => {
      b.box(0, 0.009, 3.08, 0.554, 0.131, 0.48, i % 4 === 0 ? 0xeee5b9 : 0xb0b8aa, 18)
      b.box(0, 0.066, 3.1, 0.052, 0.024, 0.371, gold, 13)
      if (i % 4 === 0) b.box(0, 0.07, 2.7, 0.173, 0.029, 0.173, brass, 13, 0.785)
    })
  }
  for (const R of [1.29, 1.45, 2.24, 2.31, 2.8]) b.ring(0, 0.06, 0, R, 0.017, brass, 13, half, 0, 0, 64)
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8
    b.with(0, 0, 0, a, (b) => {
      for (let f of [-1, 1])
        b.curve(
          [v(0, 0.061, 0.19), v(f * 0.38, 0.061, 1.24), v(f * 0.31, 0.061, 1.66), v(0, 0.061, 2.59)],
          0.027,
          brass,
          13,
        )
      b.box(0, 0.061, 1.02, 0.137, 0.022, 0.137, 0xa4e2e6, 13, 0.785)
    })
  }
  for (let i = 0; i < 258; i++) {
    const a = i * 2.39,
      R = 3.87 + rand() ** 1.48 * 10.51,
      x = R * Math.sin(a),
      z = R * Math.cos(a)
    if (Math.abs(x) < 1.77 && Math.abs(z) > 9.51) continue
    const active = i % 4 === 0
    waterlily(b, x, z, rand, active)
    if (active) lamps.push({ x, z, y: 0.21, color: 0xffac47, gain: i % 12 === 0 ? 1.14 : 0.72, radius: 0.86 })
  }
  for (let f of [-1, 1])
    for (let k of [-1, 1]) {
      const X = f * 8,
        Z = k * 6
      b.with(X, 0, Z, k === 1 ? pi : 0, (b) => {
        b.rock(0, 0.37, 0, 0.923, 0.74, 1.097, 0xc9ab94, 18)
        b.cyl(0, 1.67, 0, 0.58, 0.37, 1.91, 0xabc4bc, 18, 7)
        b.cyl(0, 2.54, 0, 0.56, 0.891, 0.293, brass, 13, 8)
        for (let j = 0; j < 9; j++) {
          const a = (j * TAU) / 9
          b.rock(0.57 * Math.sin(a), 2.91, 0.57 * Math.cos(a), 0.229, 0.44, 0.08, 0x458573, 13, -0.52, a)
        }
        b.ell(0, 3, 0, 0.228, 0.584, 0.228, 0x55eab7, 14)
        for (let i = 0; i < 5; i++) {
          const a = i * 1.44
          b.rod(v(0, 0.432, 0), v(0.87 * Math.sin(a), 0.775, 0.87 * Math.cos(a)), 0.11, 0x79aa91, 18, 0.017)
        }
      })
      lamps.push({ x: X, z: Z, y: 3, color: 0x3de8c7, radius: 1.86, gain: 1.8 })
      const end = v(f * 8, 2.52, k * 6)
      chain(b, end, v(f * 14.6, 5.62, k * 11), 30, brass, 1.63, 0.168)
    }
}
function countertide(b, r, rand, lamps) {
  const slate = 0x9eabb7
  b.cyl(0, -0.101, 0, 6.22, 6.21, 0.294, slate, 2, 64, 0, pi / 8, 0, 4, 4)
  for (const R of [1.73, 2.12, 4.41, 4.68, 5.72, 6.11])
    b.ring(0, 0.052, 0, R, 0.026, 0x7fbfb8, 13, half, 0, 0, 72)
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24
    b.with(0, 0, 0, a, (b) => {
      b.box(0, 0.047, 5.67, 0.59, 0.025, 0.59, 0xc3d0c9, 7, 0.785)
      b.box(0, 0.051, 5.67, 0.32, 0.023, 0.32, 0x528982, 13, 0.785)
      for (let f of [-1, 1]) {
        b.rod(v(0, 0.051, 1.23), v(f * 0.56, 0.051, 4.28), 0.013, 0xf2ce72, 13, 0.027, 5)
        b.rod(v(f * 0.56, 0.051, 4.28), v(0, 0.051, 5.27), 0.027, 0xe1bf88, 13, 0.01, 5)
      }
      if (i % 3 === 0) {
        for (let j = 0; j < 3; j++) {
          b.box(0, 0.003, 6.59 + j * 0.97, 0.99, 0.094, 0.868, slate, 2, 0.007 * j)
          b.box(0, 0.052, 6.59 + j * 0.97, 0.236, 0.024, 0.236, brass, 13, 0.785)
        }
      }
    })
  }
  for (let f of [-1, 1])
    for (let k of [-1, 1]) {
      const x = f * 8.4,
        z = k * 7.5
      b.cyl(x, 0.206, z, 1.15, 0.84, 0.476, slate, 18, 12)
      b.cyl(x, 0.55, z, 0.91, 0.906, 0.17, brass, 13)
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6
        b.rod(
          v(x + Math.sin(a) * 0.81, 0.59, z + Math.cos(a) * 0.81),
          v(x + Math.sin(a) * 0.47, 3.31, z + Math.cos(a) * 0.47),
          0.076,
          0x8fcea3,
          13,
          0.056,
        )
      }
      b.ring(x, 3.21, z, 0.61, 0.09, gold, 13, half)
      b.rock(x, 1.89, z, 0.273, 0.832, 0.273, 0x79feed, 14)
      b.rock(x, 3.87, z, 0.17, 0.71, 0.17, 0xb9cfc6, 13)
      lamps.push({ x, z, y: 1.84, radius: 2, gain: 2.36, color: 0x49ffed })
    }
  for (const [x, z, a] of [
    [0, r.h - 1.71, pi],
    [-r.w + 1.71, 0, half],
  ]) {
    b.with(x, 0, z, a, (b) => {
      b.cyl(0, 2.61, 0, 4.24, 4.24, 0.97, 0xabbab4, 18, 36, half)
      b.cyl(0, 2.61, 0.56, 3.94, 3.94, 0.31, dark, 1, 36, half)
      for (let i = 0; i < 3; i++)
        b.ring(0, 2.61, 0.75, 3.42 + i * 0.31, 0.072, i === 1 ? 0x428e81 : gold, 13, 0, 0, 0, 48)
      for (let j = 0; j < 32; j++) {
        const a = (j * TAU) / 32,
          s = Math.sin(a),
          c = Math.cos(a)
        b.rod(
          v(s * 1.84, 2.61 + c * 1.84, 0.74),
          v(s * 3.42, 2.61 + c * 3.42, 0.74),
          0.058,
          brass,
          13,
          0.098,
          6,
        )
        if (j % 2 === 0) b.rock(s * 3.39, 2.61 + c * 3.39, 0.88, 0.095, 0.21, 0.116, 0x6df7dc, 14, 0, 0, -a)
      }
      rose(b, 0, 2.61, 0.73, 2.11, 0x6fada8, 12, false)
      for (const f of [-1, 1]) {
        arch(b, f * 6.66, 0.05, 0.17, 3.88, 7.51, slate, 0x618f82, 0.47, 1.3)
        b.cyl(5.04 * f, 2.77, 0.76, 0.49, 0.332, 5.85, slate, 18)
        chain(b, v(5.07 * f, 4.16, 0.91), v(f, 6.24, 0.88), 19, brass, 1.43, 0.167)
      }
    })
  }
}
export function waterfront(b, r, rand, lamps) {
  if (r.id === 5) wharf(b, r, rand, lamps)
  if (r.id === 9) shoal(b, r, rand, lamps)
  if (r.id === 13) countertide(b, r, rand, lamps)
}
