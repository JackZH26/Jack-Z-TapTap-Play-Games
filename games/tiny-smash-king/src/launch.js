import { separation } from './streets.js'

// Both the preview and the live six-hit charge stop at the same shore and hitboxes.
export const dashRange = (power) => 4.5 + 9 * power
export function probe(town, x, z, si, co) {
  if (!town.plan.get(x, z)) return 'shore'
  for (const b of town.blockers) {
    if (b.p.gone) continue
    const dx = b.x - x,
      dz = b.z - z,
      r = b.r + 0.68
    if (dx * dx + dz * dz < r * r && dx * si - dz * co > -0.03) return b
  }
  for (const q of town.shells) {
    if (q.s.down) continue
    if ((q.s.x - x) ** 2 + (q.s.z - z) ** 2 < (q.r + 0.1) ** 2 && separation(q, x, z) < 0.05) return q
  }
  return null
}
export function blow(q, si, co, k, power) {
  const side = [0.08, -0.77, 0.84, -1.18, 1.25, 0][k]
  return {
    x: q.x + si * k * 0.36 + co * side,
    z: q.z - co * k * 0.36 + si * side,
    effect: 'fire',
    radius: (k === 5 ? 3.3 : 1.06 + k * 0.108) * (0.62 + 0.38 * power),
  }
}
export function forecastDash(town, p, power) {
  const si = Math.sin(p.yaw),
    co = Math.cos(p.yaw),
    range = dashRange(power)
  let d = 0,
    stop = null
  while (d < range) {
    const next = Math.min(d + 0.12, range)
    stop = probe(town, p.x + si * next, p.z - co * next, si, co)
    if (stop) break
    d = next
  }
  if (!stop || stop === 'shore') return { distance: d, stop }
  const step = Math.min(d + 0.12, range) + 1.42
  const q = stop.p ? stop : { x: p.x + si * step, z: p.z - co * step }
  const hits = Array.from({ length: 6 }, (_, k) => blow(q, si, co, k, power))
  return { distance: d, stop, hits, blast: hits[5] }
}
