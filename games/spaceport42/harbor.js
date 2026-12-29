import { shell, hi, signal, umber, serviceHouse, doorSkins } from './casings.js'

import { gallery, orbitalLabs, crown, anchor, winch, ropes } from './shipyard.js'

import * as T from './three.js'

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
  green,
} from './foundry.js'

export const radiusToLift = 144

const white = shell,
  ti = [0x8b9295, 0.39, 0.68, 0.74],
  belt = [0x263345, 0.37, 0.54, 0.37],
  amber = [0xffad51, 0.32, 0.22, 0, 2.7],
  blue = [0x243c69, 0.32, 0.47, 0.38],
  dark = [0x121c28, 0.48, 0.31, 0.34],
  strip = [0xb9d7ff, 0.22, 0.18, 0, 1.58],
  cell = [0x17305c, 0.24, 0.38, 0.22]

const tau = 2 * pi

function repeat(group, part, count, offset = 0) {
  const obj = part.children[0],
    mesh = new T.InstancedMesh(obj.geometry, obj.material, count)
  const m = new T.Matrix4()
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i, m.makeRotationY((i * tau) / count + offset))
  }
  mesh.castShadow = mesh.receiveShadow = !0
  group.add(mesh)
  return mesh
}

function habitat(n) {
  return assembly(({ box, cyl, link, arc }) => {
    const angle = tau / 36
    arc(dark, 105, -0.5, 12.1, 8.6, angle + 0.0001)
    arc(Fe, 106, -4.8, 12.9, 1.87, 0.98 * angle)
    arc(ti, 105.5, 3.4, 13.6, 1.24, 0.985 * angle)
    arc(ash, 106, 0.09, 13.15, 0.37, angle)
    arc(belt, 105.6, -6.33, 6, 0.94, angle)
    arc(n ? ash : white, 105, 4.17, 9, 0.63, 0.91 * angle)
    arc(oxide, 111, 4.1, 0.86, 0.35, 0.88 * angle)
    arc(ti, 113, 0.61, 0.42, 0.38, angle)
    arc(1 === n ? amber : strip, 113.24, 0.59, 0.07, 0.17, 0.94 * angle)
    arc(ti, 97.8, -3, 0.72, 0.7, angle)
    arc(carbon, 94, 1.41, 2.1, 1.33, angle)
    arc(alloy, 94, 2.1, 2.18, 0.24, 0.971 * angle)
    arc(amber, 94, 2.26, 0.34, 0.11, 0.887 * angle)
    for (let s of sides) {
      const x = 4.49 * s
      for (let j = 0; j < 3; j++) {
        let z = 101.8 + 3.31 * j
        box([ti, ash, white, Fe][(j + n + (s > 0 ? 1 : 0)) % 4], x, 4.66, z, 8.68, 0.59, 3.04, 0, 0.043 * s)
      }
      box(carbon, x, 5.15, 105, 7.78, 0.55, 3.76, 0, 0.043 * s)
      box(2 === n ? signal : white, x, 5.53, 104.9, 5.08, 0.99, 3.13, 0, 0.043 * s)
      box(Fe, x + 0.29, 6.11, 105, 3.92, 0.21, 1.8)
      box(ash, x + 0.55, 6.29, 105, 2.23, 0.25, 1.4)
      box(Fe, 7.86 * s, 4.92, 105.6, 1.22, 1.18, 12.62, 0, 0.075 * s)
      box(n ? white : oxide, 7.86 * s, 1.48, 112.28, 1.78, 7.87, 1.18, 0, 0.07 * s)
      box(seal, 7.86 * s, 1.91, 112.9, 0.93, 4.81, 0.4)
      box(alloy, 7.86 * s, -2.4, 113.4, 2.15, 1.52, 2.86)
      box(beacon, 7.86 * s, -1.93, 114.91, 0.73, 0.34, 0.18)
      link(ash, [0.48 * s, -4.33, 111.84], [7.91 * s, -1.2, 113.74], 0.36, 0.42)
      link(ash, [7.93 * s, 3.3, 111.6], [0.68 * s, 1.65, 113.96], 0.3, 0.31)
      link(alloy, [7.91 * s, 2.4, 99.1], [0.69 * s, 1.4, 94], 0.29, 0.41)
      box(Fe, x, -2, 112.12, 6.74, 2.13, 0.83, 0, 0.043 * s)
      for (let i = 0; i < 5; i++) {
        box(
          i === n ? carbon : ash,
          s * (1.68 + 1.188 * i),
          -2.1,
          112.85 - 0.037 * i,
          1.046,
          1.8,
          0.72,
          0,
          0.045 * s,
        )
      }
      if (1 === n) {
        cyl(ti, x, -6.16, 105, 1.27, 7.68, 'x', 10)
        cyl(ash, x, -6.16, 105, 1.38, 4.86, 'x', 10)
      }
    }
    for (let i = -7; i <= 7; i++) {
      let z = 111.39 - i * i * 0.0043
      for (let j = 0; j < 2; j++) {
        box(
          (i + 2 * j + n) % 7 === 0 ? glass : (n + j + i) % 4 === 0 ? amber : work,
          0.923 * i,
          1.38 + 0.74 * j,
          z,
          0.63,
          0.331,
          0.24,
          0,
          0.0087 * i,
        )
      }
      i % 2 === 0 && box(strip, 0.881 * i, 0.91, 98.86 + i * i * 0.0039, 1.33, 0.48, 0.27)
    }
    for (let s of sides) {
      box(ash, 0.46 * s, 3.25, 108.3, 0.26, 5.92, 10.98)
    }
    if (!n) {
      box(Fe, 0, 6.4, 105, 2, 0.93, 7.65)
      cyl(ash, 0, 8.2, 105, 0.68, 3.15, 'y', 8)
      cyl(alloy, 0, 10.4, 105, 0.15, 4.7, 'y', 6)
      box(beacon, 0, 12.91, 105, 0.36, 0.41, 0.36)
    }
  })
}

