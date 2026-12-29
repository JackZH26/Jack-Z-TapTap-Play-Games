import * as T from 'three'
import { Batch, MAT as M, V, PI, HALF, canvasTexture, decal, materialSprite } from './geometry.js'
import { choose, randomFrom } from './route.js'
import { surface } from './surfaces.js'

const concrete = 0x677184,
  trim = 0x95a4bb,
  rail = 0x828992
const gantries = [
  ['南北高架路', 'N-S Elevated Rd', '延安高架路', 'Yan’an Elevated Rd'],
  ['南北高架路', 'N-S Elevated Rd', '徐家汇路', 'Xujiahui Rd'],
  ['内环高架路', 'Inner Ring Elevated Rd', '鲁班路', 'Luban Rd'],
  ['南北高架路', 'N-S Elevated Rd', '淮海中路', 'Huaihai Rd (M)'],
  ['南北高架路', 'N-S Elevated Rd', '新闸路', 'Xinzha Rd'],
  ['南北高架路', 'N-S Elevated Rd', '天目中路', 'Tianmu Rd (M)'],
]
function board(names, index) {
  const [cn, en, r, re] = names
  return canvasTexture(1280, 308, (c, w, h) => {
    const base = c.createLinearGradient(0, 0, 0, h)
    base.addColorStop(0, '#075e4a')
    base.addColorStop(0.7, '#00885e')
    base.addColorStop(1, '#006047')
    c.fillStyle = base
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#d4eee7'
    c.lineWidth = 6
    for (const [a, b] of [
      [7, 738],
      [769, 504],
    ]) {
      c.beginPath()
      c.roundRect(a, 7, b, 294, 14)
      c.stroke()
    }
    c.fillStyle = '#eefbee'
    c.textAlign = 'center'
    c.font = 'bold 94px "Microsoft YaHei","PingFang SC",sans-serif'
    c.fillText(cn, 376, 116, 626)
    c.font = 'bold 43px Arial,sans-serif'
    c.fillText(en, 376, 173, 620)
    function arrow(x, y, angle) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      c.beginPath()
      for (const [a, b] of [
        [-10, 43],
        [-10, 1],
        [-31, 1],
        [0, -47],
        [31, 1],
        [10, 1],
        [10, 43],
      ])
        c.lineTo(a, b)
      c.closePath()
      c.fill()
      c.restore()
    }
    arrow(194, 238, 0)
    arrow(554, 238, 0)
    c.font = 'bold 79px "Microsoft YaHei","PingFang SC",sans-serif'
    c.fillText(r, 1022, 107, 454)
    c.font = 'bold 40px Arial,sans-serif'
    c.fillText(re, 1022, 166, 461)
    c.font = 'bold 54px Arial,sans-serif'
    c.fillText(index % 2 ? '300 m' : '500 m', 964, 257)
    arrow(1177, 238, 0.77)
    c.fillStyle = '#152128'
    c.fillRect(753, 0, 7, h)
    c.fillStyle = '#ffffff14'
    for (let x = 18; x < w; x += 186) c.fillRect(x, 9, 2, 287)
  })
}
function signGroup(parent, mat) {
  const frame = new T.Group()
  parent.add(frame)
  const b = new Batch()
  for (const s of [-1, 1]) {
    const x = s * 5.98
    b.cyl(x, 3.94, 0, 0.145, 8.05, 0x757e8e, M.ROADMETAL)
    b.cyl(x, 0.77, 0, 0.25, 1.54, concrete, M.STONE)
    b.tube(V(x, 5.34, 0), V(x - s * 2, 7.1, 0), 0.07, trim, M.ROADMETAL)
  }
  for (let j = 0; j < 2; j++) {
    b.box(0, 6.24 + j * 1.32, 0, 12.1, 0.12, 0.21, rail, M.ROADMETAL)
    for (let i = -6; i < 6; i++)
      b.tube(V(i, 6.24 + j * 1.32, 0), V(i + 1, 7.56 - j * 1.32, 0), 0.035, trim, M.ROADMETAL)
  }
  b.box(0, 6.74, 0.1, 10.14, 2.47, 0.19, 0x364052)
  for (let i = -3; i <= 3; i += 2) {
    b.box(i * 1.35, 5.55, 0.44, 0.04, 0.05, 0.6, trim)
    b.box(i * 1.35, 5.58, 0.75, 1.04, 0.1, 0.16, 0x414b59)
    b.box(i * 1.35, 5.65, 0.75, 0.98, 0.035, 0.065, 0xecffff, M.LIT)
  }
  b.mesh(mat, frame)
  const plate = decal(board(gantries[0], 0), 10.06, 2.42, 0, 6.74, 0.202, frame)
  const maps = gantries.map(board)
  maps[0].dispose()
  maps[0] = plate.material.map
  frame.userData.refresh = (i) => {
    plate.material.map = maps[i % maps.length]
  }
  return frame
}

