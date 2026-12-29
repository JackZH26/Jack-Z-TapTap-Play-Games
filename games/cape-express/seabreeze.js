import * as T from './three.module.min.js'

const tau = 2 * Math.PI

const v = (...p) => new T.Vector3(...p)

const cream = 0xfff4d4,
  red = 0xc7492e,
  black = 0x233041

const egg = new T.SphereGeometry(0.5, 12, 8)

const beam = new T.CylinderGeometry(0.5, 0.5, 1, 6)

const cube = new T.BoxGeometry()

function model(draw) {
  const position = [],
    color = [],
    index = []
  const p = v(),
    c = new T.Color(),
    up = v(0, 1, 0)
  function vertex(x, y, z, ink) {
    position.push(x, y, z)
    c.setHex(ink)
    color.push(c.r, c.g, c.b)
  }
  function part(g, ink, center, size, rot) {
    const attr = g.attributes.position,
      base = position.length / 3
    const q = rot?.isQuaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0])))
    const m = new T.Matrix4().compose(v(...center), q, v(...size))
    for (let i = 0; i < attr.count; i++) {
      p.fromBufferAttribute(attr, i).applyMatrix4(m)
      vertex(p.x, p.y, p.z, ink)
    }
    for (const k of g.index.array) {
      index.push(base + k)
    }
  }
  draw({
    part,
    face: function face(ink, ...points) {
      const n = position.length / 3
      for (const a of points) {
        vertex(...a, ink)
      }
      for (let i = 1; i + 1 < points.length; i++) {
        index.push(n, n + i, n + i + 1)
      }
    },
    bar: function bar(ink, a, b, w) {
      const axis = v(...b).sub(v(...a)),
        mid = v(...a).lerp(v(...b), 0.5)
      part(
        beam,
        ink,
        mid.toArray(),
        [w, axis.length(), w],
        new T.Quaternion().setFromUnitVectors(up, axis.normalize()),
      )
    },
  })
  const g = new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.computeVertexNormals()
  return g
}

function instances(group, n, draw) {
  const mat = new T.MeshLambertMaterial({
    vertexColors: !0,
    side: T.DoubleSide,
  })
  const m = new T.InstancedMesh(model(draw), mat, n)
  const at = new T.Object3D()
  m.frustumCulled = !1
  group.add(m)
  return (i, x, y, z, yaw = 0, pitch = 0, roll = 0, size = 1) => {
    at.position.set(x, y, z)
    at.rotation.set(pitch, yaw, roll, 'YXZ')
    at.scale.setScalar(size)
    at.updateMatrix()
    m.setMatrixAt(i, at.matrix)
    i === n - 1 && (m.instanceMatrix.needsUpdate = !0)
  }
}

function balloon(accent) {
  return ({ face, bar, part }) => {
    const rings = [
      [-4.7, 0.88],
      [-4.27, 1.17],
      [-3.47, 1.58],
      [-2.4, 2.48],
      [-1.18, 3.41],
      [0.49, 4.03],
      [1.91, 4.18],
      [3.13, 3.89],
      [4.16, 3.035],
      [4.91, 1.72],
      [5.15, 0.69],
      [5.17, 0],
    ]
    const pt = (k, i) => {
      const [y, w] = rings[i],
        a = (k * tau) / 48,
        r = w * (1 + 0.032 * Math.sin((k * Math.PI) / 4) ** 2)
      return [r * Math.cos(a), y, r * Math.sin(a)]
    }
    for (let i = 0; i < rings.length - 1; i++) {
      for (let k = 0; k < 48; k++) {
        const primary = Math.floor(k / 4) % 2 === 0
        const ink = 1 === i || 8 === i ? 0xe9a039 : 0 === i ? black : primary !== (4 === i) ? accent : cream
        face(ink, pt(k, i), pt(k + 1, i), pt(k + 1, i + 1), pt(k, i + 1))
      }
    }
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        bar(black, [0.65 * x, -4.51, 0.65 * z], [0.46 * x, -6.18, 0.46 * z], 0.044)
      }
    }
    part(cube, 0x673925, [0, -6.48, 0], [1.08, 0.91, 0.92])
    part(cube, 0xb97632, [0, -6.09, 0], [1.19, 0.16, 1.02])
    part(egg, 0xff9320, [0, -5.04, 0], [0.36, 0.75, 0.36])
  }
}