const inner = () =>
  assembly(({ box, cyl, link, arc }) => {
    const a = tau / 24
    arc(Fe, 67, -3.8, 6.5, 5.6, a + 0.0001)
    arc(ash, 66.74, -0.91, 7.4, 1.27, 0.971 * a)
    arc(carbon, 67.06, -6.9, 7.07, 1.61, 0.975 * a)
    arc(white, 67, -7.8, 6.86, 0.35, 0.943 * a)
    arc(seal, 70.4, -2.61, 0.79, 1.91, a)
    arc(ice, 70.79, -2.44, 0.12, 0.32, 0.886 * a)
    arc(copper, 63.26, -2.51, 0.49, 0.46, a)
    for (let s of sides) {
      cyl(white, 4.01 * s, -0.06, 66.69, 2.33, 7.93, 'x', 12)
      cyl(carbon, 6.44 * s, -0.06, 66.69, 2.46, 0.44, 'x', 12)
      box(ti, 4.03 * s, 2.06, 66.69, 6.57, 0.56, 2.04)
      for (let j = 0; j < 4; j++) {
        box(3 === j ? oxide : ti, s * (0.97 + 1.98 * j), -4.91, 70.59, 1.78, 2.09, 1.27, 0, 0.067 * s)
      }
      link(ash, [8 * s, -1.55, 70.79], [0.28 * s, -5.6, 71.64], 0.33, 0.29)
    }
    box(Fe, 0, -2.7, 67, 1.56, 10.63, 9.34)
    box(orange, 0, 2.67, 67, 1.38, 0.27, 7.64)
    box(work, 0, 2.9, 68.88, 0.94, 0.23, 1.14)
  })

