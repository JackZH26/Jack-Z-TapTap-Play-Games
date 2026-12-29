import { Group } from 'three'
import { v, brass, iron, bone, gold, dark, TAU } from './geometry.js'
import { jewel, chain, face, iGlass, iSteel, iGem, iCloth, iVoid, iFlame } from './steel.js'
const frost = 0x7a99bd,
  ice = 0x9adffd,
  gilt = 0xd6a061,
  sun = 0xffd672,
  steel = 0x81747b,
  coal = 0x211820,
  red = 0x771123,
  teal = 0x247f82,
  jade = 0x4afcd8
const half = Math.PI * 0.5
function notch(b, x, y, z, w, h, col, dir = 1) {
  const pt = (a, c, d = 0) => v(x + w * a * dir, y + h * c, z + d * w)
  const a = pt(0.1, 0.95),
    p = pt(-0.72, -0.15),
    q = pt(0.67, -0.27),
    t = pt(0, -1.12),
    front = pt(0.04, -0.17, 0.68)
  face(b, [a, p, front], col)
  face(b, [p, front, t], 0x675655)
  face(b, [front, t, q], col, iSteel)
  face(b, [front, q, a], gilt)
}
function fenestra(b, f) {
  // A linked fan of lancet windows. Each pane has two temperatures, a lead
  // saddle, one coloured facet and a tall gilded rib.
  for (let j = 0; j < 6; j++) {
    const u = j / 5,
      h = 0.414 - 0.074 * u + 0.073 * Math.sin(Math.PI * u),
      a = 0.278 + j * 0.255
    const p = (d, w = 0, z = 0) =>
      v(
        (0.043 + (h * d + 0.057) * Math.sin(a) + w * Math.cos(a)) * f,
        (h * d + 0.057) * Math.cos(a) - w * Math.sin(a) - 0.081,
        z - 0.068 * d * d,
      )
    const rim = [p(0.02), p(0.64, -0.044), p(0.875, -0.03), p(1.06), p(0.875, 0.03), p(0.64, 0.044), p(0.02)]
    const edge = f > 0 ? [0x1b589d, 0x318ad6, 0x33a5b9] : [0x982014, 0xd45510, 0xe9902a]
    for (let k = 0; k < 6; k++)
      face(b, [rim[k], rim[k + 1], p(0.631, 0.001, 0.012)], edge[(j + k) % 3], iGlass)
    b.curve(rim, 0.0058, brass, 13, 18, 5)
    b.rod(p(0.045, 0, 0.01), p(0.989, 0, 0.007), 0.009, iron, 13, 0.004, 6)
    b.rod(p(0.534, -0.034, 0.009), p(0.534, 0.034, 0.009), 0.0026, gold)
    for (let l of [-1, 1])
      b.curve(
        [p(0.652, 0.044 * l, 0.004), p(0.81, 0.039 * l, 0.005), p(0.926, 0, 0.009)],
        0.0033,
        gold,
        13,
        9,
        4,
      )
    const n = p(0.734, 0, 0.013)
    b.ring(n.x, n.y, n.z, 0.023, 0.004, gilt, 13, 0, 0, 0, 10)
    b.rock(n.x, n.y, n.z, 0.014, 0.014, 0.008, sun, iGem)
    b.rod(p(0.913, 0, 0.006), p(1.156, 0, 0.009), 0.012, gilt, 13, 0.0001, 6)
  }
  for (let i = 0; i < 3; i++) {
    const x = f * (0.158 + i * 0.078),
      d = 0.092 + i * 0.046
    b.curve([v(f * 0.038, 0, 0.011), v(x, -0.056, 0.018), v(x * 0.918, -d, 0.02)], 0.0068, brass)
    notch(b, x * 0.92, -d - 0.025, 0.021, 0.019, 0.054, sun, f)
  }
  b.rock(0.083 * f, -0.048, 0.016, 0.069, 0.102, 0.067, iron, 13, 0, 0, -f * 0.42)
  b.rock(0.093 * f, -0.042, 0.059, 0.039, 0.084, 0.021, gilt, 13, 0, 0, -f * 0.42)
}
function foundry(b, f) {
  // Cracked belfry hangs from a bent, frost-encrusted crossbar.
  const p = (x, y, z = 0) => v(x * f, y, z)
  b.curve([p(0.009, 0.041), p(0.124, 0.105), p(0.307, 0.132), p(0.39, 0.231)], 0.019, iron)
  b.curve([p(0.003, -0.072), p(0.078, 0.032), p(0.294, 0.105), p(0.41, 0.244)], 0.007, brass)
  for (let j = 0; j < 3; j++) {
    const u = 0.106 + j * 0.105,
      top = 0.094 + j * 0.026,
      bt = -0.183 - (2 - j) * 0.066
    b.rod(p(u, top), p(u + 0.029, top + 0.123 - j * 0.026), 0.019, frost, iSteel, 0.002, 5)
    b.rock(f * u, top, 0.006, 0.037, 0.031, 0.031, gold)
    chain(b, p(u, top), p(u, bt + 0.102), 8 - j, 0.017 - j * 0.001, steel)
    b.lathe(
      f * u,
      bt,
      0.004,
      [
        [0.007, 0.109],
        [0.032, 0.091],
        [0.037, 0.026],
        [0.054, 0.005],
        [0.054, -0.01],
        [0.018, -0.017],
      ],
      0x534a4b,
      13,
      10,
    )
    for (const dz of [0.004, 0.07])
      b.ring(f * u, bt + dz, 0.004, dz ? 0.035 : 0.052, 0.004, dz ? brass : frost, 13, half, 0, 0, 14)
    for (let l = -1; l <= 1; l++) {
      const x = f * (u + l * 0.03)
      b.rock(
        x,
        bt - 0.046 + (l % 2) * 0.027,
        0.017,
        0.016,
        0.054,
        0.012,
        l ? frost : ice,
        l ? iSteel : iGem,
        0,
        0,
        l * 0.19,
      )
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = f * (0.064 + i * 0.049),
      z = -0.054,
      y = 0.129 + 0.036 * Math.sin(4 * i)
    const a = v(x, 0.016, z),
      n = v(x * 1.33, y + 0.141, z),
      c = v(x - 0.023, 0.175, z + 0.014)
    face(b, [a, c, n, v(x + 0.016, 0.17, z)], frost, iSteel)
    b.rod(a, n, 0.007, ice, iGlass, 0.0008, 5)
  }
}
function banner(b, f) {
  const p = (x, y, z = 0) => v(x * f, y, z)
  b.rod(p(0.008, 0.04), p(0.313, 0.157), 0.014, gilt, 13, 0.007)
  b.rod(p(0.244, 0.108), p(0.283, 0.298), 0.011, iron, 13, 0.004)
  b.rock(0.278 * f, 0.266, 0, 0.034, 0.088, 0.022, gilt, 13, 0, 0, -0.23 * f)
  b.ring(0.272 * f, 0.196, 0.003, 0.046, 0.0065, brass, 13, 0, 0, 0, 12)
  for (const [x, y] of [
    [0.067, 0.02],
    [0.166, 0.072],
    [0.229, 0.021],
  ]) {
    notch(b, x * f, y, 0, 0.043, 0.168, gilt, f)
  }
  // Wind-broken oath pennants. The hem is cut into individual free ends.
  const q = (u, k) => {
    const t = k / 14,
      x = u / 12
    const tear = 0.122 * Math.abs(Math.cos(x * 7.17)) + 0.053 * Math.cos(x * 17.27)
    const bend = 0.042 * t * Math.sin(t * 6.2 + x * 1.14)
    return p(
      0.093 + 0.15 * x + 0.047 * t + 0.052 * t * t + bend,
      0.066 + 0.055 * x - (0.592 + 0.121 * x - tear) * t,
      0.022 * Math.sin(x * 10 + t * 7) + 0.031 * t,
    )
  }
  for (let k = 0; k < 14; k++)
    for (let i = 0; i < 12; i++) {
      const hem = i === 0 || i === 11 || k === 11,
        dusk = 0x420e21
      face(
        b,
        [q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1)],
        hem ? brass : i === 5 || i === 6 || i === 2 || i === 9 ? dusk : red,
        hem ? 13 : iCloth,
      )
    }
  const a = 0.171 * f
  b.ell(a, 0.006, 0.04, 0.071, 0.104, 0.038, 0x5e4939)
  b.rock(a, 0.037, 0.07, 0.071, 0.06, 0.028, gilt)
  b.rock(a, -0.038, 0.063, 0.034, 0.054, 0.021, brass)
  for (let d of [-1, 1]) {
    b.rock(a + 0.041 * d, -0.012, 0.075, 0.022, 0.051, 0.023, steel, 13, 0, 0, -d * 0.24)
    b.ell(a + 0.029 * d, 0.016, 0.094, 0.021, 0.011, 0.008, coal, 18, 0, 0, 0.247 * d, 6)
    b.rock(a + 0.029 * d, 0.018, 0.101, 0.014, 0.005, 0.006, sun, iGem)
  }
  for (let j = 0; j < 4; j++)
    b.rock(a - 0.036 + j * 0.024, 0.087, 0.069, 0.011, 0.059, 0.012, gilt, 13, 0, 0, 0.24 - j * 0.14)
  chain(b, p(0.17, -0.077, 0.066), p(0.206, -0.254, 0.089), 7, 0.015, gold)
  notch(b, 0.208 * f, -0.288, 0.086, 0.039, 0.074, bone, f)
}
function current(b, f) {
  const p = (x, y, z = 0) => v(f * x, y, z)
  // Forward-facing ships' lanterns and two water-carved ribs.
  b.curve(
    [p(0.04, -0.104), p(0.068, 0.04), p(0.152, 0.143), p(0.298, 0.167), p(0.376, 0.051), p(0.339, -0.018)],
    0.011,
    brass,
  )
  b.curve([p(0.04, -0.104), p(0.114, 0.03), p(0.225, 0.105), p(0.363, 0.062)], 0.01, teal)
  for (let i = 0; i < 5; i++) {
    const a = i * 0.36 - 0.52,
      x = 0.21 + 0.16 * Math.sin(a),
      z = 0.019 * Math.cos(a)
    b.rock(
      x * f,
      0.147 + 0.05 * Math.cos(a),
      z,
      0.011,
      0.033 + i * 0.008,
      0.016,
      jade,
      iGlass,
      0.12,
      0,
      -a * f,
    )
    b.ell(x * f, 0.146 + 0.012 * Math.cos(a), z, 0.01, 0.01, 0.012, gold, 13, 0, 0, 0, 6)
  }
  b.ring(0.331 * f, 0.014, 0.001, 0.043, 0.006, gold, 13, 0, 0, 0, 12)
  chain(b, p(0.33, 0.014, 0.01), p(0.32, -0.09, 0.014), 4, 0.016, brass)
  const x = 0.319 * f
  b.lathe(
    x,
    -0.118,
    0,
    [
      [0.003, 0.074],
      [0.063, 0.012],
      [0.077, 0],
      [0.052, -0.018],
    ],
    brass,
    13,
    8,
  )
  b.lathe(
    x,
    -0.246,
    0,
    [
      [0.027, -0.063],
      [0.069, -0.016],
      [0.054, 0.004],
    ],
    brass,
    13,
    8,
  )
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7,
      d = Math.sin(a),
      c = Math.cos(a)
    b.rod(v(x + d * 0.056, -0.119, c * 0.056), v(x + d * 0.052, -0.256, c * 0.052), 0.005, 0x764635)
  }
  b.rock(x, -0.187, 0.011, 0.037, 0.077, 0.039, jade, iGem)
  jewel(b, x, -0.352, 0, 0.019, 0.069, jade, 5)
  const strand = (u, k) => {
    const t = k / 21,
      r = 0.133 + 0.041 * t + 0.043 * Math.sin(5.48 * t + 2.81 * u)
    return p(
      r + 0.044 * u + 0.086 * t,
      0.076 - t * (0.679 + 0.114 * Math.sin(u * 8)),
      0.043 * Math.sin(t * 6.6 + u * 14),
    )
  }
  for (let i = 0; i < 8; i++)
    for (let k = 0; k < 21; k++) {
      const u = i / 8,
        l = (i + 1) / 8
      face(
        b,
        [strand(u, k), strand(l, k), strand(l, k + 1), strand(u, k + 1)],
        i === 1 || i === 6 ? 0x72b799 : i % 2 ? 0x276155 : 0x0c353f,
        i === 1 || i === 6 ? iSteel : iCloth,
      )
    }
  for (let i = 0; i < 3; i++)
    b.curve(
      Array.from({ length: 9 }, (_, k) => strand(i * 0.5, (k * 21) / 8)),
      0.002,
      i % 2 ? brass : jade,
      i % 2 ? 13 : iGlass,
    )
}

