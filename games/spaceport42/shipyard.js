import {
  assembly,
  sides,
  pi,
  Fe,
  carbon,
  alloy,
  chrome,
  seal,
  paint,
  ash,
  oxide,
  orange,
  hazard,
  navy,
  gold,
  glass,
  copper,
  work,
  ice,
  beacon,
} from './foundry.js'

export function gallery() {
  return assembly(({ arc, box, link, cyl }) => {
    const a = pi / 9
    arc(Fe, 101, -10.86, 5.7, 3.1, a)
    arc(ash, 101, -12.47, 6.17, 0.71, 0.984 * a)
    arc(carbon, 101, -13.49, 4.63, 1.37, a)
    arc(orange, 104.07, -11.69, 0.51, 0.32, 0.96 * a)
    arc(Fe, 109.73, -8.09, 1.54, 1.36, a)
    arc(alloy, 109.76, -7.12, 1.61, 0.47, a)
    arc(ice, 110.57, -8.21, 0.38, 0.21, 0.945 * a)
    for (let s of sides) {
      for (let j = 0; j < 4; j++) {
        const x = s * (4.38 * j + 2.19),
          z = 104 - x * x * 0.00475
        box(j % 2 ? ash : carbon, x, -10.36, z, 3.91, 1.89, 1.17, 0, x / 104)
        box(ice, x, -10.28, z + 0.67, 2 === j ? 2.95 : 1.78, 0.27, 0.23, 0, x / 104)
        link(Fe, [x, -6.04, z + 4], [x, -12.77, z], 0.61, 0.9)
        link(ash, [x, -7.83, z + 5.24], [x + 3.91 * s, -12.38, z - 0.3], 0.39, 0.51)
      }
      box(carbon, 9 * s, -6.23, 95.26, 5.91, 4, 5.24, 0, 0.094 * s)
      for (let i = 0; i < 3; i++) {
        cyl(i ? alloy : gold, s * (6.98 + 1.86 * i), -5.95, 93.88, 0.82, 7.29, 'z', 10)
      }
      link(ash, [9 * s, -5, 94], [2 * s, -11, 99], 0.47, 0.67)
      for (let j = 0; j < 3; j++) {
        let x = s * (6.61 + 1.22 * j)
        box(Fe, x, 3.35, 114.19, 0.93, 7.5, 3.88, -0.27, x / 114)
        box(j ? ash : oxide, x, 3.87, 115.49, 0.99, 6.82, 1.59, -0.27, x / 114)
        box(ice, x, 5.79, 115.86, 0.41, 0.29, 0.61)
      }
      box(carbon, 9.08 * s, 6.48, 105, 2.4, 1.91, 8.67)
      for (let i = 0; i < 5; i++) {
        box(alloy, 9.06 * s, 7.43, 101.85 + 1.58 * i, 2.62, 0.79, 0.89)
      }
      box(ash, 9.08 * s, 7.42, 99.72, 2.16, 4.92, 2.27)
      cyl(Fe, 9.08 * s, 11.33, 99.72, 0.42, 3.8, 'y', 8)
      cyl(beacon, 9.08 * s, 13.29, 99.72, 0.27, 0.52, 'y', 8)
      for (let j = 0; j < 2; j++) {
        const x = s * (4.29 + 9.07 * j),
          z = 101 - x * x * 0.0049
        cyl(j ? ash : Fe, x, 6.32, z, 0.59, 7.94, 'x', 8)
        cyl(ti, x, 6.32, z, 0.75, 4.8, 'x', 8)
        box(Fe, x, 5.78, z, 7.86, 0.34, 2.01)
      }
    }
  })
}

const ti = [0x8f999b, 0.34, 0.69, 0.87]

