import { Town, TAU, random, dist } from './structure.js'
import { traffic } from './traffic.js'
import { streets } from './streets.js'
const { sin, cos, PI, round, sqrt, abs, max } = Math
const milk = 0xffefd9,
  rose = 0xff7aae,
  cream = 0xffc895,
  mint = 0x55e0d2,
  lav = 0xb99aff,
  berry = 0xe32a68,
  pink = 0xffbed9,
  gold = 0xffb134,
  peach = 0xff9564,
  cocoa = 0x994669,
  sky = 0x62baff,
  plum = 0x8952bd,
  honey = 0xffdb46
const mix = [rose, milk, gold, mint, sky, lav, berry]
export function makeTown() {
  const town = new Town(),
    rng = random(28311)
  const choose = (a) => a[Math.floor(rng() * a.length)]
  const bead = (p, x, y, z, r, c, yaw = 0, up = 0, lit = 0) => {
    p.beans.push({ x: p.s.x + x, y, z: p.s.z + z, r, c, yaw, up, lit, tint: 0.925 + rng() * 0.108 })
  }
  const glow = (p, x, y, z, r, c, opacity = 0.52) =>
    p.s.lights.push({ p, x: x + p.s.x, y, z: z + p.s.z, r, c, opacity })
  function ring(p, y, r, c, d = 0.26, flute = 0, up = 0, lit = 0, offset = 0) {
    const n = max(1, round((TAU * r) / d))
    for (let i = 0; i < n; i++) {
      const a = ((i + offset) * TAU) / n,
        rr = r + flute * cos(a * 12)
      bead(p, rr * sin(a), y, rr * cos(a), d * 0.6, typeof c === 'function' ? c(a, i) : c, a, up, lit)
    }
  }
  function gem(p, x, y, z, r, c, lit = 0, base = 0) {
    for (let j = -2; j <= 2; j++) {
      const v = (j * PI) / 5,
        n = round(cos(v) * 11)
      for (let i = 0; i < n; i++) {
        const a = (TAU * i) / n + base
        bead(p, x + r * cos(v) * sin(a), y + r * sin(v), z + r * cos(v) * cos(a), r * 0.365, c, a, v, lit)
      }
    }
  }
  function star(p, x, y, z, r, a = 0) {
    for (let j = -9; j <= 9; j++)
      for (let i = -9; i <= 9; i++) {
        const u = i * 0.108,
          v = j * 0.108,
          b = (Math.abs((Math.atan2(u, v) * 5) / TAU - Math.round((Math.atan2(u, v) * 5) / TAU)) * TAU) / 5
        if (dist(u, v) > 0.39 / cos(1.17 - b)) continue
        bead(p, x + u * r * cos(a), y + v * r, z - u * r * sin(a), r * 0.081, honey, a, 0, 0.49)
      }
    glow(p, x, y, z, r * 4, 0xffc947, 0.64)
  }
  function sprinkles(p, r, y) {
    for (let i = 0; i < 18; i++) {
      const a = (TAU * i) / 18
      bead(p, sin(a) * r, y + 0.05 * sin(i * 5), cos(a) * r, 0.108, choose(mix), a, 0.3)
    }
  }
  // Every exterior detail, including light sprites, is owned by a physical part.
  function post(s, x, z, H, c, rad = 0.31) {
    const p = town.part(s, 'pier', [[x, z, rad + 0.1]])
    const n = round(H / 0.216)
    for (let j = 0; j < n; j++) {
      const cap = j < 2 || j > n - 3,
        gilt = j === 2 || j === n - 3 || j === 0
      const d = cap ? rad * 1.08 : rad * 0.86
      for (let k = 0; k < 6; k++) {
        const a = (TAU * k) / 6
        bead(
          p,
          x + d * 0.78 * sin(a),
          ((j + 0.5) * H) / n,
          z + d * 0.78 * cos(a),
          d * 0.55,
          gilt ? gold : cap ? milk : (k + Math.floor(j / 2)) % 4 === 0 ? milk : c,
          a,
          0,
          gilt ? 0.23 : 0,
        )
      }
    }
    return p
  }
  function arch(p, x, z, a, bottom, width, height, door = false) {
    const put = (u, v, r, c, f = 0.07, l = 0) =>
      bead(p, x + cos(a) * u + sin(a) * f, bottom + v, z - sin(a) * u + cos(a) * f, r, c, a, 0, l)
    const step = width / 6
    for (let i = -3; i <= 3; i++) {
      const h = height - width * 0.5 + width * 0.5 * sqrt(1 - (i * i) / 9)
      const n = max(1, round(h / step))
      for (let j = 0; j <= n; j++) {
        const frame = abs(i) === 3 || j === 0 || j === n,
          bar = i === 0 || j === n - 3
        put(
          i * step,
          (h * j) / n,
          step * 0.66,
          frame ? milk : bar ? cream : door ? 0xff9e49 : 0xffdf92,
          frame ? 0.17 : 0.135,
          frame ? 0.06 : bar ? 0.24 : 0.77,
        )
      }
    }
    glow(p, x + 0.22 * sin(a), bottom + height * 0.52, z + 0.22 * cos(a), width * 2.7, 0xffac51, 0.41)
    if (!door)
      for (let i = -2; i <= 2; i++) {
        put(i * step, -0.1, 0.134, mint, 0.21)
        put(i * step, -0.01, 0.1, i % 2 ? berry : rose, 0.29)
      }
  }
  function swirl(p, y, R, H, c, fruit = berry) {
    const n = round(H / 0.195)
    for (let l = 0; l <= n; l++) {
      const t = l / n,
        r = R * Math.pow(1 - t, 0.7) + 0.055
      const m = max(4, round((TAU * r) / 0.25))
      for (let j = 0; j < m; j++) {
        const a = (TAU * j) / m,
          v = t * 3.22 + a / TAU,
          q = v - Math.floor(v)
        const rr = r + (0.17 * sin(q * PI) - 0.04) * (1 - t * 0.6)
        const col = q < 0.24 ? milk : q < 0.55 ? c : l % 2 ? pink : c
        bead(
          p,
          rr * sin(a) + t * t * 0.17,
          y + (l * H) / n,
          rr * cos(a),
          0.157,
          rng() < 0.018 ? choose(mix) : col,
          a,
          0.55,
        )
      }
    }
    gem(p, 0.14, y + H + 0.28, 0, 0.38, fruit === berry ? 0xf32935 : fruit)
    for (let j = 0; j < 4; j++) bead(p, 0.12 + j * j * 0.013, y + H + 0.61 + j * 0.105, 0, 0.075, 0x64995e)
  }
  function macaron(p, x, y, z, r, c) {
    for (let j = -1; j < 2; j++) {
      const n = round(5 * PI)
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n
        bead(p, x + r * sin(a), y + j * r * 0.29, z + r * cos(a), 0.241 * r, j === 0 ? milk : c, a, j * 0.32)
      }
    }
    bead(p, x, y + 0.19 * r, z, 0.92 * r, c, 0, PI / 2)
  }
  // Round shops, with glazing separate from the load path of the roof.
  function bakery(name, x, z, a, type, c, icing, height, R = 2.35) {
    const pavilion = type === 'pavilion'
    const s = town.site(name, x, z, type, 6),
      H = 2.56,
      N = 6
    for (let i = 0; i < N; i++) {
      const b = a + ((i - 0.5) * TAU) / N
      post(s, R * sin(b), R * cos(b), H, c)
    }
    for (let i = 0; i < N; i++) {
      const b = a + (i * TAU) / N,
        links = [s.feet[i], s.feet[(i + 1) % N]]
      if (!pavilion) {
        const shape = [-0.275, 0, 0.275].map((v) => [R * sin(b + v), R * cos(b + v), 0.38])
        const w = town.part(s, 'wall', shape, links)
        for (let l = 0; l < 11; l++)
          for (let j = -4; j <= 4; j++) {
            const u = b + j * 0.1,
              rr = R + 0.022 * (j % 2)
            bead(
              w,
              rr * sin(u),
              0.12 + l * 0.234,
              rr * cos(u),
              0.146,
              l === 0 ? cream : l === 1 ? milk : c,
              u,
            )
          }
        arch(
          w,
          R * sin(b),
          R * cos(b),
          b,
          i === 0 ? 0.12 : 0.77,
          i === 0 ? 1.32 : 1.16,
          i === 0 ? 2.08 : 1.38,
          i === 0,
        )
        if (i === 0) awning(w, b, R, 2.39, icing)
      }
      const span = town.part(s, 'beam', [], links)
      for (let j = -5; j < 5; j++) {
        const u = b + (j * TAU) / 60
        for (let l = 0; l < 3; l++)
          bead(
            span,
            (R + 0.14) * sin(u),
            H + l * 0.19 - 0.13 * cos(j * 1.25),
            (R + 0.14) * cos(u),
            0.165,
            l ? icing : milk,
            u,
            0,
            l === 0 ? 0.19 : 0,
          )
      }
    }
    const p = town.part(s, 'crown')
    let y = H + 0.51
    for (let l = 0; l < height; l++, y += 0.22) {
      const r = R - 0.05 + l * 0.031
      ring(p, y, r, l === height - 1 ? milk : c, 0.264, 0.046)
      if (l === 1 || l === height - 2) ring(p, y, r + 0.08, l === 1 ? cream : berry, 0.19)
    }
    if (height > 6)
      for (let j = 0; j < N; j++) {
        const b = a + (j * TAU) / N,
          r = R + 0.078
        arch(p, r * sin(b), r * cos(b), b, 3.57, 1.03, 1.08)
      }
    const cap = R + 0.25
    if (type === 'mac') {
      ring(p, y, cap, icing, 0.31)
      for (let i = 0; i < 5; i++) {
        const b = (TAU * i) / 5
        for (let l = 0; l < 2; l++)
          macaron(
            p,
            1.46 * sin(b),
            y + 0.49 + l * 1.03,
            1.46 * cos(b),
            0.83,
            [mint, lav, pink, honey, rose, mint][i + l],
          )
      }
      swirl(p, y + 1.75, 1.52, 1.95, pink)
    } else {
      ring(p, y, cap, icing, 0.28)
      sprinkles(p, cap + 0.11, y + 0.18)
      swirl(p, y + 0.16, cap, pavilion ? 1.68 : 2.7, icing, type === 'blue' ? plum : berry)
    }
    return s
  }
  function awning(p, a, r, h, c) {
    for (let j = -5; j <= 5; j++)
      for (let l = 0; l < 4; l++) {
        const u = j * 0.198,
          v = r + 0.16 + l * 0.193
        bead(
          p,
          sin(a) * v + cos(a) * u,
          h - l * l * 0.036,
          cos(a) * v - sin(a) * u,
          0.138,
          (j + 8) % 4 < 2 ? milk : c,
          a,
          0.88,
        )
      }
  }
  // Horizontal beams and their friezes share endpoints. A single lost
  // endpoint can leave a cantilever, two losses detach the entire span.
  function square(s, R, H, c) {
    for (let i = 0; i < 4; i++) {
      const a = ((i - 0.5) * PI) / 2
      post(s, Math.sign(sin(a)) * R, Math.sign(cos(a)) * R, H, c, 0.33)
    }
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2,
        span = town.part(s, 'beam', [], [s.feet[i], s.feet[(i + 1) % 4]])
      const n = round((2 * R) / 0.235)
      for (let j = 0; j <= n; j++) {
        const u = ((j / n) * 2 - 1) * R
        for (let k = 0; k < 2; k++)
          bead(
            span,
            cos(a) * u + sin(a) * R,
            H + k * 0.22,
            cos(a) * R - sin(a) * u,
            0.15,
            k ? c : gold,
            a,
            0,
            0.13,
          )
        if (s.kind === 'tower')
          for (let l = 0; l <= (j % 4 < 2 ? j % 4 : 4 - (j % 4)); l++)
            bead(
              span,
              cos(a) * u + sin(a) * R,
              H - 0.18 - l * 0.16,
              cos(a) * R - sin(a) * u,
              0.117,
              [mint, berry, honey, lav, rose][Math.floor(j / 4)],
              a,
            )
      }
    }
    return town.part(s, 'crown')
  }
  function tower() {
    const s = town.site('星糖塔', 0, -11.4, 'tower', 4),
      p = square(s, 2.22, 3.08, rose)
    for (let l = 0; l < 28; l++) {
      const tier = Math.floor(l / 7),
        side = 2.3 - 0.41 * tier,
        d = l % 7
      const R = side + (d === 0 || d === 6 ? 0.19 : 0),
        n = round((R * 2) / 0.267)
      for (let k = 0; k < 4; k++) {
        const a = (k * PI) / 2
        for (let i = 0; i < n; i++) {
          const u = ((i * 2) / n - 1) * R,
            c = d === 0 ? gold : d === 6 ? milk : [lav, berry, mint, rose][tier]
          bead(
            p,
            cos(a) * u + R * sin(a),
            3.55 + l * 0.237,
            R * cos(a) - u * sin(a),
            0.161,
            c,
            a,
            0,
            d === 0 ? 0.2 : 0,
          )
        }
        if (d === 3) {
          star(p, (R + 0.18) * sin(a), 3.55 + l * 0.237, (R + 0.18) * cos(a), 0.65, a)
          for (const j of [-1, 1])
            for (let k = 1; k < 4; k++) {
              const v = 0.68 * R * j
              bead(
                p,
                sin(a) * (R + 0.09) + cos(a) * v,
                3.55 + l * 0.237 + (k - 2) * 0.24,
                cos(a) * (R + 0.09) - sin(a) * v,
                0.15,
                0xffdd8a,
                a,
                0,
                0.88,
              )
            }
        }
      }
    }
    for (let j = 0; j < 5; j++) ring(p, 10.24 + 0.21 * j, 1.22 - j * 0.21, gold, 0.27)
    star(p, 0, 11.86, 0, 1.56)
  }
  function donut(p, x, y, z, r, c, a) {
    const n = round((TAU * r) / 0.145)
    for (let i = 0; i < n; i++) {
      const b = (TAU * i) / n
      for (let j = 0; j < 7; j++) {
        const v = (TAU * j) / 7,
          rr = r * (1 + 0.44 * sin(v)),
          u = rr * sin(b),
          w = 0.44 * r * cos(v)
        bead(
          p,
          x + cos(a) * u + sin(a) * w,
          y + rr * cos(b),
          z + cos(a) * w - sin(a) * u,
          r * 0.306,
          j < 2 || j === 6 ? (rng() < 0.12 ? choose(mix) : c) : cream,
          a,
        )
      }
    }
  }
  function cottage(name, x, z, c, icing) {
    const s = town.site(name, x, z, 'donut', 4),
      R = 2.02,
      p = square(s, R, 2.54, c)
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2
      for (let j = -1; j <= 1; j++) {
        const x = R * sin(a) + j * 1.11 * cos(a),
          z = R * cos(a) - j * 1.11 * sin(a)
        const w = town.part(s, 'wall', [[x, z, 0.63]], [s.feet[k], s.feet[(k + 1) % 4]])
        for (let l = 0; l < 11; l++)
          for (let b = -2; b < 3; b++) {
            bead(
              w,
              x + cos(a) * b * 0.223,
              0.12 + l * 0.23,
              z - sin(a) * b * 0.223,
              0.14,
              l % 4 === 1 ? icing : c,
              a,
            )
          }
        const door = k === 0 && j === 0
        arch(w, x, z, a, door ? 0.13 : 0.77, door ? 1.16 : 0.91, door ? 2.22 : 1.29, door)
      }
      if (k % 2 === 0) {
        for (let l = 0; l < 10; l++)
          for (let b = -9 + l; b <= 9 - l; b++) bead(p, b * 0.232, 2.97 + l * 0.23, R * cos(a), 0.145, c, a)
        donut(p, 0, 3.65, (R + 0.36) * cos(a), 0.675, icing, a)
      }
    }
    for (let j = -11; j <= 11; j++)
      for (let k = -10; k <= 10; k++) {
        const x = j * 0.23,
          y = 5.42 - abs(x) * 0.92,
          z = k * 0.25
        const col = abs(k) === 10 || j === 0 ? milk : rng() < 0.045 ? choose(mix) : icing
        bead(p, x, y, z, 0.18, col, j < 0 ? -PI / 2 : PI / 2, 0.8)
        if (abs(k) === 10 || abs(j) === 11) bead(p, x, y - 0.26, z, 0.171, cream, k > 0 ? 0 : PI)
      }
    for (let i = 0; i < 6; i++) ringAt(p, 1.36, 4 + i * 0.224, -1, 0.37, i === 5 ? milk : c, 0.23)
  }
  function ringAt(p, x, y, z, R, c, d) {
    const n = round((TAU * R) / d)
    for (let j = 0; j < n; j++)
      bead(p, x + R * sin((j * TAU) / n), y, z + R * cos((j * TAU) / n), d * 0.61, c, (j * TAU) / n)
  }
  function stand() {
    const s = town.site('马卡龙摊', -1.92, 13.42, 'stand', 4),
      p = square(s, 1.28, 2.24, rose)
    for (let i = -6; i <= 6; i++)
      for (let j = -6; j <= 6; j++) {
        bead(
          p,
          i * 0.242,
          2.71 + 0.44 * cos(j * 0.26),
          j * 0.242,
          0.165,
          (i + 9) % 4 < 2 ? rose : milk,
          0,
          1.19,
        )
        if (abs(j) === 6)
          bead(p, i * 0.242, 2.48, j * 0.255, 0.18, (i + 9) % 4 < 2 ? rose : milk, j === 6 ? 0 : PI)
      }
    for (let j = -1; j < 2; j++) {
      const w = town.part(s, 'wall', [[j * 0.675, 0.95, 0.42]], [s.feet[0], s.feet[1]])
      for (let i = -1; i <= 1; i++)
        for (let k = 0; k < 4; k++)
          bead(w, j * 0.675 + i * 0.225, 0.12 + 0.218 * k, 0.96, 0.15, k === 3 ? cream : berry)
      for (let i = 0; i < 3 - abs(j); i++)
        macaron(w, j * 0.675, 1.05 + 0.37 * i, 0.94, 0.275, choose([mint, lav, gold, rose]))
    }
    for (let i = 0; i < 6; i++) glow(p, i * 0.456 - 1.14, 2.41, 1.6, 0.88, 0xffcf6f)
  }
  function fountain() {
    const s = town.site('琉璃喷泉', 0, -0.8, 'fountain', 1),
      p = post(s, 0, 0, 2.15, sky, 0.54)
    for (let j = 0; j < 4; j++) {
      ring(p, 0.14 + 0.204 * j, 1.63 + 0.105 * j, j % 2 ? milk : mint)
      ring(p, 1.15 + j * 0.182, 0.59 + j * 0.192, j === 3 ? milk : sky, 0.245)
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      const w = town.part(s, 'wall', [[1.71 * sin(a), 1.71 * cos(a), 0.69]], [p])
      for (let k = -2; k <= 2; k++)
        bead(w, 1.95 * sin(a + k * 0.139), 0.78, 1.95 * cos(a + k * 0.139), 0.153, cream, a, 0.65)
      for (let j = 0; j < 11; j++) {
        const r = 0.21 + j * 0.129,
          t = j / 10
        bead(p, r * sin(a), 2.48 + 2.1 * t - 3.95 * t * t, r * cos(a), 0.103, mint, a, 0.6, 0.43)
      }
    }
    gem(p, 0, 2.54, 0, 0.41, berry)
    glow(p, 0, 2.58, 0, 3, 0x80eeff)
  }
  function corners() {
    const s = town.site('旋糖摩天轮', -12.75, -12.5, 'wheel', 2)
    for (const i of [-1, 1]) post(s, 0, i * 0.78, 3.72, lav, 0.37)
    const w = town.part(s, 'crown')
    for (let j = 0; j < 72; j++) {
      const a = (TAU * j) / 72
      for (let k = 0; k < 2; k++)
        bead(w, 2.55 * sin(a), 3.73 + 2.55 * cos(a), k * 0.24, 0.15, k ? cream : rose)
      if (j % 9 === 0) {
        for (let i = 0; i < 10; i++) bead(w, i * 0.24 * sin(a), 3.73 + i * 0.24 * cos(a), 0, 0.14, milk)
        macaron(w, 2.55 * sin(a), 3.73 + 2.55 * cos(a), 0.37, 0.46, mix[(j / 9) % 7])
      }
    }
    for (let j = -3; j <= 3; j++) bead(w, 0, 3.73, j * 0.24, 0.19, milk)
    star(w, 0, 3.73, 1, 0.72)
    const g = town.site('青柚冰塔', 13, -12.39, 'cone', 1),
      v = post(g, 0, 0, 2.04, cream, 0.51)
    for (let l = 0; l < 14; l++)
      ring(v, 1.96 + l * 0.226, 0.39 + l * 0.108, (a, k) => ((k + l) % 4 ? cream : peach))
    for (let j = 0; j < 7; j++) ring(v, 5.11 + j * 0.21, 1.9 - 0.038 * j * j, j % 3 ? mint : milk)
    gem(v, 0, 6.7, 0, 0.42, berry)
    const q = town.site('糖果马戏团', 13.2, 12.65, 'tent', 6)
    for (let i = 0; i < 6; i++) post(q, 1.92 * sin((TAU * i) / 6), 1.92 * cos((TAU * i) / 6), 2.4, gold)
    const cap = town.part(q, 'crown')
    for (let l = 0; l < 12; l++)
      ring(
        cap,
        2.47 + l * 0.2,
        2.27 - l * 0.197,
        (a) => (sin(a * 8) > 0.01 ? rose : milk),
        0.286,
        0.035,
        0.78,
      )
    star(cap, 0, 5.13, 0, 0.56)
    const h = town.site('彩虹软糖门', -12.76, 11.52, 'arch', 2)
    for (const j of [-1, 1]) post(h, j * 1.84, 0, 2.09, sky, 0.41)
    const arch = town.part(h, 'crown')
    for (let i = 0; i <= 25; i++) {
      const a = (i * PI) / 25
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 2; k++) {
          const r = 1.59 + j * 0.225
          bead(arch, r * cos(a), 2.15 + r * sin(a), k * 0.23, 0.153, [rose, gold, mint, lav][j])
        }
    }
  }
  stand()
  bakery('樱桃咖啡馆', 6.75, 10.28, -1.71, 'cake', rose, pink, 9)
  cottage('甜圈熊屋', -7.13, 8.84, mint, rose)
  bakery('薄荷乐亭', -10.93, -0.4, 1.55, 'pavilion', mint, mint, 0, 2.22)
  fountain()
  cottage('蓝莓邮局', 10.92, 0.1, plum, lav)
  // Keep a clear lane on both sides of the tower. An unsupported corner
  // still has a solid facade until the second adjacent post falls.
  bakery('云朵饼屋', -7.64, -8.84, 0.59, 'mac', peach, mint, 5)
  bakery('黑莓旅店', 7.9, -8.96, -0.43, 'blue', cream, lav, 10)
  tower()
  corners()
  function car(name, x, z, a, c, van = false) {
    const s = town.site(name, x, z, 'car')
    function local(u, v) {
      return [u * cos(a) + v * sin(a), v * cos(a) - u * sin(a)]
    }
    for (let b = -1; b <= 1; b++) {
      const [px, pz] = local(0, b * 1.04)
      const w = town.part(s, 'car', [[px, pz, 0.85]])
      const put = (u, y, v, r, col, ang = 0, l = 0) => {
        const [dx, dz] = local(u, v)
        bead(w, dx, y, dz, r, col, a + ang, 0, l)
      }
      for (let j = -4; j <= 4; j++)
        for (let k = -2; k <= 2; k++) {
          const u = j * 0.195,
            v = b * 1.04 + k * 0.208,
            roof = b === 0 || (van && b === -1)
          const hi = roof ? (van ? 8 : 7) : 4
          for (let l = 0; l < hi; l++) {
            if (abs(k) < 2 && abs(j) < 4 && l !== hi - 1 && l !== 0) continue
            const window = l >= 4 && l < hi - 1 && abs(j) < 4
            put(
              u * (l >= 4 ? 0.8 : 1),
              0.416 + l * 0.19 - (abs(j) === 4 ? 0.06 : 0),
              v,
              0.138,
              window ? 0x659bc7 : l >= 4 ? milk : l === 0 ? cream : c,
              abs(j) === 4 ? (Math.sign(j) * PI) / 2 : b < 0 ? PI : 0,
              window ? 0.18 : 0,
            )
          }
        }
      if (b)
        for (const i of [-1, 1]) {
          for (let j = 0; j < 11; j++)
            put(
              i * 0.86,
              0.39 + 0.275 * sin((TAU * j) / 11),
              b + 0.275 * cos((TAU * j) / 11),
              0.122,
              0x433449,
              (i * PI) / 2,
            )
          put(0.92 * i, 0.39, b, 0.226, milk, (i * PI) / 2)
          put(0.993 * i, 0.4, b, 0.133, gold, (i * PI) / 2)
          put(0.485 * i, 0.85, b * 1.59, 0.144, b === 1 ? 0xffffcd : 0xee3027, b === 1 ? 0 : PI, 0.75)
          if (b === 1) {
            const q = local(0.485 * i, 1.68)
            glow(w, q[0], 0.83, q[1], 1.17, 0xffd385)
          }
        }
      if (van && b === 0) macaron(w, 0, 2, 0, 0.51, rose)
    }
  }
  car('樱桃泡泡车', 2.43, 9.45, -0.83, 0xfa2630)
  car('焦糖餐车', -5.24, -3.12, 0.77, gold, true)
  car('蓝莓小跑车', 6.8, -3.78, -0.91, lav)
  car('红莓小巴', -11.9, 5.12, 1.3, 0xff2f32, true)
  function prop(name, x, z, r) {
    const s = town.site(name, x, z, 'prop')
    return town.part(s, 'prop', [[0, 0, r]])
  }
  function lamp(x, z, J = 0, c = rose) {
    const p = prop(J ? '旋纹棒棒糖' : '奶糖灯', x, z, 0.29),
      H = J || 2.44
    for (let j = 0; j < H / 0.21; j++) {
      const k = j * 0.21
      bead(p, 0.061 * k * (x < 0 ? -1 : 1), k + 0.11, 0, j < 2 ? 0.241 : 0.133, j % 4 < 2 ? cream : milk, 0)
    }
    const off = H * 0.061 * Math.sign(x)
    if (J) {
      const r = 1.31
      for (let i = 0; i < 8; i++) {
        const R = 1.24 - i * 0.149,
          n = max(5, round((TAU * R) / 0.158))
        for (let j = 0; j < n; j++) {
          const a = (TAU * j) / n
          bead(
            p,
            off + R * sin(a),
            H + 1.19 + R * cos(a),
            0,
            0.113,
            sin(a * 4 + i * 1.22) > 0 ? milk : c,
            0,
            0,
            0.46,
          )
        }
      }
      glow(p, off, H + 1.15, 0, r * 4.23, 0xffc8a7, 0.54)
    } else {
      bead(p, off, H, 0, 0.25, gold)
      gem(p, off, H + 0.34, 0, 0.272, 0xffe6a7, 0.87)
      glow(p, off, H + 0.37, 0, 2.67, 0xffda8f, 0.95)
    }
  }
  function bear(x, z, c) {
    const p = prop('软糖熊', x, z, 0.55)
    gem(p, 0, 0.71, 0, 0.428, c)
    gem(p, 0, 1.3, 0, 0.435, c)
    for (const i of [-1, 1]) {
      for (const [u, y, v, r] of [
        [0.31, 1.63, 0, 0.186],
        [0.418, 0.75, 0.09, 0.183],
        [0.25, 0.23, 0.21, 0.235],
      ])
        bead(p, u * i, y, v, r, c)
      bead(p, 0.17 * i, 1.39, 0.462, 0.074, 0x341c20)
    }
    bead(p, 0, 1.17, 0.447, 0.172, milk)
    bead(p, 0, 1.21, 0.584, 0.066, cocoa)
  }
  for (const i of [-1, 1]) {
    lamp(i * 3.04, 15.4)
    lamp(i * 2.19, 21.68)
    lamp(i * 4.13, 9.42, 5.1, i < 0 ? rose : mint)
    lamp(i * 9.25, 4.36)
    lamp(i * 8.16, -4.31)
    lamp(i * 0.92, -7.1, 5.7, i < 0 ? lav : rose)
    lamp(i * 13.82, -4.1, 4.63, sky)
    bear(i * (i < 0 ? 3.14 : 4.59), i < 0 ? 10.86 : 12.81, i < 0 ? peach : gold)
    bear(i * 5.6, -13.84, lav)
    for (let j = 0; j < 4; j++) {
      const p = prop('果冻桥栏', i * 2.36, 16.42 + j * 1.54, 0.67)
      for (let l = 0; l < 6; l++)
        for (let k = 0; k < 3; k++)
          bead(
            p,
            0,
            k * 0.24 + 0.14,
            l * 0.26 - 0.655,
            k === 2 ? 0.229 : 0.165,
            k === 2 ? mix[(j * 2 + Math.floor(l / 3)) % 7] : milk,
            (-i * PI) / 2,
            k === 2 ? 0.64 : 0,
          )
    }
    for (const j of [-1, 1]) {
      const t = prop('棉花糖树', i * 14.71, j * 7.59, 0.47)
      for (let k = 0; k < 11; k++) bead(t, 0, k * 0.213 + 0.18, 0, 0.217, cream)
      for (const [u, v, h, r] of [
        [0, 0, 3.43, 1.045],
        [-0.79, 0, 2.85, 0.74],
        [0.78, 0, 2.84, 0.82],
        [0, 0.75, 2.88, 0.8],
        [0, -0.77, 2.7, 0.75],
      ])
        gem(t, u, h, v, r, choose([rose, mint, pink, lav]))
      const b = prop('威化长椅', i * 5.13, j * 1.26, 0.83)
      for (let k = -4; k <= 4; k++) {
        for (let l = 0; l < 3; l++) bead(b, i * (l - 1) * 0.22, 0.51, k * 0.225, 0.142, 0xff453f, 0, 1.42)
        for (let l = 0; l < 2; l++)
          bead(b, i * 0.25, 0.79 + l * 0.21, k * 0.225, 0.14, 0xfa2334, (-i * PI) / 2)
        if (abs(k) === 3) for (let l = 0; l < 2; l++) bead(b, 0, 0.14 + l * 0.21, k * 0.225, 0.158, cocoa)
      }
    }
    for (const [x, z] of [
      [5.7, 14.55],
      [10.78, 14.7],
      [13.88, 2.9],
      [10.47, -6.42],
      [1.48, -15.44],
      [4.08, 2.72],
    ]) {
      const bush = prop('星糖花车', i * x, z, 0.61)
      for (let j = 0; j < 3; j++) ring(bush, 0.13 + j * 0.212, 0.47, cream)
      for (let j = 0; j < 8; j++) {
        const a = (j * TAU) / 8
        bead(bush, sin(a) * 0.45, 0.81, cos(a) * 0.45, 0.21, mint, a, 0.5)
        bead(bush, sin(a) * 0.37, 1.01, cos(a) * 0.37, 0.176, choose([milk, berry, gold]), a, 0.88)
      }
      bead(bush, 0, 1.09, 0, 0.258, rose)
      for (const u of [-0.43, 0.43]) bead(bush, u, 0.174, 0.36, 0.179, cocoa)
    }
  }
  // The old plaza is the inner district. Roads curve out to four shores.
  const cherry = 0xff323e,
    pistachio = 0x8ad47a,
    cobalt = 0x287ac0
  function lighthouse(name, x, z, high) {
    const s = town.site(name, x, z, 'beacon', 4)
    for (let j = 0; j < 4; j++)
      post(s, 1.14 * sin(PI * 0.5 * j + 0.78), 1.14 * cos(PI * 0.5 * j + 0.78), 2.29, high ? cherry : cobalt)
    const p = town.part(s, 'crown'),
      layers = high ? 25 : 15
    for (let j = 0; j < layers; j++) {
      const R = 1.68 - (j / layers) * 0.77
      ring(
        p,
        2.32 + j * 0.244,
        R,
        j < 2 || j === layers - 1 ? gold : j % 8 < 4 ? milk : high ? cherry : cobalt,
        0.29,
      )
      if (j % 8 === 3) arch(p, 0, R, 0, 2.22 + j * 0.244, 0.65, 0.88)
    }
    const top = 2.34 + layers * 0.244
    for (let j = 0; j < 4; j++) {
      ring(p, top + j * 0.22, 1.315 - j * 0.145, j ? milk : gold)
      ring(p, top + 1 + j * 0.204, 0.798, 0xffe497, 0.214, 0, 0, 0.79)
      ring(p, top + 1.82 + j * 0.23, 1.12 - j * 0.264, high ? cherry : mint)
    }
    glow(p, 0, top + 1, 0, 4.66, 0xffdd7d)
    star(p, 0, top + 3, 0, 0.67)
  }
  function mill(name, x, z, col) {
    const s = town.site(name, x, z, 'mill', 3)
    for (let i = 0; i < 3; i++) post(s, 1.4 * sin((i * TAU) / 3), 1.4 * cos((i * TAU) / 3), 2.1, cream)
    const p = town.part(s, 'crown')
    for (let j = 0; j < 14; j++) ring(p, 2.18 + j * 0.225, 1.73 - j * 0.048, j % 4 ? milk : col, 0.28)
    for (let j = 0; j < 8; j++) ring(p, 5.34 + j * 0.21, 1.52 - j * 0.188, col, 0.261, 0, 0.83)
    for (let i = 0; i < 4; i++) {
      const a = 0.58 + i * PI * 0.5
      for (let k = 0; k < 14; k++)
        for (let l = 0; l < (k > 4 ? 3 : 1); l++) {
          const t = k * 0.219
          bead(
            p,
            sin(a) * t + l * 0.18 * cos(a),
            4.17 + cos(a) * t - l * 0.18 * sin(a),
            1.94,
            0.143,
            l === 0 ? gold : l === 1 ? milk : col,
          )
        }
    }
    gem(p, 0, 4.17, 2, 0.35, cherry)
  }
  function beachShop(name, x, z, col, type) {
    const s = town.site(name, x, z, type, 4),
      r = 1.55
    const p = square(s, r, 2.31, col)
    for (let i = -8; i <= 8; i++)
      for (let j = -8; j <= 8; j++) {
        const f = type === 'wharf' ? Math.abs(i) * 0.134 : (i * i + j * j) * 0.005
        bead(p, i * 0.226, 3.12 - f * 0.47, j * 0.222, 0.146, i % 4 < 2 ? col : milk, 0, 1.23)
      }
    for (let i = -2; i <= 2; i++) {
      const w = town.part(s, 'wall', [[0.58 * i, 0, 0.39]], [s.feet[0], s.feet[1]])
      for (let k = -1; k <= 1; k++)
        for (let l = 0; l < 4; l++)
          bead(w, i * 0.58 + k * 0.196, l * 0.206 + 0.136, 0, 0.133, l === 3 ? gold : cream)
      if (type === 'wharf') gem(w, 0.58 * i, 1.127, 0, 0.229, choose([cherry, gold, mint]))
      else macaron(w, 0.58 * i, 1.066, 0, 0.258, choose(mix))
    }
    if (type === 'wharf') {
      for (let i = -7; i <= 7; i++)
        for (let j = -3; j <= 3; j++) {
          if ((i * i) / 42 + (j * j) / 9 <= 1 || (i < -4 && abs(j) < -i - 3))
            bead(p, i * 0.211, 4.2 + j * 0.21, 0, 0.127, i === 4 && j === 1 ? cocoa : i < -4 ? cherry : milk)
        }
      for (let i = 0; i < 3; i++) bead(p, 0, 3.25 + i * 0.198, 0, 0.14, col)
    } else {
      for (let j = 0; j < 5; j++) ring(p, 3.2 + j * 0.206, 0.39 + j * 0.149, cream)
      gem(p, 0, 4.77, 0, 0.81, col)
      gem(p, 0.034, 5.75, 0, 0.228, cherry)
    }
  }
  function bandstand(name, x, z, c) {
    const s = town.site(name, x, z, 'shell', 5)
    for (let i = 0; i < 5; i++) post(s, 1.87 * sin((i * TAU) / 5), 1.87 * cos((i * TAU) / 5), 2.53, c)
    const p = town.part(s, 'crown')
    for (let j = 0; j < 10; j++) {
      const a = j * 0.152
      ring(p, 2.62 + 2.03 * sin(a), 2.17 * cos(a), (t, k) => (sin(t * 8) > 0.12 ? milk : c), 0.268, 0.04, a)
    }
    gem(p, 0, 4.83, 0, 0.344, gold, 0.43)
    for (let j = 0; j < 6; j++) {
      const b = (j * TAU) / 6
      bead(p, sin(b) * 0.46, 4.88, cos(b) * 0.46, 0.248, rose, b, 0.88)
    }
  }
  const slots = [
    [-5, -37, '北岬灯塔', 'beacon'],
    [-13, -30, '山茶风车', 'mill'],
    [-23, -27, '薄荷温室', 'shell'],
    [-4, -28, '鲸鱼市场', 'wharf'],
    [5, -29, '海盐冰坊', 'ice'],
    [16, -26, '天文糖屋', 'blue'],
    [23, -22, '东风小磨', 'mill'],
    [-24, -18, '橘子果园', 'cake'],
    [-15, -21, '珍珠剧场', 'shell'],
    [-7, -20, '榛果书屋', 'donut'],
    [2, -21, '牛乳布丁店', 'cake'],
    [10, -19, '船长甜筒店', 'ice'],
    [20, -14, '白帆寄售行', 'wharf'],
    [30, -16, '东港信标', 'lamp'],
    [30, -7, '椰蓉花房', 'shell'],
    [22, -5, '蓝莓钟表铺', 'donut'],
    [39, 3, '日出航标', 'beacon'],
    [30, 2, '焦糖船坞', 'wharf'],
    [22, 4, '贝壳剧院', 'shell'],
    [33, 10, '柠檬水吧', 'ice'],
    [24, 12, '浮标旅社', 'blue'],
    [17, 11, '码头鲜果摊', 'wharf'],
    [-21, -9, '海风牛奶铺', 'ice'],
    [-20, 0, '风笛工坊', 'donut'],
    [-28, 2, '松露茶亭', 'shell'],
    [-37, 8, '西湾灯塔', 'lamp'],
    [-29, 10, '开心果风车', 'mill'],
    [-21, 10, '青橙杂货铺', 'wharf'],
    [-33, 17, '日落放映厅', 'shell'],
    [-24, 20, '盐花面包屋', 'cake'],
    [-24, 27, '西堤椰子吧', 'ice'],
    [-15, 28, '棉花糖工坊', 'donut'],
    [-7, 28, '白砂糖果铺', 'wharf'],
    [2, 28, '南岸旋律亭', 'shell'],
    [11, 29, '帆船俱乐部', 'wharf'],
    [19, 32, '南堤风车', 'mill'],
  ]
  const footprints = town.sites.map((s) => [s.x, s.z, s.main ? 3.1 : s.kind === 'car' ? 1.94 : 0.88])
  function space(x, z, r) {
    return footprints.every(([u, v, q]) => dist(x - u, z - v) > q + r)
  }
  function allocate(x, z, r, margin) {
    let best = null,
      min = Infinity
    for (const t of town.plan.cells) {
      if (t.shore < margin || t.bridge || t.r < 17.2) continue
      const dd = (x - t.x) ** 2 + (z - t.z) ** 2
      if (dd >= min || !space(t.x, t.z, r)) continue
      min = dd
      best = t
    }
    if (!best && margin === 2) return []
    if (!best) throw Error('No land for ' + x + ',' + z)
    footprints.push([best.x, best.z, r])
    return [best.x, best.z]
  }
  slots.forEach(([u, v, name, type], i) => {
    const [x, z] = allocate(u, v, 3.28, 4),
      col = [rose, mint, peach, lav, cobalt][i % 5]
    if (type === 'beacon' || type === 'lamp') lighthouse(name, x, z, type === 'beacon')
    else if (type === 'mill') mill(name, x, z, col)
    else if (type === 'donut') cottage(name, x, z, col, choose([milk, rose, mint]))
    // Leave a walkable verge where the westbound bus sweeps the corner.
    // Keep the original allocation for the remaining save-slot landmarks.
    else if (type === 'shell') bandstand(name, name === '松露茶亭' ? x - 1.12 : x, z, col)
    else if (type === 'ice' || type === 'wharf') beachShop(name, x, z, col, type)
    else bakery(name, x, z, Math.atan2(-x, -z), type, col, type === 'blue' ? lav : milk, 8)
  })
  for (const [i, [x, z]] of [
    [0, -33],
    [-17, -26],
    [-25, -13],
    [-33, 13],
    [-12, 25],
    [7, 25],
    [16, 30],
    [19, 6],
    [29, -11],
    [12, -24],
  ].entries()) {
    const [u, v] = allocate(x, z, 2.16, 3)
    car(
      [
        '赤豆出租车',
        '雪糕货车',
        '青柠小跑车',
        '莓果餐车',
        '落日敞篷车',
        '蜂蜜小巴',
        '西柚跑车',
        '蓝糖货车',
        '牛奶轿车',
        '橘子面包车',
      ][i],
      u,
      v,
      i * 0.895,
      [cherry, honey, mint, 0xff4d28][i % 4],
      i % 2,
    )
  }
  function palm(x, z, tall) {
    const p = prop('软糖椰树', x, z, 0.36),
      n = tall ? 17 : 12
    for (let j = 0; j < n; j++)
      bead(p, 0.00148 * j * j, j * 0.198 + 0.124, 0, 0.162, j % 3 ? cream : 0xb36837)
    for (let j = 0; j < 7; j++) {
      const a = (j * TAU) / 7
      for (let l = 0; l < 8; l++) {
        const r = l * 0.207
        bead(
          p,
          0.00148 * n * n + sin(a) * r,
          n * 0.197 + 0.305 - r * (r - 0.89) * 0.59,
          cos(a) * r,
          0.244 - l * 0.015,
          j % 2 ? pistachio : 0x1bac84,
          a,
          0.95,
        )
      }
      if (j < 3) bead(p, 0.00148 * n * n + 0.24 * sin(a), n * 0.187, 0.26 * cos(a), 0.221, 0xae5430)
    }
  }
  function sunshade(x, z, c) {
    const p = prop('条纹太阳伞', x, z, 0.36)
    for (let j = 0; j < 10; j++) bead(p, 0, 0.1 + j * 0.214, 0, 0.129, milk)
    for (let l = 0; l <= 5; l++)
      ring(p, 2.44 - 0.027 * l * l, 0.048 + 0.231 * l, (a) => (sin(6 * a) > 0 ? c : milk), 0.276, 0, 1.09)
  }
  function lounger(x, z, c) {
    const p = prop('海滨躺椅', x, z, 0.87)
    for (let l = -4; l <= 4; l++)
      for (let k = -2; k <= 2; k++)
        bead(p, 0.214 * k, 0.296 + max(0, l - 1) * 0.221, 0.208 * l, 0.143, k % 2 ? milk : c, 0, 1.2)
    for (const i of [-1, 1]) for (const j of [-1, 1]) bead(p, i * 0.413, 0.15, j * 0.47, 0.155, 0xb77043)
  }
  function dinghy(x, z, c) {
    const p = prop('硬糖小帆船', x, z, 0.95)
    for (let j = -6; j <= 6; j++)
      for (let k = 0; k < 3; k++)
        bead(p, j * 0.206, k * 0.211 + 0.142 + j * j * 0.009, 0, 0.139, k === 2 ? milk : c)
    for (let j = 0; j < 8; j++)
      for (let k = 0; k <= j; k++)
        bead(p, (k - 2) * 0.208, 2.44 - j * 0.195, 0, 0.125, k === 0 ? c : k === j ? gold : milk)
  }
  // Coastal scatter follows the actual shoreline with gaps for the footpath.
  const shore = town.plan.cells
    .filter((t) => t.r > 17 && t.shore === 1 && !t.bridge)
    .sort((a, b) => a.a - b.a)
  let index = 0
  for (const t of shore) {
    const { x, z } = t
    if (!space(x, z, 1.87)) continue
    footprints.push([x, z, 1.77])
    const c = [cherry, sky, mint, lav, peach][index % 5]
    switch (index++ % 6) {
      case 0:
      case 3:
        palm(x, z, index % 3)
        break
      case 1:
        sunshade(x, z, c)
        break
      case 2:
        lounger(x, z, cherry)
        break
      case 4:
        dinghy(x, z, c)
        break
      default: {
        const p = prop('海盐礁石', x, z, 0.71)
        for (let j = -1; j < 2; j++)
          gem(p, j * 0.449, 0.248 + j * 0.074, j * 0.124, 0.327, choose([0x7f8391, 0x9793a6, 0x6d7b88]))
      }
    }
  }
  for (let i = 0; i < 76; i++) {
    const a = i * 2.4,
      r = 21 + (i % 13),
      [x, z] = allocate(sin(a) * r, cos(a) * r, 1.24, 2)
    if (x === undefined) break
    switch (i % 7) {
      case 0:
        lamp(x, z, 4.24, choose([mint, rose, lav]))
        break
      case 1:
        bear(x, z, choose([peach, mint, lav]))
        break
      case 2:
        palm(x, z, true)
        break
      case 3:
        lounger(x, z, cherry)
        break
      case 4:
        lamp(x, z)
        break
      case 5:
        sunshade(x, z, choose([mint, gold, cherry]))
        break
      default: {
        const t = prop('柑橘糖树', x, z, 0.39)
        for (let j = 0; j < 9; j++) bead(t, 0, 0.139 + 0.201 * j, 0, 0.175, cream)
        gem(t, 0, 2.19, 0, 0.931, pistachio)
        for (let j = 0; j < 9; j++)
          bead(t, 0.98 * sin(j * 2.4), 2.24 + 0.42 * sin(j * 2), 0.95 * cos(j * 2.4), 0.206, 0xff7910)
      }
    }
  }
  // Striped mooring bollards and the sugar piles that support the three piers.
  for (const [dx, end] of [
    [10, 20],
    [17, 21],
    [-11, 19],
  ]) {
    for (const x of [dx - 1, dx + 1]) {
      const p = prop('码头系船柱', x, end, 0.31)
      for (let j = -4; j <= 3; j++)
        bead(p, 0, 0.184 * j + 0.112, 0, 0.2, j < 0 ? 0x996034 : j % 2 ? milk : cherry)
      bead(p, 0, 0.857, 0, 0.249, gold)
    }
  }
  // Low groups of dark candy rocks follow the headlands, not a fence.
  for (const t of town.plan.cells) {
    const { x, z } = t
    if (t.shore !== 0 || t.bridge || t.r < 25 || sin(t.a * 8 + 0.41) < 0.27 || !space(x, z, 0.73)) continue
    footprints.push([x, z, 1.17])
    // The south quay is only one walking lane wide behind the fruit stall.
    // Tuck the two rock piles into the lip of the bank, keeping both hittable.
    const quay = z === 24 && (x === 15 || x === 18)
    const p = prop('潮池岩糖', x, quay ? z - 0.44 : z, 0.646)
    const a = quay ? Math.PI : Math.atan2(x, z)
    for (let j = 0; j < 5; j++) {
      const size = 0.23 + rng() * 0.354,
        dx = sin(a) * (0.52 + rng() * 0.8) + cos(a) * (j - 2) * 0.352,
        dz = quay ? (j % 2) * 0.12 : cos(a) * 0.86 - sin(a) * (j - 2) * 0.38
      const c = choose([0x647f93, 0x56516c, 0x9a8181, 0x81787f])
      bead(p, dx, 0.183 + size * 0.31, dz, size, c, a, 0.66)
      bead(p, dx, -0.16, dz, size * 1.18, c, a)
    }
  }
  for (const t of town.plan.cells) {
    const { x, z, bridge, r, shore } = t,
      p = town.part(null, 'road')
    p.x = x
    p.z = z
    p.bridge = bridge
    const radius = dist(x, z + 0.8),
      townCentre = abs(x) <= 16 && z >= -16 && z <= 15
    const road = abs(r - 24.8 + 1.72 * cos(t.a * 5)) < 1.9 || abs(sin(5 * t.a) * r) < 8.7
    p.lane = road || !!bridge
    const colour = shore <= 2 ? 0xf9d79c : road ? 0xe6dacc : shore < 5 ? 0xe4e3ad : 0xbad99c
    p.c = bridge
      ? abs(x) < 3
        ? 0xffe7bd
        : z % 2
          ? 0xd88a4c
          : 0xe9ab66
      : townCentre
        ? (abs(x) === 3 && z >= 6) || (radius > 3.55 && radius < 4.39)
          ? pink
          : radius < 3.55
            ? cream
            : radius < 10
              ? milk
              : 0xebddcf
        : colour
    p.tint = 0.91 + rng() * 0.088
  }
  // A projecting berry roof shifts the load above the two striped columns.
  // The six-foot macaroon shop stays centred. It takes three adjacent posts.
  for (const s of town.buildings)
    if (s.kind === 'blue') {
      const [u, v] = s.feet.map((p) => p.hulls[0])
      s.load = { x: ((u.x + v.x) * 0.5 - s.x) * 0.44, z: ((u.z + v.z) * 0.5 - s.z) * 0.44 }
      for (const p of s.feet.slice(0, 2))
        for (const b of p.beans) if (b.c !== gold) b.c = Math.floor(b.y * 4) % 2 ? milk : cherry
      for (const b of s.parts.find((p) => p.kind === 'crown').beans) {
        const f = Math.min(1.52, Math.max(0, (b.y - 3.54) * 0.48))
        b.x += s.load.x * f
        b.z += s.load.z * f
      }
    }
  // The pudding shop's overhanging caramel canopy puts its weight on
  // the north-east pair. A short two-post line across the alley and a
  // longer three-post chain to the east share one gold hinge post.
  const pudding = town.buildings.find((s) => s.name === '牛乳布丁店')
  pudding.fork = true
  const [left, right] = pudding.feet.slice(3, 5).map((p) => p.hulls[0])
  pudding.load = {
    x: ((left.x + right.x) * 0.5 - pudding.x) * 0.52,
    z: ((left.z + right.z) * 0.5 - pudding.z) * 0.52,
  }
  for (const [i, p] of pudding.feet.entries())
    if (i < 4)
      for (const b of p.beans) {
        if (b.c !== gold) b.c = Math.floor(b.y * 4) % 2 ? milk : i === 2 ? gold : i === 3 ? cherry : cobalt
      }
  for (const b of pudding.parts.find((p) => p.kind === 'crown').beans) {
    const w = Math.min(1.1, Math.max(0, (b.y - 3.38) * 0.42))
    b.x += pudding.load.x * w
    b.z += pudding.load.z * w
  }
  // The tea house carries a tilted peppermint steeple on one striped
  // front pier. Reuse the same sweets so existing score and save IDs agree.
  const tea = town.buildings.find((s) => s.name === '松露茶亭')
  tea.spire = true
  tea.load = { x: -0.2, z: 0.9 }
  for (const b of tea.feet[0].beans) if (b.c !== gold) b.c = Math.floor(b.y * 4) % 2 ? milk : cherry
  const cone = tea.parts.find((p) => p.kind === 'crown')
  const coils = cone.beans.filter((b) => b.y > 3.21)
  for (let i = 0; i < coils.length; i++) {
    // A pitched hard-candy roof with a corkscrew stripe and a glowing tip.
    const b = coils[i],
      f = i / (coils.length - 1),
      t = 1 - Math.sqrt(1 - f)
    const a = t * TAU * 14.5,
      rad = 2.04 * (1 - t) + 0.075
    b.x = tea.x + Math.sin(a) * rad - 0.33 * t
    b.z = tea.z + Math.cos(a) * rad + 1.42 * t
    b.y = 3.22 + t * 6.78
    b.r = f === 1 ? 0.425 : 0.281
    b.up = 0.34
    b.yaw = a
    b.c =
      f === 1
        ? honey
        : Math.sin(3 * a - 14 * t) > 0.02
          ? milk
          : Math.sin(3 * a - 14 * t) < -0.82
            ? gold
            : 0xcc6339
    b.lit = f === 1 ? 0.76 : 0
  }
  glow(cone, -0.33, 10, 1.42, 2.16, 0xffb94c)
  // Add retrofits last so previous save files can keep every existing joint ID.
  for (const s of town.buildings) {
    if (s.kind === 'wharf') {
      // Two independent braces protect the market front and back. The short
      // sides stay open. Their failure is resolved by the same support hull.
      for (const side of [-1, 1]) {
        const p = post(s, 0.35, side * 1.68, 2.39, cherry, 0.245)
        for (const sign of [-1, 1])
          for (let i = 1; i < 7; i++)
            bead(p, 0.35 + sign * i * 0.166, 1.28 + i * 0.158, side * 1.63, 0.16, i % 2 ? cherry : milk)
      }
    }
    if (s.kind === 'ice') {
      // The paired front feet sit on a single candy rocker. Hitting the
      // red hub drops both, but hitting either outer post alone is safe.
      s.cross = s.name === '船长甜筒店' || s.name === '西堤椰子吧'
      const pin = town.part(s, 'pin', [[0, 1.77, 0.43]], [s.feet[0], s.feet[s.cross ? 2 : 1]])
      if (s.cross)
        for (const [i, leg] of s.feet.entries())
          for (const b of leg.beans) {
            if (b.c !== gold) b.c = Math.floor(b.y * 4) % 2 ? milk : i % 2 ? cherry : 0x1480ff
          }
      gem(pin, 0, 1.04, 1.85, 0.46, s.cross ? 0x0668ff : 0xff1710, 0.54)
      for (const side of [-1, 1])
        for (let j = 2; j <= 8; j++) {
          if (s.cross && side === 1) {
            const t = (j - 1) / 7
            bead(pin, 1.54 * t, 0.88 + t * 0.51, 1.78 - 3.33 * t, 0.247, j % 2 ? milk : sky)
            bead(pin, 1.54 * t, 0.66 + t * 0.51, 1.78 - 3.33 * t, 0.21, gold)
          } else {
            bead(pin, side * j * 0.17, 1.013 - (j - 1) * 0.085, 1.72, 0.137, j % 2 ? cherry : milk)
            bead(pin, side * j * 0.17, 0.864 + (j - 1) * 0.069, 1.69, 0.129, gold)
          }
        }
      glow(pin, 0, 1.02, 2.15, 1.99, s.cross ? 0x2adfff : 0xff8b33, 0.64)
    }
  }
  town.shells = streets(town)
  town.traffic = traffic(town)
  return town
}
