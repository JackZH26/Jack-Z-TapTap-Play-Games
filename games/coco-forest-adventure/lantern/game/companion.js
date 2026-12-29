// Trailing the route avoids mirroring every small joystick correction.
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
const turn = (a, b, rate) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * rate
export function companion(s, walk, slide, free, emit) {
  let prev,
    trail = [],
    speed = 0,
    stationary = 0,
    rest = 0,
    lastAlarm = -10,
    following = false
  return function update(dt) {
    const d = s.dog,
      p = s.p,
      t = s.time
    if (d !== prev || (trail.length && t < trail.at(-1).t)) {
      prev = d
      trail = []
      speed = stationary = rest = 0
      lastAlarm = -10
      following = false
    }
    const enemy = s.mobs
      .filter((m) => m.phase !== 'away' && Math.min(dist(m, d), dist(m, p)) < 5.85)
      .sort((a, b) => dist(a, p) - dist(b, p))[0]
    d.alert = !!enemy
    if (enemy && !enemy.warned && t - lastAlarm > 2.2) {
      enemy.warned = true
      d.barked = lastAlarm = t
      emit({ sound: 'guard', target: d })
    }
    if (d.mode !== 'follow') {
      trail = []
      speed = stationary = rest = 0
      following = false
      d.idle = ''
      return
    }
    const gap = dist(d, p),
      urgent = !!enemy || s.dark || gap > 2.6
    if (!trail.length || t - trail.at(-1).t >= 0.04) trail.push({ x: p.x, z: p.z, t })
    const delay = urgent ? 0.09 : 0.285
    while (trail.length > 1 && trail[1].t <= t - delay) trail.shift()
    const goal = trail[0],
      delta = dist(d, goal),
      yaw = d.yaw || 0
    if (delta > (urgent ? 0.9 : 1.1) && goal.t <= t - delay) following = true
    if (delta < 0.76 || gap < 0.53) following = false
    if (following) {
      const desired = Math.min(4.65, Math.max(0.33, (delta - 0.59) * (urgent ? 6 : 3.65)))
      speed += (desired - speed) * (1 - Math.exp(-dt * 10))
      walk(d, goal, Math.min(speed * dt, delta - 0.695))
      if (gap > 0.89) d.yaw = turn(yaw, d.yaw, 1 - Math.exp(-dt * 12))
      stationary = rest = 0
      d.idle = ''
    } else {
      speed = 0
      if (p.moving || enemy || s.dark) {
        stationary = rest = 0
        d.idle = ''
      } else stationary += dt
      if (stationary > 0.32 && gap < 1.08 && (Math.abs(d.x - p.x) < 0.5 || gap < 0.51)) {
        const side = d.x < p.x ? -1 : 1
        const target = [side, -side]
          .map((i) => ({ x: p.x + i * 0.69, z: p.z + 0.25 }))
          .find((v) => free(v, d))
        if (target) {
          const a = turn(face(p, d), face(p, target), 1 - Math.exp(-dt * 4))
          const r = gap + (0.73 - gap) * (1 - Math.exp(-dt * 6))
          d.x = p.x + r * Math.sin(a)
          d.z = p.z + r * Math.cos(a)
          slide(d)
        }
      }
      if (stationary > 2.15 && t >= rest) {
        d.seed = (Math.imul(d.seed ?? Math.random() * 4294967296, 1664525) + 1013904223) >>> 0
        d.idle =
          d.idle === 'lie' ? 'look' : stationary > 5 && d.idle ? 'lie' : ['sniff', 'look', 'lie'][d.seed % 3]
        d.idleAt = t
        rest = t + (d.idle === 'lie' ? 5.2 : 2.8) + (d.seed % 9) * 0.13
      }
      if (!enemy && stationary > 0.33 && d.idle !== 'lie')
        d.yaw = turn(yaw, face(d, p) * 0.62, 1 - Math.exp(-dt * 3))
    }
    if (enemy) d.yaw = turn(yaw, face(d, enemy), 1 - Math.exp(-dt * 14))
  }
}
