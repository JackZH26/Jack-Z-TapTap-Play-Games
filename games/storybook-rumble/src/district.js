import { group, cyl, box, rod, ball, merge } from './shapes.js'

import { ring, coat } from './bakery.js'

import { M, tau } from './sim.js'

import { themes } from './themes.js'

const { sin, cos } = Math

const ice = 0xc0ecff

function blade(o, c, x, y, z, w, d, a) {
  const b = ball(o, c, x, y, z, w, 0.087, d, 7)
  b.rotation.y = a
  return b
}

function seal(o, id, r) {
  const { icing, accent } = themes[id]
  o.scale.setScalar(r)
  if (1 === id) {
    for (let i = 0; i < 3; i++) {
      box(o, icing, 0, 0, 0, 0.11, 0.056, 1.92).rotation.y = (i * tau) / 6
    }
    for (let i = 0; i < 6; i++) {
      const p = group(o)
      p.rotation.y = (i * tau) / 6
      for (let d of [-1, 1]) {
        box(p, icing, 0.145 * d, 0.002, 0.667, 0.082, 0.061, 0.426).rotation.y = 0.73 * d
      }
    }
    cyl(o, ice, 0, 0.037, 0, 0.265, 0.3, 0.064, 6)
  } else if (2 === id) {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      blade(o, icing, 0.56 * sin(a), 0, 0.56 * cos(a), 0.311, 0.46, a)
    }
    cyl(o, 0xffc25a, 0, 0.085, 0, 0.223, 0.238, 0.076, 9)
  } else {
    cyl(o, icing, 0, 0, 0, 0.932, 0.975, 0.073, 18)
    cyl(o, 0xffcd45, 0, 0.043, 0, 0.761, 0.75, 0.033, 18)
    for (let i = 0; i < 3; i++) {
      box(o, icing, 0, 0.063, 0, 0.067, 0.045, 1.66).rotation.y = (i * tau) / 6
    }
    blade(o, accent, 0.624, 0.091, -0.667, 0.225, 0.478, -1.07)
  }
}

function island(o, id, seed) {
  const { wafer, icing } = themes[id]
  cyl(o, wafer, 0, -0.864, 0, 1.57, 1.4, 0.78, 16)
  cyl(o, icing, 0, -0.44, 0, 1.534, 1.565, 0.197, 16)
  ring(o, icing, -0.413, 1.413, 0.181, 20)
  if (1 === id) {
    for (let i = -1; i <= 1; i++) {
      const tree = group(o, 0.774 * i, -0.37, i ? 0.44 : -0.25)
      tree.scale.setScalar(0 === i ? 1.13 : 1 === i ? 0.65 : 0.49)
      cyl(tree, 0x8f6758, 0, 0.42, 0, 0.17, 0.21, 0.96, 8)
      for (let j = 0; j < 3; j++) {
        const r = 1 - 0.2 * j
        cyl(tree, 0x4699aa, 0, 1 + 0.66 * j, 0, 0.06, r, 1.21, 9)
        cyl(tree, 16580607, 0, 1.22 + 0.66 * j, 0, 0.01, 0.97 * r, 1.23, 9)
      }
      coat(cyl(tree, ice, 0, 3.194, 0, 0.017, 0.244, 0.565, 5), 6)
    }
  } else if (2 === id) {
    const tree = group(o, 0, -0.43, 0)
    tree.rotation.y = 0.76 * seed
    rod(tree, 0x885044, [0, 0, 0], [-0.19, 1.5, 0], 0.269, 0.152)
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5,
        x = 0.92 * sin(a),
        z = 0.92 * cos(a),
        y = 1.604 + 0.44 * cos(3 * a)
      rod(tree, 0xa36456, [-0.096, 0.9, 0], [x, y, z], 0.159, 0.108)
      ball(tree, i % 2 ? 0xf692af : 0xffadc1, x, y + 0.336, z, 1, 0.838, 0.984, 9)
      ball(tree, 0xffd3dc, x - 0.215, y + 0.809, z, 0.774, 0.533, 0.667, 8)
    }
    ball(tree, 0xffb2c2, 0, 2.862, 0, 1.16, 0.834, 1.114, 10)
    ball(tree, 0xffdfe3, -0.147, 3.292, 0, 0.98, 0.573, 0.954, 9)
  } else {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      blade(o, i % 2 ? 6525540 : 0x91c36d, 0.91 * sin(a), -0.18, 0.91 * cos(a), 0.53, 0.84, a).rotation.x = -0.34
    }
    const fruit = group(o, 0, 0.57, 0)
    fruit.rotation.z = -0.37
    ball(fruit, 0xffc63a, 0, 0.04, 0, 1.035, 1.247, 1.035, 14)
    ball(fruit, 0xffc63a, 0, 1.201, 0, 0.185, 0.194, 0.178, 7)
    blade(fruit, 6525540, 0.47, 1.32, 0, 0.343, 0.795, 1.4).rotation.z = 0.32
    const slice = group(o, -0.644, 0.481, 0.884)
    slice.rotation.x = 1.035
    seal(slice, id, 0.879)
  }
}

export function districts(scene, mat) {
  const models = new Map()
  return (id) => {
    if (id && !models.has(id)) {
      const root = group(scene),
        blocks = group(root)
      M.rows.forEach((row, j) =>
        Array.from(row, (c, i) => {
          if ('#' !== c) {
            return
          }
          const mid = (M.n - 1) / 2
          const x = (i - mid) * M.tile,
            z = (j - mid) * M.tile
          ;[row[i - 1], row[i + 1], M.rows[j - 1]?.[i], M.rows[j + 1]?.[i]].filter((v) => '#' === v).length < 2 ||
            (10 === Math.max(Math.abs(x), Math.abs(z)) && 10 !== Math.min(Math.abs(x), Math.abs(z))) ||
            seal(group(blocks, x, 1.71, z), id, 0.649)
        }),
      )
      const { icing, wafer } = themes[id]
      cyl(blocks, wafer, 0, -0.008, 0, 1.154, 1.162, 0.031, 32)
      ring(blocks, icing, 0.018, 1.111, 0.048, 32)
      seal(group(blocks, 0, 0.047, 0), id, 0.894)
      merge(blocks, mat).castShadow = !1
      const side = group(root)
      for (let k of [-20, -10, -4, 4, 10, 20]) {
        const u = group(side, k, 0, -25.047)
        u.scale.setScalar(0.95)
        island(u, id, k)
      }
      for (let k of [-8, -4, 4, 8]) {
        const q = group(side, k, 0.11, -22.955)
        if (1 === id) {
          for (let j = -1; j <= 1; j++) {
            cyl(q, j ? ice : 16580607, 0.225 * j, j ? 0.085 : 0.188, 0, 0.012, 0.192, j ? 0.367 : 0.642, 5)
          }
        } else if (2 === id) {
          for (let j = -1; j <= 1; j++) {
            ball(q, j ? 0xffb3ca : 0xffeff4, 0.257 * j, j ? 0.103 : 0.19, 0, 0.228, 0.176, 0.211, 7)
          }
        } else {
          ball(q, 0xffcb36, 0, 0.158, 0, 0.275, 0.241, 0.238, 8)
          blade(q, 6525540, 0.188, 0.319, 0, 0.101, 0.221, 1.19)
        }
      }
      const mesh = merge(side, mat)
      mesh.castShadow = !1
      for (let j = 1; j < 4; j++) {
        const q = group(root)
        q.rotation.y = (j * tau) / 4
        q.add(mesh.clone())
      }
      models.set(id, root)
    }
    for (let [n, o] of models) {
      o.visible = n === id
    }
  }
}
