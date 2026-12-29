import * as T from './three.module.min.js'

import { Block } from './render.js'

import { clamp } from './course.js'

const cream = [0.58, 0.41, 0.29],
  iron = [0.16, 0.19, 0.205],
  amber = [1, 0.61, 0.235],
  silver = [0.46, 0.49, 0.51],
  ink = [0.044, 0.067, 0.08],
  aqua = [0.19, 0.98, 1]

function sign(m) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 1792
  const g = c.getContext('2d')
  g.fillStyle = '#172632'
  g.fillRect(0, 0, 512, 1792)
  g.shadowBlur = 36
  g.shadowColor = '#00ffff'
  g.fillStyle = '#62fbff'
  g.font = '900 165px Arial'
  g.textAlign = 'center'
  g.save()
  g.transform(1, 0, -0.19, 1, 38, 0)
  g.fillText('CRT', 256, 217)
  g.restore()
  g.font = 'bold 300px Microsoft YaHei, sans-serif'
  for (let i = 0; i < 4; i++) {
    g.fillText('李子坝站'[i], 191, 595 + 350 * i)
  }
  g.translate(384, 337)
  g.rotate(Math.PI / 2)
  g.font = 'bold 115px Arial'
  g.textAlign = 'left'
  g.fillText('L i z i b a   S t a t i o n', 0, 0, 1370)
  const tex = new T.CanvasTexture(c)
  tex.anisotropy = 8
  return m.surface(tex)
}

function carriage(m) {
  const cars = new T.Group(),
    b = new Block(cars)
  for (let i = 0; i < 6; i++) {
    const u = 14.6 * -i,
      a = u - 14.6 + 0.2,
      d = u - 0.15
    b.box(m.plain, u - 7.3, 1.91, 0, 14.29, 3.14, 2.88, [0.42, 0.46, 0.47])
    for (const s of [-1, 1]) {
      const z = 1.455 * s
      b.quad(
        m.carriage,
        [a, 0.29, z],
        [d, 0.29, z],
        [d, 3.49, z],
        [a, 3.49, z],
        [1, 0.99, 0.95],
        0.003,
        0,
        0.997,
        1,
      )
      b.box(m.plain, u - 7.3, 3.46, z, 14.31, 0.052, 0.055, [0.64, 0.81, 0.84])
      b.box(m.plain, u - 7.3, 0.27, z, 14.31, 0.096, 0.05, iron)
      for (let j of [-12.6, -2.1]) {
        b.box(m.plain, u + j, -0.04, 0.85 * s, 2.8, 0.69, 0.72, iron)
        b.box(m.plain, u + j, 0.07, 1.22 * s, 2.72, 0.36, 0.057, [0.32, 0.365, 0.39])
        for (let k = -1; k <= 1; k++) {
          b.box(m.plain, u + j + 0.72 * k, 0, 1.26 * s, 0.48, 0.085, 0.04, ink)
        }
      }
    }
    for (let j of [-11, -4]) {
      b.box(m.plain, u + j, 3.65, 0, 4.4, 0.38, 2.41, silver)
      for (let k = 0; k < 10; k++) {
        b.box(m.plain, u + j - 1.9 + 0.42 * k, 3.864, 0, 0.15, 0.055, 2, iron)
      }
    }
    i < 5 && b.box(m.plain, a - 0.17, 1.79, 0, 0.43, 2.95, 2.58, ink)
  }
  for (const s of [1, -1]) {
    const x = 1 === s ? 0 : -87.6
    const face = (l, r, y, Y, u, v, col) =>
      b.quad(m.plain, [x + s * u, y, l], [x + s * u, y, r], [x + s * v, Y, r], [x + s * v, Y, l], col)
    face(-1.41, 1.41, 0.32, 1.23, 0.1, 0.55, silver)
    face(-1.39, 1.39, 1.23, 3.04, 0.55, -0.03, ink)
    face(-1.33, 1.33, 1.18, 1.36, 0.56, 0.53, [0.028, 0.56, 0.31])
    for (let k of [-1, 1]) {
      b.box(m.plain, x + 0.22 * s, 1.84, 1.305 * k, 0.75, 2.42, 0.25, ink)
      b.box(m.plain, x + 0.51 * s, 0.98, 1.12 * k, 0.12, 0.2, 0.39, s > 0 ? [1, 0.95, 0.75] : [1, 0.05, 0.01])
      b.box(m.plain, x + 0.19 * s, 2.22, 1.44 * k, 0.54, 1.04, 0.06, [0.06, 0.14, 0.19])
    }
    b.box(m.plain, x + 0.12 * s, 3.11, 0, 0.18, 0.096, 0.81, [1, 0.38, 0.1])
    for (const k of [-1, 1]) {
      const bside = 1.446 * k
      b.quad(
        m.plain,
        [x - 0.94 * s, 0.29, bside],
        [x + 0.08 * s, 0.29, bside],
        [x + 0.55 * s, 1.24, bside],
        [x - 0.94 * s, 1.24, bside],
        [0.69, 0.73, 0.76],
      )
      b.quad(
        m.plain,
        [x - 0.94 * s, 1.24, bside],
        [x + 0.55 * s, 1.24, bside],
        [x - 0.03 * s, 3.22, bside],
        [x - 0.94 * s, 3.22, bside],
        [0.058, 0.125, 0.171],
      )
      b.box(
        m.plain,
        x + 0.405 * s,
        0.95,
        bside,
        0.165,
        0.103,
        0.07,
        1 === s ? [1, 0.88, 0.65] : [1, 0.056, 0.024],
      )
    }
  }
  b.flush()
  return cars
}

