import { center, height, width } from './course.js'

const iron = [0.105, 0.141, 0.18],
  brass = [0.69, 0.36, 0.14],
  amber = [1, 0.64, 0.22],
  ice = [0.43, 0.85, 1]

const paint = [0.68, 0.074, 0.044],
  china = [0.79, 0.75, 0.6],
  stone = [0.37, 0.39, 0.41]

const at = (d, u, h) => [center(d) + u, height(d) + h, -d]

export const openBank = (d) => d >= 432 && d < 864

export const viaduct = (d) => d >= 1296 && d < 1668

export const crossing = (d) => d >= 552 && d < 744

export function fittings(b, m, x, y, z, w, tall) {
  const body = tall ? 1.82 : 0.49
  for (const sign of [-1, 1]) {
    const u = x + sign * (w / 2 - 0.124)
    b.box(m.plain, u, y - 0.065, z, 0.33, 0.19, 0.66, iron)
    b.box(m.plain, u, y + 0.035, z + 0.23, 0.29, 0.053, 0.153, brass)
    b.box(m.plain, u, y + body + 0.014, z, 0.25, 0.051, 0.33, iron)
    for (const a of [-0.085, 0.085]) {
      b.pipe(m.steel, [u + a, y + 0.06, z + 0.233], [u + a, y + 0.093, z + 0.233], 0.025, china, 6)
    }
    if (tall) {
      b.box(m.plain, u, y + 0.91, z + 0.194, 0.085, 1.79, 0.053, iron)
      for (let i = 0; i < 4; i++) {
        b.box(m.plain, u, y + 0.21 + 0.46 * i, z + 0.226, 0.055, 0.18, 0.024, ice)
      }
      b.pipe(m.steel, [u, y + 0.09, z - 0.36], [u, y + 1.05, z - 0.16], 0.052, iron)
    } else {
      b.box(m.plain, u, y + 0.518, z + 0.03, 0.198, 0.115, 0.28, paint)
      b.box(m.plain, u, y + 0.53, z + 0.18, 0.16, 0.063, 0.03, [1, 0.18, 0.035])
    }
  }
  b.box(m.steel, x, y + 0.028, z + 0.155, w, 0.05, 0.038, brass)
  tall || b.box(m.steel, x, y + 0.478, z + 0.153, w, 0.036, 0.034, china)
}

function ferry(b, m, x, y, z) {
  const box = (u, h, v, w, k, l, col) => b.box(m.plain, x + u, y + h, z + v, w, k, l, col)
  for (let j = 0; j < 5; j++) {
    const w = 3.7 - Math.abs(j - 2) ** 2 * 0.54
    box(0, 0.29, 2 * j - 4, w, 0.88, 2.03, iron)
    box(0, 0.64, 2 * j - 4, w + 0.08, 0.15, 2.04, paint)
    box(0, 0.8, 2 * j - 4, w + 0.17, 0.18, 2.1, china)
  }
  box(0, 1.53, 0, 2.93, 1.4, 5.79, china)
  box(0, 2.31, 0, 3.27, 0.25, 6.14, paint)
  box(0, 1.77, 2.91, 2.57, 0.73, 0.06, amber)
  for (const side of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      box(1.48 * side, 1.76, 1.11 * i, 0.09, 0.78, 0.94, 1 === i ? ice : amber)
      box(1.82 * side, 1, 1.14 * i, 0.06, 0.66, 0.06, iron)
    }
    box(1.82 * side, 1.33, 0, 0.065, 0.06, 5.2, china)
  }
  box(0, 3, 0, 0.08, 1.5, 0.08, iron)
  box(0, 3.73, 0, 0.17, 0.19, 0.17, amber)
}

function river(b, m, d) {
  const p = (u, l) => [center(l) + u, -115, -l]
  for (const side of [-1, 1]) {
    const far = side < 0 ? 117 : 64
    b.quad(m.water, p(0, d), p(side * far, d), p(side * far, d + 6), p(0, d + 6), ice)
    if (d % 24 === 0) {
      const x = center(d) + side * (side < 0 ? 62 : 47)
      const h = 9 + 29 * Math.abs(Math.sin(2.78 * d + side))
      b.box(m.flats, x, h / 2 - 115, -d, 14, h, 15, [0.53, 0.66, 0.82], 16)
      b.box(m.plain, x, -115 + h, -d, 14.3, 0.39, 15.2, d % 54 ? ice : amber)
      b.box(m.stone, x, -114.54, -d, 19, 2, 19, stone, 4)
    }
  }
  ;(492 !== d && 618 !== d && 786 !== d) || ferry(b, m, center(d) - 16, -115, -d)
}

