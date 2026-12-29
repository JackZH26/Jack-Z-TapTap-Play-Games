import * as T from './three.js'

import {
  assembly,
  pi,
  Fe,
  alloy,
  chrome,
  carbon,
  oxide,
  gold,
  navy,
  glass,
  copper,
  seal,
  orange,
  work,
  beacon,
  ash,
} from './foundry.js'

export const white = [0xe8ebe6, 0.46, 0.17, 0.38],
  tin = [0xbac4c7, 0.31, 0.73, 0.49],
  olive = [0x839189, 0.46, 0.42, 0.85],
  dark = [0x303236, 0.5, 0.56, 0.8],
  foil = [0xf6b749, 0.34, 0.72, 0.89],
  bronze = [0xa46b50, 0.32, 0.8, 0.86]

export function round(n, fn, off = 0) {
  for (let i = 0; i < n; i++) {
    let a = (2 * pi * i) / n + off
    fn(Math.sin(a), Math.cos(a), a, i)
  }
}

export function bell(b, x, y, z, r, detail = !1) {
  const { cyl, ring, turn, pipe, studs, oval, link, box } = b
  let skin = [
    [1, 0],
    [0.98, 0.13],
    [0.89, 0.51],
    [0.73, 0.96],
    [0.47, 1.48],
    [0.385, 1.62],
    [0.37, 1.74],
    [0.45, 1.96],
    [0.46, 2.32],
  ]
  const shell = (p) => p.map(([u, v]) => [u * r, v * r])
  turn(bronze, x, y, z, shell(skin), detail ? 80 : 20)
  turn(dark, x, y, z, shell(skin.map(([u, v]) => [u - 0.045, v]).reverse()), detail ? 80 : 20)
  cyl(seal, x, y + 1.75 * r, z, 0.36 * r, 0.02 * r)
  ring(alloy, x, y, z, 0.98 * r, 0.035 * r, 'y', detail ? 80 : 20)
  for (let [h, w] of [
    [0.15, 0.98],
    [0.52, 0.88],
    [1.5, 0.46],
    [1.98, 0.45],
    [2.3, 0.47],
  ]) {
    ring(Fe, x, y + h * r, z, w * r, 0.031 * r)
  }
  if (detail) {
    round(68, (u, v) =>
      pipe(
        copper,
        0.008 * r,
        skin.slice(0, 7).map(([w, h]) => [x + u * w * r, y + h * r, z + v * w * r]),
        9,
      ),
    )
    for (let [h, w] of [
      [0.07, 1],
      [0.35, 0.94],
      [0.85, 0.78],
      [1.12, 0.66],
      [1.39, 0.52],
      [1.83, 0.42],
      [2.03, 0.47],
      [2.25, 0.47],
    ]) {
      ring(tin, x, y + h * r, z, w * r, 0.019 * r, 'y', 64)
    }
    cyl(Fe, x, y + 2.39 * r, z, 0.54 * r, 0.16 * r, 'y', 48)
    cyl(Fe, x, y + 2.61 * r, z, 0.36 * r, 0.38 * r, 'y', 32)
    cyl(tin, x, y + 2.78 * r, z, 0.545 * r, 0.14 * r, 'y', 48)
    ring(copper, x, y + 2.59 * r, z, 0.365 * r, 0.052 * r)
    round(12, (u, v) =>
      link(
        ash,
        [x + u * r * 0.37, y + 2.37 * r, z + v * r * 0.37],
        [x + u * r * 0.58, y + 2.84 * r, z + v * r * 0.58],
        0.039 * r,
      ),
    )
    studs(x, y + 2.49 * r, z, 0.49 * r, 24, 0.032 * r, 'y')
    round(6, (u, v, a, i) => {
      let pt = (f, h, d = 0) => [x + r * (f * u + d * v), y + h * r, z + r * (f * v - d * u)]
      pipe(
        i % 3 ? alloy : bronze,
        0.052 * r,
        [pt(0.45, 1.24), pt(0.69, 1.41), pt(0.75, 1.96), pt(0.84, 2.45), pt(0.5, 2.68)],
        20,
      )
      for (let h of [1.5, 1.92, 2.13, 2.31]) {
        cyl(i % 2 ? Fe : tin, ...pt(0.74 + 0.15 * (h - 1.81), h), 0.083 * r, 0.061 * r)
      }
      if (i % 2 === 0) {
        cyl(tin, ...pt(0.87, 2.16), 0.185 * r, 0.53 * r, 'y', 32)
        oval(Fe, ...pt(0.87, 2.43), 0.18 * r, 0.16 * r, 0.18 * r)
        for (let h of [1.94, 2.04, 2.36]) {
          ring(copper, ...pt(0.87, h), 0.18 * r, 0.022 * r)
        }
        link(Fe, pt(0.68, 1.08), pt(1, 2.86), 0.039 * r)
        link(alloy, pt(0.68, 1.08), pt(0.85, 1.85), 0.062 * r)
      }
      box(dark, ...pt(0.44, 2.64), 0.18 * r, 0.44 * r, 0.14 * r, 0, a)
    })
  }
}

