import * as T from './three.module.min.js'

import { sculpt } from './sculpt.js'

const V = T.Vector3,
  C = T.Color,
  pi = Math.PI

const { sin, cos, pow, sqrt, abs, exp } = Math

const smooth = (x, a, b) => T.MathUtils.smoothstep(x, a, b)

const mix = (a, b, f) => new C(a).lerp(new C(b), f)

const gaussian = (x, y = 0) => exp(-x * x - y * y)

const cream = '#fff6da'

const colors = [
  ['#91bfd9', '#fff6e8', '#5d8caf', '#ffc087', '#a67140'],
  ['#ffafbf', '#fff1dd', '#ed7195', '#ffe4d6', '#14c4e6'],
  ['#ffbd27', '#fff1c0', '#ee8112', '#ff9a2d', '#ff9507'],
  ['#6adab3', '#fff5c3', '#299488', '#fbb741', '#216565'],
  ['#be9dfb', '#fceaff', '#9756da', '#ff9de1', '#9362f9'],
  ['#80ddeb', '#fff6d4', '#c980fc', '#ff99cd', '#36e6ea'],
  ['#84cde3', '#fff5d6', '#297fbd', '#95ffed', '#138db3'],
  ['#ffa24f', '#ffdeb0', '#b34337', '#ffca53', '#d76319'],
  ['#abdf70', '#fff6c2', '#41b58d', '#fe736a', '#288b70'],
  ['#8271ce', '#ecddfe', '#45398b', '#66e6f2', '#64cefe'],
]

const satin = new T.MeshPhongMaterial({
  vertexColors: !0,
  side: T.DoubleSide,
  shininess: 24,
  specular: 0x19151a,
})

satin.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    '\n float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);\n float rim=pow(grazing,3.0);\n outgoingLight=mix(outgoingLight,diffuseColor.rgb,.19);\n outgoingLight+=rim*(vec3(.12,.098,.116)+.13*diffuseColor.rgb);\n outgoingLight+=vec3(.019,.008,.022)*pow(grazing,1.7);\n #include <opaque_fragment>',
  )
}

const eyes = new Map()

function eyeMap(kind, side) {
  const key = 3 * kind + side
  if (eyes.has(key)) {
    return eyes.get(key)
  }
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const color = colors[kind][4],
    toy = [0, 3, 6, 7, 8].includes(kind),
    gold = 2 === kind
  const irisX = toy ? -0.199 : gold ? -0.113 : -0.018,
    irisY = toy ? 0.116 : 0.024
  const irisW = toy ? 0.65 : gold ? 0.81 : 1.05,
    irisH = toy ? 0.765 : gold ? 0.95 : 1.058
  ctx.translate(128, 128)
  ctx.scale(128, 128)
  function dot(x, y, rx, ry, fill) {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * pi)
    ctx.fill()
  }
  function vertical(stops) {
    const g = ctx.createLinearGradient(0, -1, 0, 1)
    for (const [at, col] of stops) {
      g.addColorStop(at, col)
    }
    return g
  }
  ctx.fillStyle = vertical([
    [0, '#94819b'],
    [0.29, '#f4f5ff'],
    [0.76, '#fff8e9'],
    [1, '#c6b8bc'],
  ])
  ctx.fillRect(-1, -1, 2, 2)
  ctx.save()
  ctx.translate(irisX, irisY)
  ctx.scale(irisW, irisH)
  dot(0, 0, 1, 1, '#28172d')
  dot(
    0,
    0,
    0.96,
    0.97,
    vertical([
      [0, '#100f21'],
      [0.38, gold ? '#91450c' : '#17112b'],
      [0.66, color],
      [0.93, gold ? '#ffeb6b' : 1 === kind ? '#ffac6f' : color],
      [1, '#fff4c9'],
    ]),
  )
  for (let j = 0; j < 54; j++) {
    const a = (pi * j) / 54
    ctx.lineWidth = 0.01
    ctx.strokeStyle = j % 2 ? '#ffffff26' : '#2a1c3820'
    ctx.beginPath()
    ctx.moveTo(0.63 * cos(a), 0.63 * sin(a))
    ctx.lineTo(0.926 * cos(a), 0.926 * sin(a))
    ctx.stroke()
  }
  dot(
    -0.029,
    -0.134,
    gold ? 0.305 : toy ? 0.896 : 0.676,
    gold ? 0.666 : 0.838,
    vertical([
      [0, '#181526'],
      [0.53, '#130d18'],
      [1, gold ? '#772608' : '#231629'],
    ]),
  )
  ctx.fillStyle = vertical([
    [0, '#adccff98'],
    [0.5, '#a5b8e400'],
    [1, '#b8deee00'],
  ])
  dot(0, -0.31, 0.91, 0.62, ctx.fillStyle)
  const size = toy ? 0.083 : gold ? 0.114 : 0.16
  dot(0.309 * side, -0.47, 1.5 * size, 1.4 * size, '#ccedff34')
  dot(0.309 * side, -0.47, size, 0.96 * size, '#fffeff')
  dot(0.49 * side, -0.28, 0.39 * size, 0.39 * size, '#ffffffdc')
  if (!toy) {
    dot(0.39 * -side, 0.546, 0.055, 0.041, '#fff8cbba')
    dot(0.32 * -side, 0.68, 0.026, 0.02, '#ffffffd9')
  }
  ctx.restore()
  ctx.lineWidth = 0.14
  ctx.strokeStyle = gold ? '#8b420f' : 0 === kind ? '#332939' : '#452041'
  ctx.beginPath()
  ctx.arc(0, 0, 1, 0.94 * Math.PI, 2.06 * Math.PI)
  ctx.stroke()
  ctx.lineWidth = 0.051
  ctx.strokeStyle = gold ? '#be6822' : '#433041'
  ctx.beginPath()
  ctx.arc(0, 0, 1, 0.055 * pi, 0.945 * pi)
  ctx.stroke()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshBasicMaterial({
    map,
    side: T.DoubleSide,
  })
  eyes.set(key, mat)
  return mat
}

