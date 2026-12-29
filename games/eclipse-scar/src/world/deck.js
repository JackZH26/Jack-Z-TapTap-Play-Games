import { spans } from '../game/dungeon.js'
import { brass, gold, iron, dark, v } from './geometry.js'
import { chain } from './masonry.js'
const half = Math.PI / 2
const oak = 0xbfc4c6,
  glaze = 0xb7d3fc
export function bridgeDeck(b, r, rand) {
  const { w, h } = r,
    { x0, x1, z0, z1 } = spans
  // The flow through the three doors is one continuous, walkable timber deck.
  // The frame under it remains visible from both of the cross passages.
  const paving = (x, z, W, H) => {
    const nx = Math.ceil(W / 2.45),
      nz = Math.ceil(H / 2.45)
    const dx = W / nx,
      dz = H / nz
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x0 = x - W * 0.5 + dx * (i + 0.5),
          z0 = z - H * 0.5 + dz * (j + 0.5)
        b.box(x0, -0.26, z0, dx - 0.009, 0.52, dz - 0.009, 0xb9c0db, 1, 0, 0, 0, 1, 1)
        if (rand() < 0.32) b.rock(x0, 0.012, z0, 0.44, 0.032, 0.78, glaze, 17, 0, rand() * 3)
      }
  }
  const deck = (length, span) => {
    const n = Math.floor(length / 0.53),
      width = length / n
    for (let j = 0; j < n; j++) {
      const x = width * (j + 0.5) - length * 0.5
      b.box(
        x,
        -0.119 + rand() * 0.04,
        0,
        width - 0.011,
        0.239,
        span + 0.064,
        oak,
        16,
        (rand() - 0.5) * 0.006,
        (rand() - 0.5) * 0.006,
        0,
        0.31,
        2.35,
      )
      if (j % 4 === 0) b.box(x, -0.41, 0, 0.43, 0.31, span + 0.46, 0x886e5b, 16)
      for (const f of [-1, 1]) {
        b.cyl(x, 0.023, f * (span * 0.5 - 0.469), 0.039, 0.044, 0.038, brass, 13, 5)
        b.cyl(x, 0.022, f * 1.03, 0.033, 0.04, 0.036, iron, 13, 5)
      }
    }
    for (const f of [-1, 1]) {
      b.box(0, -0.44, span * 0.456 * f, length, 0.51, 0.37, 0x968065, 16)
      b.box(0, -0.123, span * 0.47 * f, length, 0.33, 0.19, iron, 13)
      b.box(0, 0.027, 1.21 * f, length, 0.038, 0.12, brass, 13)
    }
  }
  b.box(0, -17, 0, w * 3, 1, h * 3, 0x080f20)
  paving(0, 0, x0 * 2, z0 * 2)
  for (const f of [-1, 1]) {
    paving(f * (w + x1) * 0.5, 0, w - x1, h * 2)
    paving(0, f * (h + z1) * 0.5, x1 * 2, h - z1)
    b.with(f * (x0 + x1) * 0.5, 0, 0, 0, (b) => deck(x1 - x0, z0 * 2))
    b.with(0, 0, f * (z0 + z1) * 0.5, half, (b) => deck(z1 - z0, x0 * 2))
    for (const k of [-1, 1]) {
      const x = (f * (x0 + x1)) / 2,
        z = (k * (z0 + z1)) / 2
      const W = x1 - x0,
        H = z1 - z0
      b.box(x, -5.83, z, W, 0.3, H, 0x0a375a)
      for (const sign of [-1, 1]) {
        const X = sign * W * 0.5 + x,
          Z = sign * H * 0.5 + z
        b.box(X, -4.1, z, 0.31, 8, H + 0.28, 0x7891b3, 1, 0, 0, 0, 2, 3)
        b.box(x, -4.1, Z, W, 8, 0.31, 0x7891b3, 1, 0, 0, 0, 2, 3)
        for (let j of [-1, 1]) {
          const aZ = z + j * (H * 0.5 - 0.42)
          b.box(X, -0.38, aZ, 0.5, 0.73, 0.58, brass, 13)
          b.cyl(X, 0.287, aZ, 0.09, 0.082, 0.97, iron, 13, 8)
          b.cyl(X, 0.712, aZ, 0.129, 0.071, 0.11, gold, 13, 8)
        }
        chain(b, v(X, 0.667, z - H * 0.5 + 0.477), v(X, 0.667, z + H * 0.5 - 0.477), 32, iron, 0.48, 0.139)
        chain(b, v(x - W * 0.5, 0.664, Z), v(x + W * 0.5, 0.664, Z), 21, iron, 0.39, 0.139)
        b.rod(v(X, -4.93, z - H * 0.5), v(X, -0.27, z + H * 0.5), 0.19, brass, 13)
        b.rod(v(x - W * 0.5, -0.35, Z), v(x + W * 0.5, -5.46, Z), 0.16, iron, 13)
        for (let i = 0; i < 14; i++) {
          const Y = 0.16 + rand() * 1.36
          b.cyl(X, -0.38 - Y * 0.5, z - H * 0.5 + rand() * H, 0.015, 0.034 + rand() * 0.119, Y, glaze, 17, 6)
        }
      }
      for (let j = 0; j < 10; j++)
        b.rock(
          x + (rand() - 0.5) * W,
          -5.48,
          z + (rand() - 0.5) * H,
          rand(),
          0.95 + rand() * 1.84,
          rand(),
          0x90b5c7,
          17,
          rand() * 0.3,
          0,
          0.183,
        )
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8
    b.box(2.76 * Math.sin(a), 0.018, 2.76 * Math.cos(a), 0.18, 0.038, 0.84, 0x7e91aa, 13, a)
  }
  b.ring(0, 0.019, 0, 3.26, 0.036, brass, 13, half, 0, 0, 64)
  b.ring(0, 0.02, 0, 2.24, 0.031, iron, 13, half, 0, 0, 56)
  b.cyl(0, 0.012, 0, 2.15, 2.15, 0.044, glaze, 17, 42)
}