function causeway() {
  return assembly(({ box, cyl, link }) => {
    cyl(Fe, 0, -1.5, 61, 2.97, 89, 'z', 12)
    for (let s of sides) {
      box(carbon, 4.65 * s, 0.1, 60, 0.88, 4.22, 88)
      cyl(alloy, 4.65 * s, 2.26, 60, 0.42, 88, 'z', 8)
      cyl(ti, 4.65 * s, -3.86, 60, 0.64, 88, 'z', 8)
      cyl(copper, 3.26 * s, 1.22, 60, 0.33, 88, 'z', 8)
      link(ti, [3.78 * s, 28, 13], [4.71 * s, 3.44, 65], 0.24)
      link(alloy, [2.99 * s, 36, 12], [5.23 * s, 6.41, 104], 0.138)
      link(Fe, [4.1 * s, -23, 14], [4.75 * s, -5.12, 98], 0.22)
    }
    for (let j = 0; j < 11; j++) {
      let z = 20 + 8 * j
      box(j % 3 ? ash : shell, 0, 1.32, z, 5.17, 1.04, 7.72)
      box(j % 2 ? Fe : ti, 0, 1.996, z, 3.47, 0.42, 6.68)
      for (let s of sides) {
        link(ash, [4.99 * s, -3.78, z - 4], [4.99 * s, 2.22, z], 0.49, 0.47)
        link(ash, [4.99 * s, 2.22, z], [4.99 * s, -3.78, z + 4], 0.49, 0.47)
        box(work, 4.62 * s, 2.76, z, 0.34, 0.31, 3.4)
        if (j % 4 === 0) {
          box(Fe, 5.18 * s, 0.11, z, 3.36, 6.61, 4.71)
          box(oxide, 5.18 * s, 3.54, z, 3.7, 0.65, 4.44)
          cyl(white, 7.04 * s, 0.53, z, 1.88, 5.72, 'z', 10)
        }
      }
    }
    box(belt, 0, 1.67, 67, 13.3, 6.77, 12.43)
    box(ash, 0, 4.94, 67, 12.1, 1.48, 11.14)
    cyl(ti, 0, 6.62, 67, 4.75, 1.87, 'y', 12)
    cyl(carbon, 0, 7.9, 67, 3.66, 0.97, 'y', 12)
    cyl(strip, 0, 8.44, 67, 2.98, 0.19, 'y', 12)
  })
}

function spine() {
  return assembly(({ cyl, ring, link, box }) => {
    for (let [m, r, y, h, t = 1] of [
      [ti, 5, -34, 8, 1.3],
      [dark, 8, -28, 6],
      [ash, 8, -23, 7, 1.86],
      [Fe, 14.9, -13, 13],
      [carbon, 20, -8, 4],
      [white, 21, -5, 2],
      [belt, 18, 0, 9],
      [ash, 22, 4, 2],
      [carbon, 23, 6, 2],
      [white, 22.6, 8.58, 2.88],
      [seal, 20.62, 11, 2.18],
      [ti, 21.1, 12.62, 1.13],
      [ash, 17.6, 14.47, 3, 0.83],
      [Fe, 13.22, 17, 4],
      [oxide, 13.48, 18, 0.99],
      [dark, 11.6, 22, 7],
      [ash, 12.46, 26, 2],
      [ti, 11.4, 29, 4, 0.74],
      [Fe, 8.4, 35, 9],
      [ash, 8.62, 40, 1.9],
      [carbon, 7.57, 42, 2],
      [white, 10.86, 43.75, 1.47],
      [belt, 10, 45.73, 2.5],
      [ash, 10.66, 47.7, 1.62],
      [white, 8.26, 50, 3, 0.76],
      [ti, 4.36, 54, 6],
      [ash, 4.92, 57, 1],
      [carbon, 2.89, 60, 6],
      [alloy, 1.22, 65, 7],
      [oxide, 0.82, 69, 2],
      [ti, 0.39, 73, 6],
      [beacon, 0.54, 76, 0.5],
    ]) {
      cyl(m, 0, y, 0, r, h, 'y', 48, t)
    }
    for (let [y, r, m] of [
      [-23, 11.6, amber],
      [-11, 15.07, ti],
      [10.51, 20.76, strip],
      [11.43, 20.78, amber],
      [20, 11.98, alloy],
      [45.44, 10.21, ice],
      [46.25, 10.12, work],
      [54.22, 4.42, copper],
    ]) {
      ring(m, 0, y, 0, r, 0.215, 'y', 64)
    }
    for (let j = 0; j < 24; j++) {
      let a = (j * tau) / 24,
        X = Math.sin(a),
        Z = Math.cos(a)
      box(j % 3 ? white : signal, 21.83 * X, 6.14, 21.83 * Z, 4.83, 3.11, 3.71, 0, a)
      box(Fe, 17.82 * X, 13.66, 17.82 * Z, 3.97, 1.29, 4.25, 0, a)
      box(j % 3 ? ash : dark, 11.94 * X, 22.59, 11.94 * Z, 2.03, 5.57, 2.12, 0, a)
      box(j % 4 ? ti : white, 8.61 * X, 34.15, 8.61 * Z, 1.63, 9.22, 1.36, 0, a)
      box(work, 13.07 * X, 23.63, 13.07 * Z, 1.59, 0.48, 0.34, 0, a)
      cyl(ti, 15.21 * X, -14.62, 15.21 * Z, 1.22, 9.2, 'y', 8)
      if (!(j % 2)) {
        link(ash, [18.7 * X, 14, 18.7 * Z], [9.85 * X, 31, 9.85 * Z], 0.86, 1.33)
        link(alloy, [10 * X, 28, 10 * Z], [10 * X, 44, 10 * Z], 0.32)
        cyl(Fe, 6.9 * X, 53.47, 6.9 * Z, 0.36, 9 + (j % 8), 'y', 8)
        cyl(amber, 6.9 * X, 58 + (j % 8) / 2, 6.9 * Z, 0.41, 0.66, 'y', 8)
        for (let s of sides) {
          link(Fe, [4.22 * X, 56, 4.22 * Z], [1.1 * X, 68 + 1.95 * s, 1.1 * Z], 0.167)
        }
      }
    }
  })
}