function face(kind, lod, head, jaw, skin, milk, dark) {
  const precious = 1 === kind || 5 === kind,
    gold = 2 === kind,
    blue = 0 === kind
  const eyeX = precious ? 0.674 : gold ? 0.638 : 0.631,
    eyeW = precious ? 0.322 : gold ? 0.27 : 0.36
  const eyeH = precious ? 0.259 : gold ? 0.203 : 0.217,
    eyeY = precious ? 0.011 : 0.017
  const smile = (a) =>
    0.049 * smooth(abs(a), 0, 0.607) -
    0.285 +
    0.01 * gaussian((abs(a) - 0.273) / 0.095) -
    0.008 * gaussian((abs(a) - 0.41) / 0.095)
  function point(a, y) {
    const front = cos(a),
      side = sin(a),
      h = Math.max(0.0001, 1 - ((y + 0.031) / 0.667) ** 2)
    const cheek = gaussian((y + 0.178) / 0.155)
    const width = 0.746 * pow(h, 0.47) * (1 + 0.084 * cheek - 0.014 * gaussian((y - 0.1) / 0.18))
    const snout = gaussian(a / 0.44, (y + 0.209) / 0.175)
    const socket = gaussian((abs(a) - eyeX) / 0.34, (y - eyeY) / 0.22)
    const r = 0.648 * sqrt(h) + 0.027 * cheek
    return new V(side * width * (1 - 0.035 * socket), y, -front * r - 0.089 * snout + 0.023 * socket)
  }
  function shade(a, y) {
    const s = abs(a),
      soft = gaussian((s - 0.761) / 0.24, (y + 0.209) / 0.072)
    const eye = gaussian((s - eyeX) / 0.38, (y - eyeY) / 0.229)
    let c = mix(
      skin,
      blue ? '#dcfaff' : gold ? '#fff386' : '#fff4f1',
      0.32 * gaussian(a / 0.44, (y - 0.28) / 0.42),
    )
    5 === kind && (c = mix(c, '#ffb3c7', 0.81 * smooth(y, -0.28, 0.45)))
    c.lerp(new C(milk), 1 - smooth(y, smile(a) - 0.088, smile(a) + 0.078))
    c.lerp(new C('#ff8890'), soft * (blue ? 0.78 : 0.6))
    c.lerp(new C(dark), 0.35 * eye)
    c.multiplyScalar(
      1 -
        0.19 * eye -
        0.095 * gaussian((y + 0.48) / 0.09) -
        0.135 * gaussian((s - 0.55) / 0.15, (y - 0.426) / 0.071),
    )
    return c
  }
  const res = lod >= 1 ? 92 : 56
  function pearl(a, y, size, tint) {
    const p = point(a, y)
    const n = point(a + 0.001, y)
      .sub(point(a - 0.001, y))
      .cross(point(a, y + 0.001).sub(point(a, y - 0.001)))
      .normalize()
    const rot = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, -1, 0), n))
    hPearl(p, rot, size, tint)
  }
  function hPearl(p, rot, size, tint) {
    head.ball(p.x, p.y, p.z, size, 0.013, 1.135 * size, tint, rot.z, rot.x, 11, rot.y)
  }
  for (const s of [-1, 1]) {
    if (precious || gold) {
      for (let i = 0; i < (gold ? 2 : 4); i++) {
        for (let j = 0; j < (gold ? 3 : 4); j++) {
          const u = s * (0.258 + 0.16 * i + (j % 2) * 0.056),
            y = 0.362 + 0.057 * j - 0.014 * i
          pearl(u, y, 0.044 - 0.0055 * j, mix(skin, j % 2 ? cream : dark, gold ? 0.198 : 0.306))
        }
      }
      for (let i = 0; i < 4; i++) {
        pearl(s * (1.065 + 0.101 * i), 0.063 * i - 0.117, 0.048 + 0.004 * i, mix(skin, milk, 0.316))
      }
    }
  }
  for (const lower of [!1, !0]) {
    const target = lower ? jaw : head
    target.surface(
      res,
      lower ? 13 : 30,
      (u, v) => {
        const a = (2 * u - 1) * pi
        const line = smile(a)
        let y = lower ? line - (line + 0.563) * sin((v * pi) / 2) : line + (0.6359 - line) * sin((v * pi) / 2)
        const p = point(a, y)
        if (lower) {
          const k = Math.sqrt(Math.max(0.00001, 1 - Math.pow(v, 2.18)))
          p.x *= k
          p.z *= k
          p.y += 0.285
        }
        return [p, shade(a, y)]
      },
      !0,
    )
    target.surface(
      res,
      4,
      (u, v) => {
        const a = (2 * u - 1) * pi,
          p = point(a, smile(a))
        p.multiplyScalar(1 - 0.999 * v)
        p.y += 0.285 * (lower ? 1 : 0) - 0.285 * v
        return [p, v < 0.1 ? '#6e3039' : '#892849']
      },
      !0,
    )
  }
  jaw.ball(0, 0.008, -0.325, 0.274, 0.049, 0.244, '#ff7892', 0, 0, 22)
  for (const side of [-1, 1]) {
    function skinPoint(a, y, out = 0) {
      const p = point(a * side, y)
      return p.addScaledVector(new V(sin(a) * side, 0, -cos(a)), out)
    }
    const lip = []
    for (let j = 0; j < 17; j++) {
      const a = (0.61 * j) / 16
      lip.push(skinPoint(a, smile(a), 0.004).toArray())
    }
    head.tube(
      lip,
      lip.map((p, i) => 0.0042 + 0.0058 * gaussian((i - 14) / 2.2) - (16 === i ? 0.005 : 0)),
      '#783a46',
      '#59243a',
      7,
    )
    const nostril = skinPoint(0.108, -0.19, 0.002)
    head.ball(
      ...nostril.toArray(),
      0.032,
      0.014,
      0.012,
      gold ? '#ad5714' : '#583446',
      0.48 * side,
      0.07,
      13,
      0.18 * -side,
    )
    for (let j = 0; j < 3; j++) {
      const p = skinPoint(0.699 + 0.086 * j, (j % 2) * 0.019 - 0.196, 0.002)
      head.ball(...p.toArray(), 0.013, 0.012, 0.01, mix(skin, '#e4737c', 0.55), 0, 0, 7)
    }
    const eyeGeo = new T.BufferGeometry(),
      pos = [],
      closed = [],
      uv = [],
      index = []
    const steps = lod >= 1 ? 46 : 28,
      rows = lod >= 1 ? 11 : 6
    function orbit(theta, r, blink = !1) {
      const u = cos(theta) * r,
        v = sin(theta) * r
      const a = eyeX + u * eyeW * (1 - 0.068 * v)
      if (blink) {
        return skinPoint(a, eyeY + 0.018 + 0.013 * v - 0.071 * u * u, 0.013)
      }
      const y = eyeY + eyeH * v * (v < 0 ? 0.945 - 0.126 * v * v : 1.18) + 0.011 * u + 0.015 * u * u
      const d = 0.008 + 0.067 * (1 - r * r)
      return skinPoint(a, y, d)
    }
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= steps; i++) {
        const theta = (2 * i * pi) / steps,
          r = j / rows
        pos.push(...orbit(theta, r).toArray())
        closed.push(...orbit(theta, r, !0).toArray())
        uv.push(0.5 * (1 + cos(theta) * r), 0.5 * (1 + sin(theta) * r))
        const o = pos.length / 3 - 1
        i && j && index.push(o - steps - 2, o - steps - 1, o, o - steps - 2, o, o - 1)
      }
    }
    eyeGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    eyeGeo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    eyeGeo.setIndex(index)
    eyeGeo.morphAttributes.position = [new T.Float32BufferAttribute(closed, 3)]
    const eye = new T.Mesh(eyeGeo, eyeMap(kind, side))
    eye.name = 'iris' + side
    head.eyes.push(eye)
    const lid = sculpt(lod),
      lidPath = []
    for (let i = 0; i <= 12; i++) {
      lidPath.push(orbit((i * pi) / 12, 1, !0).toArray())
    }
    lid.tube(lidPath, [0, 0.014, 0.021, 0.02, 0.017, 0.011, 0], '#4c2a32', '#372339', 8)
    const lash = lid.mesh()
    lash.material = satin
    lash.name = 'lash' + side
    lash.visible = !1
    head.eyes.push(lash)
    if (blue || 6 === kind || 8 === kind) {
      const pts = []
      for (let j = 0; j < 7; j++) {
        const t = j / 6
        pts.push(skinPoint(0.327 + 0.461 * t, 0.275 + 0.078 * sin(2.99 * t), 0.004).toArray())
      }
      head.tube(pts, [0, 0.018, 0.026, 0.028, 0.019, 0.01, 0], mix(skin, dark, 0.8), dark, 10)
    }
  }
}

