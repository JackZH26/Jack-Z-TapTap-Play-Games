import * as T from 'three'
import { V, C, pi, tau, sin, cos, group } from '../../grove/common.js'

// Ordered by the nine supplied concept drawings. Construction is local to
// each character. The caller sets final units, origin and stable part names.
export function grovekin(api) {
  const {
    part,
    oval,
    tube,
    loft,
    eye,
    claw,
    frill,
    toes,
    surface,
    skin,
    glass,
    shine,
    shimmer,
    blend,
    mix,
    smooth,
    clamp,
    rnd,
  } = api
  const { pow, exp, sqrt, max, min, abs, atan2, hypot } = Math
  const sides = [-1, 1],
    ink = 0x190e1a,
    ivory = 0xfff9dd
  const ring = (p, c, x, y, z, rx, ry, w, mat = skin) => {
    const points = Array.from({ length: 41 }, (_, i) => [
      x + rx * cos((i * tau) / 40),
      y + ry * sin((i * tau) / 40),
      z,
    ])
    return tube(p, c, points, w, 1, 8, 40, mat)
  }
  function cap(p, c, x, y, z, w, h, d, round = 0.68, mat = skin) {
    const m = oval(p, c, x, y, z, w, h, d, 32, mat)
    const g = m.geometry,
      a = g.attributes.position
    for (let i = 0; i < a.count; i++)
      for (let j = 0; j < 3; j++) {
        const val = a.getComponent(i, j)
        a.setComponent(i, j, Math.sign(val) * pow(abs(val), round))
      }
    g.computeVertexNormals()
    return m
  }
  const curve = (p, c, x, y, z, w, h, r = 0.003, depth = 0) => {
    const pts = Array.from({ length: 17 }, (_, j) => {
      const q = j / 8 - 1
      return [x + w * q, y + h * q * q, z - depth * q * q]
    })
    return tube(
      p,
      c,
      pts,
      pts.map((_, j) => 0.0002 + r * sin((pi * j) / 16) ** 0.46),
      1,
      7,
      23,
    )
  }
  function iris(p, x, y, z, r, color, pupil = 0.5, outer = 0xf8fbf5) {
    const g = group(p, 'Iris', x, y, z)
    oval(g, outer, 0, 0, 0, r, r, 0.36 * r, 25, glass)
    oval(
      g,
      (x, y) => blend(color, 0x141528, 0.13 + 0.47 * y + 0.6 * smooth(0.77, 0.99, hypot(x, y))),
      0,
      0,
      r * 0.22,
      r * 0.864,
      r * 0.883,
      r * 0.231,
      28,
      glass,
    )
    oval(g, 0x090e19, 0, 0, r * 0.421, r * pupil, r * pupil * 1.064, 0.094 * r, 20, glass)
    return g
  }
  function spotted() {
    const body = part('Jade globe')
    const jade = 0x3f874e
    const m = oval(
      body,
      (x, y, z) => {
        const k = atan2(x, z),
          u = k * 4.55,
          v = y * 5.23
        const dot = hypot(u - Math.round(u), v - Math.round(v))
        const f = hypot(x * 0.98, (y - 0.322) * 1.78)
        const gold = blend(jade, 0xffcb5a, (1 - smooth(0.077, 0.135, dot)) * smooth(-0.47, -0.16, y))
        const patch = 1 - smooth(0.63, 0.666, f)
        return blend(
          gold,
          0xb9dd45,
          z > 0 ? max(patch, (1 - smooth(0.05, 0.09, abs(x))) * smooth(0.38, 0.56, y)) : 0,
        )
      },
      0,
      0.423,
      0,
      0.346,
      0.342,
      0.312,
      124,
      glass,
    )
    const gloss = part('Peach lips')
    oval(
      gloss,
      (x, y, z) => blend(0xb95746, 0xffb187, 0.69 + 0.26 * y),
      0,
      0.531,
      0.279,
      0.228,
      0.116,
      0.066,
      48,
      glass,
    )
    curve(gloss, 0x6b2d20, 0, 0.562, 0.346, 0.18, -0.02, 0.007, 0.024)
    curve(gloss, 0xffbe97, 0, 0.582, 0.341, 0.17, -0.019, 0.004, 0.024)
    for (let s of sides) {
      const stalk = part('Periscope')
      tube(
        stalk,
        jade,
        [
          [0.127 * s, 0.691, 0],
          [0.117 * s, 0.785, 0],
          [0.123 * s, 0.869, 0.007],
          [0.151 * s, 0.929, 0.019],
        ],
        [0.07, 0.035, 0.024, 0.033],
        1,
        15,
      )
      oval(stalk, 0xb6cb2c, 0.155 * s, 0.939, 0.02, 0.07, 0.072, 0.066, 24, glass)
      const g = iris(stalk, s * 0.155, 0.941, 0.079, 0.047, 0x489e8e, 0.33, 0x17351f)
      g.rotation.y = 0.077 * s
      oval(g, 0xffffff, -0.012, 0.013, 0.023, 0.0038, 0.0038, 0.001, 8, shine)
      const foot = part('Stubby foot')
      cap(foot, jade, 0.13 * s, 0.076, 0, 0.059, 0.076, 0.079, 0.56, glass)
      for (let j = 0; j < 2; j++) {
        const arm = part(j ? 'Rear tendrils' : 'Dew tendrils')
        for (let i = 0; i < 3; i++) {
          const y = 0.315 + i * 0.116,
            z = j ? -0.158 : 0.029,
            dy = [-0.055, 0.072, 0.149][i]
          const w = (i === 2 ? 0.424 : 0.561) * (j ? 0.94 : 1)
          const x0 = i === 2 ? 0.224 : 0.275
          const pts = [
            [s * x0, y, z],
            [s * (x0 + 0.092), y + 0.19 * dy, z],
            [s * (w - 0.064), y + 0.67 * dy, z - 0.007],
            [s * w, y + dy, z],
            [s * (w + 0.033), y + dy * 1.13, z + 0.007],
            [s * (w + 0.042), y + dy * 1.15, z],
          ]
          tube(
            arm,
            (t) => blend(jade, 0xd6ed3c, smooth(0.238, 0.9, t)),
            pts,
            [0.051, 0.026, 0.048, 0.055, 0.037, 0.002],
            1,
            13,
            23,
            glass,
          )
        }
      }
    }
  }
  function rabbit() {
    const green = 0xa3dc7c,
      dark = 0x439253
    const paint = (x, y, z) => {
      const blot = (u, v, n) =>
        1 - smooth(0.97, 1.03, hypot(u, v) + 0.14 * sin(n * atan2(u, v)) + 0.07 * cos(17 * atan2(u, v)))
      const patch =
        z > 0
          ? max(
              blot((x + 0.159) / 0.137, (y - 0.562) / 0.112, 9),
              blot((x - 0.214) / 0.109, (y - 0.134) / 0.101, 7),
            )
          : blot((x + 0.121) / 0.11, (y - 0.399) / 0.139, 6)
      return blend(green, dark, patch)
    }
    const g = part('Apple belly')
    // The central patch is sunk into the front surface to make room for the tongue.
    const body = loft(
      g,
      paint,
      [
        [0.06, 0.087, 0.073],
        [0.08, 0.186, 0.155],
        [0.146, 0.26, 0.198],
        [0.251, 0.302, 0.232],
        [0.378, 0.279, 0.203],
        [0.454, 0.217, 0.172],
        [0.557, 0.067, 0.047],
      ],
      106,
      72,
    )
    const v = body.geometry.attributes.position
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i)
      const k = pow(abs(x / 0.192), 2.56) + pow(abs((y - 0.309) / 0.153), 2.61)
      if (z > 0) v.setZ(i, z - (1 - smooth(0.76, 1.16, k)) * 0.124)
    }
    body.geometry.computeVertexNormals()
    const h = part('Milk teeth')
    oval(
      h,
      (x, y, z) => blend(0x200c11, 0x8b3c1e, 0.04 + 0.71 * pow(hypot(x, y), 3)),
      0,
      0.307,
      0.133,
      0.192,
      0.15,
      0.043,
      40,
    )
    for (let s of sides) {
      const a = oval(h, 0xd4621a, s * 0.055, 0.223, 0.191, 0.076, 0.045, 0.045, 24, glass)
      a.rotation.z = s * 0.298
      cap(h, ivory, s * 0.028, 0.432, 0.208, 0.032, 0.045, 0.029, 0.618)
    }
    const mask = loft(
      h,
      paint,
      [
        [0.4, 0.127, 0.09],
        [0.425, 0.276, 0.157],
        [0.483, 0.303, 0.211],
        [0.557, 0.279, 0.214],
        [0.648, 0.192, 0.138],
        [0.692, 0.102, 0.102],
        [0.71, 0.015, 0.01],
      ],
      129,
      73,
    )
    const f = mask.geometry.attributes.position
    for (let i = 0; i < f.count; i++) {
      const k = f.getX(i)
      f.setY(i, f.getY(i) + 0.066 * exp(-abs(k) * 9.1) * (1 - smooth(0.414, 0.51, f.getY(i))))
    }
    mask.geometry.computeVertexNormals()
    const snout = cap(h, 0x86c75e, 0, 0.495, 0.214, 0.081, 0.036, 0.018, 0.779)
    cap(h, 0xe47515, 0, 0.5, 0.231, 0.068, 0.024, 0.012, 0.634)
    for (let s of sides) {
      oval(h, 0x752f10, s * 0.032, 0.498, 0.244, 0.009)
      const o = group(h, 'Painted eye', 0.158 * s, 0.556, 0.174)
      o.rotation.y = s * 0.43
      o.rotation.z = s * 0.34
      if (s < 0) {
        for (let j = 0; j < 12; j++)
          oval(o, 0x213f59, 0.063 * cos((j * pi) / 6), 0.063 * sin((j * pi) / 6), -0.004, 0.017, 0.017, 0.01)
      } else curve(o, 0x214362, 0, 0.081, -0.011, 0.039, -0.009, 0.0024)
      const r = s < 0 ? 0.065 : 0.054
      oval(o, 0x1e3948, 0, 0, 0, r * 1.075, r * 1.116, 0.022)
      iris(o, 0, 0, 0.013, r * 0.898, s < 0 ? 0xe8b548 : 0x5cadd4, 0.439, s < 0 ? 0xffe86d : 0xc5efff)
      const ear = part('Long ear')
      const a = cap(
        ear,
        (x, y) => blend(green, dark, s > 0 ? smooth(0.44, 0.48, y + 0.13 * cos(7 * x)) : 0),
        s * 0.114,
        0.808,
        -0.043,
        0.068,
        0.185,
        0.07,
        0.527,
      )
      a.rotation.z = -s * 0.073
      const lining = cap(ear, 0xc76a0a, 0.111 * s, 0.807, 0.023, 0.025, 0.122, 0.011, 0.57)
      lining.rotation.z = -s * 0.074
      const paw = part('Paw')
      tube(
        paw,
        green,
        [
          [s * 0.263, 0.312, 0],
          [s * 0.338, 0.303, 0.004],
          [s * 0.369, 0.324, 0.006],
          [s * 0.371, 0.352, 0.004],
        ],
        [0.039, 0.032, 0.027, 0.005],
      )
      cap(paw, green, 0.129 * s, 0.056, 0.011, 0.077, 0.058, 0.102, 0.632)
    }
  }
  function melon() {
    const p = part('Racing stripes'),
      gold = 0xf7d008,
      green = 0x105743
    const m = loft(
      p,
      (x, y) => (y < 0.238 && (y < 0.091 || y > 0.161) ? green : gold),
      [
        [0.037, 0.143, 0.118],
        [0.053, 0.252, 0.172],
        [0.107, 0.28, 0.196],
        [0.254, 0.292, 0.203],
        [0.407, 0.291, 0.188],
        [0.558, 0.264, 0.17],
        [0.61, 0.253, 0.152],
        [0.636, 0.213, 0.118],
      ],
      60,
      88,
    )
    for (const s of sides) {
      const a = cap(p, gold, s * 0.174, 0.81, -0.044, 0.091, 0.197, 0.086, 0.742)
      a.rotation.z = -s * 0.19
      const arm = part('Raised hand')
      tube(
        arm,
        gold,
        [
          [s * 0.201, 0.312, 0],
          [s * 0.309, 0.35, 0],
          [s * 0.36, 0.403, 0.023],
          [s * 0.349, 0.465, 0.029],
          [s * 0.343, 0.479, 0.027],
        ],
        [0.068, 0.067, 0.067, 0.044, 0.003],
        1,
        15,
      )
      cap(p, gold, s * 0.194, 0.036, 0, 0.071, 0.041, 0.092, 0.83)
      const g = group(p, 'Oval eye', s * 0.194, 0.457, 0.14)
      g.rotation.y = s * 0.493
      oval(g, green, 0, 0, 0, 0.071, 0.082, 0.023)
      oval(g, s > 0 ? ivory : 0xffcfaa, 0, 0, 0.005, 0.065, 0.075, 0.023)
      oval(g, ink, 0.003, 0.031, 0.026, 0.012, 0.016, 0.004)
      tube(
        p,
        ivory,
        [
          [0, 0.131, 0.204],
          [0.031 * s, 0.146, 0.202],
          [0.041 * s, 0.135, 0.202],
          [0.032 * s, 0.127, 0.204],
          [0, 0.131, 0.205],
          [s * 0.022, 0.102, 0.2],
        ],
        0.0026,
        1,
        6,
        23,
      )
    }
    cap(p, 0x124833, 0, 0.444, 0.192, 0.071, 0.038, 0.017, 0.72)
    for (let s of sides) cap(p, ivory, s * 0.016, 0.461, 0.204, 0.016, 0.014, 0.009, 0.64)
    const brain = part('Pink folds')
    oval(brain, 0xb81938, 0, 0.598, 0, 0.252, 0.183, 0.154, 46)
    for (let s of sides) {
      // Curl ridges around two hemispheres, front and back.
      for (const d of sides) {
        for (let i = 0; i < 4; i++) {
          const line = []
          for (let j = 0; j <= 22; j++) {
            const t = j / 22,
              a = 0.176 + i * 0.324 + 0.084 * sin(t * 12 + i * 7.1),
              b = 0.06 + t * 1.326
            line.push([s * 0.227 * sin(a), 0.601 + 0.164 * cos(a) * sin(b), d * 0.14 * cos(a) * cos(b)])
          }
          tube(
            brain,
            (t, a) => blend(0xf83657, 0xff94ac, 0.21 + 0.21 * sin(a)),
            line,
            line.map((_, j) => 0.014 + 0.021 * pow(sin((pi * j) / 22), 0.31)),
            1,
            10,
            25,
          )
        }
      }
    }
  }

  // Distribute fibres over actual triangle area. Normals follow the supporting surface.
  function fuzz(p, m, count, len, filter = () => true, fall = 1) {
    m.updateMatrix()
    const { index, attributes: a } = m.geometry,
      acc = []
    const at = (i, key = 'position') => V().fromBufferAttribute(a[key], index.getX(i))
    const toWorld = (v) => v.applyMatrix4(m.matrix)
    let sum = 0
    for (let i = 0; i < index.count; i += 3) {
      const x = toWorld(at(i)),
        y = toWorld(at(i + 1)),
        z = toWorld(at(i + 2))
      sum += y.sub(x).cross(z.sub(x)).length()
      acc.push(sum)
    }
    const v = [],
      ix = [],
      colors = [],
      norms = [],
      mat = new T.Matrix3().getNormalMatrix(m.matrix)
    for (let j = 0; j < count; j++) {
      let lo = 0,
        hi = acc.length - 1,
        r = rnd() * sum
      while (lo < hi) {
        let b = (lo + hi) >> 1
        if (acc[b] > r) hi = b
        else lo = b + 1
      }
      const i = lo * 3,
        t = sqrt(rnd()),
        u = t * rnd(),
        sample = (k) =>
          at(i, k)
            .multiplyScalar(1 - t)
            .addScaledVector(at(i + 1, k), t - u)
            .addScaledVector(at(i + 2, k), u)
      const q = toWorld(sample()),
        n = sample('normal').applyMatrix3(mat).normalize()
      if (q.y < len || !filter(q, n)) continue
      const c = C(0)
          .fromArray(sample('color').toArray())
          .multiplyScalar(0.68 + 0.49 * rnd()),
        k = v.length / 3,
        l = len * (0.62 + 0.63 * rnd())
      const dir = n
        .clone()
        .multiplyScalar(0.63)
        .add(
          V(0.41 * sin(31 * q.y + q.z * 15) + rnd() * 0.37 - 0.17, -fall + 0.24 * rnd(), rnd() * 0.28 - 0.14),
        )
        .normalize()
      const side = V()
        .crossVectors(dir, V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5))
        .normalize()
        .multiplyScalar(0.0019 + rnd() * 0.0018)
      const tip = q.clone().addScaledVector(dir, l).addScaledVector(n, 0.005)
      q.addScaledVector(n, -0.002)
      v.push(...q.clone().sub(side).toArray(), ...q.clone().add(side).toArray(), ...tip.toArray())
      if (dir.clone().cross(side).dot(n) > 0) ix.push(k, k + 2, k + 1)
      else ix.push(k, k + 1, k + 2)
      colors.push(c, c, c.clone().multiplyScalar(1.21))
      for (let b = 0; b < 3; b++) norms.push(...n.toArray())
    }
    const fur = surface(p, v, ix, (_, y, z, i) => colors[i])
    fur.geometry.setAttribute('normal', new T.Float32BufferAttribute(norms, 3))
  }
  function bird() {
    const p = part('Periwinkle plumage')
    const b = cap(
      p,
      (x, y, z) =>
        y < -0.702 ? 0x34cfcc : y < -0.606 ? 0xe477a7 : blend(0x6150c1, 0xc4b9ff, 0.49 + y * 0.39),
      0,
      0.575,
      0,
      0.155,
      0.424,
      0.136,
      0.316,
    )
    fuzz(p, b, 6900, 0.011)
    const head = part('Citrus bill')
    for (const s of sides) {
      oval(head, ivory, 0.064 * s, 0.917, 0.126, 0.07, 0.069, 0.056, 28)
      oval(head, ink, 0.058 * s - 0.017, 0.915, 0.18, 0.007)
      const arm = part('Mulberry sleeve')
      const a = tube(
        arm,
        (t) => blend(0xbf179e, 0x6445d6, t * t),
        [
          [s * 0.127, 0.499, 0],
          [s * 0.165, 0.378, 0],
          [s * 0.19, 0.241, 0.01],
          [s * 0.196, 0.16, 0.015],
        ],
        [0.021, 0.038, 0.041, 0.039],
        1,
        16,
      )
      fuzz(arm, a, 980, 0.01)
      tube(
        arm,
        0xff5617,
        [
          [s * 0.194, 0.169, 0.015],
          [s * 0.194, 0.124, 0.022],
          [s * 0.196, 0.09, 0.026],
          [s * 0.192, 0.071, 0.03],
        ],
        [0.039, 0.029, 0.014, 0.001],
      )
      tube(
        arm,
        0xf53e10,
        [
          [s * 0.18, 0.16, 0.014],
          [s * 0.159, 0.143, 0.039],
          [s * 0.15, 0.132, 0.041],
        ],
        [0.019, 0.011, 0.002],
      )
      const leg = part('Swimming trunks')
      cap(leg, 0x5343bc, 0.074 * s, 0.084, 0, 0.054, 0.058, 0.068, 0.49)
      cap(leg, 0x70e596, 0.081 * s, 0.144, 0, 0.068, 0.05, 0.093, 0.447)
      cap(leg, 0xf84e0d, 0.099 * s, 0.02, 0.031, 0.065, 0.023, 0.091, 0.81).rotation.y = s * 0.62
    }
    const bill = tube(
      head,
      (t, a, x, y, z) => blend(0xfe531a, 0xffed1f, clamp((y - 0.729) * 4.7 + t * 0.36)),
      [
        [-0.073, 0.79, 0.083],
        [-0.083, 0.805, 0.164],
        [0.052, 0.805, 0.254],
        [0.186, 0.806, 0.315],
        [0.259, 0.795, 0.354],
        [0.301, 0.787, 0.376],
        [0.324, 0.78, 0.38],
      ],
      [0.029, 0.079, 0.087, 0.098, 0.095, 0.065, 0.004],
      1,
      27,
      44,
    )
    tube(
      head,
      0xc9460f,
      [
        [-0.139, 0.783, 0.217],
        [-0.094, 0.793, 0.263],
        [-0.021, 0.798, 0.324],
        [0.073, 0.788, 0.365],
      ],
      [0.001, 0.003, 0.003, 0.0002],
      1,
      6,
    )
  }
  function blizzard() {
    const white = 0xcbddea,
      p = part('Snow coat')
    const body = oval(
      p,
      (x, y, z) => blend(0x668ca9, 0xe0f3ff, 0.59 - 0.44 * y),
      0,
      0.36,
      0,
      0.249,
      0.279,
      0.219,
      40,
    )
    fuzz(p, body, 6300, 0.042)
    const head = part('Storm brow')
    const skull = cap(
      head,
      (x, y, z) => blend(0x7596ab, 0xd9edff, 0.48 + 0.45 * y),
      0,
      0.709,
      0,
      0.261,
      0.233,
      0.201,
      0.806,
    )
    fuzz(head, skull, 6800, 0.034, (q, n) => q.z < 0.125 || q.y > 0.761)
    const chin = cap(head, 0xb9d4e5, 0, 0.566, 0.13, 0.233, 0.104, 0.138, 0.596)
    fuzz(head, chin, 3460, 0.043, (q, n) => q.y < 0.642)
    for (let s of sides) {
      const ear = oval(head, white, s * 0.143, 0.922, -0.025, 0.058, 0.067, 0.066)
      fuzz(head, ear, 600, 0.024)
      oval(head, 0x4b6676, s * 0.089, 0.728, 0.18, 0.087, 0.064, 0.033)
      eye(head, s * 0.089, 0.724, 0.191, 0.063, 0x357aa8, 0.635, -s * 0.077, -0.013, 0xe4effa)
      const eyebrow = cap(head, 0xe0eff8, 0.088 * s, 0.811, 0.177, 0.131, 0.086, 0.076, 0.653)
      eyebrow.rotation.z = s * 0.227
      fuzz(head, eyebrow, 1750, 0.021, () => true, 0.6)
      claw(head, s * 0.129, 0.623, 0.237, 0.014, 0.035)
      const paw = part('Heavy paw')
      const arm = tube(
        paw,
        (t, a) => blend(0x7795ae, 0xe1edf4, 0.63 + 0.25 * cos(a)),
        [
          [s * 0.181, 0.51, 0],
          [s * 0.259, 0.411, 0.005],
          [s * 0.287, 0.292, 0.008],
          [s * 0.269, 0.218, 0.033],
          [s * 0.254, 0.185, 0.052],
        ],
        [0.068, 0.081, 0.083, 0.065, 0.004],
        0.99,
        20,
        24,
      )
      fuzz(paw, arm, 2340, 0.033)
      for (let j = 0; j < 3; j++)
        oval(paw, 0x334961, s * (0.227 + 0.02 * j), 0.213 + 0.012 * j, 0.084, 0.009, 0.015, 0.012)
      const leg = cap(paw, 0xadc1cf, 0.125 * s, 0.082, 0.012, 0.097, 0.088, 0.117, 0.659)
      fuzz(paw, leg, 990, 0.028)
      for (let j of sides) {
        oval(paw, 0xafc5d6, 0.125 * s + 0.041 * j, 0.032, 0.098, 0.046, 0.036, 0.061)
        oval(paw, 0x485e6c, 0.125 * s + 0.041 * j, 0.024, 0.152, 0.025, 0.018, 0.016)
      }
    }
    curve(head, 0x435669, 0, 0.646, 0.267, 0.192, -0.025, 0.0039, 0.025)
  }
  function ember() {
    const c = 0xf77121,
      p = part('Clementine cloak'),
      h = part('Hood')
    const body = loft(p, (x, y) => blend(0xd83a09, 0xff8d26, 0.51 + 0.21 * sin(57 * y + sin(x * 37))), [
      [0.057, 0.037, 0.041],
      [0.084, 0.091, 0.078],
      [0.152, 0.128, 0.118],
      [0.228, 0.112, 0.104],
      [0.335, 0.054, 0.063],
      [0.401, 0.04, 0.045],
    ])
    fuzz(p, body, 2450, 0.019)
    const capMesh = loft(
      h,
      (x, y, z) => blend(0xe43c0b, 0xff962b, 0.49 + 0.27 * sin(91 * y + 41 * x + 3 * sin(29 * z))),
      [
        [0.369, 0.066, 0.063],
        [0.426, 0.143, 0.12],
        [0.526, 0.171, 0.145],
        [0.609, 0.154, 0.126],
        [0.716, 0.087, 0.086, 0.014],
        [0.785, 0.056, 0.058, 0.035],
        [0.844, 0.029, 0.035, 0.055],
        [0.871, 0.012, 0.015, 0.079],
      ],
    )
    fuzz(h, capMesh, 4120, 0.015, (q, n) => q.z < 0.084 || q.y > 0.602)
    tube(
      h,
      (t) => blend(c, 0xdb360c, t),
      [
        [0.029, 0.763, 0],
        [0.062, 0.859, 0],
        [0.126, 0.944, 0],
        [0.205, 0.976, 0],
        [0.243, 0.969, 0.005],
        [0.249, 0.95, 0],
      ],
      [0.055, 0.036, 0.021, 0.014, 0.015, 0.01],
      1,
      18,
      37,
    )
    const lamp = part('Golden drop')
    ring(lamp, 0x81401c, 0.249, 0.94, 0, 0.012, 0.017, 0.0029)
    oval(lamp, 0xffee76, 0.249, 0.883, 0, 0.034, 0.032, 0.034, 20, shine)
    oval(lamp, 0xd8a530, 0.249, 0.916, 0, 0.026, 0.01, 0.025)
    oval(lamp, 0xfffedb, 0.238, 0.892, 0.031, 0.009, 0.008, 0.005, 10, shine)
    const mask = part('Rosy cheeks')
    oval(
      mask,
      (x, y, z) =>
        blend(0xffbd76, 0xe86432, 0.13 + 0.58 * exp(-((abs(x) - 0.742) ** 2 + (y + 0.267) ** 2) / 0.043)),
      0,
      0.496,
      0.075,
      0.127,
      0.115,
      0.093,
      62,
    )
    for (let s of sides) {
      oval(mask, 0x612609, s * 0.078, 0.506 - 0.009 * s, 0.146, 0.01, 0.023, 0.006).rotation.z = s * 0.218
      curve(mask, 0x9c4d24, s * 0.005, 0.459, 0.164, 0.003, -0.003, 0.0012)
      const limb = part('Boot and cuff')
      cap(limb, 0xd9420b, 0.046 * s, 0.047, 0, 0.043, 0.058, 0.056, 0.586)
      const hand = tube(
        limb,
        c,
        [
          [0.061 * s, 0.277, 0],
          [0.124 * s, 0.198, 0],
          [0.139 * s, 0.155, 0.018],
          [0.128 * s, 0.123, 0.034],
        ],
        [0.019, 0.026, 0.017, 0.009],
      )
      fuzz(limb, hand, 469, 0.011)
      oval(limb, 0x88442a, 0.128 * s, 0.122, 0.033, 0.011, 0.012, 0.012)
    }
    const bell = part('Chest bell')
    oval(bell, 0x825034, 0, 0.345, 0.074, 0.026, 0.026, 0.022, 18, glass)
    ring(bell, 0x5d3021, 0, 0.37, 0.071, 0.01, 0.011, 0.0031)
    curve(bell, 0x3c211a, 0, 0.349, 0.096, 0.023, -0.003, 0.0014, 0.009)
  }
  function yak() {
    const cream = 0xfff4df,
      p = part('Ivory wool')
    const tone = (x, y, z) => blend(0xafa087, 0xfffdf4, 0.7 + 0.31 * y + 0.12 * z)
    const belly = oval(p, tone, 0, 0.39, 0, 0.303, 0.307, 0.224)
    fuzz(p, belly, 7800, 0.072)
    const h = part('Frowning muzzle')
    const skull = loft(h, (x, y, z) => blend(0xc9bfae, 0xfffef2, 0.5 + 0.34 * cos(x * 12)), [
      [0.475, 0.119, 0.104],
      [0.499, 0.216, 0.185],
      [0.59, 0.243, 0.21],
      [0.712, 0.196, 0.174],
      [0.812, 0.164, 0.134],
      [0.9, 0.101, 0.11],
      [0.911, 0.012, 0.016],
    ])
    fuzz(h, skull, 7290, 0.051, (q, n) => q.z < 0.126 || abs(q.x) > 0.146)
    const snout = cap(
      h,
      (x, y, z) => blend(0xca7761, 0xffcab2, 0.61 + 0.29 * y + 0.069 * sin(x * 73) * cos(y * 57)),
      0,
      0.604,
      0.204,
      0.114,
      0.057,
      0.056,
      0.685,
    )
    const pos = snout.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) - 0.459 * pos.getX(i) ** 2)
    snout.geometry.computeVertexNormals()
    curve(h, 0xac6450, 0, 0.561, 0.24, 0.112, -0.024, 0.004, 0.036)
    for (let s of sides) {
      const horn = part('Ox horn')
      tube(
        horn,
        (t, a) => blend(0xe1bd92, 0x48220d, 0.12 + 0.84 * t * t + 0.09 * cos(t * 86 + a)),
        [
          [s * 0.156, 0.796, 0],
          [s * 0.231, 0.789, 0],
          [s * 0.293, 0.817, 0],
          [s * 0.319, 0.88, 0],
          [s * 0.327, 0.932, 0],
        ],
        [0.035, 0.029, 0.021, 0.011, 0.001],
        1,
        18,
        42,
      )
      const ear = oval(horn, cream, s * 0.228, 0.748, -0.004, 0.096, 0.036, 0.052)
      ear.rotation.z = -0.46 * s
      fuzz(horn, ear, 439, 0.023)
      oval(horn, 0xedac86, s * 0.252, 0.739, 0.034, 0.044, 0.016, 0.012).rotation.z = -0.54 * s
      const eyeGroup = group(h, 'Scowl', s * 0.06, 0.713, 0.165)
      eyeGroup.rotation.z = s * 0.27
      eye(eyeGroup, 0, 0, 0.001, 0.054, 0x663322, 0.272, -s * 0.243, -0.051, 0xfffee8)
      const brow = cap(eyeGroup, cream, 0, 0.046, 0.031, 0.075, 0.032, 0.026, 0.617)
      fuzz(eyeGroup, brow, 310, 0.013)
      oval(h, 0xb45739, s * 0.061, 0.616, 0.253, 0.024, 0.016, 0.009).rotation.z = s * 0.59
      oval(h, 0x602115, s * 0.061, 0.617, 0.261, 0.017, 0.011, 0.004).rotation.z = s * 0.59
      const arm = part('Folded arm')
      const sleeve = tube(
        arm,
        tone,
        [
          [0.219 * s, 0.499, 0.018],
          [0.264 * s, 0.388, 0.101],
          [0.224 * s, 0.351, 0.194],
          [0.129 * s, 0.374, 0.223],
          [s * 0.017, 0.422, 0.231],
        ],
        [0.074, 0.089, 0.077, 0.069, 0.041],
        1,
        18,
        33,
      )
      fuzz(arm, sleeve, 2600, 0.048, () => true, 0.64)
      const boot = cap(arm, 0xeee5cb, 0.161 * s, 0.087, 0, 0.073, 0.075, 0.078, 0.658)
      fuzz(arm, boot, 890, 0.032)
      for (let j of sides) cap(arm, 0x4e3829, s * 0.161 + j * 0.034, 0.023, 0.023, 0.036, 0.028, 0.069, 0.71)
    }
    const locks = part('Windblown forelock')
    for (let i = 0; i < 78; i++) {
      const x = 0.14 * (2 * rnd() - 1),
        d = rnd() > 0.5 ? 1 : -1,
        z = 0.015 + rnd() * 0.086
      const strand = tube(
        locks,
        (t) => blend(0xe2d5bf, 0xfffef5, 0.37 + 0.61 * t),
        [
          [0.23 * x, 0.886, z * 0.39],
          [x * 0.49, 0.907 + rnd() * 0.05, z],
          [x, 0.856, z + 0.045],
          [x + 0.049 * d, 0.797 + 0.035 * rnd(), z + 0.068],
        ],
        [0.01, 0.017, 0.008, 0.0002],
        0.57,
        6,
        10,
      )
      if (i % 3 === 1) fuzz(locks, strand, 24, 0.019)
    }
  }

  function croc() {
    const p = part('Scaled belly'),
      olive = 0x96b83d
    function scale(x, y, z) {
      const u = atan2(x, z) * 4 + 0.5 * (Math.floor(y * 9) % 2),
        v = y * 9
      const r = hypot(u - Math.round(u), v - Math.round(v))
      return blend(0xaac849, 0x628429, 0.22 + 0.55 * exp(-((r - 0.48) ** 2) / 0.004) - 0.2 * y)
    }
    const body = loft(
      p,
      (x, y, z) => {
        const a = atan2(x, z),
          u = a * 5 + 0.5 * (Math.floor(y * 30) % 2),
          v = y * 30
        const r = hypot(u - Math.round(u), v - Math.round(v))
        const c = blend(0xacc655, 0x597326, 0.32 + 0.41 * exp(-((r - 0.47) ** 2) / 0.005))
        return blend(
          c,
          blend(0xfff6d7, 0xbca882, 0.1 + 0.24 * exp(-(sin(15 * pi * y + 1.4 * z) ** 2) / 0.032)),
          smooth(0.58, 0.66, cos(a)),
        )
      },
      [
        [0.065, 0.089, 0.067],
        [0.113, 0.174, 0.132],
        [0.206, 0.196, 0.171],
        [0.32, 0.173, 0.152],
        [0.471, 0.105, 0.109],
        [0.571, 0.094, 0.094],
        [0.64, 0.123, 0.097],
      ],
      99,
      123,
    )
    const h = part('Smiling snout')
    oval(h, scale, 0, 0.732, 0, 0.258, 0.214, 0.216, 99)
    oval(h, 0xfff2cc, 0, 0.648, 0.163, 0.217, 0.097, 0.25, 43)
    oval(
      h,
      (x, y, z) =>
        blend(
          olive,
          0x557821,
          0.093 + 0.49 * exp(-((sin(32 * x) ** 2 + cos(13 * z) ** 2) / 0.104)) * smooth(0.3, 0.59, y),
        ),
      0,
      0.725,
      0.222,
      0.198,
      0.087,
      0.221,
      79,
    )
    const tail = part('Ridge tail')
    const points = [
      [0, 0.202, -0.077],
      [0.001, 0.154, -0.148],
      [0.039, 0.092, -0.234],
      [0.083, 0.061, -0.305],
      [0.168, 0.055, -0.359],
      [0.241, 0.078, -0.399],
      [0.275, 0.118, -0.402],
      [0.291, 0.18, -0.399],
    ]
    const sizes = [0.096, 0.088, 0.071, 0.057, 0.041, 0.029, 0.015, 0.0003]
    tube(
      tail,
      (t, a, x, y, z) => blend(olive, 0xebe1b9, 1 - smooth(0.013, 0.073, y)),
      points,
      sizes,
      1,
      19,
      42,
    )
    const path = new T.CatmullRomCurve3(points.map((a) => V(...a)))
    for (let i = 0; i < 16; i++) {
      const t = i / 16,
        b = path.getPoint(t),
        idx = t * 7,
        k = Math.floor(idx),
        r = mix(sizes[k], sizes[k + 1], idx - k)
      claw(tail, b.x, b.y + r * 0.68, b.z, 0.022 * (1 - 0.61 * t), 0.046 - 0.029 * t, 0x547629)
    }
    for (let j = 0; j < 17; j++) {
      const y = 0.19 + 0.041 * j,
        z = -(y > 0.534
          ? 0.191 * sqrt(max(0.12, 1 - ((y - 0.731) / 0.209) ** 2))
          : 0.161 - 0.045 * sin(y * 3.1))
      const spike = oval(tail, 0x648628, 0, y, z - 0.03, 0.029, 0.039, 0.054, 13)
      spike.rotation.x = -0.56
    }
    for (let s of sides) {
      const socket = part('Bright green eye')
      oval(socket, olive, 0.094 * s, 0.869, 0.075, 0.102, 0.131, 0.116)
      oval(socket, 0x344327, 0.094 * s, 0.857, 0.131, 0.091, 0.106, 0.074)
      eye(socket, 0.094 * s, 0.849, 0.15, 0.089, 0x80b634, 0.661, -s * 0.03, -0.068)
      curve(socket, 0x393d18, 0.093 * s, 0.981, 0.136, 0.021, -0.006, 0.004, 0.001)
      oval(h, 0xfff0c9, s * 0.148, 0.681, 0.136, 0.08, 0.074, 0.095)
      oval(h, olive, s * 0.071, 0.751, 0.404, 0.038, 0.046, 0.042)
      oval(h, 0x34420b, s * 0.072, 0.768, 0.436, 0.018, 0.021, 0.009).rotation.x = -0.58
      tube(
        h,
        0x59492d,
        [
          [0, 0.672, 0.405],
          [s * 0.122, 0.667, 0.364],
          [s * 0.184, 0.664, 0.274],
          [s * 0.198, 0.679, 0.214],
          [s * 0.205, 0.7, 0.191],
          [s * 0.214, 0.696, 0.185],
        ],
        0.002,
        1,
        6,
        23,
      )
      for (let j = 0; j < 2; j++) claw(h, s * (0.074 + j * 0.09), 0.663, j ? 0.32 : 0.399, 0.009, 0.024)
      const leg = part('Rear foot')
      oval(leg, scale, s * 0.149, 0.164, -0.019, 0.085, 0.128, 0.099, 54)
      oval(leg, 0x87a531, s * 0.146, 0.038, 0.028, 0.086, 0.037, 0.103)
      for (let j = -1; j <= 2; j++)
        claw(leg, s * 0.147 + 0.033 * (j - 0.5), 0.016, 0.129 - 0.01 * abs(j), 0.009, 0.021)
      const arm = part('Gripping hand')
      tube(
        arm,
        (t, a) => blend(olive, 0x617b27, 0.27 + 0.11 * sin(a * 5 + t * 12)),
        [
          [s * 0.09, 0.461, 0],
          [s * 0.154, 0.388, 0.027],
          [s * 0.149, 0.349, 0.093],
          [s * 0.091, 0.346, 0.164],
          [s * 0.051, 0.348, 0.209],
        ],
        [0.036, 0.05, 0.051, 0.036, 0.023],
        1,
        14,
      )
      for (let i = -1; i <= 1; i++)
        tube(
          arm,
          olive,
          [
            [0.083 * s, 0.348, 0.19],
            [0.051 * s, 0.344 + 0.01 * i, 0.209],
            [s * 0.039, 0.344 + 0.015 * i, 0.217],
          ],
          [0.012, 0.009, 0.003],
          1,
          6,
        )
    }
    const heart = part('Woven heart')
    const pts = Array.from({ length: 53 }, (_, j) => {
      const u = (j * tau) / 52
      return [
        0.07 * sin(u) ** 3,
        0.361 + 0.0043 * (13 * cos(u) - 5 * cos(2 * u) - 2 * cos(3 * u) - cos(4 * u)),
        0.199,
      ]
    })
    tube(
      heart,
      (t, a) => blend(0x391d11, 0x976334, 0.48 + 0.24 * sin(t * 410 + 4 * a)),
      pts,
      0.009,
      1,
      10,
      143,
    )
  }
  function hog() {
    const shell = part('Rainbow quills'),
      g = part('Wheat belly')
    const colors = [0xb34b2c, 0xf69836, 0xe2b93e, 0x368352, 0x25638b, 0x653771]
    const base = oval(shell, 0x46382c, 0, 0.493, -0.049, 0.295, 0.406, 0.224, 32)
    const v = [],
      ix = [],
      pigment = []
    for (let i = 0; i < 1730; i++) {
      const y = rnd() * 2 - 1,
        a = rnd() * tau,
        r = sqrt(1 - y * y),
        x = r * cos(a),
        z = r * sin(a)
      if (z > 0.7 - 0.27 * y || y < -0.91) continue
      const q = V(x * 0.308, 0.49 + y * 0.418, -0.054 + z * 0.214)
      const n = V(x, y, z).normalize(),
        t = V(0, 1, 0).cross(n).normalize(),
        b = n.clone().cross(t).normalize()
      const d = V(x * 0.67 + 0.36 * (rnd() - 0.5), y * 1.17 - 0.57, -0.55 + 0.45 * z).normalize()
      const f = clamp(0.24 - 0.45 * y - 0.49 * z + rnd() * 0.156) * 4.999
      const c = blend(colors[Math.floor(f)], colors[Math.floor(f) + 1], f % 1).multiplyScalar(
        0.61 + 0.61 * rnd(),
      )
      const w = 0.008 + 0.014 * rnd(),
        l = 0.077 + 0.082 * rnd()
      const k = v.length / 3
      for (let j = 0; j < 5; j++) {
        const p = q
          .clone()
          .addScaledVector(t, w * cos((j * tau) / 5))
          .addScaledVector(b, w * sin((j * tau) / 5))
        v.push(...p.toArray())
        pigment.push(c.clone().multiplyScalar(0.27 + 0.18 * cos(j)))
        ix.push(k + j, k + ((j + 1) % 5), k + 5)
      }
      v.push(...q.addScaledVector(d, l).toArray())
      pigment.push(c.clone().multiplyScalar(1.82))
    }
    surface(shell, v, ix, (_, y, z, i) => pigment[i])
    const belly = oval(
      g,
      (x, y) => blend(0xad7a62, 0xffe6c7, 0.52 + 0.29 * y),
      0,
      0.334,
      0.081,
      0.196,
      0.278,
      0.174,
      36,
    )
    fuzz(g, belly, 2700, 0.033)
    const head = part('Button nose')
    oval(head, 0x493022, 0, 0.679, 0.091, 0.247, 0.187, 0.187)
    const skinTone = (x, y, z) =>
      blend(0xffe3c4, 0xe97867, 0.054 + 0.66 * exp(-((abs(x) - 0.626) ** 2 + (y + 0.23) ** 2) / 0.054))
    oval(head, skinTone, 0, 0.672, 0.155, 0.219, 0.162, 0.174, 66)
    oval(
      head,
      (x, y, z) => blend(0xffe1c6, 0xad5c4c, 0.16 + 0.51 * z),
      0,
      0.63,
      0.28,
      0.127,
      0.071,
      0.103,
      37,
    )
    oval(head, 0x332020, 0, 0.662, 0.374, 0.037, 0.034, 0.039, 24, glass)
    oval(head, 0xe7b7a2, -0.011, 0.679, 0.402, 0.007)
    for (let s of sides) {
      oval(head, 0xc8644e, s * 0.226, 0.742, 0.08, 0.047, 0.071, 0.049)
      oval(head, 0x974637, s * 0.245, 0.745, 0.101, 0.031, 0.054, 0.041)
      const e = group(head, 'Curious eye', s * 0.101, 0.708, 0.266)
      e.rotation.y = 0.55 * s
      eye(e, 0, 0, 0, 0.056, 0x397e86, 0.639, -s * 0.159, 0.039)
      curve(e, 0x2f1c17, 0, 0.079, 0.013, 0.036, -0.012, 0.006)
      tube(
        head,
        0x804534,
        [
          [s * 0.025, 0.584, 0.34],
          [s * 0.095, 0.592, 0.301],
          [s * 0.122, 0.604, 0.283],
        ],
        [0.0001, 0.002, 0.0005],
        1,
        5,
      )
      const limb = part('Salmon paw')
      const arm = tube(
        limb,
        (t) => blend(0xffdfbf, 0xd66b54, smooth(0.35, 0.976, t)),
        [
          [s * 0.114, 0.536, 0.111],
          [s * 0.151, 0.435, 0.146],
          [s * 0.151, 0.366, 0.192],
          [s * 0.137, 0.32, 0.203],
        ],
        [0.029, 0.045, 0.032, 0.014],
      )
      fuzz(limb, arm, 288, 0.018, (q) => q.y > 0.35)
      for (let j = -1; j < 2; j++)
        oval(limb, 0xdc8569, 0.139 * s + 0.011 * j, 0.328, 0.199, 0.009, 0.016, 0.011)
      tube(
        limb,
        (t) => blend(0xecbb99, 0xa55842, t),
        [
          [0.107 * s, 0.16, 0.067],
          [0.11 * s, 0.072, 0.078],
          [0.111 * s, 0.024, 0.115],
        ],
        [0.043, 0.029, 0.021],
      )
      toes(limb, 0xc77356, 0.111 * s, 0.015, 0.119, 0.036)
    }
  }
  return [
    ['12-Dew', '露珠怪', 0.57, 0.14, spotted],
    ['13-Splash', '花斑兔', 0.82, 0.08, rabbit],
    ['14-Melon', '卷心兔', 0.46, -0.061, melon],
    ['15-Bill', '长嘴鸟', 1.47, -0.068, bird],
    ['16-Blizzard', '雪团熊', 1.68, 0.035, blizzard],
    ['17-Ember', '橘灯灵', 0.49, 0.093, ember],
    ['18-Yak', '霜角牛', 1.78, 0.055, yak],
    ['19-Croc', '心扣鳄', 0.96, -0.583, croc],
    ['20-Quill', '彩刺猬', 0.41, 0.849, hog],
  ]
}