function bridge(b, m, d, side) {
  const u = 4.35 * side
  const rail = (l, h) => at(l, u, h)
  const arch = (l) => 1.2 + 12 * Math.sin((Math.PI * ((l - 552) % 96)) / 96)
  const beam = (a, c, r, col) => b.pipe(m.plain, a, c, r, col, 8)
  for (const l of [d, d + 3]) {
    const a = rail(l, arch(l)),
      c = rail(l + 3, arch(l + 3))
    beam(a, c, 0.225, paint)
    beam(rail(l, arch(l) + 0.21), rail(l + 3, arch(l + 3) + 0.21), 0.037, amber)
    beam(rail(l, 0), a, 0.043, iron)
    if (1 === side && (l - 552) % 12 === 0 && arch(l) > 6) {
      beam(a, at(l, -u, arch(l)), 0.14, paint)
      beam(rail(l, arch(l) - 0.18), at(l, -u, arch(l) - 0.18), 0.035, amber)
    }
  }
  beam(rail(d, 0.27), rail(d + 6, 0.27), 0.23, paint)
  if ((d - 552) % 24 === 0) {
    const [x, y, z] = rail(d, 0)
    ;(d - 552) % 96 === 0 && b.box(m.plain, x, y + 0.86, z, 0.94, 1.14, 1.16, paint)
    b.box(m.stone, x, y - 11, z, 1.21, 22, 1.48, stone, 3)
    b.box(m.plain, x, y - 0.45, z, 1.78, 0.58, 1.81, paint)
    for (let j = 0; j < 3; j++) {
      b.box(m.plain, x, y + 0.44 + 0.17 * j, z, 0.83, 0.083, 0.84, amber)
    }
  }
}

function kiosk(b, m, d, side) {
  const [x, y, z] = at(d, side * (width(d) + 1.23), 0)
  const box = (u, h, v, w, k, l, col) => b.box(m.plain, x + u * side, y + h, z + v, w, k, l, col)
  box(0, -1, 0, 1.61, 2.1, 3.5, iron)
  box(0, 0.5, 0, 1.32, 0.99, 2.81, [0.23, 0.092, 0.054])
  box(0, 1, 0, 1.48, 0.094, 2.98, brass)
  for (const v of [-1.33, 1.33]) {
    box(-0.6, 1.66, v, 0.078, 1.43, 0.075, iron)
  }
  for (let i = 0; i < 12; i++) {
    const h = y + 2.27,
      z0 = z - 1.56 + 0.26 * i,
      col = i % 2 ? paint : china
    b.quad(
      m.plain,
      [x - 0.86 * side, h, z0],
      [x + 0.75 * side, h + 0.44, z0],
      [x + 0.75 * side, h + 0.44, z0 + 0.26],
      [x - 0.86 * side, h, z0 + 0.26],
      col,
    )
    box(-0.86, 2.17, 0.26 * i - 1.43, 0.04, 0.21, 0.26, col)
  }
  box(-0.62, 2.12, 0, 0.094, 0.068, 2.51, amber)
  for (let i = -1; i <= 1; i++) {
    const base = [x - 0.31 * side, y + 1.06, z + 0.75 * i]
    for (let j = 0; j < 3; j++) {
      const v = base[1] + 0.137 * j
      b.pipe(m.plain, [base[0], v, base[2]], [base[0], v + 0.121, base[2]], 0.27, brass, 12, 0.285)
    }
    box(-0.31, 1.46, 0.75 * i, 0.53, 0.04, 0.55, china)
    box(-0.31, 1.51, 0.75 * i, 0.1, 0.07, 0.13, iron)
  }
}

export function district(b, m, d) {
  openBank(d) && river(b, m, d)
  const fly = viaduct(d)
  for (const side of [-1, 1]) {
    crossing(d) && bridge(b, m, d, side)
    if (fly) {
      const edge = (l) => at(l, side * (width(l) + 0.35), 1.35)
      b.pipe(m.steel, edge(d), edge(d + 6), 0.065, iron)
      b.pipe(m.plain, edge(d), at(d, side * (width(d) + 0.35), 0), 0.068, iron)
      const [x, y, z] = edge(d)
      b.box(m.plain, x, y, z, 0.18, 0.29, 0.18, d % 12 ? amber : ice)
      if (d % 12 === 0) {
        const h = 7 + 29 * Math.sin(0.052 * d + side)
        b.box(m.flats, x + 21 * side, y + h - 41, z, 15, 80, 11, [0.67, 0.77, 0.91], 14)
        b.box(m.plain, x + 21 * side, y + h - 0.83, z, 15.1, 0.13, 11.1, d % 36 ? ice : amber)
        b.box(m.stone, x + 21 * side, y + h, z, 7, 2.2, 6, stone, 3)
        b.box(m.plain, x + 21 * side, y + h + 2, z, 0.09, 4, 0.09, iron)
        b.box(m.plain, x + 21 * side, y + h + 4, z, 0.24, 0.24, 0.24, paint)
      }
    }
  }
  d >= 876 && d < 1284 && d % 24 === 12 && kiosk(b, m, d, d % 48 === 12 ? 1 : -1)
  if ((fly || openBank(d)) && d % 12 === 0) {
    const x = center(d),
      y = height(d)
    b.box(m.stone, x, y - 1, -d, 8.5, 1.26, 1.89, stone, 4)
    b.box(m.stone, x, y - 31, -d, 2.51, 60, 1.55, stone, 4)
  }
}
