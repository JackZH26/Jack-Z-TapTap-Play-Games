import { brass, gold, iron, dark } from './geometry.js'
import { crests } from '../game/heraldry.js'
import { bosses } from '../game/dungeon.js'
const half = Math.PI / 2
// Relief is opaque, batched with the stone. Aged rim, enamel and raised
// metal strokes catch actual light in both the nave and the adjacent view.
export function cartouche(b, to, x, y, z, r, flat = false) {
  const { paths, metal } = crests[to],
    seat = bosses[to],
    d = flat ? 0.009 : 0.024
  const at = (px, py, depth) => (flat ? [x + px, y + depth, z + py] : [x + px, y - py, z + depth])
  const roll = flat ? half : 0
  b.cyl(...at(0, 0, 0), r * 0.967, r * 0.949, d * 1.76, seat ? 0x291514 : 0x13212b, 13, 24, flat ? 0 : half)
  b.ring(...at(0, 0, d), r, 0.037 * r, seat ? gold : brass, 13, roll, 0, 0, 24)
  b.ring(...at(0, 0, d * 1.3), r * 0.829, 0.018 * r, seat ? brass : iron, 13, roll, 0, 0, 18)
  const scale = r * 0.074
  const dual = flat || seat
  const thickness = (seat ? 1.66 : 1.38) * scale
  for (const pts of paths)
    for (let n = 2; n < pts.length; n += 2) {
      const ax = pts[n - 2] * scale,
        ay = pts[n - 1] * scale,
        bx = pts[n] * scale,
        by = pts[n + 1] * scale
      const len = Math.hypot(bx - ax, by - ay) + 0.72 * thickness
      const slant = Math.atan2(by - ay, bx - ax)
      const line = (depth, w, l, col, m) =>
        b.box(
          ...at((ax + bx) * 0.5, (ay + by) * 0.5, depth),
          l,
          flat ? d : w,
          flat ? w : d,
          col,
          m,
          flat ? -slant : 0,
          0,
          flat ? 0 : -slant,
        )
      line(1.6 * d, thickness, len, seat ? 0xffcc75 : 0xdab779, 13)
      if (dual) line(2.39 * d, 0.45 * thickness, len * 0.93, metal, 14)
    }
  for (let i = 0; i < 4; i++) {
    const a = i * half + Math.PI * 0.25
    b.rock(
      ...at(Math.sin(a) * r * 0.921, Math.cos(a) * r * 0.921, d * 1.66),
      0.069 * r,
      0.056 * r,
      0.069 * r,
      metal,
      14,
    )
  }
}
export function post(b, to, x, k) {
  const { metal } = crests[to],
    seat = bosses[to],
    refuge = to === 6
  const bore = seat ? 0.412 : 0.366
  b.box(x, 0.644, 1.055, 0.73, 0.73, 0.07, dark, 13, 0, 0, 0.7854)
  cartouche(b, to, x, 0.635, 1.103, bore)
  b.box(x, 2.48, 1.043, 0.105, 1.76, 0.081, brass, 13)
  // Votive lamps hang between three fluted posts. Their pendants distinguish
  // a seal, the smith and an ordinary threshold even when the glow is off.
  const y = 2.44,
    z = 1.11
  b.rock(x, y, z, 0.116, 0.42, 0.12, metal, 14)
  for (const dy of [-1, 1]) {
    b.rock(x, y + 0.49 * dy, z, 0.138, 0.18, 0.138, gold, 13)
    b.cyl(x, y + 0.31 * dy, z, 0.162, 0.162, 0.058, brass, 13, 8)
  }
  if (seat) {
    for (const dir of [-1, 1]) {
      b.box(x + dir * 0.21, y + 0.01, z, 0.075, 1.16, 0.071, gold, 13, 0, 0, -dir * 0.287)
      b.rock(x + dir * 0.376, y + 0.56, z, 0.092, 0.22, 0.083, metal, 14, 0, 0, -dir * 0.29)
      b.box(x + dir * 0.315, 3.801, 1.017, 0.061, 0.86, 0.064, brass, 13)
    }
    for (let j = 0; j < 3; j++) {
      const d = (j - 1) * 0.355
      b.cyl(x + d, 4.44 + 0.24 * !d, 0.983, 0.104, 0.001, 0.68 + 0.46 * !d, brass, 13, 6)
    }
  } else if (refuge) {
    for (const dir of [-1, 1]) b.ring(x + 0.122 * dir, y, z, 0.233, 0.024, gold, 13, 0, 0, 0, 12)
  } else {
    b.box(x + 0.29 * k, y, z, 0.054, 0.88, 0.05, brass, 13)
    b.rock(x + 0.29 * k, y - 0.4, z, 0.087, 0.16, 0.08, metal, 14)
  }
}
