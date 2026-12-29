import * as T from './three.module.min.js'

function shell(parent, material, sections, offset = 0) {
  const points = [],
    indices = []
  const rings = sections.map(([z, w, b, m, t]) => [
    [offset - 0.56 * w, b, z],
    [offset - w, m, z],
    [offset - 0.74 * w, t, z],
    [offset + 0.74 * w, t, z],
    [offset + w, m, z],
    [offset + 0.56 * w, b, z],
  ])
  for (let edge = 0; edge < 6; edge++) {
    const base = points.length / 3,
      next = (edge + 1) % 6
    for (const row of rings) {
      points.push(...row[edge], ...row[next])
    }
    for (let i = 0; i < rings.length - 1; i++) {
      const a = base + 2 * i
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  }
  for (const [i, reverse] of [
    [0, !0],
    [rings.length - 1, !1],
  ]) {
    const a = points.length / 3
    rings[i].forEach((v) => points.push(...v))
    for (let k = 1; k < 5; k++) {
      indices.push(a, a + (reverse ? k : k + 1), a + (reverse ? k + 1 : k))
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, material)
  parent.add(mesh)
  return mesh
}

function reflections() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d'),
    sky = ctx.createLinearGradient(0, 0, 0, 128)
  for (const [stop, color] of [
    [0, '#506173'],
    [0.3, '#aebdcb'],
    [0.46, '#ffffff'],
    [0.52, '#29313a'],
    [0.7, '#645448'],
    [1, '#252524'],
  ]) {
    sky.addColorStop(stop, color)
  }
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 256, 128)
  ctx.fillStyle = '#fff4de'
  ctx.fillRect(24, 28, 75, 16)
  ctx.fillRect(168, 40, 46, 8)
  const map = new T.CanvasTexture(canvas)
  map.mapping = T.EquirectangularReflectionMapping
  map.colorSpace = T.SRGBColorSpace
  return map
}

function sleeve(p, mat, a, b, r) {
  const direction = new T.Vector3(...b).sub(new T.Vector3(...a))
  const g = new T.LatheGeometry(
    [
      [0, 0.61],
      [0.08, 0.94],
      [0.26, 1.06],
      [0.56, 1],
      [0.74, 0.82],
      [0.8, 0.9],
      [0.91, 0.73],
      [1, 0.63],
    ].map(([h, w]) => new T.Vector2(w * r, h * direction.length())),
    12,
  )
  const m = new T.Mesh(g, mat)
  m.position.set(...a)
  m.quaternion.setFromUnitVectors(axis, direction.normalize())
  p.add(m)
}

const axis = new T.Vector3(0, 1, 0)

function beam(parent, material, a, b, r, end = r) {
  const start = new T.Vector3(...a),
    delta = new T.Vector3(...b).sub(start)
  const m = new T.Mesh(new T.CylinderGeometry(end, r, delta.length(), 9), material)
  m.position.copy(start).addScaledVector(delta, 0.5)
  m.quaternion.setFromUnitVectors(axis, delta.normalize())
  parent.add(m)
  return m
}

function oval(p, mat, x, y, z, w, h, d) {
  const m = new T.Mesh(new T.SphereGeometry(1, 18, 12), mat)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  p.add(m)
  return m
}

