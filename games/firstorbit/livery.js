import * as T from './three.js'

import { assembly, Fe, alloy, seal, ash, navy, oxide, carbon, pi } from './foundry.js'

import { round, white, tin } from './detail.js'

const rollBlack = [0x15191d, 0.64, 0.04, 0.11],
  chinaRed = [0xc52b31, 0.51, 0.13, 0.12]

function wrap(parent, r, y, w, h, a, paint) {
  const c = document.createElement('canvas')
  c.width = 240
  c.height = Math.max(100, Math.min(1480, Math.round((240 * h) / w)))
  const g = c.getContext('2d')
  g.scale(c.width / 240, c.height / ((240 * h) / w))
  paint(g, 240, (240 * h) / w)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = new T.MeshStandardMaterial({
    map,
    transparent: !0,
    alphaTest: 0.04,
    depthWrite: !1,
    roughness: 0.56,
    metalness: 0.03,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
  })
  const mesh = new T.Mesh(new T.CylinderGeometry(r + 0.015, r + 0.015, h, 32, 1, !0, a - w / (2 * r), w / r), mat)
  mesh.position.y = y
  mesh.renderOrder = 1
  parent.add(mesh)
}

function script(p, r, y, w, h, a, title, color) {
  wrap(p, r, y, w, h, a, (g, W, H) => {
    let height = H / title.length
    g.fillStyle = color
    g.font = '900 ' + Math.min(0.94 * W, 0.89 * height) + 'px Arial, Microsoft YaHei, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (let j = 0; j < title.length; j++) {
      g.fillText(title[j], 0.5 * W, (j + 0.52) * height, 0.96 * W)
    }
  })
}

function star(g, x, y, r, angle = 0) {
  g.beginPath()
  for (let j = 0; j < 10; j++) {
    let a = (j * pi) / 5 + angle,
      R = j % 2 ? 0.382 * r : r
    g.lineTo(x + R * Math.sin(a), y - R * Math.cos(a))
  }
  g.closePath()
  g.fill()
}

function flag(g, w, h) {
  g.fillStyle = '#c41c25'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#ffe05a'
  star(g, w / 6, h / 4, w / 10)
  for (let [x, y] of [
    [10, 2],
    [12, 4],
    [12, 7],
    [10, 9],
  ]) {
    star(g, (w * x) / 30, (h * y) / 20, w / 30, Math.atan2(5 - x, y - 5))
  }
}

function stripes(g, w, h) {
  g.fillStyle = '#fff'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#ac1c32'
  for (let j = 0; j < 13; j += 2) {
    g.fillRect(0, (j * h) / 13, w, h / 13)
  }
  g.fillStyle = '#1d3461'
  g.fillRect(0, 0, 0.408 * w, (7 * h) / 13)
  g.fillStyle = 'white'
  for (let row = 0; row < 9; row++) {
    for (let k = 0; k < 6 - (row % 2); k++) {
      star(g, w * (0.035 + (row % 2) * 0.034 + 0.067 * k), h * (row + 1) * 0.054, 2.71)
    }
  }
}