export function drum(b, x, y, z, r, h, mat, detail = !1) {
  const { cyl, ring, oval, pipe, studs, box } = b
  cyl(mat, x, y, z, r, h, 'y', 64)
  for (let k of [-1, 1]) {
    const Y = y + k * h * 0.5
    oval(tin, x, Y, z, 0.995 * r, 0.49 * r, 0.995 * r)
    ring(Fe, x, Y, z, r, 0.028 * r, 'y', 64)
    cyl(Fe, x, Y + k * r * 0.5, z, 0.24 * r, 0.08 * r)
    if (detail) {
      studs(x, Y + k * r * 0.55, z, 0.192 * r, 12, 0.023 * r, 'y')
      round(24, (u, v, a) => box(Fe, x + u * r, Y, z + v * r, 0.044 * r, 0.17 * r, 0.036 * r, 0, a))
    }
  }
  for (let j = -2; j <= 2; j++) {
    ring(tin, x, y + (h * j) / 6, z, r, 0.007 * r, 'y', 64)
  }
  detail &&
    round(
      4,
      (u, v, a, i) => {
        const pt = (w, f) => [x + w * u * r, y + h * f, z + w * v * r]
        pipe(
          i % 2 ? bronze : chrome,
          0.029 * r,
          [pt(0.76, -0.55), pt(1.05, -0.49), pt(1.052, -0.18), pt(1.052, 0.32), pt(1.052, 0.46), pt(0.81, 0.54)],
          32,
        )
        for (let k = -2; k < 3; k++) {
          box(Fe, ...pt(1.04, k / 5), 0.133 * r, 0.046 * r, 0.08 * r, 0, a)
        }
        box(dark, ...pt(1, 0.12), 0.33 * r, 0.48 * r, 0.04 * r, 0, a)
        box(orange, ...pt(1.03, 0.24), 0.29 * r, 0.042 * r, 0.016 * r, 0, a)
        for (let k = 0; k < 6; k++) {
          box(tin, ...pt(1.03, 0.16 - 0.018 * k), 0.23 * r, 0.009 * r, 0.015 * r, 0, a)
        }
      },
      0.35,
    )
}

