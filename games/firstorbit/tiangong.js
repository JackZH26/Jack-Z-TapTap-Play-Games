import * as T from './three.js'

import { assembly, Fe, seal, ash, carbon, alloy, chrome, glass, copper, gold, oxide, pi } from './foundry.js'

import { white, tin } from './detail.js'

const blanket = [0xf7f4e9, 0.56, 0.14, 0.19],
  cool = [0xb7c4cc, 0.47, 0.27, 0.28],
  frame = [0xb66f47, 0.33, 0.61, 0.33]

const cells = [
  [0x243f70, 0.3, 0.5, 0.07],
  [0x2b4d81, 0.31, 0.56, 0.11],
  [0x263e6b, 0.28, 0.54, 0.1],
]

export function tiangong() {
  const station = assembly((b) => {
    const { box, link, cyl, oval, ring, hull, pipe } = b
    function tube(axis, start, end, r, m = blanket, x = 0, y = 0, z = 0) {
      let mid = (start + end) / 2
      cyl(m, x + ('x' === axis ? mid : 0), y + ('y' === axis ? mid : 0), z, r, Math.abs(end - start), axis, 36)
    }
    function band(axis, p, r, m = alloy, w = 0.05) {
      tube(axis, p - w / 2, p + w / 2, r, m)
    }
    function array(x, y, z, ax, ay, span, width, lanes, panels) {
      const along = 1 === Math.abs(ax),
        ux = -ay,
        uy = ax
      function rect(m, a, u, h, w, d, dz = 0) {
        box(m, x + ax * a + ux * u, y + ay * a + uy * u, z + dz, along ? h : w, along ? w : h, d)
      }
      rect(tin, -0.57, 0, 1.36, 0.105, 0.125)
      rect(gold, -0.38, 0, 0.31, 0.16, 0.126)
      rect(frame, 0.01, 0, 0.08, width, 0.085)
      for (let row = 0; row < lanes; row++) {
        let extent = width / lanes,
          c = (row - (lanes - 1) / 2) * extent,
          h = span / panels
        for (let edge of [-1, 1]) {
          rect(frame, span / 2, c + edge * extent * 0.44, span, 0.028, 0.052)
        }
        for (let k = 0; k < panels; k++) {
          let t = (k + 0.5) * h
          rect(cells[(row + 7 * k) % 3], t, c, h - 0.013, 0.855 * extent, 0.035)
          rect(k % 6 === 0 ? copper : Fe, t - 0.5 * h, c, k % 6 === 0 ? 0.042 : 0.014, 0.902 * extent, 0.05)
          for (let j = -1; j <= 1; j++) {
            rect([0x6c85a6, 0.31, 0.43, 0.12], t, c + 0.211 * extent * j, h, 0.021, 0.044)
          }
        }
        rect(tin, span, c, 0.035, 0.9 * extent, 0.066)
      }
    }
    tube('x', -7.33, -3.26, 1.28)
    tube('x', -3.29, -1.08, 0.92, cool)
    cyl(white, -3.26, 0, 0, 1.28, 0.8, 'x', 40, 0.72)
    tube('x', -7.95, -7.27, 1.01, Fe)
    oval(cool, 0, 0, 0, 1.19, 1.2, 1.17)
    for (let x of [-7.58, -7.3, -6.81, -5.56, -4.74, -3.7, -2.8, -2.13, -1.38]) {
      let r = x < -7.4 ? 1.06 : x < -3 ? 1.31 : 0.94
      band('x', x, r, tin)
    }
    for (let s of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        box(j % 3 ? cool : ash, 0.48 * j - 6.96, 0.74 * s, 1.04, 0.42, 0.39, 0.103)
      }
      pipe(tin, 0.046, [
        [-7.56, 0.39 * s, 0.98],
        [-6.94, 0.43 * s, 1.3],
        [-3.7, 0.43 * s, 1.3],
        [-2.61, 0.38 * s, 0.88],
        [-0.71, 0.27 * s, 1.05],
      ])
      array(-2.8, 1.55 * s, -0.3, 0, s, 5.62, 2.94, 2, 14)
    }
    cyl(Fe, 0, 0, 1.07, 0.72, 0.4, 'z', 32)
    ring(alloy, 0, 0, 1.31, 0.59, 0.084, 'z')
    cyl(seal, 0, 0, 1.3, 0.47, 0.06, 'z', 32)
    cyl(ash, 0, 0, 1.35, 0.318, 0.038, 'z')
    for (let s of [-1, 1]) {
      const body = (p, q, r, m) => tube('y', p * s, q * s, r, m)
      body(1.05, 1.52, 0.73, Fe)
      body(1.42, 5.61, 1.19, blanket)
      body(5.6, 7.51, s < 0 ? 0.91 : 1.05, s < 0 ? cool : tin)
      body(7.46, 8.85, 0.72, white)
      body(8.76, 9.7, 0.38, Fe)
      body(9.57, 9.89, 0.45, cool)
      for (let p of [1.51, 1.79, 3.42, 5.27, 5.55, 6.24, 7.39, 7.88, 8.69]) {
        band('y', p * s, p < 5.6 ? 1.21 : p < 7.4 ? (s < 0 ? 0.94 : 1.08) : 0.75, alloy, 0.068)
      }
      for (let j = 0; j < 5; j++) {
        let y = (2.16 + 0.63 * j) * s
        box(j % 2 ? cool : ash, -0.91, y, 0.812, 0.32, 0.52, 0.17)
        box(cool, 0.6, y, 1.03, 0.46, 0.55, 0.09)
        box(white, 0.6, y, 1.096, 0.38, 0.43, 0.06)
        box(1 === j ? oxide : Fe, -0.12, y, 1.189, 0.21, 0.144, 0.045)
      }
      for (let side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          let y = s * (5.82 + 0.51 * j)
          hull(ash, 0.86 * side, y, 0.68, 0.59, 0.43, 0.3, 0.035)
          box((j + (s < 0 ? 1 : 0)) % 2 ? alloy : seal, 0.86 * side, y, 0.854, 0.41, 0.271, 0.07)
        }
        tube('x', 0, 2.38 * side, 0.11, chrome, 0, 9.66 * s)
        array(2.46 * side, 9.66 * s, 0, side, 0, 11.72, 3.23, 2, 24)
      }
      cyl(ash, 0, 7.68 * s, 0.74, 0.37, 0.37, 'z', 24)
      ring(tin, 0, 7.68 * s, 0.94, 0.32, 0.041, 'z')
    }
    tube('x', -8.65, -7.89, 0.57, alloy)
    tube('x', -12.42, -8.57, 0.86, cool)
    tube('x', -12.71, -12.32, 0.79, white)
    tube('x', 1.01, 1.52, 0.61, Fe)
    tube('x', 1.41, 2.74, 0.7, white)
    oval(tin, 3.12, 0, 0, 0.74, 0.65, 0.65)
    tube('x', 3.65, 5.47, 0.69, blanket)
    for (let x of [-12.5, -12.16, -11.47, -8.68, 1.56, 2.54, 3.78, 4.66, 5.32]) {
      band('x', x, x < 0 ? 0.88 : 0.715, alloy, 0.08)
    }
    for (let s of [-1, 1]) {
      array(-11.78, 1.13 * s, 0, 0, s, 2.83, 1.62, 1, 6)
      array(4.4, 1.1 * s, 0, 0, s, 3.18, 1.05, 1, 7)
    }
    for (let [p, q] of [
      [
        [-5.8, -0.4, 1.44],
        [-3.42, -1.14, 1.91],
      ],
      [
        [-3.42, -1.14, 1.91],
        [-0.51, -3.67, 1.66],
      ],
      [
        [-0.51, -3.67, 1.66],
        [-0.47, -4.37, 1.43],
      ],
    ]) {
      link(white, p, q, 0.113)
      oval(Fe, ...p, 0.17, 0.17, 0.17)
    }
    for (let i = 0; i < 6; i++) {
      box(glass, 0.38 * i - 6.87, 0.21, 1.28, 0.22, 0.28, 0.053)
    }
  })
  station.traverse((o) => {
    o.castShadow = !1
    o.receiveShadow = !1
  })
  station.visible = !1
  return station
}
