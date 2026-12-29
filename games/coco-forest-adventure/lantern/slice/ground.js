import * as T from 'three'
import {
  landscape,
  bend,
  oakOnly,
  lit,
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
  abs,
  exp,
} from '../../grove/common.js'
const hill = group(world, 'Island meadow')
function patch(x, z) {
  return (
    0.5 + 0.18 * sin(1.23 * x + sin(z * 1.5)) + 0.21 * cos(z * 1.34 + x * 0.41) + 0.1 * sin(z * 3.2 + x * 1.6)
  )
}
function mat(x, z) {
  x += 2.26
  z += 1.29
  return max(abs(x * 0.887 - z * 0.462) - 1.26, abs(x * 0.462 + z * 0.887) - 1.31)
}
function clearing(x, z) {
  return min(
    path(x, z) + 0.11 * sin(8 * x + z * 3) + 0.09 * sin(z * 10 - x * 4),
    mat(x, z) - 0.26,
    Math.hypot((x + 0.12) * 0.8, z - 1.48) - 1.22,
  )
}
function lay() {
  let g = landscape
    ? new T.PlaneGeometry(40, 40, 236, 236)
    : new T.PlaneGeometry(oakOnly ? 34 : 27, oakOnly ? 34 : 27, oakOnly ? 252 : 158, oakOnly ? 252 : 158)
  g.rotateX(-pi / 2)
  const pos = g.attributes.position,
    cols = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      h = floor(x, z),
      q = clearing(x, z)
    pos.setY(i, h * smooth((mat(x, z) + 0.01) * 1.63))
    let dust = C(oakOnly ? 0xd3945f : 0xbf8c5a).lerp(C(0xf2ce8c), 0.32 + 0.18 * sin(x + z * 4))
    if (!oakOnly) dust.lerp(C(0x402d2d), smooth(1.3 - Math.hypot(x - 1.512, z + 0.293)))
    let green = C(oakOnly ? 0x173a28 : 0x3a6526).lerp(C(0x8ca937), patch(x, z))
    if (oakOnly) green.lerp(C(0x18342b), 0.44 * (1 - smooth((q - 0.15) * 1.2)))
    if (landscape) {
      if (z < 0) green.lerp(C(0x354750), 0.51 * smooth((-z - 5) / 5))
      if (x < 0) green.lerp(C(0x356447), 0.55 * smooth((-x - 4) / 6))
      if (z > 0) green.lerp(C(0xa58533), 0.49 * smooth((z - 5) / 5))
    }
    const color = dust.lerp(green, smooth((q + 0.19) * 2.65))
    if (landscape)
      color.lerp(C(0x497d88), smooth((0.72 - landscape.creek(x, z)) * 2.6) * smooth((12 - abs(z)) / 5))
    let k = rand(0.9, 1.06)
    if (oakOnly) k *= 0.96 + 0.14 * sin(x * 18 + z * 33 + 1.8 * sin(45 * z - 31 * x))
    for (let a of oakOnly
      ? [[0, 0, 1.48]]
      : [
          [2.6, -2.85, 1.9],
          [-4.55, -2.42, 1.6],
          [1.512, -0.29, 1.05],
          [-1.45, -0.36, 0.8],
        ]) {
      k *= 0.48 + 0.52 * smooth(Math.hypot(x - a[0], z - a[1]) / a[2])
    }
    color.multiplyScalar(k).toArray(cols, i * 3)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  g.computeVertexNormals()
  object(hill, 'Worn campsite trail', g, lit('soil'), 0, 0, 0, false, true)
  const ridge = new Batch()
  for (let l = 0; l < 3; l++) {
    let base = ridge.p.length / 3
    const col = C([0x39716e, 0x517997, 0x7089aa][l])
    for (let i = 0; i < 348; i++) {
      let a = (i * tau) / 348
      const high =
        (2.6 +
          sin(a * 7 + l * 24) * 1.5 +
          cos(a * 15 + l * 7) * 0.52 +
          0.43 * sin(a * 33) +
          rand(-0.23, 0.23)) *
          (1 + l * 0.82) +
        l * 1.34
      const r = 36 + l * 17 + sin(a * 14 + l * 2) * 2
      for (let j = 0; j < 4; j++) {
        const s = j / 3,
          d = r - 9 * (1 - s) + rand(-1.3, 1)
        const p = V(cos(a) * d, -2.3 + (high + 2.3) * s, sin(a) * d)
        ridge.add(p, V(-cos(a), 0.6, -sin(a)).normalize(), tint(col, rand(0.84, 1.15) * (1.32 - 0.46 * s)))
        if (j) {
          let v = base + i * 4 + j,
            u = base + ((i + 1) % 348) * 4 + j
          ridge.quad(v - 1, v, u, u - 1)
        }
      }
    }
  }
  ridge.build(hill, 'Mountain ridges', 'stone', false, false)
}
function blade(batch, x, z, y, angle, h, w, c, lean) {
  let dx = cos(angle),
    dz = sin(angle)
  const id = batch.p.length / 3
  const n = V(dx * 0.28, 1, dz * 0.28).normalize()
  const base = tint(c, 0.43),
    tip = tint(c, 1.38)
  const m = lean * h
  batch.add(V(x - dz * w, y, z + dx * w), n, base)
  batch.add(V(x + dz * w, y, z - dx * w), n, base)
  batch.add(
    V(x + dz * w * 0.64 + dx * m * 0.23, y + h * 0.6, z - dx * w * 0.64 + dz * m * 0.23),
    n,
    c,
    h * 0.23,
  )
  batch.add(
    V(x - dz * w * 0.64 + dx * m * 0.23, y + h * 0.6, z + dx * w * 0.64 + dz * m * 0.23),
    n,
    c,
    h * 0.23,
  )
  batch.add(V(x + dx * m, y + h, z + dz * m), n, tip, h)
  batch.quad(id, id + 1, id + 2, id + 3)
  batch.tri(id + 3, id + 2, id + 4)
}
function flower(batch, x, z, y, h, col) {
  const t = rand(0, tau),
    r = rand(0.034, 0.082),
    n = V(rand(-0.66, 0.66), rand(0.35, 1), rand(-0.6, 1)).normalize()
  const end = V(x + cos(t) * 0.08, y + h, z + sin(t) * 0.08)
  const green = C(0x54833b)
  const base = V(x, y, z),
    dx = V(0.005, 0, 0.003),
    dz = V(-0.003, 0, 0.005)
  for (let s of [dx, dz]) {
    let i = batch.add(base.clone().sub(s), up, green)
    batch.add(base.clone().add(s), up, green)
    batch.add(end.clone().add(s), up, green, h * 0.49)
    batch.add(end.clone().sub(s), up, green, h * 0.49)
    batch.quad(i, i + 1, i + 2, i + 3)
  }
  let a = n
      .clone()
      .cross(V(1, 0, 0))
      .normalize(),
    b = n.clone().cross(a)
  let petals = rand() > 0.6 ? 8 : 5
  for (let j = 0; j < petals; j++) {
    let q = (j * tau) / petals
    let dir = a.clone().multiplyScalar(cos(q)).addScaledVector(b, sin(q))
    let side = n.clone().cross(dir)
    let mid = end
      .clone()
      .addScaledVector(dir, r * 0.68)
      .addScaledVector(n, r * 0.14)
    let id = batch.add(end, n, tint(col, 0.66), h * 0.49)
    for (const [xx, yy] of [
      [-0.33, 0],
      [-0.24, 0.31],
      [0, 0.4],
      [0.24, 0.31],
      [0.33, 0],
    ]) {
      batch.add(
        mid
          .clone()
          .addScaledVector(side, xx * r)
          .addScaledVector(dir, yy * r)
          .addScaledVector(n, yy * r * 0.6),
        n,
        tint(col, 1.25 + yy),
        h * 0.49,
      )
    }
    for (let v = 1; v < 5; v++) batch.tri(id, id + v, id + v + 1)
    const sun = C(0xffbd24)
    const k = batch.add(end.clone().addScaledVector(n, r * 0.31), n, sun, h * 0.49)
    for (let v of [-1, 1])
      batch.add(
        end
          .clone()
          .addScaledVector(dir, r * 0.29)
          .addScaledVector(side, v * r * 0.19)
          .addScaledVector(n, r * 0.09),
        n,
        sun,
        h * 0.49,
      )
    batch.tri(k, k + 1, k + 2)
  }
}
export function meadow() {
  lay()
  let grass = new Batch(),
    petals = new Batch()
  for (let i = 0; i < 22500; i++) {
    let a = rand(0, tau),
      r = oakOnly
        ? rand(0.76, 11.4)
        : landscape
          ? rand() < 0.48
            ? rand(1.35, 8)
            : rand(7, 15.1)
          : rand(1.35, 9.5)
    const x = cos(a) * r,
      z = sin(a) * r,
      d = clearing(x, z)
    if (
      (Math.abs(x) < 1.36 && z > 1.06 && z < 2.2) ||
      d < -0.18 ||
      d < rand(-0.1, 0.13) ||
      (!oakOnly && Math.hypot(x - 2.6, z + 2.85) < 0.76)
    )
      continue
    const richness = oakOnly ? 0.4 * patch(x, z) + 0.6 * patch(0.51 * x + 1, z * 0.63 + 1.7) : patch(x, z)
    let c = C(0x24703f)
      .lerp(C(0xacc934), 0.9 * richness)
      .multiplyScalar(rand(0.53, 1.08))
    if (oakOnly)
      c = C(0x1b7032)
        .lerp(C(0xe1c536), smooth((0.63 * richness + 0.37 * patch(x * 0.77 - 1, z * 0.97 + 3) - 0.32) * 2.2))
        .multiplyScalar(rand(0.48, 0.96))
    const s = oakOnly ? 0.07 + 0.93 * smooth((d - 0.21) * 1.65) : 0.27 + 0.73 * smooth(d * 1.5)
    const H = (oakOnly ? 1.16 : 1) * rand(0.135, 0.39) * s * (1.18 - 0.28 * cos(x * 4 - z))
    for (let k = 0; k < 4; k++) {
      let u = rand(0, tau),
        dx = x + rand(-0.09, 0.09),
        dz = z + rand(-0.09, 0.09)
      blade(
        grass,
        dx,
        dz,
        floor(dx, dz) - 0.033,
        u,
        H * rand(0.72, 1.28),
        rand(0.012, 0.029) * (oakOnly ? 1.22 : 1),
        c,
        rand(0.13, 0.86) * (oakOnly ? 0.6 : 1),
      )
    }
  }
  if (oakOnly) {
    for (let j = 0; j < 14600; j++) {
      let x = rand(-5.8, 5.8),
        z = rand(7.5, 14.74),
        d = clearing(x, z)
      if (d < -0.13) continue
      const height = rand(0.25, 0.61) * (0.05 + 0.95 * smooth((d - 0.29) * 1.7))
      let c = C(0x59982b).lerp(C(0xe9c638), patch(x, z)).multiplyScalar(rand(0.43, 1.07))
      for (let k = 0; k < 2; k++) {
        const dx = x + rand(-0.04, 0.04)
        blade(grass, dx, z, floor(dx, z) - 0.05, rand(0, tau), height, rand(0.021, 0.04), c, rand(0.1, 0.56))
      }
    }
  }
  for (let i = 0; i < 134; i++) {
    let a = rand(0, tau),
      r = rand(2, oakOnly ? 10.4 : 7.4),
      x = cos(a) * r,
      z = sin(a) * r
    if (clearing(x, z) < 0.12 || (abs(x) < 1.65 && z > 1 && z < 6)) continue
    let color = C(pick([0xff9253, 0xffbe29, 0xfff4ca, 0xfffdf5, 0xffabca, 0xe7aaff]))
    if (oakOnly) color = C(pick([0xffcc30, 0xffb035, 0xc390ef, 0xe2cffa]))
    for (let k = 0; k < rand(4, 11); k++) {
      let dx = x + rand(-0.32, 0.32),
        dz = z + rand(-0.32, 0.32)
      flower(petals, dx, dz, floor(dx, dz), rand(0.23, 0.55), color)
    }
  }
  if (oakOnly) {
    const verge = new Batch()
    for (let j = 0; j < 9400; j++) {
      const z = rand(-0.5, 10.7),
        x = bend(z) + (rand() > 0.5 ? 1 : -1) * rand(0.87, 2.41)
      let d = clearing(x, z)
      if (d < rand(-0.19, 0.13) || d > 0.94) continue
      let y = floor(x, z),
        s = rand(0.064, 0.12),
        base = C(0x184d2e).lerp(C(0x97ad40), rand(0.02, 0.73))
      for (let i = 0; i < 4; i++) {
        let a = rand(0, tau),
          u = V(cos(a), rand(0.17, 1.23), sin(a)).multiplyScalar(s)
        let left = V(-sin(a), 0, cos(a)).multiplyScalar(s * 0.41)
        let q = V(x, y - 0.027, z),
          mid = q
            .clone()
            .addScaledVector(u, 0.83)
            .add(V(0, s * 0.38, 0)),
          n = V(-u.x * 3, 1, -u.z * 3).normalize()
        const k = verge.add(q, n, tint(base, 0.43))
        verge.add(mid.clone().add(left), n, base, 0.007)
        verge.add(
          q
            .clone()
            .addScaledVector(u, 1.55)
            .add(V(0, s * 0.23, 0)),
          n,
          tint(base, 1.32),
          0.018,
        )
        verge.add(mid.clone().sub(left), n, base, 0.007)
        verge.quad(k, k + 1, k + 2, k + 3)
      }
    }
    verge.build(hill, 'Clover verge', 'leaves', false)
  }
  grass.build(hill, 'Wind grass', 'blades', false)
  petals.build(hill, 'Buttercups and anemones', 'flowers', false)
}