export function moduleModel(slot, i) {
  return assembly((b) => {
    let { cyl, ring, link, turn, studs, box } = b
    if (0 === slot) {
      let n = [1, 2, 4, 7][i],
        r = [1, 0.72, 0.55, 0.4][i]
      cyl(Fe, 0, 1, 0, 1.36, 0.18, 'y', 64)
      ring(alloy, 0, 1.09, 0, 1.34, 0.045, 'y', 64)
      studs(0, 1.11, 0, 1.21, 42, 0.047, 'y')
      round(12, (u, v, a) => {
        box(carbon, 0.93 * u, 1.25, 0.93 * v, 0.086, 0.3, 0.65, 0, a)
        link(tin, [0.55 * u, 1.5, 0.55 * v], [1.2 * u, 1.15, 1.2 * v], 0.04)
      })
      ring(copper, 0, 1.47, 0, 0.7, 0.1)
      round(
        7 === n ? 6 : n,
        (u, v) => bell(b, 1 === n ? 0 : 0.84 * u, 1 - 2.85 * r, 1 === n ? 0 : 0.84 * v, r, !0),
        pi / 4,
      )
      7 === n && bell(b, 0, 1 - 2.85 * r, 0, r, !0)
    } else if (1 === slot) {
      drum(b, 0, 0, 0, 1, 1.7 + 0.61 * i, i > 1 ? bronze : white, !0)
    } else if (2 === slot) {
      ring(Fe, 0, 0, 0, 1, 0.18)
      ring(tin, 0, 0.16, 0, 1.05, 0.044)
      round(4, (u, v, a) => box(ash, u, 0, v, 0.26, 0.49, 0.55, 0, a))
      i &&
        round(2 * i, (u, v) => {
          drum(b, 1.52 * u, 0.15, 1.52 * v, 0.48, 2.6, white, !0)
          bell(b, 1.52 * u, -2.08, 1.52 * v, 0.34)
        })
    } else if (3 === slot) {
      let h = 1.15 + 0.46 * i
      drum(b, 0, 0.6, 0, 1, h, foil, !0)
      bell(b, 0, -h / 2 - 1.22, 0, 0.58, !0)
      round(8, (u, v) => link(Fe, [u, -h / 2 + 0.6, v], [0.44 * u, -h / 2 + 0.18, 0.44 * v], 0.044))
    } else {
      ring(Fe, 0, -1.35, 0, 0.96, 0.14)
      studs(0, -1.2, 0, 0.93, 28, 0.041, 'y')
      if (i) {
        for (let k of [-1, 1]) {
          let p = [
            [1, -1.28],
            [1, 0.45],
            [0.91, 0.94],
            [0.65, 1.5],
            [0.31, 1.92],
            [0.015, 2.08],
          ]
          turn(white, 0.25 * k, 0, 0, p, 48, k > 0 ? 0 : pi, pi)
          turn(
            2 === i ? foil : carbon,
            0.25 * k,
            0,
            0,
            p.map(([r, y]) => [0.96 * r, y]).reverse(),
            48,
            k > 0 ? 0 : pi,
            pi,
          )
          for (let f of [-1, 1]) {
            for (let j = 1; j < p.length; j++) {
              link(tin, [0.25 * k, p[j - 1][1], p[j - 1][0] * f], [0.25 * k, p[j][1], p[j][0] * f], 0.026)
            }
          }
          for (let n = 0; n < 10; n++) {
            box(Fe, 0.25 * k, 0.162 * n - 1.1, 0.99, 0.077, 0.084, 0.071)
          }
        }
      }
    }
  })
}