function stripe(parent, surface, mat, rows) {
  const points = [],
    faces = []
  surface.updateMatrix()
  for (const [v, left, right] of rows) {
    const i = points.length / 3
    for (let k = 0; k <= 4; k++) {
      const u = T.MathUtils.lerp(left, right, k / 4)
      const point = new T.Vector3(Math.sin(u), Math.cos(u) * Math.sin(v), Math.cos(u) * Math.cos(v))
      point.multiplyScalar(1.024).applyMatrix4(surface.matrix)
      points.push(...point.toArray())
      k && i && faces.push(i + k - 6, i + k - 5, i + k, i + k - 6, i + k, i + k - 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(faces)
  g.computeVertexNormals()
  parent.add(new T.Mesh(g, mat))
}

function tread(parent, mat, width) {
  const pos = [],
    faces = []
  for (let i = 0; i < 26; i++) {
    const start = pos.length / 3
    for (let k = -5; k <= 5; k++) {
      const v = 0.245 * k,
        r = 0.286 + 0.078 * Math.cos(v)
      const angle = (2 * i * Math.PI) / 26 - 0.17 * Math.abs(v)
      for (const [a, h] of [
        [0, 0],
        [0.024, 0.004],
        [0.176, 0.004],
        [0.204, 0],
      ]) {
        pos.push((r + h) * Math.cos(a + angle), (r + h) * Math.sin(a + angle), width * Math.sin(v))
      }
      for (let j = 0; k > -5 && j < 3; j++) {
        const n = start + 4 * (k + 5) + j
        faces.push(n - 4, n - 3, n, n - 4, n, n - 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(faces)
  g.computeVertexNormals()
  parent.add(new T.Mesh(g, mat))
}

function weld(group) {
  group.updateMatrixWorld(!0)
  const local = group.matrixWorld.clone().invert(),
    batches = new Map()
  for (const m of [...group.children]) {
    if (!m.isMesh) {
      continue
    }
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    g.applyMatrix4(local.clone().multiply(m.matrixWorld))
    const b = batches.get(m.material) || {
      points: [],
      normals: [],
    }
    b.points.push(...g.attributes.position.array)
    b.normals.push(...g.attributes.normal.array)
    batches.set(m.material, b)
    group.remove(m)
    m.geometry.dispose()
    g.dispose()
  }
  for (const [mat, b] of batches) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(b.points, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(b.normals, 3))
    group.add(new T.Mesh(g, mat))
  }
}

export function rider() {
  const group = (p) => {
    const g = new T.Group()
    p?.add(g)
    return g
  }
  const root = group(),
    body = group(root),
    pivot = group(body),
    assembly = group(pivot)
  pivot.position.y = 0.72
  assembly.position.y = -0.72
  const frame = group(assembly),
    person = group(frame)
  const finish = (color, roughness, metalness = 0) =>
    new T.MeshStandardMaterial({
      color,
      roughness,
      metalness,
    })
  const orange = new T.MeshPhysicalMaterial({
    color: 0xff5a0b,
    metalness: 0.35,
    roughness: 0.26,
    clearcoat: 1,
    clearcoatRoughness: 0.17,
  })
  const dark = finish(0x20252b, 0.37, 0.45),
    rubber = finish(0x17191d, 0.92),
    alloy = finish(0xb7bfc2, 0.29, 0.62),
    gold = finish(0xe8a949, 0.29, 0.48),
    red = finish(0xef1224, 0.64),
    white = finish(0xfffdf7, 0.73),
    fabric = finish(0x292a31, 0.86),
    glass = finish(0x344550, 0.19, 0.48)
  const led = (c) =>
    new T.MeshStandardMaterial({
      color: c,
      emissive: c,
      emissiveIntensity: 1.1,
    })
  const headlight = led(0xcaf3ff),
    tail = led(0xff2009)
  tail.emissiveIntensity = 2.7
  const env = reflections()
  for (const mat of [orange, dark, alloy, gold, glass]) {
    mat.envMap = env
    mat.envMapIntensity = 0.82
  }
  const wheels = []
  for (const z of [-0.76, 0.76]) {
    const w = group(assembly)
    w.position.set(0, 0.365, z)
    w.rotation.y = Math.PI / 2
    wheels.push(w)
    const torus = (r, tube, mat, depth = 0) => {
      const m = new T.Mesh(new T.TorusGeometry(r, tube, tube > 0.05 ? 16 : 6, tube > 0.05 ? 48 : 28), mat)
      m.position.z = depth
      w.add(m)
      return m
    }
    const tire = torus(0.286, 0.078, rubber)
    tire.scale.z = z > 0 ? 1.76 : 1.33
    z > 0 && tread(w, finish(0x38353a, 0.79), 0.078 * tire.scale.z)
    torus(0.234, 0.023, alloy)
    for (const side of [-1, 1]) {
      torus(0.246, 0.008, alloy, 0.064 * side)
      torus(0.142, 0.013, alloy, 0.078 * side)
      for (let k = 0; k < 5; k++) {
        const a = (2 * k * Math.PI) / 5
        beam(
          w,
          dark,
          [0.054 * Math.cos(a), 0.054 * Math.sin(a), 0.052 * side],
          [0.232 * Math.cos(a + 0.45), 0.232 * Math.sin(a + 0.45), 0.045 * side],
          0.023,
          0.032,
        )
      }
    }
    beam(w, alloy, [0, 0, -0.12], [0, 0, 0.12], 0.062)
    weld(w)
  }
  shell(frame, dark, [
    [-0.65, 0.15, 0.52, 0.67, 0.79],
    [-0.37, 0.255, 0.2, 0.52, 0.88],
    [0.2, 0.24, 0.19, 0.45, 0.84],
    [0.59, 0.1, 0.51, 0.65, 0.78],
  ])
  shell(frame, orange, [
    [-0.49, 0.13, 0.77, 0.88, 0.95],
    [-0.33, 0.23, 0.72, 0.95, 1.06],
    [-0.12, 0.245, 0.68, 0.91, 1.03],
    [0.15, 0.14, 0.72, 0.82, 0.87],
  ])
  shell(frame, dark, [
    [0.015, 0.145, 0.79, 0.85, 0.92],
    [0.22, 0.18, 0.77, 0.85, 0.91],
    [0.42, 0.155, 0.79, 0.87, 0.97],
    [0.62, 0.095, 0.89, 0.95, 1],
  ])
  shell(frame, orange, [
    [0.24, 0.16, 0.74, 0.81, 0.85],
    [0.47, 0.185, 0.75, 0.9, 0.98],
    [0.73, 0.187, 0.81, 0.935, 0.99],
    [0.88, 0.156, 0.854, 0.947, 0.969],
  ])
  shell(frame, dark, [
    [0.715, 0.175, 0.794, 0.856, 0.89],
    [0.886, 0.144, 0.824, 0.916, 0.945],
  ])
  shell(frame, orange, [
    [-1.01, 0.052, 0.775, 0.8, 0.812],
    [-0.84, 0.225, 0.73, 0.84, 0.885],
    [-0.64, 0.266, 0.64, 0.88, 0.96],
    [-0.47, 0.2, 0.72, 0.84, 0.94],
  ])
  shell(frame, glass, [
    [-0.89, 0.103, 0.82, 0.85, 0.86],
    [-0.72, 0.162, 0.85, 0.92, 0.97],
    [-0.52, 0.129, 0.92, 1.01, 1.06],
  ])
  for (const s of [-1, 1]) {
    const at = (w) => s * w
    shell(
      frame,
      orange,
      [
        [-0.84, 0.016, 0.71, 0.76, 0.83],
        [-0.6, 0.066, 0.43, 0.7, 0.88],
        [-0.38, 0.081, 0.2, 0.65, 0.84],
        [-0.13, 0.07, 0.21, 0.53, 0.69],
        [0.17, 0.022, 0.27, 0.38, 0.49],
      ],
      at(0.184),
    )
    shell(
      frame,
      dark,
      [
        [-0.65, 0.01, 0.68, 0.71, 0.73],
        [-0.43, 0.023, 0.52, 0.62, 0.7],
        [-0.15, 0.01, 0.52, 0.55, 0.57],
      ],
      at(0.248),
    )
    shell(
      frame,
      orange,
      [
        [0.2, 0.019, 0.39, 0.405, 0.43],
        [0.44, 0.045, 0.31, 0.39, 0.49],
        [0.75, 0.029, 0.31, 0.4, 0.445],
        [0.84, 0.012, 0.38, 0.39, 0.399],
      ],
      at(0.152),
    )
    shell(
      frame,
      orange,
      [
        [-0.99, 0.023, 0.595, 0.61, 0.623],
        [-0.85, 0.04, 0.637, 0.701, 0.725],
        [-0.73, 0.042, 0.65, 0.71, 0.738],
        [-0.59, 0.028, 0.58, 0.64, 0.68],
      ],
      at(0.091),
    )
    for (let line = 0; line < 3; line++) {
      const z = 0.036 * line - 0.375
      beam(frame, alloy, [at(0.262), 0.405, z], [at(0.262), 0.436, z + 0.023], 0.006, 0.006)
    }
    shell(
      frame,
      dark,
      [
        [-0.48, 0.009, 0.255, 0.26, 0.271],
        [-0.34, 0.021, 0.214, 0.24, 0.265],
        [0.05, 0.016, 0.265, 0.286, 0.305],
        [0.19, 0.004, 0.34, 0.342, 0.346],
      ],
      at(0.225),
    )
    beam(frame, alloy, [at(0.256), 0.68, -0.56], [at(0.264), 0.592, -0.345], 0.006, 0.003)
    for (const zz of [-0.36, -0.31, -0.26]) {
      beam(frame, dark, [at(0.267), 0.534, zz], [at(0.266), 0.58, zz + 0.023], 0.008)
    }
    beam(frame, headlight, [at(0.074), 0.795, -0.987], [at(0.212), 0.816, -0.806], 0.014, 0.009)
    beam(frame, tail, [0, 0.892, 0.894], [at(0.13), 0.919, 0.892], 0.015, 0.012)
    beam(frame, tail, [at(0.13), 0.919, 0.893], [at(0.176), 0.922, 0.776], 0.013, 0.008)
    beam(frame, alloy, [at(0.16), 0.97, 0.683], [at(0.127), 0.967, 0.866], 0.007)
    beam(frame, alloy, [at(0.169), 0.46, 0.42], [at(0.164), 0.363, 0.76], 0.032, 0.027)
    beam(frame, dark, [at(0.15), 0.365, 0.76], [at(0.195), 0.365, 0.76], 0.049)
    beam(frame, alloy, [at(0.19), 0.365, 0.76], [at(0.203), 0.365, 0.76], 0.031)
    beam(frame, dark, [at(0.154), 0.384, 0.22], [at(0.19), 0.568, 0.748], 0.042, 0.059)
    beam(frame, alloy, [at(0.19), 0.567, 0.745], [at(0.19), 0.572, 0.77], 0.06)
    beam(frame, rubber, [at(0.19), 0.572, 0.765], [at(0.19), 0.576, 0.778], 0.045)
    beam(frame, gold, [at(0.143), 0.77, -0.57], [at(0.143), 0.44, -0.735], 0.033)
    beam(frame, alloy, [at(0.143), 0.51, -0.7], [at(0.143), 0.365, -0.76], 0.022)
    beam(frame, dark, [at(0.145), 0.45, 0.16], [at(0.148), 0.365, 0.76], 0.062, 0.041)
    beam(frame, dark, [at(0.17), 0.83, -0.48], [at(0.243), 0.944, -0.46], 0.026)
    beam(frame, rubber, [at(0.236), 0.944, -0.46], [at(0.307), 0.944, -0.46], 0.028)
    beam(frame, alloy, [at(0.15), 0.49, 0.22], [at(0.32), 0.49, 0.22], 0.021)
  }
  beam(frame, tail, [-0.077, 0.893, 0.907], [0.077, 0.893, 0.907], 0.009)
  const jacket = oval(person, white, 0, 1.19, -0.048, 0.22, 0.157, 0.35)
  jacket.rotation.x = 0.47
  const waist = oval(person, fabric, 0, 1.038, 0.169, 0.164, 0.107, 0.145)
  waist.rotation.x = 0.39
  oval(person, red, 0, 1.357, -0.24, 0.127, 0.063, 0.119)
  const helmet = oval(person, white, 0, 1.488, -0.336, 0.158, 0.163, 0.18)
  oval(person, glass, 0, 1.503, -0.396, 0.15, 0.089, 0.144)
  shell(person, white, [
    [-0.536, 0.055, 1.402, 1.428, 1.439],
    [-0.464, 0.118, 1.373, 1.407, 1.45],
    [-0.367, 0.139, 1.372, 1.402, 1.442],
    [-0.281, 0.118, 1.398, 1.429, 1.447],
  ])
  const band = Array.from(
    {
      length: 17,
    },
    (_, k) => 0.195 * k - 0.66,
  )
  stripe(
    person,
    helmet,
    red,
    band.map((v) => [v, -0.19, 0.19]),
  )
  stripe(person, helmet, dark, [
    [-0.82, -0.83, 0.83],
    [-0.73, -0.87, 0.87],
    [-0.62, -0.92, 0.92],
  ])
  stripe(person, jacket, dark, [
    [0.12, -0.024, 0.024],
    [0.47, -0.018, 0.018],
    [0.8, -0.018, 0.018],
    [1.1, -0.018, 0.018],
    [1.45, -0.018, 0.018],
    [1.7, -0.018, 0.018],
  ])
  for (const s of [-1, 1]) {
    const x = (n) => s * n
    sleeve(person, white, [x(0.153), 1.316, -0.221], [x(0.291), 1.125, -0.19], 0.09)
    oval(person, dark, x(0.204), 1.295, -0.215, 0.04, 0.057, 0.065)
    sleeve(person, red, [x(0.291), 1.135, -0.19], [x(0.268), 1.012, -0.365], 0.068)
    beam(person, white, [x(0.266), 1.02, -0.36], [x(0.268), 0.965, -0.439], 0.056, 0.043)
    oval(person, rubber, x(0.27), 0.951, -0.46, 0.05, 0.041, 0.062)
    oval(person, red, x(0.139), 1.488, -0.337, 0.016, 0.037, 0.039)
    oval(person, dark, x(0.152), 1.488, -0.338, 0.009, 0.022, 0.022)
    const pair = (v, a, b) => [v, Math.min(x(a), x(b)), Math.max(x(a), x(b))]
    stripe(
      person,
      helmet,
      dark,
      band.map((v) => pair(v, 0.22, 0.26)),
    )
    stripe(person, helmet, dark, [pair(-0.34, 0.35, 0.78), pair(-0.17, 0.34, 0.87), pair(-0.06, 0.53, 0.96)])
    stripe(person, jacket, red, [
      pair(-0.16, 0.5, 0.78),
      pair(0.07, 0.47, 0.76),
      pair(0.32, 0.43, 0.68),
      pair(0.58, 0.38, 0.61),
      pair(0.83, 0.36, 0.62),
      pair(1.08, 0.39, 0.68),
      pair(1.36, 0.51, 0.88),
      pair(1.62, 0.68, 1.13),
      pair(1.85, 0.83, 1.23),
    ])
    stripe(person, jacket, fabric, [
      pair(0.06, 0.8, 1.18),
      pair(0.32, 0.72, 1.14),
      pair(0.59, 0.65, 1.09),
      pair(0.84, 0.67, 1.02),
      pair(1.13, 0.79, 1.12),
    ])
    beam(person, red, [x(0.215), 1.268, -0.16], [x(0.285), 1.174, -0.134], 0.045, 0.052)
    beam(person, white, [x(0.261), 1.193, -0.118], [x(0.27), 1.181, -0.118], 0.052, 0.054)
    sleeve(person, fabric, [x(0.13), 0.99, 0.2], [x(0.253), 0.73, -0.13], 0.115)
    oval(person, dark, x(0.253), 0.733, -0.13, 0.088, 0.085, 0.084)
    sleeve(person, fabric, [x(0.253), 0.72, -0.13], [x(0.242), 0.53, 0.234], 0.081)
    beam(person, red, [x(0.291), 0.78, -0.08], [x(0.313), 0.691, -0.062], 0.016)
    oval(person, white, x(0.251), 0.54, 0.186, 0.079, 0.063, 0.134)
    oval(person, red, x(0.25), 0.575, 0.233, 0.068, 0.06, 0.066)
    beam(person, red, [x(0.178), 1.09, 0.17], [x(0.195), 0.94, 0.33], 0.018, 0.012)
  }
  weld(person)
  weld(frame)
  let compression = 0,
    lean = 0,
    fold = 0,
    wasAirborne = !1,
    landing = 0
  return {
    root,
    body,
    wheels,
    ridePose: function ridePose(dt, duck, lateralSpeed, time, jump, slideSide) {
      const tuck = duck > 0
      const inAir = jump > 0
      const smooth = 1 - Math.exp(12 * -dt)
      lean += (-Math.atan(0.091 * lateralSpeed) - lean) * smooth
      wasAirborne && !inAir && (landing = 0.055)
      wasAirborne = inAir
      landing *= Math.exp(10 * -dt)
      compression += ((inAir ? 0.014 : -0.011) + 0.005 * Math.sin(18 * time) - compression) * smooth
      frame.position.y = compression - landing
      const entry = T.MathUtils.smoothstep(0.9 - duck, 0, 0.13)
      const exit = T.MathUtils.smoothstep(duck, 0, 0.19)
      const slide = entry * exit
      body.rotation.z = T.MathUtils.lerp(body.rotation.z + lean, 1.16 * slideSide, slide)
      const angle = body.rotation.z,
        cosine = Math.cos(angle)
      body.position.x = 0.82 * Math.sin(angle) * slide
      body.position.y = 0.093 * slide + 0.078 * (Math.hypot(cosine, 1.66 * Math.sin(angle)) - cosine)
      const progress = inAir ? 1 - jump / 0.82 : 0
      pivot.rotation.x = 2 * Math.PI * T.MathUtils.smoothstep(progress, 0, 1)
      fold += ((tuck ? 0.29 : 0.025) - fold) * smooth
      const pitch = -fold
      person.rotation.x = pitch
      person.position.set(
        0,
        0.944 * (1 - Math.cos(pitch)) - 0.46 * Math.sin(pitch),
        -0.46 * (1 - Math.cos(pitch)) - 0.944 * Math.sin(pitch),
      )
    },
  }
}
