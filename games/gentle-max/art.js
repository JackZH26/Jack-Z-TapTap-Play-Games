import { frontier, shrine } from './frontier.js'

export function sector(start, m = new Mesh()) {
  const leg = segment(start),
    area = leg.id,
    base = leg.start,
    rand = random(7267 * start + 95265),
    beam = m.beam.bind(m)
  function rock(p, r, h, color) {
    const n = 5 + Math.floor(3 * rand()),
      d = r * (0.63 + 0.65 * rand()),
      shrink = 0.41 + 0.48 * rand()
    const base = [],
      top = [],
      mid = add(p, [0.054 * r, 0.95 * h, 0])
    for (let i = 0; i < n; i++) {
      const a = (2 * i * PI) / n,
        x = cos(a) * r,
        z = sin(a) * d
      base.push(add(p, [x, -0.08, z]))
      top.push(add(p, [x * shrink + 0.083 * r, h * (0.68 + 0.49 * rand()), z * shrink]))
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      m.quad(base[i], top[i], top[j], base[j], color, 3, norm(sub(add(base[i], base[j]), mul(p, 2))))
      m.quad(top[j], top[i], mid, mid, mul(color, 1.12), 3, [0, 1, 0])
    }
  }
  function bush(p, w) {
    for (let i = 0; i < 6; i++) {
      const a = 2.4 * i,
        t = w * (0.35 + 0.68 * rand())
      const q = add(p, [cos(a) * w * 0.42, 0, sin(a) * w * 0.42])
      const c = tone(i % 2 ? 0x928042 : 0xb99442, 0.68 + 0.57 * rand())
      m.quad(
        q,
        add(q, [0.32 * t, t, 0]),
        add(q, [0.354 * t, t, 0.052 * t]),
        add(q, [0.29 * t, 0, 0.14 * t]),
        c,
        0,
        [0, 1, 0],
      )
      m.quad(
        q,
        add(q, [0, 0.86 * t, 0.32 * t]),
        add(q, [0.015 * t, 0.855 * t, 0.35 * t]),
        add(q, [0, 0, 0.25 * t]),
        c,
        0,
        [0, 1, 0],
      )
    }
  }
  function cactus(p, h) {
    const color = tone(0x60714a, 0.4 * rand() + 0.78)
    drum(m, p, 0.101 * h, 0.095 * h, h, color, 7, 0.79)
    for (const a of [-1, 1]) {
      const q = add(p, [a * h * 0.269, h * (0.3 + 0.24 * rand()), 0])
      beam(add(p, [0, 0.33 * h, 0]), q, 0.125 * h, 0.12 * h, color)
      drum(m, q, 0.072 * h, 0.073 * h, h * (0.2 + 0.27 * rand()), color, 6, 0.83)
    }
  }
  const rim = (s, a) =>
    width(s) +
    3.7 +
    0.7 * sin(0.24 * s + 2 * a) +
    0.75 * cos(0.317 * s) +
    (1 === a && s - base > 220 && s - base < 325 ? 0 : 2 + 1.8 * sin(0.057 * s))
  const edge = (s, a, i) => {
    const wave = 0.63 * sin(0.12 * s) + 0.7 * cos(0.085 * s + a)
    const x = rim(s, a) + [0, 0.34, 0.68, 1, 2, 1.9, 2.7, 4, 7][i]
    const y = [-0.26, -1.14, -1.4, -3.65, -4.1, -6.9, -7.35, -14, -41][i]
    return point(s, x * a, y + (i > 1 ? wave : 0))
  }
  const cliffs = [0xc86738, 0xef9855, 0x963d2e, 0xca5d39, 0xa34530, 0xdc7341, 0x81332e, 0x582634]
  for (let s = start; s < start + 32; s += 2) {
    const t = s + 2,
      a = width(s),
      b = width(t)
    if (area >= 6 && 8 !== area) {
      frontier(m, s, leg, rand, rock, drum)
    } else if (5 !== area) {
      if (area) {
        landscape(m, s, area, rand, rock, bush)
      } else {
        m.quad(
          point(s, -a),
          point(s, a),
          point(t, b),
          point(t, -b),
          C(tar(s) ? 0x554e50 : 0xcf8654),
          tar(s) ? 2 : 1,
          [0, 1, 0],
          [-1, s - base, 1, t - base],
        )
        for (const side of [-1, 1]) {
          const x = side * a,
            z = side * b
          m.quad(
            point(s, x),
            point(t, z),
            edge(t, side, 0),
            edge(s, side, 0),
            tone(0xb65932, 0.96 + 0.08 * rand()),
            3,
            [0, 1, 0],
          )
          for (let i = 0; i < 8; i++) {
            m.quad(
              edge(s, side, i),
              edge(t, side, i),
              edge(t, side, i + 1),
              edge(s, side, i + 1),
              tone(cliffs[i], 0.21 * rand() + 0.88),
              3,
              norm(mul([road(s).co, 0.24 * side, -road(s).si], side)),
            )
          }
          for (let j = 0; j < 6; j++) {
            const u = s + 2 * rand(),
              d = rand() ** 2 * 3.5 - 0.5,
              p = point(u, side * (a + d), -0.055 * Math.max(0, d))
            rand() < 0.37 && d > 0.23
              ? bush(p, 0.25 + 0.63 * rand())
              : rock(p, rand() ** 3 * 0.49 + 0.066, 0.33 * rand() + 0.056, tone(0xb45430, 0.74 + 0.7 * rand()))
          }
          rand() < 0.14 && cactus(point(s, side * (a + 2), -0.22), 1.25 + 3.1 * rand())
          if (rand() < 0.23 && !(s - base >= 220 && s - base <= 325 && 1 === side)) {
            const size = 1.1 + 2.05 * rand()
            rock(
              point(s, side * (a + size + 1), -0.6),
              size,
              3.9 * rand() + 0.8,
              tone(0xb45434, 0.76 + 0.36 * rand()),
            )
          }
          if (s % 8 === 0) {
            const p = point(s, side * (a + 0.24))
            beam(p, add(p, [0, 1, 0]), 0.16, 0.16, ink)
            beam(add(p, [0, 0.74, 0]), add(p, [0, 1.05, 0]), 0.19, 0.19, white)
            if (
              (s - base > 222 && s - base < 325 && 1 === side) ||
              (s - base >= 460 && s - base < 530 && -1 === side)
            ) {
              const at = (x, y) => point(s + x, side * (a + 0.25), y)
              beam(p, at(0, 2.1), 0.12, 0.12, iron)
              m.quad(at(-0.8, 1.18), at(0.8, 1.18), at(0.8, 2.24), at(-0.8, 2.24), ink)
              for (const i of [-1, 1]) {
                beam(
                  point(s + 0.22, side * (a + 0.16), 1.71),
                  point(s - 0.28, side * (a + 0.16), 1.71 + 0.48 * i),
                  0.21,
                  0.18,
                  gold,
                  5,
                )
              }
            }
          }
          if ((s - base >= 408 && s - base <= 434) || (s - base > 85 && s - base < 125)) {
            const d = s % 8 < 4 ? white : red
            beam(point(s, x, 0.34), point(t, z, 0.34), 0.44, 0.7, d)
          }
        }
      }
    } else {
      viaduct(m, s)
    }
  }
  function gantry(s, end) {
    const w = 7.3,
      h = end ? 6.8 : 7.64
    const P = (x, y, d = 0) => point(s + d, x, y)
    for (const a of [-1, 1]) {
      for (const j of [-1, 1]) {
        beam(P(w * a, 0, j), P(w * a, h, j), 0.39, 0.43, iron)
      }
      for (let i = 0; i < h - 1; i += 1.4) {
        beam(P(w * a, i, -1), P(w * a, i + 1.38, 1), 0.24, 0.24, rust)
      }
      for (const i of [-1, 1]) {
        drum(m, P(w * a, 0.05, i), 0.57, 0.57, 0.84, gold, 8)
      }
      beam(P(w * a, h), P(w * a, h + 2), 0.14, 0.14, iron)
      m.quad(P(w * a, h + 2), P(w * a, h + 1.22), P(w * a, h + 0.67, -2.6), P(w * a, h + 1.45, -2.6), red, 6)
      for (const j of [-1, 0, 1]) {
        m.box(...P(7.74 * a, 1.2 + 0.73 * j, -1.32), 0.23, 0.33, 0.3, gold, 5)
      }
    }
    for (const j of [-1, 1]) {
      beam(P(-w, h, j), P(w, h, j), 0.36, 0.45, iron)
      beam(P(-w, h - 1.2, j), P(w, h - 1.2, j), 0.25, 0.24, rust)
      for (let x = -7; x < 7; x += 1) {
        beam(P(x, h - (x % 2 ? 1.2 : 0), j), P(x + 1, h - (x % 2 ? 0 : 1.2), j), 0.123, 0.157, iron)
      }
    }
    for (let x = -7; x < 7; x++) {
      beam(P(x, h - 0.51), P(x + 1, h - 0.51), 2, 1.08, x % 2 ? ink : end ? white : rust)
    }
    if (end) {
      for (let i = -8; i < 8; i++) {
        for (let j = 0; j < 2; j++) {
          beam(
            P(0.71 * i, 0.028, 0.7 * -j),
            P(0.71 * (i + 1), 0.028, 0.7 * -j),
            0.707,
            0.032,
            (i + j) % 2 ? ink : white,
          )
        }
      }
    }
  }
  for (const s of [18, ...gates, length]) {
    s >= start && s < start + 32 && gantry(s, s === length)
  }
  if (0 !== area) {
    return m
  }
  for (const d of [36, 101, 176, 239, 259, 290, 319, 380, 405, 489, 518]) {
    const s = d + base
    if (s < start || s >= start + 32) {
      continue
    }
    const a = s % 2 ? -1 : 1
    const P = (x, y, z = 0) => point(s + z, a * (width(s) + 2.28 + x), y)
    beam(P(0, -0.54), P(0, 4.5), 0.105, 0.105, iron)
    const color = s % 3 === 0 ? white : red
    for (let j = 0; j < 4; j++) {
      const d = 0.85 * j
      m.quad(
        P(0, 4.5, -d),
        P(0, 3.7 + 0.162 * d, -d),
        P(0, 3.84 + 0.162 * d, -d - 0.85),
        P(0, 4.5, -d - 0.85),
        color,
        6,
      )
    }
    for (let j = 0; j < 2; j++) {
      const p = P(-0.74, 0.04, 0.83 * j)
      drum(m, p, 0.414, 0.414, 1.1, rust, 9, 1)
      for (const h of [0.2, 0.88]) {
        drum(m, add(p, [0, h, 0]), 0.439, 0.439, 0.107, iron, 9, 1)
      }
    }
  }
  for (const d of [-8, 52, 142, 209, 274, 346, 432, 480, 504]) {
    const s = d + base
    if (s < start || s >= start + 32) {
      continue
    }
    const side = 274 === d || 504 === d ? -1 : s % 4 === 0 ? 1 : -1
    const P = (x, y, z = 0) => point(s + z, side * (width(s) + 6 + x), y)
    if (s % 4 || 274 === d) {
      const h = 274 === d ? 12 : 9
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          const q = (i, j, f) => P(i * (2.4 - 1.82 * f), f * (h + 6) - 6, j * (2.4 - 1.82 * f))
          beam(q(a, b, 0), q(a, b, 1), 0.24, 0.24, iron)
          for (let i = 0; i < 6; i++) {
            const f = i / 6,
              t = (i + 1) / 6
            beam(q(a, b, f), q(-a, b, t), 0.108, 0.115, rust)
            beam(q(a, b, f), q(a, -b, t), 0.113, 0.104, iron)
            1 === a && beam(q(a, b, f), q(-a, b, f), 0.132, 0.132, iron)
          }
        }
      }
      m.box(...P(0, h), 2.4, 0.45, 2.4, iron)
      m.box(...P(0, h + 0.46), 0.5, 0.6, 0.5, red, 5)
    } else {
      for (const j of [-2, 2]) {
        const h = 5 + 0.74 * j
        drum(m, P(0, -6, j), 1.89, 1.89, h + 6, rust, 12, 1)
        for (let i = -2; i < h; i += 1.6) {
          drum(m, P(0, i, j), 1.96, 1.96, 0.13, iron, 12, 1)
        }
        drum(m, P(0, h, j), 1.99, 1.99, 0.81, iron, 12, 0.48)
        drum(m, P(0, h + 0.74, j), 0.41, 0.41, 3.5, iron, 8, 1)
        drum(m, P(0, h + 4.12, j), 0.4, 0.4, 0.16, gold, 8, 1, 5)
        beam(P(-1.7, h - 0.32, j), P(-3, h - 0.32, j), 0.42, 0.42, ink)
        beam(P(-3, h - 0.32, j), P(-3, -1, j), 0.42, 0.42, ink)
      }
    }
  }
  if (start % 64 === 0 && start - base < 512) {
    const s = start + 11,
      a = -1,
      at = (x, y, z = 0) => point(s + z, a * (width(s) + 3 + x), y)
    beam(at(0, -0.38), at(0, 8.1), 0.21, 0.21, iron)
    beam(at(-1.57, 7.46), at(1.57, 7.46), 0.174, 0.23, iron)
    for (const j of [-1, 0, 1]) {
      const u = at(1.16 * j, 7.8)
      point(s + 64, a * (width(s + 64) + 3 + 1.16 * j), 7.8)
      let last = u
      for (let k = 1; k <= 12; k++) {
        const t = k / 12,
          b = s + 64 * t,
          q = point(b, a * (width(b) + 3 + 1.16 * j), 7.8 - 2.1 * sin(t * PI))
        beam(last, q, 0.048, 0.048, ink)
        last = q
      }
    }
  }
  return m
}

