import { segment, point, road, width, length, random } from './course.js'

import { add, mul, rgb as C } from './mesh.js'

const steel = C(0x39475d),
  dark = C(0x192235),
  rail = C(0x798599),
  warm = C(0xff9a44),
  ice = C(0x6be2ff)

const hot = C(0xff3925),
  white = C(0xffebbe)

export function viaduct(m, s) {
  const t = s + 2,
    w = width(s),
    u = width(t),
    rng = random(6307 + 107 * s)
  const beam = m.beam.bind(m)
  m.quad(point(s, -w), point(s, w), point(t, u), point(t, -u), C(0x37465b), 17, [0, 1, 0], [-w, s, u, t])
  for (const a of [-1, 1]) {
    const P = (x, y, d = 0) => point(s + d, a * x, y)
    const accent = a < 0 ? ice : warm
    m.quad(P(w, 0), P(w + 0.22, 0.67), P(u + 0.22, 0.67, 2), P(u, 0, 2), steel, 21, [0, 1, 0])
    m.quad(P(w + 0.22, 0.67), P(w + 0.83, 0.67), P(u + 0.83, 0.67, 2), P(u + 0.22, 0.67, 2), rail, 21, [0, 1, 0])
    beam(P(w + 0.42, 1.04), P(u + 0.42, 1.04, 2), 0.142, 0.17, steel, 21)
    if (s % 4 === 0) {
      beam(P(w + 0.43, 0.55), P(w + 0.43, 1.16), 0.15, 0.15, dark, 21)
      beam(P(w + 0.19, 0.59), P(w + 0.19, 0.59, 0.84), 0.076, 0.069, accent, 19)
    }
    if (road(s).k * a < -0.01 && s % 6 === 0) {
      beam(P(6.81, 0.58), P(6.81, 2.49), 0.12, 0.13, dark, 21)
      m.quad(P(6.04, 1.36), P(7.63, 1.36), P(7.63, 2.62), P(6.04, 2.62), dark, 21)
      for (const j of [-1, 1]) {
        beam(P(6.46, 1.98, -0.09), P(7.12, 1.98 + 0.41 * j, -0.09), 0.154, 0.177, warm, 19)
      }
    }
    if (s % 24 === 0) {
      beam(P(7.36, 0.03), P(7.36, 7.35), 0.194, 0.18, steel, 21)
      beam(P(7.36, 7.35), P(5.22, 8.35), 0.21, 0.19, steel, 21)
      beam(P(5.22, 8.35), P(3.23, 8.35), 0.25, 0.28, dark, 21)
      beam(P(5.08, 8.19), P(3.27, 8.19), 0.193, 0.22, a < 0 ? ice : white, 19)
      beam(P(7.23, 3), P(7.23, 5.87), 0.079, 0.13, accent, 19)
    }
    if (s % 14 === 0) {
      const h = 6 + 22 * rng(),
        span = 5 + 7 * rng()
      const p = P(23 + 12 * rng(), 0)
      m.box(...add(p, [0, (h - 23) / 2, 0]), span, h + 23, span, mul(steel, 0.5 + 0.33 * rng()), 20)
      m.box(...add(p, [0, h + 0.64, 0]), 0.75 * span, 1.4, 0.79 * span, dark, 21)
      if (rng() < 0.62) {
        beam(add(p, [0, h, 0]), add(p, [0, h + 4, 0]), 0.17, 0.17, steel, 21)
        m.box(...add(p, [0, h + 4, 0]), 0.25, 0.33, 0.25, hot, 19)
      } else {
        for (const k of [-1, 1]) {
          m.box(...add(p, [k * span * 0.48, h - 0.23, 0]), 0.15, 0.2, span, accent, 19)
        }
      }
    }
    for (const d0 of [56, 152, 296, 392]) {
      const tower = segment(s).start + d0
      if (s === tower) {
        const top = P(6.2, 18)
        beam(P(8.72, -8), top, 1.06, 1.25, steel, 21)
        beam(P(8.1, 1.23, -0.64), P(6.14, 17.84, -0.64), 0.18, 0.17, accent, 19)
        beam(top, P(0, 18), 0.86, 1.21, steel, 21)
        beam(P(6.2, 17.49, -0.54), P(0, 17.49, -0.54), 0.12, 0.16, white, 19)
        beam(top, P(6.2, 19.9), 0.25, 0.25, steel, 21)
        m.box(...P(6.2, 20), 0.34, 0.49, 0.34, hot, 19)
      }
      const d = tower - s
      if (Math.abs(d) >= 8 && Math.abs(d) <= 36 && d % 4 === 0) {
        const h = 9 + 0.238 * Math.abs(d)
        beam(P(7.74, 0.63), P(8 - 0.09 * (h - 1), h, d), 0.086, 0.084, rail, 21)
      }
    }
    if (s === length - 6) {
      beam(P(7, 1), P(7, 6.8), 0.2, 0.2, hot, 19)
      beam(P(7, 6.8), P(0, 6.8), 0.2, 0.2, white, 19)
    }
  }
}
