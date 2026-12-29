import { brass, iron, gold, dark, bone, TAU, v } from './geometry.js'
import { rose, chain, chime, arch } from './masonry.js'

const half = Math.PI * 0.5,
  stone = 0xd3c4b1,
  bronze = 0xc68b49
function pipes(b, r, rand, lamps) {
  // Pipe mouths have a distinct dull lip with one inclined polished face.
  for (const f of [-1, 1]) {
    const Z = r.h * f
    b.with(0, 0, Z, f === -1 ? 0 : Math.PI, (b) => {
      const count = f === -1 ? 23 : 19
      for (let j = -count; j <= count; j++) {
        if (f === 1 && Math.abs(j) < 6) continue
        const x = j * 0.585,
          H = 5.74 + Math.sin(j * 0.52 + 1.46) * 1.07 + 2.24 * Math.cos(j * 0.238)
        const radius = 0.27 + 0.017 * Math.sin(j)
        const y = 1.13 + 0.28 * Math.cos(j * 0.46),
          z = 0.99 + 0.28 * Math.sin(j * 0.539)
        b.cyl(x, H / 2 + y, z, radius, radius, H, j % 2 ? 0xc79962 : 0xc7aba1, 13, 12)
        b.cyl(x, y - 0.44, z, 0.051, radius, 0.911, bronze, 13, 9)
        b.box(x, y + 0.27, z + radius - 0.023, 0.349, 0.198, 0.079, dark)
        b.box(x, y + 0.413, z + radius, 0.31, 0.153, 0.043, gold, 13, 0, -0.38)
        for (const h of [0.049, 1.387, H - 0.168, H - 0.064]) {
          b.cyl(x, h + y, z, radius + 0.032, radius + 0.027, 0.082, gold, 13, 10)
        }
        b.cyl(x, H + y + 0.005, z, radius * 0.91, radius * 0.91, 0.014, dark, 0, 10)
        if (j % 5 === 0) b.rock(x, y - 0.025, z + 0.21, 0.108, 0.298, 0.131, 0xe78928, 14)
      }
      for (let s of [-1, 1]) {
        const X = s * 7.18
        rose(b, X, 4.29, 1.51, 1.79, brass, 15)
        for (let i = 0; i < 13; i++) {
          const x = X + (i - 6) * 0.317
          b.box(x, 0.43, 1.45, 0.273, 0.174, 1.82, 0xb8a993, 2)
          if (i % 7 !== 2 && i % 7 !== 6) b.box(x + 0.147, 0.57, 1.133, 0.152, 0.113, 1.2, iron, 13)
        }
      }
    })
  }
  for (let i = -7; i <= 7; i++)
    for (const k of [-1, 1]) {
      const x = 2 * i
      b.box(x, 0.008, k * 7.95, 1.24, 0.06, 5.653, 0x9c8a86, 1, 0, 0, 0, 1, 2)
      for (let d of [-1, 1]) b.box(x + 0.65 * d, 0.03, 7.95 * k, 0.019, 0.035, 5.72, brass, 13)
      if (i % 4 !== 0) b.box(x + 0.973, 0.032, 9.02 * k, 0.38, 0.05, 3.58, 0x534957, 1)
    }
}
import { markPier } from './cutaway.js'
function basilica(b, r, rand, lamps) {
  // Broad fan vaults spread towards the outside of the nave. The lancet
  // frames underneath leave the combat floor and the west door free.
  for (const [i, { x, z, kind }] of r.solids.entries())
    if (kind === 'tree') {
      const start = b.q.length
      for (let j = 0; j < 7; j++) {
        const angle = (j * TAU) / 7
        b.with(x, 0, z, angle, (b) => {
          const sway = 0.22 * Math.cos(j * 1.62)
          const curve = [
            v(0.014, 0.352, 1.32),
            v(-0.13, 1.317, 0.631),
            v(-0.282, 2.42, 0.59),
            v(-0.06, 3.526, 0.684),
            v(0.114, 4.591, 1.044),
            v(sway, 5.83, 1.94),
            v(sway * 0.83, 6.94, 3.73),
          ]
          b.curve(curve, 0.159, stone, 2, 13, 7)
          const ends = [v(-1, 8.041, 5.6), v(1, 8.041, 5.6)]
          for (let end of ends) {
            b.curve([curve[4], curve[5], v(end.x * 0.681, 6.94, 3.73), end], 0.077, stone, 2, 8, 6)
          }
          b.rock(0, 3.66, 0.756, 0.11, 0.276, 0.11, gold, 13, 0, 0, -0.221)
          b.rock(0, 1.93, 0.63, 0.16, 0.46, 0.146, stone, 2, -0.08, 0, 0.15)
          b.rod(v(0, 1.32, 0.73), v(0.088, 3.19, 0.714), 0.028, gold, 13, 0.018)
        })
      }
      for (let h of [2.12, 2.19, 2.36, 3.64]) b.ring(x, h, z, 0.739, 0.032, gold, 13, half)
      // A sealed copper capital is still visible after the canopy clears the camera.
      b.cyl(x, 3.701, z, 0.72, 0.739, 0.056, brass, 13, 14)
      b.cyl(x, 3.74, z, 0.519, 0.577, 0.026, stone, 2, 14)
      b.ring(x, 3.738, z, 0.61, 0.033, gold, 13, half)
      markPier(b, start, i)
    }
  b.with(r.w - 1, 0, 0, -half, (b) => {
    // Sun reliquary above the east altar. The adjoining panels retain the
    // two light temperatures even at entrance height.
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.56
      b.box(a, 0.476, 0.12, 0.51, 0.953, 0.58, 0xceb79c, j % 2 ? 7 : 2)
      b.cyl(a, 1.294, 0.14, 0.05, 0.04, 0.64, 0xf2c892)
      b.ell(a, 1.712, 0.14, 0.043, 0.12, 0.041, 0xff9b2f, 14, 0, 0, 0.15, 6)
    }
    rose(b, 0, 4.63, 0.69, 2.33, brass, 23)
    for (let j = 0; j < 2; j++) {
      const d = j === 0 ? 1 : -1
      arch(b, d * 5.14, 0.5, 0.375, 4.78, 7.44, 0xeee7d2, gold, 0.4, 0.66)
    }
  })
  // A low sloped strip of masonry and mosaic traces a cross on the floor.
  for (const f of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const x = f * (6.19 + j * 1.07)
      for (let k of [-1, 1]) {
        const z = 1.665 * k
        b.box(x, 0.031, z, 1, 0.053, 0.45, 0xb39b89, 5)
        b.box(x, 0.07, z, 0.219, 0.035, 0.219, gold, 13, 0.786)
      }
    }
  }
}
function belfry(b, r, rand, lamps) {
  const stone = 0x99bacc
  for (const f of [-1, 1]) {
    const x = f * 5.3
    b.with(x, 0, -r.h + 2.438, 0, (b) => {
      for (let j = -1; j < 2; j += 2) {
        b.box(j * 2.4, 3, 0, 0.739, 6.17, 1.19, stone, 17)
        b.box(j * 2.4, 1.2, 0.15, 1.3, 2.22, 1.59, 0x81a2bc, 2)
        b.box(j * 2.4, 3, 0.731, 0.17, 4.74, 0.12, brass, 13)
      }
      b.box(0, 6.04, 0, 6.1, 0.58, 1.17, 0x9b7c6c, 16)
      chain(b, v(0, 5.87, 0), v(0, 4.38, 0), 7, brass, 0.04, 0.123)
      chime(b, 0, 1.08, 0.1, 3.07, 0x98bcbb)
      for (let j = 0; j < 12; j++) {
        const a = (j * TAU) / 12,
          H = 0.255 + rand() * 0.68
        b.cyl(
          1.536 * Math.sin(a),
          1.43 - H * 0.5,
          0.1 + 1.536 * Math.cos(a),
          0.009,
          0.103,
          H,
          0x99dfff,
          17,
          5,
        )
      }
    })
    lamps.push({ x, z: -r.h + 3.6, radius: 2.03, color: 0x78aeff, gain: 1.41, y: 1.1 })
  }
  for (let j = 0; j < 86; j++) {
    let a = rand() * TAU,
      R = 4.2 + rand() * 10.33
    let x = R * Math.sin(a),
      z = R * Math.cos(a)
    if (Math.abs(x) < 2 || Math.abs(z) < 2) continue
    b.rock(x, 0.008, z, 0.221 + rand() * 0.976, 0.037, 0.183 + rand() * 0.68, 0xc8e5ff, 17, 0, a, 0.042)
  }
  for (let k of [-1, 1])
    for (let f of [-1, 1]) {
      const X = k * 8,
        Z = f * 8
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12
        b.with(X, 0, Z, a, (b) => {
          b.rock(0, 1.17, 0.73, 0.262, 1.3 + rand() * 0.63, 0.31, i % 3 ? 0x9ec6d6 : 0xcfecfb, 17, 0.21)
          b.rock(0, 0.243, 1.006, 0.177, 0.56 * rand() + 0.28, 0.132, stone, 17, 0.27, 0.06, 0.063)
        })
      }
    }
}
export function chapels(b, r, rand, lamps) {
  if (r.id === 3) pipes(b, r, rand, lamps)
  if (r.id === 4) basilica(b, r, rand, lamps)
  if (r.id === 8) belfry(b, r, rand, lamps)
}