function changE(b, sampling) {
  const { box, hull, oval, cyl, link, studs, ring, pipe, prism } = b
  const black = [0x2d2c27, 0.68, 0.24, 0.8],
    blanket = [0xc88d37, 0.49, 0.55, 0.96]
  cyl(black, 0, -0.46, 0, 1.08, 0.13, 'y', 8)
  cyl(foil, 0, -0.04, 0, 1.05, 0.75, 'y', 8)
  cyl(tin, 0, 0.37, 0, 1.08, 0.07, 'y', 8)
  round(
    8,
    (u, v, a, i) => {
      const pt = (w, h, k = 0) => [w * u + k * v, h, w * v - k * u]
      hull(i % 2 ? blanket : gold, ...pt(0.989, -0.03), 0.696, 0.641, 0.14, 0.027, 0, a)
      for (let j = -3; j <= 3; j++) {
        box(j % 3 ? foil : blanket, ...pt(1.067, -0.038, 0.092 * j), 0.089, 0.58, 0.021, 0.03 * j, a, 0.016 * j)
      }
      for (let y of [-0.326, 0.272]) {
        box(tin, ...pt(1.089, y), 0.73, 0.022, 0.035, 0, a)
      }
      for (let j of [-1, 1]) {
        link(copper, pt(1.1, -0.36, 0.31 * j), pt(1.1, 0.31, 0.31 * j), 0.021)
      }
      pipe(black, 0.016, [
        pt(1.098, 0.23, -0.32),
        pt(1.12, 0.15, -0.12),
        pt(1.12, 0.193, 0.08),
        pt(1.1, 0.218, 0.33),
      ])
      box(black, ...pt(1.119, -0.12), 0.246, 0.136, 0.052, 0, a)
      box(tin, ...pt(1.15, -0.119), 0.185, 0.092, 0.018, 0, a)
    },
    pi / 8,
  )
  round(
    4,
    (u, v, a, i) => {
      const pt = (w, h, k = 0) => [w * u + k * v, h, w * v - k * u]
      let foot = pt(1.84, -1.35)
      link(Fe, pt(0.9, 0.26), foot, 0.064)
      link(tin, pt(0.9, 0.26), pt(1.47, -0.71), 0.087)
      link(gold, pt(1.47, -0.71), pt(1.58, -0.9), 0.082)
      for (let k of [-1, 1]) {
        link(tin, pt(0.84, -0.36, 0.49 * k), pt(1.599, -0.95), 0.038)
        link(Fe, pt(0.84, -0.36, 0.49 * k), pt(1.11, -0.57, 0.308 * k), 0.067)
        oval(black, ...pt(0.84, -0.36, 0.49 * k), 0.092, 0.092, 0.092)
      }
      cyl(foil, ...foot, 0.227, 0.082, 'y', 24, 0.57)
      ring(tin, ...foot, 0.221, 0.018)
      oval(Fe, ...pt(1.08, -0.052), 0.14, 0.108, 0.138)
      cyl(black, ...pt(0.94, -0.48, 0.31), 0.116, 0.19, 'y', 14, 0.46)
    },
    pi / 4,
  )
  if (sampling) {
    cyl(Fe, 0, 0.477, 0, 0.704, 0.16, 'y', 16)
    cyl(foil, 0, 0.782, 0, 0.659, 0.58, 'y', 8)
    round(
      8,
      (u, v, a, i) => {
        box(i % 2 ? white : foil, 0.639 * u, 0.79, 0.639 * v, 0.42, 0.482, 0.108, 0, a)
        link(Fe, [0.61 * u, 0.43, 0.61 * v], [0.49 * u, 1.15, 0.49 * v], 0.028)
      },
      pi / 8,
    )
    ring(tin, 0, 1.09, 0, 0.607, 0.026)
    cyl(Fe, 0, 1.14, 0, 0.42, 0.136, 'y', 24)
    studs(0, 1.22, 0, 0.38, 18, 0.022, 'y')
    cyl(white, 0, 1.32, 0, 0.32, 0.27, 'y', 32, 0.68)
    drum(b, 0, -0.95, 0, 0.76, 0.65, white, !0)
    wings(b, 0, -1, 0, 2.51, 0.84)
  } else {
    wings(b, 0, 0.16, 0, 1.86, 0.95)
    hull(foil, 0, 0.63, 0, 0.91, 0.41, 0.73)
    for (let i = -1; i <= 1; i++) {
      for (let k of [-1, 1]) {
        cyl(carbon, 0.316 * i, 0.534, 0.417 * k, 0.15, 0.151, 'z', 24)
        cyl(tin, 0.316 * i, 0.534, 0.502 * k, 0.084, 0.03, 'z', 14)
      }
    }
    box(navy, 0, 0.862, 0, 1.04, 0.033, 0.66)
    for (let k = 0; k < 9; k++) {
      box(ash, 0.116 * k - 0.47, 0.885, 0, 0.011, 0.008, 0.65)
    }
  }
  link(alloy, [-0.7, 0.34, 0.27], [-0.7, 1.36, 0.27], 0.039)
  hull(tin, -0.7, 1.4, 0.27, 0.32, 0.173, 0.169)
  for (let x of [-0.79, -0.61]) {
    cyl(glass, x, 1.4, 0.386, 0.053, 0.095, 'z')
  }
  pipe(Fe, 0.027, [
    [0.44, 0.39, 0.51],
    [0.78, 0.74, 0.42],
    [0.845, 0.89, 0.57],
    [0.82, 1.07, 0.696],
  ])
  oval(white, 0.82, 1.12, 0.696, 0.24, 0.077, 0.24)
}

function wings(b, x, y, z, span = 2, w = 0.78) {
  if (b.hinges) {
    b.hinges.push({
      x,
      y,
      z,
      span,
      w,
    })
    return
  }
  const { box, link } = b
  for (let s of [-1, 1]) {
    link(alloy, [x, y, z], [x + s * (span + 0.5), y, z], 0.033)
    for (let j = 0; j < 3; j++) {
      let t = x + s * (0.62 + (span * (j + 0.5)) / 3)
      box(Fe, t, y, z, span / 3 - 0.025, w, 0.048)
      box([0x1b3664, 0.28, 0.56, 0.24], t, y, z + 0.03, span / 3 - 0.06, w - 0.03, 0.017)
      for (let k = -4; k < 5; k++) {
        box(k % 3 ? navy : tin, t, y + (k * w) / 10, z + 0.042, span / 3 - 0.06, 0.008, 0.008)
      }
      for (let k = -1; k < 2; k++) {
        box(tin, t + (k * span) / 12, y, z + 0.043, 0.006, w, 0.01)
      }
    }
  }
}