function paraglider({ face, bar, part }) {
  const edge = (u, d) => [
    5.9 * u,
    4.19 - 2.31 * u * u - 0.86 * u ** 6 + 0.4 * Math.sin(Math.PI * d) + 0.114 * Math.sin(12 * Math.PI * u) ** 2,
    (d - 0.5) * (2.29 - 0.71 * u * u) + 1.51 * u * u,
  ]
  for (let k = -24; k < 24; k++) {
    const a = k / 24,
      b = (k + 1) / 24
    for (let j = 0; j < 5; j++) {
      const ink = Math.abs(k) >= 20 ? 1336961 : 0 === j ? red : 1 === j ? cream : 4 === j ? 0xf8ab39 : 0xe85032
      face(ink, edge(a, j / 5), edge(b, j / 5), edge(b, (j + 1) / 5), edge(a, (j + 1) / 5))
    }
    k % 6 === 0 && bar(0x4f4f48, edge(a, 0.37), [0.28 * Math.sign(k), -1.55, 0.05], 0.023)
  }
  part(egg, black, [0, -1.88, 0], [0.73, 1.31, 0.95], [-0.37, 0, 0])
  part(egg, 0xe4812d, [0, -1.08, -0.27], [0.49, 0.49, 0.49])
  for (const d of [-1, 1]) {
    bar(black, [0.25 * d, -1.53, 0], [0.58 * d, -1.03, -0.37], 0.117)
    bar(black, [0.18 * d, -2.19, 0], [0.23 * d, -2.43, -0.87], 0.196)
    bar(black, [0.23 * d, -2.43, -0.87], [0.23 * d, -3, -0.94], 0.162)
  }
}

function plane({ part, bar, face }) {
  part(egg, cream, [0, 0, 0], [8.92, 1.47, 1.52])
  part(egg, red, [3.31, 0.02, 0], [2.19, 1.26, 1.42])
  part(egg, black, [1, 0.559, 0], [2.67, 1.21, 1.408])
  part(egg, cream, [0.673, 0.999, 0], [2.06, 0.26, 14.18])
  part(egg, cream, [-3.42, 0.38, 0], [1.31, 0.169, 4.75])
  face(red, [-4.34, 0.18, 0], [-4.74, 2.29, 0], [-3.94, 2.27, 0], [-2.57, 0.11, 0])
  for (const d of [-1, 1]) {
    part(egg, red, [0.67, 0.998, 6.38 * d], [1.14, 0.199, 1.63])
    bar(red, [-3, 0.06, 0.474 * d], [2.87, -0.196, 0.646 * d], 0.122)
    bar(black, [0.44, -0.51, 0.58 * d], [0.46, 0.952, 4.84 * d], 0.071)
    part(egg, 0xb4bab5, [0.53, -1.61, 1.31 * d], [5.16, 0.54, 0.545])
    for (const x of [-0.87, 1.81]) {
      bar(black, [x, -0.37, 0.324 * d], [x, -1.61, 1.31 * d], 0.098)
    }
  }
  part(egg, black, [4.402, 0, 0], [0.415, 0.417, 0.417])
}

