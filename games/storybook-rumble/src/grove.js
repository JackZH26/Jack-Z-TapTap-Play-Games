import { T, group, mesh, ball, box, rod, cyl, merge } from './shapes.js'

import { random, tau } from './sim.js'

import { meadow } from './meadow.js'

const { sin, cos } = Math

const bark = 0x805049,
  ivory = 0xfff2cd

const leaves = {
  spring: [0xe86591, 0xffacc2, 0xffdbda],
  summer: [0x24886e, 0x68b953, 0xb6dc55],
  autumn: [0xb34229, 0xf87329, 0xffc338],
  winter: [0x397b87, 0xa1dcee, 0xf3fdff],
}

function oak(o, palette, r) {
  cyl(o, bark, 0, 0.53, 0, 0.21, 0.37, 1.12, 8)
  for (let j = 0; j < 6; j++) {
    let a = (tau * j) / 6,
      x = 0.57 * cos(a),
      z = 0.57 * sin(a)
    rod(o, bark, [0, 0.31, 0], [1.34 * x, 0.025, 1.34 * z], 0.19, 0.06)
    rod(o, bark, [0, 0.55, 0], [x, 1.3, z], 0.147, 0.071)
    ball(o, palette[j % 3 ? 1 : 0], x, 1.43 + 0.24 * r(), z, 0.61, 0.62, 0.62, 8)
    for (let k = 0; k < 3; k++) {
      let b = a + 2.09 * k
      ball(
        o,
        palette[1 === k ? 2 : 1],
        x + 0.31 * cos(b),
        1.92 + 0.15 * r(),
        z + 0.31 * sin(b),
        0.31,
        0.29,
        0.37,
        7,
      )
      const leaf = ball(o, palette[2], 1.66 * x, 1.51 + 0.16 * k, 1.66 * z, 0.13, 0.24, 0.092, 6)
      leaf.rotation.z = a + k
    }
    ball(o, j % 2 ? 0xff975b : 0xf34945, 1.67 * x, 1.32, 1.67 * z, 0.125, 0.145, 0.122, 7)
  }
  ball(o, palette[2], 0, 2.06, 0, 0.68, 0.55, 0.68, 9)
}

function pine(o, snow, r) {
  cyl(o, bark, 0, 0.45, 0, 0.152, 0.238, 0.94, 8)
  const start = r() * tau
  for (let j = 0; j < 5; j++) {
    const v = [],
      indices = [],
      radius = 1.08 - 0.146 * j,
      b = 0.52 + 0.374 * j
    for (let i = 0; i < 18; i++) {
      const a = start + (tau * i) / 18 + 0.32 * j,
        d = radius * (i % 2 ? 0.89 + 0.2 * r() : 0.55 + 0.17 * r())
      const x = cos(a) * d,
        z = sin(a) * d
      v.push(
        x,
        b + (i % 2 ? 0.13 * r() : 0.168) * radius,
        z,
        0.36 * x,
        b + 0.72 * radius,
        0.36 * z,
        0,
        b + 1.55 * radius,
        0,
      )
      const k = 3 * i,
        l = ((i + 1) % 18) * 3
      indices.push(k, k + 1, l + 1, k, l + 1, l, k + 1, k + 2, l + 1)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    mesh(
      o,
      geo,
      snow
        ? [0x215b6c, 0xa3cee0, 0x5196a3, 0xdaf5ff, 0xfafcff][j]
        : [0x215e56, 0x347556, 0x478a58, 0x6fa452, 0x91c054][j],
    )
  }
}

function rocks(o, snow) {
  for (const [x, z, s, c] of [
    [-0.21, -0.18, 0.891, 0x907b81],
    [0.57, 0.38, 0.49, 0xa4928e],
    [-0.6, 0.62, 0.37, 0xb39881],
    [0.68, -0.61, 0.312, 0x9f8278],
  ]) {
    const rock = mesh(o, new T.DodecahedronGeometry(1), snow ? 0x6f8fa6 : c, x, 0.58 * s, z)
    rock.scale.set(s, 0.94 * s, s)
    rock.rotation.set(0.26, x, 0.21)
    ball(o, snow ? 0xe9fcff : 0xbfa896, x, 1.34 * s, z, 0.71 * s, 0.23 * s, 0.67 * s, 7)
  }
}

function shelter(o, winter) {
  const sheet = (points, c) => {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
    geom.setIndex(4 === points.length ? [0, 1, 2, 0, 2, 3] : [0, 1, 2])
    geom.computeVertexNormals()
    mesh(o, geom, c)
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      let z = 0.58 * i - 1.2
      const panel = [
        [0, 1.67, z],
        [1.21 * s, 0, z],
        [1.21 * s, 0, z + 0.58],
        [0, 1.67, z + 0.58],
      ]
      sheet(s > 0 ? panel.reverse() : panel, winter ? (i % 2 ? 0xe55d3f : 0xf2864e) : i % 2 ? 0x287274 : 0x30666a)
      rod(o, 0x8aab85, [0, 1.67, z], [1.21 * s, 0.01, z], 0.021)
    }
    const flap = [
      [0, 1.64, 1.09],
      [1.19 * s, 0.015, 1.09],
      [0.62 * s, 0.015, 1.094],
    ]
    sheet(s > 0 ? flap.reverse() : flap, winter ? 0xffb455 : 0x489a8d)
    rod(o, ivory, [0, 1.68, 1.13], [1.24 * s, 0.01, 1.13], 0.042)
    rod(o, bark, [-0.09 * s, 1.84, 1.09], [1.14 * s, 0.01, 1.09], 0.051)
    rod(o, ivory, [0, 1.68, 1.08], [1.31 * s, 0, 1.36], 0.016)
    rod(o, bark, [1.31 * s, 0, 1.36], [1.35 * s, 0.18, 1.41], 0.04)
  }
  sheet(
    [
      [-1.21, 0, -1.2],
      [1.21, 0, -1.2],
      [0, 1.67, -1.2],
    ],
    0x367071,
  )
  sheet(
    [
      [-0.66, 0, 1],
      [0.66, 0, 1],
      [0, 1.54, 1],
    ],
    0x382239,
  )
  for (let i = 0; i < 4; i++) {
    box(o, i % 2 ? 0x994933 : 0xad673c, 0, 0.031, 1.036 + 0.084 * i, 1.17, 0.05, 0.083)
  }
  rod(o, winter ? 0xf6ffff : 16569492, [0, 1.69, -1.27], [0, 1.69, 1.22], winter ? 0.098 : 0.054)
  for (let j = 0; j < 5; j++) {
    const x = 0.073 * j - 0.86,
      y = 0.22 + 0.1 * j
    rod(o, 16569492, [x, y, 1.129], [x + 0.062, y - 0.038, 1.129], 0.021)
  }
  rod(o, bark, [0, 1.64, 1.2], [0, 1.29, 1.2], 0.018)
  cyl(o, 0xffbe28, 0, 1.21, 1.2, 0.098, 0.11, 0.223, 7)
  cyl(o, bark, 0, 1.346, 1.2, 0.057, 0.15, 0.071, 7)
}