export function payload(id, number, folded = !1) {
  const hinges = []
  const model = assembly((b) => {
    folded && ['shen', 'soyuz', 'cargo', 'lab', 'panel', 'hubble', 'probe'].includes(id) && (b.hinges = hinges)
    let { oval, link, box, cyl, ring, pipe, hull, studs, turn } = b
    if ('land' === id && [74, 85, 91, 99].includes(number)) {
      changE(b, 91 === number || 99 === number)
    } else if (['ball', 'balloon', 'tel', 'dfh'].includes(id)) {
      'dfh' === id
        ? (cyl(tin, 0, 0, 0, 1, 1.14, 'y', 10),
          cyl(tin, 0, 0.8, 0, 1, 0.48, 'y', 10, 0.52),
          cyl(tin, 0, -0.8, 0, 0.52, 0.48, 'y', 10, 1 / 0.52))
        : oval('tel' === id ? navy : chrome, 0, 0, 0, 1, 1, 1)
      if ('balloon' === id) {
        return
      }
      for (let y of [-0.04, 0, 0.04]) {
        ring(y ? tin : Fe, 0, y, 0, 1, 0.014, 'y', 72)
      }
      round(36, (u, v) => cyl(tin, 1.005 * u, 0.006, 1.005 * v, 0.016, 0.07))
      if ('tel' === id) {
        for (let j = -4; j < 5; j++) {
          ring(tin, 0, 0.195 * j, 0, Math.sqrt(1 - (0.195 * j) ** 2), 0.02)
        }
        return
      }
      let n = 4 === number ? 6 : 4
      round(
        n,
        (u, v, a, i) => {
          let point = (t) =>
            6 === n ? [u * t, 0, v * t] : [u * (0.66 + 0.34 * t), -0.1 - t, v * (0.66 + 0.34 * t)]
          link(Fe, point(0.45), point(0.93), 0.064)
          link(chrome, point(0.84), point(1.12), 0.046)
          link(tin, point(1), point(6 === n ? 2.3 : i % 2 ? 4.45 : 3.92), 0.018)
          link(copper, point(0.95), point(1.04), 0.053)
        },
        0.72,
      )
      cyl(Fe, 0, 1, 0, 0.126, 0.026)
      studs(0, 1.017, 0, 0.095, 8, 0.011, 'y')
    } else if (['shen', 'soyuz', 'lab', 'cargo', 'panel'].includes(id)) {
      let station = 'lab' === id || 'cargo' === id,
        bus = 'panel' === id
      if (bus) {
        hull(foil, 0, 0, 0, 1.2, 1.35, 0.94)
      } else {
        drum(b, 0, -0.7, 0, 0.56, station ? 2.3 : 1.08, station ? white : olive, !0)
        if (station) {
          drum(b, 0, 1, 0, 0.43, 1, white)
          wings(b, 0, -1.13, 0, 2.6, 1)
        } else {
          cyl(dark, 0, 0.18, 0, 0.59, 0.74, 'y', 48, 0.69)
          oval(olive, 0, 0.95, 0, 0.48, 0.58, 0.48)
          cyl(olive, 0, 0.94, 0, 0.48, 0.64, 'y', 48)
          wings(b, 0, -0.72, 0, 1.68, 0.66)
          'shen' === id && number < 70 && wings(b, 0, 1, 0, 1.15, 0.46)
        }
        cyl(Fe, 0, 1.58, 0, 0.29, 0.23)
        ring(tin, 0, 1.7, 0, 0.25, 0.046)
        for (let y of [0.18, 1]) {
          cyl(glass, 0.03, y, 0.48, 0.13, 0.12, 'z')
          ring(alloy, 0.03, y, 0.55, 0.135, 0.02, 'z')
        }
      }
      bus && wings(b, 0, 0, 0, 2)
    } else if ('webb' === id) {
      for (let j = 0; j < 5; j++) {
        oval(tin, 0, 0.046 * j - 1.17, 0, 1.9, 0.066, 1)
      }
      for (let i = -2; i <= 2; i++) {
        for (let j = -2; j <= 2; j++) {
          Math.abs(i + j) <= 2 &&
            (i || j) &&
            cyl(foil, 0.48 * (i + j / 2), 0.2 + 0.419 * j, 0, 0.275, 0.16, 'z', 6)
        }
      }
      for (let x of [-1, 1]) {
        link(Fe, [x, -0.48, 0], [0, 0.2, 1.42], 0.021)
      }
      link(Fe, [0, 1.22, 0], [0, 0.2, 1.42], 0.021)
      cyl(Fe, 0, 0.2, 1.42, 0.16, 0.08, 'z')
    } else if ('hubble' === id || 'rod' === id || 'drum' === id) {
      let r = 'rod' === id ? 0.28 : 0.64
      drum(b, 0, 0, 0, r, 'drum' === id ? 0.8 : 2.48, tin, !0)
      if ('hubble' === id) {
        wings(b, 0, -0.4, 0, 1.48, 0.92)
        cyl(Fe, 0, 1.5, 0, 0.64, 0.62)
        cyl(seal, 0, 1.82, 0, 0.56, 0.05)
      }
      'rod' === id && round(4, (u, v) => link(tin, [0, 0.5, 0], [1.28 * u, 0.81, 1.28 * v], 0.024))
    } else if ('probe' === id || 'voyager' === id) {
      'probe' === id && wings(b, 0, -0.58, 0, 1.7)
      drum(b, 0, -0.47, 0, 0.64, 0.6, foil, !0)
      let dish = [
        [0.02, 0],
        [0.38, 0.018],
        [0.74, 0.07],
        [1.16, 0.2],
        [1.43, 0.32],
      ]
      turn(white, 0, 0, 0, dish)
      turn(white, 0, 0, 0, dish.reverse())
      ring(tin, 0, 0.32, 0, 1.43, 0.028)
      round(3, (u, v) => link(Fe, [0.9 * u, 0.13, 0.9 * v], [0, 0.95, 0], 0.019))
      cyl(white, 0, 0.95, 0, 0.13, 0.29)
      if ('voyager' === id) {
        link(Fe, [0, -0.48, 0], [2.85, -0.43, 0], 0.03)
        hull(foil, 2.65, -0.4, 0, 0.42, 0.36, 0.3)
      }
    } else if ('land' === id || 'rover' === id || 'car' === id) {
      hull('car' === id ? oxide : foil, 0, 0, 0, 1.94, 0.68, 1.36, 0.17)
      for (let s of [-1, 1]) {
        for (let t of [-1, 1]) {
          if ('land' === id) {
            link(tin, [0.69 * s, 0.22, 0.5 * t], [1.21 * s, -1, 1.21 * t], 0.047)
            link(Fe, [0.9 * s, -0.32, 0.33 * t], [1.21 * s, -1, 1.21 * t], 0.033)
            cyl(foil, 1.21 * s, -1, 1.21 * t, 0.24, 0.065)
          } else {
            cyl(carbon, 0.68 * s, -0.36, 0.77 * t, 0.32, 0.27, 'z', 32)
          }
        }
      }
      if ('car' === id) {
        hull(glass, 0, 0.42, 0, 0.98, 0.45, 1.1, 0.16)
      } else {
        link(tin, [0, 0.31, 0], [0, 1.08, 0], 0.05)
        box(white, 0, 1, 0, 0.55, 0.24, 0.28)
        cyl(glass, 0, 1, 0.14, 0.103, 0.12, 'z')
        wings(b, 0, 0.3, 0, 1.2)
      }
    } else if ('star' === id || 'shuttle' === id) {
      ship(b, 'star' === id)
    } else if ('vostok' === id) {
      oval(olive, 0, 0.5, 0, 1, 1, 1)
      cyl(Fe, 0, -0.83, 0, 0.85, 0.83, 'y', 40, 1.2)
      cyl(glass, 0, 0.5, 0.96, 0.29, 0.09, 'z')
      ring(tin, 0, 0.5, 1.02, 0.31, 0.046, 'z')
    } else if ('stack' === id) {
      for (let j = -3; j <= 3; j++) {
        cyl(Fe, 0, 0.34 * j, 0, 0.8, 0.3, 'y', 8)
      }
    } else {
      drum(b, 0, -0.63, 0, 0.78, 0.97, 'apollo' === id ? tin : dark, !0)
      cyl('mercury' === id ? dark : white, 0, 0.66, 0, 0.84, 1.32, 'y', 48, 'cone' === id ? 0.05 : 0.29)
      ring(Fe, 0, 0.02, 0, 0.84, 0.048)
      cyl(Fe, 0, 1.36, 0, 0.23, 0.19)
      for (let k of [-1, 1]) {
        box(glass, 0.23 * k, 0.66, 0.47, 0.2, 0.2, 0.16, -0.36)
      }
      'dragon' === id && wings(b, 0, -0.62, 0, 0.95)
    }
  })
  if (hinges.length) {
    let panels = []
    for (let { x, y, z, span, w } of hinges) {
      for (let sign of [-1, 1]) {
        const row = []
        let pivot = model
        for (let i = 0; i < 3; i++) {
          const arm = assembly(({ box, cyl, link }) => {
            box(Fe, (sign * span) / 6, 0, 0, span / 3 - 0.017, w, 0.047)
            for (let n of [-1, 1]) {
              box(
                [0x143575, 0.24, 0.55, 0.26],
                (sign * span) / 6,
                0,
                0.025 * n,
                span / 3 - 0.041,
                w - 0.04,
                0.014,
              )
              for (let k = -4; k < 5; k++) {
                box(
                  k % 3 ? navy : tin,
                  (sign * span) / 6,
                  (k * w) / 10,
                  0.034 * n,
                  span / 3 - 0.051,
                  0.009,
                  0.005,
                )
              }
              for (let k = -1; k < 2; k++) {
                box(tin, (sign * span) / 6 + (k * span) / 12, 0, 0.036 * n, 0.007, w, 0.005)
              }
            }
            cyl(tin, 0, 0, 0, 0.035, 0.98 * w)
          })
          arm.position.set(i ? (sign * span) / 3 : x + 0.619 * sign, i ? 0 : y, i ? 0 : z)
          pivot.add(arm)
          row.push(arm)
          pivot = arm
        }
        panels.push({
          row,
          sign,
          y,
        })
      }
    }
    model.userData.deploy = (f) => {
      for (let { row, sign, y } of panels) {
        const k = sign * (y > 0 ? -1 : 1) * (1 - f)
        row[0].rotation.z = 1.45 * k
        row[1].rotation.z = 2.95 * -k
        row[2].rotation.z = 2.95 * k
      }
    }
    model.userData.deploy(0)
  }
  return model
}

