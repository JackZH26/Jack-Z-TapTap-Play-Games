import { metrics, grade } from './stages.js'

import {
  segments,
  zone,
  local,
  pool,
  film,
  rainAt,
  fork,
  clamp,
  road,
  smooth,
  width,
  length,
  tar,
  height,
  approach,
} from './course.js'

export const dt = 1 / 120

function car(s, x, v, heavy = !1) {
  return {
    s,
    x,
    v,
    heavy,
    dx: 0,
    steer: 0,
    angle: 0,
    spin: 0,
    roll: 0,
    pitch: 0,
    slide: 0,
    drift: 0,
    body: 0,
    vy: 0,
    air: 0,
    land: 0,
    hit: 0,
    boost: 0,
    turn: 0,
    pass: !1,
    gap: 99,
    spinWheel: 0,
    brake: 0,
    tail: 0,
  }
}

export const nitroCapacity = 3,
  nitroSeconds = 1.6

export function useNitro(g) {
  if (g.over || g.nitro < 1) {
    return !1
  }
  g.nitro--
  g.nitroTime += 1.6
  return !0
}

export function race() {
  const cans = segments.flatMap((t) =>
    t.cans.map(([d, x]) => ({
      s: t.start + d,
      x,
      taken: !1,
    })),
  )
  return Object.assign(car(0, -1.4, 24), {
    cans,
    canIndex: 0,
    nitro: 0,
    nitroTime: 0,
    jet: 0,
    traffic: [],
    spawn: 0,
    stage: 0,
    marks: metrics(),
    results: [],
    legTime: 0,
    route: [],
    rain: 0,
    film: 0,
    splits: [],
    water: 0,
    inPool: !1,
    lastWet: -1,
    time: 0,
    passes: 0,
    crashes: 0,
    best: 0,
    chain: 0,
    over: !1,
    clock: segments[0].par + 2.8,
  })
}

function convoy(g) {
  const t = segments[g.spawn]
  if (!t || t.start - g.s > 100) {
    return
  }
  const advance = Math.max(0, t.start - g.s) / 31
  const group =
    0 === t.id
      ? [
          [69, 1.86, 18, !0],
          [94, 2.65, 22],
          [170, 2.05, 20, !0],
        ]
      : 2 === t.id
        ? [[124, 2.55, 18, !1]]
        : t.targets
          ? [[149, 3.2, 18, !1]]
          : [
              [69, 2.65, 17, !1],
              [151, -2.7, 18, 4 === t.id],
            ]
  for (const [offset, x, v, heavy] of group) {
    const c = car(t.start + offset - v * advance, x, v, heavy)
    c.lane = x
    g.traffic.push(c)
  }
  g.spawn++
}

export function demo(g) {
  const s = g.s,
    k = road(s + 7).k
  let line =
    2.25 * smooth((s - 167) / 28) -
    1.45 -
    1.9 * smooth((s - 231) / 39) +
    2.1 * smooth((s - 315) / 50) -
    2.7 * smooth((s - 386) / 46) +
    1.8 * smooth((s - 520) / 60)
  if (0 === segments[0].id && s < 544) {
    return clamp(0.265 * (line - g.x) - 0.085 * g.dx + clamp(19 * k, -0.87, 0.82), -1, 1)
  }
  const t = g.traffic.find((t) => t.s - g.s > -8 && t.s - g.s < 40)
  const forkNow = fork(s + 8)
  line = t ? t.x - 3.46 * Math.sign(t.x) : 0.72 * -Math.sign(k)
  forkNow && (line = (1 === zone(forkNow.a) ? -1 : 1) * (1.4 + 4 * forkNow.f))
  const target = segments[g.stage].targets?.find(([d]) => d > local(s) - 6 && d < local(s) + 62)
  2 === zone(s) && (line = -3.92)
  target && (line = target[1] * (7 === zone(s) ? -1 : 1))
  return clamp(0.41 * (line - g.x) - 0.094 * g.dx + clamp(19 * k, -0.85, 0.85), -1, 1)
}

function suspension(c, r, event) {
  const ds = c.v * dt,
    next = height(c.s + ds)
  if (c.air > 0) {
    c.vy -= 0.15
    c.air += c.vy * dt + r.y - next
    if (c.air <= 0) {
      c.air = 0
      c.land = 0.32
      c.body = -0.17
      c.vy = 0
      event('land')
    }
  } else {
    const rise = (next - r.y) / ds
    if (0 === zone(c.s) && local(c.s) > 410 && rise < 0.114 && c.v > 20 && local(c.s) < 417 && r.slope > 0.078) {
      c.air = 0.013
      c.vy = c.v * r.slope + 1.7
    }
  }
  c.body = approach(c.body, 0, 13, dt)
  c.land = Math.max(0, c.land - dt)
  const bump = Math.max(0, Math.abs(c.x) - width(c.s) + 1.65)
  const rough = (tar(c.s) ? 0.003 : 0.012) + 0.048 * bump
  c.pitch = approach(
    c.pitch,
    (c.air ? c.vy / c.v : r.slope) + Math.sin(1.34 * c.s) * rough - 0.062 * c.hit + 0.021 * c.boost,
    13,
    dt,
  )
  c.roll = approach(
    c.roll,
    clamp(0.068 * c.turn + 0.115 * c.slide, -0.146, 0.146) + Math.sin(2.1 * c.s) * rough,
    12,
    dt,
  )
  c.spinWheel += (ds * (1 + 0.55 * Math.abs(c.slide))) / 0.48
}