export function distant() {
  const m = new Mesh(),
    rand = random(19834)
  for (let j = 0; j < 320; j++) {
    const s = 690 * rand(),
      a = rand() > 0.5 ? 1 : -1
    const p = point(s, a * (51 + 153 * rand()), -53)
    const w = 8 + 16 * rand(),
      h = 11 + 22 * rand()
    if (!(Math.abs(road(s).k) > 0.012 && a < 0)) {
      drum(m, p, w, w, h, C(0x6a3341), 7, 0.78)
      drum(m, add(p, [0, h - 0.1, 0]), 0.8 * w, 0.8 * w, 1.6, C(0xa44936), 7, 0.94)
      rand() < 0.44 && drum(m, add(p, [0, h, 0]), 0.57 * w, 0.57 * w, 4 + 9 * rand(), C(0x934034), 6, 0.72)
    }
  }
  return m
}

import { viaduct } from './viaduct.js'

import { Mesh, rgb as C, add, mul, norm, cross, sub } from './mesh.js'

import {
  segment,
  random,
  zone,
  fork,
  length,
  gates,
  clamp,
  smooth,
  road,
  point,
  width,
  height,
  tar,
} from './course.js'

const { sin, cos, PI } = Math

const ink = C(0x241e2a),
  iron = C(0x57434a),
  rust = C(0x9c4534),
  white = C(0xfff0bf),
  red = C(0xf63e20),
  gold = C(0xffb833)

