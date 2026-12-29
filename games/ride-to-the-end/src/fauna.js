import * as T from 'three'
import { rand } from './rng.js'
const groups = [
  ['鹿', '白尾鹿 梅花鹿 麋鹿 马鹿 驼鹿 黇鹿 驯鹿 黑尾鹿 豚鹿 水鹿', 0xad5e34, 1.02, 3.5],
  ['羚', '叉角羚 跳羚 黑斑羚 剑羚 高鼻羚羊 瞪羚 长颈羚 藏羚羊 非洲大羚羊 黑马羚', 0xd48b48, 0.98, 3.86],
  [
    '马',
    '野马 斑马 蒙古野驴 非洲野驴 普氏野马 山斑马 野化马 索马里野驴 藏野驴 细纹斑马',
    0x915034,
    1.22,
    4.4,
  ],
  [
    '牛',
    '美洲野牛 牦牛 非洲水牛 野水牛 欧洲野牛 印度野牛 麝牛 爪哇野牛 美洲森林野牛 瘤牛',
    0x734635,
    1.25,
    2.9,
  ],
  ['羊', '大角羊 盘羊 北山羊 落基山羊 岩羊 蛮羊 鬣羊 西伯利亚雪羊 塔尔羊 捻角山羊', 0xa9846a, 0.92, 3.25],
  ['狐', '赤狐 耳廓狐 沙狐 灰狐 北极狐 藏狐 大耳狐 草原狐 苍狐 敏狐', 0xe46829, 0.64, 3.35],
  ['犬', '郊狼 灰狼 豺 非洲野犬 狼獾 北极狼 鬃狼 澳洲野犬 金豺 黑背胡狼', 0x89736b, 0.84, 3.7],
  ['猫', '美洲狮 猎豹 雪豹 薮猫 狞猫 欧亚猞猁 孟加拉虎 豹猫 美洲豹 短尾猫', 0xc48a49, 0.89, 3.84],
  ['驼', '双峰驼 单峰驼 野骆驼 羊驼 原驼 小羊驼 骆马 长颈鹿 霍加狓 疣猪', 0xca8750, 1.19, 2.54],
  ['小兽', '黑尾长耳兔 白尾长耳兔 沙漠棉尾兔 草兔 野兔 穴兔 岩兔 浣熊 獾 豪猪', 0xb48365, 0.55, 2.83],
]
export const catalog = groups.flatMap(([kind, names, color, size, speed], type) =>
  names
    .split(' ')
    .map((name, k) => ({
      name,
      kind,
      type,
      k,
      color,
      size: size * (1 + 0.11 * Math.sin(k * 7)),
      speed: speed * (1 + 0.098 * Math.sin(k * 5)),
    })),
)
const { sin, cos, PI, abs, max, min, pow, atan2, hypot } = Math,
  TAU = 2 * PI
