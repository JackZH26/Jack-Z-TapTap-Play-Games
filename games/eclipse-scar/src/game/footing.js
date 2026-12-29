import { clamp } from './dungeon.js'

// Footfalls and the two renderers share one stride clock. Distance is measured
// after wall correction, in character heights. The dash is its own movement.
export function strideLength(speed) {
  const u = clamp((speed - 0.75) / 5.7, 0, 1)
  return 0.599 + 1.216 * u * u * (3 - 2 * u)
}
export function footfall(s, x, z, dt, dash) {
  const p = s.p,
    d = Math.hypot(p.x - x, p.z - z)
  const speed = !dash && p.running && dt > 0 ? Math.min(11, d / dt) : 0
  p.pace += (speed - p.pace) * (1 - Math.exp(-dt * 23))
  if (d < 0.0001 || dash || !p.running || p.elevation > 0) return
  const prior = Math.floor(p.stride * 2)
  p.stride += d / (p.height * 0.91 * strideLength(p.pace))
  const stamp = Math.floor(p.stride * 2)
  if (stamp !== prior) {
    const side = stamp % 2 ? 1 : -1
    s.fx('foot', p, { wet: [1, 5, 9, 13].includes(s.room.id), a: p.move, side, speed })
  }
}
