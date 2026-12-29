import { point, width, road, local } from './course.js'

import { rgb as C, add, mul } from './mesh.js'

const chalk = C(0xfff4cb),
  iron = C(0x212238),
  blue = C(0x15dfff),
  amber = C(0xffad1e),
  scarlet = C(0xe43423)

const up = [0, 1, 0],
  pink = C(0xff548f)

export function shrine(m, s, a, w, drum) {
  const P = (x, y, d = 0) => point(s + d, a * x, y)
  const u = local(s),
    beam = m.beam.bind(m)
  if (u % 64 === 16) {
    beam(P(6.9, -0.3), P(6.4, 7.8), 0.51, 0.52, scarlet)
    beam(P(6.9, 0), P(6.82, 1.2), 0.61, 0.64, iron)
    beam(P(7.4, 6.37), P(0, 6.37), 0.39, 0.39, scarlet)
    beam(P(7.4, 7.68), P(0, 7.68), 0.72, 0.36, scarlet)
    beam(P(6, 7.99), P(0, 7.99), 0.97, 0.35, iron)
    beam(P(8.84, 8.46), P(5.9, 7.99), 0.98, 0.37, iron)
    beam(P(0.38, 6.37), P(0.38, 7.74), 0.23, 0.36, amber)
    for (let i = 0; i < 6; i++) {
      const z = 0.96 * i + 0.55
      beam(P(z, 6.13), P(z, 5.82 - (i % 2) * 0.27), 0.048, 0.085, iron)
      drum(m, P(z, 5.39 - (i % 2) * 0.27), 0.17, 0.17, 0.48, i % 2 ? chalk : pink, 6, 0.98, 5)
    }
  }
  if (u % 10 === 0) {
    beam(P(w + 0.5, 0.06), P(w + 0.5, 1.33), 0.15, 0.16, iron)
    drum(m, P(w + 0.5, 1.1), 0.27, 0.27, 0.68, pink, 6, 1, 5)
    drum(m, P(w + 0.5, 1.79), 0.4, 0.4, 0.22, iron, 6, 0.24)
  }
}

function coast(m, s, a, rng, drum) {
  const P = (x, y, d = 0) => point(s + d, x * a, y),
    u = local(s)
  const beam = m.beam.bind(m),
    teal = C(0x116c71)
  if (u % 12 === 0) {
    const p = P(7.5, 0),
      h = 4.2 + 3 * rng()
    const crown = P(8.6, h, 1.8)
    beam(p, crown, 0.32, 0.38, C(0x855244))
    for (let i = 0; i < 9; i++) {
      const ang = 2.4 * i,
        d = [Math.sin(ang), 0, Math.cos(ang)],
        r = [-d[2], 0, d[0]]
      const base = add(add(crown, mul(d, 1.52)), [0, 1.3 * rng(), 0]),
        l = add(base, mul(r, 0.47)),
        v = add(base, mul(r, -0.47))
      const tip = add(add(crown, mul(d, 3.21)), [0, 1.45 * -rng(), 0])
      const c = C([0x1c845e, 0x67bd54, 0x9cce46][i % 3])
      m.quad(crown, l, base, v, c, 0, up)
      m.quad(l, base, v, tip, c, 0, up)
    }
  }
  if (u % 136 === 40 && 1 === a) {
    const p = P(17, -5)
    drum(m, p, 3.9, 3.5, 4, C(0xbb7860), 8, 0.79)
    for (let i = 0; i < 6; i++) {
      const r = 2.08 - 0.167 * i
      drum(m, P(17, 2.3 * i - 1), r, r, 2.3, i % 2 ? chalk : scarlet, 12, (r - 0.167) / r)
    }
    drum(m, P(17, 12.8), 1.9, 1.9, 0.5, iron, 12, 1)
    drum(m, P(17, 13.3), 0.95, 0.95, 1.48, amber, 10, 1, 5)
    drum(m, P(17, 14.78), 1.7, 1.7, 1.2, scarlet, 12, 0.1)
  } else if (u % 44 === 0) {
    const d = 17 + 6 * rng()
    beam(P(d, -3), P(d, 4.86), 0.1, 0.13, teal)
    m.quad(P(d, -2), P(d, 4.92), P(d, 4.87, -0.09), P(d, -1.96, -4.14), chalk, 0, [-a, 0.3, 0])
    m.quad(P(d, -2, 0.29), P(d, 3.26, 0.29), P(d, 3.24, 0.39), P(d, -2, 3.2), scarlet, 0, [-a, 0.3, 0])
    beam(P(d, -2.61, -4.4), P(d, -2.61, 3.5), 1.26, 0.72, teal)
  }
}