export function orbitalLabs() {
  return assembly(({ box, cyl, link }) => {
    for (let s of sides) {
      const x = 2.57 * s
      cyl(Fe, x, -2.51, 48, 2.79, 29, 'z', 12)
      for (let i = 0; i < 3; i++) {
        cyl(paint, x, -2.51, 39.3 + 8.5 * i, 2.89, 7.33, 'z', 12)
        cyl(1 === i ? oxide : alloy, x, -2.51, 36.58 + 8.5 * i, 2.98, 1.05, 'z', 12)
        box(carbon, x, 0.3, 39.3 + 8.5 * i, 2.42, 0.67, 6.24)
        box(ti, x, 0.71, 39.3 + 8.5 * i, 1.81, 0.24, 5.33)
        for (let k = 0; k < 3; k++) {
          box(1 === i ? work : ice, x, 0.86, 37.4 + 8.5 * i + 1.89 * k, 0.91, 0.09, 0.39)
        }
      }
      link(ash, [x, -2, 54], [19.1 * s, -1, 63.83], 0.51, 0.66)
      for (let i = 0; i < 4; i++) {
        const z = 41 + 4.56 * i
        box(Fe, 9.52 * s, -0.23, z, 11.62, 0.57, 4.11, -0.14)
        box([0x39465c, 0.46, 0.49, 0.5], 9.52 * s, 0.13, z, 11.19, 0.22, 3.87, -0.14)
        for (let k = 0; k < 5; k++) {
          box(2 === k ? gold : ti, s * (4.07 + 2.72 * k), 0.3, z, 0.13, 0.17, 4.08, -0.14)
        }
      }
      link(alloy, [x, 0, 61], [6 * s, 4, 65], 0.76)
      link(ti, [x, -3, 38], [0.73 * x, -10, 17], 0.94)
    }
    cyl(Fe, 0, -1.39, 32, 5.12, 5, 'z', 12)
    cyl(ash, 0, -1.39, 29.51, 3.94, 1.99, 'z', 12)
    cyl(ice, 0, -1.39, 28.48, 2.28, 0.26, 'z', 12)
    cyl(ash, 0, 3.42, 32, 2.59, 2.94, 'y', 12)
    cyl(carbon, 0, 6.21, 32, 0.46, 2.62, 'y', 8)
    cyl(orange, 0, 7.83, 32, 0.94, 0.71, 'y', 8)
  })
}

export function crown() {
  return assembly(({ box, link, cyl }) => {
    box(Fe, 0, 10.62, 22, 5.36, 10.68, 4.32)
    box(ash, 0, 14.39, 22.52, 4.84, 2.59, 5.64)
    box(carbon, 0, 12, 24.33, 4.56, 1.24, 0.83)
    box(work, 0, 12, 24.81, 3.27, 0.41, 0.39)
    for (let s of sides) {
      const x = 3.86 * s
      link(ti, [x, 6, 21], [x, 27.92, 13], 0.99, 1.45)
      link(alloy, [x, 7, 22], [x, 31, 12], 0.29)
      link(ash, [x, 28, 13], [x, 42, 10.5], 0.49, 0.71)
      cyl(Fe, x, 5.62, 19, 2.44, 25.37, 'y', 10)
      cyl(paint, x, 4.3, 19, 2.57, 11.27, 'y', 10)
      cyl(copper, x, 10.61, 19, 2.69, 1.19, 'y', 10)
      cyl(alloy, 1.82 * s, 18.83, 22, 0.34, 7.69, 'y', 8)
      cyl(ice, 1.82 * s, 22.84, 22, 0.42, 0.63, 'y', 8)
      box(ash, 1.61 * s, 33.42, 10.33, 1.64, 14.96, 2.28)
      for (let k = 0; k < 5; k++) {
        box(Fe, 1.61 * s, 28.81 + 2.07 * k, 11.54, 1.38, 1.16, 0.47)
      }
      link(alloy, [1.61 * s, 41, 10.3], [1.61 * s, 49, 9.27], 0.22)
      link(ti, [1.61 * s, 49, 9.27], [1.61 * s, 52, 6.66], 0.22)
    }
    cyl(ti, 0, 54.27, 9.42, 0.24, 14.27, 'y', 8)
    cyl(beacon, 0, 61.74, 9.42, 0.34, 0.48, 'y', 8)
    box(carbon, 0, 45.73, 10.51, 2.32, 2.88, 1.35)
    for (let j = 0; j < 4; j++) {
      box(ti, 0, 44.69 + 0.67 * j, 11.29, 2.33, 0.38, 0.46)
    }
  })
}