function array() {
  return assembly(({ box, cyl, link }) => {
    box(Fe, 0, 0.06, 115, 6.2, 7.8, 11.7)
    box(white, 0, 4.31, 115, 5.83, 0.95, 10.9)
    cyl(ash, 0, 0, 126, 2.5, 17, 'z', 14)
    cyl(oxide, 0, 0, 123, 2.6, 1.4, 'z', 14)
    cyl(carbon, 0, 0, 129, 2.64, 1.97, 'z', 12)
    cyl(ti, 0, 0, 132, 1.39, 55, 'x', 12)
    for (let s of sides) {
      link(ash, [0, -1.7, 119], [24 * s, 0, 132], 0.53, 0.64)
      for (let n = 0; n < 3; n++) {
        const x = s * (5.81 + 8.57 * n)
        cyl(white, x, 0, 132, 1.81, 6.63, 'x', 12)
        cyl(gold, x, 0, 132, 1.9, 1.26, 'x', 12)
        for (let q of sides) {
          const length = 13.15 - (2 === n ? 3 : 0),
            z = 132 + q * (0.5 * length + 2)
          box(dark, x, 0, z, 7.94, 0.61, length, 0.0)
          box((n + q) % 2 ? cell : blue, x, 0.309, z, 7.53, 0.19, length - 0.4)
          for (let i = -2; i <= 2; i++) {
            box(0 === i ? gold : ti, x + 1.93 * i, 0.443, z, 0.105, 0.091, length)
          }
          for (let i = -4; i <= 4; i++) {
            box(ti, x, 0.462, z + (i * (length - 0.26)) / 8, 7.9, 0.077, 0.078)
          }
          box(ash, x, 0.26, z + q * length * 0.5, 7.92, 0.51, 0.223)
        }
      }
      box(beacon, 27.63 * s, 0, 132, 0.48, 0.91, 0.94)
    }
  })
}