function wings(part, side, kind, skin, dark, accent) {
  const blue = 0 === kind,
    gold = 2 === kind
  const chord = blue ? 1.019 : gold ? 1.141 : 1.067
  const fan = (u, v) => {
    const a = 3 * u,
      cell = Math.min(2, Math.floor(a)),
      t = a - cell
    const interp = (row) => T.MathUtils.lerp(row[cell], row[cell + 1], t)
    const arc = sin(pi * t)
    const x = interp([1, 0.704, 0.397, 0.056]) - (blue ? 0.042 : 0.114) * arc
    const y = interp(blue ? [0.364, -0.088, -0.153, -0.209] : [0.62, 0.022, -0.243, -0.19]) + 0.144 * arc
    const z = interp([0.164, 0.472, 0.767, 0.68]) - 0.105 * arc
    const ridge = blue ? 0.304 : 0.52
    return new V(
      side * chord * (0.26 + (x - 0.26) * v),
      ridge * (1 - v) + y * v + 0.16 * sin(pi * v) * (1 - u),
      0.06 + (z - 0.06) * v - 0.057 * sin(pi * v) * arc,
    )
  }
  part.surface(33, 9, (u, v) => {
    const c = mix(accent, cream, 0.12 + 0.44 * v * v)
    c.lerp(new C(dark), 0.32 * Math.pow(abs(cos(3 * u * pi)), 14) * (1 - 0.55 * v))
    return [fan(u, v), c, 0.72 + 0.38 * v]
  })
  const rib = gold || blue ? skin : dark
  for (let j = 0; j <= 3; j++) {
    const pts = Array.from(
      {
        length: 7,
      },
      (_, i) => fan(j / 3, i / 6).toArray(),
    )
    const base = 0 === j ? 0.072 : 0.033
    part.tube(
      pts,
      [1, 1, 0.91, 0.77, 0.61, 0.34, 0.01].map((v) => v * base),
      rib,
      j ? accent : skin,
      10,
    )
  }
  part.tube(
    [[0, -0.05, 0], [0.147 * side, 0.038, 0.007], fan(0.98, 0.48).toArray(), fan(0, 0).toArray()],
    [0.118, 0.096, 0.079, 0.071],
    dark,
    skin,
    12,
  )
  blue ||
    part.tube(
      [fan(0, 0).toArray(), [0.27 * side, 0.636, 0.067], [0.304 * side, 0.735, 0.093]],
      [0.089, 0.054, 0],
      skin,
      cream,
      12,
    )
}

