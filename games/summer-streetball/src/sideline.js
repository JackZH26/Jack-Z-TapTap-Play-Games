import { clamp, MID } from './match.js'

export function world(s) {
  const reverse = s.full && 1 === s.team
  if (!reverse) {
    return {
      ...s,
      goalZ: 0,
    }
  }
  const rotate = (p) => ({
    ...p,
    x: -p.x,
    z: 2 * MID - p.z,
    yaw: p.yaw + Math.PI,
    vx: -p.vx,
    vz: -p.vz,
  })
  return {
    ...s,
    goalZ: 2 * MID,
    players: s.players.map(rotate),
    ball: rotate(s.ball),
  }
}

const smooth = (x) => {
  x = clamp(x, 0, 1)
  return x * x * (3 - 2 * x)
}

export class Sideline {
  resize(w, h, bounds) {
    Object.assign(this, {
      w,
      h,
      bounds,
    })
    this.cut = !0
  }
  update(s, dt, reduced) {
    const { w, h, bounds } = this
    const ratio = w / h,
      wide = ratio >= 1.15
    const b = s.ball,
      p = s.players[s.local],
      side = s.goalZ ? -1 : 1
    const shooting = 'shot' === b.kind && !b.rim
    const age = 'cheer' === s.phase ? s.length - s.left : -1
    const celebrate = age >= 0.25
    this.close = celebrate
    const cut = this.cut || this.period !== s.period || this.celebrate !== celebrate
    this.celebrate = celebrate
    this.period = s.period
    this.cut = !1
    const f = cut ? 1 : 1 - Math.exp(-dt * (reduced ? 4 : 7))
    const rim = MID - (s.goalZ ?? 0)
    const handler = s.players[b.owner]
    const dunk = 'dunk' === handler?.wind?.style
    const targetZoom = reduced
      ? 0
      : age >= 0
        ? 1
        : shooting
          ? smooth((s.t - b.at) / ('dunk' === b.style ? 0.2 : 0.87))
          : dunk
            ? 0.38 * smooth((s.t - handler.wind.at) / 0.25)
            : 0
    const zoom = (this.zoom = cut || targetZoom >= this.zoom ? targetZoom : this.zoom * Math.exp(9 * -dt))
    const shooter = celebrate ? s.players[s.goal.id] : null
    let u = MID - b.z,
      v = b.x
    const lead = (reduced ? 1 : 2.1) * side
    const group = s.players.reduce((a, q) => a + q.z / 6, 0)
    const tracking = clamp(0.61 * u + 0.24 * (MID - p.z) + 0.15 * (MID - group) + lead, -6.85, 6.85)
    const split = smooth((Math.abs(b.z - p.z) - 5.5) / 5)
    const follow = tracking + (MID - (b.z + p.z) / 2 - tracking) * split
    u = celebrate ? MID - shooter.z : follow + (rim - 0.8 * side - follow) * zoom
    v = celebrate ? shooter.x : (0.52 * b.x + (0.27 + 0.21 * split) * p.x) * (1 - zoom)
    const ease = (key, value, factor = f) => (this[key] = cut ? value : this[key] + factor * (value - this[key]))
    ease('u', u, zoom ? Math.max(f, 1 - Math.exp(11 * -dt)) : f)
    ease('v', v)
    const yaw = ease('yaw', celebrate ? 0.24 * side : clamp(this.u / MID, -1, 1) * (wide ? 0.38 : 0.16))
    this.s = Math.sin(yaw)
    this.c = Math.cos(yaw)
    const tilt = ease('tilt', celebrate ? 0.17 : wide ? 0.351 + 0.08 * zoom : 0.48)
    this.cos = Math.cos(tilt)
    this.sin = Math.sin(tilt)
    this.focal = wide ? 1.42 * h : Math.max(1.08 * w, 0.99 * h)
    this.cx = (w + bounds.left - bounds.right) / 2
    const top = bounds.top,
      bottom = h - bounds.bottom
    this.cy = celebrate ? top + 0.84 * (h - top) : top + (bottom - top) * (wide ? 0.624 : 0.62)
    this.cy += celebrate ? 0 : zoom * (wide ? 0.31 : 0.12) * h
    const width = Math.max(60, w - bounds.left - bounds.right)
    const base = wide ? Math.max(14.85, (17.15 * this.focal) / width) : (12.2 * this.focal) / width
    let d = celebrate ? this.focal * Math.max(3.62 / h, 3.25 / width) : base * (1 - 0.5 * zoom)
    const fit = (a, y, gap, pad) => {
      const du = MID - a.z - this.u,
        dv = a.x - this.v
      const x = this.c * du + this.s * dv,
        depth = this.c * dv - this.s * du
      const dy = this.sin * depth - y * this.cos
      const margin = Math.max(
        24,
        (dy > 0 ? bottom - this.cy + zoom * (wide ? 0.31 : 0.12) * h : this.cy - top) - pad,
      )
      const dx = Math.max(24, width / 2 - gap)
      d = Math.max(
        d,
        depth * this.cos + y * this.sin + this.focal * Math.max(Math.abs(x) / dx, Math.abs(dy) / margin),
      )
    }
    if (!celebrate) {
      const gap = Math.min(0.09 * width, 44)
      fit(b, b.y, gap, 10)
      if (!shooting && !dunk && age < 0) {
        fit(p, 0, gap, 10)
        fit(p, p.jump + 2.36, gap, 10)
        if (wide && p.team === s.team) {
          for (const q of s.players) {
            q.team !== p.team ||
              q === p ||
              q.x < this.v ||
              ((Math.abs(q.z - b.z) < 11 || (q.call > 0 && s.t - q.call < 0.75)) && fit(q, 1.5, 20, 0))
          }
        }
      }
      const toRim = Math.abs(b.z - (s.goalZ ?? 0))
      if (toRim < (wide ? 12 : 9.8)) {
        const before = d
        fit(
          {
            x: 0,
            z: s.goalZ ?? 0,
          },
          3.48,
          gap,
          4,
        )
        d = before + (d - before) * smooth(((wide ? 12 : 9.8) - toRim) / 1.8)
      }
    }
    d = Math.min(d, Math.max(base, (27 * this.focal) / width + 6), 105)
    this.distance =
      cut || !Number.isFinite(this.distance)
        ? d
        : this.distance + (d - this.distance) * (1 - Math.exp(-dt * (zoom ? 9 : d > this.distance ? 14 : 4)))
  }
  project(x, y, z) {
    const du = MID - z - this.u,
      dv = x - this.v
    const v = this.c * dv - this.s * du
    const k = this.focal / Math.max(0.1, this.distance - v * this.cos - y * this.sin)
    return {
      x: this.cx + (du * this.c + dv * this.s) * k,
      y: this.cy + (v * this.sin - y * this.cos) * k,
    }
  }
}
