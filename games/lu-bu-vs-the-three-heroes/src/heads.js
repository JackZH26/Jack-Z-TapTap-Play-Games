import { V, group, pos, bar, oval, cyl, plate, pair, pi } from './sculpt.js'
import {
  distTone as falloff,
  sheet,
  mantle,
  finish,
  tube,
  tendon,
  rivet,
  ring,
  brass,
  iron,
  edge,
  bronze,
  dark,
  hair,
  flesh,
  gun,
  cloth,
  wine,
  strap,
  sin,
  cos,
} from './atelier.js'

// One unit equals a metre. Profiles run from the chin to the vertex of the skull.
// The cranium and the neck stay the same size when the helmet changes.
export function portrait(body, id, mat) {
  const h = group(body, 0, 0.796, -0.044),
    skin = flesh[id],
    broad = [1, 0.97, 1.05, 1.12][id]
  h.scale.x = broad
  const profile = [
    [-110, 19, 26, -62],
    [-104, 34, 38, -53],
    [-96, 47, 55, -37],
    [-80, 60, 69, -24],
    [-69, 64, 78, -16],
    [-58, 66, 82, -14],
    [-45, 70, 86, -10],
    [-36, 73, 88, -7],
    [-24, 78, 92, -4],
    [-16, 79, 94, -2],
    [-9, 78, 92, -1],
    [0, 77, 90, 0],
    [8, 78, 94, 0],
    [17, 78, 99, 0],
    [26, 79, 99, 1],
    [45, 80, 98, 4],
    [65, 80, 95, 7],
    [83, 74, 88, 8],
    [101, 62, 72, 10],
    [119, 37, 47, 11],
    [126, 4, 4, 11],
  ]
  sheet(
    h,
    skin,
    56,
    profile.length - 1,
    (u, v, i, j) => {
      const [y, w, d, z] = profile[j],
        a = (u * 2 - 1) * pi,
        x = w * sin(a),
        ax = Math.abs(x),
        f = Math.max(0, cos(a))
      const socket = falloff(y, 1, 13) * falloff(ax, 33, 24) * f
      const malar = falloff(y, -19, 13) * falloff(ax, 49, 17) * f
      const muzzle = falloff(y, -64, 26) * falloff(x, 0, 28) * f
      const shade =
        (0.76 + 0.25 * f - 0.53 * socket + 0.17 * malar - 0.15 * falloff(y, -50, 13) * f) *
        (y < -98 ? 0.74 : 1)
      return [
        x * 0.001,
        y * 0.001,
        (z - d * cos(a) + 8 * socket - 6 * malar - 3 * muzzle - 6 * falloff(ax, 43, 19) * f) * 0.001,
        shade,
        shade * (1 - 0.18 * malar),
        shade * (1 - 0.27 * malar),
      ]
    },
    true,
  )
  tendon(
    h,
    skin,
    [
      [0, 0.019, -0.094, 0.009, 0.006],
      [0, -0.005, -0.094, 0.009, 0.012],
      [0, -0.027, -0.099, 0.011, 0.013],
      [0, -0.036, -0.106, 0.014, 0.014],
      [0, -0.043, -0.104, 0.011, 0.009],
      [0, -0.047, -0.098, 0.005],
    ],
    12,
  )
  for (const s of pair) {
    oval(h, skin, 0.012 * s, -0.04, -0.1, 0.009, 0.006, 0.009)
    oval(h, 0x57322a, 0.012 * s, -0.044, -0.107, 0.005, 0.002, 0.003, 7)
    oval(h, skin, 0.078 * s, -0.016, 0, 0.014, 0.032, 0.017)
    oval(h, 0x844134, 0.085 * s, -0.014, -0.009, 0.007, 0.019, 0.011)
    const eye = (x, y, z) => [x * s * 0.001, y * 0.001, z * 0.001]
    const slant = id === 1 ? 1 : id === 3 ? 7 : 5
    for (const upper of [0, 1]) {
      sheet(h, upper ? 0xd1b39b : 0x543126, 14, 2, (u, v) => {
        const x = 14 + 42 * u,
          curve = sin(pi * u),
          Y = -4 + slant * u,
          spread = curve * (upper ? 4 : 7)
        return eye(x, Y + (2 * v - 1) * spread + (upper ? 0 : 1), -91 + 18 * u * u - (upper ? 3 : 1) * curve)
      })
    }
    oval(h, dark, s * 0.031, -0.002, -0.091, 0.0055, 0.0046, 0.0023, 10)
    rivet(h, 0xeed9bd, s * 0.03, -0.001, -0.093, 0.00115)
    tube(
      h,
      hair,
      [eye(13, -4, -92), eye(34, 3, -92), eye(46, slant - 1, -85), eye(59, slant - 1, -73)],
      0.0016,
    )
    tube(
      h,
      0x774433,
      [eye(15, 0, -92), eye(34, 8, -92), eye(46, slant + 4, -85), eye(55, slant + 4, -75)],
      0.001,
    )
    tendon(
      h,
      hair,
      [
        [0.007 * s, 0.007, -0.099, 0.002],
        [0.019 * s, 0.012, -0.098, id === 3 ? 0.009 : 0.006, 0.003],
        [0.047 * s, 0.016 + slant * 0.001, -0.086, id === 1 ? 0.004 : 0.007, 0.003],
        [0.062 * s, 0.023, -0.071, 0.004],
        [0.074 * s, 0.023, -0.051, 0.0008],
      ],
      8,
      V(0, 1, 0),
    )
    tendon(
      h,
      hair,
      [
        [0.057 * s, 0.067, -0.062, 0.019],
        [0.074 * s, 0.03, -0.043, 0.013, 0.02],
        [0.074 * s, -0.006, -0.034, 0.008, 0.014],
        [0.069 * s, -0.052, -0.032, 0.003],
      ],
      8,
    )
  }
  for (const [y, c, r] of [
    [-0.061, 0x914f40, 0.0038],
    [-0.067, 0xa35245, 0.0042],
    [-0.064, 0x41211f, 0.0015],
  ]) {
    tendon(
      h,
      c,
      [
        [-0.026, y - 0.003, -0.092, 0.0006],
        [-0.011, y, -0.098, r],
        [0, y - 0.001, -0.099, r * 0.85],
        [0.011, y, -0.098, r],
        [0.026, y - 0.003, -0.092, 0.0006],
      ],
      8,
      V(0, 1, 0),
    )
  }
  mantle(
    h,
    hair,
    [
      [0.019, 0.081, 0.098, 0.012],
      [0.052, 0.085, 0.106, 0.009],
      [0.089, 0.078, 0.098, 0.012],
      [0.119, 0.062, 0.079, 0.017],
      [0.139, 0.028, 0.042, 0.02],
      [0.143, 0.002, 0.002, 0.018],
    ],
    36,
    0.012,
    0.75,
    2 * pi - 0.75,
  )
  mantle(
    h,
    hair,
    [
      [0.058, 0.083, 0.103, 0.005],
      [0.093, 0.08, 0.1, 0.01],
      [0.124, 0.058, 0.075, 0.011],
      [0.146, 0.008, 0.01, 0.023],
    ],
    32,
    0.013,
  )
  const locks = group(h, 0, -0.064, 0.003)
  if (id) {
    const thick = [0, 0.031, 0.082, 0.092][id],
      length = [0, 0.138, 0.49, 0.213][id]
    for (const s of pair)
      tendon(
        h,
        hair,
        [
          [s * 0.002, -0.052, -0.103, 0.001],
          [s * 0.015, -0.055, -0.104, 0.005 + id * 0.002, 0.004],
          [s * 0.03, -0.061, -0.098, 0.005 + id * 0.002, 0.006],
          [s * 0.042, -0.081, -0.095, 0.007],
          [s * (0.047 + 0.009 * id), -0.107 - id * 0.017, -0.118, 0.001],
        ],
        8,
        V(0, 1, 0),
      )
    for (let j = -10; j <= 10; j++) {
      const u = j / 10,
        s = Math.abs(u),
        x = u * thick,
        L = length * (1 - s * s * 0.58 + 0.09 * sin(11 * j)),
        z = -0.115 + 0.064 * s * s
      tendon(
        locks,
        j % 4 ? 0x1b1619 : 0x352826,
        [
          [u * 0.064, 0.038 * s - 0.016, z + 0.012, 0.008],
          [x * 0.78, -0.044, z, 0.012, 0.021],
          [x, -0.066 - L * 0.35, z - 0.106, 0.012, 0.023],
          [x * 0.93 + sin(j) * 0.004, -0.038 - L * 0.71, z - 0.145, 0.01, 0.015],
          [x * 0.87 + 0.016 * cos(j), -L, z - 0.16 + sin(j) * 0.018, 0.0003],
        ],
        6,
      )
    }
  }
  const cap = [gun, 0x24212a, 0x114736, dark][id]
  mantle(
    h,
    cap,
    [
      [0.032, 0.085, 0.105, 0.006],
      [0.052, 0.091, 0.111, 0.006],
      [0.084, 0.087, 0.106, 0.009],
      [0.123, 0.073, 0.09, 0.017],
      [0.149, 0.046, 0.059, 0.029],
      [0.154, 0.001, 0.002, 0.03],
    ],
    36,
    0.02,
  )
  if (id === 2) {
    mantle(
      h,
      cloth[id],
      [
        [0.037, 0.088, 0.107, 0.004],
        [0.055, 0.094, 0.115, 0.009],
        [0.081, 0.091, 0.118, 0.012],
        [0.126, 0.086, 0.103, 0.027],
        [0.165, 0.084, 0.1, 0.056],
        [0.19, 0.059, 0.068, 0.067],
        [0.195, 0.002, 0.002, 0.069],
      ],
      32,
      0.033,
    )
    for (let j = 0; j < 4; j++)
      tube(
        h,
        j === 0 ? bronze : 0x1c5846,
        [
          [-0.086, 0.037 + j * 0.011, -0.032],
          [-0.051, 0.053 + j * 0.012, -0.094],
          [0.018, 0.059 + j * 0.011, -0.107],
          [0.085, 0.081 + j * 0.01, -0.028],
        ],
        0.004,
      )
    oval(h, edge, 0, 0.069, -0.11, 0.013, 0.019, 0.006)
  } else {
    const gold = id === 3 ? wine : brass
    mantle(h, gold, [
      [0.034, 0.088, 0.109, 0.002],
      [0.042, 0.092, 0.112, 0.003],
      [0.064, 0.092, 0.112, 0.004],
      [0.069, 0.084, 0.11, 0.004],
    ])
    mantle(h, id === 3 ? 0x822320 : bronze, [
      [0.041, 0.093, 0.114, 0.002],
      [0.059, 0.093, 0.114, 0.003],
    ])
    oval(h, hair, 0, 0.153, 0.041, 0.058, 0.052, 0.058)
    if (id === 1 || id === 0) {
      cyl(h, gold, 0, 0.124, 0.03, 0.068, 0.064, 0.025, 20)
      bar(h, edge, [-0.117, 0.146, 0.034], [0.117, 0.146, 0.034], 0.005)
      for (const i of pair) rivet(h, edge, i * 0.112, 0.146, 0.034, 0.01)
    }
    if (!id) {
      for (const s of pair) {
        for (let j = 0; j < 4; j++) {
          const z = 0.019 * j,
            x = s * (0.028 + j * 0.013)
          tendon(
            h,
            j % 2 ? edge : brass,
            [
              [s * 0.007, 0.047, -0.103, 0.008],
              [x, 0.058, -0.114 + z, 0.012, 0.01],
              [x + s * 0.021, 0.083 + j * 0.005, -0.088 + z, 0.012, 0.006],
              [s * (0.069 + j * 0.015), 0.117 + j * 0.011, -0.049 + z, 0.006],
              [s * (0.09 + j * 0.012), 0.155 + j * 0.01, -0.039 + z, 0.0007],
            ],
            7,
          )
        }
        for (let j = 0; j < 6; j++)
          rivet(h, edge, s * 0.092 * sin(0.38 + j * 0.37), 0.05, -0.114 * cos(0.38 + j * 0.37), 0.004)
        for (let j = 0; j < 3; j++)
          tendon(
            h,
            hair,
            [
              [s * 0.054, 0.089, 0.026, 0.022],
              [s * 0.066, -0.031, 0.045, 0.025],
              [s * (0.074 + j * 0.02), -0.156, 0.068 + j * 0.032, 0.021],
              [s * 0.12, -0.26, 0.166 + j * 0.05, 0.003],
            ],
            8,
          )
      }
      pos(
        plate(
          h,
          brass,
          [
            [0, 0.014],
            [0.026, 0.054],
            [0.011, 0.1],
            [0, 0.164],
            [-0.011, 0.1],
            [-0.026, 0.054],
          ],
          0.013,
          0.003,
        ),
        0,
        0,
        -0.11,
      )
      oval(h, 0xa72014, 0, 0.062, -0.121, 0.014, 0.024, 0.009)
    }
  }
  const plumes = []
  if (!id)
    for (const s of pair) {
      const feather = group(h, s * 0.047, 0.147, 0.024),
        next = group(feather)
      const P = (u) =>
        V(s * (0.48 * u + 0.187 * sin(pi * u)), 0.837 * sin(u * 3.63) + 0.08 * u, 1.68 * u ** 1.23)
      const mid = P(0.51)
      next.position.copy(mid)
      for (const [n, A, B, o] of [
        [feather, 0, 0.51, V()],
        [next, 0.51, 1, mid],
      ]) {
        const points = Array.from({ length: 22 }, (_, j) =>
          P(A + ((B - A) * j) / 21)
            .sub(o)
            .toArray(),
        )
        tube(n, bronze, points, 0.006, 21)
        for (const side of pair)
          sheet(n, 0x573325, 4, 90, (u, v, i, j) => {
            const f = A + v * (B - A),
              width = (0.009 + 0.027 * sin(f * pi) ** 0.65) * side * u
            const x = P(f + 0.007 * u * (j % 3 === 0 ? 1 : 2)).sub(o)
            const tint = cos(26 * pi * f) > 0.4 ? 1.97 : 0.38
            return [
              x.x + width * 0.71,
              x.y + width * sin(f * 3.5),
              x.z - width * cos(3.5 * f),
              tint,
              tint * 0.98,
              tint * 0.8,
            ]
          })
        finish(n, mat)
      }
      plumes.push({ s, feather, next })
    }
  finish(locks, mat)
  finish(h, mat)
  return (t, pace, tilt, yaw, blow, stride, whirl = 0) => {
    h.rotation.set(-0.086 + 0.07 * tilt - 0.05 * pace, yaw + 0.047 * sin(t * 1.59 + id), -0.054 * blow)
    locks.rotation.set(0.043 * sin(3 * t) - 0.074 * pace + 0.095 * blow, 0.08 * sin(t * 3.4) + -yaw * 0.61, 0)
    for (const { s, feather, next } of plumes) {
      feather.rotation.set(
        0.12 * pace + 0.035 * sin(t * 3 + s) + 0.18 * blow + 0.05 * stride,
        0,
        -s * (0.04 + 0.03 * sin(t * 3)),
      )
      feather.scale.y = 1 - 0.75 * whirl
      feather.rotation.x += 0.31 * whirl
      feather.rotation.y = whirl * s * 0.13
      next.rotation.set(0.1 * sin(t * 3.9 + s) + 0.17 * stride - 0.24 * blow, 0.07 * cos(t * 4.3), 0)
    }
  }
}