// Small fragments are part of the road surface, never obstacles. Keep the
// centre cleaner than the gutters and let the facets catch each lamp.
function scatter(b) {
  const r = randomFrom(39599)
  const leaves = [0x82502f, 0x6d552f, 0x794731, 0x886035, 0x575135, 0x613c27]
  for (let i = 0; i < 138; i++) {
    const x = (i % 2 ? -1 : 1) * (r() < 0.59 ? 4.34 + r() * 0.56 : r() * 4.56)
    const z = -r() * 92,
      rad = 0.014 + 0.041 * r(),
      yaw = r() * PI * 2
    if (i % 4 === 1) {
      b.box(x, 0.006, z, rad, 0.011, rad * 0.56, 0x6e6b61, 0, 0.08, yaw, 0.016)
      continue
    }
    const ink = choose(r, leaves)
    const a = Math.sin(yaw),
      c = Math.cos(yaw)
    const p = (u, v, h) => V(x + rad * (u * c - v * a), 0.005 + rad * h, z + rad * (v * c + u * a))
    for (const s of [-1, 1]) {
      b.quad(p(0, -0.7, 0.05), p(s * 0.52, -0.38, 0.19), p(s * 0.86, 0.26, 0.065), p(0, 0, 0.042), ink)
      b.quad(p(0, 0, 0.042), p(s * 0.61, 0.18, 0.084), p(s * 0.29, 0.43, 0.138), p(0, 1, 0.296), ink)
    }
  }
}
function barriers(parent, mat, glow) {
  const b = new Batch()
  scatter(b)
  for (let s of [-1, 1]) {
    const x = 5.34 * s
    b.box(x, 0.34, -46, 0.48, 0.91, 92, concrete, M.PARAPET)
    b.box(x - 0.196 * s, 0.174, -46, 0.19, 0.348, 92, 0x80828b, M.PARAPET, 0.0, 0, -s * 0.19)
    b.box(x, 0.8, -46, 0.54, 0.072, 92, 0x85909e, M.PARAPET)
    b.box(x - s * 0.11, 0.995, -46, 0.18, 0.147, 92, rail, M.ROADMETAL)
    b.box(x - s * 0.17, 0.889, -46, 0.083, 0.047, 92, 0x67758a, M.ROADMETAL)
    for (let j = 0; j < 46; j++) {
      const z = -2 * j
      b.box(x, 0.929, z, 0.145, 0.36, 0.09, 0x626a78, M.ROADMETAL)
      if (j % 2 === 0) {
        b.box(x - s * 0.242, 0.43, z, 0.014, 0.75, 0.015, 0x3e434a, M.STONE)
        b.box(x - s * 0.251, 0.584, z, 0.045, 0.138, 0.22, 0x232933)
        b.box(x - s * 0.28, 0.584, z, 0.031, 0.095, 0.164, s < 0 ? 0xffb949 : 0xe4f3ff, M.LIT, 0, -s * 0.35)
      }
      if (j % 4 === 0) {
        b.box(x - s * 0.12, 1.124, z, 0.162, 0.12, 0.055, 0x323c49)
        b.box(x - s * 0.12, 1.126, z + 0.035, 0.134, 0.076, 0.028, s < 0 ? 0xffbe53 : 0xfaffff, M.LIT)
      }
    }
    for (let j = 0; j < 23; j++) {
      const z = -4 * j - 1.36
      b.box(s * 4.772, 0.006, z, 0.082, 0.016, 0.135, 0x383e4b)
      b.box(s * 4.772, 0.014, z + 0.043, 0.066, 0.015, 0.064, s < 0 ? 0xe3ac58 : 0x9fcce6, M.LIT, 0.13)
    }
    // A second carriageway is visible above the central divider.
    if (s === 1) {
      b.box(11.3, -0.1, -46, 11.6, 0.15, 92, 0x272d36)
      b.box(17, 0.35, -46, 0.52, 1.04, 92, concrete, M.STONE)
      b.box(17, 0.91, -46, 0.25, 0.14, 92, trim, M.ROADMETAL)
    }
    for (let i = 0; i < 4; i++) {
      const z = -i * 23 - 6.4
      const pos = s === 1 ? 5.58 : -5.8
      b.cyl(pos, 4.55, z, 0.109, 9.2, 0x758298, M.ROADMETAL, 8, 0, 0, 0, 0.56)
      b.cyl(pos, 1.01, z, 0.173, 2.2, 0x586175, M.STONE, 8)
      let a = V(pos, 9.12, z)
      for (let j = 1; j <= 5; j++) {
        const p = j * PI * 0.1
        const end = V(pos - s * 1.16 * (1 - Math.cos(p)), 9.12 + Math.sin(p) * 0.858, z)
        b.tube(a, end, 0.061, 0x97a8bf, M.ROADMETAL, 6)
        a = end
      }
      const lightX = pos - s * 1.56
      b.box(lightX, 9.971, z, 1.11, 0.154, 0.35, 0x91a4b8, M.ROADMETAL, 0, 0, 0.06 * s)
      b.box(lightX, 9.884, z, 0.99, 0.05, 0.31, 0xfff3d1, M.LIT)
      const halo = materialSprite(glow, 0xffdbad, 0.69)
      halo.position.set(lightX, 9.82, z + 0.2)
      halo.scale.set(4.32, 3.74, 1)
      parent.add(halo)
      if (s === 1) {
        b.tube(V(pos, 9.12, z), V(pos + 1.51, 9.75, z), 0.062, trim, M.ROADMETAL)
        b.box(pos + 1.75, 9.72, z, 0.87, 0.07, 0.3, 0xfff4de, M.LIT)
      }
    }
  }
  return b.mesh(mat, parent)
}

