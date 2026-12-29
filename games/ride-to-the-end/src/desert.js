import { climate } from './weather.js'
import * as T from 'three'
const { sin, cos, PI, floor, abs, max, min, atan } = Math,
  tau = 2 * PI
export const path = (d) =>
  16 * sin(d * 0.015) + 10 * sin(0.023 * d + 1.3) + 39 * sin(0.0063 * d - 1) + 2.6 * sin(d * 0.036)
export const grade = (d) => 1.3 * sin(d * 0.024) + 2.55 * sin(d * 0.011 - 1) + 0.41 * sin(d * 0.039)
export const turn = (d) => -atan((path(d + 1) - path(d - 1)) * 0.5)
export const pitch = (d) => atan((grade(d + 1) - grade(d - 1)) * 0.5)
import { rand } from './rng.js'
export { rand }
const ink = 0x50394b,
  shade = 0xba7066
const colors = new Map()
function rgb(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c).toArray())
  return colors.get(c)
}
export class Paint {
  v = []
  c = []
  tri(a, b, c, t, l = 1) {
    this.v.push(...a, ...b, ...c)
    let [r, g, h] = rgb(t)
    for (let i = 0; i < 3; i++) this.c.push(r * l, g * l, h * l)
  }
  quad(a, b, c, d, t, l) {
    this.tri(a, b, c, t, l)
    this.tri(a, c, d, t, l)
  }
  shadow(x, y, z, w, h, c = shade) {
    for (let j = 0; j < 12; j++) {
      const pt = (a) => [x + cos(a) * w, y, z + sin(a) * h]
      this.tri([x, y, z], pt((j * tau) / 12), pt(((j + 1) * tau) / 12), c)
    }
  }
  rod(a, b, r, s, c, n = 7) {
    let u = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    let v = new T.Vector3(abs(u.y) > 0.9 ? 1 : 0, abs(u.y) > 0.9 ? 0 : 1, 0).cross(u).normalize(),
      w = v.clone().cross(u)
    let pt = (p, r, i) =>
      p.map(
        (k, j) => k + r * (v.getComponent(j) * cos((tau * i) / n) + w.getComponent(j) * sin((tau * i) / n)),
      )
    for (let i = 0; i < n; i++) {
      let p = pt(a, r, i),
        q = pt(b, s, i),
        h = pt(b, s, i + 1),
        d = pt(a, r, i + 1)
      let l =
        0.57 +
        0.55 *
          max(
            0,
            (v.y - v.x * 0.76 + v.z * 0.45) * cos((tau * (i + 0.5)) / n) +
              (w.y - w.x * 0.76 + w.z * 0.45) * sin((tau * (i + 0.5)) / n),
          )
      this.quad(p, q, h, d, c, l)
      this.tri(b, q, h, c, 1.08)
      this.tri(a, p, d, c, 0.54)
    }
  }
  mesh() {
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.v, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3))
    return new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }))
  }
}
function canvas(w, h, fn) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d'), w, h)
  let m = new T.CanvasTexture(c)
  m.colorSpace = T.SRGBColorSpace
  return m
}
function pavement() {
  return canvas(1024, 2048, (g, w, h) => {
    let r = rand(7),
      s = g.createLinearGradient(0, 0, w, 0)
    for (let k = 0; k <= 8; k++)
      s.addColorStop(
        k / 8,
        ['#be9283', '#827075', '#978180', '#827075', '#9e837c', '#827075', '#978180', '#827075', '#be9283'][
          k
        ],
      )
    g.fillStyle = s
    g.fillRect(0, 0, w, h)
    for (let x of [30, 494, 977]) {
      g.fillStyle = x == 494 ? '#ffe8b8' : '#eed4a9'
      for (let y = 0; y < h; y += 512) g.fillRect(x, y, x == 494 ? 21 : 13, x == 494 ? 238 : 512)
    }
    for (let i = 0; i < 29000; i++) {
      g.fillStyle = i % 3 ? '#4c42562b' : '#ffddba44'
      g.fillRect(w * r(), h * r(), 1 + r() * 2, r() * 7)
    }
    for (let i = 0; i < 300; i++) {
      g.fillStyle = i % 2 ? '#40354d2b' : '#ffcc9f25'
      g.fillRect(w * r(), h * r(), 0.5 + r() * 4, r() * 119)
    }
    for (let i = 0; i < 27; i++) {
      let x = w * r(),
        y = h * r()
      g.beginPath()
      g.moveTo(x, y)
      for (let j = 0; j < 10; j++) g.lineTo((x += r() * 43 - 21), (y += r() * 21))
      g.strokeStyle = '#4e36495a'
      g.lineWidth = r() * 2.7
      g.stroke()
    }
    for (let i = 0; i < 700; i++) {
      g.fillStyle = i % 2 ? '#ffca92' : '#be8572'
      g.fillRect(i % 3 ? w * r() ** 3 * 0.066 : w - w * r() ** 3 * 0.066, h * r(), 2 + r() * 5, r() * 12)
    }
  })
}
function mesa(g, R, x, y, z, w, h) {
  let n = 19 + floor(R() * 13),
    r = Array.from({ length: n }, () => 0.86 + R() * 0.27),
    b = Array.from({ length: n }, () => 0.95 + R() * 0.08)
  let layers = [
      [1.55, -0.19],
      [1.19, 0.11],
      [0.87, 0.24],
      [0.64, 0.32],
      [0.59, 0.43],
      [0.55, 0.77],
      [0.51, 0.79],
      [0.53, 0.95],
      [0.45, 1],
    ],
    s = R() * 12
  const p = (k, i) => {
    i %= n
    let a = (tau * i) / n + s
    return [
      x + w * r[i] * cos(a) * layers[k][0],
      y + b[i] * h * layers[k][1],
      z + w * r[i] * sin(a) * layers[k][0] * 0.78,
    ]
  }
  for (let i = 0; i < n; i++) {
    let a = (tau * (i + 0.5)) / n + s,
      l = max(0, -cos(a) + sin(a) * 0.3) * 0.51 + 0.6 + R() * 0.15
    for (let k = 0; k < 8; k++) {
      let c = [0xe99777, 0xe2866b, 0xffb087, 0xda6e66, 0xda6c65, 0xffaa8a, 0xd36160, 0xff9975][k]
      g.quad(p(k, i), p(k, i + 1), p(k + 1, i + 1), p(k + 1, i), c, k < 3 ? l * 0.28 + 0.73 : l)
    }
    g.tri(p(8, i), p(8, i + 1), [x, y + h, z], 0xffb68f)
    if (i % 2)
      g.tri(
        p(4, i),
        p(7, i),
        p(4, i).map((x, j) => x * 0.8 + p(4, i + 1)[j] * 0.2),
        0x933e52,
        l,
      )
  }
}
function cactus(g, R, x, y, z, h) {
  let r = h * 0.063,
    c = R() > 0.5 ? 0x428577 : 0x4b8472
  function arm(a, b, d) {
    g.rod([a, y + 0.008 + b, z], [a, y + d - r * 0.6, z], r, r * 0.86, c, 10)
    g.rod([a, y + d - r * 0.6, z], [a, y + d, z], r * 0.87, r * 0.38, 0x79a267, 10)
    for (let k of [-0.67, -0.19, 0.42])
      g.rod(
        [a + k * r, y + b, z + r * Math.sqrt(1 - k * k)],
        [a + k * r * 0.87, y + d - r * 0.6, z + r * 0.87 * Math.sqrt(1 - k * k)],
        r * 0.055,
        0,
        0x244950,
        4,
      )
  }
  arm(x, 0, h)
  for (let i of [-1, 1]) {
    let b = (i < 0 ? 0.29 : 0.49) * h,
      a = x + i * h * (R() * 0.09 + 0.135)
    g.rod([x, y + b, z], [a, y + b + 0.038 * h, z], r, r, c)
    arm(a, b, b + h * (0.23 + R() * 0.19))
    if (R() < 0.38)
      g.rod(
        [a, y + b + 0.26 * h, z + r * 0.9],
        [a - 0.012, y + b + 0.32 * h, z + r],
        r * 0.44,
        r * 0.2,
        0xff7753,
      )
  }
  g.shadow(x + h * 0.36, y + 0.022, z - 0.07, h * 0.61, r * 1.1)
  g.shadow(x, y + 0.021, z, r * 2.4, r * 1.23)
}
function chunk(id, mat) {
  let d0 = id * 96,
    r = rand(id * 132931 + 781),
    g = new Paint(),
    pg = [],
    uv = [],
    f = []
  let base = [0xf5ba8a, 0xf7c692, 0xf2ae8f, 0xffd6aa, 0xf4b384][Math.abs(floor(id / 9)) % 5]
  const loc = (d, x, h = 0) => [path(d) + x, grade(d) + h, -d]
  for (let i = 0; i <= 48; i++) {
    let d = d0 + 2 * i,
      w = 3.05 / Math.cos(turn(d))
    for (let s of [-1, 1]) {
      pg.push(...loc(d, s * w, 0.01))
      uv.push(0.5 + 0.5 * s, d / 16)
    }
    let a = i * 2
    if (i) f.push(a - 2, a - 1, a, a, a - 1, a + 1)
    if (i === 48) break
    let area = [-330, -60, -20, -7, -4.2, -3, 3, 4.2, 7, 20, 60, 330]
    for (let j = 0; j < area.length - 1; j++) {
      let p = area[j],
        q = area[j + 1],
        t = abs(p + q) * 0.5
      g.quad(
        loc(d, p, -0.032),
        loc(d, q, -0.032),
        loc(d + 2, q, -0.032),
        loc(d + 2, p, -0.032),
        t < 4 ? 0xe2a376 : base,
        0.976 + r() * 0.032,
      )
    }
  }
  for (let i = 0; i < 1050; i++) {
    let d = d0 + r() * 96,
      t = (r() < 0.5 ? 1 : -1) * (3.11 / cos(turn(d)) + r() ** 2 * 27),
      [x, y, z] = loc(d, t, -0.018),
      w = 0.019 + 0.5 * r() ** 4
    let c = [0xffd7a3, 0xd9906c, 0xb47059, 0xfce1a8, 0xda8563][i % 5]
    g.tri([x - w, y, z], [x + 0.5 * w, y, z - 0.067], [x + 1.7 * w, y, z + 0.036], c)
    if (i < 198) {
      let h = w * (0.12 + r() * 0.75),
        a = [x - 0.68 * w, y, z],
        b = [x + w, y, z + 0.04],
        top = [x - 0.24 * w, y + h, z],
        n = [x + 0.2 * w, y, z + w * 0.56]
      g.shadow(x + w * 0.28, y + 0.006, z, w * 1.15, w * 0.38, 0xc67d63)
      g.tri(a, b, top, 0xca6956)
      g.tri(a, n, top, 0xe69565)
      g.tri(n, b, top, 0x964d4a)
    }
  }
  for (let i = 0; i < 45; i++) {
    let d = d0 + r() * 96,
      t = (r() < 0.5 ? 1 : -1) * (4.5 + r() ** 1.7 * 29),
      [x, y, z] = loc(d, t, -0.025)
    if (i < 8) cactus(g, r, x, y, z, 0.95 + r() * 2.36)
    else if (i < 17) {
      let w = 1 + r() * 4
      mesa(g, r, x + Math.sign(t) * w * 2.2, y, z, w, 0.64 + r() * 2.8)
    } else
      for (let j = 0; j < 16; j++) {
        let a = j * 2.4,
          l = 0.18 + r() * 0.48
        g.tri(
          [x - 0.077, y, z],
          [x + 0.077, y, z + 0.04],
          [x + l * sin(a), y + 0.09 + r() * 0.58, z + l * cos(a)],
          j % 2 ? 0x96744b : 0xd59645,
        )
      }
  }
  for (let s of [-1, 1]) {
    let d = d0 + r() * 96,
      w = 15 + r() * 31,
      t = s * (29 + 44 * r() + w * 2.64),
      [x, y, z] = loc(d, t, -2)
    let h = 12 + r() * 39
    mesa(g, r, x, y, z, w, h)
    for (let i = 0; i < 4; i++)
      mesa(g, r, x + (r() - 0.5) * w * 2, y, z + r() * w, w * (0.15 + r() * 0.5), h * (0.41 + r() * 0.73))
    for (let j = 0; j < 3; j++) {
      let d = d0 + 32 * j,
        [x, y, z] = loc(d, (s * 3.55) / cos(turn(d)))
      g.rod([x, y - 0.05, z], [x, y + 0.68, z], 0.046, 0.043, 0xffe5b7, 5)
      g.rod([x, y + 0.48, z], [x, y + 0.63, z], 0.047, 0.047, 0x9c4438, 5)
    }
  }
  let o = g.mesh(),
    road = new T.BufferGeometry()
  road.setAttribute('position', new T.Float32BufferAttribute(pg, 3))
  road.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  road.setIndex(f)
  o.add(new T.Mesh(road, mat))
  return o
}
export function desert(scene, sun, hemi) {
  let m = pavement()
  m.wrapT = T.RepeatWrapping
  m.anisotropy = 8
  let mat = new T.MeshBasicMaterial({ map: m, side: T.DoubleSide }),
    chunks = new Map()
  scene.fog = new T.Fog(0xffdfbf, 24, 330)
  scene.background = new T.Color(0x16c9c2)
  let sky = new T.Mesh(new T.SphereGeometry(1740, 64, 40), new T.MeshBasicMaterial())
  scene.add(sky)
  let wx = climate(scene, sky, sun, hemi)
  wx.surface(mat, true)
  return {
    wx,
    step(d, t, cam) {
      let k = floor(d / 96)
      for (let i = k - 1; i <= k + 5; i++)
        if (!chunks.has(i)) {
          let o = chunk(i, mat)
          wx.surface(o.material)
          scene.add(o)
          chunks.set(i, o)
        }
      for (let [i, o] of chunks)
        if (i < k - 1 || i > k + 5) {
          scene.remove(o)
          o.geometry.dispose()
          o.material.dispose()
          o.children[0].geometry.dispose()
          chunks.delete(i)
        }
      for (let [i, o] of chunks) o.scale.y = 1 - T.MathUtils.smootherstep(i * 96 - d, 377, 480) * 0.998
      sky.position.copy(cam.position)
    },
  }
}