export function anchor() {
  return assembly(({ box, cyl, link, pipe, hull }) => {
    for (let s of sides) {
      const x = 6.885 * s
      box(Fe, x, 10.59, -7.41, 1.28, 1.17, 23.7)
      box(ash, x, 11.19, -7.41, 1.53, 0.24, 23.71)
      box(ti, x, 10.01, -7.41, 1.56, 0.28, 23.83)
      box(seal, 6.185 * s, 10.59, -7.41, 0.21, 0.69, 23.55)
      box(alloy, 6.058 * s, 10.57, -7.41, 0.21, 0.26, 23.55)
      cyl(copper, 6.76 * s, 11.47, -7.41, 0.139, 23.4, 'z', 10)
      for (let j = 0; j < 10; j++) {
        let z = 3.36 - 2.27 * j
        box(Fe, x, 10.64, z, 1.77, 1.79, 0.21)
        box(j % 3 ? work : beacon, x, 9.81, z - 0.91, 0.97, 0.13, 0.57)
      }
      for (let a of sides) {
        const z = 3.061 * a
        hull(ash, x, 9.46, z, 1.39, 1.11, 1.39, 0.083)
        box(oxide, x, 9.52, z, 1.429, 0.39, 1.43)
        box(Fe, x, 8.88, z, 1.17, 0.29, 1.16)
        box(carbon, x, 8.6, z, 0.98, 0.34, 0.68)
        box(work, x, 9.56, z + 0.754, 0.79, 0.17, 0.139)
        link(Fe, [x, 10.61, z], [9.81 * s, 9.49, 0.76 * z], 0.66, 0.79)
        link(ash, [x, 10.03, z], [9.81 * s, 6.61, 0.76 * z], 0.32, 0.42)
        for (let m of sides) {
          cyl(alloy, x + 0.51 * m, 9.41, z + 0.738, 0.101, 0.15, 'z', 6)
        }
      }
      for (let j = 0; j < 3; j++) {
        let y = 0.38 + 0.41 * j
        cyl(j ? alloy : copper, 3.02 * s, y, -5.57, 0.112, 5.8, 'x', 10)
        for (let i = 0; i < 4; i++) {
          cyl(Fe, (0.64 + 1.58 * i) * s, y, -5.57, 0.162, 0.16, 'x', 8)
        }
      }
      for (let i = 0; i < 8; i++) {
        let x = (0.45 + 0.752 * i) * s
        box(i % 2 ? hazard : seal, x, 1.85, -5.53, 0.74, 0.58, 0.23, 0, 0, 0.262)
        box(ti, x, -1.43, -5.56, 0.68, 1.68, 0.41)
        i % 3 === 0 && box(ice, x, 0.01, -5.34, 0.69, 0.11, 0.15)
      }
      box(Fe, 3 * s, 1.41, -5.42, 6.07, 0.214, 0.52)
      for (let j = 0; j < 3; j++) {
        pipe(j ? carbon : copper, 0.086, [
          [7.76 * s, 8.5, -5.8],
          [7.82 * s, 9.51, -5.06],
          [8.65 * s, 9.77, -4.92],
          [9.21 * s, 10.45, -4.22 - 0.22 * j],
        ])
      }
      for (let i = 0; i < 7; i++) {
        const x = s * (0.41 + 1.407 * i)
        box(Fe, x, 14.66, -19.11, 0.16, 5.03, 0.31)
        box(ash, x, 17.25, -19.31, 1.28, 0.54, 0.68)
        box(orange, x, 15.63, -19.03, 1.13, 0.171, 0.27)
      }
      for (let y of [8.57, 11.8, 15.41]) {
        box(ti, 4.98 * s, y, -19.08, 9.99, 0.21, 0.68)
      }
      for (let j = 0; j < 3; j++) {
        const x = s * (5.49 + 0.69 * j)
        cyl(Fe, x, 18.79, -22, 0.21, 5.18 - j, 'y', 10)
        cyl(alloy, x, 21.67 - j, -22, 0.091, 2.91, 'y', 8)
        cyl(beacon, x, 23.21 - j, -22, 0.123, 0.22, 'y', 8)
      }
    }
  })
}

export const winch = assembly(({ box, hull, cyl, link }) => {
  for (let s of sides) {
    for (let q of sides) {
      let x = 5.54 * s,
        z = 2.79 * q
      box(carbon, x, 10.67, z, 1.24, 1.35, 2.12)
      box(ash, x, 11.39, z, 1.62, 0.28, 2.42)
      for (let k of sides) {
        cyl(Fe, x, 10.66, z + 0.72 * k, 0.49, 1.46, 'x', 14)
        cyl(orange, x - 0.761 * s, 10.66, z + 0.72 * k, 0.34, 0.14, 'x', 12)
        cyl(alloy, x - 0.857 * s, 10.66, z + 0.72 * k, 0.19, 0.09, 'x', 8)
      }
      cyl(hazard, x, 10.54, z, 0.55, 1.66, 'x', 14)
      box(ice, x, 10.13, z + 0.932, 0.68, 0.21, 0.25)
    }
  }
})

export const ropes = assembly(({ cyl }) => {
  for (let s of sides) {
    for (let q of sides) {
      cyl(ti, 5.48 * s, 0.5, 2.8 * q, 0.081, 1, 'y', 8)
      cyl(alloy, 5.32 * s, 0.5, 2.8 * q, 0.051, 1, 'y', 8)
    }
  }
})
