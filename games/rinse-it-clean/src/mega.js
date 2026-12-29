import * as T from 'three'
const { min, max, abs, sqrt, sin, cos, PI } = Math
// Dimensions in metres. Side controls sampled along the longitudinal axis.
export function mega({ patch, box, cyl, line, part, alloy, glass, black, red, trim, tyre, led, plate }) {
  const milk = '#fff6e8',
    wrap = '#fefdfc',
    graphite = '#11121d',
    slate = '#292b33',
    rubber = '#0b0d10'
  const L = 2.6775,
    W = 0.9825,
    wheels = [1.679, -1.621],
    R = 0.391
  const profile = [
    [-L, 1.366],
    [-2.58, 1.544],
    [-2.42, 1.603],
    [-1.98, 1.677],
    [-1.34, 1.756],
    [-0.58, 1.824],
    [0.12, 1.847],
    [0.54, 1.829],
    [0.89, 1.742],
    [1.35, 1.534],
    [1.88, 1.301],
    [2.2, 1.14],
    [2.51, 0.989],
    [2.619, 0.917],
    [2.664, 0.841],
    [L, 0.727],
  ]
  function roof(z) {
    let i = 0
    while (i < profile.length - 2 && z > profile[i + 1][0]) i++
    let [a, h] = profile[i],
      [b, y] = profile[i + 1],
      prev = profile[max(0, i - 1)],
      next = profile[min(profile.length - 1, i + 2)]
    let t = (z - a) / (b - a),
      s = (y - prev[1]) / (b - prev[0]),
      e = (next[1] - h) / (next[0] - a)
    return h + (y - h) * t * t * (3 - 2 * t) + (b - a) * t * (1 - t) * (s * (1 - t) - e * t)
  }
  function wide(z, Y) {
    return W - 0.018 * (Y - 0.66) ** 2 - 0.077 * max(0, Y - 1.079) - 0.055 * (abs(z) / L) ** 6
  }
  function shoulder(z) {
    return min(1.233 - 0.024 * z, roof(z) - 0.093)
  }
  function sill(z) {
    let v = 0.185
    for (let a of wheels) {
      let d = abs(z - a)
      if (d < 0.43) v = max(v, R + sqrt(0.43 * 0.43 - d * d))
    }
    return v
  }
  function bend(x, y, z) {
    const f = max(0, (z - 2.05) / 0.628),
      b = max(0, (-z - 2.03) / 0.648)
    const a = abs(x),
      lip = 1 - 0.016 * (f + b) * max(0, (0.34 - y) / 0.178) ** 2
    const X = x * lip * (1 - 0.049 * f ** 7 * a ** 10 - 0.037 * b ** 6 * a ** 8)
    return [
      X,
      y,
      z -
        (0.178 * f * f - 0.097 * b * b) * x * x -
        (0.079 * f * f - 0.053 * b * b) * a ** 15 -
        (0.148 * f - 0.059 * b) * (y - 0.45) ** 2,
    ]
  }
  const side = (d, z, Y) => bend(d * wide(z, Y), Y, z)
  function cap(x, z) {
    let h = roof(z),
      Y = h - (h - shoulder(z)) * (0.099 * x * x + 0.901 * x ** 14)
    return bend(x * wide(z, Y), Y, z)
  }
  const seg = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
  for (let d of [-1, 1]) {
    patch(
      wrap,
      220,
      14,
      (u, v) => {
        let z = L * (2 * u - 1)
        return side(d, z, sill(z) + (shoulder(z) - sill(z)) * v)
      },
      -d,
    )
    line(
      rubber,
      0.011,
      seg(58, (u) => side(d, -2.48 + u * 4.46, shoulder(-2.48 + u * 4.46))),
    )
    box(graphite, d * 0.943, 0.168, 0.03, 0.07, 0.068, 2.472, 0.023)
    line(
      black,
      0.012,
      seg(40, (u) => side(d, 1.31 + 0.85 * u, 0.191)),
    )
    line(
      black,
      0.017,
      seg(28, (u) => side(d, -2.66 + 0.6 * u, 0.2)),
    )
    line(
      red,
      0.0075,
      seg(21, (u) => {
        let q = side(d, -2.662 + 0.12 * u, 1.09)
        q[0] += d * 0.007
        return q
      }),
    )
    for (let z of [0.192, 1.196]) {
      line(
        '#161925',
        0.0055,
        seg(17, (u) => {
          const a = z - u ** 5 * 0.036
          let h = sill(a) + u * (shoulder(a) - sill(a))
          let q = side(d, a, h)
          q[0] += d * 0.003
          return q
        }),
      )
    }
    for (let z of [0.349, -0.044, 1.331]) {
      box(slate, d * 0.986, 0.998, z, 0.017, 0.058, z > 1 ? 0.157 : 0.207, 0.008)
      box(z > 1 ? milk : '#222431', d * 0.997, 1.002, z, 0.018, 0.032, z > 1 ? 0.144 : 0.192, 0.008)
    }
    box(black, d * 0.981, 1.042, -1.786, 0.012, 0.14, 0.2, 0.006)
    box(graphite, d * 0.991, 1.042, -1.786, 0.012, 0.132, 0.191, 0.006)
    line(trim, 0.031, [
      [d * 0.947, 1.211, 1.096],
      [d * 1.007, 1.263, 1.049],
      [d * 1.098, 1.265, 1.03],
    ])
    box('#222331', d * 1.079, 1.304, 1.045, 0.219, 0.127, 0.181, 0.059)
    box(glass, d * 1.079, 1.305, 0.968, 0.163, 0.078, 0.022, 0.011)
    for (let a of wheels) {
      line(
        trim,
        0.018,
        seg(42, (u) => side(d, a + 0.428 * cos(u * PI), R + 0.428 * sin(u * PI))),
      )
      for (let k of [-1, 1]) line(trim, 0.018, [side(d, a + k * 0.429, 0.171), side(d, a + k * 0.429, R)])
      // Recessed liner and returns. The wheel well must remain opaque at grazing angles.
      patch(rubber, 48, 4, (u, v) => [
        d * (0.764 + 0.205 * v),
        R + 0.429 * sin(u * PI),
        a + 0.429 * cos(u * PI),
      ])
      for (const k of [-1, 1])
        patch(rubber, 3, 2, (u, v) => [d * (0.764 + 0.212 * v), 0.177 + (R - 0.177) * u, a + 0.429 * k])
      patch(rubber, 4, 58, (u, v) => [
        d * 0.791,
        0.185 + u * (R - 0.185 + 0.438 * sin(v * PI)),
        a + 0.445 * cos(v * PI),
      ])
      cyl(black, d * 0.713, R + 0.014, a, 0.411, 0.141, 0, PI / 2, 48)
      cyl(tyre, d * 0.858, R, a, R, 0.206, 0, PI / 2, 68)
      for (let k of [-1, 1])
        part(new T.TorusGeometry(R - 0.052, 0.052, 12, 64), tyre, d * (0.858 + k * 0.077), R, a, 0, PI / 2)
      for (let k = 0; k < 4; k++)
        part(new T.TorusGeometry(0.354 - k * 0.011, 0.0035, 5, 64), slate, d * 0.989, R, a, 0, PI / 2)
      cyl(rubber, d * 0.989, R, a, 0.303, 0.028, 0, PI / 2, 72)
      cyl(alloy, d * 1.003, R, a, 0.271, 0.015, 0, PI / 2, 72)
      cyl(milk, d * 1.009, R, a, 0.253, 0.021, 0, PI / 2, 72)
      patch(milk, 65, 9, (u, v) => [
        d * (1.02 + 0.006 * (1 - v * v)),
        R + 0.253 * v * cos(u * 2 * PI),
        a + 0.253 * v * sin(u * 2 * PI),
      ])
      for (let j = 0; j < 58; j++) {
        let t = (j * 2 * PI) / 58
        line(
          slate,
          0.0017,
          [
            [d * 0.985, R + 0.368 * sin(t), a + 0.368 * cos(t)],
            [d * 0.979, R + 0.378 * sin(t + 0.026), a + 0.378 * cos(t + 0.026)],
          ],
          2,
        )
      }
      cyl(black, d * 1.028, R, a, 0.049, 0.012, 0, PI / 2)
      cyl('#cb1729', d * 1.036, R, a, 0.026, 0.011, 0, PI / 2)
      cyl('#14151b', d * 1.044, R, a, 0.013, 0.007, 0, PI / 2)
    }
  }
  const topSection = (z0, z1, c) =>
    patch(c, 64, Math.ceil((z1 - z0) * 24), (u, v) => cap(u * 2 - 1, z0 + (z1 - z0) * v), c === milk ? -1 : 0)
  topSection(-L, -2.366, graphite)
  topSection(-2.366, 2.141, glass)
  topSection(2.141, 2.341, black)
  topSection(2.341, L, milk)
  // The rear pillar carries the trailing end of the print up to the spoiler.
  for (const d of [-1, 1])
    patch(wrap, 18, 16, (u, v) => {
      const p = cap(d * (0.883 + 0.117 * v), -2.51 + (0.46 + 0.29 * v) * u)
      p[0] += d * 0.004
      p[1] += 0.003
      return p
    })
  for (let d of [-1, 1]) {
    for (let z of [-0.891, 0.192, 1.147]) {
      line(
        black,
        z < 0 ? 0.009 : 0.033,
        seg(13, (u) => cap(d * (0.869 + 0.131 * u), z + (z > 1 ? 0.095 : 0) * u)),
      )
    }
    line(
      black,
      0.027,
      seg(53, (u) => cap(d * 0.857, -2.365 + u * 3.512)),
    )
    line(
      black,
      0.032,
      seg(13, (u) => cap(d * (0.856 + 0.144 * u), 1.066 + 0.899 * u)),
    )
    line(
      '#242838',
      0.011,
      seg(34, (u) => cap(d * 0.789, -2.331 + u * 3.345)),
    )
  }
  for (let z of [1.003, -2.362])
    line(
      black,
      0.011,
      seg(42, (u) => cap(u * 2 - 1, z)),
    )
  box(black, 0, 1.742, 1.02, 0.272, 0.081, 0.171, 0.035, 0.32)
  // Star ring and upright light modules
  line(
    trim,
    0.0023,
    seg(76, (u) => {
      const x = 1.699 * u - 0.8495
      return cap(x, 2.642 - 0.018 * x * x - 0.012 * x ** 24)
    }),
  )
  line(
    led,
    0.0071,
    seg(64, (u) => {
      let x = 1.78 * u - 0.89,
        a = cap(x, 2.275 - 0.04 * x * x)
      a[1] += 0.005
      a[2] += 0.003
      return a
    }),
  )
  const mark = cap(0, 2.317)
  for (let j of [0, 1])
    box(
      '#62656a',
      0.021 - j * 0.042,
      mark[1] + 0.004,
      mark[2] + 0.002,
      0.033,
      0.005,
      0.018,
      0.002,
      0.52,
      j ? -0.85 : 0,
    )
  for (let d of [-1, 1]) {
    line(
      trim,
      0.0023,
      seg(26, (u) =>
        cap(d * (0.8495 + 0.036 * Math.min(1, Math.sqrt(u) * 2.8) + 0.02 * u), 2.629 - 0.288 * u),
      ),
    )
    line(
      black,
      0.008,
      seg(19, (u) => cap(d * (0.021 + u * 0.71), 2.086 + 0.017 * u)),
    )
  }
  for (let d of [-1, 1]) {
    let z = d * L
    patch(
      d > 0 ? milk : graphite,
      50,
      32,
      (u, v) => {
        let x = 2 * u - 1,
          Y = 0.185 + (cap(x, z)[1] - 0.185) * v
        return bend(x * wide(z, Y), Y, z)
      },
      d,
    )
  }
  box(black, 0, 0.198, 0, 1.63, 0.119, 4.705, 0.038)
  for (let d of [-1, 1]) {
    // Flush smoked headlamp housing, recessed twin lenses and single separator.
    const lamp = (u, v, offset = 0) => {
      const yy = 0.222 + v * 0.417,
        rr = 0.026,
        dy = Math.max(0, rr - Math.min(v, 1 - v) * 0.423)
      const xx = d * (0.796 + (u * 2 - 1) * (0.057 + Math.sqrt(Math.max(0, rr * rr - dy * dy))))
      const a = bend(xx, yy, L)
      a[2] += offset
      return a
    }
    patch(rubber, 10, 32, (u, v) => lamp(u, v, 0.004))
    patch('#12151b', 10, 18, (u, v) => lamp(0.042 + 0.916 * u, 0.025 + 0.95 * v, 0.006))
    for (let edge of [0.086, 0.898])
      line(
        '#333e48',
        0.003,
        seg(24, (u) => lamp(edge, 0.039 + 0.915 * u, 0.009)),
      )
    for (let k = 0; k < 4; k++)
      line(
        '#182023',
        0.003,
        seg(12, (u) => lamp(0.156 + 0.224 * k, 0.067 + 0.306 * u, 0.009)),
      )
    for (let j = 0; j < 2; j++) {
      const projector = (u, v, r, off) =>
        lamp(0.495 + v * r * cos(2 * PI * u), 0.875 - j * 0.123 + v * r * 0.392 * sin(2 * PI * u), off)
      patch('#424955', 28, 3, (u, v) => projector(u, v, 0.161, 0.011))
      patch('#142339', 28, 4, (u, v) => projector(u, v, 0.132, 0.013 + 0.006 * (1 - v ** 2)))
      line(
        '#8595a5',
        0.0019,
        seg(19, (u) => projector(0.07 + 0.394 * u, 1, 0.12, 0.018)),
      )
      patch(alloy, 12, 2, (u, v) =>
        lamp(0.452 + v * 0.027 * cos(2 * PI * u), 0.896 - j * 0.123 + v * 0.011 * sin(2 * PI * u), 0.022),
      )
    }
    patch('#48505a', 10, 2, (u, v) => lamp(0.061 + 0.878 * u, 0.573 + v * 0.073, 0.012))
    for (let k = 0; k < 8; k++)
      line(
        '#888f96',
        0.0013,
        seg(5, (u) => lamp(0.112 + 0.111 * k, 0.584 + 0.062 * u, 0.014)),
      )
    patch('#c7d1d8', 10, 2, (u, v) => lamp(0.124 + 0.752 * u, 0.605 + v * 0.023, 0.014))
    patch('#07080b', 8, 2, (u, v) => lamp(0.04 + 0.92 * u, 0.41 + v * 0.021, 0.01))
  }
  const arrow = (x, y) => {
    let q = bend(x, y, L)
    q[2] += 0.011
    return q
  }
  line('#f21b31', 0.009, [arrow(-0.631, 0.722), arrow(-0.586, 0.699), arrow(-0.63, 0.671)])
  line('#f21b31', 0.007, [arrow(-0.576, 0.671), arrow(-0.534, 0.671)])
  // Continuous white nose and single parking camera, as on the three-view.
  box('#111820', 0, 0.526, 2.678, 0.022, 0.02, 0.014, 0.006)
  line(
    black,
    0.014,
    seg(64, (u) => bend((u - 0.5) * 1.82, 0.185, L)),
  )
  line(
    milk,
    0.008,
    seg(64, (u) => bend((u - 0.5) * 1.82, 0.197, L + 0.006)),
  )
  patch(glass, 40, 14, (u, v) => {
    let x = (u - 0.5) * 1.8
    let a = bend(x, 1.081 + v * (0.267 - 0.076 * x * x), -L)
    a[2] -= 0.009
    return a
  })
  line(
    black,
    0.026,
    seg(36, (u) => bend((u - 0.5) * 1.825, 1.061, -L)),
  )
  line(
    red,
    0.011,
    seg(36, (u) => bend((u - 0.5) * 1.818, 1.064, -L - 0.022)),
  )
  box(black, 0, 0.304, -2.644, 1.765, 0.23, 0.104, 0.051)
  for (let d of [-1, 1]) {
    box('#e71731', d * 0.609, 0.314, -2.703, 0.306, 0.015, 0.016)
    line(
      d === 1 ? '#e51233' : '#154da1',
      0.006,
      seg(32, (u) => {
        const q = bend(d * (0.426 + u * 0.425), 0.519 + 0.164 * u ** 1.32, -L)
        q[2] -= 0.009
        return q
      }),
    )
    line(
      '#30313c',
      0.006,
      seg(24, (u) => {
        let a = bend(0.84 * d, 0.413 + 0.609 * u, -L)
        a[2] -= 0.003
        return a
      }),
    )
  }
  box(trim, 0, 0.354, -2.693, 1.441, 0.029, 0.011)
  box('#121317', 0, 0.599, -2.68, 0.03, 0.052, 0.019, 0.008)
  box(black, 0, 0.789, -2.682, 0.486, 0.143, 0.023, 0.009)
  box(plate, 0, 0.789, -2.696, 0.47, 0.125, 0.01)
  for (let j of [0, 1])
    box(alloy, 0.048 - j * 0.092, 0.99, -2.679, 0.067, 0.037, 0.027, 0.008, 0, 0, j ? 0.81 : 0)
}
