import { district, openBank, crossing, viaduct, fittings } from './riverside.js'

import { liziba } from './liziba.js'

import * as T from './three.module.min.js'

import { Block, path } from './render.js'

import { center as X, height as Y, width, obstacles, high, L } from './course.js'

const gold = [1, 0.65, 0.26],
  wood = [0.17, 0.086, 0.066],
  roof = [0.075, 0.108, 0.14],
  neon = [0.16, 0.96, 1],
  red = [1, 0.066, 0.11],
  metal = [0.14, 0.16, 0.185],
  white = [1, 1, 1]

let seed = 223

const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296

function textures(m) {
  const canvas = (w, h, paint) => {
    let c = document.createElement('canvas')
    c.width = w
    c.height = h
    paint(c.getContext('2d'), w, h)
    let t = new T.CanvasTexture(c)
    t.anisotropy = 5
    return m.surface(t)
  }
  const names = [
    '山城小面',
    '夜重庆',
    '江畔旅社',
    '老火锅',
    '南岸茶馆',
    '雾都',
    '两江夜市',
    '渝中',
    '十八梯',
    '索道口',
    '下半城',
    '望江楼',
  ]
  const signs = canvas(1536, 768, (g) => {
    names.forEach((name, i) => {
      const x = 128 * i,
        hue = ['#ff3738', '#09dbff', '#ffae24', '#ff2469'][i % 4]
      g.fillStyle = '#100e17'
      g.fillRect(x, 0, 128, 768)
      g.strokeStyle = hue
      g.lineWidth = 3
      g.shadowColor = hue
      g.shadowBlur = 12
      g.strokeRect(x + 10, 10, 108, 748)
      g.font = 'bold 90px Microsoft YaHei, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (let j = 0; j < name.length; j++) {
        g.fillStyle = hue
        g.shadowBlur = 23
        for (let l = 0; l < 3; l++) {
          g.fillText(name[j], x + 64, (684 * (j + 0.5)) / name.length + 40)
        }
        g.shadowBlur = 3
        g.fillStyle = '#fff4dd'
        g.fillText(name[j], x + 64, (684 * (j + 0.5)) / name.length + 40)
      }
    })
  })
  const barrier = canvas(512, 128, (g, w, h) => {
    g.fillStyle = '#262129'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ff5126'
    g.fillRect(0, 0, w, 10)
    g.fillRect(0, h - 10, w, 10)
    g.fillStyle = '#ffdb92'
    for (let i = -55; i < w; i += 80) {
      g.beginPath()
      g.moveTo(i, 102)
      g.lineTo(i + 48, 26)
      g.lineTo(i + 88, 26)
      g.lineTo(i + 40, 102)
      g.fill()
    }
  })
  const finish = canvas(1024, 180, (g, w, h) => {
    g.fillStyle = '#08151a'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#f6e6bd'
    g.font = 'bold 79px Microsoft YaHei'
    g.textAlign = 'center'
    g.fillText('重庆夜骑   /   1 728 m', 512, 125)
    for (let i = 0; i < 16; i++) {
      for (let j = 0; j < 4; j++) {
        ;(i + j) % 2 && g.fillRect((i < 8 ? 0 : 944) + (i % 4) * 20, 45 * j, 20, 45)
      }
    }
  })
  const turn = canvas(512, 256, (g, w, h) => {
    g.fillStyle = '#071b25'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#aaffee'
    g.shadowBlur = 16
    g.shadowColor = '#07fffb'
    for (let j = 0; j < 3; j++) {
      g.save()
      g.translate(40 + 154 * j, 0)
      g.beginPath()
      g.moveTo(0, 35)
      g.lineTo(52, 35)
      g.lineTo(135, 128)
      g.lineTo(52, 221)
      g.lineTo(0, 221)
      g.lineTo(79, 128)
      g.fill()
      g.restore()
    }
  })
  return {
    signs,
    barrier,
    finish,
    turn,
  }
}

