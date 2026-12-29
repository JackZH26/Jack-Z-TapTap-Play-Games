import { exterior } from './livery.js'

import * as T from './three.js'

import {
  assembly,
  pi,
  Fe,
  alloy,
  chrome,
  carbon,
  oxide,
  gold,
  navy,
  glass,
  copper,
  seal,
  orange,
  work,
  beacon,
  ash,
  paint,
} from './foundry.js'

import { bell, drum, round, white, dark, olive, bronze, tin, ship, payload } from './detail.js'

const profiles = {
  r7: [1.29, 4, 1.34, 22],
  juno: [0.94],
  van: [0.76],
  thor: [1.21],
  atlas: [1.42],
  titan: [1.55],
  diamant: [1.09],
  saturn: [1.54],
  sat1: [1.56],
  proton: [1.49, 6, 0.58, 13],
  lambda: [0.96],
  titan3: [1.16, 2, 1.04, 19],
  cz1: [1.4],
  cz2: [1.78],
  cz2f: [1.008, 4, 0.657, 11.36],
  cz2t: [1.18, 4, 0.77, 11.3],
  cz2e: [1.12, 4, 0.72, 11],
  cz3: [1.34],
  cz3c: [1.09, 2, 0.73, 11],
  cz3b: [1.05, 4, 0.72, 11],
  cz4: [1.31],
  cz5: [1.49, 4, 1, 16.7],
  cz5b: [1.585, 4, 1.061, 17.81],
  cz6: [1.86],
  cz7: [1.13, 4, 0.72, 15],
  slv: [0.76],
  ar1: [1.42],
  ar5: [1.67, 2, 1.02, 20.5],
  h2: [1.71, 2, 0.62, 15],
  shuttle: [2.55, 2, 1.08, 28],
  energia: [2.38, 4, 1.18, 23],
  delta: [1.14, 3, 0.48, 11.2],
  pslv: [1.05, 6, 0.4, 10],
  atlas5: [1, 5, 0.44, 10],
  f9: [0.93],
  fh: [0.93, 2, 0.93, 21],
  d4: [1.19, 2, 1.19, 18],
  sls: [1.45, 2, 0.62, 19],
  lvm: [1.7, 2, 1.22, 18],
  star: [1.27],
}

function belt(b, r, y, w, mat) {
  b.cyl(mat, 0, y, 0, 1.009 * r, w, 'y', 64)
}

function ribs(b, r, y, h, n = 40, mat = alloy) {
  round(n, (x, z, a) => b.box(mat, x * r, y, z, 0.032 * r, h, 0.033, 0, a))
}

function grid(b, r, y, h) {
  round(18, (x, z, a) => {
    const pt = (s, k) => [r * Math.sin(a + s), y + k, r * Math.cos(a + s)]
    b.link(Fe, pt(-0.17, -h / 2), pt(0.17, h / 2), 0.036)
    b.link(Fe, pt(0.17, -h / 2), pt(-0.17, h / 2), 0.036)
  })
}

function stencil(b, r, y, h, mat, n = 4) {
  for (let i = 0; i < n; i++) {
    b.arc(mat, r + 0.013, y, 0.023, h, pi / n, (2 * i * pi) / n, 12)
  }
}

function mark(text, r, y, len, ink, background) {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 1024
  const ctx = c.getContext('2d')
  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, 128, 1024)
  }
  ctx.fillStyle = ink
  ctx.font = 'bold 100px Arial,Microsoft YaHei'
  ctx.textAlign = 'center'
  for (let j = 0; j < text.length; j++) {
    ctx.fillText(text[j], 64, 80 + (900 * j) / (text.length - 1))
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(
    new T.CylinderGeometry(r + 0.025, r + 0.025, len, 16, 1, !0, -0.42, 0.84),
    new T.MeshStandardMaterial({
      map,
      transparent: !0,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
    }),
  )
  mesh.position.y = y
  return mesh
}

