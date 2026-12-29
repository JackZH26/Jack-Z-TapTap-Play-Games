import * as T from 'three'
import { rng, V, tau } from './workshop.js'
const red = 0xa12f20,
  bright = 0xc34127,
  dark = 0x4e1911,
  wall = 0xa33726,
  jade = 0x145054,
  blue = 0x173444,
  gold = 0xdf9429,
  gilt = 0xffc670,
  ochre = 0x95531a,
  cream = 0xfff7e6,
  snow = 0xe9f0f5,
  stone = 0xcac5ba,
  granite = 0x88858a
const pair = [-1, 1],
  qr = tau / 4
const tc = new T.Color()
export function buildPalace(w, scene) {
  const { box, post, round, beam, surface, local, glow, silk } = w
  // Four fitted roof faces. The ridge columns stay vertical, the hips taper
  // and the four corners turn up. Snow and fired clay share a scalloped edge.
  function roof(width, depth, y, height, cut, detail = 1, main = false) {
    const a = width / 2,
      b = depth / 2,
      run = cut || b
    const lift = Math.min(0.96, run * 0.256)
    const high = detail > 0 && (!w.mobile || main) && !w.economy
    function heightAt(x, half, u) {
      const edge = Math.max(0.001, half - run * u)
      return (
        y +
        height * u * (0.46 + 0.54 * u) +
        lift * Math.pow(Math.min(1, Math.abs(x) / edge), 5) * (1 - u) * (1 - u)
      )
    }
    for (let side = 0; side < 4; side++)
      local(0, 0, 0, side * qr, 1, () => {
        const X = side % 2 ? b : a,
          Z = side % 2 ? a : b
        const tiles = Math.ceil((2 * X) / (main ? 0.29 : 0.38))
        const nx = high ? tiles * 4 : Math.ceil(X * 1.65),
          ny = high ? (w.mobile ? 7 : 11) : 4
        const verts = [],
          indices = [],
          colors = []
        const push = (x, h, z, c, shade = 1) => {
          verts.push(x, h, z)
          tc.set(c).multiplyScalar(shade).toArray(colors, colors.length)
        }
        // Inner soffit and lacquered fascia, then the snow skin.
        for (let j = -3; j <= ny; j++) {
          const u = j < 0 ? 0 : j / ny,
            edge = Math.max(0, X - run * u)
          for (let i = 0; i <= nx; i++) {
            const x = T.MathUtils.clamp(X * ((2 * i) / nx - 1), -edge, edge)
            const r = high ? 0.5 + 0.5 * Math.cos(i * Math.PI * 0.5) : 0.5
            const h = heightAt(x, X, u)
            if (j === -3) push(x * 0.78, y - 0.43, Z * 0.76, dark)
            if (j === -2) push(x, h - 0.26, Z - 0.09, ochre)
            if (j === -1) push(x, h - 0.072, Z + 0.016, gold, 0.7 + 0.36 * r)
            if (j >= 0)
              push(
                x,
                h + 0.043 * r + (high ? rng(-0.014, 0.014) : 0),
                Z - run * u,
                snow,
                high ? 0.78 + 0.24 * r + rng(-0.046, 0.046) : 1,
              )
            if (i > 0 && j > -3) {
              const m = verts.length / 3 - 1
              indices.push(m - nx - 2, m - nx - 1, m, m - nx - 2, m, m - 1)
            }
          }
        }
        surface(verts, indices, colors)
        if (main)
          for (let i = 0; i <= tiles; i += w.economy ? 5 : w.mobile ? 2 : 1) {
            const x = ((2 * i) / tiles - 1) * X,
              yy = heightAt(x, X, 0)
            round(gold, x, yy - 0.1, Z, 0.113, 0.108, 0.058, 'blob', silk)
            round(cream, x, yy - 0.008, Z, 0.119, 0.066, 0.067, 'blob')
            if (main) {
              round(dark, x, yy - 0.314, Z - 0.195, 0.082, 0.082, 0.098, 'blob')
              beam(0x52190d, V(x, yy - 0.305, Z - 0.18), V(x * 0.787, y - 0.51, Z * 0.755), 0.078, 'rod')
              round(gold, x, yy - 0.316, Z - 0.104, 0.048, 0.048, 0.024, 'blob', silk)
            }
          }
        function hip(u) {
          return V(X - run * u, heightAt(X - run * u, X, u) + 0.095, Z - run * u)
        }
        let v = hip(0)
        for (let k = 1; k <= (high ? 13 : 4); k++) {
          const p = hip(k / (high ? 13 : 4))
          beam(gold, v, p, main ? 0.17 : 0.135, 'tile', silk)
          if (high) beam(snow, v.clone().add(V(0, 0.127, 0)), p.clone().add(V(0, 0.127, 0)), 0.089)
          v = p
        }
        if (high) {
          const n = main ? 9 : 5
          for (let k = 0; k < n; k++) {
            const pt = hip((0.19 + 0.31 * k) / (run * 1.4))
            const { x, z } = pt,
              h = pt.y + 0.2
            round(gold, x, h, z, 0.1, 0.143, 0.115, 'blob', silk)
            round(gilt, x + 0.044, h + 0.115, z + 0.06, 0.082, 0.104, 0.087, 'blob', silk)
            round(cream, x + 0.025, h + 0.194, z + 0.044, 0.065, 0.04, 0.078, 'blob')
          }
          const tip = hip(0)
          beam(ochre, tip, tip.clone().add(V(0.22, 0.36, 0.22)), 0.133, 'stem')
          round(gilt, tip.x + 0.17, tip.y + 0.34, tip.z + 0.17, 0.109, 0.155, 0.108, 'blob', silk)
        }
      })
    if (!cut) {
      const l = a - b,
        crest = y + height
      box(ochre, 0, crest + 0.085, 0, l * 2 + 0.35, 0.32, 0.4)
      box(gold, 0, crest + 0.24, 0, l * 2 + 0.47, 0.115, 0.53)
      box(cream, 0, crest + 0.335, 0, l * 2 + 0.44, 0.112, 0.48)
      for (const s of pair)
        local(s * l, crest + 0.25, 0, 0, main ? 1 : 0.69, () => {
          const path = [
            [-0.48, 0.02],
            [-0.17, 0.12],
            [0.03, 0.38],
            [0.18, 0.81],
            [0.16, 1.07],
            [-0.015, 1.25],
            [-0.26, 1.17],
          ]
          for (let i = 0; i < path.length - 1; i++) {
            const pt = (k) => V(path[k][0] * s, path[k][1], 0)
            beam(gold, pt(i), pt(i + 1), 0.34 - i * 0.041, 'cap', silk)
          }
          round(gilt, s * 0.05, 0.49, 0, 0.33, 0.42, 0.25, 'blob', silk)
          round(cream, 0.045, 0.0 + 1.337, 0, 0.26, 0.086, 0.147, 'blob')
        })
    }
  }
  function lantern(x, y, z, r) {
    post(dark, x, y + 0.52 * r, z, 0.038 * r, 0.69 * r)
    round(0xff3e0c, x, y, z, 0.334 * r, 0.43 * r, 0.334 * r, 'bead', glow)
    for (let j = 0; j < 7; j += w.mobile ? 3 : 1) {
      const v = (j - 3) / 9
      post(0xb81e0c, x, y + v * r, z, r * 0.342 * Math.sqrt(1 - (v * v) / 0.1936), r * 0.023)
    }
    for (const sign of pair) post(gold, x, y + 0.392 * r * sign, z, 0.19 * r, 0.1 * r, 'post', silk)
    post(bright, x, y - 0.585 * r, z, 0.066 * r, 0.32 * r)
    post(gilt, x, y - 0.493 * r, z, 0.078 * r, 0.052 * r)
  }
  function bracket(x, y, z) {
    box(blue, x, y, z, 0.37, 0.48, 0.49)
    for (let j = 0; j < 3; j++) {
      const dz = z + 0.085 * j
      box(j === 1 ? jade : blue, x, y + 0.2 * j, dz, 0.73 + 0.3 * j, 0.14, 0.42)
      for (const s of pair) {
        box(
          j === 2 ? blue : jade,
          x + s * (0.28 + 0.095 * j),
          y + 0.13 + 0.2 * j,
          dz,
          0.15,
          0.14,
          0.59 + 0.24 * j,
        )
        box(gold, x + s * (0.28 + 0.095 * j), y + 0.13 + 0.2 * j, dz + 0.3 + 0.12 * j, 0.09, 0.076, 0.05)
      }
    }
  }
  function storey(width, depth, bottom, h, bays, sideBays, detail, gate = false) {
    const H = bottom + h
    box(dark, 0, bottom + h - 0.48, 0, width, 0.93, depth)
    if (!gate) box(0x491916, 0, bottom + h * 0.46, 0, width - 0.89, h * 0.9, depth - 0.89)
    else
      for (const s of pair)
        box(dark, s * width * 0.331, bottom + h * 0.45, 0, width * 0.3, h * 0.9, depth - 0.78)
    for (let k = 0; k < 4; k++)
      local(0, 0, 0, qr * k, 1, () => {
        const n = k % 2 ? sideBays : bays,
          W = k % 2 ? depth : width,
          D = (k % 2 ? width : depth) / 2
        const step = W / n
        box(blue, 0, H - 0.57, D, W + 0.42, 0.88, 0.59)
        box(jade, 0, H - 0.41, D + 0.21, W + 0.43, 0.205, 0.26)
        for (const sign of pair) box(gold, 0, H - 0.58 + 0.33 * sign, D + 0.333, W + 0.35, 0.044, 0.054)
        box(red, 0, H - 0.03, D, W + 0.64, 0.145, 0.89)
        for (let j = 0; j <= n; j++) {
          const x = -W / 2 + j * step
          if (j < n) {
            post(red, x, bottom + h * 0.46, D, 0.232, h * 0.92)
            post(stone, x, bottom + 0.12, D, 0.307, 0.24, 'cap')
            post(gold, x, bottom + 0.33, D, 0.238, 0.08)
            post(gold, x, H - 1.08, D, 0.244, 0.1)
            if (detail && width > 20) bracket(x, H - 0.66, D + 0.23)
          }
          if (j === n) continue
          const m = x + step / 2
          if (detail && width > 20) {
            bracket(m, H - 0.66, D + 0.32)
            for (const s of pair) box(gold, m + s * 0.94, H - 0.61, D + 0.329, 0.36, 0.06, 0.058)
          }
          if (gate && k % 2 === 0 && Math.abs(m) < step * 0.49) continue
          const win = h - 1.56
          box(red, m, bottom + 0.46, D - 0.36, step - 0.12, 0.95, 0.25)
          const lit = rng() < 0.54 || Math.abs(m) < 2
          const col = lit ? [0xffab49, 0xff892d, 0xffc569][Math.floor(rng() * 3)] : 0x5b2511
          box(col, m, bottom + 0.62 + win * 0.48, D - 0.372, step - 0.25, win, 0.16, glow)
          const count = detail && !w.economy ? 12 : 5
          for (let a = 0; a <= count; a++) {
            box(
              a % 3 ? dark : red,
              m + (a / count - 0.5) * (step - 0.26),
              bottom + win * 0.5 + 0.59,
              D - 0.24,
              a % 3 ? 0.044 : 0.093,
              win + 0.06,
              0.099,
            )
          }
          for (let a = 0; a <= (detail ? 7 : 3); a++) {
            const f = a / (detail ? 7 : 3)
            box(dark, m, bottom + 0.59 + f * win, D - 0.209, step - 0.29, a % 3 ? 0.043 : 0.09, 0.091)
          }
          if (detail && width > 24)
            for (let a = 0; a < 3; a++) {
              const X = m + (a - 1) * step * 0.3
              box(red, X, bottom + 0.84, D - 0.168, step * 0.277, 1.36, 0.156)
              box(dark, X, bottom + 0.87, D - 0.077, step * 0.224, 1.08, 0.038)
              box(red, X, bottom + 0.87, D - 0.049, step * 0.192, 0.954, 0.042)
              round(gold, X, bottom + 1.33, D - 0.02, 0.056, 0.06, 0.022, 'blob', silk)
              for (const q of pair) {
                box(ochre, X, bottom + 0.87 + q * 0.481, D - 0.013, step * 0.221, 0.034, 0.028)
                box(dark, X, bottom + 1.68, D - 0.098, step * 0.29, 0.133, 0.12)
              }
              if (width > 23 && h > 4 && !w.economy) {
                for (let b = 0; b < 3; b++)
                  for (const s of pair) {
                    const x1 = X - 0.38 + (step * 0.264 * b) / 3
                    beam(
                      0x562513,
                      V(x1, bottom + 1.76, D - 0.148),
                      V(x1 + 0.251, bottom + 2.096, D - 0.148),
                      0.019,
                    )
                    beam(
                      dark,
                      V(x1, bottom + 3.48 + (s > 0 ? 0.31 : 0), D - 0.14),
                      V(x1 + 0.251, bottom + 3.48 + (s < 0 ? 0.31 : 0), D - 0.14),
                      0.019,
                    )
                  }
              }
            }
          box(red, m, bottom + 0.61, D - 0.21, step - 0.14, 0.125, 0.28)
          if (detail && k % 2 === 0 && j % 2 === 0 && (Math.abs(m) > 0.3 || width < 24))
            lantern(m, H - 1.39, D + 0.72, 0.97)
        }
      })
  }
  function rail(len, h) {
    const n = Math.round(len / (w.economy ? 2.85 : 1.48))
    box(stone, 0, h + 0.35, 0, len, 0.49, 0.16)
    box(cream, 0, h + 0.79, 0, len + 0.1, 0.13, 0.15)
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * len
      box(0xd6d2c6, x, h + 0.49, 0, 0.185, 1.02, 0.19)
      post(cream, x, h + 0.99, 0, 0.147, 0.16, 'urn')
      round(snow, x, h + 1.14, 0, 0.129, 0.15, 0.129, 'blob')
      if (i < n) box(granite, x + (len / n) * 0.5, h + 0.36, 0.086, (len / n) * 0.76, 0.21, 0.026)
    }
  }
  function plinth(width, depth, layers) {
    for (let j = 0; j < layers; j++) {
      const W = width - 1.85 * j,
        D = depth - 1.85 * j
      const h = (j + 1) * 0.93
      box(granite, 0, h - 0.556, 0, W, 0.84, D)
      box(stone, 0, h - 0.23, 0, W + 0.22, 0.2, D + 0.22)
      box(snow, 0, h - 0.078, 0, W + 0.37, 0.16, D + 0.37)
      for (let k = 0; k < 4; k++) {
        const a = k % 2 ? D : W,
          b = k % 2 ? W : D
        local(0, 0, 0, k * qr, 1, () => {
          if (layers > 1 || k % 2 === 0)
            for (const s of pair) {
              const gap = k % 2 ? 3.4 : layers > 1 ? 8 : 4
              const l = (a - gap) * 0.5
              local(s * (a * 0.5 - l * 0.5), 0, b * 0.5 - 0.12, 0, 1, () => rail(l, h))
            }
        })
      }
    }
    for (let k = 0; k < 4; k++)
      local(0, 0, 0, k * qr, 1, () => {
        const count = layers * 6,
          wide = layers > 1 && k % 2 === 0
        const widthStairs = k % 2 ? 3.48 : wide ? 8.18 : 4.2
        const end = (k % 2 ? width : depth) * 0.5 + 0.28 * count - 0.925 * (layers - 1)
        for (let i = 0; i < count; i++) {
          const h = (i + 1) * 0.155,
            z = end - (i + 0.5) * 0.28
          box(stone, 0, h * 0.5, z, widthStairs, h, 0.303)
          box(snow, 0, h + 0.012, z, widthStairs, 0.054, 0.283)
        }
        for (const side of pair)
          for (const x of wide ? [1.04, widthStairs * 0.5] : [widthStairs * 0.5]) {
            const a = V(x * side, 0.4, end),
              b = V(x * side, 0.4 + layers * 0.93, end - count * 0.28)
            beam(stone, a, b, 0.21, 'tile')
            beam(cream, a.clone().add(V(0, 0.39, 0)), b.clone().add(V(0, 0.39, 0)), 0.088)
            for (let j = 0; j <= layers * 2; j++) {
              const p = a.clone().lerp(b, j / (layers * 2))
              box(stone, p.x, p.y, p.z, 0.205, 0.92, 0.22)
              round(snow, p.x, p.y + 0.54, p.z, 0.145, 0.162, 0.145, 'blob')
            }
          }
      })
  }
  function hall(major = false) {
    const b = major ? 2.79 : 0.93,
      W = major ? 26 : 15,
      D = major ? 11 : 7.5
    plinth(W + (major ? 9 : 3.5), D + (major ? 10 : 3.5), major ? 3 : 1)
    storey(W, D, b, major ? 6.35 : 4.7, major ? 9 : 5, major ? 4 : 3, 1)
    if (major) {
      roof(34, 19, b + 6.68, 2.38, 5.4, 1, true)
      storey(23, 8.4, b + 8.31, 3.07, 9, 3, 1)
      roof(30.7, 15.8, b + 11.48, 5.1, 0, 1, true)
    } else roof(W + 4.2, D + 4.2, b + 4.99, 3.6, 0, 1)
  }
  function corridor(len, height, tiles = true) {
    box(wall, 0, height * 0.5, 0, len, height, 0.82)
    box(granite, 0, 0.27, 0, len, 0.54, 1.01)
    box(red, 0, height - 0.1, 0, len, 0.23, 1.1)
    box(ochre, 0, height + 0.09, 0, len, 0.18, 1.42)
    for (const sign of pair) {
      const z = sign * 0.78
      const angle = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), sign * 0.46)
      w.part('box', snow, 0, height + 0.339, z * 0.5, len, 0.125, 0.89, angle)
      if (tiles && !w.economy)
        for (let j = 0; j < len / 0.31; j++) {
          const x = -len * 0.5 + j * 0.31
          beam(gold, V(x, height + 0.48, 0), V(x, height + 0.119, z), 0.115, 'rod')
          beam(cream, V(x, height + 0.55, 0), V(x, height + 0.202, z), 0.078, 'rod')
        }
    }
    box(gold, 0, height + 0.508, 0, len, 0.128, 0.25)
    box(cream, 0, height + 0.605, 0, len, 0.094, 0.25)
  }
  function gate() {
    storey(12, 5.2, 0, 5.2, 3, 2, 1, true)
    roof(16, 8.6, 5.4, 3.14, 0, 1)
    for (const s of pair) {
      box(red, s * 1.96, 1.98, 0, 0.197, 3.96, 3.62)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++)
          round(gold, s * 1.852, 0.45 + 0.43 * i, -1.5 + 0.43 * j, 0.057, 0.057, 0.057, 'blob', silk)
      lantern(s * 2.15, 3.6, 3.33, 1.35)
    }
    for (const s of pair) local(s * 17.55, 0, 0, 0, 1, () => corridor(23.1, 3.35))
  }
  function distant(W, D, high) {
    box(wall, 0, high / 2, 0, W, high, D)
    box(dark, 0, high - 0.32, 0, W + 0.5, 0.7, D + 0.5)
    box(jade, 0, high - 0.66, 0, W + 0.3, 0.26, D + 0.3)
    box(stone, 0, 0.43, 0, W + 0.65, 0.86, D + 0.65)
    roof(W + 3.55, D + 3.55, high, 3.36, 0, 0)
    for (let k = 0; k < 4; k++)
      local(0, 0, 0, k * qr, 1, () => {
        let ww = k % 2 ? D : W
        for (let j = -ww / 2 + 1.62; j < ww / 2 - 0.89; j += 2.74) {
          const zz = (k % 2 ? W : D) * 0.5
          box(rng() < 0.32 ? 0xd08547 : 0x51271b, j, high * 0.53, zz, 1.84, high * 0.46, 0.12, glow)
          for (const s of pair) box(dark, j + 0.33 * s, high * 0.53, zz + 0.07, 0.085, high * 0.46, 0.07)
          box(red, j - 1.19, high * 0.48, zz + 0.07, 0.21, high * 0.85, 0.22)
        }
      })
  }

  // The hall is the visual anchor; no signs or scenery on the playable snow.
  local(0, 0, -42, 0, 1.03, () => hall(true))
  local(0, 0, 35, Math.PI, 1.05, gate)
  for (const side of pair) {
    local(side * 36, 0, side * 4, -side * qr, 0.94, () => hall())
    local(side * 27, 0, 24, -side * qr * 0.57, 0.86, () => distant(16, 8, 6.4))
    local(side * 27, 0, -24, -side * qr * 0.53, side > 0 ? 0.83 : 0.68, () => hall())
    local(side * 39, 0, 0, qr, 1, () => corridor(78, 4.05, false))
    local(side * 27, 0, -39, 0, 1, () => corridor(25, 4.4, false))
    local(side * 34, 0, 35, 0, 1, () => corridor(11, 3.35, false))
    if (!w.mobile)
      for (let j = 0; j < 5; j++) {
        local(54 * side, 0, (j - 2) * 24, qr, 0.96, () => distant(18, 10, rng(8, 15)))
        local((j - 2) * 24, 0, side * 55, 0, 0.92, () => distant(20, 10, rng(6, 12)))
      }
  }
}
