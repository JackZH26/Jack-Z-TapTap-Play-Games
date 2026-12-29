// The facade is a closed envelope of the original low-level joints.
// Losing a pane or one pillar never opens an entrance under a standing roof.
const axes = Array.from({ length: 24 }, (_, i) => [
  Math.cos((i * Math.PI) / 12),
  Math.sin((i * Math.PI) / 12),
])
const clearance = 0.71
export function streets(town) {
  const shells = []
  for (const s of town.buildings) {
    const points = s.parts.flatMap((p) => p.hulls)
    const low = s.parts.flatMap((p) => p.beans.filter((b) => b.y > 0.36 && b.y < 1.96))
    const planes = axes.map(([u, v]) => {
      let extent = 0
      for (const h of points) extent = Math.max(extent, (h.x - s.x) * u + (h.z - s.z) * v + h.r)
      for (const b of low) extent = Math.max(extent, (b.x - s.x) * u + (b.z - s.z) * v + b.r)
      return { u, v, edge: extent + clearance }
    })
    s.shell = { s, planes, r: Math.max(...planes.map((n) => n.edge)) * 1.02 }
    shells.push(s.shell)
  }
  return shells
}
// Signed distance to the most exposed supporting plane, positive outside.
export function separation(q, x, z) {
  x -= q.s.x
  z -= q.s.z
  let d = -Infinity
  for (const n of q.planes) d = Math.max(d, n.u * x + n.v * z - n.edge)
  return d
}
export function stopAtWall(q, p, ox, oz) {
  const x = p.x - q.s.x,
    z = p.z - q.s.z
  if (q.s.down || x * x + z * z > q.r * q.r) return false
  let d = -Infinity,
    best
  for (const n of q.planes) {
    const offset = n.u * x + n.v * z - n.edge
    if (offset >= 0) return false
    if (offset > d) {
      best = n
      d = offset
    }
  }
  const dx = p.x - ox,
    dz = p.z - oz,
    approach = -(best.u * dx + best.v * dz)
  if (approach > 0.45 * Math.hypot(dx, dz) && d + approach >= 0) {
    // Walk head-on into the facade: stop at first contact, without
    // pushing a held forward input sideways around the nearest corner.
    const back = Math.min(1, (0.0001 - d) / approach)
    p.x -= dx * back
    p.z -= dz * back
  } else {
    p.x += best.u * (0.0001 - d)
    p.z += best.v * (0.0001 - d)
  }
  return true
}
export function laneFree(town, x, z, pad = 0.14) {
  const cell = town.plan.get(x, z)
  if (!cell || cell.shore < 1) return false
  for (const q of town.shells) {
    if (q.s.down || Math.abs(q.s.x - x) > q.r + pad || Math.abs(q.s.z - z) > q.r + pad) continue
    if (separation(q, x, z) < pad) return false
  }
  for (const b of town.blockers) {
    if (b.p.gone || b.p.s.main) continue
    if ((b.x - x) ** 2 + (b.z - z) ** 2 < (b.r + 0.71 + pad) ** 2) return false
  }
  return true
}
// Sample the streets around attractions instead of spawning at a building's
// centre. Choose the district before the approach so big buildings don't
// dominate the draw. A clean first hit and a free retreat are both required.
export function spawn(town, previous, rng = Math.random, buildingsOnly = false, fair = false) {
  const sites = town.sites.filter(
    (s) => !s.down && !s.motion && (s.main || (!buildingsOnly && s.kind === 'car')),
  )
  for (let i = sites.length; i > 0; i--) {
    const j = Math.floor(rng() * i),
      s = sites[j]
    sites[j] = sites[i - 1]
    if (previous && Math.hypot(previous.x - s.x, previous.z - s.z) < 7) continue
    const aims = (s.main ? s.feet : s.parts).flatMap((p) => p.hulls)
    if (!aims.length) continue
    const start = Math.floor(rng() * aims.length)
    for (let k = 0; k < aims.length; k++) {
      const h = aims[(start + k) % aims.length]
      // Keep the island random, but start the timed event opposite an
      // intact multi-post building that won't collapse on the opening hit.
      if (fair && (s.feet.length < 4 || h.p.kind !== 'pier' || town.forecast([h]).falls.size)) continue
      const bias = Math.atan2(h.x - s.x, h.z - s.z) + (rng() - 0.5) * 0.58
      for (const turn of [0, 0.63, -0.63, 1.19, -1.19, Math.PI]) {
        const a = bias + turn,
          u = Math.sin(a),
          v = Math.cos(a),
          r = 1.69 + rng() * 0.49
        const x = h.x + u * r,
          z = h.z + v * r,
          yaw = Math.atan2(-u, v)
        if (!laneFree(town, x, z, 0.28) || !laneFree(town, x + u * 0.84, z + v * 0.84, 0.15)) continue
        if (!laneFree(town, x + v * 0.77, z - u * 0.77) && !laneFree(town, x - v * 0.77, z + u * 0.77))
          continue
        const p = town.target(x, z, yaw)?.p
        if (p?.s !== s || (fair && p !== h.p)) continue
        if (fair && !town.fairOpener({ x, z, yaw })) continue
        return { x, y: 0, z, yaw }
      }
    }
  }
  throw Error('No playable spawn on island')
}

// A near car on the walk to a marked column is different from a car under
// the roof. Include the far ends of buses and trams. The map is paused.
// Re-evaluate on the walk as the traffic moves.
export function approachCars(cars, from, via, to, limit = Infinity) {
  const seen = new Set()
  let a = from,
    left = limit
  for (const b of [...via, to]) {
    const dx = b.x - a.x,
      dz = b.z - a.z,
      len = Math.hypot(dx, dz)
    if (len < 0.001) continue
    const end = Math.min(left / len, 1)
    for (const s of cars) {
      if (s.down || s === to.p?.s || seen.has(s)) continue
      outer: for (const part of s.parts)
        if (!part.gone)
          for (const h of part.hulls) {
            const t = Math.max(0, Math.min(end, ((h.x - a.x) * dx + (h.z - a.z) * dz) / (len * len)))
            if ((a.x + dx * t - h.x) ** 2 + (a.z + dz * t - h.z) ** 2 < (h.r + 1.56) ** 2) {
              seen.add(s)
              break outer
            }
          }
    }
    if ((left -= len) <= 0) break
    a = b
  }
  return [...seen]
}
