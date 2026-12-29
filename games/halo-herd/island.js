import * as T from './three.module.min.js'

import { X, Z } from './world.js'

import { sculpt } from './sculpt.js'

const palettes = [
  ['#96cc52', '#d3de77', '#70b644', '#54dfd0', '#267b48', '#8acc37', '#ff8052', '#aca38b', '#ffed92'],
  ['#ecaf6f', '#ffda8b', '#d88250', '#52c8ca', '#437258', '#b2cd6c', '#fb5a24', '#b86544', '#ffe490'],
  ['#324e77', '#5987a0', '#343565', '#4060cd', '#226290', '#37ccc6', '#ff8fe4', '#887bee', '#92f5ff'],
  ['#e4a9c6', '#ffe7bb', '#db83a3', '#6fc5d8', '#458766', '#a1d35a', '#ff689e', '#a77b97', '#fff4da'],
  ['#a8d6ed', '#e8fff8', '#78aed8', '#4c8aca', '#357da0', '#72d2c1', '#a58dff', '#70abda', '#ffffff'],
]

export function texture(n, paint) {
  const c = document.createElement('canvas')
  c.width = c.height = n
  paint(c.getContext('2d'), n)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}

const shadowMap = () =>
  texture(64, (c, n) => {
    const a = c.createRadialGradient(32, 32, 4, 32, 32, 32)
    a.addColorStop(0, '#180f38a0')
    a.addColorStop(0.64, '#21163455')
    a.addColorStop(1, '#20113500')
    c.fillStyle = a
    c.fillRect(0, 0, n, n)
  })

function uploadInstances(attribute, count) {
  attribute.clearUpdateRanges()
  count < attribute.count && attribute.addUpdateRange(0, count * attribute.itemSize)
  attribute.needsUpdate = !0
}

export function batch(group, geo, mat, n) {
  const m = new T.InstancedMesh(geo, mat, n)
  m.frustumCulled = !1
  m.count = 0
  group.add(m)
  const o = new T.Object3D(),
    c = new T.Color()
  m.put = (x, y, z, w, h, d, yaw = 0, color = null) => {
    if (!(m.count >= n)) {
      o.position.set(x, y, z)
      o.scale.set(w, h, d)
      o.rotation.y = yaw
      o.updateMatrix()
      null !== color && m.setColorAt(m.count, c.set(color))
      m.setMatrixAt(m.count++, o.matrix)
    }
  }
  m.flush = () => {
    if (m.count) {
      uploadInstances(m.instanceMatrix, m.count)
      m.instanceColor && uploadInstances(m.instanceColor, m.count)
    }
  }
  return m
}

export function decals(group, tex, n, alpha = 1, depth = !0) {
  const m = batch(
    group,
    new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: tex,
      transparent: !0,
      opacity: alpha,
      depthWrite: !1,
      depthTest: depth,
    }),
    n,
  )
  return m
}

export function shadows(group, n) {
  return decals(group, shadowMap(), n, 0.82)
}