function port(m, s, a, rng) {
  const P = (x, y, d = 0) => point(s + d, a * x, y),
    u = local(s),
    beam = m.beam.bind(m)
  if (u % 8 === 0) {
    const count = 1 + Math.floor(3 * rng())
    for (let i = 0; i < count; i++) {
      const c = C([0xbb4142, 0x473179, 0x138395, 0xee7d24][Math.floor(4 * rng())])
      const y = 2.74 * i
      beam(P(10, y + 1.36, -3.8), P(10, y + 1.36, 3.8), 3.6, 2.72, c)
      for (let k = -3.55; k < 3.6; k += 0.65) {
        beam(P(8.2, y + 0.12, k), P(8.2, y + 2.6, k), 0.18, 0.18, mul(c, 0.67))
      }
      beam(P(8.17, y + 0.17, -3.55), P(8.17, y + 0.17, 3.55), 0.08, 0.09, i ? pink : blue, 19)
      beam(P(8.04, y + 1.87, -2.88), P(8.04, y + 1.87, -1.15), 0.066, 0.45, chalk)
    }
  }
  if (u % 48 === 24) {
    for (const z of [-3, 3]) {
      beam(P(13, -1, z), P(7, 11, z), 0.84, 0.91, amber)
      beam(P(7, 11, z), P(0, 11, z), 0.96, 0.9, amber)
      beam(P(7, 10.45, z), P(0, 10.45, z), 0.17, 0.12, blue, 19)
      beam(P(9, 6, z), P(9, 18, z), 0.34, 0.37, amber)
      beam(P(9, 17.9, z), P(0, 11.42, z), 0.13, 0.16, iron)
      beam(P(9, 17.9, z), P(16, 11.15, z), 0.13, 0.16, iron)
      beam(P(16, 11, z), P(7, 11, z), 0.75, 0.92, amber)
      beam(P(9, 18, z), P(9, 18.46, z), 0.29, 0.31, pink, 19)
    }
    beam(P(8.6, 7.6, -3), P(8.6, 7.6, 3), 0.6, 0.6, amber)
    beam(P(4, 11, -3), P(4, 11, 3), 0.82, 0.84, iron)
    beam(P(4, 10, -3), P(4, 10, 3), 0.28, 0.2, pink, 19)
  }
  if (u % 16 === 0) {
    const h = 14 + 22 * rng()
    m.box(...P(21, h / 2 - 5), 9, h + 10, 9, C(0x263462), 20)
    m.box(...P(21, h), 9.04, 0.28, 9.04, a > 0 ? blue : pink, 19)
  }
}

