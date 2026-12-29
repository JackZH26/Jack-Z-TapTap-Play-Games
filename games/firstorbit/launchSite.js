import {
  assembly,
  Fe,
  alloy,
  chrome,
  carbon,
  oxide,
  navy,
  glass,
  seal,
  orange,
  ash,
  work,
  beacon,
  ice,
  pi,
} from './foundry.js'

import { white, tin } from './detail.js'

const blue = [0x1c6990, 0.45, 0.39, 0.58],
  green = [0x586d5c, 0.47, 0.41, 0.7],
  sand = [0xd6be95, 0.65, 0.06, 0.71],
  red = [0xa53423, 0.54, 0.26, 0.66]

export function scenery(id, number) {
  const coastal = ['cz5', 'cz5b', 'cz7'].includes(id),
    chinese = id.startsWith('cz')
  const apollo = 'saturn' === id || 'sat1' === id,
    star = 'star' === id,
    east = 'r7' === id
  const dark = 1 === number || 28 === number || 98 === number
  const rails = star ? carbon : east ? green : coastal ? blue : apollo ? red : chinese ? white : Fe
  const steel = star ? Fe : east ? green : chinese ? blue : apollo ? red : ash
  const height = star ? 37 : apollo ? 35 : east ? 21 : 32
  const tower = assembly(({ box, cyl, link, hull, oval, pipe }) => {
    for (let j = 0; j < height / 3; j++) {
      let y = 3 * j - 1,
        x = -9.02,
        z = -4
      if (chinese) {
        box(white, x, y, z, 4.48, 2.96, 4.34)
        box(navy, x, y + 0.74, z + 2.18, 4.38, 0.822, 0.09)
        for (let k = -4; k <= 4; k++) {
          box(ash, x + 0.49 * k, y + 0.78, z + 2.24, 0.052, 0.923, 0.08)
        }
        box(steel, x + 1.69, y, z + 2.42, 0.62, 3, 0.36)
        box(steel, x - 1.69, y, z + 2.42, 0.62, 3, 0.36)
      } else {
        box(Fe, x - 0.1, y, z, 1.22, 3, 1.26)
        for (let i = 0; i < 5; i++) {
          cyl(4 === i ? ash : alloy, x - 0.91 + 0.39 * i, y, z + 0.89, 0.13, 3.04)
        }
        j % 2 === 0 && hull(steel, x - 0.67, y + 0.33, z + 1, 1.74, 1.6, 1.57, 0.048)
      }
      for (let sx of [-1, 1]) {
        for (let sz of [-1, 1]) {
          box(rails, x + 2 * sx, y, z + 2 * sz, 0.281, 3, 0.28)
          link(rails, [x + 2 * sx, y - 1.5, z + 2 * sz], [x - 2 * sx, y + 1.5, z + 2 * sz], 0.09)
          link(steel, [x + 2 * sx, y - 1.5, z + 2 * sz], [x + 2 * sx, y + 1.5, z - 2 * sz], 0.083)
        }
      }
      box(rails, x, y + 1.45, z, 4.97, 0.21, 5.02)
      if (j % 2 || !star) {
        box(steel, x, y + 1.46, z + 2.56, 5, 0.144, 0.11)
        for (let i = -6; i <= 6; i++) {
          box(ash, x + 0.403 * i, y + 1.82, z + 2.54, 0.034, 0.72, 0.044)
        }
        for (let i = 0; i < 2; i++) {
          box(tin, x, y + 1.86 + 0.29 * i, z + 2.54, 4.84, 0.03, 0.047)
        }
        box(dark ? ice : work, x - 0.47, y + 1.21, z + 2.36, 1.46, 0.063, 0.081)
      }
      for (let k = 0; k < 9; k++) {
        box(ash, x - 1.12, y - 1.33 + 0.325 * k, z + 2.69, 0.417, 0.046, 0.079)
      }
      for (let k of [-1, 1]) {
        box(rails, x - 1.13 + 0.242 * k, y, z + 2.69, 0.059, 3, 0.078)
      }
    }
    let cap = 3 * Math.ceil(height / 3) - 2.5
    for (let i = 0; i < 3; i++) {
      let x = 1.42 * i - 10.51
      cyl(alloy, x, cap + 1.64, -4, 0.051, 3.4)
      oval(beacon, x, cap + 3.4, -4, 0.103, 0.163, 0.105)
    }
    if (apollo || chinese) {
      const boom = apollo ? red : coastal ? blue : oxide
      box(boom, -7.9, cap + 0.68, -4, 10, 0.86, 1.24)
      for (let i = 0; i < 10; i++) {
        link(boom, [-12 + i, cap + 1.11, -3.49], [-11 + i, cap + 1.11 + (i % 2 ? 0 : 0.7), -3.49], 0.052)
      }
      box(ash, -10.4, cap + 1.73, -4, 1.8, 1.23, 1.32)
      box(glass, -10.3, cap + 1.84, -3.3, 1.41, 0.68, 0.082)
    }
    if (star) {
      box(seal, -8.9, 17.9, -3.9, 5.88, 3.13, 6.3)
      for (let s of [-1, 1]) {
        for (let y of [16.68, 18.99]) {
          link(Fe, [-8, y, 2.66 * s - 4], [3.78, y, 5.74 * s - 3.7], 0.237)
        }
        for (let i = 0; i < 11; i++) {
          link(
            carbon,
            [-8 + i, 16.68, s * (2.66 + 0.262 * i) - 4],
            [-7 + i, 18.99, s * (2.66 + 0.262 * (i + 1)) - 4],
            0.144,
          )
        }
      }
    }
    for (let s of [-1, 1]) {
      let x = s * (coastal ? 14 : 17),
        z = -18
      if (!east && !star) {
        for (let k = 0; k < 10; k++) {
          let y = 3.47 * k,
            a = 1.04 - 0.088 * k
          for (let q of [-1, 1]) {
            link(ash, [x + a * q, y, z], [x + (a - 0.088) * q, y + 3.47, z], 0.075)
            link(k % 2 ? white : rails, [x + a * q, y, z], [x - (a - 0.088) * q, y + 3.47, z], 0.045)
          }
        }
        cyl(Fe, x, 36.8, z, 0.091, 5.25)
        oval(beacon, x, 39.5, z, 0.15, 0.15, 0.15)
        link(tin, [x, 33, z], [2.17 * x, -2, z - 4], 0.024)
      }
      for (let i = 0; i < 12; i++) {
        let x = s * (3.9 * i + 3.31),
          y = -1.4,
          z = 0.33 * i - 39
        box(ash, x, y, z, 3.81, 4 + Math.sin(i), 7.14)
        box(Fe, x, y + 1.1, z + 3.65, 3.66, 0.76, 0.16)
        for (let j = -2; j < 3; j++) {
          box(dark && i % 3 ? work : glass, x + 0.66 * j, y + 1.16, z + 3.74, 0.61, 0.322, 0.09)
        }
        box(dark ? work : sand, x, -1.44, -14, 0.25, 0.14, 0.13)
      }
      for (let j = 0; j < 10; j++) {
        let x = s * (1.31 * j + 4)
        box(steel, x, -1.26, -5.4, 0.061, 1.05, 0.08)
        j % 2 === 0 && box(work, x, -0.67, -5.4, 0.16, 0.082, 0.12)
      }
      for (let h of [-0.89, -1.14]) {
        box(steel, 10 * s, h, -5.4, 12, 0.048, 0.048)
      }
    }
    if (east) {
      for (let k of [-1, 1]) {
        for (let x of [8, 8.9]) {
          link(green, [k * x, -1.41, -4], [5.16 * k, 11.3, -3.5], 0.18)
        }
        for (let j = 0; j < 13; j++) {
          link(ash, [k * (8 - 0.224 * j), j - 0.78, -4], [k * (8.96 - 0.294 * j), j - 0.78, -4], 0.098)
        }
        box(green, 5.46 * k, 11.13, -3.55, 1.76, 1.56, 1.73)
        box(ice, 5.46 * k, 11.51, -2.63, 1.56, 0.236, 0.09)
      }
    }
    if (apollo || star) {
      oval(white, 9.9, 3.33, -17, 4.057, 4.057, 4.057)
      for (let j = 0; j < 7; j++) {
        cyl(Fe, 9.9 + 3.33 * Math.sin(j), -0.56, 3.33 * Math.cos(j) - 17, 0.169, 4.93)
      }
      pipe(alloy, 0.187, [
        [9.9, 7.2, -17],
        [10, 8.11, -17],
        [14.56, 7.68, -17],
        [14.82, -2, -17],
      ])
    }
  })
  const arms = assembly(({ box, link, hull }) => {
    for (let y of star
      ? [19.66, 25.8]
      : east
        ? [6.4, 13.46, 17.45]
        : apollo
          ? [3, 8.4, 12, 16.5, 22, 25.2, 28.61]
          : [4.8, 12, 17.4, 22.4, 27.7]) {
      for (let z of [-3.17, -1.94]) {
        box(steel, -4.52, y, z, 6.2, 0.21, 0.18)
        box(rails, -4.52, y + 0.74, z, 6.19, 0.083, 0.085)
        for (let j = 0; j < 11; j++) {
          link(
            rails,
            [0.55 * j - 7.56, y + (j % 2) * 0.74, z],
            [0.55 * j - 7.01, y + 0.74 * (1 - (j % 2)), z],
            0.049,
          )
        }
      }
      box(Fe, -4.51, y, -2.56, 6.18, 0.1, 1.3)
      hull(rails, -1.56, y + 0.41, -2.16, 1.14, 0.9, 1.98)
      box(work, -1.61, y + 0.54, -1.12, 0.576, 0.091, 0.053)
      link(steel, [-7.44, y - 1.61, -2.21], [-3.05, y, -2.21], 0.117)
    }
  })
  tower.add(arms)
  return {
    tower,
    arms,
    dark,
    coastal,
    east,
    star,
    chinese,
  }
}
