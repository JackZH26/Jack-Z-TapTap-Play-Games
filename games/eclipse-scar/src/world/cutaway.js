// Keep every rib attached to its parent pier. In the packed geometry a
// positive group number occupies the high bits of the existing tile index.
export const count = 32
export function markPier(batch, start, index) {
  if (index < 0 || index >= count) throw new Error('Invalid occluder index: ' + index)
  const off = 32 * (index + 1)
  for (let i = start + 2; i < batch.q.length; i += 3) batch.q[i] += off
}

function s(x, a, b) {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export function pierLimit(o, eye, actor, boss = false) {
  const x = eye.x - actor.x,
    z = eye.z - actor.z
  const h = Math.max(0.05, Math.hypot(x, z))
  const dx = o.x - actor.x,
    dz = o.z - actor.z
  const left = Math.abs(z * dx - x * dz) / h,
    along = (x * dx + z * dz) / h
  const trunk = o.kind === 'tree'
  const wide = trunk ? 5.9 : 0
  const skirt = o.r + (boss ? 2.24 : 1.31)
  if (along < -skirt - wide || along > h + wide + skirt || left > skirt + wide + 1) return 18
  const y = (eye.y - 0.15) / h,
    base = (actor.elevation || 0) + 0.15
  const maxY = base + y * (along - skirt)
  const flank = 1 - s(left, skirt, skirt + 0.94)
  const fade =
    flank * s(along, -skirt * 0.67, 0.19) * (1 - s(maxY, trunk ? 8.11 : 9.87, trunk ? 10.86 : 12.5))
  // Front face, base and seal stay on the floor even at point blank range.
  const foot = Math.max(0.19, Math.min(trunk ? 3.74 : 1.58, maxY - 0.44))
  let cap = 18 - (18 - foot) * fade
  if (trunk) {
    // Check the whole eight-metre fan, not individual sections of the tube.
    const endAt = along - (8.37 - base) / Math.max(0.1, y)
    const coverage = 1 - s(Math.hypot(left, endAt), wide + skirt, wide + skirt + 1.67)
    cap = Math.min(cap, 18 - (18 - 3.74) * coverage)
  }
  return cap
}
export function cutaway(caps, room, eye, player, boss) {
  for (let i = 0; i < room.solids.length; i++) {
    const item = room.solids[i]
    if (item.kind === 'structure') continue
    const a = pierLimit(item, eye, player)
    caps[i] = boss ? Math.min(a, pierLimit(item, eye, boss, true)) : a
  }
}
