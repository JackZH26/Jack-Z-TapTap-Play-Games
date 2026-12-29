import { forecastDash } from './launch.js'
import { islandPlan, landPath, streetPath } from './island.js'
import { stopAtWall, separation } from './streets.js'
// World units are metres. Walkable streets and hammer contacts are distinct.
export const TAU = Math.PI * 2
export const dist = (x, z) => Math.sqrt(x * x + z * z)
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function supported(points, minimum) {
  // For a regularly spaced ring this tests whether the vertical projection of
  // the centre of mass is inside the remaining support polygon (edges count).
  if (points.length < minimum) return false
  const a = points.map((p) => Math.atan2(p.z, p.x)).sort((a, b) => a - b)
  return a.every((v, i) => (a[i + 1] ?? a[0] + TAU) - v <= Math.PI + 1e-6)
}

export const weight = (p) => (p.kind === 'road' ? 4 : p.beans.length)
export const reward = (parts) => parts.reduce((n, p) => n + weight(p), 0)
export class Town {
  constructor() {
    this.plan = islandPlan()
    this.sites = []
    this.parts = []
    this.roads = []
    this.blockers = []
    this.shells = []
  }
  site(name, x, z, kind, n = 0) {
    const site = {
      name,
      x,
      z,
      kind,
      main: n > 0,
      parts: [],
      feet: [],
      min: n > 4 ? 3 : Math.min(n, 2),
      down: false,
      lights: [],
    }
    this.sites.push(site)
    return site
  }
  part(s, kind, footprint = [], links = []) {
    const p = { s, kind, links, id: this.parts.length, beans: [], hulls: [], gone: false }
    this.parts.push(p)
    s?.parts.push(p)
    if (kind === 'pier') s.feet.push(p)
    if (kind === 'road') this.roads.push(p)
    for (const [dx, dz, r] of footprint) {
      const h = { x: s.x + dx, z: s.z + dz, r, p }
      this.blockers.push(h)
      p.hulls.push(h)
    }
    return p
  }
  get maximum() {
    return reward(this.parts)
  }
  get points() {
    return reward(this.parts.filter((p) => p.gone))
  }
  get buildings() {
    return this.sites.filter((s) => s.main)
  }
  get cleared() {
    return this.buildings.filter((s) => s.down).length
  }
  get remaining() {
    return this.parts.reduce((n, p) => n + !p.gone, 0)
  }
  get progress() {
    return this.parts.filter((p) => p.gone).map((p) => p.id)
  }
  restore(ids) {
    const gone = new Set(ids)
    this.parts.forEach((p) => (p.gone = gone.has(p.id)))
    for (const s of this.sites) {
      // Old saves predate the ice-shop pin and the two extra mooring posts.
      if (s.main && s.parts.some((p) => p.kind === 'crown' && p.gone)) s.parts.forEach((p) => (p.gone = true))
      s.down = s.parts.every((p) => p.gone)
    }
  }
  // Closest contact inside the real forward swing arc. Narrow side contacts
  // are allowed at arm's length, never behind the player.
  target(x, z, yaw, reach = 2.28) {
    const fx = Math.sin(yaw),
      fz = -Math.cos(yaw)
    let best,
      score = Infinity
    for (const h of this.blockers) {
      if (h.p.gone) continue
      const dx = h.x - x,
        dz = h.z - z,
        d = dist(dx, dz),
        v = dx * fx + dz * fz
      if (d > reach + h.r || v < d * (d < 1.25 ? 0.04 : 0.3)) continue
      const side = Math.abs(dx * fz - dz * fx)
      if (side > h.r + 1.24) continue
      const bias = d - h.r + 0.91 * side + (h.p.kind === 'pier' ? -0.29 : 0)
      if (bias < score) {
        best = h
        score = bias
      }
    }
    // When facing a gap between pillars, the nearest exposed edge is still
    // hittable from the stop line. Do not target the far side of the house.
    if (!best)
      for (const q of this.shells) {
        if (
          q.s.down ||
          dist(x - q.s.x, z - q.s.z) > q.r + 0.48 ||
          separation(q, x, z) > 0.44 ||
          separation(q, x + fx * 0.84, z + fz * 0.84) > 0.08
        )
          continue
        for (const p of q.s.parts)
          if (!p.gone)
            for (const h of p.hulls) {
              const d = dist(h.x - x, h.z - z) - h.r
              if (d < reach + 0.45 && d < score) {
                best = h
                score = d
              }
            }
      }
    return best
  }
  move(pos, dx, dz) {
    const steps = Math.max(1, Math.ceil(dist(dx, dz) / 0.23))
    for (let i = 0; i < steps; i++) this.slide(pos, dx / steps, dz / steps)
  }
  slide(pos, dx, dz) {
    const ox = pos.x,
      oz = pos.z
    pos.x += dx
    pos.z += dz
    for (let i = 0; i < 4; i++) {
      let pushed = false
      for (const h of this.blockers) {
        if (h.p.gone || h.p.s.shell) continue
        const x = pos.x - h.x,
          z = pos.z - h.z,
          r = h.r + 0.43,
          dd = x * x + z * z
        if (dd >= r * r) continue
        const k = r / Math.max(0.0001, Math.sqrt(dd)) - 1
        pos.x += x * k
        pos.z += z * k
        pushed = true
      }
      for (const q of this.shells) if (stopAtWall(q, pos, ox, oz)) pushed = true
      if (!this.plan.get(pos.x, pos.z)) {
        pushed = true
        if (this.plan.get(ox, pos.z)) pos.x = ox
        else if (this.plan.get(pos.x, oz)) pos.z = oz
        else {
          pos.x = ox
          pos.z = oz
        }
      }
      if (!pushed) return
    }
    // A car or a second nearby facade can push the actor back into the
    // first one. Keep the last legal step at tight joins.
    for (const q of this.shells) {
      if (q.s.down || Math.abs(pos.x - q.s.x) > q.r || Math.abs(pos.z - q.s.z) > q.r) continue
      if (separation(q, pos.x, pos.z) < -1e-6 && separation(q, ox, oz) >= -1e-6) {
        pos.x = ox
        pos.z = oz
        return
      }
    }
  }
  route(from, to, guided = false) {
    return guided
      ? streetPath(this.plan, this.blockers, from, to, this.shells)
      : landPath(this.plan, from, to)
  }
  // For a vehicle that will have moved by the end of a long detour,
  // compare a route through breakable street props. Only the preview may
  // ignore those props. Collision and impact tests stay authoritative.
  pursuit(from, to) {
    const length = (path) => {
      let n = 0,
        a = from
      for (const b of path) {
        n += dist(a.x - b.x, a.z - b.z)
        a = b
      }
      return n + dist(a.x - to.x, a.z - to.z)
    }
    const direct = dist(to.x - from.x, to.z - from.z)
    let path = this.route(from, to, true)
    if (path.retry || length(path) > direct * 1.55 + 5) {
      // An express chase can cut through breakable furniture. A selected
      // column needs a walkable route, even when a chair saves several metres.
      const chase = to.p?.s.kind === 'car'
      const rails = this.traffic?.rails
      const crossing = rails && (from.z - rails.z) * (to.z - rails.z) < 0
      if (chase || (crossing && !rails.down && rails.motion.speed > 0.2)) {
        // Don't cross the island on a second bridge for a moving train.
        // The hero still collides with it and re-plans if it stops.
        const obstacles = chase ? [] : this.blockers.filter((h) => h.p.s !== rails)
        const via = streetPath(this.plan, obstacles, from, to, this.shells, true)
        if (!via.retry && (path.retry || length(via) < (chase ? length(path) - 3 : length(path) * 0.75))) {
          path = via
          if (chase) path.clearWay = true
        }
      }
    }
    // The path to a pillar must never pass through its own house. A
    // terrain shortcut is only an option when deliberately chasing a car.
    if (to.p?.s.kind === 'car' && (path.retry || length(path) > direct * 2 + 8)) {
      const via = this.route(from, to)
      if (path.retry || length(via) < length(path) * 0.6) {
        path = via
        path.clearWay = true
      }
    }
    path.metres = length(path)
    path.aimX = to.x
    path.aimZ = to.z
    return path
  }
  // The roof rotates toward the missing footings. Use its height as the
  // maximum reach of the falling edge and its bearing span as the width.
  topple(s, skip, x, z) {
    const { x: ox, z: oz } = s.load || { x: 0, z: 0 }
    const points = s.feet
      .filter((p) => !p.gone && p !== skip && !skip?.has?.(p))
      .map((p) => ({ x: p.hulls[0].x - s.x - ox, z: p.hulls[0].z - s.z - oz }))
    if (supported(points, s.min)) return null
    let u = -points.reduce((n, a) => n + a.x, 0),
      v = -points.reduce((n, a) => n + a.z, 0)
    if (dist(u, v) < 0.01) {
      u = x - s.x
      v = z - s.z
    }
    const m = dist(u, v) || 1
    u /= m
    v /= m
    s.height ??= s.parts.reduce((h, p) => p.beans.reduce((k, b) => Math.max(k, b.y), h), 0)
    const length = Math.min(11, s.height * 0.89 + 0.5)
    const width =
      s.feet.length < 2
        ? 0.78
        : Math.min(2.78, Math.max(...s.feet.map((p) => dist(p.hulls[0].x - s.x, p.hulls[0].z - s.z))))
    const sweep = this.blockers.filter((h) => {
      if (h.p.gone || h.p.s === s) return false
      const a = h.x - s.x,
        b = h.z - s.z,
        at = u * a + v * b
      return at > 0 && at < length + h.r && Math.abs(a * v - b * u) < width + h.r
    })
    return { x: u, z: v, length, width, sweep }
  }
  // Rotate a timed start away from unearned chains. Moving, turning or
  // aiming the charge can still bring down several buildings on the first hit.
  fairOpener(pos) {
    const hit = forecastDash(this, pos, 1)
    return hit.hits && this.forecast(hit.hits).falls.size <= 1
  }
  // Preview a run of neighbouring footings. No joints or scores change.
  plans(s) {
    const n = s.feet.length,
      list = [],
      seen = new Set()
    if (s.down || !s.main) return list
    const ring = [...s.feet].sort(
      (p, q) =>
        Math.atan2(p.hulls[0].z - s.z, p.hulls[0].x - s.x) -
        Math.atan2(q.hulls[0].z - s.z, q.hulls[0].x - s.x),
    )
    for (let start = 0; start < n; start++) {
      const skipped = new Set()
      for (let i = 0; i < n; i++) {
        const foot = ring[(start + i) % n]
        if (foot.gone) continue
        skipped.add(foot)
        const b = foot.hulls[0],
          f = this.topple(s, skipped, b.x, b.z)
        if (!f) continue
        const targets = new Map()
        for (const h of f.sweep)
          if (h.p.s.main && h.p.kind === 'pier') {
            if (!targets.has(h.p.s)) targets.set(h.p.s, new Set())
            targets.get(h.p.s).add(h.p)
          }
        for (const [other, lost] of targets) {
          const collapse = !!this.topple(other, lost, b.x, b.z)
          const id =
            [...skipped]
              .map((q) => q.id)
              .sort()
              .join(',') +
            '-' +
            other.name
          if (seen.has(id)) continue
          seen.add(id)
          list.push({
            s,
            other,
            collapse,
            footings: [...skipped].map((p) => p.hulls[0]),
            points: reward(other.parts.filter((p) => !p.gone)),
          })
        }
        break
      }
    }
    return list.sort(
      (a, b) =>
        Number(b.collapse) - Number(a.collapse) ||
        b.points - a.points ||
        a.footings.length - b.footings.length,
    )
  }
  // Forecast regular hits through the exact joint solver, including secondary
  // impacts and indirect damage to an axle. Roll back every changed joint.
  forecast(footings, star = false, centre = null) {
    const changed = [],
      vehicles = new Set(),
      falls = new Map()
    try {
      for (const h of footings)
        if (!h?.p?.gone) {
          const hit =
            h?.effect === 'fire'
              ? this.strike(null, h.x, h.z, false, false, falls, h)
              : this.strike(h, h?.x ?? centre.x, h?.z ?? centre.z, false, star, falls)
          for (const { p } of hit.removed) {
            changed.push(p)
            if (p.s?.kind === 'car') vehicles.add(p.s)
          }
        }
      return { cars: [...vehicles], falls }
    } finally {
      for (const p of changed) {
        p.gone = false
        if (p.s) p.s.down = false
      }
    }
  }
  // A stroke removes physical joints, never subtracts from a building health bar.
  sweep(from, to) {
    return this.strike(null, to.x, to.z, false, false, null, from)
  }
  strike(h, x, z, wide = false, star = false, forecast = null, sweep = null) {
    const removed = [],
      failures = [],
      affected = new Set(),
      due = new Map()
    function release(p, mode, delay = 0) {
      if (!p || p.gone) return
      p.gone = true
      removed.push({ p, mode, delay })
      if (p.s) {
        affected.add(p.s)
        due.set(p.s, Math.max(delay, due.get(p.s) || 0))
      }
    }
    // The spinning head sweeps a capsule along the actual travel segment.
    // Shear the supports together, then resolve the roof and any neighbours
    // through the same joint solver used by the ordinary hammer.
    const reach = sweep?.radius ?? 2.38
    const dx = sweep ? x - sweep.x : 0,
      dz = sweep ? z - sweep.z : 0,
      den = dx * dx + dz * dz || 1
    const projection = (b) => clamp(((x - b.x) * dx + (z - b.z) * dz) / den, 0, 1)
    const gap = (b) => {
      const t = projection(b)
      return dist(b.x - x + t * dx, b.z - z + t * dz)
    }
    if (sweep) {
      for (const q of this.shells)
        if (!q.s.down && gap(q.s) < q.r + reach) {
          const t = projection(q.s)
          if (separation(q, x - t * dx, z - t * dz) > reach - 0.71) continue
          for (const p of q.s.feet) release(p, 'blow', Math.min(0.14, gap(p.hulls[0]) * 0.022))
        }
      for (const b of this.blockers)
        if (!b.p.gone && !b.p.s.main && gap(b) < reach + b.r) {
          for (const p of b.p.s.parts) release(p, 'blow')
        }
    } else if (star) {
      for (const b of this.blockers)
        if (!b.p.gone && dist(b.x - x, b.z - z) <= 3.45 + b.r) release(b.p, 'blow')
    } else if (h && !h.p.gone) {
      x = h.x
      z = h.z
      release(h.p, 'blow')
      for (const b of this.blockers) {
        if (b.p.kind === 'pier' && h.p.kind === 'wall') continue
        if (
          !b.p.gone &&
          dist(b.x - x, b.z - z) < (b.p.kind === 'car' ? 0.89 : (wide ? 1.52 : 0.93) + b.r * 0.46)
        )
          release(b.p, 'blow')
      }
    }
    // Columns extend below the candy paving into the foundation.
    const radius = sweep ? reach : star ? 6 : h ? 1.32 : wide ? 3.85 : 2.14
    if (!forecast)
      for (const t of this.roads)
        if (!t.gone && (sweep ? gap(t) : dist(t.x - x, t.z - z)) < radius) release(t, 'pave')
    while (affected.size) {
      const s = affected.values().next().value
      affected.delete(s)
      if (s.down) continue
      const delay = due.get(s) || 0
      if (s.kind === 'car') {
        // The cab hangs between two axle modules. Losing both drops it.
        const [tail, cab, nose] = s.parts
        if (tail.gone && nose.gone) release(cab, 'loose', delay + 0.13)
      }
      if (s.kind === 'ice' && s.parts.find((p) => p.kind === 'pin')?.gone) {
        for (const leg of s.parts.find((p) => p.kind === 'pin').links) release(leg, 'crush', delay + 0.074)
      }
      if (s.main && !s.down) {
        for (const p of s.parts) {
          if (p.links.length && p.links.every((q) => q.gone)) release(p, 'loose', delay + 0.04)
        }
        const fall = this.topple(s, null, x, z)
        if (fall) {
          if (forecast) forecast.set(s, fall)
          else s.fall = { x: fall.x, z: fall.z }
          for (const p of s.parts)
            release(
              p,
              p.kind === 'pier' || p.kind === 'wall' ? 'crush' : 'tip',
              delay + (p.kind === 'wall' ? 0.43 : p.kind === 'pier' ? 0.32 : 0.035),
            )
          failures.push(s)
          for (const b of fall.sweep) {
            release(b.p, 'crush', delay + 0.36 + dist(b.x - s.x, b.z - s.z) * 0.033)
          }
        }
      }
      s.down = s.parts.every((p) => p.gone)
    }
    return { x, z, removed, failures, spinning: sweep?.effect === 'spin', vortex: sweep?.effect === 'hole' }
  }
}