function pier() {
  return assembly(({ box, hull, cyl, link, pipe }) => {
    box(carbon, 0, -0.69, -20.27, 23.41, 4.65, 29.1)
    box(Fe, 0, 1.611, -15.29, 15.65, 0.71, 19.2)
    box(seal, 0, 2.006, -15.89, 13.21, 0.24, 19.23)
    box(Fe, 0, 5.21, -24, 15, 8, 1)
    for (let j = 0; j < 16; j++) {
      box(j % 4 ? ti : carbon, 0, 2.197, -7.21 - 1.01 * j, 12.69, 0.133, 0.945)
      box(seal, 0, 5.76, 0.005 * j - 23.383, 12.66, 0.23, 0.12)
      box(j % 3 === 0 ? work : alloy, 0, 3.14 + 0.36 * j, -23.36, 12.7, 0.082, 0.074)
    }
    box(Fe, 0, 11.85, -25, 21, 9.87, 10.63)
    box(dark, 0, 13.83, -19.55, 20.54, 3.07, 0.65)
    for (let j = -12; j <= 12; j++) {
      box(j % 7 ? strip : glass, 0.793 * j, 14.13, -19.166, 0.68, 1.09, 0.18)
      box(j % 3 ? glass : amber, 0.793 * j, 12.93, -19.166, 0.66, 0.56, 0.18)
    }
    for (let i = 0; i < 6; i++) {
      box(i % 2 ? ash : ti, 3.15 * (i - 2.5), 16.96, -24.95, 3.06, 0.88, 10.21)
      box(Fe, 3.15 * (i - 2.5), 17.47, -25, 2.63, 0.46, 6.34)
    }
    box(ash, 0, 10.35, -19.26, 20.87, 3.66, 1.54)
    box(Fe, 0, 10.27, -18.26, 12.39, 2.68, 0.619)
    box(ice, 0, 8.97, -17.9, 12, 0.144, 0.15)
    for (let s of sides) {
      box(Fe, 8.96 * s, 4.01, -15.82, 4.97, 10.22, 19.65)
      for (let j = 0; j < 6; j++) {
        let z = -7.52 - 2.296 * j
        box(j % 3 ? ti : white, 9.22 * s, 9.29, z, 4.87, 0.779, 2.18)
        box(seal, 8.8 * s, 9.705, z, 3.98, 0.18, 1.569)
        for (let l = 0; l < 5; l++) {
          box(alloy, 8.8 * s, 9.81, z + 0.28 * (l - 2), 3.5, 0.09, 0.118)
        }
        box(ash, 6.622 * s, 5.43, z, 0.62, 6.89, 0.52)
        box(j % 2 ? ice : work, 6.283 * s, 5.05, z, 0.23, 4.91, 0.23)
        cyl(alloy, 11.46 * s, 4.127, z, 0.52, 9.68)
        box(amber, 5.86 * s, 2.302, z, 0.165, 0.08, 1.62)
      }
      for (let j = 0; j < 3; j++) {
        cyl(ti, 8.3 * s, 9.88 + 0.5 * j, -13.97, 0.174, 14.63, 'z', 10)
        cyl(copper, (7.73 + 0.34 * j) * s, 4.22, -5.78, 0.133, 6.9, 'y', 8)
      }
      hull(ash, 9.3 * s, 4.67, -6.09, 3.85, 8.95, 0.61, 0.179)
      box(signal, 9.254 * s, 7.06, -5.756, 3.78, 1.15, 0.234)
      box(dark, 9.73 * s, 4.51, -5.734, 2.17, 3.46, 0.289)
      for (let j = 0; j < 9; j++) {
        box(ti, 9.74 * s, 3.15 + 0.34 * j, -5.531, 2.05, 0.19, 0.222, 0.23)
      }
      for (let j = 0; j < 4; j++) {
        box(j % 2 ? hi : carbon, 9.42 * s, 1.14 + 0.41 * j, -5.645, 3.4, 0.434, 0.12, 0, 0, -0.22 * s)
      }
      box(work, 9.43 * s, 8.42, -5.681, 2.39, 0.236, 0.23)
      box(ice, 7.142 * s, 5.56, -5.68, 0.18, 6.62, 0.22)
      box(ash, 14.35 * s, -0.74, -10.42, 5.8, 5.46, 25.1)
      box(Fe, 14.35 * s, -0.57, 0, 4.32, 6.58, 4.56)
      for (let j = 0; j < 3; j++) {
        cyl(ti, (13.07 + 1.22 * j) * s, 2.39, -10.6, 0.47, 19.56, 'z', 10)
        cyl(ash, (13.07 + 1.22 * j) * s, 2.39, -10.6, 0.52, 8.36, 'z', 10)
      }
      link(Fe, [9 * s, -2, -28], [16 * s, -6.5, -1], 1.2, 1.42)
      for (let j = 0; j < 9; j++) {
        box(carbon, 17.36 * s, 0.05, 2.47 * -j, 0.388, 4.96, 1.8)
        box(amber, 17.52 * s, 1.94, 2.47 * -j, 0.26, 0.21, 1.42)
      }
      box(Fe, 9.99 * s, 9.68, -2.3, 1.54, 1.34, 10.99)
      box(ash, 9.99 * s, 5.14, 2, 1.09, 9, 1.16)
      cyl(alloy, 10.72 * s, 5.04, 2, 0.219, 9.7)
      link(Fe, [14.22 * s, 1, 2], [10 * s, 6, 2], 0.64, 0.81)
      link(ti, [10 * s, 9, 1.82], [10 * s, 16, -20], 0.239)
      for (let j = 0; j < 4; j++) {
        box(amber, 10.04 * s, 8.96, 2 - 2.49 * j, 0.65, 0.22, 1.41)
      }
      for (let j = 0; j < 2; j++) {
        cyl(ti, 10 * s, 10.56, 12 * j - 11, 0.276, 4.73, 'y', 10)
        cyl(beacon, 10 * s, 13, 12 * j - 11, 0.258, 0.29, 'y', 8)
      }
    }
  })
}