export function rocket(m, number) {
  let id = m[3],
    r7 = 'r7' === id,
    early = r7 && number < 6,
    star = 'star' === id,
    sat = 'saturn' === id || 'sat1' === id,
    cn = id.startsWith('cz'),
    shuttle = ['shuttle', 'energia'].includes(id),
    falcon = ['f9', 'fh'].includes(id),
    tower = 'cz2f' === id || (sat && 'apollo' === m[4]) || 'sls' === id
  let [r, n = 0, w = 0, h = 0] = profiles[id]
  if (r7 && !early) {
    r *= 0.8
    w *= 0.8
    h *= 0.8
  }
  'atlas5' === id && 71 === number && (n = 4)
  'delta' === id && 59 === number && (n = 9)
  ;(9 !== number && 10 !== number && 13 !== number) || (n = 0)
  'delta' === id && 16 === number && (n = 3)
  let sep = r7 ? h : star ? 19.6 : sat ? 12 : shuttle ? 23 : falcon ? 21 : 17
  const five = 'cz5' === id || 'cz5b' === id,
    legacy = 'cz1' === id
  let body = r7
    ? early
      ? [0x747f73, 0.58, 0.3, 0.4]
      : olive
    : star || 'atlas' === id
      ? tin
      : ['d4', 'sls', 'shuttle', 'atlas5'].includes(id) && 41 !== number
        ? bronze
        : white
  const root = new T.Group(),
    lower = assembly((b) => {
      let { cyl, turn, box, pipe, ring, link, studs } = b
      let r0 = r7 ? 0.81 * r : r
      cyl(body, 0, sep / 2 + 0.36, 0, r0, sep - 0.72, 'y', 64, r / r0)
      if (r7) {
        cyl(white, 0, 0.71 * sep, 0, 0.916 * r, 0.455 * sep, 'y', 64, 1.092)
        belt(b, 0.815 * r, 1.12, 0.29, Fe)
        belt(b, 0.831 * r, 2.7, 0.09, oxide)
      }
      for (let j = 0.92; j < sep - 0.1; j += star ? 0.52 : 1.72) {
        let rad = r0 + ((r - r0) * (j - 0.72)) / (sep - 0.72)
        ring(star ? Fe : tin, 0, j, 0, rad, 0.014, 'y', 64)
      }
      if (star) {
        round(4, (x, z, a) => {
          box(Fe, 1.38 * x, 18.1, 1.38 * z, 0.79, 1.13, 0.13, 0, a)
          for (let j = 0; j < 9; j++) {
            box(tin, 1.45 * x, 17.64 + 0.115 * j, 1.45 * z, 0.8, 0.021, 0.04, 0, a)
          }
        })
        grid(b, r, 19.86, 0.58)
      }
      let engines = star
        ? 20
        : sat
          ? 4
          : falcon
            ? 8
            : r7
              ? 4
              : 'cz5b' === id || 'cz5' === id
                ? 2
                : 'shuttle' === id
                  ? 0
                  : cn
                    ? 4
                    : 1
      round(
        engines,
        (x, z) =>
          bell(
            b,
            1 === engines ? 0 : x * r0 * 0.64,
            0,
            1 === engines ? 0 : z * r0 * 0.64,
            r0 * (star ? 0.095 : 1 === engines ? 0.52 : falcon ? 0.218 : 0.317),
          ),
        pi / 4,
      )
      ;(sat || falcon) && bell(b, 0, 0, 0, 0.25 * r)
      if (star) {
        round(10, (x, z) => bell(b, x * r * 0.418, 0, z * r * 0.418, 0.105 * r))
        round(3, (x, z) => bell(b, x * r * 0.151, 0, z * r * 0.151, 0.12 * r))
      }
      for (let j of [0.78, 1.44, sep - 0.37, sep - 0.1]) {
        belt(b, j < 2 ? r0 : r, j, 0.09, Fe)
      }
      studs(0, sep - 0.07, 0, r, 36, 0.03, 'y')
      round(
        4,
        (x, z, a) => {
          let p = (rad, y) => [x * rad, y, z * rad]
          pipe(
            tin,
            0.046,
            [
              p(r0 - 0.11, 1),
              p(r0 + 0.06, 1.57),
              p((r + r0) / 2 + 0.06, 0.5 * sep),
              p(r + 0.06, sep - 0.5),
              p(r - 0.17, sep - 0.1),
            ],
            24,
          )
          for (let j = 2; j < sep; j += 1.12) {
            box(Fe, ...p(r0 + ((r - r0) * j) / sep + 0.047, j), 0.169, 0.06, 0.115, 0, a)
          }
        },
        0.8,
      )
      if (sat) {
        stencil(b, r, 2.6, 3.6, seal)
        stencil(b, r, sep - 1.67, 2.7, seal)
        ribs(b, r, sep - 1, 1.88, 80, ash)
        belt(b, r, sep - 0.34, 0.46, seal)
      }
      if (cn && !legacy && !five) {
        belt(b, r, 1.95, 0.6, navy)
        belt(b, r, 2.43, 0.1, navy)
        belt(b, r, sep - 1.5, 0.32, navy)
        stencil(b, r, sep - 1, 0.53, seal, 8)
      }
      falcon && belt(b, r, sep - 0.9, 1.78, number > 70 ? carbon : white)
      ;('juno' !== id && 'van' !== id) || stencil(b, r, sep - 2, 3.3, dark)
      ;('pslv' !== id && 'lambda' !== id) || belt(b, r, 0.5 * sep, 3.3, oxide)
      if (legacy) {
        stencil(b, r, 1.93, 2.36, seal, 4)
        belt(b, r, sep - 0.29, 0.513, seal)
        ribs(b, r, 1.03, 0.51, 36, ash)
      }
      if (five) {
        belt(b, r, 1.49, 0.117, ash)
        belt(b, r, 2.38, 0.064, tin)
        belt(b, r, sep - 0.13, 0.187, ash)
      }
      'ar5' === id && belt(b, r, sep - 1, 0.44, navy)
    })
  const coneY = 'cz5b' === id ? 21.48 : tower ? 24 : shuttle ? 28 : r7 ? 27 : 26
  const extra =
    [
      'cz1',
      'cz3',
      'cz3b',
      'cz3c',
      'cz4',
      'cz6',
      'slv',
      'juno',
      'van',
      'lambda',
      'pslv',
      'diamant',
      'ar1',
      'proton',
      'titan3',
      'delta',
      'thor',
    ].includes(id) ||
    ('saturn' === id && 33 !== number)
  const four = ['juno', 'slv', 'pslv', 'lambda'].includes(id)
  const mid = extra ? (sat ? 20.57 : four ? 20.3 : 22.5) : coneY
  const upper = assembly((b) => {
    let { turn, cyl, ring, oval, box, link } = b
    if (star) {
      ship(b, !0)
      return
    }
    let wall = r7 && early ? olive : shuttle ? body : white
    let end = mid
    let rr = sat ? 0.67 * r : r7 && early ? 0.84 * r : r
    if (sat) {
      cyl(white, 0, 0.5 * (mid + 12), 0, r, mid - 12, 'y', 64)
      stencil(b, r, 13.25, 2.48, dark)
      belt(b, r, mid - 0.36, 0.72, seal)
      extra || cyl(white, 0, mid - 0.54, 0, r, 1.08, 'y', 64, 0.68)
    } else {
      let bottom = sep + (r7 && !early ? 1.27 : 0)
      bottom > sep && grid(b, r, sep + 0.63, 1.27)
      cyl(wall, 0, (bottom + end) / 2, 0, r, end - bottom, 'y', 64, rr / r)
      r7 && belt(b, r, sep + 0.25, 0.42, white)
      if (cn && !five && !legacy) {
        belt(b, r, sep + 0.36, 0.29, navy)
        belt(b, r, end - 1.18, 0.28, navy)
        belt(b, r, end - 0.77, 0.082, navy)
      }
      ;(falcon || 'titan' === id) && belt(b, r, sep + 0.14, 0.25, seal)
      for (let j = bottom + 0.15; j < end; j += 1.46) {
        ring(ash, 0, j, 0, r + ((rr - r) * (j - bottom)) / (end - bottom), 0.017, 'y', 56)
      }
    }
    ring(Fe, 0, sep + 0.06, 0, r, 0.04)
    if (!shuttle && !early && 'cz5b' !== id) {
      cyl(Fe, 0, sep + 0.06, 0, 0.98 * r, 0.19, 'y', 48)
      round(sat ? 5 : 1, (x, z) =>
        bell(b, sat ? x * r * 0.61 : 0, sep - 0.91, sat ? z * r * 0.61 : 0, r * (sat ? 0.217 : 0.44)),
      )
    }
  })
  const stage3 = extra
    ? assembly((b) => {
        let { cyl, ring } = b
        cyl(Fe, 0, mid + 0.12, 0, r, 0.24, 'y', 48)
        bell(b, 0, mid - 0.79, 0, 0.36 * r)
        if (sat) {
          cyl(white, 0, 21.43, 0, r, 1.72, 'y', 64)
          ribs(b, r, 21.73, 1.12, 72, white)
          belt(b, r, 20.93, 0.71, seal)
          cyl(white, 0, 22.89, 0, r, 1.24, 'y', 64, 0.67)
          cyl(white, 0, 23.74, 0, 0.67 * r, 0.54, 'y', 64)
        } else {
          let cap = four ? 23.14 : coneY
          cyl(white, 0, 0.5 * (mid + cap), 0, r, cap - mid, 'y', 64)
          belt(b, r, mid + 0.35, 0.16, cn ? navy : Fe)
          ring(tin, 0, cap - 0.4, 0, r, 0.02)
        }
      })
    : null
  stage3 && root.add(stage3)
  let orb = null,
    escape = null,
    petals = [],
    cargo = null,
    stage4 = null
  if (four) {
    stage4 = assembly((b) => {
      b.cyl(white, 0, 24.57, 0, r, 2.86, 'y', 56)
      belt(b, r, 23.3, 0.21, Fe)
      belt(b, r, 25.3, 0.12, ash)
      bell(b, 0, 22.48, 0, 0.3 * r)
    })
    root.add(stage4)
  }
  const bare =
    star || shuttle || (sat && tower) || 'sls' === id || 'dragon' === m[4] || 'titan' === id || 12 === number
  let base = tower ? 24 : coneY
  const rr = sat ? 0.67 * r : r7 && early ? 0.84 * r : r
  const f = shuttle
    ? r
    : early
      ? 0.88 * rr
      : five
        ? 1.046 * r
        : 'cz6' === id
          ? 0.72 * r
          : falcon || 'atlas5' === id
            ? 1.39 * r
            : 1.14 * r
  if (star) {
    upper.scale.set(3.04, 3.55, 3.04)
    upper.position.y = 26.4
    upper.rotation.y = -0.08
  } else if (shuttle) {
    let nose = assembly((b) =>
      b.turn(
        body,
        0,
        0,
        0,
        [
          [r, 28],
          [r, 29.6],
          [0.87 * r, 31],
          [0.41 * r, 33.15],
          [0.01, 34],
        ],
        64,
      ),
    )
    upper.add(nose)
    orb = assembly((b) => ship(b, !1))
    orb.scale.setScalar(4.95)
    orb.position.set(0, 11.1, 4.1)
    root.add(orb)
  } else {
    if (tower || 12 === number) {
      escape = assembly((b) => {
        grid(b, 0.21, 0.48, 0.98)
        b.cyl(white, 0, 2.1, 0, 0.188, 2.38)
        b.cyl(white, 0, 3.88, 0, 0.188, 1.18, 'y', 32, 0.013)
        if (cn) {
          belt(b, 0.19, 2.93, 0.17, Fe)
          belt(b, 0.19, 0.19, 0.15, navy)
        }
      })
      escape.position.y = 29.54
      root.add(escape)
    }
    if (!bare) {
      const shape = five
        ? [
            [rr, 0],
            [f, 0.68],
            [f, 29.91 - base],
            [0.979 * f, 30.58 - base],
            [0.89 * f, 31.41 - base],
            [0.68 * f, 32.29 - base],
            [0.39 * f, 33.25 - base],
            [0.18 * f, 33.79 - base],
            [0.006, 34 - base],
          ]
        : legacy
          ? [
              [rr, 0],
              [rr, 0.72],
              [0.681 * rr, 1.87],
              [0.681 * rr, 4.7],
              [0.51 * rr, 5.81],
              [0.009, 7.43],
            ]
          : tower
            ? [
                [rr, 0],
                [f, 0.9],
                [f, 3.42],
                [0.23 * f, 5.54],
                [0.001, 5.54],
              ]
            : [
                [rr, 0],
                [f, 0.86],
                [f, early ? 2.46 : 30 - base],
                [0.96 * f, 30.52 - base],
                [0.82 * f, 31.34 - base],
                [0.57 * f, 32.43 - base],
                [0.22 * f, 33.58 - base],
                [0.035, 34 - base],
                [0.004, 34.01 - base],
              ]
      for (let side of [-1, 1]) {
        const start = 1 === side ? 0 : pi
        let half = assembly((b) => {
          b.turn(early ? tin : white, 0, 0, 0, shape, 40, start, pi)
          b.turn(Fe, 0, 0, 0, shape.map(([x, y]) => [0.964 * x, y]).reverse(), 40, start, pi)
          for (let k of [-1, 1]) {
            for (let j = 1; j < shape.length; j++) {
              b.link(alloy, [0, shape[j - 1][1], k * shape[j - 1][0]], [0, shape[j][1], k * shape[j][0]], 0.017)
            }
          }
          for (let y of legacy ? [0.39, 0.56] : [0.91, 1.33, 2.42]) {
            let w = 1.33 === y ? 0.09 : 0.039
            let R = legacy ? rr : f
            b.turn(
              five ? ash : cn && !legacy && 2.42 !== y ? navy : Fe,
              0,
              0,
              0,
              [
                [R + 0.009, y],
                [R + 0.009, y + w],
              ],
              40,
              start,
              pi,
            )
          }
        })
        half.position.y = base
        root.add(half)
        petals.push([half, side])
      }
    }
    cargo = new T.Group()
    if (bare) {
      let capsule = assembly((b) => {
        const h = escape ? 29.54 - base : 6.62
        b.cyl(white, 0, 0.21 * h, 0, rr, 0.42 * h, 'y', 56, 0.91)
        b.cyl('mercury' === m[4] ? carbon : white, 0, 0.71 * h, 0, 0.91 * rr, 0.58 * h, 'y', 56, 0.22)
        belt(b, rr, 0.16, 0.19, Fe)
        belt(b, 0.93 * rr, 0.39 * h, 0.13, carbon)
        for (let x of [-1, 1]) {
          b.box(glass, 0.28 * x, 0.62 * h, 0.565 * rr, 0.19, 0.24, 0.12, -0.25)
        }
      })
      cargo.add(capsule)
    } else {
      let packed = payload(m[4], number, !0)
      cargo.userData.deploy = packed.userData.deploy
      let box = new T.Box3().setFromObject(packed),
        dims = box.getSize(new T.Vector3())
      packed.position.sub(box.getCenter(new T.Vector3()))
      let wrapper = new T.Group()
      wrapper.add(packed)
      const scale = Math.min((1.78 * f) / Math.max(dims.x, dims.z), 3.87 / dims.y)
      wrapper.scale.setScalar(scale)
      wrapper.position.y = 0.46 + dims.y * scale * 0.5
      cargo.add(wrapper)
    }
    cargo.position.y = base
    root.add(cargo)
  }
  'sat1' === id && upper.add(mark('UNITEDSTATES', r, 17.32, 5.52, '#242625'))
  falcon && lower.add(mark('FALCON', r, 13, 5.11, '#13334c'))
  root.add(lower, upper)
  let pods = []
  for (let k = 0; k < n; k++) {
    let a = pi / 2 + (2 * pi * k) / n + (r7 || 4 === n ? pi / 4 : 0),
      rad = r + w + 0.065
    let pod = assembly((b) => {
      let { turn, cyl, ring, box, link, pipe, prism, studs } = b
      let p = r7
        ? [
            [0.94, 0.033],
            [1, 0.102],
            [0.91, 0.32],
            [0.77, 0.51],
            [0.53, 0.7],
            [0.235, 0.914],
            [0.025, 1],
          ]
        : five
          ? [
              [1, 0.025],
              [1, 0.842],
              [0.97, 0.86],
              [0.19, 0.987],
              [0.076, 0.998],
              [0.015, 1],
            ]
          : 'cz2f' === id
            ? [
                [1, 0.035],
                [1, 0.791],
                [0.98, 0.82],
                [0.68, 0.898],
                [0.12, 0.997],
                [0.015, 1],
              ]
            : [
                [1, 0.031],
                [1, 0.786],
                [0.94, 0.84],
                [0.14, 1],
              ]
      let skin = p.map(([u, v]) => [u * w, v * h]),
        mat = r7 ? olive : 'd4' === id ? bronze : white
      turn(mat, 0, 0, 0, skin, 48)
      if (r7) {
        turn(
          [0xc7cec6, 0.49, 0.17, 0.81],
          0,
          0,
          0,
          skin.slice(2, 6).map(([u, v]) => [u + 0.007, v]),
        )
        prism(
          olive,
          [
            [0.78 * w, 0.04 * h],
            [1.53 * w, 0.065 * h],
            [0.72 * w, 0.192 * h],
          ],
          0,
          0.118,
        )
        round(4, (x, z) => bell(b, x * w * 0.406, 0, z * w * 0.406, 0.303 * w), 0.8)
      } else {
        bell(b, 0, 0, 0, 0.54 * w)
      }
      for (let j = 1; j < p.length; j++) {
        let [v, t] = p[j - 1],
          [vv, tt] = p[j]
        for (let t0 of [0, 0.5]) {
          ring(j % 2 ? ash : tin, 0, h * (t + (tt - t) * t0), 0, w * (v + (vv - v) * t0), 0.018)
        }
      }
      cyl(Fe, 0, 0.045 * h, 0, 0.965 * w, 0.043 * h, 'y', 48)
      belt(b, w, 0.099 * h, 0.15, r7 ? (early ? Fe : oxide) : five ? ash : cn ? navy : Fe)
      if (cn && !five) {
        belt(b, w, 0.765 * h, 0.33, navy)
        belt(b, w, 0.72 * h, 0.071, navy)
        belt(b, w, 0.099 * h, 0.38, navy)
      }
      falcon && belt(b, w, 0.746 * h, 1.56, carbon)
      r7 || cn || ribs(b, w, 0.23 * h, 0.14 * h, 24, white)
      round(
        3,
        (x, z, a) => {
          let line = skin.map(([r, y]) => [x * (r + 0.028), y, z * (r + 0.028)])
          for (let j = 1; j < line.length; j++) {
            link(tin, line[j - 1], line[j], 0.036)
          }
          for (let [X, Y, Z] of line.slice(0, -1)) {
            box(Fe, X, Y, Z, 0.14, 0.088, 0.11, 0, a)
          }
        },
        0.4,
      )
    })
    let base = rad - (r7 ? 0.11 : 0)
    pod.rotation.order = 'YXZ'
    pod.rotation.y = a - pi / 2
    pod.rotation.z = r7 ? Math.atan((0.93 * w) / h) : 0
    pod.position.set(Math.sin(a) * base, 0, Math.cos(a) * base)
    root.add(pod)
    pods.push([pod, pod.position.clone(), a])
  }
  exterior({
    id,
    r,
    w,
    number,
    lower,
    upper,
    pods,
    sep,
    petals,
    podHeight: h,
    f,
    mid,
  })
  return {
    root,
    lower,
    upper,
    pods,
    sep,
    r,
    w,
    tower,
    star,
    shuttle,
    r7,
    early,
    stage3,
    stage4,
    mid,
    escape,
    petals,
    orb,
    cargo,
    base,
    id,
    number,
    radial: r7 || 'cz5b' === id || shuttle,
  }
}