function skyLife(root) {
  const balloons = [instances(root, 3, balloon(0xcf4629)), instances(root, 2, balloon(1336961))]
  const envelopes = [
    [288, 21, -236, 1.47],
    [-208, 23, -209, 1.28],
    [49, 38, -58, 1.69],
    [257, 17, -244, 0.91],
    [-244, 29, -176, 1.02],
  ]
  const wing = instances(root, 3, paraglider)
  const fly = instances(root, 1, plane)
  const prop = instances(root, 1, ({ part }) => part(egg, 0x655745, [0, 0, 0], [0.083, 2.85, 0.107]))
  const gull = instances(root, 22, ({ part, face }) => {
    part(egg, cream, [0, 0, 0], [0.95, 0.212, 0.211])
    part(egg, cream, [0.329, 0.076, 0], [0.292, 0.221, 0.218])
    face(0xcba661, [0.39, 0.132, 0], [0.657, 0.077, 0], [0.373, 0.014, 0])
    face(cream, [-0.19, 0, 0], [-0.639, 0.061, -0.206], [-0.639, 0.061, 0.206])
  })
  const wings = [-1, 1].map((d) =>
    instances(root, 22, ({ face }) => {
      face(cream, [0.244, 0, 0], [0.245, 0.214, 0.598 * d], [-0.028, 0.167, 0.912 * d], [-0.247, 0, 0])
      face(cream, [0.245, 0.214, 0.598 * d], [-0.187, 0.169, 1.173 * d], [-0.028, 0.167, 0.912 * d])
      face(black, [-0.187, 0.169, 1.173 * d], [-0.593, 0.13, 1.482 * d], [-0.028, 0.167, 0.912 * d])
    }),
  )
  return (t, driving) => {
    envelopes.forEach(([x, y, z, s], i) => {
      const phase = 0.062 * t + 1.84 * i
      balloons[+(i >= 3)](
        i % 3,
        x + 11 * Math.sin(phase),
        y + 1.9 * Math.sin(1.6 * phase),
        z + 9 * Math.cos(phase),
        0.29 * phase,
        0,
        0,
        s,
      )
    })
    for (let i = 0; i < 3; i++) {
      const q = 0.159 * t + 2.38 * i
      wing(
        i,
        [197, -136, -244][i] + 29 * Math.cos(q),
        [13, 15, 17][i] + (driving ? 7 : 0) + 2.17 * Math.cos(2 * q),
        [-196, -107, -36][i] + 22 * Math.sin(q),
        Math.PI - q,
        0.054,
        0.23 * Math.sin(q),
        1.05,
      )
    }
    const a = 0.092 * (t - 29) + 1
    const x = 262 * Math.cos(a),
      z = -104 - 169 * Math.sin(a),
      y = 27 + 6 * Math.cos(0.7 * a)
    const heading = Math.atan2(169 * Math.cos(a), -262 * Math.sin(a))
    fly(0, x, y, z, heading, 0.117, 0.045, 1.21)
    prop(0, x + 5.39 * Math.cos(heading), y + 0.24, z - 5.39 * Math.sin(heading), heading, 37 * t, 0, 1.21)
    for (let i = 0; i < 22; i++) {
      const n = i % 6,
        j = Math.floor(i / 6),
        q = t * (0.228 + 0.006 * n) + 0.231 * n + 2.43 * j
      const angle = -q - Math.PI / 2
      const x = [203, 64, -83, -197][j] + (26 + 1.85 * n) * Math.cos(q)
      const z = [-89, -151, -139, -92][j] + (26 + 1.85 * n) * Math.sin(q)
      const y = (driving ? 18.73 : 5.73) + 1.57 * Math.sin(2 * q + n) + 0.831 * n
      const flap = 0.076 + 0.593 * Math.sin(8.16 * t + n) * Math.max(0, Math.sin(2.4 * q))
      const size = 1 + 0.065 * n
      gull(i, x, y, z, angle, 0.136, 0.021, size)
      for (let k = 0; k < 2; k++) {
        wings[k](i, x, y, z, angle, 0.136 + (k ? 1 : -1) * flap, 0.021, size)
      }
    }
  }
}

const pebble = new T.SphereGeometry(0.5, 7, 4)

