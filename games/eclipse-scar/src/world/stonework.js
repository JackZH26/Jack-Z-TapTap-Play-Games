// Irregular worn paving with a narrow bevel that can catch the raking light.
// Concave features and seams are part of the surface even at the lowest LOD.
import * as T from 'three'
import { rng } from '../game/dungeon.js'
import { v } from './geometry.js'

const a = v(),
  d = v(),
  n = v(),
  rgb = new T.Color()
function patch(b, points, tint, tile, brightness = 1) {
  const base = b.p.length / 3
  a.subVectors(points[1], points[0])
  d.subVectors(points[2], points[0])
  n.crossVectors(a, d).normalize().transformDirection(b.base)
  rgb.set(tint).multiplyScalar(brightness)
  for (const p of points) {
    b.q.push(p.u, p.v, tile)
    a.copy(p).applyMatrix4(b.base)
    b.p.push(a.x, a.y, a.z)
    b.n.push(n.x, n.y, n.z)
    b.c.push(rgb.r, rgb.g, rgb.b)
  }
  for (let j = 1; j < points.length - 1; j++) b.idx.push(base, base + j, base + j + 1)
}
function pt(x, y, z, u, w) {
  const p = v(x, y, z)
  p.u = u
  p.v = w
  return p
}
export function flags(b, id, x, y, z, dx, dz, colour, material) {
  const random = rng(Math.round(x * 16108 - z * 32891 + id * 57653))
  const shift = random() > 0.5,
    flip = random() > 0.5,
    turn = random() > 0.5
  const tip = random(),
    hue = 0.89 + 0.137 * tip
  const tilt = (random() - 0.5) * 0.007
  const corners = [],
    W = (dx - 0.006 - random() * 0.009) / 2,
    H = (dz - 0.006 - random() * 0.009) / 2
  const p = (a, c, dy) =>
    pt(
      x + a,
      y + dy + tilt * a,
      z + c,
      0.5 + (shift ? c / dz : a / dx) * (flip ? -1 : 1),
      0.5 + (shift ? a / dx : c / dz) * (turn ? 1 : -1),
    )
  for (let k = 0; k < 4; k++) {
    const fx = k < 2 ? -1 : 1,
      fz = k === 0 || k === 3 ? -1 : 1
    const notch = 0.036 + random() ** 2 * (id === 2 ? 0.133 : 0.23)
    const along = [
      [(W - notch) * fx, H * fz],
      [W * fx, (H - notch * (0.47 + 0.66 * random())) * fz],
    ]
    if (k % 2 === 1) along.reverse()
    for (const q of along) corners.push(q)
    if (random() < 0.3) {
      const cut = random() * 0.59 + 0.139,
        probe = 0.023 + 0.112 * random() ** 3
      if (k % 2 === 0)
        corners.push(
          [W * fx, H * fz * cut],
          [(W - probe) * fx, fz * (H * cut - 0.046) * (1 - probe / W)],
          [W * fx, H * fz * cut - 0.092 * fz],
        )
      else
        corners.push(
          [W * fx * cut, H * fz],
          [fx * (W * cut - 0.046) * (1 - probe / H), (H - probe) * fz],
          [W * fx * cut - 0.092 * fx, H * fz],
        )
    }
  }
  const centre = p(0, 0, 0.003)
  const top = [],
    edge = [],
    foot = []
  for (const [x0, z0] of corners) {
    const loss = 0.008 + 0.023 * random() ** 2
    top.push(p(x0 * (1 - loss / W), z0 * (1 - loss / H), 0.0))
    edge.push(p(x0, z0, -0.014 - 0.014 * random()))
    foot.push(p(x0, z0, -0.093))
  }
  for (let i = 0; i < top.length; i++) {
    const j = (i + 1) % top.length
    patch(b, [centre, top[i], top[j]], colour, material, hue)
    patch(b, [top[i], edge[i], edge[j], top[j]], colour, material, 0.56 + 0.45 * random())
    patch(b, [edge[i], foot[i], foot[j], edge[j]], colour, material, 0.37)
  }
}

export function folio(b, x, y, z, angle, width, seed) {
  const r = rng(1107 + Math.round(1271 * x - 3481 * z + seed * 16517))
  const h = width * (1.17 + r() * 0.45),
    curl = r() * 0.132 + 0.024,
    crease = r() - 0.43,
    small = width < 0.34
  const ink = seed % 5 === 0 ? 0x98522c : [0xb28456, 0xcaa878, 0xb9986b][seed % 3]
  const px = small ? 3 : 4,
    pz = small ? 4 : 5
  const grid = []
  for (let j = 0; j <= pz; j++) {
    const row = []
    for (let i = 0; i <= px; i++) {
      const u = i / px,
        v = j / pz
      const torn = i === 0 || i === px ? (0.5 - r()) * 0.123 : 0
      const end = j === 0 || j === pz ? (0.5 - r()) * 0.097 : 0
      const elevation =
        curl * (0.39 + 0.61 * v * v) * Math.pow(u, 4) +
        0.028 * (u - 0.5) ** 2 +
        0.025 * Math.abs(v - 0.59 - crease * u)
      row.push(pt(width * (u - 0.5 + torn), elevation, h * (v - 0.5 + end), u, v))
    }
    grid.push(row)
  }
  b.with(x, y, z, angle, (b) => {
    for (let j = 0; j < pz; j++)
      for (let i = 0; i < px; i++) {
        const a = grid[j],
          c = grid[j + 1]
        patch(b, [a[i], c[i], c[i + 1], a[i + 1]], ink, 22)
      }
    if (seed % 4 === 0) {
      b.cyl(-0.009, 0.034, 0.023, width * 0.095, width * 0.108, 0.018, 0x892412, 0, 9, -0.085, 0, 0.12)
      b.ring(-0.009, 0.047, 0.023, width * 0.061, 0.003, 0xf7bd66, 13, Math.PI * 0.5, 0, 0.12, 9)
    }
  })
}