function overpass(parent, mat, phase) {
  const b = new Batch()
  const lamp = phase ? 0x856dff : 0x329bff
  const depth = phase ? 8.3 : 12.2
  const h = phase ? 10.3 : 8.1
  const bend = (x) => Math.sin(x * 0.029 + phase) * 8 + x * (phase ? -0.45 : 0.18)
  for (let j = -12; j < 12; j++) {
    const x = j * 6,
      z = bend(x),
      z1 = bend(x + 6)
    const length = Math.hypot(6, z1 - z) + 0.07
    const yaw = -Math.atan((z1 - z) / 6)
    const mid = (z + z1) * 0.5
    b.box(x + 3, h, mid, length, 0.89, depth, 0x515c71, M.STONE, 0, yaw)
    for (const side of [-1, 1]) {
      const dx = Math.sin(yaw) * side,
        dz = Math.cos(yaw) * side
      for (const [y, o, w, col, m] of [
        [0.68, -0.14, 0.67, 0x687894, M.STONE],
        [1.13, -0.14, 0.101, trim, M.ROADMETAL],
        [0.2, 0.05, 0.142, lamp, M.LIT],
        [-0.02, 0.05, 0.158, phase ? 0x4b3995 : 0x185da3, M.LIT],
        [-0.34, 0.05, 0.062, 0xc7efff, M.LIT],
      ]) {
        b.box(
          x + 3 + dx * (depth / 2 + o),
          h + y,
          mid + dz * (depth / 2 + o),
          length + 0.07,
          w,
          0.208,
          col,
          m,
          0,
          yaw,
        )
      }
      b.box(
        x + 3 + dx * (depth / 2 - 0.61),
        h - 0.58,
        mid + dz * (depth / 2 - 0.61),
        length,
        0.236,
        0.57,
        0x424961,
        M.STONE,
        0,
        yaw,
      )
    }
    for (const q of [-0.3, 0, 0.3]) {
      b.box(
        x + 3 + Math.sin(yaw) * depth * q,
        h - 0.58,
        mid + Math.cos(yaw) * depth * q,
        length,
        0.44,
        0.34,
        0x434c66,
        M.STONE,
        0,
        yaw,
      )
    }
    b.box(x + 2, h - 0.71, mid + 1.2, 0.23, 0.08, 1.15, 0xffdcad, M.LIT, 0, yaw)
    if (Math.abs(x) > 6 && (j % 4 === 2 || j % 4 === -2)) {
      b.cyl(x, h / 2 - 4, z, 1.03, h + 7, 0x475476, M.STONE, 12, 0, 0, 0, 1.15)
      b.box(x, h - 1.59, z, 1.99, 1.42, depth * 0.85, 0x485275, M.STONE, 0, yaw)
      b.cyl(x, h - 2.6, z, 1.24, 0.148, lamp, M.LIT)
      for (const side of [-1, 1])
        b.tube(V(x, h - 4, z), V(x + side * 3, h - 0.66, z + side * 0.57), 0.52, 0x525f82, M.STONE)
    }
  }
  b.mesh(mat, parent)
}
function tower(b, x, z, w, h, d, r) {
  const facade = choose(r, [0x5f6674, 0x747181, 0x46516c, 0x536181, 0x354255, 0x7e8389])
  const style = choose(r, [M.TOWER, M.SKYGLASS, M.FACADE, M.TOWER, M.SKYGLASS])
  const top = 0x232730
  const shape = Math.abs(Math.floor(z * 4.16 + x * 3.71)) % 5
  b.box(x, h * 0.5 - 6, z, w, h + 12, d, facade, style)
  if (shape === 0 || shape === 2) {
    // Setbacks and end bays give the skyline a distinct silhouette as the
    // road passes residential terraces, office glass and mechanical floors.
    const extra = shape === 2 ? 6.4 : 10.8
    const span = shape === 2 ? 0.67 : 0.8
    b.box(x, h + extra * 0.5, z, w * span, extra, d * 0.86, facade, style)
    b.box(x, h + extra, z, w * span + 0.54, 0.26, d * 0.86 + 0.52, top)
    if (shape === 0) {
      b.box(x, h + extra - 0.25, z, w * span + 0.58, 0.24, d * 0.86 + 0.55, 0xe5b569, M.LIT)
      for (const end of [-1, 1])
        b.box(x + end * w * 0.21, h + extra + 1.31, z, w * 0.286, 2.44, d * 0.42, facade, M.SKYGLASS)
    }
  }
  if (shape === 1 || shape === 3) {
    for (const end of [-1, 1]) {
      const height = h * (shape === 1 ? 0.94 : 0.734)
      const cx = x + end * w * 0.326
      b.box(cx, height * 0.5 - 6, z + d * 0.49, w * 0.246, height + 12, 3.43, facade, style)
      b.box(cx, height, z + d * 0.49, w * 0.246 + 0.18, 0.28, 3.61, top)
      if (shape === 3)
        for (let k = 2; k < height; k += 3.58) {
          b.box(cx, k, z + d * 0.49, w * 0.26, 0.11, 3.63, 0x222837)
        }
    }
  }
  b.box(x, h + 0.12, z, w + 0.48, 0.39, d + 0.48, top)
  b.box(x, h + 0.97, z, w * 0.48, 2.12, d * 0.47, top, M.STONE)
  for (let j = -1; j <= 1; j++)
    b.box(x + j * w * 0.205, h + 0.62, z + d * 0.35, w * 0.15, 1.15, 1.52, 0x202531)
  if (r() < 0.51) {
    const color = choose(r, [0x86a4de, 0xacc5ce, 0xe2ad6c, 0xc56e73, 0x5d93cb])
    b.box(x, h - 0.12, z, w + 0.095, 0.128, d + 0.095, color, M.LIT)
    if (r() < 0.16)
      for (const end of [-1, 1])
        b.box(x + end * w * 0.493, h * 0.5, z + d * 0.502, 0.089, h, 0.16, color, M.LIT)
  }
  if (r() < 0.45) {
    b.cyl(x, h + 3, z, 0.067, 6, 0x151823)
    b.ball(x, h + 6.09, z, 0.153, 0.15, 0.153, 0xff3d2a, M.LIT, 6)
  }
  for (let i = -1; i <= 1; i++)
    b.box(x + i * (w * 0.5 - 0.16), h * 0.5 - 3, z, 0.321, h + 6, d + 0.21, 0x202027)
}
export function makeCity(scene, maps, glow) {
  const mat = surface(maps)
  const group = new T.Group()
  scene.add(group)
  const rails = new T.Group()
  barriers(rails, mat, glow)
  const stretches = [rails, rails.clone(), rails.clone(), rails.clone()]
  group.add(...stretches)
  const signs = [signGroup(group, mat), signGroup(group, mat)]
  const bridges = Array.from({ length: 4 }, (_, i) => {
    const g = new T.Group()
    overpass(g, mat, i % 2)
    group.add(g)
    return g
  })
  const blocks = [],
    r = randomFrom(36)
  for (let i = 0; i < 7; i++) {
    const b = new Batch()
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const x = s * (61 + r() * 74),
          z = -k * 20
        tower(b, x, z, 9 + r() * 17, 16 + r() * 45, 11 + r() * 8, r)
      }
      if (i % 3 !== 0) tower(b, s * (36 + r() * 22), -38, 13 + r() * 13, 15 + r() * 29, 18, r)
    }
    const mesh = b.mesh(mat, group)
    blocks.push(mesh)
  }
  return function update(distance, clock) {
    mat.uniforms.runTime.value = clock
    mat.uniforms.scroll.value = distance % 23
    const pos = (off, len, behind) => ((distance + len * 2 - off - behind) % len) - len + behind
    stretches.forEach((s, i) => (s.position.z = pos(i * 92, 368, 112)))
    signs.forEach((g, i) => {
      const off = 39 + i * 132
      const n = Math.floor((distance - off - 12) / 264) + 1
      g.position.z = distance - off - n * 264
      if (g.userData.cycle !== n) {
        g.userData.cycle = n
        g.userData.refresh((n * 2 + i + 600) % gantries.length)
      }
    })
    bridges.forEach((g, i) => {
      g.position.z = pos([74, 107, 219, 318][i], 422, 40)
    })
    blocks.forEach((m, i) => (m.position.z = pos(i * 76, 532, 97)))
  }
}