export function exterior(v) {
  const { id, r, lower, upper, sep, pods, petals, number } = v
  const five = 'cz5' === id || 'cz5b' === id,
    crew = 'cz2f' === id
  if ('saturn' === id) {
    for (let a of [-0.41, pi / 2 - 0.41, pi - 0.41, -pi / 2 - 0.41]) {
      script(lower, r, 7.76, 0.916, 2.22, a, 'USA', '#b62827')
      wrap(lower, r, 5.63, 1.17, 0.67, a, stripes)
      script(upper, r, 17.22, 0.526, 4.96, a, 'UNITED STATES', '#b0231e')
    }
    lower.add(
      assembly((b) => {
        round(
          4,
          (x, z, a) => {
            let p = (t, h) => [x * t, h, z * t]
            b.cyl(white, ...p(1.37, 1.53), 0.496, 1.98, 'y', 24, 0.26)
            b.cyl(rollBlack, ...p(1.37, 0.696), 0.491, 0.298, 'y', 24)
            b.box(white, ...p(2, 0.931), 0.044, 1.04, 0.49, 0, a)
            b.link(tin, p(2.24, 1.42), p(1.45, 2.43), 0.057)
            b.box(white, ...p(r + 0.02, 6.66), 0.088, 7, 0.082, 0, a)
          },
          pi / 4,
        )
      }),
    )
  } else if (id.startsWith('cz')) {
    if ('cz1' === id) {
      return
    }
    const a = -0.41,
      ink = '#153983'
    if (five || crew) {
      const front = petals.find((pair) => -1 === pair[1])?.[0]
      const fr = v.f
      front && wrap(front, fr, crew ? 2.32 : 'cz5b' === id ? 7.95 : 3.23, 1.034 * fr, 0.681 * fr, -0.569, flag)
      const coreTop = crew ? sep + 3.07 : 'cz5b' === id ? sep + 2.21 : sep + 5.88
      script(
        upper,
        r,
        coreTop,
        crew ? 0.744 : 0.978,
        crew ? 3.61 : 'cz5b' === id ? 3.21 : 4.64,
        a,
        '中国航天',
        ink,
      )
      crew && script(lower, r, sep - 2.83, 0.466, 2.75, a, 'CZ-2F', ink)
      five &&
        wrap(
          'cz5b' === id ? lower : upper,
          r,
          'cz5b' === id ? 16.16 : coreTop - 3.22,
          'cz5b' === id ? 1.23 : 1.03,
          0.872,
          a,
          (g, W, H) => {
            g.fillStyle = '#c6242d'
            g.font = 'bold italic 184px Arial'
            g.textAlign = 'center'
            g.fillText('cz5b' === id ? '5B' : '5', W / 2, 0.88 * H, 0.93 * W)
          },
        )
    } else {
      script(lower, r, 0.714 * sep, 0.71, 4.07, a, '中国航天', ink)
      number > 43 && wrap(upper, r, Math.min(v.mid - 1.92, sep + 2.78), 1.09 * r, 0.72 * r, a, flag)
    }
    for (const [pod, origin, azimuth] of pods) {
      const h = v.podHeight,
        W = v.w
      pod.add(
        assembly((b) => {
          const front = pi / 2 - azimuth
          for (let offset of [-0.48]) {
            for (let k = 0; k < 23; k++) {
              if (five && k >= 8 && k <= 12) {
                continue
              }
              const y = h * (0.205 + 0.0232 * k)
              b.turn(
                chinaRed,
                0,
                0,
                0,
                [
                  [W + 0.012, y],
                  [W + 0.012, y + 0.0232 * h],
                ],
                6,
                front + offset + (k % 2) * 0.18,
                0.179,
              )
            }
          }
          if (five) {
            for (let j = 0; j < 4; j++) {
              b.cyl(3 === j ? ash : white, 0, 0.075 * h + 0.105 * j, 0, 1.015 * W, 0.091, 'y', 48)
            }
            b.cyl(white, 0, 0.074 * h, 0, 1.113 * W, 0.093 * h, 'y', 48, 0.889)
          }
        }),
      )
    }
  } else if ('star' === id) {
    lower.add(
      assembly((b) => {
        for (let i = 0; i < 26; i++) {
          b.cyl(i % 5 === 0 ? ash : tin, 0, 0.8 + 0.084 * i, 0, r + 0.016, 0.05, 'y', 56)
        }
        round(8, (x, z, a, i) => {
          b.box(tin, r * x, 4.81, z * r, 0.162, 5.63, 0.123, 0, a)
          for (let j = 0; j < 4; j++) {
            b.box(Fe, (r + 0.06) * x, 3.26 + 1.37 * j, (r + 0.06) * z, 0.174, 0.024, 0.04, 0, a)
          }
          i % 2 === 0 && b.box(Fe, r * x, 18.31, r * z, 0.23, 0.79, 0.2, 0, a)
        })
      }),
    )
    upper.add(
      assembly((b) => {
        for (let j = 0; j < 19; j++) {
          b.ring(alloy, 0, 0.133 * j - 1.712, 0, 0.422, 0.0029, 'y', 48)
        }
        for (let x of [-0.235, 0, 0.235]) {
          b.cyl(ash, x, -1.13, 0.343, 0.015, 1.12, 'y', 10)
        }
      }),
    )
  } else if ('shuttle' === id || 'sls' === id) {
    for (let [pod] of pods) {
      pod.add(
        assembly((b) => {
          for (let k of [0.089, 0.285, 0.449, 0.61, 0.765]) {
            let h = v.podHeight * k
            b.cyl(rollBlack, 0, h, 0, 1.013 * v.w, 0.083, 'y', 48)
            b.cyl(ash, 0, h + 0.12, 0, 1.012 * v.w, 0.054, 'y', 48)
          }
        }),
      )
    }
    'sls' === id && script(lower, r, 11, 0.81, 3.25, -0.44, 'USA', '#1c2022')
  } else {
    ;('f9' !== id && 'fh' !== id) ||
      (67 !== number &&
        lower.add(
          assembly((b) => {
            round(
              4,
              (x, z, a) => {
                b.box(carbon, x * r, 3.61, z * r, 0.282, 5.44, 0.192, 0, a)
                b.link(seal, [x * r, 6.34, z * r], [x * r * 1.24, 1.27, z * r * 1.24], 0.063)
                b.box(Fe, x * r, 18.72, z * r, 0.43, 0.85, 0.12, 0, a)
              },
              pi / 4,
            )
          }),
        ))
  }
}
