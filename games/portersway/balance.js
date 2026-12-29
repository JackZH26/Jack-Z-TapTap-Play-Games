export function centre(loads) {
  return loads.reduce((n, m, i) => n + m * (i - 2) * 1.65, 0) / (2 + loads.reduce((a, b) => a + b, 0))
}
const jobs = [
  [4, 3],
  [1, 0],
  [0, 2],
  [4, 0],
  [3, 3],
  [0, 0],
  [1, 3],
  [3, 0],
  [4, 2],
  [2, 0],
  [1, 0],
  [0, 3],
  [4, 0],
  [3, 2],
  [4, 3],
  [0, 0],
  [1, 3],
  [4, 0],
]
export function plan(s) {
  if (s.n === jobs.length) {
    s.event = null
    s.target = s.centre
    s.duration = 0.94
    return
  }
  const [i, mass] = jobs[s.n],
    slot = s.flip ? 4 - i : i
  const next = s.loads.slice()
  next[slot] = mass
  s.event = {
    slot,
    mass,
  }
  s.target = centre(next)
  s.duration = s.n < 2 ? 2.45 : s.n < 6 ? 1.98 : s.n < 12 ? 1.58 : 1.19
  s.lift = 1.68
}
export function fresh(flip) {
  const loads = flip ? [0, 0, 2, 1, 0] : [0, 1, 2, 0, 0],
    x = centre(loads)
  const s = {
    loads,
    x,
    goal: x,
    centre: x,
    n: 0,
    t: 0,
    total: 0,
    angle: 0,
    speed: 0,
    heat: 0,
    chain: 0,
    score: 0,
    flip,
  }
  plan(s)
  return s
}
export function prize(s, medals) {
  const gap = Math.abs(s.x - s.target),
    clean = gap <= 0.205
  s.chain = clean ? s.chain + 1 : 0
  clean && void 0
  clean && !s.event.mass && void 0
  return clean ? 120 + 15 * Math.min(5, s.chain) : gap <= 0.54 ? 85 : 40
}
export function tick(s, dt) {
  s.t += dt
  s.total += dt
  s.x += Math.max(9 * -dt, Math.min(9 * dt, s.goal - s.x))
  const offset = s.x - s.centre
  const angle = 0.194 * Math.tanh(1.42 * offset)
  s.speed += (100 * (angle - s.angle) - 13 * s.speed) * dt
  s.angle += s.speed * dt
  const danger = Math.abs(s.angle) > 0.133
  s.heat = Math.max(0, s.heat + dt * (danger ? (s.n < 4 ? 0.82 : 1.23) : -0.96))
  s.n || (s.heat = Math.min(0.56, s.heat))
  const left = s.duration - s.t
  s.lift = 1.68 * (1 - Math.pow(1 - Math.min(1, Math.max(0, left / 0.55)), 2))
  return s.heat >= 1
    ? 'lost'
    : left <= 0
      ? s.event
        ? 'change'
        : Math.abs(offset) < 0.58
          ? 'won'
          : 'lost'
      : void 0
}
export function change(s) {
  const u = 1.65 * (s.event.slot - 2) - s.x,
    a = s.angle
  s.depart = s.event.mass
    ? null
    : {
        x: s.x + Math.cos(a) * u - 0.465 * Math.sin(a),
        y: Math.sin(a) * u + 0.465 * Math.cos(a),
        a,
        slot: s.event.slot,
        mass: s.loads[s.event.slot],
      }
  s.loads[s.event.slot] = s.event.mass
  s.speed += 0.86 * Math.tanh(s.x - s.target)
  s.centre = s.target
  s.n++
  s.t = 0
  plan(s)
}