const tone = (c, f) => mul(C(c), f)

export function basis(yaw, pitch = 0, roll = 0) {
  const z = [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)],
    x = [cos(yaw), 0, -sin(yaw)],
    y = cross(z, x)
  return [...add(mul(x, cos(roll)), mul(y, sin(roll))), ...add(mul(y, cos(roll)), mul(x, -sin(roll))), ...z]
}

export const transform = (p, m, [x, y, z]) => [0, 1, 2].map((i) => p[i] + x * m[i] + y * m[i + 3] + z * m[i + 6])

function drum(m, o, rx, rz, h, c, n = 8, ratio = 0.86, mat = 0, side = !1) {
  const ring = (i, top) => {
    const a = (i * PI * 2) / n,
      f = top ? ratio : 1
    const p = [rx * cos(a) * f, top ? h : 0, rz * sin(a) * f]
    return add(o, side ? [p[1], p[0], p[2]] : p)
  }
  const center = add(o, side ? [h, 0, 0] : [0, h, 0])
  for (let i = 0; i < n; i++) {
    const a = ring(i, 0),
      b = ring(i + 1, 0),
      d = ring(i, 1),
      e = ring(i + 1, 1)
    m.quad(a, d, e, b, c, mat, norm(sub(add(a, b), mul(o, 2))))
    m.quad(center, d, e, center, c, mat, side ? [Math.sign(h), 0, 0] : [0, 1, 0])
  }
}