export function island(index) {
  const g = new T.Group(),
    [base, lite, deep, sea, leaf, tip, flower, rock, spark] = palettes[index]
  let seed = 123 + index
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const ground = texture(2048, (c, n) => {
    c.scale(n / (2 * X), n / (2 * Z))
    c.translate(X, Z)
    c.fillStyle = base
    c.fillRect(-X, -Z, 2 * X, 2 * Z)
    for (let j = 0; j < 1150; j++) {
      const x = 2 * (rand() - 0.5) * X,
        z = 2 * (rand() - 0.5) * Z,
        r = 3 * rand() + 0.2
      const a = c.createRadialGradient(x, z, 0, x, z, r),
        col = rand() > 0.54 ? deep : lite
      a.addColorStop(0, col + '97')
      a.addColorStop(1, col + '00')
      c.fillStyle = a
      c.fillRect(x - r, z - r, 2 * r, 2 * r)
    }
    c.lineCap = 'round'
    for (let j = 0; j < 5; j++) {
      c.beginPath()
      for (let k = -36; k < 38; k++) {
        c.lineTo(2 * Math.sin(0.25 * k + j) + 10 * (j - 2), k)
      }
      for (let k = 5; k > 0; k--) {
        c.lineWidth = 0.54 * k
        c.strokeStyle = lite + '19'
        c.stroke()
      }
    }
    for (let j = 0; j < 2300; j++) {
      const x = 2 * (rand() - 0.5) * X,
        z = 2 * (rand() - 0.5) * Z
      c.fillStyle = rand() > 0.42 ? lite + '37' : deep + '38'
      for (let i = 0; i < 13; i++) {
        const a = 6.28 * rand(),
          r = 0.64 * rand(),
          dx = x + Math.sin(a) * r,
          dz = z + Math.cos(a) * r
        c.beginPath()
        c.ellipse(dx, dz, 0.042 + 0.06 * rand(), 0.019 + 0.037 * rand(), 3 * rand(), 0, 6.29)
        c.fill()
      }
    }
    for (let j = 0; j < 37000; j++) {
      const x = 2 * (rand() - 0.5) * X,
        z = 2 * (rand() - 0.5) * Z
      c.fillStyle = rand() > 0.42 ? lite + '85' : deep + '95'
      c.beginPath()
      c.ellipse(x, z, 0.018 + 0.054 * rand(), 0.009 + 0.023 * rand(), 3 * rand(), 0, 6.29)
      c.fill()
      if (j % 7 === 0) {
        for (let i = -1; i <= 1; i++) {
          c.beginPath()
          c.moveTo(x, z)
          c.lineTo(x + 0.086 * i, z - 0.11 * rand() - 0.06)
          c.lineTo(x + 0.034, z)
          c.fill()
        }
      }
    }
    const basin = ['#52c6bf', '#ffd093', '#5347a4', '#6bbdcb', '#7cbded'][index]
    for (let j = 0; j < 24; j++) {
      const x = 0 === j ? -4.9 : 2 * (rand() - 0.5) * X,
        z = 0 === j ? -2.2 : 2 * (rand() - 0.5) * Z
      const size = 1.2 + 1.8 * rand()
      c.save()
      c.translate(x, z)
      c.rotate(6.28 * rand())
      c.scale(size, 0.64 * size)
      c.beginPath()
      for (let k = 0; k <= 60; k++) {
        const a = (k * Math.PI) / 30,
          r = 1 + 0.125 * Math.sin(3 * a) + 0.064 * Math.cos(5 * a)
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      c.closePath()
      c.lineWidth = 0.28
      c.strokeStyle = lite + 'b8'
      c.stroke()
      const a = c.createRadialGradient(0, 0, 0.16, 0, 0, 1.25)
      a.addColorStop(0, basin)
      a.addColorStop(1, 1 === index ? '#ffd987' : '#acefe9')
      c.fillStyle = a
      c.fill()
      c.clip()
      for (let i = 0; i < 32; i++) {
        const dx = 2 * rand() - 1,
          dz = 2 * rand() - 1
        c.fillStyle = '#fffbd988'
        c.beginPath()
        c.ellipse(dx, dz, 0.084 * rand() + 0.02, 0.009, 0, 0, 6.29)
        c.fill()
      }
      c.restore()
    }
    for (const [d, col] of [
      [0.65, lite + '88'],
      [0.23, spark + 'c0'],
    ]) {
      c.lineWidth = d
      c.strokeStyle = col
      c.strokeRect(-X, -Z, 2 * X, 2 * Z)
    }
  })
  const floor = new T.Mesh(
    new T.PlaneGeometry(2 * X, 2 * Z).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: ground,
    }),
  )
  g.add(floor)
  const water = new T.Mesh(
    new T.PlaneGeometry(230, 230).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: {
        t: {
          value: 0,
        },
        sea: {
          value: new T.Color(sea),
        },
      },
      vertexShader:
        'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float t;uniform vec3 sea;varying vec2 p;\n    void main(){vec2 a=p*3.;a+=sin(a.yx*1.5+t)*.26;\n    float r=abs(sin(a.x+t)+cos(a.y-t*.8)+sin(a.x*.8+a.y*.43));\n    gl_FragColor=vec4(sea*(.83+.18*sin(a.y*.54+t))+.31*pow(max(0.,1.-r),6.),1.);\n    #include <colorspace_fragment>\n    }',
    }),
  )
  water.position.y = -0.14
  g.add(water)
  g.userData.water = water
  const shadow = shadows(g, 2000)
  shadow.material.opacity = 0.44
  function set(f, n) {
    const s = sculpt(0.68)
    f(s.ball, s.tube)
    const m = s.mesh()
    return batch(g, m.geometry, m.material, n)
  }
  const tuft = set((b, t) => {
    for (let i = 0; i < 7; i++) {
      const a = 2.4 * i,
        h = 0.24 + 0.41 * rand()
      t(
        [
          [0, 0, 0],
          [0.147 * Math.cos(a), 0.73 * h, 0.147 * Math.sin(a)],
          [Math.cos(a) * h, h, Math.sin(a) * h],
        ],
        [0.061, 0.084, 0],
        leaf,
        tip,
        5,
      )
    }
  }, 500)
  const stone = set((b) => {
    b(0, 0.09, 0, 0.61, 0.56, 0.48, rock, 0.2, 0, 8)
    b(0.44, 0.05, 0.22, 0.28, 0.27, 0.31, lite, 0.1, 0, 7)
  }, 320)
  const bloom = set((b, t) => {
    if (2 === index || 4 === index) {
      for (let k = -1; k <= 1; k++) {
        t(
          [
            [0, 0, 0],
            [0.21 * k, 0.56, 0],
            [0.29 * k, 1.08 - 0.38 * Math.abs(k), 0],
          ],
          [0.13, 0.15, 0],
          rock,
          spark,
          6,
        )
      }
    } else {
      for (let j = 0; j < 5; j++) {
        b(0.146 * Math.sin(1.256 * j), 0.14, 0.146 * Math.cos(1.256 * j), 0.142, 0.085, 0.152, flower, 0, 0, 7)
      }
      b(0, 0.226, 0, 0.116, 0.072, 0.116, spark, 0, 0, 7)
    }
  }, 440)
  const tree = set((b, t) => {
    if (1 === index) {
      for (let j = -1; j <= 1; j++) {
        b(0.37 * j, 0.55, 0, 0.26, 1.15 - 0.38 * Math.abs(j), 0.29, leaf, -0.35 * j)
      }
      b(0, 1.64, 0, 0.23, 0.23, 0.18, flower)
    } else if (3 === index) {
      b(0, 0.7, 0, 0.17, 0.83, 0.17, '#693e4e')
      for (let j = 0; j < 6; j++) {
        b(
          0.51 * Math.sin(2.4 * j),
          1.48 + 0.113 * j,
          0.51 * Math.cos(2.4 * j),
          0.77,
          0.68,
          0.79,
          j % 2 ? '#ffbbd6' : '#fff3ef',
        )
      }
    } else if (4 === index) {
      for (let i = 0; i < 3; i++) {
        t(
          [
            [0, 0.47 * i, 0],
            [0, 0.47 * i + 0.34, 0],
            [0, 0.47 * i + 1.04, 0],
          ],
          [0.91 - 0.17 * i, 0.66 - 0.14 * i, 0],
          leaf,
          spark,
        )
      }
    } else {
      b(0, 0.61, 0, 0.22, 0.81, 0.22, rock)
      for (let i = 0; i < 11; i++) {
        const a = 2.4 * i,
          x = Math.cos(a),
          z = Math.sin(a),
          y = 1.28 + 0.042 * i
        t(
          [
            [0, 1.1, 0],
            [0.52 * x, y + 0.27, 0.52 * z],
            [0.93 * x, y + 0.18, 0.93 * z],
            [1.35 * x, y - 0.175, 1.35 * z],
          ],
          [0.11, 0.221, 0.183, 0],
          leaf,
          i % 2 ? tip : leaf,
          7,
        )
      }
    }
  }, 150)
  function put(m, x, z, r) {
    const a = 6.28 * rand()
    m.put(x, 0.01, z, r, r, r, a)
    shadow.put(x + 0.09 * r, 0.016, z + 0.13 * r, 0.59 * r, 1, 0.56 * r)
  }
  for (let j = 0; j < 265; j++) {
    const x = (rand() - 0.5) * X * 2,
      z = (rand() - 0.5) * Z * 2
    put(tuft, x, z, 0.79 * rand() + 0.33)
    if (j % 3 === 0) {
      put(tuft, x - 0.41, z - 0.18, 0.64)
      put(tuft, x + 0.31, z - 0.28, 0.45)
      put(bloom, x - 0.22, z + 0.09, 0.57)
    }
    j % 2 === 0 && put(bloom, x + 0.25, z + 0.08, 0.3 + 0.43 * rand())
    j % 3 === 0 && put(stone, x - 0.24, z + 0.09, 0.22 + 0.21 * rand())
  }
  const detail = set((b, t) => {
    if (0 === index) {
      for (let j = -1; j <= 1; j++) {
        for (let i = 1; i < 6; i++) {
          for (let s of [-1, 1]) {
            const u = 0.147 * i,
              w = 0.228 - 0.028 * i
            b(
              u * j + s * w * 0.72,
              0.1 + 0.27 * Math.sin(3 * u),
              u,
              w,
              0.035,
              0.062,
              i % 2 ? leaf : tip,
              0,
              0.15,
              7,
              0.52 * -s,
            )
          }
        }
      }
    } else if (1 === index) {
      for (let i = -2; i <= 2; i++) {
        const d = 0.42 - i * i * 0.045
        t(
          [
            [-d, 0.01, 0.21 * i],
            [0.6 * -d, d, 0.21 * i],
            [0.6 * d, d, 0.21 * i],
            [d, 0.02, 0.21 * i],
          ],
          [0.053, 0.059, 0.056, 0.048],
          '#ecc299',
          '#fff4cf',
          6,
        )
      }
      b(0, 0.39, 0, 0.064, 0.073, 0.69, '#f4dbbc')
    } else if (2 === index) {
      for (let s = 0; s < 3; s++) {
        const x = 0.22 * s,
          h = 0.59 - 0.145 * s
        b(x, 0.5 * h, -x, 0.088, 0.5 * h, 0.088, '#97fffd')
        b(x, h, -x, 0.28, 0.167, 0.28, s ? '#55e3ff' : '#f894fe')
        b(x + 0.087, h + 0.151, -x, 0.061, 0.026, 0.052, '#ffffff')
      }
    } else if (3 === index) {
      for (let i = 0; i < 6; i++) {
        const a = 1.047 * i
        b(0.24 * Math.cos(a), 0.059, 0.24 * Math.sin(a), 0.275, 0.05, 0.146, '#fff1f1', 0, 0, 9, -a)
      }
      b(0, 0.142, 0, 0.126, 0.08, 0.126, '#ffd47c')
    } else {
      for (let i = -1; i <= 1; i++) {
        t(
          [
            [0.22 * i, 0, 0],
            [0.29 * i, 0.52, 0.15 * i],
            [0.36 * i, 0.92 - 0.28 * Math.abs(i), 0.13 * i],
          ],
          [0.19, 0.13, 0],
          '#4789e3',
          '#eeffff',
          6,
        )
      }
    }
  }, 128)
  for (let j = 0; j < 106; j++) {
    const x = 0 === j ? 3.2 : 2 * (rand() - 0.5) * X,
      z = 0 === j ? 0.7 : 2 * (rand() - 0.5) * Z
    put(detail, x, z, 0.53 + 0.72 * rand())
  }
  for (let j = 0; j < 48; j++) {
    const x = 0 === j ? -5.1 : 2 * (rand() - 0.5) * X,
      z = 0 === j ? -2 : 2 * (rand() - 0.5) * Z
    put(tree, x, z, 3 === index ? 0.43 : 0.58)
    for (let i = 0; i < 4; i++) {
      put(bloom, x + rand() - 0.46, z + rand() - 0.5, 0.68)
    }
  }
  for (let j = 0; j < 290; j++) {
    const s = j % 2 ? 1 : -1,
      offset = 1.32 * rand() + 0.09
    const x = j % 4 < 2 ? s * (X + offset) : 2 * (rand() - 0.5) * X,
      z = j % 4 >= 2 ? s * (Z + offset) : 2 * (rand() - 0.5) * Z
    put(stone, x, z, 0.5 + 1.12 * rand())
    j % 3 === 0 && put(tree, x, z, 0.58 + 0.93 * rand())
    put(tuft, 0.96 * x, 0.97 * z, 0.62 + rand())
    put(bloom, 0.96 * x, 0.962 * z, 0.69 + rand())
  }
  for (const m of [stone, tree, tuft, detail]) {
    m.castShadow = !0
  }
  const layers = [stone, tuft, tree, bloom, shadow, detail].map((m) => [
    m,
    m.instanceMatrix.array.slice(0, 16 * m.count),
  ])
  g.userData.cull = (camera) => {
    const v = new T.Vector3()
    for (const [m, src] of layers) {
      const dst = m.instanceMatrix.array
      m.count = 0
      for (let off = 0; off < src.length; off += 16) {
        v.fromArray(src, off + 12).project(camera)
        if (!(Math.abs(v.x) > 1.55 || Math.abs(v.y) > 1.65)) {
          for (let i = 0; i < 16; i++) {
            dst[16 * m.count + i] = src[off + i]
          }
          m.count++
        }
      }
      m.flush()
    }
  }
  return g
}
