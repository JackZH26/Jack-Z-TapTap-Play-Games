import H from './data/abilities.js'

import { grid as M, extent, inside, sweep, edgeTime, separate, normalAngle, waypoint } from './grid.js'

export { H, M }

export const dt = 1 / 60,
  tau = 2 * Math.PI,
  cap = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  len = (x, y) => Math.sqrt(x * x + y * y),
  dist = (a, b) => len(a.x - b.x, a.y - b.y),
  rad = extent,
  angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x),
  go = (a, t, d) => ({
    x: a.x + d * Math.cos(t),
    y: a.y + d * Math.sin(t),
  })

const pos = (a) => ({
    x: a.x,
    y: a.y,
  }),
  set = (a, b) => {
    a.x = b.x
    a.y = b.y
  },
  O = {
    x: 0,
    y: 0,
  },
  array = (k) =>
    M[k].map(([x, y, r, hx, hy], i) => ({
      x,
      y,
      r,
      hx,
      hy,
      i,
    }))

export function segment(a, b, p) {
  let u = b.x - a.x,
    v = b.y - a.y,
    t = cap(((p.x - a.x) * u + (p.y - a.y) * v) / (u * u + v * v || 1))
  return len(a.x + t * u - p.x, a.y + t * v - p.y)
}

export function radius(t) {
  let [s, r] = M.ringTR[0]
  for (let [n, l] of M.ringTR.slice(1)) {
    if (t <= n) {
      return r + ((l - r) * (t - s)) / (n - s)
    }
    s = n
    r = l
  }
  return 0
}

export function random(s) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
}

export const balance = {
  base: 0.7,
  multipliers: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  energyPerPoint: 0.02,
  sporeFlight: 0.35,
  sporeHeal: 200,
}

const closest = (l, a) => {
  let x,
    d = 1 / 0
  for (let c of l) {
    let r = dist(c, a)
    if (r < d) {
      d = r
      x = c
    }
  }
  return x
}

function contact(a, u, v, p, r) {
  let x = p.x - a.x,
    y = p.y - a.y,
    m = x * u + y * v,
    z = r * r - (x * x + y * y - m * m)
  if (z < 0) {
    return 1 / 0
  }
  let q = Math.sqrt(z)
  return m + q < 0 ? 1 / 0 : Math.max(0, m - q)
}

function moveTo(a, b, v) {
  return a + cap(b - a, -v, v)
}