function rupture(b, f) {
  // Black iron separated into serrated segments. The seams glow in the shade.
  const p = (x, y, z = 0) => v(x * f, y, z)
  b.curve([p(0.018, 0.001), p(0.204, 0.162, -0.043), p(0.31, 0.23), p(0.46, 0.468, -0.121)], 0.024, 0x423237)
  b.curve(
    [p(0.018, 0.008, 0.015), p(0.204, 0.161), p(0.31, 0.257), p(0.462, 0.473, -0.116)],
    0.005,
    0xe7410e,
    iGem,
  )
  for (let j = 0; j < 10; j++) {
    const t = j / 9,
      w = 0.052 * (1 - 0.28 * t),
      l = 0.505 + Math.sin(t * 3.1) * 0.103 - 0.203 * t,
      a = Math.PI * (0.23 + t * 0.493)
    const q = (u, r = 0, z = 0) =>
      p(
        0.02 + u * l * Math.sin(a) + r * Math.cos(a),
        0.052 + u * l * Math.cos(a) - r * Math.sin(a) + 0.083 * u * u,
        -0.017 - 0.125 * u * u + z,
      )
    const h = j % 3 === 1 ? 0.113 : 0.012
    const tip = q(1 + h),
      near = q(0.385),
      edge = q(0.616, w, 0.01),
      blunt = q(0.573, -w),
      ridge = q(0.56, 0, 0.031)
    face(b, [near, edge, ridge, blunt], 0x381820, iVoid)
    face(b, [blunt, ridge, tip], 0x412b31, iVoid)
    face(b, [edge, ridge, tip], j % 2 ? 0x451423 : 0x8c3022, iVoid)
    b.rod(q(0.126), ridge, 0.015, 0x773731, 13, 0.005, 5)
    b.rod(edge, tip, 0.005, j % 2 ? 0xff5017 : 0xff9526, iGem, 0.0005, 4)
    b.rock(ridge.x, ridge.y, ridge.z, 0.012, 0.032, 0.011, 0xf5420b, iGem, 0, 0, -a * f)
    if (j % 2 === 0) {
      const x = q(0.686, 0, 0.013),
        y = q(0.793, w * 0.39, 0.005),
        z = q(0.841, -w * 0.137, 0.009)
      b.rod(x, y, 0.004, 0xff3b0d, iGem, 0.003, 4)
      b.rod(y, z, 0.0035, 0xff8c0c, iGem, 0.002, 4)
    }
  }
  for (let j = 0; j < 3; j++)
    notch(b, (0.092 + j * 0.064) * f, -0.046 - j * 0.078, 0, 0.043, 0.123, 0x491721, f)
}
function eclipse(b) {
  // The eclipse is a pierced reliquary. Keep the middle open so a rear
  // view still shows the neck, striking arm and the hero on the far side.
  for (let j = 0; j < 16; j++) {
    const a = (TAU * j) / 16
    const p = (r, t, z) => v(Math.sin(a + t) * r, Math.cos(a + t) * r, z)
    const h = j % 4 === 0 ? 0.139 : 0.172
    face(b, [p(0.226, -0.157, -0.003), p(0.226, 0.17, -0.003), p(h, 0.14, 0.01)], 0x180d11, iVoid)
    b.rod(p(0.223, 0.16, 0.003), p(h, 0.14, 0.011), 0.0042, 0xd96122, 13, 0.001, 5)
  }
  for (const r of [0.211, 0.231, 0.253, 0.296])
    b.ring(0, 0, 0.01, r, 0.0029, r < 0.25 ? 0xff5d09 : brass, r < 0.25 ? iFlame : 13, 0, 0, 0, 74)
  for (let i = 0; i < 64; i++) {
    const a = (TAU * i) / 64
    const p = (r, k = 0, z = 0) => v(Math.sin(a + k) * r, Math.cos(a + k) * r, z)
    const n = Math.cos(i * 24.37) * 0.012
    b.rod(p(0.223), p(0.28 + n, 0.045), i % 3 ? 0.002 : 0.005, 0xff4708, iGem, 0.00027, 4)
    if (i % 2 === 0) face(b, [p(0.249), p(0.354 + n, 0.114), p(0.27, 0.13)], i % 4 ? 0x7e2211 : 0x552125, 13)
    if (i % 8 === 0) b.rod(p(0.269), p(0.425), 0.008, 0xb1673d, 13, 0.0009, 5)
  }
}
export function regents(main, e, mesh, model) {
  // A single sprung yoke, mounted behind the shoulder blades. Only the
  // ornament damps the rotation. The harness always follows the spine.
  const yoke = new Group(),
    anchor = model?.getObjectByName('mixamorigSpine2')
  const hinge = v(),
    lean = v(),
    socket = v(),
    d = Math.PI / 180
  main.add(yoke)
  const id = e.model,
    t = e.tint
  const crown = mesh('relic-' + id, (b) => {
    if (id === 'demon') return eclipse(b)
    if (id === 'bell') {
      for (let j = -3; j <= 3; j++) {
        const a = j * 0.38
        const x = Math.sin(a) * 0.224,
          y = Math.cos(a) * 0.224
        b.rock(x, y, 0.006, 0.036, 0.098, 0.028, steel, 13, 0, 0, -a)
        b.rock(x, y, 0.019, 0.014, 0.119, 0.014, ice, 14, 0, 0, -a)
      }
      for (let j = 0; j < 3; j++)
        b.ring(0, 0, 0, 0.183 + j * 0.012, 0.004, j === 1 ? jade : steel, j === 1 ? iGem : 13, 0, 0, 0, 28)
    } else if (id === 'king') {
      for (let j = -5; j <= 5; j++) {
        const a = j * 0.252,
          r = 0.208 + (j % 2) * 0.016
        b.rock(r * Math.sin(a), r * Math.cos(a), 0, 0.033, j % 2 ? 0.116 : 0.151, 0.027, iron, 13, 0, 0, -a)
        b.rock(
          r * Math.sin(a),
          r * Math.cos(a),
          0.016,
          0.024,
          j % 2 ? 0.085 : 0.117,
          0.016,
          gilt,
          13,
          0,
          0,
          -a,
        )
        b.rock(0.21 * Math.sin(a), 0.21 * Math.cos(a), 0.032, 0.013, 0.034, 0.014, red, 14, 0, 0, -a)
      }
      b.ring(0, 0, 0, 0.212, 0.008, gold, 13)
      b.ring(0, 0, 0, 0.192, 0.005, brass, 13)
      for (let j = 0; j < 15; j++) {
        const a = (j * TAU) / 15
        b.rock(Math.sin(a) * 0.187, Math.cos(a) * 0.187, 0, 0.012, 0.025, 0.014, t, 14, 0, 0, -a)
      }
    } else {
      const water = id === 'mother',
        count = water ? 18 : 36,
        r = water ? 0.256 : 0.19
      for (let f of [-1, 1])
        b.ring(0, 0, 0, r + 0.015 * f, 0.005, f > 0 ? brass : t, f < 0 ? iGem : 13, 0, 0, 0, 48)
      for (let i = 0; i < count; i++) {
        const a = (TAU * i) / count,
          k = i % 3 ? 1 : 2.4
        if (water) {
          b.ring(r * Math.sin(a), r * Math.cos(a), 0.014, 0.043, 0.004, 0x858d67, 13, 0, 0, 0, 14)
          b.rock(
            Math.sin(a) * r,
            Math.cos(a) * r,
            0,
            0.01,
            k * 0.019,
            0.012,
            i % 2 ? jade : brass,
            i % 2 ? iGlass : 13,
            0,
            0,
            -a,
          )
        } else {
          b.rock(
            Math.sin(a) * r,
            Math.cos(a) * r,
            0,
            0.012,
            k * 0.044,
            0.01,
            i % 2 ? t : gilt,
            i % 2 ? 14 : 13,
            0,
            0,
            -a,
          )
          if (i % 3 === 0)
            b.ring(0.257 * Math.sin(a), 0.257 * Math.cos(a), 0, 0.016, 0.003, gilt, 13, 0, 0, 0, 10)
        }
      }
    }
  })
  crown.position.set(0, id === 'demon' ? 0.008 : id === 'severin' ? 0.094 : 0.048, -0.216)
  yoke.add(crown)
  const build = { severin: fenestra, demon: rupture, bell: foundry, mother: current, king: banner }[id]
  const wings = [-1, 1].map((f) => {
    const prop = mesh('wing-' + id + f, (b) => build(b, f))
    prop.position.set(0.106 * f, -0.062, -0.132)
    yoke.add(prop)
    return prop
  })
  let spin = 0,
    previous = 0,
    form = 1,
    joined = false
  main.userData.tick = (s, u, w, phase, pose) => {
    const dt = Math.min(0.061, Math.max(0, u - previous)),
      slow = id === 'king' || id === 'bell' || id === 'mother'
    previous = u
    spin += (phase === 2 ? -0.31 : 0.193) * dt
    form += (phase - form) * (1 - Math.exp(-dt * 5.6))
    main.userData.forge = form
    main.userData.clock = u
    const lost = Math.min(1, (e.death || 0) * 2.86)
    if (anchor && pose) {
      main.worldToLocal(anchor.getWorldPosition(socket))
      yoke.position.copy(socket)
      // Staggered response keeps the heavy bells lagging behind the back.
      hinge.set(pose.pitch * d, pose.turn * d, pose.roll * d)
      lean.lerp(hinge, joined ? 1 - Math.exp(-dt * (slow ? 12 : 18)) : 1)
      joined = true
      yoke.rotation.set(
        hinge.x * 0.41 + lean.x * 0.19,
        hinge.y * 0.31 + lean.y * 0.36,
        hinge.z * 0.46 + lean.z * 0.29,
        'YXZ',
      )
      crown.position.y = (id === 'demon' ? 0.008 : id === 'severin' ? 0.094 : 0.048) + 0.066 * pose.coat
      crown.rotation.x = -0.43 * lean.x
      crown.rotation.y = -0.29 * lean.y
    } else yoke.position.y = 0.77
    crown.rotation.z = id === 'king' || id === 'bell' ? Math.sin(u * 0.75) * 0.071 : spin
    crown.scale.setScalar(
      (id === 'demon' ? 0.515 : 1) *
        (1 + 0.037 * Math.sin(u * 2.5) + 0.048 * form + 0.082 * w) *
        (1 - 0.94 * lost),
    )
    crown.material.userData.heat.value = (1 + 0.26 * Math.sin(u * 3.18)) * (e.veil ? 1.4 : 0.55 + 1.1 * w)
    for (let i = 0; i < 2; i++) {
      const q = wings[i],
        side = i ? 1 : -1
      const flare = pose?.coat || 0,
        twist = lean.y - hinge.y
      q.rotation.x = lean.x * 0.1 + 0.106 * twist * side
      q.rotation.y = side * (0.12 + Math.sin(u * 2.17) * 0.112 + 0.24 * w + 0.37 * flare) + 0.163 * twist
      q.rotation.z =
        side *
          ((slow ? 0.018 : 0.072) +
            0.053 * Math.sin(u * 1.75) +
            (slow ? 0.032 : 0.152) * (form - 1) +
            0.114 * w -
            (slow ? 0.32 : 0.49) * flare -
            0.66 * lost) -
        0.133 * twist
      q.scale.setScalar(
        (id === 'demon' ? 0.65 : 1) *
          (slow ? 0.86 + 0.052 * form + 0.054 * w : 0.81 + 0.101 * form + 0.096 * w) *
          (1 - lost * 0.82),
      )
      q.material.userData.heat.value = 0.68 + 0.21 * form + 0.84 * w
    }
  }
}
