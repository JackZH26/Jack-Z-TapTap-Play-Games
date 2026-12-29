export function flight(i) {
  return {
    i,
    h: 5.9,
    v: 0.76,
    t: 0,
    g: 1.35 + 0.09 * i,
    limit: 1.68 - 0.06 * i,
    tank: 2.8 - 0.095 * i,
    fuel: 2.8 - 0.095 * i,
    range: [0, 0.64, 1.25, 1.56, 1.67, 1.8, 1.85, 1.92][i],
    freq: 0.85 + 0.125 * i,
    center: [0, 3.2, 3.4, 3.8, 3.26, 3.74, 3.08, 3.5][i],
    margin: 1.27 - 0.095 * i,
    status: 'ready',
    wait: 0,
    fire: !1,
  }
}
export function position(s) {
  return (s.i % 2 ? -1 : 1) * s.range * Math.sin((s.t - s.center) * s.freq)
}
export function move(s, dt, pressed) {
  const burn = pressed ? Math.min(dt, s.fuel) : 0
  s.fire = burn > 0
  s.fuel -= burn
  const next = Math.max(0.22, s.v + s.g * (dt - burn) - 3.6 * burn)
  s.h -= (dt * (s.v + next)) / 2
  s.t += dt
  s.v = next
  if (s.h <= 0) {
    s.h = 0
    s.fire = !1
    s.status = Math.abs(position(s)) > s.margin ? 'miss' : s.v > s.limit ? 'hard' : 'land'
  }
}
export function award(s) {
  return Math.round(
    100 + 50 * (1 - Math.abs(position(s)) / s.margin) + 50 * (1 - s.v / s.limit) + (60 * s.fuel) / s.tank,
  )
}
export function merit(m, count, soft) {
  soft && void 0
  8 === count && void 0
}