export function ship(b, star) {
  const { turn, cyl, prism, box, ring } = b
  let p = [
    [0.42, -1.85],
    [0.42, 0.71],
    [0.395, 1.08],
    [0.32, 1.46],
    [0.2, 1.77],
    [0.02, 2.03],
  ]
  turn(star ? tin : white, 0, 0, 0, p)
  turn(
    star ? [0x202329, 0.76, 0.17, 0.136] : carbon,
    0,
    0,
    0,
    p.map(([r, h]) => [1.009 * r, h]),
    56,
    star ? 2.84 : pi / 2,
    pi,
  )
  for (let s of [-1, 1]) {
    prism(
      star ? tin : white,
      [
        [0.3 * s, -1.72],
        [s * (star ? 0.81 : 1.69), -1.61],
        [s * (star ? 0.81 : 1.42), star ? -0.89 : -1.05],
        [0.34 * s, star ? -0.5 : 0.58],
      ],
      0,
      0.09,
    )
    star
      ? prism(
          s < 0 ? carbon : tin,
          [
            [0.35 * s, 0.74],
            [0.64 * s, 0.85],
            [0.64 * s, 1.19],
            [0.27 * s, 1.58],
          ],
          0,
          0.068,
        )
      : box(glass, 0.18 * s, 1.16, 0.34, 0.27, 0.17, 0.09)
  }
  for (let i = 0; i < 14; i++) {
    ring(Fe, 0, 0.18 * i - 1.78, 0, 0.42, 0.006)
  }
  cyl(Fe, 0, -1.83, 0, 0.41, 0.1)
  round(3, (u, v) => bell(b, 0.226 * u, -2.12, 0.226 * v, 0.139))
}
