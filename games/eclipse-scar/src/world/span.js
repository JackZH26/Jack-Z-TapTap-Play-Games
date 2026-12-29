// Integrate the union of obstacles clipped to the hero's reachable rectangle.
// Long bookshelves and statues can use overlapping collision circles. Summing
// their areas overcounts the blocked space, especially at the walls.
import { spans } from '../game/dungeon.js'
const cache = new WeakMap()
export function deckArea(r) {
  if (cache.has(r)) return cache.get(r)
  const radius = 0.55,
    w = r.w - 0.88 - radius,
    h = r.h - 0.88 - radius
  const lines = Math.ceil((2 * h) / 0.043),
    step = (2 * h) / lines
  let area = 0
  const slits = []
  for (let i = 0; i < lines; i++) {
    const z = -h + (i + 0.5) * step
    slits.length = 0
    for (const o of r.solids) {
      const d = (o.r + radius) ** 2 - (z - o.z) ** 2
      if (d <= 0) continue
      const x = Math.sqrt(d)
      slits.push([o.x - x, o.x + x])
    }
    if (r.id === 7 && Math.abs(z) > spans.z0 - radius && Math.abs(z) < spans.z1 + radius)
      slits.push([-spans.x1 - radius, -spans.x0 + radius], [spans.x0 - radius, spans.x1 + radius])
    slits.sort((a, b) => a[0] - b[0])
    let next = -w
    for (const [lo, hi] of slits) {
      if (lo > w) break
      area += Math.max(0, lo - next) * step
      next = Math.max(next, hi)
    }
    area += Math.max(0, w - next) * step
  }
  cache.set(r, area)
  return area
}
export function combatRange(r, tangent, sin, aspect, tilt, pMode, focus) {
  // Area of the full four-corner ground-plane trapezoid. During combat
  // focus is lifted to the chest, so subtract its contribution to range.
  const area = deckArea(r) / (pMode ? 4.57 : 4.31)
  const taper = Math.max(0.78, 1 - (tangent / Math.tan(tilt)) ** 2)
  return Math.max(
    4.5,
    Math.sqrt((area * sin) / (4 * aspect * tangent * tangent)) * taper - focus / Math.max(0.56, sin),
  )
}

// Protect the part of each silhouette that communicates intent (shoulders,
// raised fists and pauldrons). A long whip is allowed beyond this envelope.
const mantle = { 4: 1.42, 8: 1.61, 11: 1.4, 13: 1.54, 16: 1.98 }
export function shoulderSpan(r, a) {
  return a.hero ? 0.865 : mantle[r.id] || 1.32
}
export function frameShift(r, p, b, x, z, f, sn, cs, kx, d) {
  const dx = b.x - p.x,
    dz = b.z - p.z
  const lateral = dx * z - dz * x,
    back = (dx * x + dz * z) * cs
  const A = shoulderSpan(r, p),
    B = shoulderSpan(r, b)
  const reach = Math.abs(lateral) + A + B
  const distance = 2 * d - (1 - 2 * f) * back - (0.76 * (p.height + b.height) - 2.5) * sn
  const fill = Math.min(0.93, reach / (kx * Math.max(3, distance)))
  const lean = Math.tanh(lateral / 1.58)
  // The nearer figure appears wider. Balance projected outer edges, then
  // blend back to player-led composition as free space increases.
  const extra = back + (0.76 * (b.height - p.height) + (b.elevation || 0) - (p.elevation || 0)) * sn
  const offset = (0.5 - f) * lateral + 0.5 * lean * (B - A + extra * kx * fill)
  const a = Math.min(1, Math.max(0, (fill - 0.24) / 0.52))
  return offset * a * a * (3 - 2 * a)
}

// Extremely distant opponents can be indicated at the edge of the screen.
// Never let that part of the duel displace the hero into the margin. Resolve
// the near and far perspective limits in the camera's two horizontal axes.
export function containHero(focus, p, x, z, kx, ky, cs, sn, limit) {
  const a = focus.x - p.x,
    b = focus.z - p.z,
    base = (p.elevation || 0) - focus.y
  const high = base + p.height,
    low = base + 0.07
  const near = -(limit * ky + low * (cs - ky * sn)) / Math.max(0.08, sn + ky * cs)
  const far = (limit * ky - high * (cs + ky * sn)) / Math.max(0.08, sn - ky * cs)
  const along = Math.min(Math.max(0, far), Math.max(Math.min(0, near), a * x + b * z))
  const maxSide = Math.max(0.04, (limit + along * cs - high * sn) * kx - 0.89)
  const side = Math.min(maxSide, Math.max(-maxSide, a * z - b * x))
  focus.x = p.x + along * x + side * z
  focus.z = p.z + along * z - side * x
}