function crown(h, k, s, skin, milk, dark, accent) {
  const spike = (pts, rs, c = cream, d = milk, n = 13) =>
    h.tube(
      pts.map(([x, y, z]) => [s * x, y, z]),
      rs,
      c,
      d,
      n,
    )
  switch (k) {
    case 0:
      spike(
        [
          [0.315, 0.385, 0.119],
          [0.581, 0.53, 0.068],
          [0.689, 0.63, 0.067],
          [0.647, 0.85, 0.09],
          [0.575, 1.032, 0.122],
          [0.631, 1.218, 0.154],
        ],
        [0.155, 0.14, 0.102, 0.08, 0.037, 0],
        mix(skin, dark, 0.56),
        '#c2ecfa',
        17,
      )
      spike(
        [
          [0.597, -0.143, 0.078],
          [0.825, -0.097, 0.092],
          [0.928, -0.006, 0.25],
        ],
        [0.147, 0.091, 0],
        skin,
        skin,
      )
      break

    case 1:
      for (let i = 0; i < 5; i++) {
        const u = 0.42 * i
        spike(
          [
            [0.496 * sin(u + 0.18), 0.411 * cos(u), 0.143],
            [0.718 * sin(u + 0.22), 0.71 * cos(u), 0.227],
            [0.961 * sin(u + 0.28), 0.968 * cos(u), 0.586],
            [1.027 * sin(u + 0.247), 0.998 * cos(u) + 0.082, 0.842],
          ],
          [0.118, 0.147 - 0.008 * i, 0.081, 0],
          i % 2 ? skin : dark,
          i % 2 ? '#fff7e8' : '#ffd8ce',
        )
      }
      spike(
        [
          [0.528, -0.18, 0.004],
          [0.793, -0.26, 0.136],
          [0.94, -0.168, 0.223],
        ],
        [0.117, 0.094, 0],
        skin,
        milk,
      )
      break

    case 2:
      spike(
        [
          [0.335, 0.335, 0.17],
          [0.55, 0.585, 0.142],
          [0.822, 0.912, 0.107],
          [0.927, 1.235, 0.132],
          [1.056, 1.35, 0.173],
        ],
        [0.215, 0.187, 0.128, 0.044, 0],
        '#ffe598',
        '#fff4c0',
        20,
      )
      for (let i = 0; i < 3; i++) {
        spike(
          [
            [0.56, 0.069 - 0.088 * i, 0.096],
            [0.819, 0.205 - 0.116 * i, 0.101],
            [1.069 - 0.09 * i, 0.353 - 0.177 * i, 0.149],
          ],
          [0.118, 0.112, 0.001],
          skin,
          i ? '#ff9a29' : '#ffe665',
        )
      }
      spike(
        [
          [0.584, -0.19, 0.032],
          [0.773, -0.158, 0.097],
          [0.925, -0.059, 0.174],
        ],
        [0.132, 0.083, 0],
        skin,
        cream,
      )
      break

    case 3:
      for (let i = 0; i < 5; i++) {
        const a = 0.409 * i + 0.195
        h.ball(s * sin(a) * 0.827, 0.82 * cos(a), 0.54, 0.312, 0.267, 0.202, i % 2 ? skin : dark, -s * a, 0.1, 16)
        h.ball(s * sin(a) * 0.828, 0.837 * cos(a), 0.406, 0.124, 0.129, 0.056, accent, -s * a, 0.1, 12)
      }
      spike(
        [
          [0.355, 0.394, -0.157],
          [0.433, 0.566, -0.369],
          [0.479, 0.71, -0.655],
          [0.445, 0.764, -0.99],
        ],
        [0.161, 0.13, 0.068, 0],
        cream,
        milk,
      )
      break

    case 4:
      h.ball(0.59 * s, 0.18, 0.13, 0.119, 0.16, 0.281, skin, 0.47 * -s, 0.425, 15, 0.43 * s)
      break

    case 5:
      spike(
        [
          [0.291, 0.41, 0.086],
          [0.459, 0.689, 0.212],
          [0.673, 0.899, 0.311],
          [0.64, 1.027, 0.481],
        ],
        [0.154, 0.118, 0.077, 0],
        dark,
        accent,
      )
      for (let i = 0; i < 3; i++) {
        spike(
          [
            [0.486, 0.16 - 0.101 * i, 0.054],
            [0.817, 0.28 - 0.135 * i, 0.24],
            [1.046 - 0.1 * i, 0.429 - 0.245 * i, 0.396],
          ],
          [0.096, 0.141, 0],
          1 === i ? accent : dark,
          skin,
        )
      }
      break

    case 6:
      spike(
        [
          [0.535, 0.203, 0.081],
          [0.787, 0.064, 0.139],
          [0.914, -0.161, 0.323],
          [0.989, -0.127, 0.598],
        ],
        [0.129, 0.128, 0.085, 0],
        dark,
        accent,
      )
      break

    case 7:
      for (let i = 0; i < 2; i++) {
        spike(
          [
            [0.566, 0.15 - 0.289 * i, 0.106],
            [0.705, 0.213 - 0.304 * i, 0.167],
            [0.87, 0.377 - 0.351 * i, 0.294],
          ],
          [0.131, 0.117, 0],
          dark,
          cream,
        )
      }
      break

    case 8:
      h.ball(0.618 * s, 0.071, 0.215, 0.15, 0.091, 0.287, skin, -0.7 * s, 0.02, 14, 0.61 * s)
      break

    case 9:
      spike(
        [
          [0.395, 0.394, 0.114],
          [0.658, 0.633, 0.153],
          [0.889, 0.66, 0.449],
          [0.839, 0.54, 0.721],
          [0.701, 0.585, 0.871],
        ],
        [0.179, 0.178, 0.114, 0.079, 0],
        dark,
        accent,
        16,
      )
      for (let i = 0; i < 3; i++) {
        spike(
          [
            [0.52, 0.21 - 0.152 * i, 0.013],
            [0.825, 0.286 - 0.19 * i, 0.162],
            [1.11 - 0.09 * i, 0.379 - 0.218 * i, 0.326],
          ],
          [0.126, 0.089, 0],
          skin,
          accent,
        )
      }
  }
}

