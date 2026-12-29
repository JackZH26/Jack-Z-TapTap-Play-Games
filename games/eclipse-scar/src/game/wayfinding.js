import { route, clamp, distance, hasSight, clampWalk, overDeck } from './dungeon.js'
// A pin offers in-world directions. It cannot waive a seal, open a gate,
// move a body or issue a command. Only draw a trail in a safe room.
export function markedDoor(s) {
  if (!s.won || !s.save.pin) return null
  const here = s.room,
    to = s.save.pin
  const key = here.id + '/' + to + '/' + s.save.cleared.length
  if (s.pathCache?.key !== key) {
    const path = route(here.id, to, s.save.cleared)
    s.pathCache = { key, door: here.doors.find((g) => g.to === path[1]) || null }
  }
  return s.pathCache.door
}
// Clearance is matched to the character controller; on the hanging bridge
// there is no path through empty air, even with clear line of sight.
export function walkLine(r, a, b, m = 0.549) {
  return hasSight(r, a, b, m) && (r.id !== 7 || overDeck(a, b, m))
}
const step = 1.2
const legal = (r, pt) => distance(pt, clampWalk(r, { ...pt }, 0.555)) < 1e-4
const meshes = new WeakMap()
function lattice(r) {
  let built = meshes.get(r)
  if (built) return built
  const sx = Math.ceil((r.w - 1.44) / step),
    sz = Math.ceil((r.h - 1.44) / step)
  const grid = new Map(),
    pts = []
  for (let x = -sx; x <= sx; x++)
    for (let z = -sz; z <= sz; z++) {
      const p = clampWalk(r, { x: x * step, z: z * step, id: pts.length }, 0.568)
      if (!legal(r, p)) continue
      pts.push(p)
      grid.set(x * 200 + z, { p, x, z })
    }
  const neighbors = Array.from(grid, ([k, { p }]) => {
    return [-1, 1, -200, 200, -201, 201, -199, 199]
      .map((d) => grid.get(k + d)?.p)
      .filter((q) => q && walkLine(r, p, q))
  })
  built = { pts, neighbors }
  meshes.set(r, built)
  return built
}
const maps = new WeakMap()
function exits(r, g) {
  if (maps.has(g)) return maps.get(g)
  const { pts, neighbors } = lattice(r)
  const costs = new Float32Array(pts.length).fill(Infinity),
    prev = [],
    queue = []
  for (const p of pts)
    if (walkLine(r, p, g, 0.56)) {
      costs[p.id] = distance(p, g)
      prev[p.id] = g
      queue.push(p)
    }
  for (let i = 0; i < queue.length; i++) {
    const q = queue[i]
    for (const other of neighbors[q.id]) {
      const c = costs[q.id] + distance(q, other)
      if (c + 0.002 < costs[other.id]) {
        costs[other.id] = c
        prev[other.id] = q
        queue.push(other)
      }
    }
  }
  const map = { pts, costs, prev }
  maps.set(g, map)
  return map
}
export function pavingRoute(r, p, g) {
  const from = { x: p.x, z: p.z }
  if (walkLine(r, from, g)) return [from, g]
  const { pts, costs, prev } = exits(r, g)
  let first = null,
    opt = Infinity
  for (const q of pts) {
    const d = distance(from, q),
      f = d + costs[q.id]
    if (f >= opt || d < 0.025 || !walkLine(r, from, q)) continue
    opt = f
    first = q
  }
  // In a tight recess omit the decoration instead of pointing through stone.
  if (!first) return []
  const walk = [from, first]
  while (first !== g) {
    first = prev[first.id]
    walk.push(first)
  }
  const path = [from]
  for (let i = 0; i < walk.length - 1;) {
    let j = walk.length - 1
    while (j > i + 1 && !walkLine(r, walk[i], walk[j])) j--
    path.push(walk[j])
    i = j
  }
  return path
}
export function trace(path, d) {
  for (let i = 1; i < path.length; i++) {
    const p = path[i - 1],
      q = path[i],
      len = distance(p, q)
    if (d <= len) {
      const t = clamp(d / Math.max(0.001, len), 0, 1)
      return { x: p.x + t * (q.x - p.x), z: p.z + t * (q.z - p.z) }
    }
    d -= len
  }
  return null
}
