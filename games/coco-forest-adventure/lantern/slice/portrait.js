import * as T from 'three'
import { object, group, pi, cos, sin } from '../../grove/common.js'
import { both, oval, lock } from './forms.js'

// Coordinates shared by the sculpt, analytic pigment fields and moving lids.
// The front of the face is +Z. No photographs or concept art are sampled.
const { exp, abs, sqrt, max, min } = Math
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
const spot = (x, y, rx, ry) => exp(-((x * x) / (rx * rx) + (y * y) / (ry * ry)))
const mix = (a, b, x) => a + (b - a) * x
const seam = (x) =>
  -0.15 + 0.004 * (x / 0.067) ** 2 + 0.002 * (x / 0.067) + 0.0045 * smooth(0.043, 0.071, abs(x))
const ex = 0.134,
  ey = 0.009,
  ew = 0.077
const faceUV = (x, y) => [0.5 + x / 0.58, 0.5 + y / 0.57]
// Horizontal cross sections, ordered from the soft chin to the crown.
const sections = [
  [-0.262, 0.012, 0.016, 0.107],
  [-0.254, 0.058, 0.064, 0.112],
  [-0.23, 0.13, 0.121, 0.078],
  [-0.199, 0.175, 0.17, 0.042],
  [-0.162, 0.215, 0.199, 0.02],
  [-0.118, 0.251, 0.221, 0.008],
  [-0.075, 0.273, 0.239, 0.001],
  [-0.02, 0.275, 0.249, -0.002],
  [0.042, 0.273, 0.254, -0.006],
  [0.103, 0.267, 0.255, -0.01],
  [0.165, 0.24, 0.229, -0.012],
  [0.215, 0.19, 0.18, -0.012],
  [0.25, 0.113, 0.119, -0.02],
  [0.269, 0.006, 0.009, -0.02],
]
function profile(y) {
  let i = 0
  while (i < sections.length - 2 && sections[i + 1][0] < y) i++
  const a = sections[max(0, i - 1)],
    b = sections[i],
    c = sections[i + 1],
    d = sections[min(i + 2, sections.length - 1)]
  const l = c[0] - b[0],
    t = (y - b[0]) / l
  return [1, 2, 3].map(
    (j) =>
      mix(b[j], c[j], t * t * (3 - 2 * t)) +
      t * (1 - t) * l * (((1 - t) * (c[j] - a[j])) / (c[0] - a[0]) - (t * (d[j] - b[j])) / (d[0] - b[0])),
  )
}
function relief(x, y) {
  const a = abs(x)
  // Malar pads, tear trough, brow ridge and eye sockets.
  let z = 0.016 * spot(a - 0.144, y + 0.073, 0.104, 0.072) - 0.017 * spot(a - ex, y - ey, 0.087, 0.061)
  z += 0.011 * spot(a - 0.12, y - 0.095, 0.109, 0.043)
  // Bridge, upturned tip, alae, recessed nostrils and philtrum.
  z += 0.015 * spot(x, y + 0.036, 0.037, 0.084) + 0.029 * spot(x, y + 0.092, 0.041, 0.023)
  z += 0.018 * spot(a - 0.032, y + 0.099, 0.016, 0.016) - 0.003 * spot(a - 0.02, y + 0.109, 0.011, 0.008)
  z -= 0.003 * spot(x, y + 0.126, 0.009, 0.012)
  const line = y - seam(x)
  z += 0.015 * spot(x, y + 0.152, 0.092, 0.058) + 0.006 * spot(x, line + 0.007, 0.046, 0.013)
  z += 0.006 * spot(x, line - 0.007, 0.04, 0.009) - 0.002 * spot(x, line, 0.058, 0.003)
  z -= 0.0035 * spot(a - 0.065, line, 0.011, 0.013)
  return z
}
function faceZ(x, y, ring = profile(y)) {
  const [w, d, c] = ring,
    u = x / w
  return c + d * sqrt(max(0, 1 - u * u)) * (1 + 0.23 * u * u) + relief(x, y) * smooth(0, 0.35, 1 - u * u)
}
function texture(name, size, evaluate) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d'),
    data = ctx.createImageData(size, size)
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const col = evaluate((i + 0.5) / size, 1 - (j + 0.5) / size)
      const k = 4 * (j * size + i)
      data.data[k] = col[0]
      data.data[k + 1] = col[1]
      data.data[k + 2] = col[2]
      data.data[k + 3] = 255
    }
  ctx.putImageData(data, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.name = name
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function colour(u, v) {
  const x = (u - 0.5) * 0.58,
    y = (v - 0.5) * 0.57,
    a = abs(x)
  const col = [255, 218, 192]
  function blend(r, g, b, k) {
    col[0] += k * (r - col[0])
    col[1] += k * (g - col[1])
    col[2] += k * (b - col[2])
  }
  blend(230, 144, 125, 0.42 * smooth(0.168, 0.297, a) + 0.25 * smooth(0.158, 0.266, -y))
  blend(128, 60, 46, 0.49 * spot(a - 0.134, y - 0.039, 0.105, 0.072))
  blend(153, 81, 49, 0.32 * smooth(0.052, 0.164, y))
  blend(237, 126, 105, 0.21 * spot(a - 0.069, y - 0.005, 0.026, 0.052))
  blend(255, 231, 209, 0.3 * spot(x, y - 0.014, 0.034, 0.081))
  // Two broad elliptical gradients merge over the cheek ridge; no decals.
  blend(254, 155, 143, 0.57 * spot(a - 0.181, y + 0.085 + 0.068 * (0.15 - a), 0.115, 0.074))
  blend(252, 121, 117, 0.246 * spot(a - 0.177, y + 0.087, 0.085, 0.053))
  blend(253, 172, 143, 0.28 * spot(x, y + 0.076, 0.136, 0.034))
  blend(255, 225, 213, 0.21 * spot(a - 0.13, y + 0.052, 0.07, 0.013))
  blend(225, 103, 87, 0.94 * spot(x, y + 0.096, 0.053, 0.021))
  blend(255, 194, 155, 0.32 * spot(x, y + 0.086, 0.017, 0.006))
  blend(152, 61, 45, 0.36 * spot(x, y + 0.11, 0.042, 0.009))
  blend(128, 52, 40, 0.96 * spot(a - 0.022, y + 0.108 + 0.15 * (a - 0.022), 0.009, 0.006))
  const d = y - seam(x)
  blend(219, 112, 91, 0.33 * spot(x, d, 0.076, 0.023))
  blend(207, 67, 74, 0.91 * spot(x, d - 0.005, 0.044, 0.011))
  blend(241, 105, 109, 0.86 * spot(x, d + 0.007, 0.045, 0.01))
  blend(255, 196, 167, 0.5 * spot(x + 0.004, d + 0.011, 0.019, 0.003))
  blend(122, 46, 39, (1 - smooth(0.047, 0.071, a)) * 0.87 * exp(-(d * d) / 0.0000031))
  blend(121, 52, 33, 0.64 * spot(a - 0.065, d, 0.009, 0.004))
  let speck = (sin(971 * x + 722 * y) * sin(1301 * y - 347 * x) + sin(428 * x - 1669 * y)) * 0.86
  if (a > 0.04 && a < 0.2 && y < -0.036 && y > -0.098) {
    for (let j = 0; j < 16; j++) {
      const dx = a - (0.055 + j * 0.0086 + 0.003 * sin(j * 2.05)),
        dy = y + 0.067 + 0.014 * cos(j * 8.3 + Math.sign(x))
      blend(157, 72, 45, (0.17 + 0.09 * cos(j * 8)) * spot(dx, dy, 0.0018 + 0.0007 * cos(j), 0.0018))
    }
  }
  return col.map((c) => c + speck)
}
const faceMaterial = new T.MeshStandardMaterial({
  map: texture('Peach and rose', 512, colour),
  roughness: 0.71,
})
faceMaterial.name = 'Rosewater'
faceMaterial.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
   float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
   vec3 peach=vec3(1.,.872,.75);
   float soft=clamp(.46+.33*normal.y+.62*normal.x,0.,1.);
   outgoingLight=outgoingLight*.71+diffuseColor.rgb*(vec3(.148,.096,.062)+.45*soft*peach);
   outgoingLight+=rim*vec3(.039,.022,.014);
   #include <opaque_fragment>`,
  )
}
function geometry(verts, tris, uv) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setIndex(tris)
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}
function sculpt(h) {
  const verts = [],
    tris = [],
    uv = []
  const ys = [
    -0.262, -0.258, -0.254, -0.249, -0.241, -0.23, -0.218, -0.204, -0.19, -0.18, -0.171, -0.165, -0.16,
    -0.156, -0.152, -0.149, -0.146, -0.143, -0.14, -0.136, -0.131, -0.126, -0.12, -0.116, -0.112, -0.109,
    -0.106, -0.102, -0.098, -0.094, -0.09, -0.085, -0.079, -0.072, -0.062, -0.049, -0.035, -0.019, 0, 0.018,
    0.036, 0.054, 0.072, 0.09, 0.109, 0.127, 0.145, 0.164, 0.186, 0.208, 0.225, 0.24, 0.25, 0.262, 0.269,
  ]
  // More samples around the central nose and lips. Retain an economical skull.
  const angles = []
  for (let i = -32; i <= 32; i++) {
    const x = i / 32
    angles.push(((0.4 * x + 0.6 * x * x * x) * pi) / 2)
  }
  for (let i = 1; i < 18; i++) angles.push(pi / 2 + (i * pi) / 18)
  const n = angles.length
  ys.forEach((y, j) => {
    const ring = profile(y),
      [w, d, c] = ring
    angles.forEach((a, i) => {
      const x = w * sin(a),
        k = verts.length / 3,
        front = i <= 64
      const z = front ? faceZ(x, y, ring) : c + d * cos(a) * (1 + 0.23 * sin(a) ** 2)
      verts.push(x, y, z)
      uv.push(...faceUV(front ? x : Math.sign(x) * w, y))
      if (j) {
        const next = j * n + ((i + 1) % n)
        tris.push(k - n, next - n, k, k, next - n, next)
      }
    })
  })
  for (let i = 2, k = (ys.length - 1) * n; i < n; i++) tris.push(0, i, i - 1, k, k + i - 1, k + i)
  const skin = object(h, 'Face', geometry(verts, tris, uv), faceMaterial)
  skin.receiveShadow = false
}
function iris(u, v) {
  const x = (u - 0.5) * 0.212,
    y = (v - 0.5) * 0.212,
    r = Math.hypot(x * 0.96, y) / 0.0458
  const a = Math.atan2(y, x),
    light = 0.5 - 0.46 * sin(a)
  const c = [249, 245, 238]
  const lay = (rgb, f) => {
    for (let i = 0; i < 3; i++) c[i] += f * (rgb[i] - c[i])
  }
  const fibers =
    0.11 * sin(97 * a + sin(28 * a) + r * 4) + 0.086 * sin(54 * a - r * 13) + 0.054 * sin(183 * a + r * 16)
  const jade = 0.32 + 0.62 * light + fibers
  lay([14, 38, 32], 1 - smooth(0.993, 1.027, r))
  lay([103 * jade, 177 * jade, 142 * jade], smooth(0.63, 0.69, r) * (1 - smooth(0.875, 0.973, r)))
  lay([186, 177, 94], 0.46 * spot(r - 0.68, 0, 0.04, 1))
  lay([10, 13, 19], 1 - smooth(0.631, 0.682, r))
  lay([135, 164, 179], 0.21 * spot(x + 0.008, y - 0.021, 0.033, 0.012))
  lay([250, 255, 249], 0.47 * spot(x - 0.018, y - 0.018, 0.011, 0.012))
  lay([255, 255, 255], 1 - smooth(0.003, 0.0076, Math.hypot(x - 0.017, y - 0.019)))
  lay([255, 255, 255], 0.75 * (1 - smooth(0.001, 0.0037, Math.hypot(x - 0.009, y - 0.025))))
  lay([248, 255, 222], 0.53 * spot(x - 0.016, y + 0.027, 0.003, 0.002))
  return c
}
const glass = new T.MeshStandardMaterial({
  map: texture('Jade iris', 256, iris),
  roughness: 0.43,
  vertexColors: true,
})
glass.emissiveMap = glass.map
glass.emissive.setRGB(0.29, 0.31, 0.31)
const lashMat = new T.MeshStandardMaterial({ color: 0x291919, roughness: 0.82, side: T.DoubleSide })
const rimMat = new T.MeshStandardMaterial({ color: 0x88432c, roughness: 0.82, side: T.DoubleSide })
const lidMat = faceMaterial.clone()
lidMat.onBeforeCompile = faceMaterial.onBeforeCompile
lidMat.side = T.DoubleSide
function eye(h, s) {
  const socket = group(h, 'Orbit ' + s),
    moving = []
  // Each eye is a convex cap inset along the cheek, with a curved lower rim.
  const point = (q, t) => {
    const x = s * (ex + ew * q),
      arc = sqrt(max(0, 1 - q * q))
    const mid = ey + 0.0035 * q - 0.007 * q * q
    const top = mid + 0.061 * arc + 0.013 * arc * q
    const bot = mid - 0.044 * arc - 0.004 * q * arc
    const y = mix(bot, top, t),
      z = faceZ(x, y) + 0.0012 + 0.019 * (1 - q * q) * 4 * t * (1 - t)
    return [x, y, z]
  }
  function patch(name, ny, mat, sample, animate = false, hairs = false) {
    const vert = [],
      uv = [],
      tris = [],
      colors = [],
      nx = hairs ? 84 : 32
    const targets = mat === glass ? [[]] : animate ? [[], [], [], []] : []
    for (let i = 0; i <= nx; i++) {
      const q = hairs ? -0.66 + (1.63 * i) / nx : -cos((0.004 + (0.992 * i) / nx) * pi)
      for (let j = 0; j <= ny; j++) {
        const t = mat === glass ? (j / ny) * 1.24 : j / ny,
          k = vert.length / 3,
          p = sample(q, t, 0, i)
        vert.push(...p)
        if (mat === glass) {
          uv.push(0.5 + (p[0] - s * (ex - 0.023) - 0.002) / 0.212, 0.5 + (p[1] - ey - 0.008) / 0.212)
          const l =
            (1 - 0.59 * smooth(0.53, 1, t) - 0.12 * (1 - smooth(0, 0.25, t))) * (0.9 + 0.1 * (1 - q * q))
          colors.push(l, l, l)
        } else if (mat === lidMat) uv.push(...faceUV(p[0], p[1]))
        if (mat === glass) {
          const slide = s * 0.092 * (1 - q * q)
          targets[0].push(...point(q + slide, t - 0.168))
        } else for (let f = 0; f < targets.length; f++) targets[f].push(...sample(q, t, (f + 1) * 0.25, i))
        if (i && j) {
          const b = k - ny - 1
          if (s > 0) tris.push(b - 1, k - 1, k, b - 1, k, b)
          else tris.push(b - 1, k, k - 1, b - 1, b, k)
        }
      }
    }
    const g = geometry(vert, tris, uv.length ? uv : null)
    if (colors.length) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    if (targets.length) {
      g.morphAttributes.position = targets.map((a, i) => {
        const p = new T.Float32BufferAttribute(a, 3)
        p.name = mat === glass ? 'Look_down' : 'Blink_' + (i + 1)
        return p
      })
      g.morphAttributes.normal = g.morphAttributes.position.map((p) => {
        const t = new T.BufferGeometry()
        t.setAttribute('position', p)
        t.setIndex(g.index)
        t.computeVertexNormals()
        return t.attributes.normal
      })
    }
    const m = object(socket, name, g, mat, 0, 0, 0, false, false)
    if (animate) moving.push(m)
    return m
  }
  const cornea = patch('Cornea', 24, glass, point)
  for (let upper of [true, false]) {
    const pos = (q, t, w) => {
      const closed = 0.25 + 0.1 * q * q
      const edge = upper ? 1 : 0
      const pos = mix(edge, closed + (upper ? -0.012 : 0.012), w)
      const p = point(q, mix(upper ? 1.071 : -0.077, pos, t))
      p[2] += 0.004 * smooth(0, 0.34, t)
      return p
    }
    patch(upper ? 'Upper lid' : 'Lower lid', upper ? 8 : 5, lidMat, pos, true)
    patch(
      upper ? 'Velvet lash' : 'Waterline',
      2,
      upper ? lashMat : rimMat,
      (q, t, w) => {
        const p = pos(q, 1, w),
          f = sqrt(1 - q * q)
        const width = upper ? 0.006 + 0.0065 * f + 0.004 * q : 0.0029
        p[1] += (upper ? 1 : -1) * (t - 0.24) * width
        p[2] += 0.0021 + 0.0035 * f * sin(t * pi)
        return p
      },
      true,
    )
    if (upper)
      patch(
        'Fine lashes',
        2,
        lashMat,
        (q, t, w, i) => {
          const p = pos(q, 1, w)
          const h = 0.007 + 0.002 * q + (i % 2 ? 0.008 + 0.003 * sin(72 * q) : 0)
          const f = (0.87 + 0.18 * q) * t * h
          p[0] += s * f * (0.28 + 0.52 * q)
          p[1] += f * (1 - 1.42 * w)
          p[2] += 0.002 + f * (0.42 + 0.19 * w)
          return p
        },
        true,
        true,
      )
  }
  const eyebrow = []
  for (const [q, y] of [
    [-0.932, 0.099],
    [-0.855, 0.104],
    [-0.54, 0.111],
    [-0.18, 0.117],
    [0.17, 0.117],
    [0.53, 0.11],
    [0.88, 0.097],
  ]) {
    const x = s * (ex + q * ew)
    eyebrow.push([x, y, faceZ(x, y) + 0.005])
  }
  lock(h, 0x593229, eyebrow, [0.002, 0.008, 0.011, 0.01, 0.008, 0.006, 0.001], 0.55, [0, 1, 0], 8)
  return {
    moving,
    cornea,
    close(v, look) {
      cornea.morphTargetInfluences[0] = look
      const t = v * 4
      for (const m of moving)
        for (let i = 0; i < 4; i++) m.morphTargetInfluences[i] = max(0, 1 - abs(t - i - 1))
    },
  }
}
export function portrait(h) {
  sculpt(h)
  for (const s of both) {
    oval(h, 0xffc3a2, s * 0.259, -0.047, -0.009, 0.05, 0.066, 0.046)
    oval(h, 0xed8e76, s * 0.279, -0.047, 0.02, 0.024, 0.038, 0.017)
  }
  return both.map((s) => eye(h, s))
}
