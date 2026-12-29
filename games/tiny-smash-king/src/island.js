import { separation } from './streets.js'
// One square metre per walk cell. Hold area constant while shaping the coast.
export const area = 1119 * 4
export const cellId = (x, z) => Math.round(x) + 128 * Math.round(z)
const { sin, cos, hypot, abs, atan2 } = Math
const dirs = [
  [1, 0],
  [0, -1],
  [-1, 0],
  [0, 1],
]
export function islandPlan() {
  const pier = (x, z) =>
    (abs(x - 10) < 2 && z >= 16 && z <= 20) ||
    (abs(x - 17) < 2 && z >= 16 && z <= 21) ||
    (abs(x + 11) < 2 && z >= 16 && z <= 19)
  const candidates = []
  for (let z = -53; z <= 53; z++)
    for (let x = -53; x <= 53; x++) {
      const a = atan2(z, x),
        r = hypot(x, z)
      const radius =
        38 +
        3.8 * sin(3 * a + 0.7) +
        2.72 * cos(5 * a - 0.3) +
        2.33 * sin(7 * a) +
        1.21 * cos(11 * a - 0.63) +
        0.98 * sin(17 * a)
      // The harbour runs beneath the old entry bridge. The western lagoon
      // retains a land connection around its outside and is open under the deck.
      const centre = 19.58 + Math.max(x - 5, 0) * 0.13 + 1.1 * sin(x * 0.25) - 0.7
      const bridge = abs(x) < 3 && z >= 17 && z <= 23
      const inlet = x >= 3 && abs(z - centre) < 2.63 + Math.max(x - 9, 0) * 0.154
      const pool = x < -2 && hypot((x + 8) / 10, (z - 19.75) / 3.15) < 1
      if ((inlet || pool) && z >= 17 && !pier(x, z)) continue
      if (hypot(x + 34, z + 8) < 6.6 || hypot(x - 14, z + 37) < 6.24) continue
      candidates.push({ x, z, r, a, bridge, rank: r - radius + sin(x * 1.5 + z) * 0.29, shore: 100 })
    }
  const cells = candidates.sort((a, b) => a.rank - b.rank).slice(0, area)
  const mask = new Map(cells.map((c) => [cellId(c.x, c.z), c]))
  const get = (x, z) => mask.get(cellId(x, z))
  const fringe = []
  for (const c of cells)
    if (dirs.some(([u, v]) => !get(c.x + u, c.z + v))) {
      c.shore = 0
      fringe.push(c)
    }
  for (let i = 0; i < fringe.length; i++) {
    const c = fringe[i]
    for (const [u, v] of dirs) {
      const d = get(c.x + u, c.z + v)
      if (d && d.shore > c.shore + 1) {
        d.shore = c.shore + 1
        fringe.push(d)
      }
    }
  }
  const dock = (x, z) => (z >= 16 && z <= 23 && abs(x) <= 2) || pier(x, z)
  for (const c of cells) c.bridge = dock(c.x, c.z)
  return { cells, get, mask }
}

