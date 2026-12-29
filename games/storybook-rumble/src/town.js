import { T, group, mesh, box, cyl, rod, merge } from './shapes.js'

import { tau, random } from './sim.js'

import {
  coat,
  dot,
  ring,
  bun,
  glaze,
  fruit,
  whip,
  scatter,
  twist,
  pole,
  pop,
  cookie,
  awning,
  milk,
  cream,
  blue,
  pink,
  berry,
  cocoa,
  jam,
  sponge,
  baked,
  gold,
  mint,
  vanilla,
} from './bakery.js'

const { sin, cos, PI } = Math

function inset(o, c, z, w, h) {
  let path = new T.Shape()
  path.moveTo(-w, 0)
  path.lineTo(-w, h)
  path.absarc(0, h, w, PI, 0, !0)
  path.lineTo(w, 0)
  path.closePath()
  return coat(
    mesh(
      o,
      new T.ExtrudeGeometry(path, {
        depth: 0.09,
        curveSegments: 10,
        bevelEnabled: !0,
        bevelSize: 0.034,
        bevelThickness: 0.048,
        bevelSegments: 1,
      }),
      c,
      0,
      0,
      z,
    ),
  )
}

function windowBox(o, x, y, z, r) {
  let w = group(o, x, y, z)
  w.scale.setScalar(r)
  inset(w, milk, 0, 0.573, 0.839)
  inset(w, baked, 0.096, 0.472, 0.814)
  inset(w, 0xffe28b, 0.19, 0.35, 0.788).userData.finish = 6
  box(w, baked, 0, 0.594, 0.365, 0.065, 1.117, 0.06)
  box(w, baked, 0, 0.766, 0.365, 0.749, 0.085, 0.06)
  coat(box(w, pink, 0, 0.025, 0.231, 1.21, 0.149, 0.412, 0.064))
}

function arch(o, y, z, r) {
  const p = group(o, 0, y, z)
  p.scale.setScalar(r)
  inset(p, sponge, -0.55, 2.094, 1.63)
  for (let j = 0; j < 5; j++) {
    let q = group(p, 0, 0.092 * j, 0.119 * j - 0.304)
    q.scale.setScalar(1 - 0.126 * j)
    inset(q, [jam, cocoa, 0xcc4c45, 0xffbd72, 0xa33944][j], 0, 1.66, 1.545)
    if (1 === j || 3 === j) {
      for (let i = 0; i < 11; i++) {
        let a = (PI * (i + 0.5)) / 11
        dot(q, 0xffea86, 1.48 * cos(a), 1.541 + 1.47 * sin(a), 0.176, 0.086, 0.086, 0.08, 6).userData.finish = 6
      }
    }
  }
  let d = group(p, 0, 0.39, 0.34)
  for (let sign of [-1, 1]) {
    let b = group(d, 0.344 * sign, 0, 0)
    coat(box(b, 0x793444, 0, 0.404, 0, 0.668, 0.788, 0.104, 0.049))
    for (let k = 0; k < 3; k++) {
      coat(box(b, 0xb5454c, 0.201 * (k - 1), 0.423, 0.052, 0.191, 0.742, 0.087, 0.039))
    }
    dot(b, 0xffdc78, -0.21 * sign, 0.437, 0.178, 0.078)
  }
  for (let i = 0; i < 8; i++) {
    let t = ((i + 0.5) * PI) / 8
    dot(d, 0xffd571, 0.49 * cos(t), 0.798 + 0.471 * sin(t), 0.093, 0.063, 0.063, 0.062, 6)
  }
  let badge = group(d, 0, 0.914, 0.093)
  badge.rotation.z = 0.21
  fruit(badge, 0, 0, 0, 0.186, !1)
  let pts = [new T.Vector3(-1.749, 0, 0)]
  for (let i = 0; i <= 18; i++) {
    pts.push(new T.Vector3(-1.749 * cos((i * PI) / 18), 1.647 + 1.749 * sin((i * PI) / 18), 0))
  }
  pts.push(new T.Vector3(1.749, 0, 0))
  twist(p, new T.CatmullRomCurve3(pts), 0.382, berry, 10, 140)
  for (let d of [-1, 1]) {
    coat(cyl(p, milk, 1.749 * d, 0.128, 0, 0.461, 0.503, 0.341, 16))
  }
}

