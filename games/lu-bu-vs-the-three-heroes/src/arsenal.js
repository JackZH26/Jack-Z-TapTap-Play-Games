import { group, pos, cyl, oval, V, bar, pair, plate, box, pi } from './sculpt.js'
import {
  tendon,
  tube,
  ring,
  rivet,
  finish,
  mantle,
  brass,
  gun,
  iron,
  blade,
  bronze,
  edge,
  cloth,
  strap,
  dark,
  sin,
  cos,
  wine,
} from './atelier.js'
export function weapon(grip, id, mat, side) {
  const w = group(grip),
    h = id === 3 ? 1.79 : id === 2 ? 1.41 : 1.46
  if (id === 1) {
    const len = side < 0 ? 0.97 : 1.13
    cyl(w, strap, 0, -0.019, 0, 0.018, 0.019, 0.278)
    for (let j = 0; j < 10; j++) cyl(w, j % 3 ? dark : brass, 0, -0.119 + j * 0.022, 0, 0.02, 0.02, 0.005)
    plate(
      w,
      brass,
      [
        [-0.098, 0.146],
        [-0.075, 0.109],
        [0, 0.072],
        [0.075, 0.109],
        [0.098, 0.146],
        [0, 0.126],
      ],
      0.036,
      0.004,
    )
    cyl(w, brass, 0, -0.159, 0, 0.026, 0.038, 0.032)
    for (const s of pair) {
      pos(
        plate(
          w,
          blade,
          [
            [0, 0.123],
            [-0.037, 0.133],
            [-0.026, len - 0.156],
            [0, len],
            [0.027, len - 0.156],
            [0.038, 0.133],
          ],
          0.009,
          0.002,
        ),
        0,
        0,
        0,
      )
      tendon(
        w,
        0x84919c,
        [
          [0, 0.118, 0, 0.022, 0.016],
          [0, len - 0.123, 0, 0.011, 0.011],
          [0, len, 0, 0.0003],
        ],
        4,
      )
      tendon(
        w,
        cloth[1],
        [
          [0, -0.173, 0, 0.011],
          [0.029 * s, -0.24, 0.024, 0.012],
          [0.056 * s, -0.302, 0.043, 0.021],
          [0.088 * s, -0.357, 0.073, 0.004],
        ],
        7,
      )
    }
  } else {
    const butt = id === 3 ? 1.34 : 1.19
    cyl(w, id === 2 ? 0x283631 : 0x422720, 0, (h - butt) * 0.5, 0, 0.0215, 0.0245, h + butt, 14)
    for (const y of [h - 0.27, h - 0.144, 0.32, -0.371, -butt + 0.066]) {
      cyl(w, bronze, 0, y, 0, 0.028, 0.029, 0.079)
      for (const d of pair) cyl(w, edge, 0, y + d * 0.031, 0, 0.031, 0.031, 0.009)
    }
    for (let j = -10; j < 11; j++) cyl(w, j % 3 ? strap : brass, 0, j * 0.029, 0, 0.025, 0.025, 0.011)
    cyl(w, brass, 0, -butt - 0.04, 0, 0.034, 0.003, 0.116, 9)
    if (id === 0) {
      plate(
        w,
        blade,
        [
          [0, h + 0.708],
          [-0.059, h + 0.343],
          [-0.028, h + 0.226],
          [0.029, h + 0.226],
          [0.06, h + 0.343],
        ],
        0.019,
        0.004,
      )
      tendon(
        w,
        0x84919c,
        [
          [0, h + 0.17, 0, 0.016, 0.025],
          [0, h + 0.34, 0, 0.03, 0.029],
          [0, h + 0.68, 0, 0.001],
        ],
        4,
      )
      cyl(w, brass, 0, h + 0.041, 0, 0.033, 0.043, 0.42, 12)
      for (let j = 0; j < 5; j++) cyl(w, j % 2 ? edge : gun, 0, h - 0.13 + j * 0.076, 0, 0.046, 0.049, 0.023)
      for (const s of pair) {
        const arc = [
          [0.31, 0.453],
          [0.212, 0.371],
          [0.144, 0.227],
          [0.126, 0.118],
          [0.144, 0.012],
          [0.214, -0.108],
          [0.336, -0.172],
          [0.26, -0.041],
          [0.232, 0.102],
          [0.251, 0.292],
        ]
        plate(
          w,
          blade,
          arc.map(([x, y]) => [x * s, h + y]),
          0.022,
          0.003,
        )
        tube(
          w,
          brass,
          arc.slice(0, 7).map(([x, y]) => [x * s, h + y, 0]),
          0.01,
        )
        for (const d of pair) {
          tube(
            w,
            0x84919c,
            [
              [0.288 * s, h + 0.412, d * 0.015],
              [0.186 * s, h + 0.18, d * 0.015],
              [0.2 * s, h + 0.001, d * 0.015],
              [0.302 * s, h - 0.138, d * 0.015],
            ],
            0.012,
          )
          tube(
            w,
            edge,
            [
              [0.009 * s, h + 0.023, d * 0.012],
              [0.089 * s, h + 0.067, d * 0.016],
              [0.157 * s, h + 0.147, d * 0.021],
              [0.177 * s, h + 0.23, d * 0.016],
            ],
            0.014,
          )
        }
        bar(w, brass, [0.01 * s, h + 0.128, 0], [0.167 * s, h + 0.069, 0], 0.025, 0.017)
        rivet(w, edge, s * 0.16, h + 0.103, 0, 0.031)
        rivet(w, wine, 0, h + 0.054, 0.048 * s, 0.024)
      }
    }
    if (id === 2) {
      const pts = [
        [-0.039, 0.004],
        [-0.151, 0.132],
        [-0.208, 0.346],
        [-0.192, 0.514],
        [-0.121, 0.721],
        [0.041, 0.888],
        [0.239, 0.977],
        [0.127, 0.737],
        [0.113, 0.66],
        [0.193, 0.529],
        [0.055, 0.526],
        [0.016, 0.427],
        [0.066, 0.24],
        [0.077, 0.055],
      ]
      plate(
        w,
        blade,
        pts.map(([x, y]) => [x, h + y]),
        0.031,
        0.005,
      )
      for (const s of pair) {
        const curve = pts.slice(0, 7).map(([x, y]) => [x + 0.034, h + y, 0.021 * s])
        curve.pop()
        tube(w, 0x84919c, curve, 0.011)
        tube(
          w,
          brass,
          [
            [0.06, h + 0.596, 0.022 * s],
            [-0.056, h + 0.482, 0.022 * s],
            [-0.091, h + 0.273, 0.022 * s],
            [0, h + 0.187, 0.022 * s],
          ],
          0.011,
        )
        oval(w, brass, 0.084, h + 0.115, s * 0.043, 0.083, 0.039, 0.034)
        oval(w, edge, 0.085, h + 0.132, s * 0.072, 0.017, 0.012, 0.012)
      }
      tendon(
        w,
        bronze,
        [
          [0, h - 0.129, 0, 0.034],
          [0, h + 0.027, 0, 0.086],
          [0.059, h + 0.1, 0, 0.098],
          [0.152, h + 0.12, 0, 0.054],
          [0.254, h + 0.218, 0, 0.008],
        ],
        9,
        V(0, 0, 1),
      )
      ring(w, brass, 0.149, h + 0.541, 0, 0.052, 0.011).rotation.y = 1.2
    }
    if (id === 3) {
      for (const s of pair)
        tendon(
          w,
          s < 0 ? blade : 0x84919c,
          Array.from({ length: 39 }, (_, i) => [
            0.048 * sin(i * 0.53),
            h + i * 0.02,
            0,
            (s < 0 ? 0.047 : 0.031) * (i > 32 ? (38 - i) / 6 : 1),
            s < 0 ? 0.011 : 0.018,
          ]),
          6,
        )
      cyl(w, bronze, 0, h - 0.01, 0, 0.062, 0.029, 0.21)
    }
    for (let j = -4; j <= 4; j++) {
      const x = sin(2.1 * j) * 0.052,
        z = cos(2.1 * j) * 0.059
      tendon(
        w,
        j % 2 ? 0xbd3122 : 0x75131b,
        [
          [x * 0.4, h - 0.169, z * 0.3, 0.012],
          [x, h - 0.229, z, 0.021],
          [x * 1.4, h - 0.337, z * 1.4, 0.027],
          [x * 2, h - 0.415 + 0.067 * sin(41 * j), z * 1.52, 0.005],
        ],
        6,
      )
    }
  }
  finish(w, mat)
  return w
}
export function vambrace(body, side, id, mat) {
  const arm = group(body),
    lower = group(body),
    hand = group(body),
    pauldron = group(body)
  const base = cloth[id],
    hue = [gun, 0x56627b, iron, gun][id]
  mantle(
    arm,
    base,
    [
      [0.034, 0.061, 0.064],
      [0, 0.079, 0.071],
      [-0.161, 0.074, 0.068],
      [-0.21, 0.084, 0.08],
      [-0.221, 0.067, 0.063],
      [-0.261, 0.081, 0.079],
      [-0.29, 0.072, 0.071],
      [-0.306, 0.086, 0.076],
      [-0.329, 0.052, 0.056],
    ],
    16,
    0.04,
  )
  for (let j = 0; j < 4; j++) {
    const y = -j * 0.048,
      r = 0.113 - j * 0.005
    mantle(
      pauldron,
      j % 2 ? iron : hue,
      [
        [y + 0.086, r * 0.45, r * 0.55],
        [y + 0.07, r * 0.81, r * 0.91],
        [y + 0.021, r, r * 1.17],
        [y + 0.01, r * 1.04, r * 1.21],
      ],
      18,
    )
    mantle(
      pauldron,
      j === 0 || j === 3 ? brass : bronze,
      [
        [y + 0.021, r * 1.01, r * 1.18],
        [y + 0.011, r * 1.055, r * 1.22],
      ],
      18,
    )
    for (let l = 0; l < 6; l++)
      rivet(pauldron, edge, r * side * sin(l * 0.6), y + 0.031, -r * 1.19 * cos(l * 0.6), 0.006)
  }
  ring(pauldron, brass, side * 0.11, 0.022, 0, 0.053, 0.007).rotation.y = 1.57
  oval(pauldron, bronze, side * 0.104, 0.021, 0, 0.021, 0.052, 0.052)
  mantle(
    lower,
    strap,
    [
      [0.032, 0.057, 0.057],
      [-0.041, 0.067, 0.066],
      [-0.137, 0.058, 0.059],
      [-0.266, 0.039, 0.037],
      [-0.319, 0.044, 0.039],
    ],
    16,
  )
  for (let j = 0; j < 4; j++) {
    const y = -j * 0.055 - 0.031,
      r = 0.073 - j * 0.007
    cyl(lower, j % 2 ? iron : gun, 0, y - 0.032, 0, r, r - 0.009, 0.073)
    cyl(lower, j ? bronze : brass, 0, y, 0, r + 0.003, r + 0.003, 0.012)
  }
  cyl(lower, brass, 0, -0.251, 0, 0.052, 0.047, 0.032)
  oval(hand, strap, -0.021 * side, 0, 0.007, 0.049, 0.059, 0.046, 12)
  for (let j = 0; j < 4; j++) {
    const y = (j - 1.5) * 0.021
    tendon(
      hand,
      j % 2 ? 0x422e26 : 0x523426,
      [
        [-0.038 * side, y, 0.023, 0.013],
        [0.019 * side, y, 0.031, 0.012],
        [0.037 * side, y, 0, 0.011],
        [0.024 * side, y, -0.029, 0.009],
      ],
      7,
      V(0, 1, 0),
    )
    rivet(hand, bronze, side * 0.024, y, 0.033, 0.008)
  }
  bar(hand, strap, [-side * 0.046, 0.048, 0.009], [-side * 0.006, 0.033, -0.037], 0.021, 0.015)
  for (const o of [arm, lower, hand, pauldron]) finish(o, mat)
  const blade = side > 0 || id === 1 ? weapon(hand, id, mat, side) : null
  return { side, arm, lower, hand, blade, pauldron }
}