function wire(b, m, a, c, sag = 0.6, thick = 0.032, col = metal) {
  let p = a
  for (let i = 1; i <= 10; i++) {
    const t = i / 10,
      q = a.map((n, j) => n + (c[j] - n) * t - (1 === j ? sag * t * (1 - t) * 4 : 0))
    const high = ([x, y, z]) => [x, y + thick, z]
    b.quad(m.plain, p, q, high(q), high(p), col)
    p = q
  }
}

function lantern(b, m, x, y, z, r = 0.225) {
  m.lighting.lamp(x, y, z, 3.54, [1, 0.12, 0.022], 0.67, 1.38)
  if (b) {
    for (let j = 0; j < 6; j++) {
      let a = (Math.PI * j) / 6,
        c = a + Math.PI / 6
      const ring = (t, u) => [
        x + r * Math.sin(t) * Math.sin(u),
        y + 1.29 * r * Math.cos(t),
        z + r * Math.sin(t) * Math.cos(u),
      ]
      for (let k = 0; k < 10; k++) {
        let u = (k * Math.PI) / 5,
          v = u + Math.PI / 5
        b.quad(
          m.lantern,
          ring(a, u),
          ring(a, v),
          ring(c, v),
          ring(c, u),
          white,
          k / 10,
          j / 6,
          (k + 1) / 10,
          (j + 1) / 6,
        )
      }
    }
    for (const s of [-1, 1]) {
      b.box(m.plain, x, y + s * r * 1.23, z, 0.96 * r, 0.056, 0.96 * r, [0.42, 0.18, 0.045])
    }
    for (let j = 0; j < 3; j++) {
      const a = 0.025 * (j - 1)
      b.pipe(
        m.plain,
        [x, y - 1.31 * r, z],
        [x + a, y - r * (2.35 - 0.16 * Math.abs(j - 1)), z + 0.03],
        0.008,
        1 === j ? gold : red,
        5,
        0.013,
      )
    }
    b.pipe(m.plain, [x, y - 1.38 * r, z], [x, y - 1.64 * r, z], 0.037, gold)
  }
}

function vine(b, m, x, y, z, w) {
  const s = Math.sign(x - X(-z))
  for (let k = 0; k < 3; k++) {
    const h = y - 0.2 * k,
      a = z + 0.44 * k
    b.quad(
      m.foliage,
      [x, h - 0.64, a - 0.91 * s],
      [x, h - 0.64, a + s * w],
      [x - 0.17 * s, h + 0.53, a + s * w],
      [x - 0.17 * s, h + 0.53, a - 0.91 * s],
      [1.34, 1.1, 0.73],
    )
  }
}