function launch() {
  return assembly(({ box, cyl, link }) => {
    cyl(ash, 0, 0, 0, 1.4, 8.2, 'z', 10)
    cyl(carbon, 0, 0, -3.92, 1.51, 0.62, 'z', 10)
    cyl(oxide, 0, 0, 0.67, 1.54, 1.2, 'z', 10)
    cyl(white, 0, 0, 3.76, 1.26, 1.58, 'z', 10, 0.49)
    box(glass, 0, 0.99, 3, 1.61, 0.6, 1.22)
    for (let s of sides) {
      box(Fe, 1.55 * s, 0, -1.16, 0.811, 0.37, 5.49)
      box(ash, 2.04 * s, 0, -2.12, 1.39, 1.4, 5.33)
      box(oxide, 2.04 * s, 0, -1.92, 1.43, 1.43, 0.88)
      cyl(dark, 2.03 * s, 0, -4.63, 0.68, 1.22, 'z', 10)
      cyl(ice, 2.03 * s, 0, -5.26, 0.44, 0.17, 'z', 10)
      box(work, 2.67 * s, 0.23, 0.237, 0.28, 0.25, 0.48)
    }
  })
}

export function buildHarbor(stencil) {
  const scene = new T.Group(),
    city = new T.Group(),
    districts = []
  city.position.z = -144
  scene.add(city)
  for (let j = 0; j < 3; j++) {
    repeat(city, habitat(j), 12, (j * tau) / 36)
  }
  repeat(city, inner(), 24)
  repeat(city, causeway(), 6)
  city.add(spine())
  repeat(city, gallery(), 18, pi / 36)
  repeat(city, orbitalLabs(), 3, pi / 6)
  repeat(city, crown(), 6, pi / 6)
  const panels = array()
  for (let i of [1, 2, 4, 5]) {
    const m = panels.clone()
    m.rotation.y = (i * tau) / 6
    city.add(m)
  }
  const line = assembly(({ box, cyl, link }) => {
    box(carbon, 0, 3, 105, 15, 7.29, 17)
    box(ti, 0, 7, 105, 15.66, 1.48, 17.68)
    for (let s of sides) {
      for (let i = 0; i < 4; i++) {
        box(ash, 3.81 * s, 7.91, 99 + 4 * i, 6.85, 0.689, 3.58)
      }
      box(Fe, 7.54 * s, 7.16, 105, 0.91, 3.41, 17.48)
      box(strip, 7.54 * s, 8.94, 105, 0.55, 0.28, 16.62)
      cyl(ash, 6.38 * s, 10.09, 112, 0.29, 6.78)
      cyl(beacon, 6.38 * s, 13.62, 112, 0.34, 0.53)
    }
  })
  repeat(city, line, 6)
  const tug = launch()
  const pod = assembly(({ box, cyl }) => {
    for (let j = -1; j <= 1; j++) {
      cyl(white, 4.2 * j, 10.19, 105, 2.02, 12.5, 'z', 12)
      for (let s of sides) {
        cyl(Fe, 4.2 * j, 10.19, 105 + 5.1 * s, 2.21, 1.03, 'z', 12)
        cyl(hi, 4.2 * j, 10.19, 105 + 4.12 * s, 2.071, 0.712, 'z', 12)
        cyl(strip, 4.2 * j, 10.19, 105 + 6.4 * s, 1.18, 0.35, 'z', 12)
      }
    }
  })
  for (let j = 0; j < 6; j++) {
    const q = pod.clone()
    q.rotation.y = (j * tau) / 6
    districts.push(q)
    city.add(q)
    const berth = new T.Group()
    berth.rotation.y = ((j + 0.5) * tau) / 6
    const ship = tug.clone()
    ship.position.set(0, 6.23, 78)
    ship.rotation.y = j * pi
    berth.add(ship)
    city.add(berth)
  }
  const pierGroup = pier()
  pierGroup.add(doorSkins())
  const house = serviceHouse()
  for (let j = 0; j < 6; j++) {
    let module = house.clone()
    stencil(module, '@bay' + (j + 1), 0, 4.38, 4.133, 7.015, 3.292)
    stencil(module, '@42', 0, 7.169, 0, 9.5, 6.0, !0)
    let u = ((j + 0.5) * tau) / 6
    module.position.set(105 * Math.sin(u), 6.13, 105 * Math.cos(u))
    module.rotation.y = u
    city.add(module)
  }
  for (let s of sides) {
    stencil(pierGroup, '@bay' + (s > 0 ? 2 : 1), 9.26 * s, 7.417, -5.424, 3.032, 1.601)
    stencil(pierGroup, '@42', 9.25 * s, 10.962, 3.65, 2.155, 1.349)
    stencil(pierGroup, '@sign', 14.23 * s, 1.392, 2.999, 3.19, 0.711)
  }
  stencil(pierGroup, '@sign', 0, 2.986, -23.261, 9.319, 1.465)
  stencil(pierGroup, '@port', -0.19, 10.34, -17.94, 9.31, 2.26, !1, '#111f2b', '#fbf5e8')
  stencil(pierGroup, '@42', 0, 17.726, -24.66, 10.23, 6.13, !0, '#223343', '#efece2')
  for (let i of [1, 2, 4, 5]) {
    const pad = new T.Group()
    pad.rotation.y = (i * tau) / 6
    stencil(pad, '@42', 0, 8.294, 105, 13.7, 8.6, !0, '#213142', '#e5e0ce')
    city.add(pad)
  }
  scene.add(pierGroup, anchor(), winch, ropes)
  const traffic = [tug.clone(), tug.clone(), tug.clone()]
  scene.add(...traffic)
  const runway = new T.PointLight(0xa9deff, 68, 15, 2)
  runway.position.set(0, 8, -10)
  scene.add(runway)
  return {
    scene,
    fly: (k, arrival, done, route, hoist, alreadyBuilt) => {
      scene.visible = k > 0.48
      if (!scene.visible) {
        return
      }
      winch.position.z = hoist.position.z
      ropes.visible = hoist.visible
      ropes.position.copy(hoist.position)
      ropes.scale.y = Math.max(0.08, 10.43 - hoist.position.y)
      const descent = T.MathUtils.smoothstep(k, 0.51, 0.862)
      scene.position.y = 365 * Math.pow(1 - descent, 1.37)
      districts.forEach((m, i) => {
        const building = i === route && !alreadyBuilt
        m.visible = building ? arrival > 0.53 : !!(done & (1 << i))
        m.scale.y = building ? Math.max(0.001, T.MathUtils.smoothstep(arrival, 0.53, 0.78)) : 1
      })
      traffic.forEach((ship, i) => {
        const a = 1.44 * k + arrival * (2 === i ? 0.53 : 1.1) + 2.17 * i,
          r = 81 + 18 * i
        ship.position.set(Math.sin(a) * r, 17 + 4 * i, Math.cos(a) * r - 144)
        ship.rotation.y = a + pi / 2
        ship.rotation.z = 0.19
      })
    },
    city,
  }
}
