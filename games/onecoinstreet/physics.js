export const arrows = {
  '↑': [0, -1],
  '→': [1, 0],
  '↓': [0, 1],
  '←': [-1, 0],
}
export function angle(p, q) {
  return Math.atan2(q[1] - p[1], q[0] - p[0])
}
export function newRun(level) {
  return {
    level,
    at: level.start,
    lamps: level.lit,
    left: level.tickets,
    caught: '',
    flight: null,
    peak: 0,
    spent: 0,
    score: 0,
    status: 'ready',
    turns: 0,
    beats: [],
    track: [],
    elapsed: 0,
    misses: 0,
  }
}
export function opened(s) {
  return [...s.level.required].every((k) => s.lamps.includes(k))
}
export function available(s) {
  return Object.keys(s.level.ports).filter((k) => 'S' !== k && k !== s.at)
}
function stopAt(x, y, u, v, walls) {
  let end = Math.min(
    u > 0 ? (399 - x) / u : u < 0 ? (-9 - x) / u : 1 / 0,
    v > 0 ? (655 - y) / v : v < 0 ? (-9 - y) / v : 1 / 0,
  )
  let hit = !1
  for (const [a, b, c, d] of walls) {
    let near = 0,
      far = 1 / 0
    for (const [l, h, p, q] of [
      [a - 9, c + 9, x, u],
      [b - 9, d + 9, y, v],
    ]) {
      if (Math.abs(q) < 1e-8) {
        ;(p < l || p > h) && (far = -1)
        continue
      }
      const f = (l - p) / q,
        t = (h - p) / q
      near = Math.max(near, Math.min(f, t))
      far = Math.min(far, Math.max(f, t))
    }
    if (near <= far && near < end) {
      end = near
      hit = !0
    }
  }
  return {
    end,
    hit,
  }
}
export function aim(s, a, sticky = '') {
  const start = s.level.ports[s.at]
  let delta = (6 * Math.PI) / 180,
    key = '',
    result = a
  for (const k of available(s)) {
    const p = s.level.ports[k],
      t = angle(start, p)
    const gap = Math.acos(Math.min(1, Math.max(-1, Math.cos(t - a))))
    if (
      !(gap > (k === sticky ? 0.157 : delta)) &&
      !(
        stopAt(...start.slice(0, 2), Math.cos(t), Math.sin(t), s.level.blocks).end <
        Math.hypot(p[0] - start[0], p[1] - start[1]) - 22
      )
    ) {
      delta = gap
      key = k
      result = t
    }
  }
  return {
    a: result,
    key,
  }
}
export function ray(s, from, u, v, used = '') {
  const [x, y] = s.level.ports[from],
    { end, hit } = stopAt(x, y, u, v, s.level.blocks)
  const gates = []
  for (const [key, [px, py]] of Object.entries(s.level.ports)) {
    if ('S' === key || key === from) {
      continue
    }
    const dx = px - x,
      dy = py - y,
      d = dx * u + dy * v,
      off = Math.abs(dx * v - dy * u)
    d <= 0 ||
      off > 22 ||
      d >= end ||
      gates.push({
        key,
        d,
        px,
        py,
      })
  }
  gates.sort((a, b) => a.d - b.d)
  return {
    x,
    y,
    u,
    v,
    origin: [x, y],
    gates,
    used,
    end,
    hit,
    t: 0,
  }
}
export function launch(s, a) {
  if ('ready' === s.status && Number.isFinite(a)) {
    s.status = 'flying'
    s.left--
    s.spent++
    s.turns = 0
    s.flight = ray(s, s.at, Math.cos(a), Math.sin(a))
    s.track = [s.level.ports[s.at].slice(0, 2)]
    s.beats = []
  }
}
export function windowSize(s) {
  return s.level.id <= 3 ? 50 : 36
}
export function gate(s) {
  const f = s.flight,
    g = f?.gates[0]
  return g && s.lamps.includes(g.key) && !f.used.includes(g.key) && Math.abs(f.t - g.d) <= windowSize(s)
    ? g
    : null
}
export function tap(s) {
  const g = gate(s)
  if (!g || g.tap) {
    return !1
  }
  g.tap = !0
  return !0
}
function miss(s, reason) {
  s.misses++
  s.flight = null
  if (1 === s.level.id) {
    s.left++
    s.spent--
  }
  s.status = s.left ? 'ready' : 'lost'
  return {
    type: 'miss',
    reason,
  }
}
export function step(s, dt) {
  const f = s.flight
  if (!f) {
    return
  }
  s.elapsed += dt
  f.t = Math.min(f.end, f.t + 250 * dt)
  f.x = f.origin[0] + f.u * f.t
  f.y = f.origin[1] + f.v * f.t
  const g = f.gates[0]
  if (g && f.t >= g.d) {
    const { key, px, py } = g
    if ('T' === key) {
      s.track.push([px, py])
      if (!opened(s)) {
        return miss(s, 'blocked')
      }
      if (s.turns < s.level.turnsRequiredAtExit) {
        return miss(s, 'short')
      }
      s.flight = null
      s.status = 'won'
      s.score =
        100 * s.level.id + 100 * s.caught.length + 120 * s.peak + 60 * s.left + (s.caught.includes('D') ? 50 : 0)
      return {
        type: 'win',
        key,
      }
    }
    if (!s.lamps.includes(key)) {
      s.track.push([px, py])
      if (
        (!s.caught && s.level.first && key !== s.level.first) ||
        (s.level.last === key && ![...'ABF'].every((k) => s.lamps.includes(k)))
      ) {
        return miss(s, 'wrong')
      }
      s.at = key
      s.lamps += key
      s.caught += key
      s.flight = null
      s.status = s.left ? 'ready' : 'lost'
      return {
        type: 'catch',
        key,
        reason: s.left ? '' : 'short',
      }
    }
    if (g.tap) {
      const [u, v] = arrows[s.level.ports[key][2]]
      Math.abs(f.u * v - f.v * u) > 0.15 && s.turns++
      s.peak = Math.max(s.peak, s.turns)
      s.track.push([px, py])
      s.beats.push([key, s.elapsed])
      s.flight = ray(s, key, u, v, f.used + key)
      return {
        type: 'turn',
        key,
      }
    }
    if (f.used.includes(key) || f.t > g.d + windowSize(s)) {
      f.gates.shift()
      return {
        type: 'pass',
        key,
      }
    }
  }
  if (f.t >= f.end) {
    s.track.push([f.x, f.y])
    return miss(s, f.hit ? 'collision' : 'miss')
  }
}
export function awards(s, medals) {
  if ('won' === s.status) {
    s.peak && void 0
    4 === s.level.id && 4 === s.caught.length && void 0
    8 === s.level.id && s.turns >= 4 && !s.misses && void 0
  }
}