export function canister() {
  const m = new Mesh(),
    cyan = C(0x1deaff),
    ice = C(0xceffff),
    navy = C(0x11264e),
    cap = C(0xff9a1d)
  const band = (y, r, h, c, k = 0, ratio = 1) => drum(m, [0, y, 0], r, r, h, c, 14, ratio, k)
  band(0, 0.39, 0.11, navy, 0, 1.16)
  band(0.11, 0.46, 0.12, cyan, 19)
  band(0.23, 0.44, 0.99, C(0x1267bc))
  band(1.22, 0.46, 0.11, cyan, 19)
  band(1.33, 0.44, 0.19, C(0x80cdf4), 0, 0.54)
  band(1.52, 0.18, 0.15, navy)
  band(1.67, 0.25, 0.13, cap, 19)
  m.box(0, 1.62, 0, 0.66, 0.078, 0.12, ink)
  for (const a of [-1, 1]) {
    m.box(0.35 * a, 0.72, -0.286, 0.052, 0.95, 0.055, cyan, 19)
    m.box(0.234 * a, 1.76, 0, 0.054, 0.18, 0.14, cap, 19)
  }
  const p = (x, y) => [x, y, -0.46]
  m.box(0, 0.733, -0.412, 0.56, 0.814, 0.074, navy)
  m.quad(p(-0.024, 1.08), p(0.196, 1.08), p(-0.038, 0.73), p(-0.219, 0.67), ice, 19)
  m.quad(p(-0.219, 0.67), p(0.21, 0.79), p(-0.14, 0.37), p(-0.055, 0.67), ice, 19)
  return m
}

export function wheel() {
  const m = new Mesh()
  for (const a of [-1, 1]) {
    drum(m, [0, 0, 0], 0.475, 0.475, 0.24 * a, C(0x231f28), 16, 0.96, 0, !0)
    drum(m, [0.235 * a, 0, 0], 0.294, 0.294, 0.02 * a, iron, 12, 0.98, 0, !0)
    drum(m, [0.258 * a, 0, 0], 0.209, 0.209, 0.026 * a, ink, 10, 0.96, 0, !0)
    drum(m, [0.289 * a, 0, 0], 0.109, 0.109, 0.03 * a, rust, 7, 0.96, 0, !0)
    for (let i = 0; i < 10; i++) {
      m.box(0.244 * a, 0.385 * cos(0.628 * i), 0.385 * sin(0.628 * i), 0.025, 0.08, 0.068, C(0x40333a))
    }
  }
  return m
}

