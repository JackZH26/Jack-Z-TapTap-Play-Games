import * as T from 'three'
import { V, C, group, object, pi, tau, sin, cos } from '../../grove/common.js'
import { oval, line } from './forms.js'
const { pow, abs, max } = Math
// A local seed keeps fibre placement independent of terrain generation.
function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function canvasMap(w, h, name, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const map = new T.CanvasTexture(c)
  map.name = name
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
function surface(parent, name, m, p, idx, uv, cols) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  if (cols) g.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return object(parent, name, g, m)
}
function yarn() {
  // One repeating panel. The hooked stitches share a row of recessed loops.
  return canvasMap(384, 768, 'Fisherman rib and snowflakes', (ctx, W, H) => {
    const rnd = random(14)
    ctx.fillStyle = '#5e1815'
    ctx.fillRect(0, 0, W, H)
    const rows = 32,
      cols = 16,
      h = H / rows,
      w = W / cols
    const motif = [
      '0000000000000000',
      '1111111111111111',
      '0000000000000000',
      '0100000101000001',
      '0010101000101010',
      '0001110000011100',
      '0010101000101010',
      '0100000101000001',
      '0000000000000000',
      '1111111111111111',
      '0000000000000000',
    ]
    ctx.lineCap = 'round'
    for (let j = -1; j <= rows; j++)
      for (let i = -1; i <= cols; i++) {
        const cuff = j <= 9
        let colour = cuff ? [199, 52, 30] : [199, 57, 35]
        if (cuff && i % 2) colour = [164, 35, 21]
        if (motif[j - 13]?.[(i + cols) % cols] === '1' || j === 28) colour = [251, 224, 193]
        const k = 0.9 + 0.18 * rnd(),
          x = (i + 0.5) * w + 1.4 * rnd(),
          y = H - (j + 0.5) * h
        for (let s of [-1, 1]) {
          const start = x + s * (cuff ? 3 : 1),
            end = x + s * (cuff ? 6.4 : 8.4)
          for (let l = 0; l < 6; l++) {
            ctx.beginPath()
            ctx.moveTo(start - l * 0.49, y + h * 0.62)
            ctx.bezierCurveTo(
              start - l * 0.42,
              y + h * 0.16,
              end - l * 0.55,
              y + 0.5,
              end - l * 0.38,
              y - h * 0.65,
            )
            ctx.lineWidth = [16, 13, 10, 6, 3, 1][l]
            const a = k * [0.39, 0.66, 0.88, 1.01, 1.13, 1.24][l]
            ctx.strokeStyle = 'rgb(' + colour.map((c) => Math.floor(a * c)).join(',') + ')'
            ctx.stroke()
          }
        }
      }
    const data = ctx.getImageData(0, 0, W, H)
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const m = 4 * (j * W + i),
          grain = (rnd() - 0.5) * 48 + sin(i * 1.55 + j * 0.39) * 11
        for (let k = 0; k < 3; k++) data.data[m + k] += grain
      }
    ctx.putImageData(data, 0, 0)
    for (let j = 0; j < 8200; j++) {
      const x = W * rnd(),
        y = H * rnd()
      ctx.lineWidth = 0.4 + 1.6 * rnd()
      ctx.strokeStyle = rnd() < 0.75 ? '#ffdac136' : '#62181033'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + 13 * rnd() - 7, y + 7, x + 20 * rnd() - 9, y + 16 * rnd())
      ctx.stroke()
    }
  })
}
const warm = (material) => {
  material.onBeforeCompile = (p) => {
    p.fragmentShader = p.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    float rim=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    vec3 peach=vec3(1.,.83,.70);
    outgoingLight=.76*outgoingLight+diffuseColor.rgb*(.31+.26*normal.x+.14*normal.y)*peach;
    outgoingLight+=rim*vec3(.059,.04,.03);
    #include <opaque_fragment>`,
    )
  }
  return material
}
function beanie(head, rnd) {
  const cap = group(head, 'Fox red wool hat')
  cap.scale.set(1.014, 1.067, 1.02)
  cap.position.y = 0.011
  const mat = warm(
    new T.MeshStandardMaterial({ map: yarn(), roughness: 0.94, vertexColors: true, side: T.DoubleSide }),
  )
  const p = [],
    idx = [],
    uv = [],
    cols = []
  // Radius, centre line, front lift, stitch row, relative brightness.
  const profile = [
    [0.237, 0.105, 0.066, -1, 0.44],
    [0.309, 0.047, 0.11, 0, 0.52],
    [0.334, 0.025, 0.109, 0.45, 0.76],
    [0.348, 0.035, 0.109, 1, 1],
    [0.354, 0.059, 0.106, 2, 1.05],
    [0.358, 0.109, 0.101, 5.5, 1.07],
    [0.356, 0.156, 0.094, 8.5, 0.99],
    [0.347, 0.171, 0.094, 9.7, 0.89],
    [0.333, 0.171, 0.091, 10, 0.58],
    [0.329, 0.163, 0.086, 10.5, 0.49],
    [0.337, 0.18, 0.088, 11.5, 0.89],
    [0.331, 0.205, 0.084, 12.8, 1],
    [0.319, 0.23, 0.079, 14.5, 1.04],
    [0.307, 0.252, 0.074, 16, 1.01],
    [0.289, 0.279, 0.067, 18, 1.04],
    [0.257, 0.313, 0.054, 20, 1.05],
    [0.224, 0.339, 0.043, 22, 1.03],
    [0.182, 0.365, 0.033, 24.5, 1],
    [0.135, 0.385, 0.02, 27, 0.94],
    [0.078, 0.399, 0.009, 30, 0.84],
    [0.002, 0.403, 0, 31.5, 0.65],
  ]
  const N = 320
  const point = (a, j) => {
    const [r, y, lift, row] = profile[j]
    let k = 1 + 0.012 * sin(5 * a + 0.052 * row) + 0.009 * sin(9 * a + 0.14 * row)
    if (j > 1 && j < 9) k += 0.004 * cos(64 * a)
    if (j >= 10) k += 0.014 * sin(12 * a + 0.17 * row)
    const f = (1 + cos(a)) * 0.5
    return V(
      r * k * sin(a) - 0.029 * pow(j / 20, 2),
      y + lift * (pow(f, 3) * 1.65 - 0.59) + 0.005 * cos(3 * a + 0.3) + 0.009 * sin(2 * a - 0.5),
      r * k * cos(a) * 0.933 - 0.019 - 0.046 * pow(j / 20, 2),
    )
  }
  profile.forEach((row, j) => {
    for (let i = 0; i <= N; i++) {
      const a = tau * (i / N - 0.5),
        v = point(a, j),
        k = p.length / 3
      p.push(...v.toArray())
      uv.push((i / N) * 8, row[3] / 32)
      const shade =
        row[4] * (1 + 0.041 * sin(16 * a + row[1]) + (j < 9 ? 0.079 * cos(64 * a) : 0.047 * cos(12 * a)))
      cols.push(shade, shade, shade)
      if (i && j) idx.push(k - N - 2, k - N - 1, k, k - N - 2, k, k - 1)
    }
  })
  const wool = surface(cap, 'Knit cuff and patterned crown', mat, p, idx, uv, cols)
  const norm = wool.geometry.attributes.normal
  for (let j = 0; j < profile.length; j++) {
    const i = j * (N + 1),
      v = V()
        .fromBufferAttribute(norm, i)
        .add(V().fromBufferAttribute(norm, i + N))
        .normalize()
    for (let k of [i, i + N]) norm.setXYZ(k, v.x, v.y, v.z)
  }
  // A small sewn label, following the angle and the curvature of the cuff.
  const tag = canvasMap(256, 128, 'Woven label', (c, w, h) => {
    c.fillStyle = '#e2cbac'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fff4dc'
    c.fillRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#281b19'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = 'bold 76px Arial'
    c.fillText('PIXIE', 127, 67, 223)
    for (let i = 0; i < 3200; i++) {
      c.fillStyle = rnd() < 0.5 ? '#532a1228' : '#fff1dc29'
      c.fillRect(w * rnd(), h * rnd(), 0.99, 3)
    }
  })
  const lab = new T.MeshStandardMaterial({ map: tag, roughness: 0.98 })
  const patch = [],
    tc = [],
    vi = []
  for (let i = 0; i <= 12; i++)
    for (let j = 0; j < 2; j++) {
      const a = 0.274 + (0.32 * i) / 12,
        v = point(a, 5),
        k = i * 2 + j
      patch.push(v.x + 0.006 * sin(a), v.y + (j - 0.5) * 0.053 - 0.009 * (i / 12 - 0.5), v.z + 0.007 * cos(a))
      tc.push(i / 12, j)
      if (i && j) vi.push(k - 3, k - 1, k, k - 3, k, k - 2)
    }
  surface(cap, 'Cotton tag', lab, patch, vi, tc)
  // Wool is modelled with an opaque base and very fine tapered tufts.
  const mid = V(-0.045, 0.443, -0.092)
  oval(cap, 0xb5351a, ...mid.toArray(), 0.102, 0.084, 0.106, 2)
  const fur = [],
    ff = [],
    fc = []
  function fibre(a, b, c, width, axis, color) {
    const k = fur.length / 3
    for (const [v, f, tint] of [
      [a, -1, 0.46],
      [a, 1, 0.46],
      [b, -0.65, 0.86],
      [b, 0.65, 1.01],
      [c, 0, 1.3],
    ]) {
      fur.push(
        ...v
          .clone()
          .addScaledVector(axis, f * width)
          .toArray(),
      )
      fc.push(...color.clone().multiplyScalar(tint).toArray())
    }
    ff.push(k, k + 1, k + 3, k, k + 3, k + 2, k + 2, k + 3, k + 4)
  }
  for (let i = 0; i < 2600; i++) {
    const a = rnd() * tau,
      y = rnd() * 1.75 - 0.75,
      r = Math.sqrt(1 - y * y),
      n = V(sin(a) * r, y * 0.84, r * cos(a))
    const v = V(cos(a), rnd() - 0.5, -sin(a)).normalize(),
      length = 0.108 + 0.04 * rnd() + 0.016 * cos(a * 6 + y * 5)
    const start = mid.clone().addScaledVector(n, 0.065)
    const end = mid
      .clone()
      .addScaledVector(n, length)
      .addScaledVector(v, 0.071 * rnd())
      .add(V(0, 0.016, 0))
    const m = start
      .clone()
      .lerp(end, 0.56)
      .addScaledVector(v, -0.009)
      .add(V(0, 0.021, 0))
    const pale = y + 0.19 * sin(4 * a) + 0.26 * (rnd() - 0.55) > 0.24
    fibre(
      start,
      m,
      end,
      i < 1700 ? 0.006 : 0.0015,
      v,
      C(pale ? [0xffdead, 0xf9ba88, 0xffedd2][i % 3] : [0xe36034, 0xbb3924, 0xff9862, 0xd64519][i % 4]),
    )
  }
  for (let i = 0; i < 2900; i++) {
    const a = rnd() * tau,
      j = 2 + Math.floor(rnd() * 16),
      v = point(a, j).lerp(point(a, j + 1), rnd())
    const outward = v
      .clone()
      .sub(V(0, 0.064, -0.019))
      .normalize()
    const end = v
      .clone()
      .addScaledVector(outward, 0.004 + 0.013 * rnd())
      .add(V(rnd() * 0.016 - 0.008, 0.014 * rnd(), 0))
    fibre(
      v.clone().addScaledVector(outward, -0.003),
      v.clone().lerp(end, 0.5),
      end,
      0.00082,
      V(cos(a), 0, -sin(a)),
      C(i % 4 ? 0xf57846 : 0xffdbaf),
    )
  }
  const m = surface(
    cap,
    'Fuzzy yarn and tuft',
    warm(new T.MeshStandardMaterial({ roughness: 1, vertexColors: true, side: T.DoubleSide })),
    fur,
    ff,
    null,
    fc,
  )
  m.castShadow = false
  m.receiveShadow = false
}