function marker(m, s, id, x) {
  const p = (d, y, z = 0) => point(s + z, x + d, y),
    beam = m.beam.bind(m)
  if (6 === id) {
    for (const a of [-1, 1]) {
      beam(p(1.95 * a, 0), p(1.95 * a, 2.34), 0.14, 0.17, blue, 19)
      beam(p(1.95 * a, 2.34), p(1.2 * a, 2.34), 0.17, 0.21, chalk, 19)
      for (const k of [-1, 1]) {
        beam(p(1.93 * a, 1.4 + 0.34 * k, -0.15), p(1.43 * a, 1.4, -0.15), 0.09, 0.13, blue, 19)
      }
    }
    beam(p(-1.95, 0.074), p(1.95, 0.074), 0.36, 0.069, blue, 19)
  } else if (9 === id) {
    for (let j = -6; j <= 1; j++) {
      m.quad(p(-1.95, 0.053, j), p(1.95, 0.053, j), p(1.95, 0.053, j + 1), p(-1.95, 0.053, j + 1), iron)
    }
    for (const a of [-1, 1]) {
      for (const d of [-5, -3, -1]) {
        beam(p(1.57 * a, 0.109, d), p(0, 0.109, d + 1), 0.47, 0.066, blue, 19)
      }
      beam(p(1.94 * a, 0.082, -6), p(1.94 * a, 0.082, 1.9), 0.12, 0.045, pink, 19)
    }
  } else {
    for (let j = -3; j < 3; j++) {
      m.quad(p(-2.55, 0.07, j), p(2.55, 0.07, j), p(2.55, 0.07, j + 1), p(-2.55, 0.07, j + 1), amber, 27, up, [
        -2.55,
        j,
        2.55,
        j + 1,
      ])
    }
    for (const a of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        beam(p(2.4 * a, 0.09, -5 - 1.4 * i), p(1.82 * a, 0.09, -5.6 - 1.4 * i), 0.19, 0.031, amber, 5)
      }
    }
  }
}

export function frontier(m, s, t, rng, rock, drum) {
  const id = t.id,
    u = s - t.start,
    w = width(s),
    lava = 7 === id,
    coastal = 6 === id
  const asphalt = C(lava ? 0x503637 : coastal ? 0x68808a : 0x453e65)
  const beam = m.beam.bind(m)
  m.quad(point(s, -w), point(s, w), point(s + 2, w), point(s + 2, -w), asphalt, 25, up, [-w, s, w, s + 2])
  for (const [d, x] of t.targets) {
    u <= d && d < u + 2 && marker(m, t.start + d, id, x)
  }
  for (const a of [-1, 1]) {
    const P = (x, y, d = 0) => point(s + d, x * a, y)
    const c = coastal ? chalk : lava ? amber : blue
    m.quad(P(6, 0), P(8.3, -0.16), P(8.3, -0.16, 2), P(6, 0, 2), coastal ? C(0xe6bc8d) : iron, 3, up)
    if (coastal || lava) {
      const y = coastal ? -3 : -1
      m.quad(P(8.3, -0.16), P(8.3, y, 0), P(8.3, y, 2), P(8.3, -0.16, 2), iron, 3)
      m.quad(P(8.3, y), P(38, y), P(38, y, 2), P(8.3, y, 2), c, lava ? 27 : 26, up, [0, s, 30, s + 2])
    }
    if (lava) {
      const h = 2 + 10 * rng(),
        x = 13 + 6 * rng()
      rock(P(x, -2), 1.5 + 2.5 * rng(), h, C(rng() < 0.5 ? 0x342636 : 0x502d3d))
      if (u % 6 === 0) {
        const h = 2 + 4 * rng()
        drum(m, P(8.8, -1), 1.27, 1.27, h, iron, 5, 0.72)
        drum(m, P(8.8, h - 1), 0.92, 0.92, 0.12, amber, 5, 1, 19)
        drum(m, P(8.8, h - 0.89), 0.92, 0.92, 0.27 * h, C(0x3d2a3a), 5, 0.81)
      }
    } else {
      coastal ? coast(m, s, a, rng, drum) : port(m, s, a, rng)
    }
    u % 4 === 0 && beam(P(6.31, 0), P(6.31, 0.98), 0.17, 0.16, iron)
    beam(P(6.31, 0.66), P(6.31, 0.66, 2), 0.21, 0.23, coastal ? (u % 8 < 4 ? chalk : scarlet) : iron)
    coastal || beam(P(6.27, 0.82), P(6.27, 0.82, 2), 0.07, 0.058, lava ? amber : a > 0 ? blue : pink, 19)
    if (road(s).k * a < -0.012 && u % 8 === 0) {
      beam(P(6.44, 0), P(6.44, 2.21), 0.15, 0.18, iron)
      for (const i of [-1, 1]) {
        beam(P(6.76, 1.85 + 0.45 * i), P(6.09, 1.85), 0.2, 0.19, c, 19)
      }
    }
  }
}