export function vehicle(type, paintColor) {
  const m = new Mesh(),
    box = m.box.bind(m),
    beam = m.beam.bind(m)
  const paint = [C(0xffbf40), C(0xb43e23), C(0x459daa)][type],
    glass = C(0x26303a)
  if (1 === type) {
    box(0, 0.61, 0, 2.4, 0.47, 7.3, ink)
    box(0, 1.4, 2.1, 2.65, 1.3, 2.9, paint)
    box(0, 2.32, 1.83, 2.55, 0.76, 2.15, glass, 4)
    box(0, 2.81, 1.8, 2.77, 0.23, 2.46, rust)
    box(0, 1.2, 3.58, 1.4, 0.84, 0.14, iron)
    for (let z = -3.4; z < 0.5; z += 0.5) {
      box(0, 1.02, z, 2.71, 0.22, 0.45, iron)
    }
    for (let i = -1; i <= 1; i++) {
      for (const z of [-2.84, -1.65, -0.46]) {
        drum(m, [0.79 * i, 1.06, z], 0.405, 0.405, 1.28, i ? rust : ink, 10, 1)
        for (const y of [1.21, 2.19]) {
          drum(m, [0.79 * i, y, z], 0.425, 0.425, 0.08, iron, 10, 1)
        }
      }
    }
    for (const a of [-1, 1]) {
      for (const z of [0.85, 2.76]) {
        box(1.24 * a, 2.45, z, 0.14, 0.9, 0.13, paint)
      }
      box(1.31 * a, 1.52, -1.54, 0.16, 1.1, 4.2, rust)
      for (const z of [-3.44, -2, -0.4]) {
        box(1.41 * a, 1.58, z, 0.09, 1.24, 0.14, iron)
      }
      drum(m, [1.08 * a, 0.64, 0.31], 0.16, 0.16, 2.98, iron, 7, 0.85)
      box(0.89 * a, 1.12, 3.6, 0.46, 0.24, 0.16, white, 5)
      box(0.97 * a, 0.88, -3.64, 0.48, 0.16, 0.12, red, 5)
    }
    box(0, 0.68, 3.78, 2.94, 0.34, 0.23, iron)
    for (let j = -3; j <= 3; j++) {
      box(0.18 * j, 1.19, 3.69, 0.055, 0.83, 0.08, ink)
    }
    return m
  }
  if (0 === type) {
    return interceptor(paintColor)
  }
  const layers = [
    [-2.45, 1.02, 1.07],
    [-2.13, 1.16, 1.2],
    [-1.18, 1.2, 1.22],
    [0.74, 1.13, 1.24],
    [1.75, 1.15, 1.15],
    [2.44, 1.02, 0.96],
  ]
  box(0, 0.57, 0, 2.05, 0.39, 4.42, ink)
  for (let i = 1; i < layers.length; i++) {
    const [z, w, h] = layers[i - 1],
      [Z, W, H] = layers[i]
    m.quad([-w, h, z], [-W, H, Z], [W, H, Z], [w, h, z], paint, 4)
    for (const a of [-1, 1]) {
      m.quad([a * w, 0.65, z], [a * w, h, z], [a * W, H, Z], [a * W, 0.65, Z], paint, 4, [a, 0, 0])
      beam([a * w, h, z], [a * W, H, Z], 0.065, 0.065, iron)
    }
  }
  box(0, 1.806, -0.27, 1.85, 0.14, 1.62, type ? paint : white, 4)
  box(-0.36, 1.882, -0.27, 0.32, 0.015, 1.6, type ? gold : rust)
  box(-0.62, 1.886, -0.27, 0.063, 0.015, 1.61, ink)
  for (const a of [-1, 1]) {
    const b = [1.065 * a, 1.18, -1.82],
      d = [0.9 * a, 1.79, -1.04],
      e = [0.9 * a, 1.79, 0.49],
      f = [1.07 * a, 1.21, 1.035]
    m.quad(b, d, e, f, glass, 4, [a, 0.28, 0])
    beam(d, b, 0.22, 0.13, paint)
    beam(f, e, 0.108, 0.12, paint)
    beam([1.08 * a, 1.15, -0.55], [0.906 * a, 1.79, -0.55], 0.085, 0.12, iron)
    box(1.15 * a, 0.77, -0.075, 0.06, 0.24, 1.93, iron)
    box(1.205 * a, 1.3, 0.4, 0.24, 0.15, 0.29, ink)
    for (const z of [-1.57, 1.54]) {
      box(1.08 * a, 1.04, z, 0.444, 0.17, 1.26, ink)
    }
    box(0.762 * a, 0.89, -2.48, 0.56, 0.155, 0.09, C(0xff2509), 5)
    box(0.82 * a, 0.85, 2.465, 0.394, 0.167, 0.079, white, 5)
    beam([0.53 * a, 0.62, -1.57], [0.91 * a, 0.59, -2.73], 0.17, 0.17, iron)
    box(0.94 * a, 1.242, -2.23, 0.09, 0.36, 0.1, ink)
    const z = a < 0 ? -1.8 : 1.04,
      Z = a < 0 ? -1.04 : 0.5
    m.quad([-1, 1.2, z], [-0.91, 1.8, Z], [0.91, 1.8, Z], [1, 1.2, z], glass, 4, [0, 0.76, 0.65 * a])
  }
  for (let i = 0; i < 4; i++) {
    box(0, 1.33 + 0.12 * i, 0.16 * i - 1.68, 1.87, 0.066, 0.1, ink)
  }
  box(0, 0.78, -2.41, 2.05, 0.57, 0.14, ink)
  box(0, 0.621, -2.531, 2.2, 0.132, 0.122, iron)
  box(0, 0.78, 2.4, 2.047, 0.382, 0.119, ink)
  box(0, 0.585, 2.5, 2.33, 0.149, 0.165, iron)
  box(0, 1.406, -2.24, 2.48, 0.094, 0.306, ink)
  box(0, 1.24, 1.514, 0.83, 0.218, 0.85, iron)
  box(0, 1.39, 1.73, 0.68, 0.168, 0.52, ink)
  for (let i = -1; i <= 1; i++) {
    box(0.197 * i, 1.4, 2, 0.135, 0.11, 0.08, rust)
  }
  0 === type && beam([1, 1, -2.1], [1.12, 2.32, -2.36], 0.035, 0.035, iron)
  for (const a of [-1, 1]) {
    beam([0.89 * a, 1.3, -1.75], [0.87 * a, 1.9, -0.95], 0.082, 0.075, iron)
    beam([0.88 * a, 1.9, -0.95], [0.85 * a, 1.9, 0.36], 0.063, 0.069, iron)
    beam([0.83 * a, 0.75, -2.56], [1.14 * a, 1.25, -2.32], 0.082, 0.085, iron)
    for (let i = 0; i < 4; i++) {
      box(0.679 * a, 1.222 - 0.014 * i, 1.17 + 0.17 * i, 0.255, 0.06, 0.064, ink)
    }
  }
  if (0 === type) {
    for (let i = 0; i < 5; i++) {
      m.quad(
        [1.12, 2.32, -2.36 - 0.39 * i],
        [1.12, 2.32, -2.75 - 0.39 * i],
        [1.39, 2.16, -2.75 - 0.39 * i],
        [1.39, 2.16, -2.36 - 0.39 * i],
        red,
        6,
      )
    }
  }
  return m
}

const blossom = [0xff97b3, 0xffb8c9, 0xf475a0, 0xffd6d8, 0xdf5685]

const leafTones = [0x9d1917, 0xf55314, 0xff9220, 0xd72412, 0xbf3416]

function canopy(m, p, w, h, col, rng) {
  const ring = [],
    top = add(p, [0, h, 0]),
    bottom = add(p, [0, 0.47 * -h, 0])
  for (let i = 0; i < 7; i++) {
    const a = (2 * i * PI) / 7,
      r = w * (0.75 + 0.34 * rng())
    ring.push(add(p, [cos(a) * r, h * (0.46 * rng() - 0.14), sin(a) * r]))
  }
  for (let i = 0; i < 7; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 7]
    const normal = norm(sub(add(a, b), mul(p, 2)))
    m.quad(a, top, b, b, mul(col, 0.8 + 0.31 * rng()), 3, norm(add(normal, [0, 1, 0])))
    m.quad(a, b, bottom, bottom, mul(col, 0.73), 3, normal)
  }
}