function mesa(o, rng, wide = !1) {
  const rad = Array.from(
    {
      length: 16,
    },
    () => 0.86 + 0.27 * rng(),
  )
  const layers = wide
    ? [
        [1.38, -0.19],
        [1.15, 0.14],
        [1.04, 0.21],
        [0.95, 0.37],
        [0.84, 0.42],
        [0.82, 0.65],
        [0.79, 0.72],
        [0.81, 0.94],
        [0.72, 1],
      ]
    : [
        [1.55, -0.19],
        [1.19, 0.11],
        [0.87, 0.24],
        [0.64, 0.32],
        [0.59, 0.43],
        [0.55, 0.77],
        [0.51, 0.79],
        [0.53, 0.95],
        [0.45, 1],
      ]
  const colors = [0xe99777, 0xe2866b, 0xffb087, 0xda6e66, 0xda6c65, 0xffaa8a, 0xd36160, 0xff9975]
  const p = (k, i) => {
    const a = (tau * i) / 16,
      d = rad[i % 16] * layers[k][0] * 0.91
    return [d * cos(a), 2.46 * layers[k][1], d * sin(a) * 0.83]
  }
  for (let k = 0; k < 9; k++) {
    let v = []
    for (let i = 0; i < 16; i++) {
      8 === k
        ? v.push(...p(k, i + 1), ...p(k, i), 0, 2.46, 0)
        : v.push(...p(k, i), ...p(k + 1, i), ...p(k + 1, i + 1), ...p(k, i), ...p(k + 1, i + 1), ...p(k, i + 1))
    }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.computeVertexNormals()
    mesh(o, g, colors[k] ?? 0xffb68f)
  }
}

function palm(o) {
  ball(o, 0xffd68e, 0, 0.08, 0, 0.782, 0.28, 0.647, 9)
  rod(o, 0x945336, [0, 0.09, 0], [0.22, 1.19, 0], 0.235, 0.167)
  rod(o, 0xb56b40, [0.22, 1.18, 0], [0, 2.63, 0], 0.173, 0.116)
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10,
      b = group(o, 0, 2.55, 0)
    b.rotation.y = a
    const color = [0x247960, 0x60a947, 0xa6cc42][i % 3]
    const h = 0.17 + (i % 3) * 0.158
    ball(b, color, 0.51, h, 0, 0.65, 0.124, 0.27, 7).rotation.z = 0.95 * h
    ball(b, color, 1.072, h - 0.149, 0, 0.46, 0.087, 0.215, 7).rotation.z = -0.77
    i % 3 === 0 && ball(b, 0x975138, 0.193, -0.084, 0, 0.161, 0.194, 0.163, 7)
  }
}