function shop(o, r, h, c, style = 0, full = !1) {
  bun(o, sponge, 0.02, r, h, 24)
  bun(o, cream, 0.062, 1.027 * r, 0.252, 20)
  2 === style && bun(o, milk, 0.471 * h, 1.022 * r, 0.212)
  for (let j = -1; j <= 1; j++) {
    let f = group(o)
    f.rotation.y = 1.114 * j
    windowBox(f, 0, 0.142 * h, r - 0.094, Math.min(1.273, 0.391 * h))
    ;(0 !== j && 1 !== style) || awning(f, 0, 0.617 * h, r + 0.17, 1.133 * r, pink)
  }
  glaze(o, c, 0.913 * h, 1.088 * r, 0.294 * h, 10)
  let top = 1.231 * h
  if (1 === style) {
    let u = group(o, 0, top - 0.083, 0)
    bun(u, vanilla, 0, 0.717 * r, 1.955)
    for (let j of [-1, 0, 1]) {
      let p = group(u)
      p.rotation.y = 1.202 * j
      windowBox(p, 0, 0.17, 0.711 * r, 0.867)
    }
    glaze(u, c, 1.96, 0.82 * r, 0.754, 8)
    top += 2.614
  }
  if (2 === style) {
    coat(cyl(o, gold, 0, top + 1.552, 0, 0.071, 0.768 * r, 3.24, 16), 7)
    for (let i = 0; i < 5; i++) {
      ring(o, cream, top + 0.413 + 0.56 * i, r * (0.692 - 0.125 * i), 0.062, 18)
    }
    dot(o, berry, 0, top + 3.24, 0, 0.29)
  } else {
    full && scatter(o, top, r, 12, Math.round(33 * h), 0.545)
    whip(o, 0, top - 0.033, 0, 0.583 * r, 0.421 * r, milk, full ? 28 : 16)
    fruit(o, 0.05 * -r, top + 0.227 * r, 0.05, 0.342 * r, full)
  }
}

function island(o, r) {
  bun(o, baked, -2.316, r, 1.882, 32)
  bun(o, sponge, -1.02, r, 0.79, 36)
  glaze(o, milk, -0.374, 0.991 * r, 0.353, 16)
  ring(o, vanilla, -0.127, 0.965 * r, 0.166, 44)
}

function palace(o, low) {
  bun(o, sponge, 0, 4.095, 3.48, 40)
  for (let [j, y, r, h] of [
    [0, 0, 4.12, 3.71],
    [1, 4.18, 3.21, 2.031],
    [2, 6.836, 2.17, 1.682],
  ]) {
    j && bun(o, milk, y - 0.245, r, h + 0.18, 36)
    glaze(o, pink, y + h - 0.271, r, 0.76, j ? 13 : 17)
    let N = 24 - 4 * j
    for (let i = 0; i < N; i++) {
      let a = (tau * i) / N
      if (j) {
        let p = group(o)
        p.rotation.y = a
        dot(p, berry, 0, y + 0.457, r - 0.019, 0.378, 0.62, 0.156, 11)
        dot(p, 0xff997b, 0, y + 0.427, r + 0.105, 0.21, 0.401, 0.053, 7)
      }
      if (!j || 1 === j) {
        let w = group(o)
        w.rotation.y = a
        dot(w, milk, 0, y + h + 0.538, 0.838 * r, 0.592, 0.314, 0.441, 9).rotation.z = 0.353
      }
    }
  }
  whip(o, 0, 8.938, 0, 2.043, 1.605)
  fruit(o, 0.17, 9.902, 0, 1.08, !0).rotation.z = -0.375
  arch(o, 0, 4.788, 1.261)
  for (let d of [-1, 1]) {
    let side = group(o, 3.55 * d, 0, 3.13)
    side.rotation.y = 0.21 * d
    shop(side, 1.07, 2.664, pink, 0, !1)
    pop(o, 5.122 * d, 1 === d ? 5.63 : 6.55, 2.732, 1 === d ? 1.239 : 1.675, 1 === d ? blue : pink)
  }
}

function span(o, low, main, reach) {
  const N = main ? 8 : 6,
    from = main ? 10.35 : reach,
    to = main ? 4.512 : 2.862
  const L = (from - to) / N,
    W = main ? 2.438 : 1.912,
    amp = main ? 0.421 : 0.24
  const bend = (t) => amp * sin(t * tau),
    height = (t) => 0.188 * sin(PI * t) - 0.267
  for (let j = 0; j < N; j++) {
    let t = (j + 0.5) / N,
      y = height(t),
      q = group(o, bend(t), y, from - (j + 0.5) * L)
    cookie(q, W, L + 0.022, y)
    coat(box(q, milk, 0, -0.227, 0, W - 0.018, 0.196, L + 0.042, 0.056))
    coat(box(q, baked, 0, -0.416, 0, W, 0.225, L + 0.061, 0.087))
    for (let d of [-1, 1]) {
      coat(box(q, vanilla, d * W * 0.498, 0.17, 0, 0.192, 0.218, L + 0.04, 0.086))
    }
    q.traverse((b) => {
      if (!b.isMesh) {
        return
      }
      if ('CylinderGeometry' === b.geometry.type) {
        let u = t - b.position.z / (from - to)
        b.position.x += bend(u) - bend(t)
        b.position.y += height(u) - y
        return
      }
      let g = (b.geometry = b.geometry.clone()),
        p = g.attributes.position
      for (let k = 0; k < p.count; k++) {
        let u = t - p.getZ(k) / (from - to)
        p.setXYZ(k, p.getX(k) + bend(u) - bend(t), p.getY(k) + height(u) - y, p.getZ(k))
      }
      g.computeVertexNormals()
    })
  }
  for (let t of [0, 0.5, 1]) {
    for (let d of [-1, 1]) {
      let p = group(o, bend(t) + d * W * 0.514, height(t), from - t * (from - to))
      pole(p, 0, -1.37, 0, 0.132, 2.639)
      if (main && !low) {
        whip(p, 0, 1.232, 0, 0.363, 0.361, milk, 21)
        fruit(p, 0, 1.461, 0, 0.216, !0)
      } else {
        dot(p, milk, 0, 1.289, 0, 0.232)
      }
    }
  }
}