function tree(m, p, h, type, rng) {
  const snow = 4 === type,
    maple = 3 === type || 8 === type
  const wood = C(snow ? 0x45495f : 0x49333a)
  drum(m, p, 0.052 * h, 0.051 * h, 0.82 * h, wood, 6, 0.61)
  if (snow) {
    for (let j = 0; j < 4; j++) {
      const r = h * (0.279 - 0.046 * j)
      const q = add(p, [0, h * (0.146 + 0.188 * j), 0])
      drum(m, q, r, r, 0.365 * h, C(0x2b5163), 8, 0.035)
      drum(m, add(q, [0, 0.054 * h, 0]), 0.93 * r, 0.93 * r, 0.337 * h, C(0xe8f7ff), 8, 0.06, 11)
    }
  } else {
    const count = maple ? 9 : 6
    const c = maple
      ? (8 === type ? blossom : leafTones)[Math.floor(5 * rng())]
      : rng() < 0.5
        ? 0x446538
        : 0x739040
    for (let i = 0; i < count; i++) {
      const angle = 2.39 * i,
        d = 0 === i ? 0 : h * (0.15 + 0.15 * rng())
      const q = add(p, [cos(angle) * d, h * (0 === i ? 0.91 : 0.52 + 0.29 * rng()), sin(angle) * d])
      m.beam(add(p, [0, 0.309 * h, 0]), q, 0.047 * h, 0.04 * h, wood)
      canopy(m, q, h * (0.21 + 0.09 * rng()), 0.186 * h, tone(c, 0.96 + 0.33 * rng()), rng)
    }
  }
}

