import * as T from 'three'
import {
  landscape,
  oakOnly,
  V,
  C,
  pi,
  tau,
  sin,
  cos,
  max,
  min,
  sqrt,
  smooth,
  clamp,
  rand,
  pick,
  world,
  group,
  floor,
  path,
  Batch,
  tint,
  up,
  contact,
  object,
} from '../../grove/common.js'
const bark = new Batch(),
  foliage = new Batch(),
  twigs = new Batch(),
  needle = new Batch(),
  rocks = new Batch()
const land = group(world, 'Boughs and roots')
const shell = new T.IcosahedronGeometry(1, 1)
function ball(batch, p, sc, color, flex = 0, rough = 0.07, normalUp = 0, flat = false) {
  let a = shell.attributes.position,
    tilt = rand(0, tau),
    start = batch.p.length / 3
  let col = color
  for (let i = 0; i < a.count; i++) {
    let n = V().fromBufferAttribute(a, i).applyAxisAngle(up, tilt)
    const r = 1 + rough * sin(5 * n.x + 4 * n.z + tilt) * cos(n.y * 5 + n.x * 3)
    let v = n.clone().multiply(sc).multiplyScalar(r).add(p)
    if (i % 3 === 0 && flat) col = tint(color, rand(0.86, 1.1))
    let c = tint(col, 0.79 + 0.26 * n.y)
    const id = batch.add(v, n.addScaledVector(up, normalUp).normalize(), c, flex)
    if (i % 3 === 2) {
      batch.tri(id - 2, id - 1, id)
      if (flat) {
        const q = V().fromArray(batch.p, 3 * (id - 2)),
          normal = V()
            .fromArray(batch.p, 3 * (id - 1))
            .sub(q)
            .cross(v.clone().sub(q))
            .normalize()
        for (let j = id - 2; j <= id; j++) normal.toArray(batch.n, j * 3)
      }
    }
  }
}
function limb(nodes, radii, n = 12, steps = 12, root = false) {
  const line = new T.CatmullRomCurve3(nodes)
  const base = bark.p.length / 3
  let prev = V(0, 0, 1)
  const seed = rand(0, 8)
  for (let j = 0; j <= steps; j++) {
    const f = j / steps,
      p = line.getPoint(f),
      t = line.getTangent(f)
    let s = (radii.length - 1) * f,
      k = min(Math.floor(s), radii.length - 2)
    const r = T.MathUtils.lerp(radii[k], radii[k + 1], s - k)
    let a = prev.clone().cross(t).normalize(),
      b = t.clone().cross(a).normalize()
    prev = b
    for (let l = 0; l < n; l++) {
      let theta = (l * tau) / n + 0.12 * sin(f * 6 + seed)
      let normal = a.clone().multiplyScalar(cos(theta)).addScaledVector(b, sin(theta))
      let radius =
        r *
        (1 +
          0.055 * cos(theta * 7 + f * 2) +
          0.047 * sin(theta * 4 + f * 5) +
          0.12 * sin(theta * 3) * Math.exp(-j))
      const pos = p.clone().addScaledVector(normal, radius)
      let c = C(0x72503b).lerp(C(0x362136), 0.52 * (0.5 + 0.5 * sin(l * 5.2 + seed + 0.5 * cos(f * 6))))
      c.lerp(C(0x697632), smooth((0.86 + sin(theta * 4 + seed) * 0.28 - pos.y) / 0.8) * 0.86)
      c.lerp(C(0x869540), smooth((normal.y - 0.47) / 0.54) * 0.74)
      bark.add(pos, normal, c)
      if (j) {
        let u = base + (j - 1) * n + l,
          v = base + (j - 1) * n + ((l + 1) % n)
        bark.quad(u, v, v + n, u + n)
      }
    }
  }
}
// Place interlocking masses among the leaf tips, following the branch, not the camera.
const nut = new T.IcosahedronGeometry(1, 0).attributes.position
function leafCloud(p, r, base, flex) {
  const count = 13
  for (let a = 0; a < count; a++) {
    const y = (a * 2) / count - 1,
      w = sqrt(1 - y * y),
      angle = a * 2.4 + p.x * 5
    const n = V(cos(angle) * w, y, sin(angle) * w)
    const q = n.clone().multiply(r).multiplyScalar(0.71).add(p)
    const c = tint(base, (0.63 + 0.29 * y) * (0.98 + 0.12 * sin(a * 5)))
    const radius = 0.31 + 0.048 * cos(angle * 4)
    for (let j = 0; j < nut.count; j++) {
      const v = V().fromBufferAttribute(nut, j)
      let vert = v
        .clone()
        .multiplyScalar(radius + 0.041 * sin(7 * v.y - 3 * v.x + q.z))
        .multiply(r)
        .add(q)
      const normal = v.clone().multiplyScalar(0.71).add(n).addScaledVector(up, 0.38).normalize()
      let id = foliage.add(vert, normal, tint(c, 0.98 + v.y * 0.39 + 0.17 * sin(6.2 * v.z + q.x)), flex)
      if (j % 3 === 2) foliage.tri(id - 2, id - 1, id)
    }
  }
}
function tuft(center, r, base, count, flex, volume = true) {
  if (volume && r.x < 1.56) leafCloud(center, r, base, flex)
  if (volume) ball(foliage, center, r.clone().multiplyScalar(0.765), tint(base, 0.49), flex, 0.15, 0.37)
  for (let j = 0; j < count; j++) {
    let a = rand(0, tau),
      y = rand(-1, 1),
      w = sqrt(1 - y * y),
      normal = V(w * cos(a), y, w * sin(a))
    const p = normal
      .clone()
      .multiply(r)
      .multiplyScalar(rand(0.78, 1.12) * (oakOnly && r.x > 1.5 ? 0.853 : 1))
      .add(center)
    const stem = normal.clone().addScaledVector(up, 0.52).normalize()
    const len = (oakOnly ? 0.75 : 1) * rand(0.117, 0.247) * min(1, r.x * 2.7)
    let color = tint(base, rand(0.63, 1.26) * (0.84 + 0.38 * normal.y))
    if (rand() < 0.11) color.lerp(C(0xc1d946), 0.24)
    let leaves = oakOnly ? 3 : count < 64 ? 3 : 4
    for (let m = 0; m < leaves; m++) {
      let u = a + m * 2.39
      let dir = stem
        .clone()
        .multiplyScalar(0.66)
        .add(V(cos(u), rand(-0.52, 0.82), sin(u)))
        .normalize()
      let side = V(-sin(u), rand(-0.6, 0.6), cos(u))
        .normalize()
        .multiplyScalar(len * rand(0.25, 0.42))
      let start = p.clone().addScaledVector(stem, m * len * 0.105)
      let mid = start.clone().addScaledVector(dir, len * 0.58)
      let sn = normal.clone().addScaledVector(dir, 0.47).addScaledVector(up, 0.65).normalize()
      let c = tint(color, rand(0.79, 1.23))
      let id = twigs.add(start, sn, tint(c, 0.64), flex)
      twigs.add(mid.clone().add(side), sn.clone().add(side).normalize(), c, flex + 0.013)
      twigs.add(start.clone().addScaledVector(dir, len), sn, tint(c, 1.21), flex + 0.034)
      twigs.add(mid.clone().sub(side), sn.clone().sub(side).normalize(), c, flex + 0.013)
      twigs.quad(id, id + 1, id + 2, id + 3)
    }
  }
}
function oak(x, z, s, count) {
  const base = floor(x, z)
  const P = (a, b, c) => V(x + s * a, base + s * b, z + s * c)
  const R = (arr) => arr.map((q) => q * s * (oakOnly ? 0.84 : 1))
  const spine = [
    P(0, -0.24, 0),
    P(0.09, 0.63, 0.07),
    P(-0.12, 1.62, 0.08),
    P(0.024, 2.7, 0),
    P(0.31, 3.54, -0.16),
    P(0.1, 4.65, -0.21),
    P(-0.28, 5.82, -0.12),
    P(0.17, 7, 0.02),
  ]
  limb(spine, R([1.13, 0.72, 0.56, 0.52, 0.45, 0.36, 0.23, 0.04]), 28, 42)
  for (let i = 0; i < 11; i++) {
    const a = (i * tau) / 11 + rand(-0.22, 0.22),
      dx = cos(a),
      dz = sin(a),
      l = rand(1.21, 2.04)
    let tip = P(l * dx, 0, l * dz)
    tip.y = floor(tip.x, tip.z) - 0.09
    limb(
      [P(0.16 * dx, rand(0.72, 1.54), 0.16 * dz), P(0.58 * dx, 0.42, 0.58 * dz), P(dx, 0.145, dz), tip],
      R([0.31, 0.34, 0.19, 0.038]),
      10,
      9,
      true,
    )
  }
  for (let j = 0; j < count; j++) {
    const a = j * 2.4 + 0.22,
      f = j / (count - 1)
    let trunk = spine[3 + Math.floor(f * 3)]
    const dx = cos(a),
      dz = sin(a)
    const wide = rand(2.65, 3.65) * (1 - 0.56 * f * f) * (oakOnly ? 1.07 * (1 - 0.78 * f ** 1.45) : 1)
    const y =
      4.03 +
      f * 3.6 +
      rand(-0.32, 0.32) +
      (oakOnly ? -0.23 + 1.07 * f ** 3 - 0.85 * Math.max(0, -dx) * (1 - f) : 0)
    const mid = P(
      wide * 0.42 * dx,
      oakOnly ? Math.max(2.99 + 0.135 * cos(j * 4), y - 0.93 + 0.19 * sin(j * 3.9)) : y - 0.97,
      wide * 0.42 * dz,
    )
    const end = P(dx * wide, y, dz * wide)
    const half = trunk
      .clone()
      .lerp(mid, 0.55)
      .add(oakOnly ? V(0.097 * sin(a * 3), 0.06 + 0.094 * sin(j * 2.1), 0.094 * cos(j * 8)) : V(0, 0.15, 0.1))
    limb(
      [
        trunk.clone(),
        half,
        mid,
        mid
          .clone()
          .lerp(end, 0.6)
          .add(V(0.07, 0.26, 0.1)),
        end,
      ],
      R([0.265, 0.22, 0.174, 0.094, 0.016]),
      12,
      13,
    )
    for (let k of [-1, 1]) {
      const p = end
        .clone()
        .add(V(-dz * k * rand(0.6, 1.36), rand(0.22, 1.05), dx * k * rand(0.66, 1.36)).multiplyScalar(s))
      let fork = mid
        .clone()
        .lerp(p, 0.66)
        .add(V(0.08, -0.24, 0))
      limb([mid, fork, p], R([0.131, 0.072, 0.008]), 8, 7)
      const leaf = C(pick([0x367d3e, 0x558c2f, 0x408138, 0x73a536, 0x6b9b2c, 0x497e25])).lerp(
        C(0x92b931),
        0.4 * f,
      )
      if (oakOnly) leaf.lerp(C(0x286538), 0.36).multiplyScalar(0.83)
      const size = rand(0.9, 1.34) * s * (oakOnly ? 0.936 - 0.26 * f ** 3 : 1)
      tuft(p, V(size, size * 0.79, size * 0.91), leaf, oakOnly ? 306 : count > 10 ? 192 : 110, 0.062)
      let q = p.clone().add(V(dx * 0.65, 0.51, dz * 0.66).multiplyScalar(s))
      tuft(q, V(0.75, 0.66, 0.77).multiplyScalar(s), tint(leaf, 1.28), 66, 0.076)
    }
    tuft(end, V(1.15, 0.89, 1.1).multiplyScalar(s), C(pick([0x326639, 0x467e37, 0x689328])), 100, 0.053)
  }
}
function pine(x, z, h, y) {
  const a = rand(0, tau)
  if (h > 2.1)
    limb([V(x, y - 0.44, z), V(x, y + h * 0.32, z), V(x, y + h * 0.91, z)], [0.13, 0.09, 0.024], 7, 4)
  const c = C(pick([0x275e52, 0x285749, 0x276254, 0x376d52, 0x40694a]))
  for (let j = 0; j < 7; j++) {
    const ns = 14,
      base = needle.p.length / 3,
      r = h * (0.175 - j * 0.016),
      b = y + h * (0.11 + j * 0.119)
    for (let k = 0; k < ns; k++) {
      const q = a + (tau * k) / ns + j * 0.32
      let dx = cos(q),
        dz = sin(q),
        rad = r * (k % 2 === 0 ? rand(0.55, 0.72) : rand(0.83, 1.23))
      let n = V(dx, 0.37 + rand(-0.24, 0.24), dz).normalize()
      needle.add(
        V(x + dx * rad, b + (k % 2 === 0 ? 0.24 : rand(-0.17, 0.11)) * r, z + dz * rad),
        n,
        tint(c, rand(0.72, 1.35)),
      )
      needle.add(V(x + dx * rad * 0.36, b + r * 0.72, z + dz * rad * 0.36), n, tint(c, 0.83))
      needle.add(V(x, b + 2.47 * r, z), up, tint(c, 1.3))
    }
    for (let k = 0; k < ns; k++) {
      const i = base + k * 3,
        v = base + ((k + 1) % ns) * 3
      needle.quad(i, i + 1, v + 1, v)
      needle.tri(i + 1, i + 2, v + 1)
    }
  }
}
export function stone(x, y, z, l, h, d, color = 0x88847c) {
  if (
    Math.hypot(x + 2.26, z + 1.29) < 1.86 + l ||
    Math.hypot(x - 0.085, z - 1.09) < 0.72 ||
    Math.hypot(x + 0.754, z - 0.944) < 0.44
  )
    y -= 2
  ball(rocks, V(x, y, z), V(l, h, d), C(color), 0, 0.15, 0, true)
}
export function forest() {
  if (landscape) {
    for (let i = 0; i < 124; i++) {
      const a = ((i + rand(-0.37, 0.37)) * tau) / 124,
        r = i % 3 === 0 ? rand(14.5, 15.5) : rand(15.5, 21)
      const x = r * sin(a),
        z = r * cos(a)
      pine(x, z, rand(3.35, 7.85), floor(x, z) - 0.2)
    }
    for (const a of [-2.49, 2.825, 1.655, -1.27]) oak(14.9 * sin(a), 14.9 * cos(a), 0.7, 9)
    for (let i = 0; i < 290; i++) {
      const a = rand(0, tau),
        r = i < 92 ? rand(14, 15.3) : rand(6, 13.52)
      const x = r * sin(a),
        z = r * cos(a),
        y = floor(x, z)
      if (path(x, z) < 0.29) continue
      if (i % 3 === 0 && z > -7) {
        const h = r >= 14 ? 0.61 : rand(0.1, 0.26)
        tuft(
          V(x, y + h * 0.4, z),
          V(h * 1.53, h, h * 1.42),
          C(pick([0x6a872d, 0x567735, 0x638c44])),
          22,
          0.03,
        )
      } else {
        const w = (r > 13.7 ? 1 : 0.28) * rand(0.13, 0.86)
        stone(x, y, z, w, w * rand(0.38, 0.85), w * 0.86, pick([0x907866, 0x696272, 0x535956, 0x827a72]))
      }
    }
  } else {
    oak(2.59, -2.85, 1.07, 15)
    oak(-4.55, -2.42, 0.87, 10)
    // A low bough frames the campsite.
    limb(
      [
        V(2.64, 2.45, -2.83),
        V(2.21, 3.14, -2.37),
        V(1.73, 3.38, -2.08),
        V(1.06, 3.41, -1.99),
        V(0.6, 3.59, -2.1),
      ],
      [0.228, 0.157, 0.112, 0.073, 0.017],
    )
    limb([V(1.8, 3.37, -2.13), V(1.48, 3.93, -2.18), V(1.37, 4.59, -2.4)], [0.096, 0.05, 0.01], 8, 6)
    tuft(V(0.63, 3.71, -2.12), V(0.43, 0.26, 0.39), C(0x689d2a), 43, 0.038)
    for (let i = 0; i < 53; i++) {
      const a = rand(0, tau),
        r = rand(4.8, 8.8),
        x = r * cos(a),
        z = r * sin(a)
      if ((z < -2 && Math.abs(x) < 3.7) || (z > 3 && Math.abs(x) < 1.5)) continue
      const size = rand(0.48, 1.26)
      tuft(
        V(x, floor(x, z) + 0.06, z),
        V(size, size * 0.69, size * 0.94),
        C(pick([0x568f2d, 0x527f2c, 0x377538])),
        53,
        0.021,
      )
    }
    for (let i = 0; i < 74; i++) {
      const a = rand(0, tau),
        r = rand(8.0, 13),
        x = r * cos(a),
        z = r * sin(a)
      if ((z < -2 && Math.abs(x) < 5.6) || (z > 3 && Math.abs(x) < 3.7)) continue
      pine(x, z, rand(3.1, 7.4), floor(x, z) - 0.53)
    }
    for (let i = 0; i < 128; i++) {
      const a = rand(0, tau),
        r = rand(28, 54),
        x = r * cos(a),
        z = r * sin(a)
      pine(x, z, rand(2.5, 6) + 2 * cos(a * 6), -2.1)
    }
    for (let i = 0; i < 65; i++) {
      let a = rand(0, tau),
        r = rand(3.4, 8.5),
        x = r * cos(a),
        z = r * sin(a),
        w = rand(0.09, 0.7)
      if (path(x, z) < 0.8) continue
      stone(x, floor(x, z), z, w, w * rand(0.48, 1), w * 0.95, pick([0x7e7976, 0x666170, 0x606559, 0x979080]))
    }
    for (let i = 0; i < 600; i++) {
      let x = rand(-5, 5),
        z = rand(-5, 6),
        w = rand(0.017, 0.087)
      if (path(x, z) > 0.46 || Math.hypot(x, z) < 1.03) continue
      stone(x, floor(x, z) + 0.002, z, w, w * 0.35, w * 0.7, pick([0xbe976e, 0x90614c, 0x86634e, 0xb99577]))
    }
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 42; i++) {
        let x = rand(-21, 21),
          z = rand(-14, -10) - j * 7
        pine(x, z, rand(2.6, 7.8) + j * 2.1 - 1.5 * Math.cos(x * 0.46), -1.71)
      }
  }
  bark.build(land, 'Ridged trunks and tapered forks', 'bark')
  foliage.build(land, 'Crown volumes', 'leaves')
  twigs.build(land, 'Individual leaf sprays', 'leaves', false)
  needle.build(land, 'Evergreen woods', 'needles', false, false)
  rocks.build(land, 'Granite and gravel', 'granite')
}
