import * as T from 'three'
import {
  V,
  group,
  pos,
  bar,
  loft,
  bake,
  oval,
  cyl,
  box,
  leather,
  bronze,
  black,
  gold,
  pair,
  pi,
} from './sculpt.js'
import {
  sheet,
  tendon,
  tube,
  ring,
  rivet,
  along,
  elbow,
  finish,
  sin,
  cos,
  brass,
  edge,
  strap,
  dark,
  tau,
} from './atelier.js'
const coats = [0x92321c, 0xd6cfc0, 0x553225, 0x282528],
  manes = [0x401c19, 0x726258, 0x241718, 0x181617]
export function horse(body, id, mat, cloth) {
  const c = coats[id],
    mane = manes[id],
    large = id === 3 ? 1.1 : 1
  const wither = group(body, 0, 1.257, 0),
    ears = [],
    bridle = [],
    winds = [],
    tips = []
  loft(
    wither,
    c,
    [
      [0, 0.0, -0.956, 0.09, 0.12],
      [0, 0.018, -0.86, 0.239, 0.296],
      [0, 0.023, -0.636, 0.339 * large, 0.435],
      [0, 0.021, -0.44, 0.351 * large, 0.423],
      [0, -0.013, -0.18, 0.36 * large, 0.399],
      [0, -0.014, 0.144, 0.352 * large, 0.374],
      [0, 0.012, 0.42, 0.349 * large, 0.376],
      [0, 0.065, 0.634, 0.383 * large, 0.402],
      [0, 0.052, 0.86, 0.312, 0.336],
      [0, 0.091, 1.012, 0.11, 0.157],
    ],
    24,
  )
  for (const side of pair) {
    oval(wither, c, 0.212 * side, -0.038, -0.62, 0.15, 0.338, 0.247)
    oval(wither, c, 0.202 * side, -0.015, 0.628, 0.194, 0.365, 0.289)
  }
  const neck = group(wither, 0, 0.161, -0.586)
  loft(
    neck,
    c,
    [
      [0, -0.183, -0.004, 0.239, 0.289],
      [0, 0.02, -0.078, 0.295, 0.367],
      [0, 0.246, -0.164, 0.246, 0.321],
      [0, 0.461, -0.263, 0.196, 0.277],
      [0, 0.623, -0.406, 0.146, 0.211],
      [0, 0.67, -0.477, 0.126, 0.139],
    ],
    18,
  )
  for (const s of pair) {
    tendon(
      neck,
      c,
      [
        [0.25 * s, -0.05, 0.02, 0.059, 0.12],
        [0.241 * s, 0.145, -0.11, 0.042, 0.124],
        [0.194 * s, 0.348, -0.255, 0.028, 0.147],
        [0.113 * s, 0.586, -0.42, 0.005],
      ],
      9,
    )
    tube(
      wither,
      strap,
      [
        [s * 0.296, 0.299, -0.433],
        [s * 0.336, 0.14, -0.698],
        [s * 0.252, -0.02, -0.858],
        [s * 0.036, -0.067, -0.978],
      ],
      0.034,
    )
    for (let j = 0; j < 6; j++)
      rivet(wither, brass, s * (0.029 + 0.32 * sin(j * 0.29)), -0.062 + 0.028 * j, -0.995 + 0.054 * j, 0.015)
  }
  for (let j = 0; j < 26; j++) {
    const u = j / 26,
      s = j % 3 ? 1 : -1
    const tuft = group(neck, 0, 0.719 - u * 0.51, -0.41 + u * 0.56)
    const z = 0.23 + 0.123 * cos(13 * j)
    tendon(
      tuft,
      j % 4 === 3 ? 0x382627 : mane,
      [
        [0, -0.049, -0.035, 0.05, 0.09],
        [s * 0.01, 0.06, 0.019, 0.059, 0.051],
        [s * 0.062, 0.067 + sin(j) * 0.02, 0.127, 0.048, 0.041],
        [s * 0.13, 0.001, z + 0.087, 0.028],
        [s * 0.174, -0.084 + sin(j * 0.7) * 0.061, z + 0.161, 0.002],
      ],
      6,
    )
    bake(tuft, mat)
    winds.push(tuft)
  }
  const skull = group(neck, 0, 0.586, -0.503)
  loft(
    skull,
    c,
    [
      [0, 0.051, 0.153, 0.077, 0.104],
      [0, 0.051, 0.044, 0.153, 0.176],
      [0, 0.014, -0.054, 0.146, 0.169],
      [0, -0.062, -0.164, 0.122, 0.148],
      [0, -0.153, -0.271, 0.093, 0.102],
      [0, -0.224, -0.364, 0.107, 0.108],
      [0, -0.273, -0.421, 0.068, 0.058],
    ],
    24,
  )
  for (const s of pair) {
    oval(skull, c, 0.097 * s, -0.028, 0.016, 0.072, 0.142, 0.132, 16).rotation.x = -0.33
    tendon(skull, mane, [
      [0.151 * s, 0.146, 0.06, 0.004],
      [0.133 * s, 0.134, -0.057, 0.015],
      [0.102 * s, 0.104, -0.162, 0.018],
      [0.006 * s, 0.081, -0.225, 0.016],
    ])
    tube(
      skull,
      brass,
      [
        [s * 0.132, 0.147, -0.028],
        [s * 0.11, 0.115, -0.152],
        [0, 0.095, -0.226],
      ],
      0.009,
    )
    for (let j = 0; j < 4; j++)
      rivet(skull, edge, s * (0.108 - 0.032 * j), 0.1 - 0.01 * j, -0.17 - 0.021 * j, 0.009)
    tube(
      skull,
      black,
      [
        [s * 0.09, -0.262, -0.349],
        [s * 0.092, -0.294, -0.407],
        [s * 0.021, -0.337, -0.45],
      ],
      0.005,
    )
  }
  oval(skull, brass, 0, 0.078, -0.231, 0.036, 0.058, 0.012)
  oval(skull, id === 0 ? 0xae2821 : cloth, 0, 0.077, -0.245, 0.017, 0.03, 0.007)
  tendon(skull, id === 1 ? mane : 0xd5c5ab, [
    [0, 0.036, -0.231, 0.021, 0.008],
    [0, -0.045, -0.32, 0.013, 0.009],
    [0, -0.122, -0.381, 0.005, 0.006],
  ])
  oval(skull, id === 1 ? 0xb5a399 : mane, 0, -0.24, -0.37, 0.107, 0.087, 0.098)
  for (const s of pair) {
    const ear = group(skull, 0.083 * s, 0.16, 0.039)
    loft(
      ear,
      c,
      [
        [0, 0, 0, 0.038, 0.043],
        [0.014 * s, 0.07, 0.008, 0.041, 0.039],
        [0.039 * s, 0.162, 0.023, 0.005],
      ],
      11,
    )
    loft(ear, mane, [
      [0, 0.013, -0.03, 0.018, 0.01],
      [0.017 * s, 0.064, -0.027, 0.024, 0.014],
      [0.036 * s, 0.139, 0.005, 0.004],
    ])
    bake(ear, mat)
    ears.push(ear)
    oval(skull, mane, s * 0.12, 0.019, -0.131, 0.022, 0.033, 0.047, 12)
    oval(skull, black, s * 0.134, 0.012, -0.132, 0.019, 0.018, 0.033, 14).rotation.x = -0.32
    oval(skull, gold, s * 0.153, 0.021, -0.137, 0.004, 0.004, 0.006, 6)
    oval(skull, black, s * 0.087, -0.235, -0.414, 0.024, 0.015, 0.025, 6)
    bar(skull, leather, [s * 0.128, 0.153, 0.029], [s * 0.16, -0.061, 0.012], 0.015)
    bar(skull, leather, [s * 0.16, -0.061, 0.012], [s * 0.101, -0.287, -0.339], 0.018)
    oval(skull, bronze, s * 0.166, -0.059, 0.014, 0.018, 0.051, 0.051)
    bar(skull, bronze, [s * 0.112, -0.297, -0.339], [s * 0.113, -0.263, -0.344], 0.024)
    ring(skull, brass, 0.116 * s, -0.28, -0.341, 0.043, 0.007).rotation.y = pi / 2
    ring(skull, edge, 0.18 * s, -0.058, 0.012, 0.043, 0.005).rotation.y = pi / 2
    const links = []
    for (let j = 0; j < 4; j++) {
      const l = group(wither)
      cyl(l, strap, 0, -0.5, 0, 0.009, 0.009, 1, 6)
      bake(l, mat)
      links.push(l)
    }
    bridle.push({ s, links })
  }
  for (let j = 0; j < 9; j++) {
    const a = (2 * pi * j) / 9,
      b = (2 * pi * (j + 1)) / 9
    const point = (t) => [0.108 * Math.cos(t), -0.198 + 0.075 * Math.sin(t), -0.314 - 0.075 * Math.sin(t)]
    bar(skull, leather, point(a), point(b), 0.019)
  }
  loft(
    skull,
    mane,
    [
      [0, 0.196, 0.079, 0.076],
      [0, 0.218, -0.043, 0.094, 0.047],
      [0.06, 0.164, -0.135, 0.059],
      [0.094, 0.111, -0.198, 0.002],
    ],
    8,
  )
  const tail = group(wither, 0, 0.185, 0.94)
  for (let j = -7; j <= 7; j++) {
    const u = j / 7,
      z = 0.09 * sin(j * 13),
      w = 0.09 * u
    const lock = group(tail, w, 0, 0)
    tendon(lock, j % 4 ? mane : 0x372225, [
      [0, 0, 0, 0.055],
      [w * 0.19, -0.064, 0.169, 0.061],
      [w * 0.21, -0.281, 0.26 + z, 0.07],
      [w * 0.31, -0.55, 0.293 + z, 0.066, 0.086],
      [w * 0.63, -0.768 + z, 0.31 + z, 0.047],
      [w * 0.65, -0.97 + z, 0.472, 0.02],
      [w, -1.061 + z, 0.53 + z, 0.001],
    ])
    bake(lock, mat)
    tips.push(lock)
  }
  for (const s of pair) {
    for (const [color, size] of [
      [brass, 1],
      [cloth, 0.948],
    ]) {
      sheet(wither, color, 12, 11, (u, v) => {
        const x = (0.303 + 0.1 * sin(pi * (0.11 + 0.73 * v)) + 0.012 * (1 - size) * 20) * s
        return [
          x,
          0.36 - 0.798 * size * v + 0.048 * cos(6.28 * u),
          0.066 + (0.93 * u - 0.465) * size + 0.14 * v,
          0.77 + 0.2 * cos(17 * u + v),
        ]
      })
    }
    tube(
      wither,
      brass,
      [
        [s * 0.403, -0.307, -0.242],
        [s * 0.412, -0.368, 0.191],
        [s * 0.398, -0.312, 0.595],
      ],
      0.009,
    )
    for (const z of [-0.244, 0.39])
      tube(
        wither,
        strap,
        [
          [s * 0.275, 0.319, z],
          [s * 0.404, 0.103, z],
          [s * 0.39, -0.216, z],
          [s * 0.3, -0.298, z],
        ],
        0.031,
      )
    for (let j = 0; j < 3; j++) {
      const rad = 0.121 - j * 0.035
      ring(wither, j === 1 ? edge : brass, s * 0.412, -0.059, 0.193, rad, 0.009).rotation.y = pi / 2
    }
  }
  oval(wither, brass, 0, -0.071, -0.981, 0.082, 0.082, 0.039)
  ring(wither, edge, 0, -0.071, -1.021, 0.055, 0.006)
  oval(wither, leather, 0, 0.37, 0.04, 0.318, 0.086, 0.453)
  const legs = []
  for (const side of pair)
    for (const front of [true, false]) {
      const top = group(body)
      top.position.set(side * 0.222, -0.121, front ? -0.613 : 0.616)
      loft(
        top,
        c,
        front
          ? [
              [0, 0.209, 0.019, 0.133],
              [0, -0.085, 0.0, 0.151, 0.192],
              [0, -0.27, 0.008, 0.111, 0.142],
              [0, -0.482, -0.038, 0.062, 0.071],
              [0, -0.544, -0.041, 0.072, 0.072],
            ]
          : [
              [0, 0.213, 0.031, 0.157, 0.213],
              [0, -0.077, 0.004, 0.17, 0.203],
              [0, -0.268, -0.063, 0.136, 0.161],
              [0, -0.462, 0.053, 0.091],
              [0, -0.58, 0.153, 0.073],
            ],
        9,
      )
      const knee = group(body, 0, front ? -0.529 : -0.564, front ? -0.04 : 0.143)
      const z = front ? 0.046 : -0.158,
        h = front ? 0.527 : 0.492
      loft(
        knee,
        c,
        [
          [0, 0.054, 0, 0.061],
          [0, -0.036, 0, 0.073],
          [0, -0.28, z * 0.57, 0.048],
          [0, -h + 0.109, z + 0.034, 0.061],
          [0, -h, z, 0.05],
        ],
        9,
      )
      const foot = group(body, 0, -h, z)
      tendon(
        foot,
        0x272122,
        [
          [0, 0.047, 0.019, 0.058, 0.069],
          [0, -0.02, -0.002, 0.075, 0.085],
          [0, -0.075, -0.021, 0.084, 0.105],
          [0, -0.084, -0.022, 0.083, 0.104],
        ],
        12,
      )
      for (const y of [-0.21, -0.323]) cyl(knee, strap, 0, y, z * -y * 2, 0.056, 0.059, 0.047)
      cyl(knee, brass, 0, -0.182, z * 0.364, 0.053, 0.055, 0.012)
      oval(knee, c, 0, 0.002, 0, 0.076, 0.081, 0.08, 10)
      bake(top, mat)
      bake(knee, mat)
      bake(foot, mat)
      legs.push({ side, front, top, knee, foot, z, h })
    }
  for (const x of [skull, neck, wither]) finish(x, mat)
  return {
    wither,
    animate(a, t, rear) {
      const phase = a.walk || 0,
        g = a.gait || 0,
        wind = t * 2.5 + id,
        beat = phase * 2
      wither.position.y =
        1.257 + 0.008 * sin(wind) + g * (0.049 * sin(phase - 0.5) + 0.014 * sin(beat)) + 0.273 * rear
      wither.rotation.x = 0.056 * g * sin(phase + 0.4) + rear * 0.427
      wither.rotation.z = 0.013 * g * cos(beat)
      neck.rotation.x = 0.042 * sin(wind) + g * (-0.167 + 0.099 * sin(phase)) + 0.067 * rear
      skull.rotation.x = 0.045 * cos(wind) + 0.103 * cos(phase) * g - 0.17 * rear
      skull.rotation.y = 0.042 * sin(wind * 0.54)
      ears.forEach((e, j) => {
        e.rotation.set(0.2 * cos(wind + 3 * j) + 0.71 * g, 0.4 * sin(3 * wind + j) ** 9, 0.16 * sin(wind + j))
      })
      tail.rotation.set(
        -0.08 - 0.07 * sin(wind) - g * 0.64,
        0.147 * sin(wind * 1.2) + g * 0.146 * sin(phase),
        0.03,
      )
      tips.forEach((e, j) =>
        e.rotation.set(
          0.12 * sin(wind + j * 0.443),
          0.18 * sin(0.47 * j + t * 3),
          0.079 * cos(0.43 * j + t * 3),
        ),
      )
      winds.forEach(
        (e, j) => (e.rotation.x = 0.12 * sin(wind * 2 - j * 0.4) - g * (0.28 + 0.14 * cos(phase - j * 0.42))),
      )
      neck.updateMatrix()
      skull.updateMatrix()
      wither.updateMatrix()
      for (const { s, links } of bridle) {
        const start = V(s * 0.13, -0.29, -0.33)
          .applyMatrix4(skull.matrix)
          .applyMatrix4(neck.matrix)
        const pts = [
          start,
          V(s * 0.305, start.y - 0.114, -0.835),
          V(0.368 * s, start.y - 0.112, -0.548),
          V(0.286 * s, 0.419, -0.291),
          V(-0.075, 0.677, -0.34),
        ]
        links.forEach((l, j) => along(l, pts[j], pts[j + 1]))
      }
      // The planted part of the stride runs opposite to the horse, then the hoof
      // rolls off its toe. Solve the fore knee and rear hock in opposite directions.
      for (const { front, side, top, knee, foot, z, h } of legs) {
        const f = front ? 1 : -1,
          u = (phase / tau + (side > 0 ? 0.135 : 0) + (front ? 0.52 : 0)) % 1
        const fly = Math.max(0, (u - 0.292) / 0.708),
          lift = sin(fly * pi)
        const ground = u < 0.292 ? u / 0.292 - 0.5 : cos(fly * pi) * 0.5
        const start = V(0.205 * side, -0.123, -f * 0.612).applyMatrix4(wither.matrix)
        const aim = V(
          0.212 * side,
          0.084 + 0.329 * g * lift ** 1.45,
          -f * 0.624 + 1.36 * g * ground + 0.055 * side,
        )
        if (front) {
          aim.y += rear * (0.57 + 0.15 * side)
          aim.z -= 0.16 * rear
        } else aim.z -= 0.117 * rear
        const joint = elbow(start, aim, V(0, 0, -f), front ? 0.549 : 0.58, front ? 0.521 : 0.52)
        const rod = (obj, a, b, dy, dz) => {
          const vec = b.clone().sub(a),
            ref = V(0, -dy, dz)
          obj.position.copy(a)
          obj.scale.y = Math.hypot(vec.length(), 0) / ref.length()
          obj.quaternion.setFromUnitVectors(ref.normalize(), vec.normalize())
        }
        rod(top, start, joint, front ? 0.544 : 0.58, front ? -0.041 : 0.153)
        rod(knee, joint, aim, h, z)
        foot.position.copy(aim)
        foot.rotation.x = -0.73 * g * lift * (1 - fly) - (front ? 0.73 : 0) * rear
      }
    },
  }
}