function landscape(m, s, id, rng, rock, bush) {
  const t = s + 2,
    a = width(s),
    b = width(t),
    sand = 1 === id,
    mud = 2 === id,
    maple = 3 === id || 8 === id,
    snow = 4 === id
  const earth = [0, 0xf2ad52, 0x785137, 0x694344, 0xe2f0fd]
  8 === id && (earth[8] = 0x694058)
  const verge = [0, 0xf4b458, 0x69733e, 0xb24719, 0xf1f6ff]
  8 === id && (verge[8] = 0xb95c89)
  const f = fork(s)?.f || 0,
    ft = fork(t)?.f || 0
  m.quad(
    point(s, -a),
    point(s, a),
    point(t, b),
    point(t, -b),
    C(earth[id]),
    8 === id ? 25 : 7 + id,
    [0, 1, 0],
    [-a, s, b, t],
  )
  if (f || ft) {
    const x = 2.34 * f,
      y = 2.34 * ft
    m.quad(
      point(s, -x, 0.12),
      point(s, x, 0.12),
      point(t, y, 0.12),
      point(t, -y, 0.12),
      C(verge[id]),
      3,
      [0, 1, 0],
    )
    if (f > 0.49 && s % 4 === 0) {
      drum(m, point(s), 0.38, 0.38, 1.04, ink, 7, 0.89)
      drum(m, point(s, 0, 0.73), 0.37, 0.37, 0.22, gold, 7, 1, 5)
      f > 0.9 && s % 12 === 0 && rock(point(s), 1.45, 1.78, C(sand ? 0xba6632 : 0x744039))
    }
  }
  for (const side of [-1, 1]) {
    function ground(u, i) {
      const d = [0, 1.46, 4, 8, 13, 18][i]
      const wave = sin(0.076 * u + 1.9 * side + 0.93 * i) + 0.65 * sin(0.163 * u + i)
      const elev = sand
        ? [0, 0.14, 0.63, 1.4, 2.9, 3.1]
        : mud
          ? [0, 0.15, 0.19, -0.29, -1, -1.7]
          : snow
            ? [0, 0.62, 1.05, 1.9, 3.7, 5]
            : [0, 0.24, 0.36, 0.7, 1.63, 2]
      const y = elev[i] + wave * [0, 0.08, 0.25, 0.54, 1.11, 1.8][i] * (mud ? 0.3 : 1)
      return point(u, (width(u) + d) * side, y)
    }
    for (let i = 0; i < 5; i++) {
      const p = ground(s, i),
        q = ground(t, i),
        r = ground(t, i + 1),
        v = ground(s, i + 1)
      const n = norm(mul(cross(sub(q, p), sub(v, p)), side))
      m.quad(p, q, r, v, tone(verge[id], 0.98 + 0.037 * rng()), snow ? 12 : 3, n)
    }
    const outside = road(s).k * side < -0.012
    if (s % 8 === 0 && (outside || s % 24 === 0)) {
      const p = point(s, (a + 0.42) * side)
      m.beam(p, add(p, [0, 1.23, 0]), 0.14, 0.14, ink)
      m.beam(add(p, [0, 0.88, 0]), add(p, [0, 1.22, 0]), 0.17, 0.17, snow ? red : white)
      if (outside) {
        const at = (d, y, z) => point(s + z, (a + d) * side, y)
        m.beam(p, at(0.42, 2.13, 0), 0.112, 0.127, iron)
        m.quad(at(-0.4, 1.34, 0), at(1.24, 1.34, 0), at(1.24, 2.43, 0), at(-0.4, 2.43, 0), ink)
        for (const j of [-1, 1]) {
          m.beam(at(0.07, 1.87, -0.08), at(0.68, 1.87 + 0.41 * j, -0.08), 0.18, 0.16, gold, 5)
        }
      }
    }
    if (sand) {
      rng() < 0.28 && rock(ground(s, 2), 0.42 + rng(), 0.46 + 1.9 * rng(), C(0xbb6a30))
      rng() < 0.33 && bush(ground(s, 1), 0.5 + 0.6 * rng())
      if (s % 40 === 0) {
        const q = ground(s, 4),
          h = 7 + 7 * rng()
        drum(m, add(q, [0, -2, 0]), 2.7, 2.7, h, C(0xc3632d), 7, 0.83, 3)
        drum(m, add(q, [0, h - 2, 0]), 2.3, 2.3, 1, C(0xe99d4b), 7, 0.91, 3)
        s % 80 === 0 && drum(m, add(q, [0, h - 1, 0]), 1.82, 1.79, 4.4, C(0xac5630), 7, 0.79, 3)
      }
    } else {
      if (rng() < (snow ? 0.59 : 0.43)) {
        const p = ground(s, rng() < 0.53 ? 3 : 4)
        tree(m, add(p, [0, -0.62, 0]), (snow ? 6.8 : 5.94) + 6 * rng(), id, rng)
      }
      snow && rng() < 0.5 && rock(ground(s, 2), 1.2 + rng(), 0.9 + rng(), C(0xb7d3ed))
      if (mud) {
        for (let j = 0; j < 3; j++) {
          const p = point(s + 1.9 * rng(), side * (a + 0.6 + 4 * rng()), 0.05)
          bush(p, 0.7 + 1.23 * rng())
          m.beam(p, add(p, [0.18 * rng(), 1.2 + rng(), 0.14]), 0.056, 0.059, C(0xb29547))
        }
        rng() < 0.28 && rock(ground(s, 2), 0.35 + rng(), 0.47 + rng(), C(0x484734))
      }
      if (maple) {
        8 === id && shrine(m, s, side, a, drum)
        for (let i = 0; i < 22; i++) {
          const d = rng() ** 1.58 * (a + 1),
            p = point(s + 2 * rng(), side * (a + 0.29 - d), 0.044),
            r = 0.116 + 0.23 * rng()
          const c = C((8 === id ? blossom : leafTones)[Math.floor(5 * rng())])
          m.quad(
            add(p, [-r, 0, 0.03]),
            add(p, [0.03, 0.044, r]),
            add(p, [r, 0, 0.042]),
            add(p, [-0.055, 0.02, -r]),
            c,
            15,
            [0, 1, 0],
          )
        }
        const fall = random(478301 + 199 * s + 683 * side)
        const pile = sin(0.16 * s + side) + 0.53 * cos(0.49 * s)
        const count = 30 + Math.round(11 * pile)
        for (let i = 0; i < count; i++) {
          const station = s + 2 * fall(),
            swirl = 0.77 * sin(0.37 * station + side) + 0.31 * cos(0.151 * station)
          const x = i % 3 === 0 ? fall() * a : a - 0.94 + swirl + 2.16 * (fall() + fall() - 1)
          const p = point(station, side * x, 0.05 + 0.042 * fall() + 0.102 * Math.max(0, x - a))
          const c = C((8 === id ? blossom : leafTones)[Math.floor(5 * fall())]),
            r = 0.113 + 0.193 * fall()
          const angle = 6.28 * fall(),
            u = cos(angle) * r,
            v = sin(angle) * r
          m.quad(
            add(p, [-u, 0, v]),
            add(p, [v, 0.021, u]),
            add(p, [u, 0.009, -v]),
            add(p, [-v, 0.079 * fall(), -u]),
            c,
            15,
            [0, 1, 0],
          )
        }
      }
    }
  }
}