function fan(s, mat, x, y, z, r) {
  let q = group(s, x, y, z)
  for (let i = 0; i < 4; i++) {
    let p = group(q)
    p.rotation.z = 0.5 * PI * i
    coat(box(p, cream, 0, 0.475 * r, 0, 0.107, r, 0.111))
    coat(box(p, [blue, gold, pink, mint][i], 0, 0.705 * r, 0.068, 0.228 * r, 0.628 * r, 0.127, 0.059))
    for (let j = -1; j <= 1; j++) {
      box(p, milk, 0, r * (0.715 + 0.23 * j), 0.145, 0.217 * r, 0.069, 0.043)
    }
    box(p, milk, 0, 0.701 * r, 0.15, 0.064, 0.592 * r, 0.058)
  }
  dot(q, gold, 0, 0, 0.144, 0.364)
  merge(q, mat).castShadow = !1
  return q
}

export function town(s, mat, low) {
  let main = group(s, 0, 0.003, -33.24),
    rng = random(617),
    blocks = []
  const add = (o, shadows) => {
    let b = merge(o, mat)
    b.castShadow = shadows
    b.layers.enable(2)
    b.updateWorldMatrix(!0, !1)
    b.geometry.computeBoundingBox()
    blocks.push([b, b.geometry.boundingBox.clone().applyMatrix4(b.matrixWorld).expandByScalar(0.16)])
  }
  island(main, 5.5)
  palace(main)
  span(main, low, !0)
  add(main, !low)
  let wind = fan(s, mat, 11.706, 7.969, -35.21, 3.226)
  for (let k = -11; k <= 11; k++) {
    if (0 === k) {
      continue
    }
    let a = (k * tau) / 24,
      r = (30.65 + 0.96 * rng()) / Math.max(Math.abs(sin(a)), Math.abs(cos(a))),
      p = group(s, r * sin(a), -0.063, -r * cos(a))
    p.rotation.y = -a
    let n = Math.abs(k),
      front = n > 6,
      deep = n > 8
    let scale = deep ? 0.46 : front ? 0.638 : 1
    island(p, 1 === n ? 4.056 : 3.713)
    let q = group(p)
    q.scale.setScalar(scale)
    let c = -1 === k ? blue : 1 === k ? cocoa : [pink, blue, cocoa, pink, blue][(k + 15) % 5]
    shop(q, 2.287, 2.778 + 0.747 * rng(), c, -1 === k ? 1 : n % 3, n <= 2 && !low)
    if (1 === n) {
      let u = group(p, 0.619 * k, 0, 2.42)
      shop(u, 1.557, 1.955, 1 === k ? blue : pink, 0, !low)
    } else {
      front ||
        (n % 2 === 0
          ? span(p, low, !1, r - 22.86 / Math.max(Math.abs(sin(a)), Math.abs(cos(a))))
          : pop(p, 2.682, 3.221, 1.531, 1.189, berry))
    }
    if (!low && !front) {
      for (let m = 0; m < 2; m++) {
        let b = group(p, m ? 2.89 : -1.629, -2, -6.16 - 4 * rng()),
          h = 6 + 6.9 * rng(),
          w = 1.43 + 1.26 * rng()
        bun(b, m ? sponge : 0xff9d82, 0, w, h, 18)
        for (let i of [0.34, 0.69]) {
          ring(b, milk, h * i, w, 0.136, 20)
        }
        glaze(b, m ? pink : milk, h, w, 1.121, 9)
        m && coat(cyl(b, 0xff8fa4, 0, h + 2.447, 0, 0.108, 0.789 * w, 3.378, 12))
        dot(b, berry, 0, h + (m ? 4.155 : 1.269), 0, 0.446)
        windowBox(b, 0, 0.738 * h, w - 0.034, 1.03)
      }
    }
    add(p, !low && n <= 3)
  }
  let far = group(s)
  for (let i = 0; i < 31; i++) {
    let a = 2.4 * i,
      x = 50 * sin(a),
      z = 51 * -Math.abs(cos(a)) - 1
    dot(far, i % 2 ? 0xffbbca : 0xffdab4, x, -2, z, 5.41, 6 + 9 * rng(), 5.12, 12)
    if (i % 3 === 1) {
      for (let j = -2; j <= 2; j++) {
        dot(far, milk, x + 2.29 * j, 13 + 4 * sin(i) - j * j * 0.438, z, 3.31, 2.316, 2.61)
      }
    }
  }
  merge(far, mat).castShadow = !1
  const F = new T.Frustum(),
    P = new T.Matrix4()
  return (t, camera) => {
    wind.rotation.z = 0.319 * t + 0.671
    F.setFromProjectionMatrix(P.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    for (let [b, bounds] of blocks) {
      b.visible = F.intersectsBox(bounds)
    }
  }
}