function coral(ink, tip) {
  return ({ part, bar }) => {
    part(egg, 0x304f54, [0, -0.19, 0], [3.92, 1.28, 3.18])
    for (let j = 0; j < 9; j++) {
      const a = 2.4 * j,
        x = Math.cos(a),
        z = Math.sin(a)
      const h = 0.723 + 0.553 * Math.cos(j)
      const end = [x, h, z]
      bar(ink, [0.55 * x, 0.02, 0.55 * z], end, 0.196)
      for (const d of [-1, 1]) {
        const joint = [1.13 * x + 0.339 * d * z, h + 0.271, 1.13 * z - 0.339 * d * x]
        bar(ink, end, joint, 0.132)
        bar(tip, joint, [joint[0] + 0.091 * x, h + 0.549, joint[2]], 0.11)
      }
      part(pebble, j % 3 ? 0xdbc16e : 0x955f81, [1.242 * x, 0.311, 1.243 * z], [1.016, 0.233, 0.926])
      part(pebble, 0x8c7547, [1.242 * x, 0.409, 1.243 * z], [0.77, 0.086, 0.668])
    }
  }
}

function reefLife(scene) {
  const waterLight = new T.DirectionalLight(0xdcffff, 2.28)
  waterLight.position.set(11, 26, -8)
  scene.add(waterLight, new T.HemisphereLight(0xb7efff, 0x377578, 1.85))
  const colonies = [
    instances(scene, 30, coral(0xeb5742, 0xffab75)),
    instances(scene, 30, coral(0xa34b92, 0xffaba3)),
  ]
  ;[
    [112, -162],
    [60, -161],
    [36, -132],
    [4, -165],
    [-36, -125],
    [-82, -160],
    [-104, -128],
    [-137, -164],
    [151, -126],
    [-160, -124],
  ].forEach(([x, z], i) => {
    for (let j = 0; j < 6; j++) {
      const a = 2.36 * j + 4.39 * i
      colonies[j % 2](
        3 * i + Math.floor(j / 2),
        x + Math.cos(a) * j * 1.644,
        -6.02,
        z + Math.sin(a) * j * 0.876,
        a,
        0,
        0,
        1.28 - 0.127 * j,
      )
    }
  })
  const fish = instances(scene, 84, ({ part, face }) => {
    part(egg, 0xffb93d, [0, 0, 0], [1.39, 0.614, 0.423])
    for (const x of [-0.27, 0.133]) {
      part(egg, 0x25374a, [x, 0, 0], [0.166, 0.626, 0.435])
    }
    face(0xffdf68, [-0.422, 0, 0], [-1.04, 0.39, 0.073], [-1.04, -0.374, 0.073])
    for (const d of [-1, 1]) {
      part(egg, black, [0.447, 0.071, 0.148 * d], [0.106, 0.099, 0.074])
    }
  })
  const turtles = instances(scene, 5, ({ part, face }) => {
    part(egg, 0x648974, [0, 0, 0], [2.38, 0.769, 1.82])
    part(egg, 0x383e27, [-0.064, 0.107, 0], [2.181, 0.757, 1.643])
    for (let j = 0; j < 7; j++) {
      const d = 6 === j ? 0 : 1
      part(
        egg,
        j % 2 ? 0x8b8744 : 0x777333,
        [0.621 * Math.sin((tau * j) / 6) * d, 0.45 - 0.095 * d, 0.491 * Math.cos((tau * j) / 6) * d],
        [0.616, 0.13, 0.438],
      )
    }
    part(egg, 0x86ad78, [1.284, 0.042, 0], [0.787, 0.464, 0.5])
    for (const d of [-1, 1]) {
      part(egg, 0x131f1b, [1.467, 0.134, 0.195 * d], [0.119, 0.12, 0.093])
      face(0x4e735f, [-0.52, 0, 0.54 * d], [-1.38, 0, 1.06 * d], [-1.13, 0, 0.46 * d])
    }
  })
  const fins = [-1, 1].map((d) =>
    instances(scene, 5, ({ face }) => {
      face(
        0x658661,
        [0.31, 0.06, 0.452 * d],
        [1.027, 0.056, 0.543 * d],
        [0.614, 0.017, 1.494 * d],
        [-0.26, -0.056, 2.019 * d],
        [0.089, 0.02, 1.135 * d],
      )
    }),
  )
  const rays = instances(scene, 4, ({ face, bar, part }) => {
    part(egg, 0x183744, [0, 0, 0], [2.051, 0.395, 1.19])
    bar(0x203643, [-0.76, 0, 0], [-3.71, 0.18, 0], 0.071)
    for (const d of [-1, 1]) {
      face(
        0x163e50,
        [0.946, 0, 0],
        [0.24, 0.14, 1.48 * d],
        [-0.935, 0.45, 2.21 * d],
        [-0.65, 0.056, 0.661 * d],
        [-0.98, 0, 0],
      )
      bar(0x1a4850, [0.529, 0, 0.38 * d], [1.236, 0.152, 0.547 * d], 0.151)
    }
  })
  return (time) => {
    for (let i = 0; i < 84; i++) {
      const j = Math.floor(i / 14),
        k = i % 14
      const a = 0.37 * time + 9 * j + (k % 5) * 0.17
      const r = 5.6 + 1.963 * Math.sin(18.3 * k)
      fish(
        i,
        134 - 50 * j + r * Math.cos(a) + (k % 4) * 1.41,
        0.35 * Math.sin(k + time) - 4.48,
        (j % 2 ? 17 : -17) - 144 + r * Math.sin(a),
        -a - Math.PI / 2 + 0.21 * Math.sin(8 * time + k),
        0.36,
        0.102,
        1.09 + 0.28 * Math.sin(7 * i),
      )
    }
    for (let i = 0; i < 5; i++) {
      const a = 0.176 * time + 1.76 * i
      const x = 118 - 55 * i + 8 * Math.cos(a),
        z = (i % 2 ? 15 : -15) - 144 + 4.81 * Math.sin(a)
      const yaw = Math.atan2(-4.81 * Math.cos(a), -8 * Math.sin(a)),
        y = 0.19 * Math.cos(1.29 * time + i) - 3.91
      turtles(i, x, y, z, yaw, 0, 0.056, 1.24)
      for (let k = 0; k < 2; k++) {
        fins[k](i, x, y, z, yaw, 0.31 * (k ? 1 : -1) * Math.cos(2.88 * time + i), 0.056, 1.24)
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = 0.213 * time + 2.14 * i
      rays(
        i,
        88 - 69 * i + 10 * Math.cos(a),
        0.22 * Math.sin(6 * a) - 4.414,
        (i % 2 ? -16 : 16) - 144 + 6 * Math.sin(a),
        Math.atan2(-6 * Math.cos(a), -10 * Math.sin(a)),
        0.178 * Math.cos(7 * a),
        0.029,
        1.325,
      )
    }
  }
}

function dolphin({ part, face }) {
  const sections = [
    [-1.58, -0.318, 0.077],
    [-1.08, -0.14, 0.148],
    [-0.61, 0.016, 0.236],
    [-0.133, 0.067, 0.343],
    [0.51, 0.057, 0.379],
    [0.92, 0.029, 0.314],
    [1.134, 0.014, 0.22],
    [1.268, -0.053, 0.112],
    [1.632, -0.091, 0.061],
    [1.71, -0.098, 0.005],
  ]
  const flank = (i, j) => {
    const [x, h, r] = sections[i],
      a = (tau * j) / 16
    return [x, h + r * Math.cos(a), r * Math.sin(a)]
  }
  for (let i = 1; i < sections.length; i++) {
    for (let j = 0; j < 16; j++) {
      face(
        j >= 6 && j <= 9 ? 0xbfcdd1 : j >= 4 && j <= 11 ? 0x6f929f : 3625836,
        flank(i - 1, j),
        flank(i, j),
        flank(i, j + 1),
        flank(i - 1, j + 1),
      )
    }
  }
  face(3625836, [0.21, 0.392, 0], [-0.115, 0.778, 0], [-0.253, 0.793, 0], [-0.207, 0.536, 0], [-0.467, 0.298, 0])
  for (const d of [-1, 1]) {
    face(
      3625836,
      [-1.319, -0.243, 0],
      [-1.517, -0.29, 0.48 * d],
      [-1.84, -0.183, 0.71 * d],
      [-1.726, -0.28, 0.266 * d],
      [-1.562, -0.319, 0],
    )
    face(
      3625836,
      [0.694, 0.03, 0.276 * d],
      [0.426, -0.136, 0.63 * d],
      [0.041, -0.191, 0.811 * d],
      [0.221, -0.16, 0.471 * d],
      [0.318, -0.034, 0.266 * d],
    )
    part(egg, black, [0.97, 0.063, 0.293 * d], [0.081, 0.084, 0.049])
  }
}

function pod(ocean, under) {
  const air = instances(ocean, 3, dolphin),
    water = instances(under, 3, dolphin)
  const spray = instances(ocean, 3, ({ part }) => {
    for (let j = 0; j < 38; j++) {
      const a = (tau * j) / 38,
        r = 0.843 + 0.24 * Math.sin(14.74 * j)
      part(
        egg,
        j % 2 ? 0xcbe7e9 : 0xe3fbfa,
        [0.966 * r * Math.cos(a), 0.143 * Math.cos(9 * j), 0.529 * r * Math.sin(a)],
        [0.085 + 0.179 * Math.cos(j) ** 2, 0.057 + 0.235 * Math.sin(3.79 * j) ** 2, 0.09],
      )
    }
  })
  const path = (t, i) => {
    const a = 0.251 * (t - 39) + 1.51 - 0.076 * i
    return [
      108 + 31 * Math.cos(a),
      4.18 * Math.sin(a) - 129 + 2.37 * i,
      Math.atan2(-4.18 * Math.cos(a), -31 * Math.sin(a)),
    ]
  }
  return (t) => {
    for (let i = 0; i < 3; i++) {
      const phase = ((((t - 39.18 - 0.408 * i) % 3.22) + 4.83) % 3.22) - 1.61
      const [x, z, yaw] = path(t, i)
      const h = 1.43 - 4.91 * phase * phase
      const y = -3.2 + Math.max(-1.35, h)
      const tilt = Math.atan2(-9.82 * phase, 7.91) * Math.min(1, 2 * Math.max(0, 1.33 + h))
      const size = 2 === i ? 0.821 : 1.14
      air(i, x, y, z, yaw, 0, tilt, size)
      water(i, x, y, z, yaw, 0, tilt, size)
      const dt = phase < 0 ? phase + 0.615 : phase - 0.465
      const [sx, sz] = path(t - dt, i)
      const width = dt > 0 && dt < 0.76 ? Math.sin((dt * Math.PI) / 0.76) ** 0.56 * 1.36 : 0
      spray(i, sx, width > 0 ? -3.17 : -10, sz, yaw, 0, 0, Math.max(0.001, width))
    }
  }
}

export function seaLife(ocean) {
  const sky = skyLife(ocean),
    submerged = new T.Scene(),
    swim = reefLife(submerged),
    dolphins = pod(ocean, submerged)
  const floor = new T.WebGLRenderTarget(1, 1)
  const clear = new T.Color()
  let tick = 0
  return (r, cam, t, quality, driving) => {
    sky(t, driving)
    dolphins(t)
    if (cam.position.z > -32 || Math.abs(cam.position.x) > 246) {
      return null
    }
    if (driving && tick++ % 2 !== 0 && floor.width > 1) {
      return floor.texture
    }
    swim(t)
    const previous = r.getRenderTarget(),
      alpha = r.getClearAlpha()
    r.getClearColor(clear)
    const { width, height } = r.domElement
    const scale = Math.min(1, [320, 480, 640][quality ?? 2] / Math.max(width, height))
    const fw = Math.max(1, Math.ceil(width * scale))
    const fh = Math.max(1, Math.ceil(height * scale))
    ;(floor.width === fw && floor.height === fh) || floor.setSize(fw, fh)
    try {
      r.setRenderTarget(floor)
      r.setClearColor(0, 0)
      r.render(submerged, cam)
    } finally {
      r.setRenderTarget(previous)
      r.setClearColor(clear, alpha)
    }
    return floor.texture
  }
}