const memo = new Map()

export function dragon(kind, lod = 1) {
  const key = kind + '-' + lod
  if (memo.has(key)) {
    return memo.get(key).clone()
  }
  const [skin, milk, dark, accent] = colors[kind],
    root = new T.Group()
  const bodyWidth = [0.522, 0.483, 0.474, 0.622, 0.617, 0.448, 0.456, 0.69, 0.458, 0.48][kind]
  const tall = [1.69, 1.541, 1.645, 1.159, 1.066, 1.65, 2.12, 1.09, 1.517, 1.46][kind]
  const headSize = [1.079, 1.084, 0.929, 1.008, 0.773, 1, 0.776, 0.848, 0.889, 0.924][kind]
  const forward = [0.39, 0.445, 0.39, 0.766, 0.901, 0.433, 1.039, 0.85, 0.628, 0.522][kind]
  const low = [3, 4, 7].includes(kind)
  root.userData.kind = kind
  function add(name, x, y, z, parent = root) {
    const part = sculpt(lod)
    part.eyes = []
    part.finish = () => {
      const mesh = part.mesh()
      mesh.material = satin
      mesh.name = name
      mesh.position.set(x, y, z)
      parent.add(mesh)
      for (const o of part.eyes) {
        mesh.add(o)
      }
      return mesh
    }
    return part
  }
  const full = lod >= 1
  const h = add('head', 0, tall, -forward),
    jaw = add('jaw', 0, -0.285, 0)
  face(kind, lod, h, jaw, skin, milk, dark)
  for (const s of [-1, 1]) {
    crown(h, kind, s, skin, milk, dark, accent)
  }
  if (0 === kind) {
    for (let i = -1; i <= 1; i++) {
      const x = 0.139 * i
      h.tube(
        [
          [0.44 * x, 0.511, -0.262],
          [x, 0.713, -0.23],
          [x - 0.116, 0.841 - abs(x), -0.173],
          [x - 0.234, 1.011 - abs(x), -0.144],
          [x - 0.191, 1.137 - abs(x), -0.103],
        ],
        [0.103, 0.137, 0.113, 0.05, 0],
        mix(skin, milk, 0.46),
        '#f7ffff',
        16,
      )
    }
  } else if (8 === kind) {
    h.tube(
      [
        [0, 0.367, -0.269],
        [0, 0.59, 0.004],
        [0, 0.656, 0.459],
        [0, 0.659, 0.933],
        [0, 0.52, 1.161],
        [0, 0.487, 1.22],
      ],
      [0.152, 0.196, 0.188, 0.132, 0.073, 0],
      accent,
      '#ffcc60',
      18,
    )
  } else if (6 === kind) {
    h.tube(
      [
        [0, 0.547, 0.087],
        [0, 0.821, 0.254],
        [0.166, 1.025, 0.291],
      ],
      [0.068, 0.037, 0.027],
      dark,
      skin,
    )
    h.ball(0.17, 1.026, 0.297, 0.145, 0.145, 0.145, accent)
  } else if (7 !== kind) {
    for (let j = 0; j < 3; j++) {
      const z = 0.344 * j - 0.328
      const height = 2 === kind ? (1 === j ? 0.945 : 0.754) : 1 === kind ? 0.807 : 0.692
      h.tube(
        [
          [0, 0.458, z],
          [0, 0.604, z + 0.042],
          [0, height - 0.03, z + 0.128],
          [0, height, z + 0.166],
        ],
        [0.105, 0.126, 0.047, 0],
        2 === kind ? cream : dark,
        9 === kind ? accent : milk,
      )
    }
  }
  if ([0, 1, 2, 5].includes(kind)) {
    for (const s of [-1, 1]) {
      const j = 0 === kind ? 0.72 : 0.89
      h.tube(
        [
          [0.414 * s, -0.208, 0.151],
          [0.645 * s, -0.229, 0.171],
          [s * j, -0.192, 0.253],
        ],
        [0.103, 0.065, 0],
        skin,
        0 === kind ? milk : accent,
        12,
      )
    }
  }
  3 === kind &&
    h.tube(
      [
        [0, 0.031, -0.59],
        [0, 0.186, -0.721],
        [0, 0.354, -0.847],
      ],
      [0.113, 0.087, 0],
      cream,
      milk,
    )
  for (const s of [-1, 1]) {
    for (let j = 0; j < (1 === kind ? 7 : 4); j++) {
      for (let i = 0; i < (1 === kind ? 5 : 3); i++) {
        if (!full && (i + j) % 2) {
          continue
        }
        const a = 0.39 + 0.228 * i + (j % 2) * 0.109,
          t = 0.49 + 0.169 * j
        const x = 0.718 * sin(a) * sin(t),
          z = 0.633 * cos(a) * sin(t),
          y = 0.653 * cos(t) - 0.031
        const r = 0.052 + 0.019 * sin(i + j)
        h.ball(
          s * x,
          y,
          z,
          r,
          0.56 * r,
          1.24 * r,
          mix(skin, j % 3 === 0 ? dark : milk, 0.355),
          -s * t * sin(a),
          t * cos(a),
          full ? 9 : 6,
        )
      }
    }
  }
  const skull = h.finish()
  skull.userData = {
    forward,
    headSize,
    tall,
  }
  skull.scale.setScalar(headSize)
  const chin = jaw.finish()
  skull.add(chin)
  const body = add('belly', 0, 0.58, 0.09)
  const neckEnd = tall - 0.091
  function trunk(a, f) {
    const t = (f * pi) / 2
    const y = 0.018 + (neckEnd - 0.018) * (1 - cos(t))
    const f1 = Math.min(1, y / 0.553),
      bottom = sqrt(1 - (1 - f1) ** 2)
    const slim = smooth(y, 0.48, neckEnd + 0.071)
    const width = bodyWidth * bottom * (1 - 0.478 * slim)
    const depth = (low ? 0.895 : 0.632) * bottom * (1 - 0.557 * slim)
    const center = 0.217 - (forward + 0.073) * smooth(y, 0.281, neckEnd + 0.17)
    return new V(width * sin(a), y - 0.58, center - depth * cos(a) - 0.09)
  }
  body.surface(
    48,
    32,
    (u, v) => {
      const a = (2 * u - 1) * pi,
        p = trunk(a, v)
      const chest = 1 - smooth(abs(a), 0.694, 0.81)
      const c = mix(skin, milk, chest)
      5 === kind && c.lerp(new C(accent), 0.56 * v)
      if (2 === kind || 5 === kind || 9 === kind) {
        const step = 4.94 * (p.y + 0.51 - 0.144 * abs(a))
        const flake = step - Math.floor(step)
        c.multiplyScalar(1 - 0.141 * chest * exp(-flake * flake * 68))
      }
      const ao = 0.78 + 0.228 * smooth(p.y, -0.6, -0.141) - 0.342 * smooth(p.y, 0.063, neckEnd - 0.65)
      return [p, c, ao]
    },
    !0,
  )
  if (full) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 6; i++) {
          const a = side * (1.142 + 0.258 * i + (j % 2) * 0.129),
            f = 0.394 + 0.084 * j
          const p = trunk(a, f)
          body.ball(
            p.x,
            p.y,
            p.z,
            0.072,
            0.091,
            0.028,
            mix(skin, milk, 0.151 + ((i + j) % 3) * 0.058),
            0,
            -0.069,
            9,
            -a,
          )
        }
      }
    }
  }
  if (2 === kind || 9 === kind) {
    for (let j = 0; j < 6; j++) {
      const f = 0.383 + 0.084 * j
      body.surface(20, 5, (u, v) => {
        const a = 1.44 * (u - 0.5),
          p = trunk(a, f + 0.1 * v + 0.039 * abs(a))
        p.z -= 0.034 * (1 - 0.78 * v)
        return [p, mix(milk, '#ffdca9', 0.139), 0.96 - 0.186 * v]
      })
    }
  }
  if (8 === kind) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const x = 0.81 - 0.147 * j,
          z = 0.193 * j
        body.tube(
          [
            [0.19 * s, 0.032, z],
            [s * x * 0.74, 0.118, z + 0.122],
            [s * x, 0.138, z + 0.34],
          ],
          [0.129, 0.158, 0],
          skin,
          j % 2 ? accent : dark,
          11,
        )
      }
    }
  }
  if (7 === kind) {
    body.ball(0, 0.099, 0.207, 0.762, 0.543, 0.85, dark, 0, 0, 24)
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        const p = 0.303 * i,
          q = 0.295 * j
        p * p + q * q > 0.45 ||
          body.ball(
            p,
            0.1 + 0.55 * sqrt(1 - (p * p) / 0.589 - (q * q) / 0.742),
            q + 0.209,
            0.182,
            0.089,
            0.186,
            i % 2 ? skin : accent,
            1.12 * -p,
            q,
            8,
          )
      }
    }
  }
  for (let j = 0; j < 5; j++) {
    const z = 0.046 + 0.177 * j,
      base = 0.481 - 0.281 * z * z
    if (4 === kind) {
      for (const s of [-1, 1]) {
        const r = 0.448 + 0.227 * sin(0.88 * j)
        body.tube(
          [
            [0.127 * s, base - 0.156, z],
            [0.448 * s, base + 0.173, z + 0.131],
            [s * (0.79 + 0.19 * sin(0.83 * j)), base + r, z + 0.296],
          ],
          [0.137, 0.19, 0],
          dark,
          j % 2 ? milk : accent,
          8,
        )
      }
    } else {
      ;[7, 6].includes(kind) ||
        body.tube(
          [
            [0, base - 0.192, z],
            [0, base + 0.078, z + 0.075],
            [0, base + 0.195, z + 0.142],
          ],
          [0.114, 0.101, 0],
          0 === kind ? milk : dark,
          milk,
          11,
        )
    }
  }
  body.finish()
  const tail = add('tail', 0, 0.456, 0.553)
  const curved = 0 === kind
  const end = curved ? [1.046, 0.51, 0.76] : [0.068, 0.186, 1.428]
  tail.tube(
    curved
      ? [
          [0, 0, -0.281],
          [0, -0.091, 0.133],
          [0.258, -0.168, 0.668],
          [0.821, -0.024, 0.838],
          [1.065, 0.309, 0.812],
          end,
          [0.904, 0.59, 0.75],
          [0.828, 0.479, 0.736],
        ]
      : [[0, 0.036, -0.224], [0, 0.022, 0.245], [0.044, -0.108, 0.658], [0.099, -0.075, 1.067], end],
    curved ? [0.316, 0.312, 0.231, 0.173, 0.114, 0.084, 0.04, 0] : [0.322, 0.267, 0.166, 0.104, 0],
    skin,
    dark,
    18,
  )
  if (4 === kind) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const z = 0.72 + 0.318 * j
        tail.tube(
          [
            [0.064, -0.087, z],
            [0.164 * s, 0.114, z + 0.08],
            [s * (0.437 - 0.074 * j), 0.343, z + 0.325],
          ],
          [0.094, 0.086, 0],
          dark,
          milk,
        )
      }
    }
  }
  if (7 === kind) {
    tail.ball(0.066, 0.128, 1.391, 0.374, 0.269, 0.325, dark)
    for (let i = 0; i < 7; i++) {
      const a = (2 * pi * i) / 7
      tail.tube(
        [
          [0.066, 0.148, 1.391],
          [0.066 + 0.299 * sin(a), 0.192, 1.391 + 0.261 * cos(a)],
          [0.066 + 0.46 * sin(a), 0.297, 1.391 + 0.423 * cos(a)],
        ],
        [0.1, 0.101, 0],
        accent,
        cream,
      )
    }
  } else if ([1, 5, 6, 9].includes(kind)) {
    const [x, y, z] = end
    tail.ball(x, y - 0.13, z - 0.211, 0.095, 0.103, 0.126, skin, 0, -0.59, 12)
    for (const s of [-1, 1]) {
      tail.tube(
        [
          [x, y - 0.241, z - 0.363],
          [x, y - 0.079, z - 0.154],
          [x + 0.209 * s, y + 0.055, z + 0.056],
          [x + 0.417 * s, y + 0.184, z + 0.264],
        ],
        [0.039, 0.093, 0.144, 0],
        skin,
        accent,
        13,
      )
    }
  } else {
    for (let i = 0; i < (curved ? 4 : 5); i++) {
      const z = 0.195 * i
      const x = curved ? 0.62 * z * z : 0.077 * z
      const y = curved ? 0.251 - 0.293 * z - 0.131 * z * z : 0.245 - 0.336 * z
      tail.tube(
        [
          [x, y - 0.187, z],
          [x + 0.022, y + 0.037, z + 0.055],
          [x + 0.071, y + 0.141, z + 0.143],
        ],
        [0.122, 0.079, 0],
        0 === kind ? milk : accent,
        cream,
      )
    }
  }
  tail.finish()
  for (const s of [-1, 1]) {
    const leg = add('leg' + s, bodyWidth * s * 0.81, 0.386, 0.209)
    leg.ball(
      0.045 * s,
      -0.044,
      -0.021,
      0.279,
      0.334,
      0.369,
      (p) => mix(skin, dark, 0.16 * smooth(p.y, -0.15, 0.2)),
      0,
      -0.48,
      22,
    )
    leg.ball(0.046 * s, -0.235, -0.193, 0.249, 0.162, 0.295, skin, 0, 0, 18)
    for (let j = -1; j <= 1; j++) {
      const x = 0.043 * s + 0.139 * j,
        z = 0.025 * abs(j) - 0.391
      leg.ball(x, -0.264, z, 0.094, 0.127, 0.122, skin, 0, 0, 12)
      leg.ball(x, -0.301, z - 0.086, 0.065, 0.082, 0.076, 0 === kind ? '#ffd9cc' : milk, 0, 0, 12)
    }
    if (full) {
      for (let i = 0; i < 5; i++) {
        leg.ball(
          s * (0.27 - 0.008 * i),
          0.041 + 0.024 * i,
          0.075 * i - 0.201,
          0.052,
          0.073,
          0.054,
          mix(skin, milk, 0.306),
          0.85 * -s,
          0.19,
          9,
        )
      }
    }
    leg.finish()
    const arm = add('arm' + s, 0.74 * bodyWidth * s, low ? 0.546 : 0.826, low ? -0.39 : -0.21)
    if (low) {
      arm.tube(
        [
          [0, 0.017, 0.01],
          [0.056 * s, -0.138, 0],
          [0.086 * s, -0.362, -0.085],
          [0.077 * s, -0.498, -0.129],
        ],
        [0.136, 0.16, 0.152, 0.082],
        skin,
        skin,
        18,
      )
      arm.ball(0.079 * s, -0.417, -0.106, 0.17, 0.129, 0.204, skin)
    } else {
      arm.tube(
        [
          [0, 0, 0.061],
          [0.067 * s, -0.091, -0.086],
          [0.049 * s, -0.216, -0.251],
          [0.167 * -s, -0.238, -0.379],
          [0.223 * -s, -0.18, -0.434],
        ],
        [0.099, 0.152, 0.153, 0.142, 0.052],
        mix(skin, dark, 0.161),
        skin,
        18,
      )
      arm.ball(0.203 * -s, -0.193, -0.388, 0.147, 0.122, 0.126, skin)
    }
    for (let j = -1; j <= 1; j++) {
      const x = (low ? 0.079 : -0.203) * s + 0.068 * j
      arm.ball(
        x,
        low ? -0.472 : -0.254,
        low ? 0.019 * abs(j) - 0.256 : 0.019 * abs(j) - 0.487,
        0.038,
        0.051,
        0.049,
        0 === kind ? '#f7cfc3' : milk,
        0,
        0,
        10,
      )
    }
    arm.finish()
    if ([0, 2, 5, 9, 1, 6].includes(kind)) {
      const wing = add('wing' + s, 0.297 * s, 6 === kind ? 0.659 : 1.028, 0.188)
      wing.ball(0.054 * -s, -0.044, 0, 0.169, 0.142, 0.146, skin, 0, 0, 13)
      if (5 === kind) {
        for (let j = 0; j < 2; j++) {
          const shape = (t, v) => {
            const r = (j ? 0.317 : 0.471) * pow(sin(pi * t), 0.77) * v
            return new V(
              s * (0.046 + (j ? 0.872 : 1.196) * t + r * (j ? -0.87 : 0.265)),
              0.022 + (j ? -0.175 : 0.776) * t + 0.628 * r,
              0.016 + (j ? 0.98 : 0.149) * t + 0.839 * r,
            )
          }
          wing.surface(23, 16, (u, v) => [
            shape(u, 2 * v - 1),
            mix(mix(dark, j ? skin : accent, u), milk, 0.83 * pow(2 * abs(v - 0.5), 5)),
          ])
          for (let f = -1; f <= 1; f++) {
            const path = Array.from(
              {
                length: 11,
              },
              (_, i) => shape(i / 10, f).toArray(),
            )
            wing.tube(
              path,
              [0.034, 0.032, 0.025, 0.023, 0.021, 0.016, 0.014, 0.011, 0.01, 0.008, 0],
              skin,
              milk,
              7,
            )
          }
          const p = shape(0.747, 0.41)
          wing.ball(p.x, p.y, p.z, 0.104, 0.076, 0.126, milk, 0, -0.55, 13)
        }
      } else {
        6 === kind
          ? wing.ball(0.374 * s, -0.237, 0.13, 0.47, 0.102, 0.163, accent, 0.48 * -s, 0.01, 15)
          : wings(wing, s, kind, skin, dark, accent)
      }
      const mesh = wing.finish()
      1 === kind && mesh.scale.setScalar(0.801)
      9 === kind && mesh.scale.set(1.135, 0.867, 1.31)
    }
  }
  memo.set(key, root)
  return root.clone()
}