export class Game {
  constructor(seed = 1, auto = !1, hero = 0, duo = null) {
    this.seed = seed
    this.rand = random(seed)
    this.auto = auto
    this.frame = 0
    this.t = 0
    this.r = 23
    this.fx = []
    this.shots = []
    this.fields = []
    this.chips = []
    this.done = !1
    this.elims = []
    this.logs = []
    this.endAll = !1
    this.walls = array('wall')
    this.grass = array('grass')
    this.cotton = array('cotton')
    this.cover = this.grass.concat(this.cotton)
    this.wells = array('well').map((w) => ({
      ...w,
      open: 6,
      charge: 0,
    }))
    this.boxes = array('cache').map((p) => ({
      ...p,
      hp: 1800,
      max: 1800,
      box: !0,
    }))
    this.blocks = this.walls.concat(this.boxes)
    const shuffle = (a) => {
      for (let i = a.length - 1; i > 0; i--) {
        let j = (this.rand() * (i + 1)) | 0
        ;[a[i], a[j]] = [a[j], a[i]]
      }
      return a
    }
    const h = shuffle(H.slice()),
      sp = shuffle(array('spawn')),
      person = shuffle([0, 0, 1, 1, 2, 2, 3]),
      tie = shuffle(H.map((v) => v.id))
    if (hero) {
      let k = h.findIndex((x) => x.id === hero)
      ;[h[0], h[k]] = [h[k], h[0]]
    }
    if (duo) {
      h.splice(0, 8, ...duo.map((id) => H[id - 1]))
      sp[0] = {
        x: -4,
        y: 0,
      }
      sp[1] = {
        x: 4,
        y: 0,
      }
      this.blocks = this.walls = []
      this.boxes = []
      this.wells = []
      this.cover = this.cotton = this.grass = []
    }
    this.people = h.map((v, i) => ({
      ...pos(sp[i]),
      i,
      id: v.id,
      h: v,
      r: 0.84,
      hp: v.hp,
      max: v.hp,
      energy: 0,
      ammo: 3,
      cores: 0,
      ko: 0,
      dir: angle(sp[i], O),
      face: angle(sp[i], O),
      vx: 0,
      vy: 0,
      dx: 0,
      dy: 0,
      walk: 0,
      role: person[i - 1] ?? 1,
      tie: tie[i],
      shotAt: 0,
      shoot: 0,
      releasedAt: -10,
      slow: 0,
      ice: 0,
      fast: 0,
      hurt: -10,
      cast: -10,
      regen: 3,
      reveal: 0,
      shield: 0,
      shieldEnd: 0,
      cd: 0,
      mark: 0,
      immune: 0,
      notes: 0,
      lock: 0,
      pending: 0,
      moveAt: 0,
      queue: [],
      aiAt: 0.025 * i,
      until: 0,
      aiTime: 0,
      aimAt: 0,
      dead: !1,
      damage: 0,
    }))
    this.me = this.people[0]
    this.alive = this.people.slice()
    this.stats = this.people.map((a) => ({
      id: a.id,
      shots: 0,
      charged: 0,
      hits: 0,
      supers: 0,
      passive: 0,
      wells: 0,
      first: 0,
      damage: 0,
    }))
  }
  event(type, p, data = {}, life = 0.4) {
    this.fast ||
      this.fx.push({
        type,
        ...pos(p),
        ...data,
        time: this.t,
        life,
      })
  }
  log(type, a, data = {}) {
    this.fast ||
      this.logs.push({
        t: +this.t.toFixed(3),
        type,
        id: a.id,
        ...data,
      })
  }
  bot(a) {
    return this.humans ? !this.humans[a.i] : this.auto || a !== this.me
  }
  move(x, y) {
    let a = this.me
    a.dx = x
    a.dy = y
  }
  cancel(a = this.me) {
    a.hold = a.order = a.castAim = a.preview = null
    a.pending = 0
  }
  begin(a = this.me) {
    a.dead ||
      this.done ||
      a.hold ||
      (a.hold = {
        start: this.t,
        aim: null,
      })
  }
  power(a = this.me) {
    return a.hold ? cap((this.t - a.hold.start - 0.14) / (a.h.charge.time - 0.14)) : 0
  }
  release(aim = null, a = this.me) {
    if (a.hold && !a.dead && !this.done) {
      a.releasedAt = this.t
      a.order = {
        aim,
        power: this.power(a),
        expires: this.t + 0.28,
      }
      a.hold = null
    }
  }
  tap(a = this.me, aim = null) {
    if (!a.dead && !this.done) {
      if (a.energy < 100) {
        this.event(
          'empty',
          a,
          {
            a,
          },
          0.16,
        )
      } else {
        a.castAim = aim
        a.pending = this.t + 0.4
      }
    }
  }
  clear(a, b, r = 0, skip = null) {
    let dx = b.x - a.x,
      dy = b.y - a.y,
      d = len(dx, dy),
      u = dx / (d || 1),
      v = dy / (d || 1)
    const midX = a.x + 0.5 * dx,
      midY = a.y + 0.5 * dy,
      sx = 0.5 * Math.abs(dx) + r,
      sy = 0.5 * Math.abs(dy) + r
    for (let p of this.blocks) {
      if (p !== skip && 0 !== p.hp) {
        if (p.hx) {
          if (Math.abs(midX - p.x) > sx + p.hx || Math.abs(midY - p.y) > sy + p.hy) {
            continue
          }
          if (sweep(a, u, v, p, r, d) < d - 0.0001) {
            return !1
          }
        } else if (segment(a, b, p) < r + p.r - 0.0001) {
          return !1
        }
      }
    }
    return !0
  }
  visible(a, b) {
    return !b.dead && (!b.hide || dist(a, b) <= 3 || a === b)
  }
  clip(a, t, d, r = 0.01, trace = null) {
    let u = Math.cos(t),
      v = Math.sin(t)
    for (const p of this.blocks) {
      if (0 !== p.hp) {
        const hit = Math.max(0, (p.hx ? sweep(a, u, v, p, r, d) : contact(a, u, v, p, p.r + r)) - 0.002)
        if (hit < d) {
          d = hit
          trace && (trace.block = p)
        }
      }
    }
    const edge = edgeTime(a, u, v, r)
    if (edge < d) {
      d = edge
      trace && (trace.block = null)
    }
    return go(a, t, Math.max(0, d))
  }
  bellPath(a, f) {
    const points = [a]
    let dir = f.dir,
      left = f.range
    for (let i = 0; i < (f.full ? 3 : 2); i++) {
      const p = points.at(-1),
        trace = {},
        q = this.clip(p, dir, left, f.r, trace)
      points.push(q)
      if (!trace.block || trace.block.box) {
        break
      }
      left += 1.8 - dist(p, q)
      dir = 2 * normalAngle(trace.block, q) - dir + Math.PI
    }
    return points
  }
  legal(a, b, range = a.h.range) {
    return (
      b &&
      !b.dead &&
      0 !== b.hp &&
      dist(a, b) <= range &&
      this.visible(a, b) &&
      (4 === a.id || this.clear(a, b, a.h.radius, b))
    )
  }
  target(a, range = a.h.range) {
    let best,
      high = -1 / 0,
      old = -1 / 0
    for (let b of this.alive) {
      if (a !== b && this.legal(a, b, range)) {
        let s =
          55 * (1 - dist(a, b) / range) +
          20 * (1 - b.hp / b.max) +
          (a.last === b && this.t - a.hurt < 2 ? 15 : 0) +
          (a.target === b ? 10 : 0)
        b === a.target && (old = s)
        if (s > high) {
          high = s
          best = b
        }
      }
    }
    best ||
      (best = closest(
        this.boxes.filter((b) => this.legal(a, b, range)),
        a,
      ))
    if (old > -1 / 0 && a.target !== best) {
      if (a.want !== best) {
        a.want = best
        a.wait = this.t + 0.2
      }
      if (high < old + 10 || this.t < a.wait) {
        return
      }
    }
    a.target = best
    a.want = null
  }
  brain(a) {
    const t = this.t
    if (a.queue.length && a.queue[0].time <= t) {
      let q = a.queue.shift()
      a.dx = q.x
      a.dy = q.y
      q.cast && this.tap(a)
    }
    if (t + 1e-6 < a.aiAt) {
      return
    }
    a.aiAt = t + 0.2
    let seen = this.alive.filter((b) => a !== b && dist(a, b) < 11 && this.visible(a, b)),
      b = a.target && !a.target.box && this.visible(a, a.target) ? a.target : closest(seen, a)
    let cache = closest(
        this.boxes.filter((c) => c.hp && dist(a, c) < 11),
        a,
      ),
      well = closest(
        this.wells.filter((w) => w.open <= t && t < 51 && rad(w) < this.r),
        a,
      ),
      chip = closest(
        this.chips.filter((c) => dist(a, c) < 10 && (a.cores < 4 || a.hp < a.max)),
        a,
      )
    const R = radius(t + 1),
      safe = R - 0.6,
      low = a.hp < 0.46 * a.max,
      d = b ? dist(a, b) : 99,
      ideal = a.h.aiRange,
      sense = 2 === a.role ? 1.35 : 1,
      loot = 0 === a.role ? 1.4 : 1,
      duel = 1 === a.role ? 1.35 : 1
    let danger = this.shots.filter((s) => s.a !== a && dist(a, s) < 9),
      avoid = this.rand() > 0.29
    let best = -1 / 0,
      dx = 0,
      dy = 0
    let retreat = low && this.r > 6 && b && t - a.hurt < 4.5
    let goal = rad(a) > safe ? O : chip || (!b && cache && t < 51 ? cache : null) || (!b && well) || b || O
    if (!a.stuckAt || t > a.stuckAt) {
      if (a.check && dist(a, a.check) < 0.25 && len(a.dx, a.dy) > 0.6) {
        a.detour = angle(a, goal) + 1.35 * (a.tie % 2 ? 1 : -1)
        a.avoidUntil = t + 0.8
      }
      a.check = pos(a)
      a.stuckAt = t + 0.85
    }
    const patrol = t < 3.42 && a.cores && d > 7
    const turn = patrol ? goal : waypoint(this, a, goal)
    const base = patrol ? Math.atan2(a.y, a.x) + ((a.tie % 2 ? 1 : -1) * Math.PI) / 2 : angle(a, turn)
    for (let j = -1; j < 24; j++) {
      let th = base + (j * Math.PI) / 6,
        z = j < 0 ? 0 : j < 12 ? 1.45 : 2.9,
        p = z ? go(a, th, z) : a
      if (rad(p) > M.hardRadius - a.r || (z && !this.clear(a, p, 0.825))) {
        continue
      }
      let score = 5 * this.rand() - 0.35 * rad(p)
      rad(p) > safe && (score -= 60 + 25 * (rad(p) - safe))
      a.avoidUntil > t && z && (score += 35 * Math.cos(th - a.detour))
      z && (score += 3 * (a.dx * Math.cos(th) + a.dy * Math.sin(th)))
      chip && dist(a, chip) < 7 && (score += loot * Math.max(-40, 45 - 16 * Math.max(0, dist(p, chip) - 0.9)))
      well &&
        dist(a, well) < 7 &&
        a.energy < 95 &&
        (score += loot * (dist(p, well) < 1.45 ? 23 : 8 - 2 * dist(p, well)))
      b &&
        t > 4.75 &&
        this.r > 5 &&
        rad(p) < safe &&
        dist(p, b) > 3 &&
        this.cover.some((q) => inside(q, p, 0.15)) &&
        (score += retreat ? 23 : low ? 10 : 3 === a.role ? 4 : 1)
      if (patrol) {
        score += z ? 7 * Math.cos(th - base) - 8 * Math.abs(rad(p) - 16) : 16
      } else if (retreat) {
        let v = dist(p, b)
        score += 12 * v + (this.clear(p, b, 0.1) ? 0 : 65) + (v > 9.3 ? 30 : 0)
      } else if (!b || t < 4.75) {
        cache && t < 51 && dist(a, cache) < 6.5
          ? (score +=
              loot * (this.clear(p, cache, 0.2, cache) && dist(p, cache) < a.h.range ? 16 : 0) -
              7 * dist(p, cache))
          : (score -= t < 12 ? 7 * Math.abs(rad(p) - 16) : 3 * dist(p, goal))
      } else {
        let v = dist(p, b),
          los = this.clear(p, b, 0.2)
        score -= 6 * Math.abs(v - ideal)
        v < a.h.range - 0.2 && (los || 4 === a.id) && (score += duel * (low ? 6 : 19))
        low && !los && this.r > 6 && (score += 38)
        v < b.h.range && v < ideal && (score -= 4 * (ideal - v))
        a.h.melee && d > ideal && b && !b.h.melee && los && (score += 6 * (d - v))
        ;(5 !== a.id && 3 !== a.id && 3 !== a.role) ||
          (score += z ? 8 * Math.sin(th - angle(a, b)) * (a.tie % 2 ? 1 : -1) : 0)
        for (let e of seen) {
          e !== b && dist(e, p) < e.h.range && this.clear(e, p) && (score -= 15 * sense)
        }
      }
      if (avoid) {
        for (let s of danger) {
          ;(s.lob ? dist(p, s.to) < 1.6 : segment(s, go(s, s.dir, 0.45 * s.speed), p) < 0.95 + s.r) &&
            (score -= 46 * sense)
        }
        for (let f of this.fields) {
          f.a !== a && this.inField(f, p) && (score -= 42 * sense)
        }
      }
      turn !== goal &&
        z &&
        (rad(a) > safe - 0.8 || !b || !this.clear(a, b, 0.12)) &&
        (score += Math.cos(th - base) * (rad(a) > safe - 0.8 ? 60 : 25))
      if (score > best) {
        best = score
        dx = z ? Math.cos(th) : 0
        dy = z ? Math.sin(th) : 0
      }
    }
    let cast = !1
    if (a.energy >= 100 && a.until <= t && b) {
      cast = [
        !1,
        d < 4.9,
        d < 5.7,
        !!a.target && !a.target.box,
        d < 3.6 || low,
        d < 3.6,
        d < 4.5,
        d < 3.8 || seen.length >= 2,
        d < 6.4,
      ][a.id]
      if ([1, 6, 7].includes(a.id)) {
        let th = 1 === a.id ? angle(a, b) : rad(a) > this.r - 4 ? angle(a, O) : angle(b, a) + 0.55
        let dest = this.clip(a, th, a.h.super.length, 0.84)
        ;(rad(dest) > this.r || dist(a, dest) < 0.6) && (cast = !1)
        if (cast) {
          dx = Math.cos(th)
          dy = Math.sin(th)
        }
      }
    }
    a.queue.push({
      time: t + 0.22 + 0.16 * this.rand(),
      x: dx,
      y: dy,
      cast,
    })
  }
  constrain(a) {
    const limit = M.hardRadius - a.r
    a.x = cap(a.x, -limit, limit)
    a.y = cap(a.y, -limit, limit)
    for (let pass = 0; pass < 3; pass++) {
      let moved = !1
      for (const p of this.blocks) {
        if (0 !== p.hp) {
          if (p.hx) {
            separate(a, p) && (moved = !0)
          } else if (dist(a, p) < a.r + p.r) {
            set(a, go(p, angle(p, a), a.r + p.r + 0.001))
            moved = !0
          }
        }
      }
      if (!moved) {
        break
      }
    }
  }
  advance(a) {
    let t = this.t,
      z = len(a.dx, a.dy),
      speed =
        a.h.speed *
        (1 - this.power(a) * (2 === a.id ? 0.26 : 3 === a.id ? 0.3 : 0.09)) *
        cap((t < a.fast ? a.boost : 1) * (t < a.ice ? 0.7 : t < a.slow ? a.factor : 1), 0.65, 1.35)
    if (z > 0.01) {
      a.dir = Math.atan2(a.dy, a.dx)
      a.moveAt = t
    }
    if (a.dash) {
      let f = a.dash,
        k = cap((t - f.start) / f.duration)
      set(a, go(f, f.dir, k * f.distance))
      a.vx = a.vy = 0
      k >= 1 && (a.dash = null)
    } else {
      a.root > t && (speed = 0)
      a.vx = moveTo(a.vx, a.dx * speed, 52 * dt)
      a.vy = moveTo(a.vy, a.dy * speed, 52 * dt)
      a.x += a.vx * dt
      a.y += a.vy * dt
      a.walk += len(a.vx, a.vy) * dt
    }
    this.constrain(a)
    a.inCotton = this.cotton.some((z) => inside(z, a))
    a.hide = t >= a.reveal && (a.inCotton || this.grass.some((z) => inside(z, a)))
    a.energy = Math.min(100, a.energy + 0.025)
    a.ammo = Math.min(3, a.ammo + dt / a.h.reload)
    t >= a.shieldEnd && (a.shield = 0)
    t - a.moveAt > 0.65 && (this.bot(a) || (!a.hold && !a.preview)) && (a.dir = a.face)
  }
  loot() {
    let t = this.t
    for (let c of this.chips) {
      let b = closest(
        this.alive.filter((a) => a.cores < 4 || a.hp < a.max),
        c,
      )
      if (b && dist(c, b) <= 1.35 && t < 76) {
        c.end = 0
        if (b.cores < 4) {
          b.cores++
          b.max += 220
          b.hp += 220
        } else {
          b.hp = Math.min(b.max, b.hp + 300)
        }
        this.event('core', b, {
          a: b,
        })
        this.log('core', b)
      }
    }
    this.chips = this.chips.filter((c) => c.end > t)
    for (let w of this.wells) {
      w.on = t >= w.open && t < 51 && rad(w) <= this.r
      if (!w.on) {
        w.charge = 0
        continue
      }
      let l = this.alive.filter((a) => dist(a, w) <= w.r),
        a = l[0]
      w.contest = l.length > 1
      if (w.user !== a || 1 !== l.length || (a.energy >= 100 && a.ammo >= 3)) {
        w.charge = 0
        w.user = a
        if (!a || l.length > 1 || (a.energy >= 100 && a.ammo >= 3)) {
          continue
        }
      }
      w.charge += dt
      if (w.charge >= 0.59999) {
        a.energy = Math.min(100, a.energy + 12)
        a.ammo = Math.min(3, a.ammo + 0.5)
        this.event('well', w, {
          a,
        })
        w.open = t + 9
        w.charge = 0
        w.on = !1
        this.stats[a.i].wells++
      }
    }
  }
  damage(a, b, value, basic = !1, dir = null) {
    if (b.dead || 0 === b.hp) {
      return
    }
    let raw = value * (a ? balance.base * (1 + 0.06 * a.cores) * balance.multipliers[a.id] : 1)
    if (
      null !== dir &&
      b.guardStart <= this.t &&
      b.guard > this.t &&
      Math.cos(dir + Math.PI - b.guardDir) >= 0.342
    ) {
      a !== b && (b.stored = Math.min(1300, (b.stored || 0) + 0.65 * raw))
      raw *= 0.35
    }
    this.hits.push({
      a,
      b,
      v: Math.max(1, Math.round(raw)),
      basic,
    })
  }
  blast(a) {
    a.regen = this.t + 3
    a.hide = !1
    a.reveal = this.t + 1.2
  }
  addField(a, kind, life, props) {
    let f = {
      ...pos(a),
      a,
      kind,
      start: this.t,
      end: this.t + life,
      ...props,
    }
    this.fields.push(f)
    return f
  }
  inField(f, p) {
    return 4 === f.kind || 9 === f.kind
      ? dist(f, p) <= f.r
      : 7 === f.kind
        ? f.echo
          ? segment(f, f.to, p) <= 0.94
          : dist(f, p) <= f.r || dist(f.to, p) <= f.r
        : 5 === f.kind
          ? Math.abs(dist(p, f.a) - 2.15) < 0.9
          : 2 === f.kind
            ? dist(f.a, p) <= f.r && Math.cos(angle(f.a, p) - f.dir) > 0.342
            : f.to && segment(f, f.to, p) <= f.r
  }
  superPlan(a, aim = null) {
    const h = a.h.super,
      id = a.id
    const b =
      aim || 'self' === h.aim
        ? null
        : closest(
            this.alive.filter((e) => a !== e && this.legal(a, e, h.range || (h.length || 0) + 1)),
            a,
          )
    const dir = aim?.dir ?? (b && ('move' !== h.aim || len(a.dx, a.dy) < 0.1) ? angle(a, b) : a.dir)
    if ('move' === h.aim) {
      const to = this.clip(a, dir, h.length, a.r),
        d = dist(a, to)
      return d < 0.6
        ? null
        : {
            dir,
            to,
            d,
            r: h.halfWidth || h.radius,
          }
    }
    if (3 === id) {
      return {
        dir,
        r: h.halfWidth,
        to: this.clip(a, dir, h.range),
      }
    }
    if (4 === id) {
      const center = aim ? go(a, dir, h.range * aim.reach) : pos(a)
      return {
        ...center,
        dir,
        r: h.radius,
      }
    }
    if (8 === id) {
      const c = aim ? go(a, dir, h.range * aim.reach) : b ? pos(b) : go(a, dir, 2.6)
      if (!this.clear(a, c, 0.02) || rad(c) > M.hardRadius) {
        return null
      }
      const p = this.clip(c, dir + Math.PI / 2, h.halfLength),
        q = this.clip(c, dir - Math.PI / 2, h.halfLength)
      return dist(p, q) < 1.2
        ? null
        : {
            ...pos(p),
            to: q,
            r: h.halfWidth,
            dir,
          }
    }
    return {
      dir,
      r: h.range || h.radius,
    }
  }
  super(a) {
    const t = this.t,
      h = a.h.super,
      id = a.id,
      plan = this.superPlan(a, a.castAim)
    if (!plan) {
      return !1
    }
    a.face = plan.dir
    if ('move' === h.aim) {
      const stop = h.windup + (h.travel || 0)
      a.lock = a.root = t + stop
      this.addField(a, id, stop + (6 === id ? 3 : 7 === id ? h.delayAfterBlink + 0.36 : 0), {
        ...plan,
        hit: new Set(),
      })
    } else if (2 === id) {
      a.guard = t + 2.15
      a.stored = 0
      a.guardDir = plan.dir
      a.guardStart = t + 0.15
      a.lock = t + 0.15
      this.addField(a, id, 2.15, plan)
    } else if (3 === id || 4 === id) {
      a.lock = t + h.ticks[0]
      this.addField(a, id, h.ticks.at(-1), {
        ...plan,
        next: 0,
      })
    } else if (5 === id) {
      a.lock = t + 0.2
      a.boost = 1.27
      a.fast = t + 2.6
      this.addField(a, id, 2.6, {
        ...plan,
        hit: {},
        leaves: [],
      })
    } else {
      a.lock = t + h.arm
      this.addField(a, id, 4.5, {
        ...plan,
        next: t + h.arm,
        rings: 2,
      })
    }
    a.pending = 0
    a.castAim = a.order = null
    a.energy = 0
    a.cast = t
    this.blast(a)
    this.event(
      'super',
      a,
      {
        a,
      },
      0.65,
    )
    this.stats[a.i].supers++
    this.log('super', a)
    a.until = this.fields.at(-1).end
    return !0
  }
  updateField(f) {
    let a = f.a,
      k = f.kind,
      t = this.t,
      age = t - f.start + 0.000001,
      u = a.h.super,
      end = t + 0.000001 >= f.end
    if (!a.dead && !f.done) {
      if (9 !== k) {
        if (1 === k || 6 === k || 7 === k) {
          if (age < u.windup) {
            return
          }
          if (!f.sent) {
            f.sent = !0
            7 === k
              ? set(a, f.to)
              : (a.dash = {
                  ...pos(f),
                  dir: f.dir,
                  distance: f.d,
                  start: f.start + u.windup,
                  duration: u.travel,
                })
          }
          if (7 === k) {
            if (age < u.windup + u.delayAfterBlink) {
              return
            }
            if (f.echo) {
              if (end) {
                for (const e of this.alive) {
                  e !== a && this.inField(f, e) && this.damage(a, e, 820)
                }
                this.event(
                  'beam',
                  f,
                  {
                    a,
                    id: 7,
                    to: f.to,
                    beat: 2,
                  },
                  0.23,
                )
              }
            } else {
              for (const e of this.alive) {
                e !== a && this.inField(f, e) && this.damage(a, e, u.damage)
              }
              for (const p of [f, f.to]) {
                this.event('pulse', p, {
                  a,
                  r: f.r,
                  id: 7,
                  beat: p === f ? 1 : 0,
                })
              }
              f.echo = !0
            }
            return
          }
          const q = go(f, f.dir, f.d * cap((age - u.windup) / u.travel))
          for (const e of this.alive) {
            if (e !== a && segment(f, q, e) <= f.r) {
              6 === k && (e.ice = t + 0.25)
              if (!f.hit.has(e)) {
                this.damage(a, e, u.damage, !1, 1 === k ? f.dir : null)
                f.hit.add(e)
                1 === k && 1 === f.hit.size && (a.ammo = Math.min(3, a.ammo + 1))
              }
            }
          }
          if (!f.arrived && age >= u.windup + u.travel) {
            f.arrived = !0
            for (const e of this.alive) {
              if (e !== a && dist(e, f.to) <= u.blast && this.clear(f.to, e)) {
                this.damage(a, e, 1 === k ? 830 : 1120)
                6 === k && (e.ice = t + 1.35)
              }
            }
            this.event('pulse', f.to, {
              a,
              id: k,
              r: u.blast,
            })
          }
        }
        if (2 === k && end) {
          for (let e of this.alive) {
            e !== a && this.inField(f, e) && this.clear(a, e) && this.damage(a, e, u.damage + 0.76 * a.stored)
          }
          this.event('pulse', a, {
            a,
            id: 2,
            r: f.r,
            dir: f.dir,
          })
        }
        if (3 === k || 4 === k) {
          3 === k && (f.to = this.clip(f, f.dir, u.range))
          if (age >= u.ticks[f.next]) {
            f.next++
            for (let e of this.alive) {
              if (e !== a && this.inField(f, e) && (3 !== k || this.clear(f, e))) {
                this.damage(a, e, u.damage * (3 === k && 2 === f.next ? 1.44 : 1), !1, 3 === k ? f.dir : null)
                if (4 === k) {
                  e.slow = t + 0.7
                  e.factor = 0.76
                }
              }
            }
            4 === k && this.inField(f, a) && rad(a) <= this.r && t < 76 && (a.heal += u.heal)
            this.event(
              3 === k ? 'beam' : 'pulse',
              f,
              {
                a,
                r: f.r,
                id: k,
                to: f.to,
                beat: f.next,
              },
              0.2,
            )
            3 === k && (f.r = 1.13)
          }
        }
        if (5 === k && age >= 0.2) {
          f.leaves = [0, 1, 2].map((i) => go(a, (i / 3 + age) * tau, 2.15))
          for (let e of this.alive) {
            if (e !== a && f.leaves.some((l) => dist(e, l) <= 1.32 && this.clear(a, l) && this.clear(a, e))) {
              let data = (f.hit[e.i] ??= {
                n: 0,
                next: 0,
              })
              if (t >= data.next && data.n < 5) {
                data.next = t + 0.5
                data.n++
                this.damage(a, e, u.damage)
              }
            }
          }
        }
        if (5 === k && end) {
          for (let e of this.alive) {
            e !== a && dist(e, a) <= u.blast && this.clear(a, e) && this.damage(a, e, 820)
          }
          this.event('pulse', a, {
            a,
            r: u.blast,
            id: 5,
          })
        }
        if (8 === k && t >= f.next) {
          const target = this.alive.find((e) => e !== a && this.inField(f, e))
          if (target) {
            this.damage(a, target, u.damage)
            target.slow = t + 1
            target.factor = 0.7
            f.next = t + 1
            --f.rings || (f.done = !0)
            this.event(
              'beam',
              f,
              {
                a,
                id: 8,
                to: f.to,
                beat: 2 - f.rings,
              },
              0.25,
            )
          }
        }
      } else if (dist(a, f) <= 1.2 && rad(a) <= this.r && t < 76) {
        a.heal += balance.sporeHeal
        f.done = !0
      }
    }
  }
  basicPlan(a, aim, power = 0) {
    const h = a.h,
      id = a.id,
      range = h.range + h.charge.extra * power,
      full = power >= 0.999
    let dir = aim?.dir ?? a.dir,
      d = range * (aim?.reach ?? 1)
    let b = !aim && this.legal(a, a.target, range) ? a.target : null
    aim ||
      b ||
      this.bot(a) ||
      (b =
        closest(
          this.alive.filter((e) => e !== a && this.legal(a, e, range)),
          a,
        ) ||
        closest(
          this.boxes.filter((e) => this.legal(a, e, range)),
          a,
        ))
    if (b) {
      const lead = h.melee ? 0 : 4 === id ? 0.39 : 0.7 * Math.min(0.34, dist(a, b) / h.projectileSpeed)
      let p = {
        x: b.x + lead * (b.vx || 0),
        y: b.y + lead * (b.vy || 0),
      }
      4 === id || this.clear(a, p, h.radius, b) || (p = b)
      dir = angle(a, p)
      d = Math.min(range, dist(a, p))
    }
    let slide = 0
    if (1 === id && full) {
      slide = dist(a, this.clip(a, dir, h.charge.extra, a.r))
      const stop = b || a.target
      this.legal(a, stop, range) &&
        Math.cos(angle(a, stop) - dir) > 0.86 &&
        (slide = Math.min(slide, dist(a, stop) - 1.68))
      slide <= 0.05 && (slide = 0)
    }
    return {
      dir,
      slide,
      range: 1 === id && full ? h.range : range,
      d,
      to: go(a, dir, d),
      arc: 7 === id && full ? tau : 2 === id ? h.arc + 0.94 * power : h.arc,
      r: h.radius + power * (4 === id ? 0.84 : 8 === id ? 0.12 : 0.062),
      power,
      full,
    }
  }
  swing(a, f) {
    const range = f.range
    this.event(
      'swing',
      a,
      {
        a,
        id: a.id,
        dir: f.dir,
        arc: f.arc,
        range,
        full: f.full,
        reverse: !!(a.swing % 2),
      },
      2 === a.id ? 0.32 : 0.23,
    )
    for (let b of [...this.alive, ...this.boxes]) {
      a === b ||
        dist(a, b) > range ||
        Math.cos(angle(a, b) - f.dir) < Math.cos(0.5 * f.arc) - 1e-6 ||
        !this.clear(a, b, 0, b) ||
        this.onHit(
          {
            a,
            id: a.id,
            f,
            dir: f.dir,
          },
          b,
        )
    }
  }
  emit(a, f) {
    const h = a.h,
      t = this.t
    if (h.melee) {
      this.swing(a, f)
    } else {
      for (let offset of 6 === a.id && f.full ? [-0.28, 0, 0.28] : [0]) {
        this.shots.push({
          ...pos(a),
          a,
          id: a.id,
          f,
          speed: h.projectileSpeed * (1 + f.power * (3 === a.id ? 0.68 : 0.19)),
          dir: f.dir + offset,
          r: f.r,
          remaining: f.range,
          hit: new Set(),
          born: t,
          to: f.to,
          lob: 4 === a.id,
        })
      }
    }
    this.event(
      'shoot',
      a,
      {
        a,
        dir: f.dir,
        full: f.full,
        power: f.power,
        second: !!f.second,
      },
      0.14,
    )
    a.shoot = t
    a.swing = (a.swing || 0) + 1
    a.strength = f.power
    a.direction = f.dir
    if (!f.second && (1 === a.id || (5 === a.id && f.full))) {
      f.second = !0
      f.start = t
      f.at = t + h.basic.gap
    } else {
      a.fire = null
    }
  }
  attack(a) {
    const t = this.t,
      h = a.h
    if (a.fire) {
      a.face = a.fire.dir
      t + 1e-6 >= a.fire.at && this.emit(a, a.fire)
      return
    }
    if (t < a.lock) {
      return
    }
    const range = h.range + h.charge.extra
    if (t + 1e-6 >= a.aimAt || a.order || !this.legal(a, a.target, range)) {
      this.target(a, range)
      a.aimAt = t + 0.1
    }
    let b = a.target
    if (a.pending > 0 && a.pending >= t && a.energy >= 100 && a.until <= t) {
      if (this.super(a)) {
        return
      }
      a.pending = 0
      this.event('reject', a, {
        a,
      })
    }
    if (a.order && a.order.expires < t) {
      a.order = null
      this.event('dry', a, {
        a,
      })
    }
    a.face = a.preview
      ? (this.superPlan(a, a.preview.aim)?.dir ?? a.dir)
      : a.hold
        ? this.basicPlan(a, a.hold.aim, this.power(a)).dir
        : a.shoot && t - a.shoot < 0.175
          ? a.direction
          : b
            ? angle(a, b)
            : a.dir
    if (this.bot(a)) {
      a.inCotton &&
        a.hide &&
        (!b || b.box || dist(a, b) > 3) &&
        (b = a.target =
          closest(
            this.alive.filter((e) => e !== a && dist(e, a) <= 3 && this.legal(a, e)),
            a,
          ))
      if (!b) {
        a.hold = a.order = null
        return
      }
      if (!a.hold && !a.order && t + 1e-6 >= a.shotAt && a.ammo >= 0.999999) {
        this.begin(a)
        a.hold.heavy = dist(a, b) > h.range || (!b.box && (this.stats[a.i].shots + a.tie) % 3 === 1)
      }
      a.hold && (!a.hold.heavy || this.power(a) >= 0.999) && this.release(null, a)
    }
    if (!a.order || t + 1e-6 < a.shotAt || a.ammo < 0.999999) {
      return
    }
    const plan = this.basicPlan(a, a.order.aim, a.order.power)
    a.order = null
    a.face = plan.dir
    let wind = h.windup * (1 - 0.54 * plan.power)
    if (plan.slide) {
      wind = 0.13
      a.dash = {
        ...pos(a),
        dir: plan.dir,
        distance: plan.slide,
        start: t,
        duration: wind,
      }
    }
    a.fire = {
      ...plan,
      start: t,
      at: t + wind,
      hits: {},
    }
    a.shotAt = t + h.interval
    a.ammo = Math.max(0, a.ammo - 1)
    this.blast(a)
    this.stats[a.i].shots++
    plan.full && this.stats[a.i].charged++
  }
  onHit(s, b) {
    let { a, id, f } = s,
      t = this.t,
      stat = this.stats[a.i]
    let amount = a.h.damage * (1 + (a.h.charge.power - 1) * (f.power || 0))
    6 === id && f.full && (amount *= 0.6)
    8 === id && f.full && (amount *= 1 + 0.22 * (s.bounces || 0))
    this.damage(a, b, amount, !0, s.lob || f.arc === tau ? null : s.dir)
    if (b.box) {
      return
    }
    let n = (f.hits[b.i] = (f.hits[b.i] || 0) + 1)
    let proc = !1
    if (1 === id && 2 === n && a.cd <= t) {
      a.cd = t + 2
      a.boost = 1.15
      a.fast = t + 0.8
      proc = !0
    }
    if (2 === id && f.full) {
      b.slow = t + 1.15
      b.factor = 0.66
    }
    if (2 === id && a.cd <= t) {
      a.cd = t + 4
      a.shield = 350
      a.shieldEnd = t + 1.5
      proc = !0
    }
    if (3 === id && dist(a, b) >= 7 && !f.bonus) {
      f.bonus = !0
      a.energy = Math.min(100, a.energy + 6)
      proc = !0
    }
    if (5 === id && 2 === n) {
      a.boost = 1.18
      a.fast = t + 1
      proc = !0
    }
    if (6 === id && t >= b.immune) {
      if (b.mark > t) {
        b.mark = 0
        b.slow = t + 1.1
        b.factor = 0.76
        b.immune = t + 2
        proc = !0
      } else {
        b.mark = t + 1.8
      }
    }
    if (7 === id && !f.echo) {
      f.echo = !0
      let c = closest(
        this.alive.filter(
          (e) => e !== b && e !== a && dist(b, e) <= 3.2 && this.visible(a, e) && this.clear(b, e),
        ),
        b,
      )
      this.fields.push({
        a,
        b,
        c,
        kind: 10,
        start: t,
        end: t + 0.1,
      })
    }
    if (8 === id && s.bounce) {
      b.reveal = t + 2
      a.ammo = Math.min(3, a.ammo + 0.35)
      proc = !0
    }
    if (proc) {
      stat.passive++
      this.event('passive', a, {
        a,
      })
    }
  }
  shot(s) {
    let { a, id } = s,
      t = this.t
    if (s.lob) {
      if (t - s.born + 0.000001 < balance.sporeFlight) {
        return !0
      }
      let heal = !1
      for (let b of [...this.alive, ...this.boxes]) {
        if (a !== b && dist(s.to, b) <= s.r) {
          this.onHit(s, b)
          b.box || (heal = !0)
        }
      }
      if (heal && !a.dead) {
        let p = {
          ...s.to,
          r: 0.1,
        }
        this.constrain(p)
        if (dist(p, s.to) <= 1) {
          this.fields = this.fields.filter((f) => f.a !== a || 9 !== f.kind)
          this.addField(a, 9, 3, {
            ...p,
            r: 1.2,
          })
          this.stats[a.i].passive++
        }
      }
      this.event(
        'pulse',
        s.to,
        {
          a,
          id,
          r: s.r,
          beat: 0,
        },
        0.32,
      )
      return !1
    }
    let step = Math.min(s.speed * dt, s.remaining)
    let collision,
      u = Math.cos(s.dir),
      v = Math.sin(s.dir),
      at = step + 0.00001
    for (let b of this.blocks) {
      if (0 === b.hp) {
        continue
      }
      let k = b.hx ? sweep(s, u, v, b, s.r, at) : contact(s, u, v, b, b.r + s.r)
      if (k < at) {
        collision = b
        at = k
      }
    }
    for (let b of this.alive) {
      if (a !== b && !s.hit.has(b)) {
        let k = b.hx ? sweep(s, u, v, b, s.r, at) : contact(s, u, v, b, b.r + s.r)
        if (k < at) {
          if (3 === id && s.f.full) {
            s.hit.add(b)
            this.onHit(s, b)
          } else {
            collision = b
            at = k
          }
        }
      }
    }
    set(s, go(s, s.dir, Math.min(at, step)))
    s.remaining -= step
    if (collision) {
      if (collision.box || collision.id) {
        this.onHit(s, collision)
      } else if (8 === id && (s.bounces || 0) < (s.f?.full ? 2 : 1)) {
        s.bounce = !0
        s.bounces = (s.bounces || 0) + 1
        s.remaining += 1.8
        s.dir = 2 * normalAngle(collision, s) - s.dir + Math.PI
        set(s, go(s, s.dir, 0.014))
        this.event(
          'spark',
          s,
          {
            a,
            id,
            bounce: s.bounces,
          },
          0.2,
        )
        return !0
      }
      this.event(
        'spark',
        s,
        {
          id,
        },
        0.18,
      )
      return !1
    }
    return !(rad(s) > M.hardRadius) && s.remaining > 0.0001
  }
  settle() {
    let t = this.t
    let groups = new Map()
    for (let h of this.hits) {
      groups.has(h.b) || groups.set(h.b, [])
      groups.get(h.b).push(h)
    }
    for (let [b, hs] of groups) {
      let sum = hs.reduce((n, h) => n + h.v, 0),
        actual = Math.min(b.hp, sum)
      if (b.box) {
        for (const h of hs) {
          h.basic && h.a && (h.a.energy = Math.min(100, h.a.energy + ((actual * h.v) / sum) * 0.005))
        }
      } else {
        let storm = hs.filter((h) => !h.a).reduce((n, h) => n + h.v, 0),
          block = Math.min(b.shield, sum - storm)
        b.shield -= block
        actual = Math.min(b.hp, sum - block)
        b.regen = t + 3
        b.hurt = t
        b.reveal = Math.max(b.reveal, t + 1.2)
        b.hide = !1
        let strongest = null
        for (let h of hs) {
          if (h.a) {
            let a = h.a,
              stat = this.stats[a.i],
              v = (h.v * (1 - block / (sum - storm)) * actual) / (sum - block || 1)
            stat.hits++
            stat.damage += v
            stat.first ||= t
            h.basic && (a.energy = Math.min(100, a.energy + v * balance.energyPerPoint))
            ;(!strongest || h.v > strongest.v) && (strongest = h)
          }
        }
        if (strongest) {
          b.recoil = angle(strongest.a, b)
          b.impact = cap(actual / 1200)
          b.last = strongest.a
          b.lastTime = t
        }
        t - (b.lastTime ?? -10) > 4 && (b.last = null)
      }
      b.hp -= actual
      b.flash = t
      this.event(
        'hit',
        b,
        {
          v: actual,
          a: b,
          flavor: hs[0]?.a?.id,
          own: hs.some((h) => h.a === this.me),
        },
        0.48,
      )
      if (!b.hp) {
        let n = b.box ? 1 : Math.min(2, 1 + Math.floor(b.cores / 2))
        for (let i = 0; i < n; i++) {
          this.chips.push({
            ...go(b, i * Math.PI, 2 === n ? 0.45 : 0),
            end: t + 12,
          })
        }
        this.event(
          'break',
          b,
          {
            a: b,
          },
          0.54,
        )
      }
    }
    this.boxes = this.boxes.filter((b) => b.hp > 0)
    let out = this.alive.filter((a) => !a.hp).sort((a, b) => b.prev - a.prev || rad(a) - rad(b) || a.tie - b.tie)
    this.alive = this.alive.filter((a) => a.hp > 0)
    if (t >= 80 && this.alive.length > 1) {
      this.alive.sort((a, b) => b.hp / b.max - a.hp / a.max || rad(a) - rad(b) || a.tie - b.tie)
      out.unshift(...this.alive.splice(1))
    }
    out.forEach((a, i) => {
      a.rank = this.alive.length + i + 1
      a.dead = !0
      a.death = t
      a.last && a.last.ko++
      this.elims.push({
        t,
        id: a.id,
        by: a.last?.id || 0,
      })
      this.log('out', a, {
        rank: a.rank,
      })
    })
    for (let a of this.alive) {
      if (t >= a.regen && rad(a) <= this.r && t < 68) {
        a.heal += Math.round(0.06 * a.max)
        a.regen = t + 0.5
      }
      if (a.heal && t < 76) {
        let hp = a.hp
        a.hp = Math.min(a.max, a.hp + a.heal)
        a === this.me &&
          a.hp > hp &&
          this.event(
            'heal',
            a,
            {
              gain: a.hp - hp,
            },
            0.46,
          )
      }
    }
    if (this.alive.length <= 1) {
      this.alive[0] && (this.alive[0].rank = 1)
      this.done = !0
    }
    !this.endAll && this.me.dead && (this.done = !0)
  }
  step() {
    if (this.done) {
      return
    }
    this.frame++
    this.t = this.frame * dt
    this.r = radius(this.t)
    this.hits = []
    let t = this.t
    this.fast || (this.fx = this.fx.filter((f) => t - f.time < f.life))
    for (let a of this.alive) {
      a.prev = a.hp / a.max
      a.heal = 0
      this.bot(a) && this.brain(a)
      this.advance(a)
    }
    for (let i = 0; i < this.alive.length; i++) {
      for (let j = i + 1; j < this.alive.length; j++) {
        let a = this.alive[i],
          b = this.alive[j],
          d = dist(a, b)
        if (d >= 1.68 || a.dash || b.dash) {
          continue
        }
        let v = 0.5 * (1.68 - d),
          dir = angle(a, b)
        set(a, go(a, dir, -v))
        set(b, go(b, dir, v))
        this.constrain(a)
        this.constrain(b)
      }
    }
    this.loot()
    for (let a of this.alive) {
      this.attack(a)
    }
    for (let f of this.fields) {
      if (10 === f.kind) {
        if (f.end <= t + 0.000001 && !f.a.dead) {
          let { a, b, c } = f
          if (c && !b.dead && this.visible(a, c) && dist(b, c) <= 3.2 && this.clear(b, c)) {
            this.damage(a, c, 360, !0)
            a.notes = Math.min(2, a.notes + 1)
            this.event(
              'beam',
              b,
              {
                a,
                id: 7,
                to: pos(c),
                chain: !0,
              },
              0.18,
            )
          } else if (a.notes && !b.dead) {
            a.notes--
            this.damage(a, b, 180, !0)
            this.stats[a.i].passive++
          }
        }
      } else {
        this.updateField(f)
      }
    }
    this.fields = this.fields.filter((f) => !f.done && !f.a.dead && f.end > t + 0.000001)
    this.shots = this.shots.filter((s) => this.shot(s))
    if (this.frame % 15 === 0) {
      for (let a of this.alive) {
        ;(t >= 76 || rad(a) > this.r) &&
          this.damage(null, a, a.max * (t < 36 ? 0.12 : t < 56 ? 0.2 : 0.32) * 0.25)
      }
    }
    this.settle()
  }
}