// Smooth the winding shoreline separately from the walkable grid. Edges
// are directed with land on the right, so the same code traces lagoon holes.
export function outline(plan) {
  const links = new Map(),
    paths = []
  const key = (x, z) => x * 2 + 128 + (z * 2 + 128) * 320
  for (const { x, z, bridge } of plan.cells)
    if (!bridge)
      for (const [u, v] of dirs) {
        const q = plan.get(x + u, z + v)
        if (q && !q.bridge) continue
        const from = [x + (u + v) / 2, z + (v - u) / 2],
          to = [x + (u - v) / 2, z + (v + u) / 2]
        links.set(key(...from), { from, to })
      }
  while (links.size) {
    let e = links.values().next().value,
      pts = []
    while (e) {
      pts.push(e.from)
      links.delete(key(...e.from))
      e = links.get(key(...e.to))
    }
    if (pts.length < 3) continue
    for (let k = 0; k < 5; k++) {
      pts = pts.map(([x, z], i) => {
        const a = pts[(i + pts.length - 1) % pts.length],
          b = pts[(i + 1) % pts.length]
        return [(a[0] + 2 * x + b[0]) / 4, (a[1] + 2 * z + b[1]) / 4]
      })
    }
    paths.push(pts)
  }
  return paths
}
export function landPath(plan, from, to) {
  const start = plan.get(from.x, from.z),
    finish = plan.get(to.x, to.z)
  if (!start || !finish) return []
  const q = [start],
    parent = new Map([[start, null]])
  for (let j = 0; j < q.length && !parent.has(finish); j++) {
    const c = q[j]
    for (const [u, v] of dirs) {
      const next = plan.get(c.x + u, c.z + v)
      if (next && !parent.has(next)) {
        parent.set(next, c)
        q.push(next)
      }
    }
  }
  if (!parent.has(finish)) return []
  const path = []
  for (let c = finish; c; c = parent.get(c)) path.push(c)
  const route = []
  function clear(a, b) {
    const n = Math.ceil(hypot(a.x - b.x, a.z - b.z) * 4)
    for (let k = 1; k < n; k++)
      if (!plan.get(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n)) return false
    return true
  }
  for (let i = path.length - 1; i > 0;) {
    let j = 0
    while (j < i - 1 && !clear(path[i], path[j])) j++
    if (j !== 0) route.push(path[j])
    i = j
  }
  return route
}