function stationBuilding(b, m) {
  const box = (x, y, z, w, h, d, c, mat = m.plain) => b.box(mat, x, y, z, w, h, d, c, mat === m.flats ? 18 : 3)
  const portal = sign(m)
  box(66, -6.02, -2.25, 132, 12, 26.5, iron, m.stone)
  box(66, 10.68, -2.25, 132, 21.36, 26.5, [1.16, 0.821, 0.585], m.stone)
  for (let s of [-1, 1]) {
    box(66, 24.77, s > 0 ? 9.12 : -11.37, 132, 6.88, s > 0 ? 3.76 : 8.26, [1.42, 0.928, 0.65], m.stone)
    for (let i = 0; i < 16; i++) {
      box(4 + 8.25 * i, 24.78, 7.12 * s, 0.49, 6.86, 0.54, silver)
      box(4 + 8.25 * i, 27.63, 4.9 * s, 6.65, 0.072, 0.17, [1, 0.89, 0.68])
    }
  }
  box(66, 28.48, -2.25, 132, 0.75, 26.5, cream)
  box(66, 27.98, 0, 132, 0.2, 14, [0.68, 0.64, 0.55])
  for (let i = 0; i < 16; i++) {
    const x = 8.25 * i + 0.66
    box(x, 27.77, 0, 0.42, 0.27, 14, iron)
    for (const sign of [-1, 1]) {
      box(x - 0.22, 27.61, 4.5 * sign, 0.115, 0.09, 4.2, [1, 0.92, 0.81])
      box(x, 25.61, 2.04 * sign, 0.28, 3.62, 0.28, iron)
      box(x, 25.07, 2.18 * sign, 0.31, 0.62, 0.07, [0.016, 0.69, 0.46])
      box(x, 26.85, 2.17 * sign, 2.24, 0.56, 0.13, ink)
      box(x, 26.84, 2.26 * sign, 1.8, 0.11, 0.024, amber)
    }
  }
  box(66, 23.03, 0, 132, 1.63, 4.95, silver)
  box(66, 23.88, 0, 132, 0.092, 5.14, amber)
  for (let k = 0; k < 6; k++) {
    box(11 + 22 * k, 9.2, 0, 1.6, 22, 1.6, silver)
  }
  for (let j = 0; j < 8; j++) {
    const h = j < 5 ? 3.62 : 3.6,
      v = j < 5 ? j * h : 18.1 + (j - 5) * h
    for (let i = 0; i < 24; i++) {
      const u = 5.5 * i,
        tx = (i + Math.floor(j / 3)) % 6,
        ty = (j + Math.floor(i / 4)) % 5
      const k = 0.74 + 0.46 * Math.sin(17 * i + 39 * j) ** 2
      b.quad(
        m.station,
        [u, v, 11.04],
        [u + 5.5, v, 11.04],
        [u + 5.5, v + h, 11.04],
        [u, v + h, 11.04],
        [k, 0.94 * k, 0.93 * k],
        tx / 6,
        ty / 5,
        (tx + 1) / 6,
        (ty + 1) / 5,
      )
      box(u + 0.11, v + 0.5 * h, 11.21, 0.36, h, 0.42, [0.52, 0.335, 0.21])
      box(u + 0.11, v + 0.46, 11.44, 0.18, 0.86, 0.058, [0.93, 0.48, 0.15])
      box(u + 2.68, v + 1.11, 11.33, 4.96, 0.062, 0.09, iron)
    }
    box(66, v + 0.16, 11.36, 132, 0.38, 0.7, [0.48, 0.18, 0.079])
    box(66, v + 0.32, 11.73, 132, 0.11, 0.04, j > 3 ? amber : [0.89, 0.35, 0.09])
    for (let i = 0; i < 24; i++) {
      const u = 5.5 * i
      box(u + 0.11, v + 1.81, 11.45, 0.11, 3.46, 0.06, i % 5 === 0 ? [0.99, 0.29, 0.069] : [0.93, 0.45, 0.144])
      ;(i + j) % 4 === 0 && box(u + 4.37, v + 2.7, 11.26, 0.83, 0.46, 0.31, metalGrey)
    }
  }
  for (let level = 0; level < 6; level++) {
    for (let i = 0; i < 6; i++) {
      let z = 8 - 3.75 * i,
        y = 3.78 * level + 1.62
      box(-0.04, y, z, 0.12, 1.93, 1.89, [0.195, 0.178, 0.174])
      box(-0.115, y, z, 0.035, 1.76, 1.7, (i + 3 * level) % 5 === 0 ? [0.96, 0.63, 0.31] : [0.066, 0.115, 0.162])
      box(-0.14, y + 0.44, z, 0.045, 0.06, 1.7, silver)
      box(-0.14, y, z, 0.04, 1.79, 0.059, silver)
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = 15 + 33 * i,
      H = 37.82
    box(x, 28.96 + H / 2, -0.6, 28, H, 18, [0.84, 0.88, 0.97], m.flats)
    for (let j = 0; j < 11; j++) {
      const y = 28.91 + 3.438 * j
      box(x, y, 8.55, 28.5, 0.27, 1.45, iron)
      for (let bay = 0; bay < 10; bay++) {
        const front = bay < 6,
          q = front ? bay : bay - 6
        const col = (5 * q + 7 * j + 3 * i) % 6,
          row = (7 * q + 3 * j + i) % 5
        const point = (a, h) =>
          front ? [x - 13.8 + 4.6 * (q + a), y + h, 8.428] : [x - 14.037, y + h, 4.5 * (q + a) - 9.6]
        const k = 0.53 + 0.75 * Math.sin(59 * j + 35 * i + 20.7 * bay) ** 2
        b.quad(
          m.homes,
          point(0, 0.15),
          point(1, 0.15),
          point(1, 3.31),
          point(0, 3.31),
          [k, 0.99 * k, 0.93 * k],
          col / 6,
          row / 5,
          (col + 1) / 6,
          (row + 1) / 5,
        )
        if (front) {
          box(x - 13.76 + 4.6 * q, y + 1.69, 8.64, 0.19, 3.25, 0.47, iron)
          ;(j + q + i) % 4 === 0 &&
            box(x - 11.5 + 4.6 * q, y + 2.87, 8.91, 4.46, 0.18, 0.96, [0.207, 0.127, 0.112])
        } else {
          box(x - 14.24, y + 1, 4.5 * q - 7.4, 0.1, 0.071, 4.54, silver)
          box(x - 14.15, y + 1.72, 4.5 * q - 9.5, 0.32, 3.32, 0.2, iron)
          ;(j + q + i) % 3 === 1 && box(x - 14.33, y + 0.63, 4.5 * q - 8.62, 0.66, 0.76, 0.95, metalGrey)
        }
      }
      for (const side of [-1, 1]) {
        box(x + 14.16 * side, y, -0.64, 1.25, 0.24, 18.45, iron)
        box(x + 14.78 * side, y + 0.12, -0.64, 0.04, 0.052, 18.45, [0.52, 0.31, 0.17])
        box(x + 14.83 * side, y + 1.4, 8, 0.12, 2.62, 0.17, [1, 0.86, 0.5])
        box(x + 13.66 * side, y + 1.71, 8.72, 0.41, 3.44, 0.7, [0.22, 0.215, 0.203])
        box(x + 13.69 * side, y + 1.4, 9.105, 0.225, 2.73, 0.19, amber)
      }
      for (let k = 0; k < 6; k++) {
        const u = x - 11.5 + 4.6 * k
        box(u, y + 1, 9.14, 4.55, 0.072, 0.06, silver)
        box(u - 2.24, y + 0.54, 9.12, 0.052, 1, 0.06, iron)
        ;(k + j) % 3 === 0 && box(u, y + 0.44, 8.8, 1.1, 0.75, 0.68, metalGrey)
      }
    }
    box(x, 66.67, -0.6, 28.5, 0.42, 18.8, cream)
    box(x, 66.86, 8.81, 28.54, 0.19, 0.1, amber)
    box(x - 14.25, 66.86, -0.6, 0.1, 0.19, 18.8, amber)
    box(x, 67.91, 0, 9.2, 2.6, 7, iron)
  }
  box(66, 28.7, 11.23, 132, 0.36, 1.42, silver)
  box(66, 28.94, 11.9, 132, 0.07, 0.09, amber)
  box(-0.31, 19.95, 9.13, 0.63, 13.86, 3.76, iron)
  b.quad(
    portal,
    [-0.64, 13.06, 7.28],
    [-0.64, 13.06, 10.98],
    [-0.64, 26.84, 10.98],
    [-0.64, 26.84, 7.28],
    [1.12, 1.15, 1.15],
  )
  box(-0.61, 19.96, 11.02, 0.079, 13.72, 0.06, aqua)
  box(66, 4.35, 12.08, 132, 0.37, 2.76, iron)
  for (let j = 0; j < 24; j++) {
    box(5.5 * j + 0.18, 2, 12, 0.35, 4.05, 0.35, iron)
    box(5.5 * j + 2.67, 4.11, 13, 0.033 + 4.7, 0.042, 0.16, [1, 0.79, 0.48])
  }
}

const metalGrey = [0.33, 0.36, 0.38]

function viaduct(b, m) {
  for (const s of [-1, 1]) {
    const z = 4.24 * s
    b.box(m.stone, -14, 22.2, z, 292, 1.61, 0.85, [0.71, 0.73, 0.74], 3)
    for (const k of [-1, 1]) {
      for (const h of [21.65, 22.07, 22.33]) {
        b.box(m.plain, -14, h, z + 0.48 * k, 292, 0.096, 0.1, iron)
      }
      b.box(m.plain, -14, 21.22, z + 0.325 * k, 292, 0.173, 0.156, silver)
    }
  }
  b.box(m.plain, -76, 21.1, 0, 153, 0.29, 2.05, iron)
  for (let x = -152; x < 0; x += 2.25) {
    b.box(m.plain, x, 21.52, 0, 0.14, 0.72, 1.6, iron)
    b.box(m.plain, x, 21.33, 4.96, 0.23, 0.52, 0.081, metalGrey)
  }
  for (let x = -144; x < 0; x += 27) {
    b.box(m.stone, x, 9.9, 0, 2.36, 20.5, 2.61, [1.12, 1.11, 1.04], 2.5)
    b.box(m.stone, x, 20.58, 0, 3, 1.33, 10.7, [1, 0.98, 0.96], 3)
    for (const s of [-1, 1]) {
      b.pipe(m.stone, [x, 17.63, 0.73 * s], [x, 20.22, 4.22 * s], 0.84, [1.07, 1.04, 0.98], 8, 1.21)
      b.box(m.plain, x, 21.35, 4.24 * s, 2.18, 0.16, 1.4, ink)
      b.box(m.plain, x, 19.95, 3.76 * s, 1, 0.062, 0.37, [1, 0.82, 0.54])
    }
  }
}

function terrace(b, m) {
  b.box(m.stone, 0, -8.12, 26, 250, 16, 76, [0.31, 0.41, 0.53], 5)
  b.quad(m.road, [-124, -0.05, 53], [124, -0.05, 53], [124, -0.05, 11], [-124, -0.05, 11], silver, 0, 0, 5, 1)
  for (let i = 0; i < 5; i++) {
    const left = -28 - 20 * i
    b.quad(
      m.plaque,
      [left, 0.06, 11.017],
      [left + 20, 0.06, 11.017],
      [left + 20, 4.95, 11.017],
      [left, 4.95, 11.017],
      cream,
    )
  }
  for (let i = 0; i < 6; i++) {
    const u = 26 * i - 55
    b.pipe(m.steel, [u, 0, 13.8], [u, 7.6, 13.8], 0.115, silver, 10, 0.055)
    b.pipe(m.steel, [u, 7.58, 13.8], [u, 8.28, 15.77], 0.056, iron)
    b.box(m.plain, u, 8.29, 15.84, 0.38, 0.14, 0.94, [1, 0.88, 0.56])
  }
  for (let i = -40; i <= 60; i += 2.5) {
    b.box(m.plain, i, 0.32, 13.22, 0.071, 0.66, 0.075, silver)
    b.box(m.plain, i, 0.61, 13.22, 2.55, 0.076, 0.062, iron)
    b.box(m.plain, i, 0.12, 13.22, 2.55, 0.09, 0.08, iron)
  }
  for (let j = 0; j < 4; j++) {
    const u = -26 - 15 * j
    b.box(m.stone, u, 1.12, -4, 15.1, 10.24, 12, [0.21, 0.33, 0.28], 4)
    b.box(m.plain, u, 6.29, 1.93, 14.96, 0.064, 0.19, amber)
  }
  for (let i = 0; i < 15; i++) {
    b.box(m.plain, 15 * i - 112, -0.037, 19, 7, 0.019, 0.14, silver)
  }
  for (let j = 0; j < 11; j++) {
    const x = 45 + 8 * j
    b.box(m.stone, x, 6.3, 44, 8.1, 13, 4.2, [0.48, 0.48, 0.5], 4)
    b.box(m.plain, x, 12.94, 41.81, 8.07, 0.071, 0.16, amber)
    b.box(m.flats, x, 19.12, 48, 8.05, 13, 12, [0.65, 0.66, 0.78], 13)
    b.quad(
      m.foliage,
      [x - 5, 11.32, 41.6],
      [x + 6, 11.32, 41.6],
      [x + 6, 19, 42.1],
      [x - 5, 19, 42.1],
      [0.77, 1, 0.8],
    )
  }
  for (let i = 0; i < 10; i++) {
    let x = -12 - 8 * i
    b.box(m.stone, x, 2.48, 7, 8, 5.02, 8, [0.29, 0.28, 0.28], 3)
    b.box(m.plain, x, 5.08, 7, 8.15, 0.21, 8.12, silver)
    b.box(m.plain, x, 4.94, 11.1, 7.85, 0.06, 0.105, amber)
    b.box(m.plain, x, 5.55, 6, 8.03, 1.1, 9, [0.059, 0.101, 0.059])
    for (let j = 0; j < 4; j++) {
      const u = x + 2 * j - 4,
        y = 5.17 + 1.14 * Math.sin(0.32 * u)
      b.quad(
        m.foliage,
        [u, y, 10.62],
        [u + 5.3, y, 10.68],
        [u + 5.3, y + 4.6, 9.49],
        [u, y + 4.6, 9.41],
        [0.94, 1.27, 0.83],
      )
      b.quad(
        m.foliage,
        [u + 4, y + 2, 7.49],
        [u - 1, y + 2, 7.42],
        [u - 1, y + 9, 3.43],
        [u + 4, y + 9, 3.5],
        [0.78, 0.94, 0.78],
      )
    }
  }
  for (let i = 0; i < 8; i++) {
    let u = 0 === i ? -18 : -40 - 18 * i
    b.box(m.flats, u, 18 + (i % 3) * 6, -48 - (i % 2) * 24, 16, 55 + (i % 4) * 5, 16, [0.61, 0.62, 0.66], 17)
  }
}

export function liziba(scene, m) {
  const station = new T.Group(),
    fixed = new Block(station)
  station.position.set(-17, -92.6, -311)
  station.rotation.y = 0.22
  stationBuilding(fixed, m)
  viaduct(fixed, m)
  for (const { pos } of fixed.data.values()) {
    for (let j = 1; j < pos.length; j += 3) {
      const h = pos[j]
      pos[j] = h >= 21 ? h + 2.120000000000001 : h > 0 ? (23.12 * h) / 21 : h
    }
  }
  fixed.flush()
  const bank = new T.Group(),
    wall = new Block(bank)
  terrace(wall, m)
  wall.flush()
  const traffic = new T.Group()
  for (let i = 0; i < 7; i++) {
    const body = new T.Group(),
      v = new Block(body),
      color = [iron, [0.86, 0.51, 0.091], [0.54, 0.6, 0.69]][i % 3]
    const shell = [
      [-2.27, 0.74, 0.63],
      [-2.07, 0.88, 0.77],
      [-1.64, 0.9, 0.86],
      [-0.98, 1.39, 0.78],
      [0.48, 1.42, 0.76],
      [1.25, 0.91, 0.87],
      [2.09, 0.79, 0.84],
      [2.29, 0.65, 0.65],
    ]
    for (let j = 1; j < shell.length; j++) {
      const [a, h, r] = shell[j - 1],
        [u, y, w] = shell[j]
      const glass = j >= 3 && j <= 5
      v.quad(
        m.plain,
        [a, h, -r],
        [a, h, r],
        [u, y, w],
        [u, y, -w],
        glass && 4 !== j ? [0.09, 0.155, 0.205] : color,
      )
      for (const s of [-1, 1]) {
        v.quad(m.plain, [a, 0.26, s * r], [u, 0.26, s * w], [u, 0.81, s * w], [a, 0.81, s * r], color)
        v.quad(
          m.plain,
          [a, 0.805, s * r],
          [u, 0.805, s * w],
          [u, y, s * w],
          [a, h, s * r],
          glass ? [0.044, 0.076, 0.107] : color,
        )
        v.pipe(m.plain, [a, h, s * r], [u, y, s * w], 0.04, color, 6)
      }
    }
    for (let s of [-1, 1]) {
      v.box(m.plain, 2.16 * s, 0.47, 0, 0.18, 0.46, 1.4, color)
      v.box(m.plain, 2.29 * s, 0.51, 0, 0.04, 0.137, 0.53, [0.06, 0.165, 0.337])
      v.box(m.plain, 2.26 * s, 0.25, 0, 0.085, 0.094, 1.35, ink)
      for (const k of [-1, 1]) {
        v.box(m.plain, 2.276 * s, 0.65, 0.481 * k, 0.07, 0.118, 0.372, s > 0 ? [1, 0.96, 0.68] : [1, 0.03, 0.01])
        v.box(m.plain, 1.01 * s, 1.082, 0.938 * k, 0.29, 0.127, 0.17, color)
        v.box(m.plain, 0.95 * s, 0.84, 0.87 * k, 1.72, 0.037, 0.05, silver)
        v.box(m.plain, 0.83 * s, 0.709, 0.88 * k, 0.26, 0.045, 0.055, iron)
      }
      v.box(m.plain, -0.13, 1.09, 0.8 * s, 0.083, 0.6, 0.073, iron)
      for (let k of [-1, 1]) {
        v.pipe(m.plain, [1.41 * s, 0.31, 0.77 * k], [1.41 * s, 0.31, 0.94 * k], 0.314, ink, 14)
        const rim = (n, r) => [1.41 * s + r * Math.cos(0.3927 * n), 0.31 + r * Math.sin(0.3927 * n), 0.945 * k]
        for (let n = 0; n < 16; n++) {
          v.quad(
            m.plain,
            rim(n, 0.316),
            rim(n + 1, 0.316),
            rim(n + 1, 0.169),
            rim(n, 0.169),
            [0.029, 0.042, 0.056],
          )
          v.quad(m.plain, rim(n, 0.169), rim(n + 1, 0.169), rim(n + 1, 0.0), rim(n, 0.0), n % 2 ? iron : silver)
        }
      }
    }
    v.flush()
    traffic.add(body)
  }
  station.add(traffic)
  const train = carriage(m),
    outbound = train.clone()
  outbound.rotation.y = Math.PI
  station.add(train, outbound, bank)
  scene.add(station)
  station.updateMatrixWorld()
  const at = (x, y, z) => station.localToWorld(new T.Vector3(x, y, z))
  let arrival = null
  return (d, time, camera, watch) => {
    const viewing = null !== watch
    station.visible = viewing || (d >= 166 && d <= 340)
    bank.visible = !0
    if (!station.visible) {
      arrival = null
      return
    }
    d < 219 && (arrival = null)
    d >= 219 && null === arrival && (arrival = time)
    const t = viewing ? watch % 32 : time - (arrival ?? time)
    traffic.children.forEach((car, i) => {
      const s = i % 2 ? -1 : 1
      car.position.set(((((viewing ? t : time) * ((i % 3) + 9) + 31 * i) % 164) - 82) * s, 0, 19 + 2.22 * s)
      car.rotation.y = 1 === s ? 0 : Math.PI
    })
    const f = viewing ? t : Math.max(-2, t + 1.04)
    const lead = f < 9 ? 10 * f - 30 : 93 - 33 * Math.pow(1 - clamp((f - 9) / 6.6, 0, 1), 2)
    train.position.set(lead, 25.12, 4.24)
    const away = Math.max(0, t - 18)
    outbound.position.set(3 - (away < 5 ? 1.04 * away * away : 26 + 10.4 * (away - 5)), 25.12, -4.24)
    if (viewing) {
      const a = camera.aspect
      const u = clamp(t / 4, 0, 1),
        ease = u * u * (3 - 2 * u)
      const pan = clamp((t - 18) / 9, 0, 1)
      const x = -37 - 4 * pan,
        z = 34 + 4 * pan
      camera.position.copy(at(x, 2.12, z))
      camera.lookAt(at(15 * ease - 16 - 21 * pan, 21.6 + 1.7 * ease, 6))
      camera.fov = a < 1 ? Math.min(92, 64 + 14 * (1 / a - 1)) : Math.min(72, Math.max(51, 109 / a))
      camera.updateProjectionMatrix()
    }
  }
}