function block(b, m, i, side) {
  const d = 6 * i + 3,
    z = -d,
    y = Y(d)
  if (viaduct(d) || crossing(d) || (openBank(d) && side < 0)) {
    return
  }
  if (d >= 225 && d <= 323 && (1 === side || d > 265)) {
    return
  }
  if ((i >= 33 && i <= 37) || (i >= 168 && i <= 174)) {
    if (!b) {
      return
    }
    const cx = X(d),
      e = 4.9 * side
    b.box(m.stone, cx + e, y - 1, z, 1.35, 13, 6.7, [0.51, 0.45, 0.4], 3.3)
    b.box(m.stone, cx, y + 5.7, z, 13, 1.3, 6.25, [0.32, 0.36, 0.42], 3.2)
    b.box(m.plain, cx + 0.78 * e, y + 1.68, z, 0.16, 6.3, 0.49, metal)
    for (let k = 0; k < 3; k++) {
      b.box(m.plain, cx + side * (2.1 + 0.33 * k), y + 4.93, z, 0.135, 0.23, 6.34, metal)
      b.box(m.plain, cx + 3.75 * side, y + 0.31 * k, z, 0.08, 0.094, 6.4, 1 === k ? red : metal)
    }
    b.box(m.plain, cx + 1.67 * side, y + 4.89, z, 0.12, 0.071, 4.6, [0.66, 0.92, 1])
    b.box(m.plain, cx + 3.71 * side, y + 2.8, z, 0.054, 2.53, 0.29, neon)
    33 === i && b.box(m.flats, cx, y + 11.08, z, 26, 10, 6, [0.91, 0.9, 0.94], 16)
    return
  }
  const edge = side > 0 ? Math.max(X(d - 3), X(d), X(d + 3)) : Math.min(X(d - 3), X(d), X(d + 3))
  const airy =
    (i < 10 && side > 0) ||
    (i >= 12 && i < 16) ||
    (i >= 22 && i < 29 && side < 0) ||
    (i >= 41 && i < 50 && side > 0) ||
    (i > 58 && i < 72 && side < 0) ||
    (d >= 864 && d < 1296 && i % 8 < 2 && side > 0)
  const x = edge + side * (airy ? 5.3 : 3.94 + 0.62 * rnd())
  const base = airy ? y - 9 - 4 * rnd() : y - 1.36
  const box = (u, v, l, w, h, t, col, mat = m.plain, scale = 1) =>
    b.box(mat, x + side * u, base + v, z + l, w, h, t, col, scale)
  const face = (mat, u, v, l, w, h, col, U = 0, V = 1) => {
    let a = x + side * u,
      p = z + l - (side * w) / 2,
      q = z + l + (side * w) / 2
    b.quad(mat, [a, base + v, p], [a, base + v, q], [a, base + v + h, q], [a, base + v + h, p], col, U, 0, V, 1)
  }
  const j = (((3 * i + (side > 0 ? 1 : 0)) % 5) + 5) % 5
  if (airy && i % 3 === 1) {
    if (!b) {
      return
    }
    const s = x + 3.4 * side
    b.box(m.flats, s, base - 5, z, 7, 15, 6, [0.63, 0.65, 0.8], 15)
    b.box(m.plain, s, base + 2.55, z, 7.3, 0.06, 6.2, gold)
    b.box(m.stone, s, base + 3, z, 7.3, 0.82, 6.2, [0.39, 0.35, 0.38], 4)
    for (let l = 0; l < 3; l++) {
      b.box(m.plain, s + side * (l - 1) * 1.67, base + 4, z, 1.22, 1.43, 1.66, metal)
    }
    return
  }
  if (!((i >= 10 && i <= 12) || (i >= 33 && i < 36) || (i >= 49 && i < 52) || (i >= 68 && i <= 71))) {
    if (i % 2 === Number(side > 0) || 0 === i) {
      const s = (((5 * i + (side > 0 ? 1 : 8)) % 12) + 12) % 12,
        u = x - 1.15 * side
      const neonTint = [
        [1, 0.046, 0.036],
        [0.025, 0.64, 1],
        [1, 0.496, 0.086],
        [1, 0.054, 0.31],
      ][s % 4]
      m.lighting.lamp(u, base + 4.42, z + 0.86, 6.4, neonTint, 0.97, 2.65)
      m.lighting.lamp(u, base + 2.49, z + 0.86, 5.6, neonTint, 0.53)
    }
    if (b) {
      box(4.02, -7.01, 0, 8, 14, 6.01, [0.43, 0.38, 0.42], m.stone, 3.8)
      box(4.02, 2.96, 0, 8, 5.92, 6, [0.41, 0.37, 0.366], m.stone, 3)
      face(
        (i + Number(side > 0)) % 4 < 2 && 0 !== i ? m.market : m.shops,
        0,
        0,
        0,
        6,
        5.96,
        [1.05, 1.03, 1.05],
        j / 5 + 0.004,
        (j + 1) / 5 - 0.004,
      )
      if (i % 3 === 1 || i % 7 === 0) {
        const tile = (5 * i + (side > 0 ? 0 : 1)) % 3
        face(m.arcade, -0.04, 0, 0, 5.93, 3.71, [1.13, 1.08, 1.01], tile / 3 + 0.004, (tile + 1) / 3 - 0.004)
      }
      box(-0.62, -0.15, 0, 1.42, 0.3, 6, [0.69, 0.56, 0.42], m.stone, 3)
      for (let k = 0; k < 7; k++) {
        const off = 2.83 - 0.94 * k
        box(-0.37, 3.52, off, 0.71, 0.12, 0.125, wood)
        box(-0.64, 3.51, off, 0.13, 0.11, 0.13, [0.71, 0.37, 0.11])
        k % 2 === 0 && box(-0.13, 4.99, off, 0.08, 1.67, 0.071, wood)
      }
      if (!airy) {
        for (let floor = 0; floor < 2; floor++) {
          const y0 = 2.7 * floor + 0.47,
            wall = x + 2.97 * side
          const a = wall - 1.74,
            c = wall + 1.74,
            h = base + y0,
            l = z + 3.013
          const k = (((i + 3 * floor) % 6) + 6) % 6,
            t = (((7 * i + floor) % 5) + 5) % 5
          b.quad(
            m.homes,
            [a, h, l],
            [c, h, l],
            [c, h + 2.65, l],
            [a, h + 2.65, l],
            [0.78, 0.73, 0.69],
            k / 6,
            t / 5,
            (k + 1) / 6,
            (t + 1) / 5,
          )
          box(2.97, y0, 3.12, 3.65, 0.15, 0.36, metal)
          box(2.97, y0 + 2.63, 3.18, 3.61, 0.119, 0.4, wood)
          for (const u of [1.19, 4.73]) {
            box(u, y0 + 1.32, 3.07, 0.115, 2.61, 0.16, metal)
          }
        }
      }
      for (let k of [-2.89, 2.89]) {
        box(-0.1, 3, k, 0.22, 6, 0.175, wood)
        box(-0.4, 3.64, k, 0.78, 0.18, 0.16, wood)
        box(-0.3, 4.15, k, 0.64, 0.09, 0.13, gold)
      }
      for (let v of [3.78, 5.98]) {
        let r = v > 5 ? 1.18 : 0.79
        box(0.45 * -r, v, 0, r, 0.17, 6.12, wood)
        box(-r, v + 0.06, 0, 0.07, 0.055, 6.08, gold)
        for (let j = 0; j < 36; j++) {
          let l = z - 3 + j / 6,
            u = x + 0.3 * side,
            a = x - side * r
          b.quad(
            m.plain,
            [a, base + v + 0.1, l],
            [u, base + v + 0.57, l],
            [u, base + v + 0.57, l + 0.17],
            [a, base + v + 0.1, l + 0.17],
            j % 2 ? roof : metal,
          )
          box(-r, v + 0.13, l, 0.095, 0.086, 0.095, metal)
        }
      }
      if (!airy) {
        box(0.46, 3, 3.055, 0.14, 6, 0.11, metal)
        for (let j = 0; j < 3; j++) {
          box(0.46, 1.5 + 1.67 * j, 3.055, 0.18, 0.045, 0.17, [0.48, 0.305, 0.18])
        }
        box(1.33, 3.41, 3.18, 1.12, 0.68, 0.37, [0.39, 0.39, 0.365])
        for (let j = 0; j < 12; j++) {
          box(1.22, 3.14 + 0.047 * j, 3.375, 0.75, 0.021, 0.02, [0.1, 0.11, 0.127])
        }
        for (let j = 0; j < 4; j++) {
          box(1.29 + 0.085 * j, 3.4, 3.391, 0.014, 0.61, 0.025, metal)
        }
        box(2.08, 1.56, 3.03, 0.74, 0.95, 0.062, [0.14, 0.19, 0.22])
        box(2.08, 1.74, 3.08, 0.56, 0.31, 0.052, [0.084, 0.095, 0.12])
      }
      box(-0.43, 4.4, 0, 0.08, 0.06, 6, wood)
      for (let k = -3; k < 3; k += 0.28) {
        box(-0.43, 4.16, k, 0.043, 0.5, 0.05, wood)
      }
      if (i % 3 !== 2) {
        for (const k of [-2.17, 2.17]) {
          box(-0.63, 3.38, k, 0.028, 0.9, 0.027, wood)
          lantern(b, m, x - 0.63 * side, base + 2.91, z + k, 0.253)
        }
      }
      if (i % 2 === Number(side > 0) || 0 === i) {
        const s = (((5 * i + (side > 0 ? 1 : 8)) % 12) + 12) % 12,
          u = x - 1.15 * side
        box(-0.58, 5.54, 0.7, 1.14, 0.075, 0.09, metal)
        box(-1.15, 4.66, 0.7, 0.99, 3.72, 0.162, metal)
        b.quad(
          m.signs,
          [u - 0.47, base + 2.84, z + 0.79],
          [u + 0.47, base + 2.84, z + 0.79],
          [u + 0.47, base + 6.48, z + 0.79],
          [u - 0.47, base + 6.48, z + 0.79],
          white,
          (s + 0.01) / 12,
          0.005,
          (s + 0.99) / 12,
          0.995,
        )
      }
      i % 3 !== 1 && vine(b, m, x - 0.52 * side, base + 4.71, z - 1, 1.63)
      if (i % 2 === 0 && !airy) {
        let H = airy ? 10 : 14 + 14 * rnd()
        box(10, 0.5 * H - 5, 0, 13, H + 12, 12, [0.67, 0.74, 0.81], m.flats, 18)
        for (let j = 0; j < 3; j++) {
          box(3.42, 0.5 * H - 5, 4.7 - 4.17 * j, 0.24, H + 11, 0.19, metal)
        }
        for (let floor = 0; floor < Math.floor(H / 3); floor++) {
          const a = x + 10 * side,
            l = z + 6.01,
            h = base + 3 * floor
          const u = (3 * floor + 4 * i) % 5
          b.quad(
            m.homes,
            [a - 6.5, h, l],
            [a + 6.5, h, l],
            [a + 6.5, h + 3, l],
            [a - 6.5, h + 3, l],
            [0.74, 0.76, 0.81],
            0,
            u / 5,
            0.667,
            (u + 1) / 5,
          )
          box(10, 3 * floor, 6.17, 13, 0.18, 0.4, metal)
        }
        for (let v = 0; v < H; v += 3) {
          box(3.46, v + 0.7, 0, 0.32, 0.18, 12, metal)
        }
      }
      if (i % 3 === 0 && !airy) {
        const h = y + 23 * rnd()
        b.box(m.flats, x + 30 * side, h - 18, z, 22, 44, 19, [0.63, 0.73, 0.85], 19)
        b.box(m.plain, x + 19 * side, h - 1, z + 9.51, 0.08, 9, 0.15, side > 0 ? red : neon)
      }
    } else {
      if (i % 3 !== 2) {
        for (const k of [-2.17, 2.17]) {
          lantern(null, m, x - 0.63 * side, base + 2.91, z + k, 0.253)
        }
      }
      m.lighting.lamp(x - 0.4 * side, base + 1.83, z, 5.6, [1, 0.41, 0.111], 0.48)
    }
  }
}

