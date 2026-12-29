import { tent, radius } from './map.js'

// Ground footprints in metres. The .77-scale canvas corners sit 1.33 m
// from the tent centre. Fruit trees have a .15 m trunk and an open canopy.
export const tentLimit = (m) => (m.maxHp === 3 ? 2.06 : m.maxHp === 2 ? 1.94 : 1.84)
export const treeLimit = (m) => (m.maxHp === 3 ? 0.76 : m.maxHp === 2 ? 0.65 : 0.55)
const { hypot, cos, sin, atan2, asin, min, max, sqrt } = Math
export function navigation(s, fire, bell, fireRange) {
  // Index through s.nodes so a restart in the same scene never keeps stale trees.
  const trees = s.nodes.filter((n) => n.id === 45)
  const blocks = [{ ...tent }, { ...fire }, { ...bell }, ...trees.map(({ x, z, i }) => ({ x, z, i }))]
  const [canvas, hearth, clock] = blocks
  let lastActor, lastTime
  function configure(a) {
    if (lastActor === a && lastTime === s.time) return
    lastActor = a
    lastTime = s.time
    const mob = a.kind === 'mob',
      dog = a === s.dog
    canvas.r = mob ? tentLimit(a) : dog ? 1.51 : 1.55
    hearth.r = mob ? (s.fire && a.phase === 'chase' ? fireRange() - 0.03 : 0) : dog ? 0.58 : 0.626
    clock.r = mob ? 0 : dog ? 0.38 : 0.42
    const trunk = mob ? treeLimit(a) : dog ? 0.39 : 0.41
    for (let i = 3; i < blocks.length; i++) {
      const c = blocks[i]
      c.r = s.nodes[c.i].back <= s.time ? trunk : 0
    }
  }
  function inside(v, c) {
    const x = v.x - c.x,
      z = v.z - c.z
    return x * x + z * z < c.r * c.r - 1e-9
  }
  function free(v, a) {
    configure(a)
    return !blocks.some((c) => inside(v, c))
  }
  function project(v, from) {
    const l = hypot(v.x, v.z)
    if (l > radius) {
      v.x *= radius / l
      v.z *= radius / l
    }
    for (const c of blocks) {
      if (!inside(v, c)) continue
      const dx = v.x - c.x,
        dz = v.z - c.z
      const angle = dx || dz ? atan2(dx, dz) : atan2(from.x - c.x, from.z - c.z)
      v.x = c.x + c.r * sin(angle)
      v.z = c.z + c.r * cos(angle)
      // At overlapping boundaries (notably fire and tent), take the closer
      // circle intersection. Repeated push-out would alternate between them.
      for (const other of blocks) {
        if (c === other || !inside(v, other)) continue
        const x = other.x - c.x,
          z = other.z - c.z,
          d = hypot(x, z)
        if (d + c.r <= other.r) continue
        const u = (c.r * c.r - other.r * other.r + d * d) / (2 * d)
        const h = sqrt(max(0, c.r * c.r - u * u)) * (x * (v.z - c.z) > z * (v.x - c.x) ? 1 : -1)
        v.x = c.x + (x * u - z * h) / d
        v.z = c.z + (z * u + x * h) / d
      }
    }
  }
  function slide(a, actor = a) {
    configure(actor)
    project(a, actor)
  }
  // A knockback or lunge may span several ordinary walk steps. Sweep in
  // short increments, even if the renderer missed a frame.
  function displace(a, x, z) {
    configure(a)
    const n = max(1, Math.ceil(hypot(x, z) / 0.16))
    for (let i = 0; i < n; i++) {
      a.x += x / n
      a.z += z / n
      project(a, a)
    }
  }
  const goal = { x: 0, z: 0 }
  function walk(a, b, step, sway = 0) {
    configure(a)
    goal.x = b.x
    goal.z = b.z
    project(goal, a)
    const dx = goal.x - a.x,
      dz = goal.z - a.z,
      len = hypot(dx, dz)
    if (len < 0.01) return true
    const heading = atan2(dx, dz)
    // The first blocked segment supplies two tangent directions. Merge the
    // adjacent arcs if another solid closes one of those paths.
    let first = len,
      hit
    for (const c of blocks) {
      if (!c.r) continue
      const x = c.x - a.x,
        z = c.z - a.z,
        t = (x * dx + z * dz) / len
      if (t <= 0 || t >= first || Math.abs(x * dz - z * dx) >= c.r * len) continue
      first = t
      hit = c
    }
    let angle = heading + sway
    if (hit) {
      const x = hit.x - a.x,
        z = hit.z - a.z
      const mid = atan2(x * dz - z * dx, x * dx + z * dz)
      const half = asin(min(1, hit.r / hypot(x, z)))
      let left = mid - half,
        right = mid + half
      for (const c of blocks) {
        if (c === hit || !c.r || (hit.x - c.x) ** 2 + (hit.z - c.z) ** 2 > (hit.r + c.r + 0.1) ** 2) continue
        const x = c.x - a.x,
          z = c.z - a.z
        const rel = atan2(x * dz - z * dx, x * dx + z * dz),
          width = asin(min(1, c.r / hypot(x, z)))
        if (rel - width < right && rel + width > left) {
          left = min(left, rel - width)
          right = max(right, rel + width)
        }
      }
      // With two comparable detours, continue around the same side instead
      // of turning back as the other obstacle comes into view.
      const keep = Math.abs(left + right) < 1.9 && Number.isFinite(a.yaw)
      const useLeft = keep ? cos(a.yaw - heading - left) > cos(a.yaw - heading - right) : -left < right
      angle = heading + (useLeft ? left : right)
    }
    a.yaw = angle
    step = min(step, len)
    displace(a, sin(angle) * step, cos(angle) * step)
    return hypot(goal.x - a.x, goal.z - a.z) < 0.012
  }
  return { walk, slide, free, displace }
}