const V = (...v) => new T.Vector3(...v)
const colorCache = new Map()
function rgb(c) {
  if (typeof c !== 'number') return c
  if (!colorCache.has(c)) colorCache.set(c, new T.Color(c).toArray())
  return colorCache.get(c)
}
function blend(c, d, f) {
  let a = rgb(c),
    b = rgb(d),
    m = min(1, max(0, f))
  return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * m)
}
// Smooth, closed cross sections. X is forward, Z is lateral. The sweep
// follows the spine instead of stacking ellipsoids on top of one another.
class Form {
  p = []
  c = []
  f = []
  sweep(profile, paint, steps = 3, n = 14) {
    const rings = (profile.length - 1) * steps
    const rows = []
    for (let i = 0; i <= rings; i++) {
      let j = min(profile.length - 2, Math.floor(i / steps)),
        u = i / steps - j
      let row = profile[j].map((a, k) => {
        let b = profile[j + 1][k],
          m = (b - profile[max(0, j - 1)][k]) * 0.46,
          l = (profile[min(profile.length - 1, j + 2)][k] - a) * 0.46
        return a + (m + (3 * (b - a) - 2 * m - l + (2 * (a - b) + m + l) * u) * u) * u
      })
      rows.push(row)
    }
    for (let i = 0; i <= rings; i++) {
      let [x, y, h, w, z = 0] = rows[i],
        a = rows[max(i - 1, 0)],
        b = rows[min(i + 1, rings)]
      let along = V(b[0] - a[0], b[1] - a[1], (b[4] || 0) - (a[4] || 0)).normalize()
      let up = V(-along.y, along.x, 0).normalize(),
        side = along.clone().cross(up)
      for (let j = 0; j < n; j++) {
        let t = (j * TAU) / n,
          l = this.p.length / 3,
          q = j === n - 1 ? l - n + 1 : l + 1
        let v = V(x, y, z)
          .addScaledVector(up, cos(t) * max(0.0001, h))
          .addScaledVector(side, sin(t) * max(0.0001, w))
        this.p.push(v.x, v.y, v.z)
        let C = rgb(typeof paint === 'function' ? paint(v.x, v.y, v.z, i / rings, cos(t), sin(t)) : paint)
        this.c.push(...C)
        if (i) this.f.push(l - n, q - n, l, q - n, q, l)
      }
    }
  }
  oval(x, y, z, a, b, d, c, rz = 0, n = 12) {
    let points = []
    for (let i = 0; i <= 10; i++) {
      let t = (i * PI) / 10,
        dx = -a * cos(t)
      points.push([x + dx * cos(rz), y + dx * sin(rz), b * sin(t), d * sin(t), z])
    }
    this.sweep(points, c, 1, n)
  }
  mesh(parent, name, mat, x = 0, y = 0, z = 0) {
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3))
    g.setIndex(this.f)
    g.computeVertexNormals()
    let obj = new T.Mesh(g, mat)
    obj.name = name
    parent.add(obj)
    obj.position.set(x, y, z)
    return obj
  }
}
const umber = 0x35252a,
  ivory = 0xffedcf,
  ink = 0x181726,
  coal = 0x2d2830