export function takeRelay(g) {
  g.s > 0 && (g.relayHits = g.crashes)
}

export function step(g, input, emit = () => {}) {
  if (g.over) {
    return
  }
  convoy(g)
  const t = segments[g.stage],
    m = g.marks,
    prev = g.s
  g.time += dt
  const r = road(g.s),
    ahead = road(g.s + 8),
    bend = clamp(23 * ahead.k, -1, 1)
  const firing = g.nitroTime > 0
  g.nitroTime = g.nitroTime > dt + 1e-9 ? g.nitroTime - dt : 0
  g.jet = approach(g.jet, Number(firing), firing ? 16 : 6, dt)
  g.boost = Math.max(0, g.boost - dt)
  g.hit = Math.max(0, g.hit - dt)
  g.steer = approach(g.steer, input, 19, dt)
  const shoulder = clamp(Math.abs(g.x) - width(g.s) + 2)
  const area = zone(g.s),
    wet = pool(g.s, g.x)
  if (wet > 0.36) {
    g.inPool || emit('splash')
    g.inPool = !0
  }
  wet > 0.08 ? (g.lastWet = g.time) : g.time - g.lastWet > 0.18 && (g.inPool = !1)
  g.water = wet
  g.rain = rainAt(g.s)
  g.film = film(g.s, g.x)
  const grip = Math.max(0.44, t.grip - 0.21 * wet - 0.35 * shoulder - 0.15 * g.film)
  g.grip = grip
  const counter = g.angle * input < -0.085
  const aligned = g.steer * bend > 0.065
  g.hold = aligned ? (g.hold || 0) + dt : 0
  const rear =
    g.v > 19 && g.hold > 0.11 && !g.air ? clamp((0.94 * Math.abs(bend) + 0.27 * Math.abs(g.steer)) / grip) : 0
  g.drift = approach(g.drift, rear, counter ? 13 : rear > g.drift ? 6.4 : 5, dt)
  g.turn = bend
  const desired = 0.105 * g.steer + Math.sign(bend) * g.drift * 0.53
  const damping = counter ? 15 : 9
  g.spin = approach(g.spin, clamp((desired - g.angle) * damping, -2.55, 2.55), 16, dt)
  g.angle += g.spin * dt
  const inertia = clamp(-r.k * g.v * g.v * 0.197, -8.6, 8.6)
  const steer = g.steer * (7.3 + 0.069 * g.v) + 1.95 * Math.sin(g.angle)
  const push = steer * grip + inertia - 0.29 * g.x
  g.dx = approach(g.dx, push, g.air ? 0.25 : (9.5 * grip) / (1 + 1.25 * g.drift + 0.31 * g.film), dt)
  g.slide = g.angle - Math.atan2(g.dx, g.v)
  Math.abs(g.slide) > 0.19 && Math.abs(r.k) > 0.006 && !g.air && !g.hit ? (g.chain += g.v * dt) : (g.chain = 0)
  g.best = Math.max(g.best, g.chain)
  const target =
    35.4 -
    7 * wet -
    1.86 * g.film -
    (4 === area ? 1.25 : 0) +
    Math.max(6 * g.boost, firing ? 11 : 0) -
    9.5 * Math.abs(bend) -
    8 * shoulder -
    3.5 * Math.abs(g.slide)
  const accel = clamp((target - g.v) / dt, -14, g.hit ? 4 : firing ? 18 : 9)
  g.v += accel * dt
  const braking = clamp(Math.max(-accel / 13, 2 * g.hit))
  g.brake = approach(g.brake, braking, braking > g.brake ? 23 : 5.6, dt)
  g.tail = approach(g.tail, clamp(2.45 * Math.abs(g.slide)), 11, dt)
  g.x += g.dx * dt
  suspension(g, r, emit)
  g.s += g.v * dt
  const collision = (wall, side) => {
    if (!g.hit) {
      g.v = Math.max(14, g.v * (wall ? 0.81 : 0.67))
      g.hit = 0.67
      g.dx = 7.3 * side
      g.spin = 1.4 * side
      g.boost = 0
      g.crashes++
      m.hits++
      g.clock -= 0.65
      emit('hit')
    }
  }
  const forkNow = fork(g.s)
  if (forkNow) {
    const { a, f } = forkNow
    if (g.s >= a - 8 && g.forkAt !== a) {
      g.forkAt = a
      g.side = Math.sign(g.x) || 1
      g.route.push(g.side)
      m.side = g.side
    }
    if (g.forkAt === a && f > 0) {
      const divider = 3.54 * f
      if (g.side * g.x < divider) {
        f > 0.75 && g.dx * g.side < -1 && collision(!0, g.side)
        g.x = g.side * divider
        g.dx = g.side * Math.max(0, g.side * g.dx)
      }
    }
  }
  const bound = width(g.s) - 1.05 - 0.62 * Math.abs(Math.sin(g.angle))
  if (Math.abs(g.x) > bound) {
    const sign = Math.sign(g.x)
    g.x = sign * bound
    collision(!0, -sign)
    g.dx * sign > 0 && (g.dx *= -0.3)
  }
  for (const t of g.traffic) {
    if (t.s < g.s - 125 || t.s > g.s + 125) {
      t.s += t.v * dt
      continue
    }
    t.x = t.lane * (1 + 1.39 * (fork(t.s)?.f || 0))
    const q = road(t.s)
    t.turn = clamp(25 * q.k, -1, 1)
    t.angle = t.turn * (t.heavy ? 0.04 : 0.18)
    t.slide = t.angle
    t.steer = t.turn
    suspension(t, q, () => {})
    t.s += t.v * dt
    const z = t.s - g.s,
      x = Math.abs(g.x - t.x)
    const gap = x - (t.heavy ? 2.32 : 2.03) - 1.42 * Math.abs(Math.sin(g.angle - t.angle))
    if (Math.abs(z) < (t.heavy ? 5.6 : 4.25) && Math.abs(g.air - t.air) < 1.5) {
      if (gap < 0 && !t.bump) {
        t.bump = !0
        const room = x - gap + 0.025
        const side = g.x < t.x ? -1 : 1
        t.repel = Math.abs(t.x + side * room) < bound ? side : -Math.sign(t.x)
        collision(!1, t.repel)
      }
      if (gap < 0) {
        const dir = t.repel
        if (Math.abs(z) > 3.6 && x < 1.9) {
          t.s += Math.sign(z) * dt * (12 + Math.max(0, g.v - t.v))
        } else {
          const dest = clamp(t.x + dir * (x - gap + 0.025), -bound, bound)
          g.x += clamp(dest - g.x, 10 * -dt, 10 * dt)
        }
        g.dx * dir < 0 && (g.dx = -0.2 * g.dx)
      }
      t.gap = Math.min(t.gap, gap)
    }
    Math.abs(z) > 6.5 && (t.bump = !1)
    if (z < -5.8 && !t.pass) {
      t.pass = !0
      if (t.gap >= 0 && t.gap < 1.05) {
        g.passes++
        m.passes++
        g.boost = 1.2
        emit('pass')
      }
    }
  }
  const can = g.cans[g.canIndex]
  if (can && g.s >= can.s) {
    g.canIndex++
    if (prev < can.s && Math.abs(g.x - can.x) <= 1.65) {
      if (g.nitro < 3) {
        can.taken = !0
        g.nitro++
        emit('can')
      } else {
        emit('full')
      }
    }
  }
  const ds = g.s - prev
  g.chain > 0 && (m.drift += ds)
  m.longest = Math.max(m.longest, g.chain)
  wet > 0.55 && (m.deep += ds)
  shoulder > 0.18 && (m.edge += ds)
  if (t.targets) {
    for (const [d, x] of t.targets) {
      const at = t.start + d
      if (prev < at && g.s >= at) {
        if (7 === t.id) {
          if (Math.abs(g.x - x) < 2.55) {
            m.hot++
            g.v *= 0.81
            g.boost = 0
            emit('heat')
          } else {
            emit('clear')
          }
        } else if (Math.abs(g.x - x) < 1.95) {
          m.marks++
          9 === t.id && (g.boost = 1.2)
          emit(9 === t.id ? 'pad' : 'ring')
        } else {
          emit('miss')
        }
      }
    }
  }
  if (g.time > g.clock + 1e-7) {
    g.over = !0
    g.s = Math.min(g.s, t.end - 0.01)
    emit('out')
  } else if (g.s >= t.end) {
    const seconds = g.time - g.legTime
    g.results.push({
      id: t.id,
      seconds,
      marks: m,
      stars: grade(t, m, seconds),
    })
    g.splits.push(g.time)
    if (g.s >= length) {
      g.s = length
      g.over = !0
      emit('finish')
    } else {
      g.stage++
      g.legTime = g.time
      g.marks = metrics()
      g.chain = 0
      const rescued = g.relayHits === g.crashes
      g.relayHits = void 0
      g.results.at(-1).rescued = rescued
      g.clock = Math.min(g.time + 3, g.clock) + segments[g.stage].par + Number(rescued)
      emit('gate')
    }
  }
}
