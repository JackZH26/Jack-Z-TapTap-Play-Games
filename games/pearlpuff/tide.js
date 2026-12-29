export function fresh() {
  return {
    x: 0,
    y: 347,
    vx: 0,
    vy: 0,
    lane: 0,
    count: 0,
    hp: 3,
    score: 0,
    own: 0,
    chain: 0,
    low: 0,
    jet: 0,
    hurt: 0,
    ring: 0,
    age: 0,
    started: !1,
    over: !1,
    delay: 0,
    bonus: 0,
    hits: 0,
  }
}
const route = [0, 1, -1, 0, -1, 1, 0, 1, -1, 0, 1, -1]
const heights = [173, 266, 203, 328, 188, 317, 154, 267, 196, 316, 162, 250]
export function pearl(s) {
  const i = Math.min(s.count, 11),
    wave = i >= 8 ? Math.sin(3.2 * s.age) : 0
  return [route[i] * (i >= 8 ? 71 : 102) + 41 * wave, heights[i] + 19 * wave]
}
export function pump(s, lane) {
  if (!s.over) {
    s.lane = lane
    s.bonus = s.y >= 405 ? 60 + Math.floor(s.y - 405) : 0
    s.vy = -Math.min(706, Math.sqrt(Math.max(65000, 2 * gravity(s) * (s.y - 134))))
    s.jet = 0.34
  }
}
const gravity = (s) => 655 + 155 * Math.floor(s.count / 4)
export function step(s, dt, player, medals) {
  s.jet = Math.max(0, s.jet - dt)
  s.hurt = Math.max(0, s.hurt - dt)
  s.ring = Math.max(0, s.ring - dt)
  if (s.over) {
    s.delay = Math.max(0, s.delay - dt)
    return
  }
  s.age += dt
  s.vx += (67 * (102 * s.lane - s.x) - 14 * s.vx) * dt
  s.x += s.vx * dt
  s.vy += gravity(s) * dt
  s.y += s.vy * dt
  if (s.y < 125) {
    s.y = 125
    s.vy = 0.45 * Math.abs(s.vy)
  }
  if (s.y >= 465) {
    s.y = 464
    s.hurt = 0.52
    s.vy = -522
    s.hp--
    s.bonus = 0
    s.chain = 0
    if (!s.hp) {
      s.over = !0
      s.delay = 0.5
    }
    return 'thorn'
  }
  const [x, y] = pearl(s)
  if (Math.hypot(s.x - x, s.y - y) < 45) {
    s.rx = x
    s.ry = y
    s.labelX = s.x >= 0 ? Math.min(s.x - 80, 0) : Math.max(s.x + 80, 0)
    s.ring = 0.5
    s.gain = 100 + 10 * Math.min(5, s.chain) + s.bonus
    s.score += s.gain
    s.count++
    s.chain++
    if (player) {
      s.own += s.gain
      s.hits++
      if (s.bonus) {
        s.low++
      }
      12 === s.hits && void 0
    }
    s.bonus = 0
    if (12 === s.count) {
      s.over = !0
      s.delay = 0.56
    }
    return 'catch'
  }
}