// Build a herd from one set of local mesh buffers. Each animal has its own
// transforms, gait timing and stride, including the smaller trailing young.
export function beast(id, template) {
  const { type: t, k, color, size, name } = catalog[id],
    R = rand(id * 3863 + 823)
  let equine = t === 2,
    zebra = name.includes('斑马'),
    ox = t === 3,
    ram = t === 4,
    fox = t === 5,
    dog = t === 6,
    cat = t === 7,
    pig = id === 89,
    rabbit = t === 9 && k < 7,
    tall = t === 8 && !pig,
    giraffe = id === 87
  let low = fox || dog || cat || t === 9,
    heavy = ox || ram || pig
  let coat =
    zebra || [43, 54, 72, 83, 65].includes(id)
      ? 0xeee5d8
      : new T.Color(color).offsetHSL(0.023 * R() - 0.013, 0.16 * R() - 0.08, 0.164 * R() - 0.095).getHex()
  if ([24, 22, 27, 60, 61, 62, 97, 98, 99].includes(id)) coat = 0x978478
  let dark = blend(coat, umber, 0.63),
    pale = blend(coat, ivory, 0.81)
  let h = giraffe
    ? 1.19
    : tall
      ? 0.99
      : equine
        ? 0.96
        : ox
          ? 0.816
          : rabbit
            ? 0.438
            : low
              ? 0.552
              : pig
                ? 0.57
                : ram
                  ? 0.742
                  : 0.882
  let l = ox ? 0.855 : equine ? 0.817 : rabbit ? 0.413 : low ? 0.576 : ram ? 0.668 : 0.726
  let b = ox
    ? 0.43
    : ram
      ? 0.32
      : equine
        ? 0.326
        : rabbit
          ? 0.241
          : low
            ? 0.214
            : pig
              ? 0.314
              : t === 1
                ? 0.226
                : 0.256
  let spotted = [1, 5, 63, 71, 72, 73, 77, 78, 87].includes(id),
    striped = zebra || id === 76 || id === 88
  let root = template ? template.root.clone() : new T.Group()
  let mat = template
    ? null
    : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.91, metalness: 0, side: T.DoubleSide })
  if (!template) {
    let body = new Form(),
      neck = new Form(),
      head = new Form(),
      tail = new Form()
    const mantle = (x, y, z, q, f) => {
      let r = blend(coat, dark, max(0, (f - 0.15) * 0.57))
      if (!ox) r = blend(r, pale, (-f - 0.36 + 0.11 * sin(8 * x)) * 2.46)
      if (striped) {
        let band =
          x * (id === 76 ? 41 : 55) +
          sin(y * 9 + x * 4) * 1.48 +
          cos(x * 11 + y * 3) * 0.73 -
          11 * x * y +
          (id === 76 ? sin(y * 18 + x * 14) * 0.7 : 0)
        let amount = ((id === 76 ? -0.071 : 0.17) - sin(band)) * 2
        r = blend(r, coal, amount * min(1, (f + 1) * 3.5))
      }
      if (spotted) {
        let u = x * (giraffe ? 5.62 : 10.1),
          v = y * (giraffe ? 5.9 : 10.4)
        u += 0.43 * Math.round(v) + 0.072 * sin(u + v * 8)
        v += 0.109 * sin(u * 4)
        let dot = hypot(u - Math.round(u), v - Math.round(v))
        let a = giraffe ? (0.52 - dot) * 15 : (0.29 + 0.07 * sin(u * 32) - dot) * 22
        r = blend(r, t === 0 ? ivory : giraffe ? 0x8e451e : umber, a * min(1, (f + 1) * 2))
      }
      if (id === 10 || id === 11 || id === 12) r = blend(r, umber, (0.14 - abs(f + 0.37)) * 12)
      return r
    }
    let dens = spotted || striped ? 14 : 3
    body.sweep(
      [
        [-1, 0.08, 0.01, 0.02],
        [-0.95, 0.01, 0.52, 0.52],
        [-0.8, 0.0, 0.91, 0.799],
        [-0.61, 0.085, 1.094, 0.88],
        [-0.36, 0.09, 0.894, 0.79],
        [-0.11, 0.018, 0.936, 0.831],
        [0.2, -0.076, 1.02, 0.899],
        [0.49, -0.043, 1.07, 0.869],
        [0.63, 0.097, 1.06, 0.849],
        [0.868, 0.007, 0.792, 0.616],
        [0.979, 0.03, 0.42, 0.37],
        [1, 0.06, 0.004, 0.01],
      ].map(([x, y, a, d]) => [x * l, (y + 0.28 * max(0, x) * (ox || giraffe ? 1 : 0)) * b, a * b, d * b]),
      mantle,
      dens,
      dens > 4 ? 46 : 24,
    )
    if (ox) {
      body.oval(0.19, 0.171, 0, 0.486, 0.417, 0.32, dark, 0.29, 24)
      for (let j = -5; j <= 5; j++) body.oval(0.32 + j * 0.055, -0.14, 0, 0.173, 0.32, 0.29, dark, 0.03 * j)
    }
    if (tall && k < 3)
      for (let x of k === 1 ? [0] : [-0.28, 0.23])
        body.oval(x, 0.2, 0, k === 1 ? 0.36 : 0.245, 0.34, 0.198, coat, 0.08, 22)
    if (id === 99)
      for (let i = 0; i < 92; i++)
        body.sweep(
          [
            [-0.3, 0.03, 0.041, 0.032, 0.25 * R() - 0.125],
            [-0.4 - R() * 0.61, 0.3 + R() * 0.37, 0.002, 0.002, 0.54 * R() - 0.27],
          ],
          i % 2 ? ivory : umber,
          1,
          5,
        )
    let torso = body.mesh(root, 'torso', mat, 0, h, 0)
    let reach = equine ? 0.417 : low ? 0.287 : ox ? 0.386 : giraffe ? 0.48 : tall ? 0.25 : 0.325
    let rise = equine
      ? 0.565
      : ox
        ? 0.17
        : rabbit
          ? 0.227
          : low
            ? 0.151
            : pig
              ? 0.116
              : giraffe
                ? 1.49
                : tall
                  ? 0.865
                  : ram
                    ? 0.365
                    : t === 1
                      ? 0.596
                      : 0.523
    let a = equine ? 0.234 : ox ? 0.304 : low ? 0.177 : 0.181
    neck.sweep(
      [
        [-0.094, -0.111, a * 0.68, a * 0.68],
        [0, 0, a * 1.13, a * 0.966],
        [0.21 * reach, 0.29 * rise, a * 1.133, a * 0.88],
        [0.56 * reach, 0.67 * rise, a * 0.92, a * 0.75],
        [0.92 * reach, 0.922 * rise, a * 0.66, a * 0.59],
        [reach, rise, a * 0.556, a * 0.43],
      ],
      (x, y, z, q, f) => {
        let c = blend(coat, pale, (-f - 0.31) * 1.44)
        if (zebra) c = blend(c, coal, (0.22 - sin((y + x * 0.31) * 55 + 0.87 * sin(x * 32))) * 1.68)
        if (giraffe) c = mantle(x, y, z, q, f)
        return c
      },
      zebra || giraffe ? 23 : 5,
      22,
    )
    if (equine || giraffe || id === 19) {
      for (let i = 0; i < 18; i++) {
        let u = i / 18,
          x = reach * u - a * (0.84 - 0.26 * u),
          y = rise * u + 0.08
        let height = zebra ? 0.112 : giraffe ? 0.073 : 0.163
        neck.sweep(
          [
            [x + 0.095, y - 0.064, 0.054, 0.07],
            [x + 0.015, y + 0.063, 0.05, 0.043],
            [x - height * 0.56, y + height + 0.018 * R(), 0.008, 0.014],
          ],
          zebra && i % 3 === 0 ? ivory : coal,
          2,
          6,
        )
      }
    }
    let chest = neck.mesh(torso, 'neck', mat, 0.553 * l, 0.047, 0)
    let muzzle = equine ? 0.457 : ox ? 0.355 : rabbit ? 0.177 : cat ? 0.189 : dog ? 0.315 : 0.303
    let skull = equine ? 0.181 : ox ? 0.227 : rabbit ? 0.153 : cat ? 0.193 : low ? 0.15 : 0.152
    const mask = (x, y, z, q, f) => {
      let p = blend(coat, pale, (-f - 0.27) * 2.1)
      if (zebra) p = blend(p, coal, max((q - 0.67) * 11, (0.19 - cos(x * 85 + y * 32)) * 2))
      if (fox || id === 97 || id === 98)
        p = blend(p, coal, max(0, (0.06 - abs(x - 0.06)) * 13) * max(0, 1 - abs(y - 0.02) * 21))
      if (id === 10 || id === 13) p = blend(p, umber, max(0, 1.2 - abs(y + 0.3 * x - 0.04) * 41))
      return p
    }
    head.sweep(
      [
        [-0.86, 0.04, 0.015, 0.02],
        [-0.74, 0.07, 0.62, 0.67],
        [-0.31, 0.083, 0.91, 0.912],
        [0.019, 0.014, 0.946, 0.909],
        [0.46, -0.03, 0.88, 0.793],
        [0.81, -0.149, 0.705, 0.648],
        [1.21, -0.228, 0.578, 0.573],
        [1.74, -0.32, 0.469, 0.499],
        [1.92, -0.34, 0.384, 0.41],
        [2, -0.34, 0.063, 0.059],
      ].map(([x, y, r, w]) => [x < 0 ? x * skull : x * 0.5 * muzzle, y * skull, r * skull, w * skull]),
      mask,
      zebra ? 10 : 4,
      20,
    )
    head.oval(
      0.88 * muzzle,
      -0.61 * skull,
      0,
      0.149 * muzzle,
      0.21 * skull,
      0.453 * skull,
      zebra ? coal : pale,
      -0.15,
    )
    head.oval(
      0.939 * muzzle,
      -0.254 * skull,
      0,
      0.154 * muzzle,
      0.275 * skull,
      0.445 * skull,
      equine || ox ? 0x463438 : cat ? 0x804346 : ink,
      -0.1,
    )
    if (cat) for (let s of [-1, 1]) head.oval(0.123, -0.067, 0.075 * s, 0.086, 0.059, 0.06, pale, -0.42)
    if (ox || id === 42) head.oval(0.095, -0.178, 0, 0.106, 0.19, 0.1, dark, 0.3)
    for (let s of [-1, 1]) {
      let ex = 0.324 * muzzle,
        ey = 0.194 * skull,
        ez = s * 0.76 * skull
      head.oval(ex - 0.01, ey + 0.019, ez * 0.956, 0.059, 0.028, 0.024, blend(coat, ivory, 0.56), -0.19)
      head.oval(ex, ey, ez, 0.037, 0.029, 0.024, umber, 0.17)
      head.oval(ex + 0.005, ey + 0.002, ez + s * 0.011, 0.028, 0.022, 0.019, ink, 0.17)
      head.oval(ex + 0.013, ey + 0.01, ez + s * 0.028, 0.006, 0.006, 0.004, 0xfffbed)
      head.oval(0.995 * muzzle, -0.235 * skull, s * 0.39 * skull, 0.018, 0.011, 0.009, ink, 0.53)
      head.oval(0.815 * muzzle, -0.52 * skull, s * 0.41 * skull, 0.045, 0.005, 0.011, umber, -0.075)
      let ear = rabbit
        ? 0.377 + k * 0.007
        : fox
          ? k === 1
            ? 0.293
            : 0.191
          : cat
            ? 0.103
            : equine
              ? 0.163
              : ox
                ? 0.09
                : 0.158
      let spread = rabbit ? 0.098 : low ? 0.062 : equine ? 0.049 : 0.15
      head.sweep(
        [
          [-0.039, 0.49 * skull, 0.037, 0.04, 0.51 * skull * s],
          [-0.061, 0.81 * skull, 0.059, 0.041, 0.61 * skull * s],
          [-0.094, 0.762 * skull + ear * 0.52, 0.066, 0.037, s * (0.65 * skull + spread * 0.56)],
          [-0.108, 0.73 * skull + ear * 0.868, 0.04, 0.026, s * (0.69 * skull + spread * 0.91)],
          [-0.126, 0.73 * skull + ear, 0.002, 0.002, s * (0.74 * skull + spread)],
        ],
        (x, y, z, q, f) => (q > 0.78 ? dark : f < -0.23 && q > 0.19 ? 0xe6a184 : coat),
        4,
        16,
      )
      const horn = (p, c) =>
        head.sweep(
          p.map(([x, y, z, w]) => [x, y, w, w, z * s]),
          c,
          4,
          9,
        )
      if (t === 0) {
        let H = 0.43 + 0.157 * R(),
          bone = 0x67402b
        horn(
          [
            [-0.015, 0.116, 0.053, 0.039],
            [-0.06, 0.228, 0.101, 0.031],
            [-0.124, H * 0.61, 0.181, 0.026],
            [-0.082, H * 0.8, 0.234, 0.02],
            [0.036, H * 0.94, 0.289, 0.014],
            [0.177, H, 0.263, 0.001],
          ],
          bone,
        )
        horn(
          [
            [-0.052, 0.209, 0.097, 0.024],
            [0.009, 0.279, 0.105, 0.015],
            [0.054, 0.349, 0.092, 0.001],
          ],
          bone,
        )
        for (let j = 0; j < 2 + (k % 3); j++)
          horn(
            [
              [-0.114 + 0.065 * j, H * (0.66 + j * 0.088), 0.201 + j * 0.028, 0.021],
              [-0.166 + 0.089 * j, H * (0.89 + j * 0.047), 0.2 + j * 0.041, 0.014],
              [-0.141 + 0.105 * j, H * (1.19 + 0.1 * R()), 0.196 + j * 0.048, 0.001],
            ],
            bone,
          )
        if (k === 4 || k === 5) head.oval(-0.05, H * 0.815, 0.238 * s, 0.194, 0.116, 0.054, bone, 0.46)
      } else if (t === 1) {
        let H = 0.43 + k * 0.036
        horn(
          [
            [-0.029, 0.109, 0.045, 0.041],
            [-0.092, H * 0.48, 0.09, 0.035],
            [-0.163, H * 0.73, 0.142, 0.022],
            [k === 3 ? -0.314 : -0.137, H, 0.17, 0.002],
          ],
          coal,
        )
      } else if (ox || ram) {
        if (ram && k !== 2 && k !== 3)
          horn(
            [
              [-0.03, 0.107, 0.062, 0.079],
              [-0.159, 0.219, 0.13, 0.065],
              [-0.267, 0.135, 0.192, 0.057],
              [-0.24, 0.012, 0.224, 0.041],
              [-0.159, -0.02, 0.232, 0.018],
              [-0.115, 0.038, 0.236, 0.002],
            ],
            0x927052,
          )
        else
          horn(
            [
              [-0.042, 0.09, 0.044, 0.085],
              [-0.062, 0.119, 0.205, 0.061],
              [-0.045, 0.183, 0.31, 0.044],
              [0.005, 0.32, 0.351, 0.003],
            ],
            ivory,
          )
      } else if (giraffe)
        horn(
          [
            [-0.053, 0.096, 0.061, 0.029],
            [-0.081, 0.244, 0.085, 0.017],
            [-0.083, 0.266, 0.087, 0.031],
          ],
          dark,
        )
      if (pig)
        horn(
          [
            [0.181, -0.08, 0.063, 0.016],
            [0.22, -0.061, 0.09, 0.021],
            [0.227, 0.068, 0.105, 0.001],
          ],
          ivory,
        )
    }
    let cranium = head.mesh(chest, 'head', mat, reach, rise, 0)
    cranium.userData.pitch = equine ? -0.54 : ox ? -0.39 : low ? -0.072 : -0.13
    let len = fox
      ? 0.781
      : cat
        ? k === 5 || k === 9
          ? 0.255
          : 0.841
        : equine
          ? 0.706
          : dog
            ? 0.662
            : ox
              ? 0.65
              : rabbit
                ? 0.126
                : 0.281
    let girth = fox ? 0.135 : dog ? 0.084 : cat ? 0.043 : equine ? 0.06 : 0.068
    let drop = equine || ox ? 0.824 : low ? 0.291 : 0.16
    tail.sweep(
      [
        [0, 0, 0.048, 0.057],
        [-len * (equine ? 0.106 : 0.21), equine ? -0.224 : -0.032, girth * 0.78, girth * 0.69],
        [-len * (equine ? 0.27 : 0.55), -drop * 0.5, girth, girth * 0.87],
        [-len * (equine ? 0.611 : 0.8), -drop * 0.91, girth * 0.76, girth * 0.61],
        [-len, -drop, girth * 0.075, girth * 0.08],
      ],
      (x, y, z, q, f) =>
        fox || rabbit || t === 0
          ? q > 0.66 || f > 0.53
            ? ivory
            : coat
          : equine
            ? coal
            : id === 97 || id === 72
              ? sin(q * 28) > 0
                ? coal
                : ivory
              : q > 0.67
                ? dark
                : coat,
      6,
      14,
    )
    tail.mesh(torso, 'tail', mat, -l * 0.87, b * 0.536, 0)

    for (let i = 0; i < 4; i++) {
      let fore = i >= 2,
        r = (heavy ? 0.087 : equine ? 0.064 : rabbit ? 0.052 : low ? 0.043 : 0.048) * (fore ? 0.94 : 1)
      for (let j = 0; j < 3; j++) {
        let limb = new Form()
        let profile =
          j === 0
            ? [
                [0.423, 0.03],
                [0.303, 1.74],
                [0.021, fore ? 2.49 : 3.28],
                [-0.335, fore ? 2.17 : 2.9],
                [-0.72, 1.39],
                [-0.91, 1.06],
                [-1.08, 0.67],
                [-1.13, 0.01],
              ]
            : [
                [0.102, 0.01],
                [0.011, 1],
                [-0.13, 1.08],
                [-0.33, j === 1 ? 0.86 : 0.61],
                [-0.76, 0.58],
                [-0.967, 0.81],
                [-1.071, 0.44],
                [-1.101, 0.008],
              ]
        limb.sweep(
          profile.map(([y, w]) => [0, y, w * r, w * r * (j ? 0.94 : 0.723)]),
          (x, y, z, q) => {
            let c = blend(coat, j ? dark : pale, max(0, -x) * 2)
            if (zebra || id === 76) c = blend(c, coal, (0.16 - cos(q * 21 + x * 18)) * 1.73)
            if ((fox || dog) && j === 2) c = umber
            if (equine && j === 2 && q > 0.56) c = ivory
            return c
          },
          zebra ? 7 : 3,
          12,
        )
        limb.mesh(root, 'bone' + i + j, mat)
      }
      let foot = new Form()
      foot.sweep(
        [
          [-0.95, 0.068, 0.003, 0.015],
          [-0.63, 0.064, 0.056, 0.053],
          [-0.14, 0.065, 0.064, 0.061],
          [0.37, 0.042, 0.044, 0.061],
          [1.15, 0.035, 0.034, 0.043],
          [1.35, 0.031, 0.008, 0.008],
        ].map(([x, y, a, d]) => [x * 0.077, y, a, d]),
        (x, y) => (low ? pale : y > 0.08 ? dark : coal),
        2,
        10,
      )
      if (low)
        for (let j = -1; j <= 1; j++)
          foot.oval(0.084, 0.028, 0.031 * j, 0.041, 0.026, 0.023, blend(coat, pale, 0.75))
      let toe = foot.mesh(root, 'foot' + i, mat)
      toe.scale.setScalar(rabbit ? 0.64 : low ? 0.76 : heavy ? 1.14 : 1)
    }
    let shade = new Form()
    shade.oval(0, 0, 0, l * 1.333, 0.0021, b * 1.55, (x, y, z) => blend(0x695051, 0x413548, y * 440), 0, 24)
    let shadow = shade.mesh(
      root,
      'shadow',
      new T.MeshBasicMaterial({ color: 0x392c41, transparent: true, opacity: 0.35, depthWrite: false }),
      0.12,
      0.008,
      0,
    )
    shadow.material.userData.sky = true
  }
  let part = (name) => root.getObjectByName(name)
  let torso = part('torso'),
    neck = part('neck'),
    head = part('head'),
    brush = part('tail'),
    shadow = part('shadow')
  const limbs = Array.from({ length: 4 }, (_, i) => ({
    toe: part('foot' + i),
    bones: [0, 1, 2].map((j) => part('bone' + i + j)),
  }))
  let stride = rabbit ? 1.48 : low ? 1.87 : equine ? 2.51 : ox ? 1.92 : 2.16
  let hop = rabbit || fox || cat
  function tick(distance = 0) {
    let p = distance / stride,
      beat = p * TAU
    let bob = hop ? 0.147 * max(0, -sin(beat + 0.22)) ** 1.6 : 0.041 * cos(2 * beat + 0.38)
    torso.position.y = h + bob
    torso.rotation.z = (hop ? 0.13 : 0.026) * sin(beat * (hop ? 1 : 2))
    torso.rotation.x = 0.026 * sin(beat)
    torso.rotation.y = 0.024 * cos(beat)
    neck.rotation.z = 0.049 * sin(beat * 2 - 0.74) + 0.031 * sin(beat * 0.43)
    neck.rotation.y = 0.047 * sin(beat * 0.56)
    head.rotation.z = head.userData.pitch - neck.rotation.z * 0.76 + 0.038 * sin(beat * 2 - 1.43)
    head.rotation.y = 0.121 * sin(beat * 0.34 + 0.22)
    head.rotation.x = 0.062 * sin(beat + 0.6)
    brush.rotation.z = 0.168 * sin(beat - 0.6) + 0.13 * cos(beat * 0.71)
    brush.rotation.y = 0.297 * cos(beat - 0.53)
    shadow.scale.x = 1 - 0.42 * bob
    shadow.scale.z = 1 - 0.51 * bob
    for (let i = 0; i < 4; i++) {
      let { toe, bones } = limbs[i],
        fore = i >= 2,
        s = fore ? 1 : -1,
        side = i % 2 ? 1 : -1
      let u = (p + (hop ? [0, 0.07, 0.32, 0.394] : [0, 0.5, 0.495, 0.995])[i]) % 1
      let stance = rabbit ? 0.279 : low ? 0.323 : heavy ? 0.49 : 0.394
      let f = max(0, (u - stance) / (1 - stance)),
        air = sin(PI * f)
      let reach = stance * stride
      // Constant world contact during stance. The cubic return reduces scuffing on landing.
      let dx =
        u <= stance ? reach * 0.5 - u * stride : reach * (f * f * (3 - 2 * f) - 0.5) - 0.076 * sin(TAU * f)
      let lift = air ** 1.48 * (fore ? 0.319 : 0.241) * (rabbit ? 0.33 : low ? 0.604 : 1)
      let z = b * side * (fore ? 0.418 : 0.406)
      let hipX = l * (fore ? 0.612 : -0.631),
        hipY = h + bob + hipX * torso.rotation.z + 0.023
      let footX = hipX + dx + s * 0.025,
        footY = lift
      toe.position.set(footX, footY + 0.002, z)
      toe.rotation.z = -0.587 * air * (1 - 0.89 * f)
      let ankleX = footX - 0.014,
        ankleY = footY + 0.091 * toe.scale.y
      let a = h * (fore ? 0.31 : 0.359),
        ang = -s * (fore ? 0.356 : 0.592) + dx * 0.84 + s * air * 0.45
      let kneeX = hipX + a * sin(ang),
        kneeY = hipY - a * cos(ang)
      let tx = ankleX - kneeX,
        ty = ankleY - kneeY,
        D = max(0.01, hypot(tx, ty))
      let L = h * 0.354,
        J = h * 0.336
      let proj = (D * D + L * L - J * J) / (2 * D),
        k = s * Math.sqrt(max(0, L * L - proj * proj))
      let jointX = kneeX + (proj * tx - k * ty) / D,
        jointY = kneeY + (proj * ty + k * tx) / D
      let x = [hipX, kneeX, jointX, ankleX],
        y = [hipY, kneeY, jointY, ankleY]
      for (let j = 0; j < 3; j++) {
        let m = bones[j],
          u = x[j + 1] - x[j],
          v = y[j + 1] - y[j]
        m.position.set(x[j], y[j], z)
        m.scale.y = hypot(u, v)
        m.rotation.z = atan2(u, -v)
      }
    }
  }
  tick()
  return { root, size, tick, stride }
}
