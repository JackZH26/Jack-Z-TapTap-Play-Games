import { createGate } from './obstacles.js'

export const C = Object.freeze({
  width: 390,
  height: 720,
  top: 72,
  bottom: 648,
  playerX: 108,
  gravity: 980,
  flap: 335,
  fall: 290,
  step: 1 / 120,
  aiTapInterval: 0.2,
  riderScale: 0.6,
  rear: 48 * 0.6,
  front: 53 * 0.6,
  head: 34.8,
  foot: 31.2,
})

export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))

export function rng(seed) {
  let n = seed >>> 0
  return () => {
    n = (n + 0x6d2b79f5) >>> 0
    let t = n
    t = Math.imul(t ^ (t >>> 15), 1 | t)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function difficulty(score) {
  return score < 3
    ? {
        speed: 105,
        gap: 224,
      }
    : score < 10
      ? {
          speed: 112,
          gap: 216,
        }
      : score < 25
        ? {
            speed: 122,
            gap: 202,
          }
        : score < 40
          ? {
              speed: 130,
              gap: 192,
            }
          : {
              speed: 135,
              gap: 184,
            }
}

export function flight(y, vy, tap, dt = C.step) {
  const nextVy = Math.min((tap ? -C.flap : vy) + C.gravity * dt, C.fall)
  return {
    y: y + nextVy * dt,
    vy: nextVy,
  }
}

export function sweepBox(x, y, dx, dy, l, t, r, b) {
  let enter = 0,
    exit = 1
  for (const [p, d, lo, hi] of [
    [x, dx, l, r],
    [y, dy, t, b],
  ]) {
    if (Math.abs(d) < 1e-10) {
      if (p < lo || p > hi) {
        return null
      }
    } else {
      let a = (lo - p) / d,
        z = (hi - p) / d
      a > z && ([a, z] = [z, a])
      enter = Math.max(enter, a)
      exit = Math.min(exit, z)
      if (enter > exit) {
        return null
      }
    }
  }
  return enter
}

export function sweepCircle(x, y, dx, dy, radius, box) {
  const { l, t, r, b } = box,
    qx = clamp(x, l, r),
    qy = clamp(y, t, b)
  if ((x - qx) ** 2 + (y - qy) ** 2 <= radius ** 2) {
    return 0
  }
  let earliest = 1 / 0
  const accept = (a) => {
    null !== a && a >= 0 && a <= 1 && (earliest = Math.min(earliest, a))
  }
  accept(sweepBox(x, y, dx, dy, l - radius, t, r + radius, b))
  accept(sweepBox(x, y, dx, dy, l, t - radius, r, b + radius))
  const A = dx * dx + dy * dy
  if (A > 1e-16) {
    for (const [cx, cy] of [
      [l, t],
      [r, t],
      [l, b],
      [r, b],
    ]) {
      const px = x - cx,
        py = y - cy,
        B = 2 * (px * dx + py * dy),
        D = B * B - 4 * A * (px * px + py * py - radius * radius)
      D >= 0 && accept((-B - Math.sqrt(D)) / (2 * A))
    }
  }
  return Number.isFinite(earliest) ? earliest : null
}

export const circles = Object.freeze(
  [
    {
      x: -28,
      y: 32,
      r: 20,
      part: '车轮',
    },
    {
      x: 28,
      y: 32,
      r: 20,
      part: '车轮',
    },
    {
      x: -12,
      y: -19,
      r: 23,
      part: '身体',
    },
    {
      x: 8,
      y: -46,
      r: 12,
      part: '头部',
    },
    {
      x: 1,
      y: 4,
      r: 16,
      part: '车架',
    },
    {
      x: 25,
      y: -40,
      r: 8,
      part: '长嘴',
    },
    {
      x: 38,
      y: -40,
      r: 6,
      part: '长嘴',
    },
    {
      x: 49,
      y: -43,
      r: 4,
      part: '长嘴',
    },
  ].map((c) => ({
    ...c,
    x: c.x * C.riderScale,
    y: c.y * C.riderScale,
    r: c.r * C.riderScale,
  })),
)

export function sweepPolygon(x, y, dx, dy, radius, part) {
  if (null === sweepBox(x, y, dx, dy, part.l - radius, part.t - radius, part.r + radius, part.b + radius)) {
    return null
  }
  let inside = !1,
    earliest = 1 / 0
  const accept = (at) => {
    null !== at && at >= 0 && at <= 1 && (earliest = Math.min(earliest, at))
  }
  const pts = part.points
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[j],
      [bx, by] = pts[i],
      ex = bx - ax,
      ey = by - ay,
      len = Math.hypot(ex, ey)
    ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax && (inside = !inside)
    if (len < 1e-10) {
      continue
    }
    const tx = ex / len,
      ty = ey / len,
      px = x - ax,
      py = y - ay
    const u = px * tx + py * ty,
      v = -px * ty + py * tx,
      du = dx * tx + dy * ty,
      dv = -dx * ty + dy * tx
    accept(
      sweepCircle(u, v, du, dv, radius, {
        l: 0,
        t: 0,
        r: len,
        b: 0,
      }),
    )
  }
  return inside ? 0 : Number.isFinite(earliest) ? earliest : null
}

export function collide(y, nextY, gates, travel) {
  let hit = null
  const put = (at, part, x, hy) => {
    null !== at &&
      (!hit || at < hit.at) &&
      (hit = {
        at,
        part,
        x,
        y: hy,
      })
  }
  const dy = nextY - y
  y - C.head <= C.top
    ? put(0, '云堤', C.playerX, y - C.head)
    : nextY - C.head <= C.top && put((C.top + C.head - y) / dy, '云堤', C.playerX, C.top)
  y + C.foot >= C.bottom
    ? put(0, '海面', C.playerX, y + C.foot)
    : nextY + C.foot >= C.bottom && put((C.bottom - C.foot - y) / dy, '海面', C.playerX, C.bottom)
  for (const gate of gates) {
    if (!(gate.x > C.playerX + C.front + travel || gate.x + gate.width < C.playerX - C.rear)) {
      for (const unit of gate.units) {
        if (!(unit.y > Math.max(y, nextY) + C.foot || unit.y + unit.h < Math.min(y, nextY) - C.head)) {
          for (const c of circles) {
            for (const part of unit.parts) {
              const at = sweepPolygon(C.playerX + c.x - gate.x - unit.x, y + c.y - unit.y, travel, dy, c.r, part)
              if (null !== at) {
                put(at, c.part, C.playerX + c.x, y + dy * at + c.y)
                hit?.at === at && (hit.obstacle = unit.name)
              }
            }
          }
        }
      }
    }
  }
  return hit
}

export function pilot(state, offset = 0) {
  if (state.tapAge < C.aiTapInterval - 1e-9) {
    return !1
  }
  const gate = state.gates.find((g) => g.x + g.width >= C.playerX - C.rear - 8)
  const target = gate ? gate.center + offset : 360
  const predicted = state.y + 0.08 * state.vy + (0.08 * C.gravity * 0.08) / 2
  const rise = (C.flap * C.flap) / (2 * C.gravity)
  const ceiling = gate ? gate.center - gate.gap / 2 : C.top
  return !(state.y - rise < ceiling + C.head + 6) && predicted > target + (C.flap * C.flap) / (4 * C.gravity)
}

function witnessGate(entry, gate, x, offset = 0, delay = 0) {
  const s = {
    y: entry.y + offset,
    vy: entry.vy,
    tapAge: entry.tapAge,
    gates: [
      {
        ...gate,
        x,
      },
    ],
  }
  let clock = entry.clock + delay
  for (let tick = 0; tick < 900; tick++) {
    clock -= C.step
    let tap = !1
    if (clock <= 1e-9) {
      clock += 0.1
      tap = pilot(s)
    }
    const n = flight(s.y, s.vy, tap),
      travel = 135 * C.step
    if (collide(s.y, n.y, s.gates, travel)) {
      return null
    }
    s.y = n.y
    s.vy = n.vy
    s.tapAge = (tap ? 0 : s.tapAge) + C.step
    s.gates[0].x -= travel
    if (s.gates[0].x + gate.width < C.playerX - C.rear - 8) {
      return {
        y: s.y,
        vy: s.vy,
        tapAge: s.tapAge,
        clock,
      }
    }
  }
  return null
}

export class Run {
  constructor(seed = 1) {
    this.seed = seed >>> 0
    this.random = rng(seed)
    this.y = 360
    this.vy = 0
    this.time = 0
    this.distance = 0
    this.score = 0
    this.speed = 105
    this.dead = !1
    this.hit = null
    this.tapAge = C.aiTapInterval
    this.taps = 0
    this.gates = []
    this.generated = 0
    this.fallbacks = 0
    this.witness = {
      y: 360,
      vy: 0,
      tapAge: C.aiTapInterval,
      clock: 0,
    }
    this.addGate(432)
    this.addGate(this.gates[0].x + this.gates[0].width + this.gates[0].space)
  }
  addGate(x) {
    const index = this.generated++,
      d = difficulty(index)
    const previous = this.gates.at(-1)
    let startX = 0 === index ? 432 : C.playerX - C.rear - 8 + (x - previous.x - previous.width)
    let gate, certificate
    for (let attempt = 0; attempt < 13; attempt++) {
      const fallback = attempt >= 9
      gate = createGate(index, x, this.random, d, fallback)
      if (fallback) {
        gate.x = x + 90
        startX = 0 === index ? 522 : C.playerX - C.rear + 82 + (x - previous.x - previous.width)
      }
      certificate = witnessGate(this.witness, gate, startX)
      if (
        certificate &&
        witnessGate(this.witness, gate, startX, 6, 0.05) &&
        witnessGate(this.witness, gate, startX, -6, -0.05)
      ) {
        fallback && this.fallbacks++
        break
      }
      certificate = null
    }
    if (!certificate) {
      throw new Error('No safe gate for seed ' + this.seed + ' at ' + index)
    }
    this.witness = certificate
    this.gates.push(gate)
  }
  flap() {
    if (this.dead) {
      return !1
    }
    this.vy = -C.flap
    this.tapAge = 0
    this.taps++
    return !0
  }
  step(tap = !1, dt = C.step) {
    if (this.dead) {
      return {
        passed: 0,
        hit: null,
      }
    }
    tap && this.flap()
    this.time += dt
    this.tapAge += dt
    this.gates.some((g) => g.x < C.playerX + C.front + 12 && g.x + g.width > C.playerX - C.rear - 12) ||
      (this.speed = Math.min(difficulty(this.score).speed, this.speed + 8 * dt))
    const travel = this.speed * dt,
      n = flight(this.y, this.vy, !1, dt)
    const hit = collide(this.y, n.y, this.gates, travel)
    this.vy = n.vy
    this.y = hit ? this.y + (n.y - this.y) * hit.at : n.y
    const actual = travel * (hit ? hit.at : 1)
    this.distance += actual
    for (const g of this.gates) {
      g.x -= actual
    }
    if (hit) {
      this.dead = !0
      this.hit = hit
      return {
        passed: 0,
        hit,
      }
    }
    let passed = 0
    for (const g of this.gates) {
      if (!g.scored && g.x + g.width < C.playerX - C.rear) {
        g.scored = !0
        this.score++
        passed++
      }
    }
    this.gates = this.gates.filter((g) => g.x + g.width > -30)
    while (this.gates.at(-1).x < 740) {
      const last = this.gates.at(-1)
      this.addGate(last.x + last.width + last.space)
    }
    return {
      passed,
      hit: null,
    }
  }
}

export function advanceRig(rig, tap, dt) {
  const e = tap ? 1 : rig.e * Math.exp(-dt / 0.18)
  return {
    e,
    pedal: rig.pedal + 2 * Math.PI * (0.85 + 1.15 * e) * dt,
    wing: rig.wing + 2 * Math.PI * (0.7 + 3.3 * e) * dt,
  }
}

export function knee(hip, foot, upper = 26, lower = 27) {
  const dx = foot.x - hip.x,
    dy = foot.y - hip.y,
    d = Math.max(0.001, Math.hypot(dx, dy))
  const a = (upper * upper - lower * lower + d * d) / (2 * d),
    h = Math.sqrt(Math.max(0, upper * upper - a * a))
  return {
    x: hip.x + (dx * a) / d - (dy * h) / d,
    y: hip.y + (dy * a) / d + (dx * h) / d,
  }
}
