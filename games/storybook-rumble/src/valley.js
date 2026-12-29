import { T, group, mesh, box, merge, cyl } from './shapes.js'

import { themes } from './themes.js'

import { districts } from './district.js'

import { waterfront } from './water.js'

import { detailSwitch } from './distance.js'

import { scenery } from './surfaces.js'

import { town } from './town.js'

import { gift, ring, coat, dot, milk, vanilla, cream, pink, baked, sponge } from './bakery.js'

import { candyfloss } from './cotton.js'

import { ground, grassfield } from './fresco.js'

import { M, tau, cap } from './sim.js'

const { sin, cos, PI } = Math

export function* valley(s, low, gl) {
  const tint = {
    lane: {
      value: new T.Vector3(),
    },
    lake: {
      value: new T.Vector3(),
    },
    leaf: {
      value: new T.Vector3(),
    },
    cloud: {
      value: new T.Vector3(),
    },
    wafer: {
      value: new T.Color(),
    },
    roof: {
      value: new T.Color(),
    },
    change: {
      value: 0,
    },
  }
  let mat = scenery(low, tint),
    wind = town(s, mat, low)
  yield
  let clouds = candyfloss(s, low, tint),
    live = [],
    grass = grassfield(s, low, tint)
  let bay = waterfront(s, gl, low, mat),
    water = ground(s, low, bay, tint)
  yield
  let tiles = Array.from(
    {
      length: 9,
    },
    () => group(s),
  )
  let tile = (x, z) => tiles[(x < -6 ? 0 : x > 6 ? 2 : 1) + (z < -6 ? 0 : z > 6 ? 6 : 3)]
  const mid = (M.n - 1) / 2
  M.rows.forEach((row, j) =>
    Array.from(row, (c, i) => {
      if ('#' !== c) {
        return
      }
      let x = (i - mid) * M.tile,
        z = (j - mid) * M.tile,
        o = group(tile(x, z), x, 0, z)
      let inner = Math.max(Math.abs(x), Math.abs(z)) <= 10
      coat(box(o, 0x90432e, 0, 0.282, 0, 2, 0.58, 2, 0.119), 11)
      coat(box(o, cream, 0, 0.638, 0, 1.951, 0.234, 1.951, 0.088))
      coat(box(o, 0xb65d34, 0, 0.969, 0, 2, 0.499, 2, 0.078), 11)
      coat(box(o, milk, 0, 1.237, 0, 1.96, 0.16, 1.96, 0.059))
      coat(box(o, inner ? 0xb9644a : 0x9c5438, 0, 1.435, 0, 1.996, 0.326, 1.996, 0.126), 11)
      coat(box(o, inner ? 0xe28e68 : 0xd99965, 0, 1.59, 0, 1.82, 0.169, 1.82, 0.082), 11)
      const isCorner =
        ('#' === M.rows[j][i - 1] || '#' === M.rows[j][i + 1]) &&
        ('#' === M.rows[j - 1]?.[i] || '#' === M.rows[j + 1]?.[i])
      if (!isCorner && 0 !== x && 0 !== z) {
        for (let a of [-0.467, 0.467]) {
          for (let b of [-0.467, 0.467]) {
            cyl(o, inner ? 0xa85133 : 0x9b5136, a, 1.681, b, 0.084, 0.104, 0.023, 9)
          }
        }
      }
    }),
  )
  yield
  let edge = group(s)
  for (let k = 0; k < 4; k++) {
    let q = group(edge)
    q.rotation.y = (k * PI) / 2
    for (let [col, y, h, d] of [
      [sponge, -0.81, 1.46, 0.39],
      [cream, -0.39, 0.15, 0.426],
      [baked, -0.574, 0.164, 0.42],
    ]) {
      coat(box(q, col, 0, y, -22.94, 46.2, h, d, 0.067), 7)
    }
    for (let j = -11; j <= 11; j++) {
      coat(box(q, j % 2 ? cream : milk, 2 * j, 0.041, -22.978, 1.995, 0.254, 0.356, 0.113))
      j % 3 === 0 && dot(q, pink, 2 * j, 0.16, -22.98, 0.135, 0.106, 0.131, 8)
    }
  }
  merge(edge, mat)
  for (let [x, z] of M.well) {
    let q = group(tile(x, z), x, 0, z)
    cyl(q, baked, 0, 0.033, 0, 1.533, 1.58, 0.096, 48)
    cyl(q, 0x589fab, 0, 0.092, 0, 1.37, 1.373, 0.052, 48)
    ring(q, milk, 0.116, 1.373, 0.078, 36)
    ring(q, 0x6ff8f5, 0.123, 1.212, 0.039, 36)
    for (let i = 0; i < 20; i++) {
      let p = group(q)
      p.rotation.y = (i * tau) / 20
      dot(p, i % 2 ? vanilla : cream, 0, 0.127, 1.49, 0.271, 0.148, 0.151, 7)
      i % 5 === 0 && coat(mesh(p, new T.OctahedronGeometry(0.179), 0x67ecea, 0, 0.24, 1.487), 6)
    }
  }
  for (let t of tiles) {
    merge(t, mat)
  }
  for (let [i, [x, z]] of M.cache.entries()) {
    let q = group(s, x, 0, z)
    live.push(q)
    gift(q, i)
    merge(q, mat)
  }
  yield
  const swap = detailSwitch(s),
    decorate = districts(s, mat)
  let current = -1
  return (g, t, camera, tilt) => {
    const id = g.theme ?? 0
    if (current !== id) {
      current = id
      const style = themes[id]
      for (let name of ['lane', 'lake', 'leaf', 'cloud']) {
        tint[name].value.fromArray(style[name])
      }
      for (let name of ['wafer', 'roof']) {
        tint[name].value.setHex(style[name])
      }
      tint.change.value = id ? 1 : 0
      decorate(id)
      bay.invalidate()
    }
    swap(!0 === camera.isOrthographicCamera)
    mat.time.value = t
    bay.refresh(camera, tilt, wind, t)
    wind(t, camera)
    water(t)
    for (let q of live) {
      q.visible = !1
    }
    for (let b of g.boxes) {
      let q = live[b.i]
      q.visible = !0
      q.scale.y = 1 - 0.19 * cap(1 - 7 * (g.t - b.flash || 1))
      q.rotation.z = b.hp < 900 ? 0.09 : 0
    }
    grass(t, g.me)
    clouds(t, g.me)
  }
}
