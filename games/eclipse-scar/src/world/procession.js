// The funeral runners are set into the blue flags. Broken strips and petals
// sit a few millimetres above the slate, so their highlights move in the rain.
import { TAU, v, brass, iron } from './geometry.js'
import { face } from './steel.js'
import { rng } from '../game/dungeon.js'

const tin = 0x928883,
  ore = 0x5a514c,
  oldGold = 0x9b7547
const { cos, sin, PI } = Math
function seam(b, x, z, u, w, size, tint, y = 0.02) {
  const d = Math.hypot(u - x, w - z)
  if (d < 0.004) return
  const a = ((w - z) * size * 0.5) / d,
    c = ((x - u) * size * 0.5) / d
  const p = v(x - a, y, z - c),
    q = v(x + a, y, z + c),
    r = v(u + a, y, w + c),
    t = v(u - a, y, w - c)
  face(b, [p, t, r, q], tint)
  face(b, [p, v(x, y - 0.012, z), v(u, y - 0.012, w), t], ore)
}
function lily(b, x, y, z, a, r, petal, lift) {
  const dx = sin(a) * r,
    dz = cos(a) * r
  const at = (t, k, h) => v(x + t * dx - dz * k, y + h * r, z + t * dz + dx * k)
  const near = at(0, 0, 0.01),
    mid = at(0.62, 0, 0.061 + lift * 0.8),
    tip = at(1, 0, lift)
  for (const f of [-1, 1]) {
    const p = at(0.47, 0.194 * f, 0.125 + lift * 0.8),
      q = at(0.82, 0.16 * f, 0.098 + lift)
    face(b, f > 0 ? [near, p, mid] : [near, mid, p], petal, 0)
    face(b, f > 0 ? [p, q, tip, mid] : [mid, tip, q, p], petal, 0)
  }
}
function tribute(b, x, z, m, rand) {
  const stem = 0x394139
  for (let j = 0; j < m; j++) {
    const p = x + (rand() - 0.5) * 0.514,
      d = z + (rand() - 0.5) * 0.57,
      turn = rand() * TAU,
      r = 0.092 + rand() * 0.072
    for (let i = 0; i < 3; i++) lily(b, p, 0.025, d, turn + (i * TAU) / 3, r * 1.9, stem, 0.185)
    for (let i = 0; i < 6; i++)
      lily(
        b,
        p,
        0.041,
        d,
        turn + (i * TAU) / 6,
        r * (i % 2 ? 1.06 : 0.82),
        i % 2 ? 0xdecfb4 : 0xb7bdc9,
        i % 2 ? 0.21 : 0.47,
      )
    b.rock(p, 0.068, d, 0.033, 0.035, 0.033, 0xcb8640)
  }
  for (let j = 0; j < m * 6; j++) {
    const a = rand() * TAU,
      d = 0.26 + rand() ** 2 * 1.13
    lily(
      b,
      x + d * sin(a),
      0.029,
      z + d * cos(a),
      rand() * TAU,
      0.05 + 0.12 * rand(),
      j % 5 ? 0xb7a594 : 0x832538,
      rand() * 0.14,
    )
  }
}
export function procession(b) {
  const rand = rng(87821)
  b.with(0, 0, 0, PI * 0.25, () => {
    for (const s of [-1, 1]) {
      // The inward bend of each rail points to the bier, never to a side exit.
      for (const f of [-1, 1]) {
        const point = (i) => {
          const z = i * 0.247 - 7.66,
            r = 2.63 + 0.573 * cos((z - 1.45) * 0.466)
          const x = r + f * 0.074
          return [x * s, z]
        }
        for (let i = 0; i < 73; i++) {
          if (rand() < 0.074) continue
          const p = point(i),
            q = point(i + 1)
          seam(b, ...p, ...q, f === 1 ? 0.029 : 0.049, rand() > 0.47 ? oldGold : ore, 0.016 + rand() * 0.003)
          if (f === 1 && i % 4 === 1) {
            b.box(p[0] - 0.076 * s, 0.021, p[1], 0.106, 0.019, 0.106, i % 3 ? ore : tin, 13, PI / 4)
            if (i % 12 === 5)
              for (let g of [-1, 1]) {
                seam(b, p[0] - 0.063 * s, p[1], p[0] - 0.19 * s, p[1] + g * 0.201, 0.034, tin)
                seam(b, p[0] - 0.18 * s, p[1] + g * 0.191, p[0] - 0.24 * s, p[1] + g * 0.489, 0.019, ore)
              }
          }
        }
      }
      for (const z of [-7.41, -6.96, 1.94, 7.66]) {
        const r = z < 0 ? 1.94 : z < 3 ? 4.23 : 3.32
        tribute(b, r * s, z + (rand() - 0.5) * 0.41, 3, rand)
      }
      tribute(b, 1.36 * s, 4.73 + (rand() - 0.5) * 1.01, 1, rand)
      for (let i = 0; i < 35; i++) {
        const z = rand() * 14 - 6.84,
          x = s * (1.56 + 1.43 * rand())
        lily(
          b,
          x,
          0.028,
          z,
          rand() * TAU,
          0.052 + rand() * 0.127,
          i % 5 ? 0xaea496 : 0x7d2e28,
          rand() * 0.086,
        )
      }
    }
    // Each silver leaf is bevelled. A gap down the middle preserves the trace
    // of the first running line and the three shadow filaments.
    for (const s of [-1, 1])
      for (let j = 0; j < 15; j++) {
        const a = (j - 7) * 0.143 + 0.03,
          n = 0.661 * sin(a),
          c = cos(a)
        const x = s * (2.054 * c),
          z = 4.67 + n * 1.64
        seam(b, x, z, x + 0.289 * c * s, z + 0.356 * n, 0.026, j % 3 ? ore : oldGold)
        if (j % 3 === 1)
          seam(b, x + 0.184 * c * s, z + 0.245 * n, x + 0.288 * c * s, z + 0.37 * n, 0.081, tin, 0.024)
      }
  })
}