// Route map pins around intact facades. The denser grid accounts for the
// character radius, then line-of-sight smoothing keeps the walk natural.
export function streetPath(plan, hulls, from, to, shells = [], localTraffic = false) {
  const direct = hypot(from.x - to.x, from.z - to.z)
  if (direct < 2.85 && !to.p?.s.shell) {
    let legal = true
    for (let k = 1; k < 32; k++)
      if (!plan.get(from.x + ((to.x - from.x) * k) / 32, from.z + ((to.z - from.z) * k) / 32)) legal = false
    if (legal) return []
  }
  const stride = 218,
    adj = [1, -1, stride, -stride, stride + 1, stride - 1, 1 - stride, -1 - stride]
  const at = (x, z) => (Math.round(z * 2) + 109) * stride + 109 + Math.round(x * 2)
  const point = (i) => ({ x: ((i % stride) - 109) / 2, z: (Math.floor(i / stride) - 109) / 2 })
  const wall = new Uint8Array(stride * stride)
  for (const q of shells)
    if (!q.s.down) {
      const r = q.r + 0.18
      for (let x = Math.ceil((q.s.x - r) * 2); x <= (q.s.x + r) * 2; x++)
        for (let z = Math.ceil((q.s.z - r) * 2); z <= (q.s.z + r) * 2; z++)
          if (separation(q, x * 0.5, z * 0.5) < 0.16) wall[at(x * 0.5, z * 0.5)] = 1
    }
  for (const h of hulls)
    if (!h.p.gone && !h.p.s.shell && h.p !== to.p && !(to.p?.s.kind === 'car' && h.p.s === to.p.s)) {
      // A moving car far ahead will have left this cell by the time we
      // arrive. Check nearby traffic again as we walk, never ignore a wall.
      if (localTraffic && h.p.s.motion && hypot(h.x - from.x, h.z - from.z) > 7.5) continue
      // When already touching a vehicle, keep the escape cells reachable.
      const r = h.r + (hypot(h.x - from.x, h.z - from.z) < h.r + 0.76 ? 0.39 : 0.68)
      for (let x = Math.ceil((h.x - r) * 2); x <= (h.x + r) * 2; x++)
        for (let z = Math.ceil((h.z - r) * 2); z <= (h.z + r) * 2; z++)
          if ((h.x - x * 0.5) ** 2 + (h.z - z * 0.5) ** 2 < r * r) wall[at(x * 0.5, z * 0.5)] = 1
    }
  // A line on a half-cell boundary can round to water as soon as the
  // character walks it. Keep bends slightly inside the actual shoreline.
  const open = (i) => {
    if (wall[i]) return false
    const { x, z } = point(i)
    return !!(
      plan.get(x - 0.16, z - 0.16) &&
      plan.get(x + 0.16, z - 0.16) &&
      plan.get(x - 0.16, z + 0.16) &&
      plan.get(x + 0.16, z + 0.16)
    )
  }
  const start = at(from.x, from.z),
    finish = at(to.x, to.z),
    prev = new Int32Array(wall.length)
  wall[start] = 0
  const line = (p, q) => {
    const n = Math.ceil(hypot(q.x - p.x, q.z - p.z) * 7)
    for (let k = 1; k < n; k++)
      if (!open(at(p.x + ((q.x - p.x) * k) / n, p.z + ((q.z - p.z) * k) / n))) return false
    return true
  }
  if (line(from, to)) return []
  const queue = [start]
  prev[start] = start
  let best = start,
    distance = Infinity
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i],
      p = point(here)
    const d = (to.x - p.x) ** 2 + (to.z - p.z) ** 2
    if (d < distance) {
      best = here
      distance = d
    }
    if (here === finish) break
    for (const k of adj) {
      const j = here + k
      if (!prev[j] && open(j)) {
        prev[j] = here
        queue.push(j)
      }
    }
  }
  // If a passing bus has pinned the player between two rounded cells,
  // back up to a reachable grid cell before planning again. Never walk
  // a terrain-only fallback straight through a vehicle or a building.
  if (distance > 10) {
    if (best !== start && distance < (direct - 1) ** 2) {
      const walk = [point(best)]
      walk.retry = true
      return walk
    }
    let escape,
      clearance = -Infinity
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        u = Math.cos(a),
        v = Math.sin(a)
      let margin = 1
      for (const d of [0.12, 0.34, 0.61]) {
        const x = from.x + u * d,
          z = from.z + v * d
        if (!plan.get(x, z)) {
          margin = -1
          break
        }
        for (const q of shells)
          if (!q.s.down && Math.abs(q.s.x - x) < q.r + 1 && Math.abs(q.s.z - z) < q.r + 1)
            margin = Math.min(margin, separation(q, x, z) / d)
        for (const h of hulls)
          if (!h.p.gone && !h.p.s.shell && Math.abs(h.x - x) < h.r + 1.5 && Math.abs(h.z - z) < h.r + 1.5)
            margin = Math.min(margin, (hypot(h.x - x, h.z - z) - h.r - 0.405) / d)
        if (margin < -0.02) break
      }
      const gain = margin + (0.19 * ((to.x - from.x) * u + (to.z - from.z) * v)) / direct
      if (margin > -0.02 && gain > clearance) {
        escape = { x: from.x + u * 0.61, z: from.z + v * 0.61 }
        clearance = gain
      }
    }
    const retreat = escape ? [escape] : []
    retreat.retry = true
    return retreat
  }
  const path = [to]
  for (let j = best; j !== start; j = prev[j]) path.push(point(j))
  const route = []
  let head = from
  for (let i = path.length - 1; i > 0;) {
    let j = 0
    while (j < i && !line(head, path[j])) j++
    if (j === 0) break
    head = path[j]
    route.push(head)
    i = j - 1
  }
  if (!localTraffic) {
    const length = (via) => {
      let d = 0,
        p = from
      for (const b of via) {
        d += hypot(p.x - b.x, p.z - b.z)
        p = b
      }
      return d + hypot(p.x - to.x, p.z - to.z)
    }
    const detour = length(route)
    if (detour > direct * 1.8 + 8) {
      const later = streetPath(plan, hulls, from, to, shells, true)
      if (!later.retry && length(later) + 4 < detour) return later
    }
  }
  return route
}
