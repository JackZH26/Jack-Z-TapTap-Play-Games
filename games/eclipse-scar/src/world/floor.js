import * as T from 'three'
import { waterfront } from './waterfront.js'
import { chambers } from './chapters.js'
import { chapels } from './choir.js'
import { foundries } from './forge.js'
import { cartouche } from './inlay.js'
import { flags } from './stonework.js'
import { procession } from './procession.js'
import { caldera } from './caldera.js'
import { bridgeDeck } from './deck.js'
import { gap, bier, at } from '../game/dungeon.js'
import { Batch, gold, brass, iron, bone, red, dark, v, TAU } from './geometry.js'
import { palettes } from './radiance.js'
import { rose, chime, arch, chain, candelabra } from './masonry.js'
const pi = Math.PI,
  half = pi * 0.5
const styleColors = [
  0, 0x93a1b6, 0x9e9588, 0x9fa9af, 0x8f8a85, 0xaaa9aa, 0xaa9996, 0xbcbfce, 0xb6c9da, 0x9f9d95, 0x8b92a2,
  0x9c9281, 0xc8ada2, 0xa4b6b3, 0xb0988a, 0xa39591, 0xb3a199,
]
export function floor(b, r, rand) {
  const { w, h, id } = r,
    m = palettes[id][4]
  const col = styleColors[id]
  const wet = [5, 9, 13].includes(id)
  if (id === 7) bridgeDeck(b, r, rand)
  else if (id === 16) caldera(b, r)
  else {
    b.box(0, -0.265, 0, w * 2 + 3, 0.42, h * 2 + 3, 0x382e30)
    const N = Math.round((2 * w) / (wet ? 3.5 : id === 4 ? 2.36 : 2.9)),
      K = Math.round((2 * h) / (wet ? 3.5 : id === 4 ? 2.36 : 2.9)),
      dx = (w * 2) / N,
      dz = (h * 2) / K
    for (let j = 0; j < K; j++)
      for (let i = 0; i <= N; i++) {
        let x = dx * (i + 0.5 + (j % 2 ? 0.0 : -0.5)) - w,
          z = dz * (j + 0.5) - h
        const tint = new T.Color(col).multiplyScalar(0.74 + 0.4 * rand())
        const angle = Math.round(rand() * 2) * pi
        const y = -0.13 + rand() * 0.016,
          kind = id === 8 && rand() < 0.32 ? 17 : m
        if (!wet) flags(b, id, x, y + 0.125, z, dx, dz, tint, kind)
        else b.box(x, y, z, dx - 0.012, 0.25, dz - 0.012, tint, kind, angle, 0, 0, 1, 1)
      }
  }
  if (id === 1) procession(b)
  if ([2, 3, 4, 6, 11, 14].includes(id)) {
    const n = r.id === 4 ? 2.4 : 1.73
    const alongX = id === 11 || id === 14
    b.with(0, 0, 0, alongX ? half : 0, (b) => {
      const L = alongX ? w : h
      for (const side of [-1, 1]) {
        b.box(0, 0.016, (L + 3.6) * 0.5 * side, L - 3.5, 0.029, n * 1.5, 0xa68576, 8, half, 0, 0, 1.5, 1)
        for (const s of [-1, 1]) {
          b.box((n + 0.08) * s, 0.013, side * (L + 3.6) * 0.5, 0.055, 0.034, L - 3.5, brass, 13)
          b.box((n + 0.38) * s, 0.009, side * (L + 3.6) * 0.5, 0.02, 0.026, L - 3.5, gold, 13)
        }
      }
    })
  }
  if (!wet && [4, 6, 8, 11].includes(id)) {
    const r0 = [4, 8, 11, 16].includes(id) ? 5.32 : id === 1 ? 3.08 : 3.83
    b.cyl(
      0,
      -0.059,
      0,
      r0 + 0.35,
      r0 + 0.35,
      0.145,
      new T.Color(col).multiplyScalar(0.93),
      m,
      60,
      0,
      0.24,
      0,
      2,
      2,
    )
    for (const [x, t] of [
      [1, 0.041],
      [1.055, 0.025],
      [0.81, 0.036],
      [0.77, 0.015],
      [0.268, 0.017],
    ])
      b.ring(0, 0.024, 0, r0 * x, t, brass, 13, half, 0, 0, 96)
    for (let k = 0; k < 48; k++) {
      const a = (TAU * k) / 48,
        X = Math.sin(a),
        Z = Math.cos(a),
        d = r0 * 0.91
      b.box(
        X * d,
        0.036,
        Z * d,
        k % 3 ? 0.034 : 0.083,
        0.035,
        r0 * (k % 3 ? 0.074 : 0.137),
        k % 3 ? brass : gold,
        13,
        a,
      )
      if (k % 3 === 0) {
        const R = r0 * (k % 6 ? 0.48 : 0.32)
        for (const f of [-1, 1]) {
          const p = v(X * R, 0.027, Z * R),
            q = v(r0 * 0.77 * Math.sin(a + f * 0.104), 0.027, r0 * 0.77 * Math.cos(a + f * 0.104))
          b.rod(p, q, 0.019, brass, 13, 0.037, 4)
        }
      }
    }
  }
  for (let k = 0; k < 540; k++) {
    let x = rand() * w * 2 - w,
      z = rand() * h * 2 - h
    const rim = Math.min(w - Math.abs(x), h - Math.abs(z))
    if ((id === 7 && gap({ x, z }, 0.17)) || (rim > 4.4 && rand() < 0.69)) continue
    let size = 0.03 + rand() ** 3 * (rim < 2.1 ? 0.52 : 0.17)
    if (Math.min(Math.abs(x), Math.abs(z)) < 1.87) size *= 0.34
    if (k % 3 === 0)
      b.box(
        x,
        0.039,
        z,
        size,
        0.009,
        size * 1.6,
        id === 8 ? 0xdfe7eb : rand() > 0.5 ? 0x84542f : 0x543628,
        0,
        rand() * pi,
        0.1,
        -0.08,
      )
    else
      b.rock(x, -size * 0.08, z, size, 0.52 * size, size * 0.71, 0xa29989, m, rand() * 0.9, rand() * 7, 0.26)
  }
  for (const g of r.doors)
    b.with(g.fx, 0, g.fz, Math.atan2(-g.dx, -g.dz), (b) => {
      // Brass rails end at the destination stamp.
      for (const f of [-1, 1]) {
        for (const off of [0, 0.068]) b.box(f * (1.458 + off), 0.067, 2.93, 0.028, 0.012, 2.66, brass, 13)
        for (let j = 0; j < 10; j++)
          b.box(f * 1.49, 0.071, 1.87 + 0.256 * j, 0.093, 0.016, 0.093, j % 2 ? brass : gold, 13, 0.785)
        b.box(f * 1.49, 0.071, 4.36, 0.223, 0.023, 0.223, brass, 13, 0.785)
      }
      cartouche(b, g.to, 0, 0.061, 2.83, 0.687, true)
      for (const k of [-1, 1]) {
        b.box(k * 1.042, 0.066, 2.83, 0.629, 0.019, 0.039, brass, 13)
        b.box(k * 0.919, 0.071, 2.83, 0.136, 0.019, 0.136, gold, 13, 0.785)
      }
    })
}
export function vista(b, r, rand, lamps, scene, mat) {
  const p = palettes[r.id],
    id = r.id
  if (id === 1) {
    // Ruined piers frame the aisle. The catafalque floats on stone feet above the water.
    b.with(bier.x, 0, bier.z, bier.yaw, (b) => {
      for (let j = 0; j < 4; j++)
        b.box(0, 0.11 + j * 0.22, 0, 6 - j * 0.6, 0.233, 3.3 - j * 0.33, 0xb7b0a9, j === 3 ? 5 : 2)
      b.box(0, 1.072, 0, 3.38, 0.421, 1.23, 0xd7bfa3, 6)
      b.box(0.05, 1.36, 0, 3.67, 0.201, 1.41, 0xb6b6bb, 7, 0.047)
      for (const f of [-1, 1])
        for (let j = 0; j < 4; j++) candelabra(b, f * (1.64 + j * 0.37), 0.9 - 0.22 * j, 0.8, rand, 5, false)
      rose(b, 0, 4.8, -2.09, 1.98, brass, 16)
      for (const f of [-1, 1]) chain(b, v(f * 1.2, 6.3, -2.09), v(f * 6, 8, -1.9), 25, iron, 1.4, 0.141)
    })
    lamps.push({ ...at(bier, bier.yaw, 0.98), radius: 3.65, color: 0xfe851f, gain: 1.78 })
  }
  if (id === 4) {
    for (const s of [-1, 1]) {
      b.with(0, 0, s * (r.h - 1.5), s === -1 ? 0 : pi, (b) => {
        for (let j = -8; j <= 8; j++) {
          let h = 7 - Math.abs(j) * 0.54
          if (id === 3 && Math.abs(j) < 5) continue
          b.cyl(j * 0.394, h * 0.5, 0, 0.179, 0.179, h, 0xd4b375, 13, 10)
          b.cyl(j * 0.394, h - 0.064, 0, 0.215, 0.215, 0.12, brass, 13, 10)
          b.cyl(j * 0.394, h + 0.003, 0, 0.166, 0.166, 0.012, 0x14121a)
        }
        rose(b, 0, 8.47, 0.16, 2.31, gold, 18)
      })
    }
  }
  if (id === 7) {
    for (let j = -1; j <= 1; j++) {
      const h = j ? 5.55 : 6.12
      b.box(j * 5, h + 2.37, -r.h + 1.54, 5.4, 0.42, 0.6, iron, 13)
      chime(b, j * 5, h - 1.66, -r.h + 1.5, j ? 1.95 : 3.58, j ? brass : 0x89a5a6)
      chain(b, v(j * 5 - 2, h + 2.27, -r.h + 1.6), v(j * 5 + 2, h + 2.27, -r.h + 1.6), 26, brass, 1.82, 0.138)
    }
  }
  waterfront(b, r, rand, lamps)
  chambers(b, r, rand, lamps)
  chapels(b, r, rand, lamps)
  if (id === 11) {
    const h = 4.72,
      Z = id === 10 ? -r.h + 1.3 : -r.h + 2
    if (!r.doors.find((d) => d.side === 0)) {
      for (let k = -1; k <= 1; k++) {
        b.box(k * 3, 2.21, Z, 2.26, 4.42, 0.8, 0xcdb995, 7)
        b.box(k * 3, 0.81, Z + 1, 2.21, 1.41, 1.58, 0xafa391, 5)
        for (let f of [-1, 1]) b.box(k * 3 + f * 1.12, 1.26, Z + 0.95, 0.33, 2.56, 1.87, brass, 13)
        for (let j = -3; j <= 3; j++)
          b.cyl(k * 3 + j * 0.255, h, Z, 0.183, 0.002, 0.74 + Math.abs(j) * 0.15, gold, 13, 5)
      }
      rose(b, 0, 6.93, Z, 2.22, gold, 14)
    }
  }
  foundries(b, r, rand, lamps)
  if (id === 6 || id === 16) {
    const orrery = new Batch()
    for (let i = 0; i < 4; i++)
      orrery.ring(0, 0, 0, 1.49 + i * 0.18, 0.045, gold, 13, i * 0.64, 0, 0.41 * i, 56)
    for (let i = 0; i < 16; i++)
      orrery.rock(
        2 * Math.sin((i * pi) / 8),
        2 * Math.cos((i * pi) / 8),
        0,
        0.085,
        0.31,
        0.085,
        gold,
        13,
        0,
        0,
        (-i * pi) / 8,
      )
    // The broken sun and the forge fire have their own moving surface and corona.
    for (let j = 0; j < 48; j++) {
      const u = (j * pi) / 24
      orrery.rock(
        Math.sin(u) * 1.49,
        Math.cos(u) * 1.49,
        0,
        0.029,
        j % 3 ? 0.082 : 0.167,
        0.028,
        j % 3 ? brass : 0xffaf57,
        j % 3 ? 13 : 14,
        0,
        0,
        -u,
      )
    }
    for (let j = 0; j < 8; j++)
      orrery.ell(
        Math.sin((j * pi) / 4) * 1.72,
        Math.cos((j * pi) / 4) * 1.72,
        0,
        0.093,
        0.093,
        0.091,
        brass,
        13,
        0,
        0,
        0,
        8,
      )
    scene.userData.orb = orrery
  }
}