function tree(b, m, x, y, z, side) {
  const bark = [0.36, 0.28, 0.19]
  b.pipe(m.stone, [x, y - 2, z], [x - 0.28 * side, y + 4.1, z - 0.25], 0.24, bark, 9, 0.13)
  for (let i = 0; i < 9; i++) {
    const a = 2.4 * i,
      h = y + 4.34 + (i % 4) * 0.67
    const cx = x + 1.09 * Math.sin(a) - 0.51 * side,
      cz = z + 1.13 * Math.cos(a)
    b.pipe(m.stone, [x - 0.21 * side, y + 2.8, z - 0.2], [cx, h, cz], 0.092, bark, 7, 0.043)
    for (let j = 0; j < 2; j++) {
      const dx = 3.55 * Math.cos(a + j) - 0.57 * side,
        dz = 3.55 * Math.sin(a + j),
        off = 0.43 * (j - 0.5)
      b.quad(
        m.foliage,
        [cx, h - 0.84, cz],
        [cx + dx, h - 0.94 + off, cz + dz],
        [cx + dx, h + 1.7, cz + dz - 0.27],
        [cx, h + 1.64, cz - 0.27],
        [1.13, 1.09, 0.89],
      )
    }
  }
}

function span(b, m, d, train = !1) {
  const x = X(d),
    y = Y(d),
    z = -d
  for (const side of [-1, 1]) {
    b.box(m.stone, x + 5 * side, y - 4, z, 1.3, 18, 1.8, [0.37, 0.38, 0.46], 4)
    b.box(m.plain, x + 4.3 * side, y + 2, z + 0.93, 0.13, 3.4, 0.05, side > 0 ? red : neon)
  }
  b.box(m.stone, x, y + 5.77, z, 115, 1.4, 4, [0.53, 0.51, 0.54], 4)
  b.box(m.plain, x, y + 5.4, z + 2.04, 114, 0.075, 0.09, train ? neon : gold)
  for (let k = -1; k <= 1; k++) {
    b.box(m.plain, x, y + 5.02, z + k, 81, 0.24, 0.16, metal)
  }
  if (!train) {
    b.box(m.flats, x, y + 9.46, z, 33, 6, 4, [0.95, 0.84, 0.83], 14)
    for (let k = -10; k < 11; k += 2) {
      lantern(b, m, x + k, y + 6.09, z + 2.18)
    }
  }
}