function cactus(o, rng) {
  const h = 2.7,
    r = 0.1836,
    c = 0x428577
  function arm(x, b, d) {
    rod(o, c, [x, b, 0], [x, d - 0.6 * r, 0], r, 0.86 * r, 10)
    rod(o, 0x79a267, [x, d - 0.6 * r, 0], [x, d, 0], 0.87 * r, 0.38 * r, 10)
    for (let k of [-0.67, -0.19, 0.42]) {
      const z = r * Math.sqrt(1 - k * k)
      rod(o, 0x245846, [x + k * r, b, z], [x + k * r * 0.87, d - 0.6 * r, 0.87 * z], 0.072 * r, 0, 4)
    }
  }
  arm(0, 0, h)
  for (let i of [-1, 1]) {
    const b = (i < 0 ? 0.29 : 0.49) * h,
      a = i * h * (0.09 * rng() + 0.135)
    rod(o, c, [0, b, 0], [a, b + 0.038 * h, 0], r, r)
    arm(a, b, b + h * (0.23 + 0.19 * rng()))
    ball(o, 0xff5750, a, b + 0.783, r, 0.113, 0.15, 0.107, 7)
    ball(o, 0xb96347, 0.56 * i, 0.176, 0.27, 0.42, 0.34, 0.51, 7)
  }
  ball(o, 0xee8955, 0, 0.195, 0, 0.91, 0.46, 0.79, 8)
}

function fox(o, snow) {
  const fur = snow ? 0xeef5ff : 0xe67937
  ball(o, 0x976452, 0, 0.22, 0, 1.05, 0.46, 1.02, 9)
  ball(o, fur, 0, 0.75, -0.18, 0.89, 0.59, 0.71)
  ball(o, fur, 0.236, 1.11, 0.29, 0.61, 0.51, 0.46)
  for (const d of [-1, 1]) {
    const x = 0.22 + 0.32 * d
    cyl(o, fur, x, 1.566, 0.28, 0.027, 0.205, 0.473, 5).rotation.z = 0.28 * -d
    ball(o, ivory, x, 1.443, 0.399, 0.112, 0.179, 0.086, 7)
    ball(o, ivory, x, 1.03, 0.58, 0.284, 0.182, 0.192, 8)
    rod(o, 3941428, [x - 0.08, 1.156, 0.73], [x + 0.09, 1.143, 0.73], 0.028)
  }
  ball(o, 3941428, 0.22, 1.026, 0.79, 0.09, 0.067, 0.052, 7)
  ball(o, fur, -0.36, 0.74, 0.54, 0.58, 0.27, 0.24, 9)
  ball(o, ivory, -0.027, 0.733, 0.568, 0.313, 0.227, 0.23, 8)
}

function bridge(o) {
  for (let j = 0; j < 11; j++) {
    const x = 0.383 * (j - 5)
    box(o, j % 2 ? 0xcb744a : 0xf0a863, x, 0.067, 0, 0.366, 0.139, 3.88, 0.031)
    for (const s of [-1, 1]) {
      cyl(o, 0x824335, x, 0.145, 1.56 * s, 0.05, 0.05, 0.025, 6)
    }
  }
  for (const z of [-1.865, 1.865]) {
    rod(o, bark, [-2, 0.19, z], [2, 0.19, z], 0.109)
    for (let x = -1.88; x < 2; x += 1.88) {
      cyl(o, bark, x, 0.26, z, 0.139, 0.164, 0.49, 9)
      cyl(o, ivory, x, 0.519, z, 0.133, 0.139, 0.04, 9)
    }
  }
}

function thicket(o, snow, dry) {
  for (let i = 0; i < 8; i++) {
    let a = (tau * i) / 8
    ball(
      o,
      i % 3 ? 0x418565 : 0x65af54,
      0.56 * cos(a),
      0.467 + 0.1 * cos(2 * i),
      0.58 * sin(a),
      0.529,
      0.628,
      0.561,
      7,
    )
    i % 2 &&
      ball(o, dry ? 0xff8540 : snow ? 0xe3fbff : 0xaacf51, 0.61 * cos(a), 1, 0.6 * sin(a), 0.405, 0.271, 0.419, 6)
  }
  ball(o, snow ? 0xf1ffff : 0x89bd4e, 0, 1.06, 0, 0.66, 0.419, 0.632, 8)
}