// A brush of warm and cool strands, periodic around the lock. UV follows
// the curl so that the hair grain twists with it on every viewing angle.
function silk() {
  const map = canvasMap(512, 256, 'Flax strands', (c, w, h) => {
    const randomAngle = random(90)
    const t = c.createImageData(w, h)
    const layer = Array.from({ length: w }, () => randomAngle())
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const y = (j / h) * tau
        const u = i + 4 * sin(y + (tau * 3 * i) / w) + 2 * cos(2 * y + 0.33 * sin(((tau * i) / w) * 12))
        const k = Math.floor(u),
          f = u - k,
          v = (tau * u) / w
        const fibre = layer[(k + w) % w] * (1 - f) + layer[(k + w + 1) % w] * f
        const n =
          0.674 +
          0.37 * fibre +
          0.056 * cos(13 * v + 0.25 * sin(y)) +
          0.065 * sin(26 * v + 0.45 * cos(y)) +
          0.035 * cos(61 * v) +
          0.044 * sin(92 * v + 0.5 * sin(y))
        const l = 4 * (j * w + i)
        t.data[l] = n * 265
        t.data[l + 1] = n * 255
        t.data[l + 2] = n * 229
        t.data[l + 3] = 255
      }
    c.putImageData(t, 0, 0)
  })
  const m = new T.MeshStandardMaterial({ map, roughness: 0.57, vertexColors: true, side: T.DoubleSide })
  m.onBeforeCompile = (p) => {
    p.fragmentShader = p.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);
    vec3 v=normalize(vViewPosition);
    vec3 h=normalize(vec3(.59,.61,.37)+v);
    float glint=pow(max(0.,dot(normal,h)),12.);
    outgoingLight=.66*outgoingLight+diffuseColor.rgb*(.34+.19*normal.x+.16*normal.y)*vec3(1.,.81,.64);
    outgoingLight+=diffuseColor.rgb*(rim*.32+glint*.44);
    #include <opaque_fragment>`,
    )
  }
  return m
}
function brush(parent, mat, rnd) {
  const p = [],
    idx = [],
    uv = [],
    col = [],
    seams = []
  function curl(
    controls,
    radius,
    shade = 0xffbf82,
    flat = 0.72,
    twist = 0.22,
    detail = 24,
    tendrils = 3,
    n = 9,
  ) {
    const curve = new T.CatmullRomCurve3(controls.map((a) => V(...a)))
    const points = curve.getPoints(detail)
    const seed = rnd() * tau,
      zero = rnd(),
      tint = C(shade)
    const X = [],
      Z = [],
      radii = []
    let side = V(1, 0, 0)
    for (let j = 0; j <= detail; j++) {
      const t = j / detail,
        v = points[j]
      const dir = points[Math.min(detail, j + 1)]
        .clone()
        .sub(points[Math.max(0, j - 1)])
        .normalize()
      if (j === 0 && abs(dir.x) > 0.74) side.set(0, 1, 0)
      side.addScaledVector(dir, -side.dot(dir)).normalize()
      const u = side.clone().applyAxisAngle(dir, twist * sin(t * tau + seed)),
        z = dir.clone().cross(u).normalize()
      const a = t * (radius.length - 1),
        l = Math.min(radius.length - 2, Math.floor(a))
      const r = T.MathUtils.lerp(radius[l], radius[l + 1], a - l)
      radii.push(r)
      X.push(u)
      Z.push(z)
      for (let i = 0; i <= n; i++) {
        const theta = (tau * i) / n
        const b = theta + 0.33 * sin(t * 4.1 + seed),
          k = p.length / 3
        const w = r * (1 + 0.067 * sin(3 * theta + t * 3 + seed))
        const at = v
          .clone()
          .addScaledVector(u, w * cos(b))
          .addScaledVector(z, w * flat * sin(b))
        p.push(...at.toArray())
        uv.push(i / n + zero, t + zero)
        const value =
          (1 + 0.105 * sin(theta * 3 + 0.47) + 0.064 * cos(theta * 4 + seed) + 0.076 * sin(t * 11 + seed)) *
          (0.54 + 0.53 * T.MathUtils.smoothstep(t, 0, 0.25))
        col.push(...tint.clone().multiplyScalar(value).toArray())
        if (i && j) idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
      let next = p.length / 3 - 1,
        first = next - n
      seams.push([first, next])
      for (let l = 0; l < 3; l++) col[3 * next + l] = col[3 * first + l]
    }
    for (let f = 0; f < tendrils; f++) {
      const arg = (tau * (f + rnd() * 0.7)) / tendrils,
        fly = f % 3 === 0
      let width = fly ? 0.00085 : 0.0017 + rnd() * 0.001,
        angle = rnd() * tau
      const tone = tint.clone().lerp(C(0xffe0b5), rnd() * 0.62)
      for (let j = 0; j <= detail; j++) {
        const t = j / detail,
          q = arg + 0.28 * sin(t * 6 + angle)
        const w = radii[j] * (1.04 + 0.25 * sin(t * 10 + arg)) + (fly ? 0.012 : 0.002) * sin(t * pi)
        const v = points[j]
          .clone()
          .addScaledVector(X[j], w * cos(q))
          .addScaledVector(Z[j], w * flat * sin(q))
        const k = p.length / 3
        for (const a of [-1, 1]) {
          const pt = v
            .clone()
            .addScaledVector(X[j], a * width * sin(t * pi) * sin(q + 0.32))
            .addScaledVector(Z[j], -a * width * sin(t * pi) * cos(q + 0.32))
          p.push(...pt.toArray())
          uv.push(0.53 + 0.0008 * a, t)
          col.push(...tone.toArray())
        }
        if (j) idx.push(k - 2, k - 1, k, k - 1, k + 1, k)
      }
    }
  }
  return {
    curl,
    finish() {
      const hair = surface(parent, 'Golden waves', mat, p, idx, uv, col)
      // Average the normals at the cylindrical UV seams.
      hair.receiveShadow = false
      const n = hair.geometry.attributes.normal
      for (const [i, j] of seams) {
        const v = V().fromBufferAttribute(n, i).add(V().fromBufferAttribute(n, j)).normalize()
        for (const k of [i, j]) n.setXYZ(k, v.x, v.y, v.z)
      }
    },
  }
}
export function winter(head) {
  const rnd = random(749),
    mat = silk()
  beanie(head, rnd)
  const crown = brush(head, mat, rnd)
  const blonde = [0xfbc897, 0xc68b64, 0xffd5ad, 0xe7ae7a, 0xffdca8, 0xcf9766]
  // Hair under the cap. A deep side part and two fine locks above the eyes.
  oval(head, 0xa3582f, 0, 0.056, -0.089, 0.294, 0.252, 0.237, 2)
  for (let i = 0; i < 8; i++) {
    const u = i / 7
    crown.curl(
      [
        [0.073 - u * 0.078, 0.207, 0.181],
        [0.004 - u * 0.065, 0.134 + 0.048 * u, 0.253],
        [-0.097 - 0.03 * u, 0.107 + 0.046 * u, 0.257 - 0.015 * u],
        [-0.208, 0.068 + 0.052 * u, 0.226 + 0.014 * u],
        [-0.284, 0.046 + 0.036 * u, 0.165 + 0.025 * u],
        [-0.337, 0.029 - 0.014 * u, 0.114 + 0.029 * u],
      ],
      [0.021, 0.022, 0.018, 0.025, 0.013, 0.0003],
      blonde[i % 6],
      0.61,
      0.23,
      28,
      9,
    )
  }
  for (let i = 0; i < 3; i++)
    crown.curl(
      [
        [0.058, 0.18, 0.192],
        [0.015, 0.139, 0.274],
        [-0.013, 0.112 + i * 0.005, 0.276],
        [-0.059 - i * 0.01, 0.087 + 0.012 * i, 0.278],
      ],
      [0.014, 0.016, 0.009, 0.0001],
      0xffd397,
      0.49,
      0.12,
      15,
    )
  for (let i = 0; i < 5; i++) {
    const u = i / 4
    crown.curl(
      [
        [0.045, 0.181, 0.206],
        [0.143, 0.141 + 0.033 * u, 0.221],
        [0.207, 0.115 + 0.015 * u, 0.176],
        [0.228, 0.018 + 0.055 * u, 0.161],
        [0.28, -0.06 + 0.05 * u, 0.159 - 0.027 * u],
        [0.318, -0.189, 0.138 - 0.044 * u],
      ],
      [0.013, 0.02, 0.022, 0.015, 0.009, 0.0001],
      blonde[i % 6],
      0.62,
      0.22,
      24,
      4,
    )
  }
  for (let i = 0; i < 14; i++) {
    const a = 1.23 + (i * (tau - 2.46)) / 13,
      x = sin(a),
      z = cos(a)
    crown.curl(
      [
        [x * 0.222, 0.179, z * 0.21 - 0.055],
        [x * 0.241, 0.053, z * 0.211 - 0.03],
        [x * 0.257, -0.097, z * 0.232 - 0.033],
        [x * 0.283, -0.221, z * 0.28 - 0.036],
      ],
      [0.044, 0.049, 0.051, 0.009],
      blonde[i % 6],
      0.95,
      0.16,
      12,
      1,
    )
  }
  crown.finish()
  const braids = []
  for (const side of [-1, 1]) {
    const g = group(head, side < 0 ? 'Braided waves' : 'Loose waves', 0, 0.006, 0)
    braids.push(g)
    const { curl, finish } = brush(g, mat, rnd)
    // Cascading back layers, cut slightly unevenly with softly tapering ends.
    for (let j = 0; j < 12; j++) {
      const a = 1.18 + (1.976 * j) / 11,
        x = sin(a),
        z = cos(a)
      const l = 0.672 + 0.217 * rnd() + 0.061 * abs(x),
        f = rnd() * tau
      const points = []
      for (let i = 0; i <= 12; i++) {
        const t = i / 12,
          u = T.MathUtils.smoothstep(t, 0.11, 0.58),
          r = 0.221 + 0.105 * u + 0.011 * sin(3 * j)
        const wave = t * 4.4 * pi + f
        points.push([
          side * (x * r + 0.015 * sin(wave) + 0.026 * t),
          0.104 - (l + 0.104) * t,
          r * z - 0.035 + 0.015 * cos(wave) - 0.031 * u - 0.07 * t * t,
        ])
      }
      curl(points, [0.021, 0.06, 0.071, 0.062, 0.048, 0.024, 0.0002], blonde[(j + 3) % 6], 0.92, 0.47, 32, 4)
    }
    // Layer a brighter curtain along the face, with wisps free of the body.
    for (let j = 0; j < (side < 0 ? 15 : 7); j++) {
      const x = j / (side < 0 ? 14 : 6),
        phase = 2.28 * j
      const l = 0.78 + 0.217 * rnd()
      const points = []
      for (let i = 0; i <= 13; i++) {
        const t = i / 13,
          w = t * (7.9 + 2.21 * cos(j)) * pi + phase,
          u = T.MathUtils.smoothstep(t, 0.04, 0.44)
        const px =
          0.235 +
          0.021 * x +
          (0.062 + 0.055 * x) * u +
          (0.01 + 0.017 * t) * sin(w) +
          0.014 * sin(t * 8 + x * 4)
        const pz = 0.13 - 0.047 * x + 0.021 * cos(w) + (side < 0 ? 0.165 - 0.037 * x : -0.248) * u
        points.push([side * px, 0.157 - (l + 0.157) * t, pz + 0.028 * sin(t * 5 + x)])
      }
      curl(
        points,
        [0.007, 0.027, 0.033, 0.03, 0.028, 0.018, 0.0002],
        blonde[(j + 4) % 6],
        0.78,
        0.61,
        42,
        8,
        8,
      )
    }
    // Lighter flyaways hang in front of the denser waves.
    for (let j = 0; j < (side < 0 ? 15 : 7); j++) {
      const x = ((j * 7) % 17) / 16,
        f = j * 1.71,
        points = []
      for (let i = 0; i <= 14; i++) {
        const t = i / 14,
          k = T.MathUtils.smoothstep(t, 0.017, 0.52)
        const w = t * (7.3 + 2 * sin(j)) * pi + f
        const px = 0.222 + 0.03 * x + (0.022 + 0.14 * x) * k + 0.016 * sin(w) * (0.5 + k)
        const pz = 0.127 + 0.014 * cos(w) + (side < 0 ? 0.231 - 0.083 * x : -0.173) * k
        points.push([side * px, 0.134 - (0.87 + 0.092 * sin(j * 1.53)) * t, pz + 0.02 * sin(t * 8.9)])
      }
      curl(points, [0.002, 0.009, 0.012, 0.009, 0.005, 0.0002], blonde[(j + 2) % 6], 0.85, 0.6, 40, 3, 6)
    }
    if (side < 0) {
      // Plait the three interlocking strands on each side of the teardrop loop.
      for (let j = 0; j < 2; j++)
        for (let f = 0; f < 3; f++) {
          const plait = []
          for (let i = 0; i <= 60; i++) {
            const t = i / 60,
              phi = (f * tau) / 3 + t * pi * 9.3
            const x = -0.242 + 0.062 * t + (j ? 1 : -1) * (0.048 + 0.009 * sin(t * pi)) * (1 - t ** 5)
            const r = 0.016 - 0.008 * t
            plait.push([
              x + sin(phi) * r,
              -0.156 - 0.565 * t,
              0.113 + 0.264 * T.MathUtils.smoothstep(t, 0, 0.346) + r * cos(2 * phi) * 0.67,
            ])
          }
          curl(plait, [0.012, 0.013, 0.011, 0.006], blonde[(j + f + 2) % 6], 0.93, 0, 62, 2, 7)
        }
      for (let j = 0; j < 7; j++) {
        const x = -0.18 + 0.028 * cos(j * 4)
        curl(
          [
            [-0.18, -0.719, 0.377],
            [x, -0.772, 0.384 + 0.016 * sin(j * 4)],
            [x - 0.006, -0.848, 0.398],
            [x + 0.012, -0.929 - 0.075 * rnd(), 0.387],
          ],
          [0.011, 0.022, 0.018, 0.0005],
          blonde[j % 6],
          0.92,
          0.45,
          21,
          5,
        )
      }
      for (let i = 0; i < 3; i++) {
        const loop = Array.from({ length: 21 }, (_, j) => [
          -0.18 + 0.027 * cos((j * pi) / 10),
          -0.724 - i * 0.008 + 0.007 * cos((j * pi) / 10 + i * 2),
          0.377 + 0.024 * sin((j * pi) / 10),
        ])
        line(g, i === 1 ? 0xf1c572 : 0x79482b, loop, 0.005, 20)
      }
    }
    finish()
  }
  return braids
}