export function city(scene, m) {
  Object.assign(m, textures(m))
  const blocks = new Map()
  function build(i, lightsOnly = !1) {
    seed = 223 + 503 * i
    const g = new T.Group(),
      b = lightsOnly ? null : new Block(g),
      start = 24 * i
    b && path(b, m, start, start + 24)
    for (let j = 4 * i; j < 4 * i + 4; j++) {
      seed = 223 + 503 * j
      for (let s of [-1, 1]) {
        seed = 41 + 173 * j + s
        block(b, m, j, s)
      }
      const d = 6 * j,
        x = X(d),
        y = Y(d),
        z = -d
      if (!b && crossing(d) && d % 12 === 0) {
        for (const side of [-1, 1]) {
          m.lighting.lamp(x + 3.87 * side, y + 1.24, z, 6.8, [1, 0.28, 0.066], 0.86, 1.37)
        }
      }
      b && district(b, m, d)
      if (
        (d >= 870 && d <= 1284 && j % 5 === 2) ||
        282 === j ||
        285 === j ||
        [2, 7, 8, 9, 17, 27, 28, 31, 54, 55, 64, 68].includes(j)
      ) {
        if (b) {
          for (const s of [-1, 1]) {
            b.box(m.plain, x + 3.5 * s, y + 2.55, z, 0.088, 6.6, 0.093, metal)
          }
        }
        b && wire(b, m, [x - 3.55, y + 5.7, z], [x + 3.55, y + 5.7, z], 1.14, 0.026, wood)
        for (let k = -3; k <= 3; k++) {
          lantern(b, m, x + k, y + 4.28 + k * k * 0.09, z, 0.208)
        }
      }
      if (b && !openBank(d) && !viaduct(d) && j % 3 === 0 && (d < 225 || d > 316)) {
        for (let n = 0; n < 3; n++) {
          wire(
            b,
            m,
            [x - 7, y + 6 + 0.16 * n, z],
            [x + 9, y + 7 + 0.12 * n, z - 5 - 0.52 * n],
            1.5 + 0.21 * n,
            0.034,
            [0.028, 0.037, 0.045],
          )
        }
      }
      b && [12, 20, 58, 67, 151, 199, 211, 279].includes(j) && span(b, m, d, 12 === j || 51 === j)
      if (
        b &&
        !openBank(d) &&
        !viaduct(d) &&
        j > 1 &&
        j % 4 === 1 &&
        (j < 32 || j > 37) &&
        (d < 225 || d > 316)
      ) {
        const s = j % 8 === 1 ? 1 : -1
        tree(b, m, x + s * (width(d) + 0.89), y, z, s)
      }
      if (j % 3 === 1 && (j < 32 || j > 37) && (d < 229 || d > 312)) {
        const side = j % 2 ? 1 : -1
        const a = x + side * (width(d) + 0.24)
        const cool = openBank(d) || viaduct(d)
        m.lighting.lamp(a - 0.32 * side, y + 3.52, z, 7, cool ? [0.41, 0.77, 1] : [1, 0.84, 0.61], 0.64, 1.54)
        if (!b) {
          continue
        }
        b.pipe(m.steel, [a, y - 0.32, z], [a, y + 3.72, z], 0.074, metal, 10, 0.044)
        b.pipe(m.steel, [a, y, z], [a, y + 0.31, z], 0.167, metal, 10, 0.12)
        b.pipe(m.steel, [a, y + 3.16, z], [a - 0.46 * side, y + 3.67, z], 0.024, metal)
        for (const u of [0.33, 0.39, 3.13]) {
          b.pipe(m.steel, [a, y + u, z], [a, y + u + 0.044, z], 0.085, gold)
        }
        b.box(m.plain, a - 0.3 * side, y + 3.7, z, 0.69, 0.105, 0.18, metal)
        b.box(m.plain, a - 0.32 * side, y + 3.64, z, 0.57, 0.054, 0.14, [1, 0.92, 0.75])
      }
    }
    for (const [d, u, w] of obstacles) {
      if (b && !high(d) && d - 9 >= start && d - 9 < start + 24) {
        for (let k = 0; k < 2; k++) {
          const l = d - 9.5 + 0.5 * k,
            x = X(l) + u,
            y = Y(l) + 0.012,
            H = Y(l + 0.5) - Y(l)
          const dh = H > 0 ? 0.36 * H : 0
          b.quad(
            m.plain,
            [x - 0.82, y + dh, -l - 0.06],
            [x + 0.82, y + dh, -l - 0.06],
            [x + 0.82, y + dh, -l - 0.18],
            [x - 0.82, y + dh, -l - 0.18],
            [1, 0.78, 0.24],
          )
        }
      }
      if (b && high(d) && d - 6 >= start && d - 6 < start + 24) {
        const side = -Math.sign(u)
        for (let j = 0; j < 6; j++) {
          const l = d - 6 + j,
            h = Y(l) + 0.022,
            rise = Y(l + 0.5) - Y(l)
          const point = (v, t) => [X(l) + side * (width(l) - 0.47 + v), h + Math.max(0, rise) * t * 2, -l - t]
          b.quad(m.plain, point(0, 0), point(0.115, 0), point(0.115, 0.32), point(0, 0.32), neon)
        }
      }
      if (d < start || d >= start + 24) {
        continue
      }
      const y = Y(d),
        x = X(d) + u,
        z = -d
      b && fittings(b, m, x, y, z, w, high(d))
      if (high(d)) {
        const dir = u > 0 ? -1 : 1,
          xx = x + dir * w * 0.5
        m.lighting.lamp(xx, y + 0.98, z + 0.27, 3.45, [0.03, 0.74, 0.95], 0.71, 1.19)
        if (!b) {
          continue
        }
        b.box(m.stone, x, y + 0.91, z, w, 1.82, 0.32, [0.23, 0.31, 0.35], 3)
        b.quad(
          m.turn,
          [x - dir * w * 0.47, y + 0.17, z + 0.18],
          [x + dir * w * 0.47, y + 0.17, z + 0.18],
          [x + dir * w * 0.47, y + 1.64, z + 0.18],
          [x - dir * w * 0.47, y + 1.64, z + 0.18],
          white,
        )
        b.box(m.plain, xx, y + 0.92, z, 0.07, 1.84, 0.41, neon)
        b.box(m.plain, x, y + 1.79, z, w, 0.055, 0.38, neon)
        continue
      }
      if (b) {
        b.box(m.plain, x, y + 0.245, z, w, 0.49, 0.29, metal)
        b.quad(
          m.barrier,
          [x - w / 2, y + 0.04, z + 0.15],
          [x + w / 2, y + 0.04, z + 0.15],
          [x + w / 2, y + 0.49, z + 0.15],
          [x - w / 2, y + 0.49, z + 0.15],
          white,
        )
      }
    }
    if (b) {
      if (0 === start) {
        for (let s of [-1, 1]) {
          b.box(m.plain, X(0) + 3 * s, Y(0) + 2, 0, 0.18, 5, 0.3, neon)
        }
        b.quad(
          m.finish,
          [X(0) - 3, Y(0) + 3, 0],
          [X(0) + 3, Y(0) + 3, 0],
          [X(0) + 3, Y(0) + 4.05, 0],
          [X(0) - 3, Y(0) + 4.05, 0],
          white,
        )
        for (let i = 0; i < 20; i++) {
          for (let j = 0; j < 3; j++) {
            b.box(
              m.plain,
              X(0) - 2.85 + 0.3 * i,
              Y(0) + 0.023,
              0.3 * -j,
              0.3,
              0.025,
              0.3,
              (i + j) % 2 ? white : metal,
            )
          }
        }
      }
      b.flush(!0)
      scene.add(g)
      blocks.set(i, g)
    }
  }
  const count = L / 24
  for (let i = 0; i < count; i++) {
    build(i, !0)
  }
  function stream(d) {
    const here = Math.floor(d / 24) % count
    for (const [i, g] of blocks) {
      const ahead = (i - here + count) % count
      if (ahead > 7 && ahead < count - 1) {
        scene.remove(g)
        blocks.delete(i)
        for (const mesh of g.children) {
          mesh.geometry.dispose()
        }
      }
    }
    for (let n = -1; n <= 7; n++) {
      const i = (here + n + count) % count
      blocks.has(i) || build(i)
    }
  }
  const train = new T.Group(),
    t = new Block(train)
  for (let i = -3; i <= 3; i++) {
    const x = 11 * i
    t.box(m.plain, x, 1.47, 0, 10.86, 2.73, 2.79, [0.64, 0.71, 0.77])
    t.quad(
      m.carriage,
      [x - 5.42, 0.12, 1.41],
      [x + 5.42, 0.12, 1.41],
      [x + 5.42, 2.82, 1.41],
      [x - 5.42, 2.82, 1.41],
      white,
    )
    t.box(m.plain, x, 2.88, 0, 8, 0.29, 2.26, metal)
  }
  for (const s of [-1, 1]) {
    t.box(m.plain, 38.38 * s, 1.63, 0, 0.45, 2.18, 2.6, metal)
    t.box(m.plain, 38.6 * s, 1.95, 0, 0.12, 1.25, 2.42, [0.039, 0.06, 0.1])
    t.box(m.plain, 38.6 * s, 0.81, 0, 0.16, 0.18, 2.34, gold)
  }
  t.flush()
  scene.add(train, m.dome)
  const updateStation = liziba(scene, m),
    glow = m.lighting.finish(scene)
  return (d, time, camera, watch = null) => {
    updateStation(d, time, camera, watch)
    glow.visible = null === watch
    train.visible = null === watch && (d < 100 || d > L - 84)
    null === watch && stream(d)
    for (const g of blocks.values()) {
      g.visible = null === watch
    }
    m.dome.position.copy(camera.position)
    train.position.set(X(72) + ((10 * time + 56) % 186) - 93, Y(72) + 6.48, -72)
  }
}