export function wilderness(parent, world, mat, low, well) {
  const root = group(parent),
    disposeFloor = meadow(root, world, low)
  const { id, rows } = world,
    r = random(673),
    snow = 'winter' === id,
    dry = 'desert' === id
  const batches = new Map()
  function place(k, x, z, size = 1, angle = 0, h = size) {
    batches.has(k) || batches.set(k, [])
    batches.get(k).push([x, z, size, angle, h])
  }
  const builders = {
    A: (o) => shelter(o, snow),
    T: (o) => oak(o, leaves[id], r),
    P: (o) => pine(o, snow, r),
    R: (o) => (dry ? mesa(o, r) : rocks(o, snow)),
    K: (o) => cactus(o, r),
    F: (o) => fox(o, snow),
    G: (o) => thicket(o, snow, dry),
    W: well,
    '=': bridge,
    ridge: (o) => mesa(o, r, !0),
    palm,
    C: (o) => {
      for (const d of [-1, 1]) {
        box(o, snow ? 0xb1b3ee : dry ? 0xff977d : 0xffacbf, 0.496 * d, 0.62, 0, 0.997, 1.29, 1.99, 0.312)
        ball(o, ivory, 0.45 * d, 1.264, 0.34, 0.12, 0.055, 0.115, 6)
      }
    },
  }
  for (let j = 0; j < 23; j++) {
    for (let i = 0; i < 23; i++) {
      const k = rows[j][i],
        x = 2 * i - 22,
        z = 2 * j - 22
      if ('X' === k) {
        if (dry) {
          const interior = [
            [-1, 0],
            [1, 0],
            [0, 1],
            [0, -1],
          ].every(([a, b]) => 'X' === (rows[j + b]?.[i + a] ?? 'X'))
          interior
            ? r() > 0.49 && place('ridge', x, z, 1.89 + 0.76 * r(), 3 * r(), 0.67 + 1.16 * r())
            : place(r() < 0.22 ? 'K' : 'ridge', x, z, 1.02, 3 * r(), 0.28 + 0.48 * r())
        } else {
          !snow && r() > 0.45
            ? place('T', x, z, 0.9 + 0.19 * r(), 3 * r(), 0.81 + 0.47 * r())
            : r() > 0.28
              ? place('P', x, z, 0.74 + 0.39 * r(), 3 * r(), 0.66 + 0.7 * r())
              : place('R', x, z, 0.95, 3 * r(), 0.67)
        }
      } else if ('A' === k || '=' === k || '|' === k) {
        if (rows[j - 1]?.[i] === k || rows[j][i - 1] === k) {
          continue
        }
        'A' === k
          ? place(k, x + 1, z + 1, 1.49, x > 0 ? -0.065 : 0.065, 1.42)
          : place('=', x + 1, z + 1, 1, '|' === k ? Math.PI / 2 : 0)
      } else if (k in builders) {
        const wild = 'RTP'.includes(k)
        place(k, x, z, 1, wild ? r() * tau : 0, wild ? 0.73 + 0.27 * r() : 1)
      }
    }
  }
  if (dry) {
    for (const s of [-1, 1]) {
      place('palm', 12 * s, 12 * -s, 0.91, 1.21 * s)
      place('palm', 8 * s, 6 * -s, 0.71, 2 * s)
    }
  }
  for (let i = 0; i < 96; i++) {
    const a = (i * tau) / 96,
      d = (25.45 + 5.7 * r()) / Math.max(Math.abs(sin(a)), Math.abs(cos(a)))
    const x = d * cos(a),
      z = d * sin(a)
    if (dry && Math.abs(x) < 4) {
      continue
    }
    const key = dry ? (r() < 0.28 ? 'K' : 'ridge') : snow || r() < 0.56 ? 'P' : 'T'
    const size = 0.7 + (d > 29 ? 1.51 : 1.03) * r()
    place(key, x, z, 'ridge' === key ? 1.55 * size : size, a, size * (z > 23 ? 0.76 : 1.34))
  }
  const dispose = [disposeFloor],
    dummy = new T.Object3D()
  for (const [key, positions] of batches) {
    const model = group()
    builders[key](model)
    const { geometry } = merge(model, mat)
    const objects = new T.InstancedMesh(geometry, mat, positions.length)
    objects.castShadow = objects.receiveShadow = !0
    positions.forEach(([x, z, w, a, h], i) => {
      dummy.position.set(x, 0, z)
      dummy.rotation.y = a
      dummy.scale.set(w, h, w)
      dummy.updateMatrix()
      objects.setMatrixAt(i, dummy.matrix)
    })
    root.add(objects)
    dispose.push(() => {
      objects.dispose()
      geometry.dispose()
    })
  }
  return () => {
    parent.remove(root)
    for (const release of dispose) {
      release()
    }
  }
}