function interceptor(paintColor = 16406548) {
  const m = new Mesh(),
    box = m.box.bind(m),
    beam = m.beam.bind(m)
  const black = C(0x20202a),
    titanium = C(0x787479),
    copper = C(paintColor),
    cream = C(0xffefc2),
    glass = C(0x1a2636),
    led = C(0xff1705)
  const cuts = [
    [-2.56, 1.12, 1.09],
    [-2.08, 1.22, 1.23],
    [-1.53, 1.23, 1.24],
    [-0.61, 1.07, 1.16],
    [0.74, 1.06, 1.14],
    [1.57, 1.17, 1.11],
    [2.47, 1.04, 0.94],
  ]
  box(0, 0.535, 0, 2.02, 0.41, 4.66, ink)
  for (let i = 1; i < cuts.length; i++) {
    const [z, w, h] = cuts[i - 1],
      [Z, W, H] = cuts[i]
    m.quad([-w, h, z], [-W, H, Z], [W, H, Z], [w, h, z], copper, 4)
    for (const a of [-1, 1]) {
      m.quad([a * w, 0.63, z], [a * w, h, z], [a * W, H, Z], [a * W, 0.63, Z], black, 4, [a, 0, 0])
      beam([a * w, h, z], [a * W, H, Z], 0.115, 0.085, copper, 4)
    }
  }
  for (const a of [-1, 1]) {
    const A = [1.02 * a, 1.14, -1.91],
      B = [0.827 * a, 1.746, -0.782],
      D = [0.78 * a, 1.716, 0.35],
      E = [1.02 * a, 1.11, 1.18]
    m.quad(A, B, D, E, glass, 4, [a, 0.29, 0])
    beam(A, B, 0.145, 0.14, copper)
    beam(B, D, 0.071, 0.083, cream)
    beam(D, E, 0.082, 0.09, iron)
    beam([0.988 * a, 1.11, -0.64], [0.8 * a, 1.73, -0.56], 0.096, 0.1, black)
    box(1.14 * a, 1.21, 0.55, 0.26, 0.123, 0.23, copper)
    box(1.1 * a, 0.55, 0, 0.12, 0.126, 1.99, iron)
    for (const z of [-1.57, 1.54]) {
      const w = z < 0 ? 1.19 : 1.115
      const arc = [
        [-0.74, 0.69],
        [-0.52, 1.092],
        [-0.27, 1.19],
        [0.37, 1.18],
        [0.62, 1.03],
        [0.76, 0.72],
      ]
      for (let i = 0; i < arc.length - 1; i++) {
        const [p, h] = arc[i],
          [q, H] = arc[i + 1]
        beam([a * w, h, z + p], [a * w, H, z + q], 0.416, 0.131, black)
        beam([a * (w + 0.2), h, z + p], [a * (w + 0.2), H, z + q], 0.058, 0.082, copper)
      }
    }
    for (let i = 0; i < 3; i++) {
      beam([1.13 * a, 0.94, 0.44 - 0.235 * i], [1.17 * a, 0.7, 0.19 - 0.235 * i], 0.075, 0.073, titanium)
      beam([1.21 * a, 0.54, 0.16 * i - 0.5], [1.28 * a, 0.42, 0.16 * i - 1.01], 0.117, 0.106, iron)
    }
    const z = a < 0 ? -1.95 : 1.2,
      Z = a < 0 ? -0.8 : 0.35
    m.quad([-1, 1.14, z], [-0.81, 1.73, Z], [0.81, 1.73, Z], [1, 1.14, z], glass, 4, [0, 0.73, 0.67 * a])
    beam([0.52 * a, 0.426, -2.09], [0.94 * a, 0.52, -2.78], 0.204, 0.186, titanium)
    box(0.94 * a, 0.52, -2.78, 0.149, 0.138, 0.032, ink)
    beam([1.1 * a, 0.61, -2.52], [1.23 * a, 1.16, -2.12], 0.117, 0.117, titanium)
    beam([0.82 * a, 1.12, -2.15], [0.89 * a, 1.46, -2.44], 0.082, 0.115, iron)
    box(1.29 * a, 1.44, -2.38, 0.078, 0.284, 0.55, copper)
  }
  box(0, 1.742, -0.208, 1.69, 0.094, 1.23, cream, 4)
  for (let i = 0; i < 3; i++) {
    beam([0.31 * i - 0.68, 1.807, -0.784], [0.31 * i - 0.18, 1.807, 0.35], 0.142, 0.019, 0 === i ? copper : ink)
  }
  for (let i = 0; i < 5; i++) {
    box(0, 1.285 + 0.1 * i, 0.207 * i - 1.82, 1.85 - 0.047 * i, 0.053, 0.181, black)
  }
  box(0, 1.46, -2.41, 2.66, 0.088, 0.39, black)
  box(0, 1.47, -2.608, 2.63, 0.047, 0.045, cream)
  box(0, 0.813, -2.493, 2.32, 0.586, 0.168, ink)
  box(0, 0.947, -2.59, 2.17, 0.064, 0.042, led, 18)
  box(0, 1.467, -2.639, 0.73, 0.054, 0.043, led, 22)
  box(0, 0.64, -2.616, 0.55, 0.188, 0.043, cream)
  for (const a of [-1, 1]) {
    beam([0.174 * a, 0.696, -2.643], [0.074 * a, 0.586, -2.643], 0.044, 0.042, black)
  }
  for (let i = -4; i <= 4; i++) {
    box(0.207 * i, 0.423, -2.51, 0.047, 0.222, 0.259, iron)
  }
  for (const a of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      beam([a * (0.53 + 0.204 * j), 0.78, -2.603], [a * (0.61 + 0.204 * j), 1.036, -2.603], 0.116, 0.078, led, 18)
    }
    box(0.744 * a, 0.869, 2.44, 0.44, 0.144, 0.109, white, 5)
    for (let i = 0; i < 5; i++) {
      box(0.84 * a, 1.158 - 0.015 * i, 1.26 + 0.166 * i, 0.312, 0.048, 0.078, ink)
    }
  }
  box(0, 0.683, 2.407, 2.14, 0.479, 0.142, black)
  box(0, 0.442, 2.433, 2.42, 0.131, 0.35, titanium)
  box(0, 1.23, 1.498, 0.841, 0.31, 0.85, black)
  box(0, 1.414, 1.733, 0.96, 0.254, 0.536, black)
  for (let i = -2; i <= 2; i++) {
    box(0.182 * i, 1.552, 1.729, 0.072, 0.044, 0.459, titanium)
  }
  for (let i = -1; i <= 1; i++) {
    box(0.291 * i, 1.411, 2.019, 0.224, 0.171, 0.067, ink)
  }
  beam([1.13, 1.12, -2.05], [1.19, 2.24, -2.35], 0.042, 0.04, iron)
  for (let i = 0; i < 6; i++) {
    m.quad(
      [1.19, 2.24, -2.35 - 0.31 * i],
      [1.19, 2.24, -2.66 - 0.31 * i],
      [1.43, 2.03, -2.66 - 0.31 * i],
      [1.43, 2.03, -2.35 - 0.31 * i],
      red,
      6,
    )
  }
  return m
}