export function pad() {
  const ground = assembly((b) => {
    let { box, cyl, ring, link, pipe, hull, studs, oval } = b
    box(Fe, 0, -3.2, 0, 39, 3, 29)
    box([0x575a55, 0.93, 0.12, 0.65], 0, -6.5, 0, 260, 3, 230)
    for (let side of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const x = side * (7 + 1.8 * j)
        box(dark, x, -2.94, 14.6, 1.66, 2.33, 0.36)
        for (let k = 0; k < 5; k++) {
          box(ash, x, -2.23 - 0.25 * k, 14.85, 1.49, 0.083, 0.13)
        }
        box(Fe, x, -3.4, 13, 1.66, 3.72, 2)
      }
      for (let j = 0; j < 18; j++) {
        let x = (6.9 + 0.66 * j) * side
        box(Fe, x, -1.28, 6, 0.05, 0.94, 0.05)
        box(orange, x, -1.04, 6, 0.048, 0.26, 0.058)
        j % 3 === 1 && box(work, x, -1.36, 6, 0.27, 0.084, 0.12)
      }
      for (let y of [-0.82, -1.2]) {
        box(tin, 12.5 * side, y, 6, 11.3, 0.048, 0.054)
      }
      for (let k = 0; k < 3; k++) {
        const z = 4 - 0.62 * k
        pipe(
          1 == k ? oxide : tin,
          0.16,
          [
            [4 * side, -0.61, z],
            [7 * side, -0.74, z],
            [8 * side, -1.23, z],
            [14 * side, -1.23, z],
            [19 * side, -1.29, z],
          ],
          20,
        )
        for (let i = 8; i < 19; i++) {
          cyl(Fe, side * i, -1.23, z, 0.208, 0.082, 'x', 16)
        }
      }
    }
    for (let j = 0; j < 18; j++) {
      let x = 10 * j - 90
      box(ash, x, -3, -65, 9.82, 6 + 2 * Math.sin(7 * j), 12)
      box(navy, x, -1.9, -58.8, 9.52, 1.5, 0.15)
      for (let n = 0; n < 6; n++) {
        box(Fe, x - 4 + 1.5 * n, -1.9, -58.6, 0.06, 1.65, 0.14)
      }
    }
    cyl(carbon, 0, -1.16, 0, 6.9, 1.26, 'y', 32)
    ring(alloy, 0, -0.53, 0, 6.87, 0.144)
    round(18, (x, z, a, i) => {
      box(Fe, 5.42 * x, -0.48, 5.42 * z, 1.72, 0.38, 2.8, 0, a)
      box(i % 2 ? oxide : ash, 6.95 * x, -0.72, 6.95 * z, 1.58, 0.44, 0.14, 0, a)
      box(work, 6.97 * x, -0.46, 6.97 * z, 0.32, 0.08, 0.13, 0, a)
      if (i % 3 === 1) {
        box(dark, 5 * x, -0.16, 5 * z, 0.74, 0.75, 0.99, 0, a)
        link(Fe, [5.36 * x, 0.14, 5.36 * z], [3.9 * x, 0.51, 3.9 * z], 0.122)
        box(ash, 4 * x, 0.45, 4 * z, 0.46, 0.32, 0.78, 0, a)
      }
    })
    for (let j = 0; j < 6; j++) {
      let x = 12 + 4.6 * j
      drum(b, x, 0.92, -11, 1.87, 8.2, ash)
      pipe(alloy, 0.141, [
        [x, 4, -10],
        [x, 6.4, -10],
        [x + 1, 7, -10],
        [x + 2.32, 6.1, -10],
        [x + 2.32, -1.7, -10],
      ])
    }
    for (let s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        let x = s * (19 + 8 * i),
          z = -28 - 5 * i
        cyl(Fe, x, 8, z, 0.22, 25)
        cyl(ash, x, 22, z, 0.082, 7)
        for (let j = 0; j < 7; j++) {
          box(work, x - 1.2 + 0.4 * j, 20, z, 0.29, 0.58, 0.31)
        }
        link(tin, [x, 23, z], [x + 16 * s, -3, z], 0.034)
        box(ash, x, -1.7, z, 15, 7, 12)
        box(Fe, x, 1.94, z, 15.1, 0.21, 12.22)
        box(navy, x, 0.12, z + 6.12, 14, 1.33, 0.2)
        for (let k = 0; k < 13; k++) {
          box(ash, x + k - 6, 0.12, z + 6.3, 0.066, 1.42, 0.1)
        }
      }
    }
  })
  return ground
}
