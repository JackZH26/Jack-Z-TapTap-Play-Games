import * as T from './three.module.min.js'

const renderer = new T.WebGLRenderer({
  canvas: document.querySelector('canvas'),
  antialias: !0,
  alpha: !1,
})

const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 90)

const side = Math.sqrt(1 - 0.864 * 0.864),
  pi = Math.PI

scene.background = new T.Color(0x286474)

scene.fog = new T.FogExp2(0x4ea8aa, 0.032)

scene.add(new T.HemisphereLight(0xfff9e7, 0x8396bc, 1.95))

const sun = new T.DirectionalLight(0xffebb9, 2.32)

sun.position.set(-4, 8, 3)

scene.add(sun)

renderer.shadowMap.enabled = !0

renderer.shadowMap.type = T.PCFSoftShadowMap

renderer.shadowMap.autoUpdate = !1

sun.castShadow = !0

sun.shadow.mapSize.set(1024, 1024)

Object.assign(sun.shadow.camera, {
  left: -5,
  right: 5,
  top: 5,
  bottom: -5,
  near: 0.1,
  far: 23,
})

sun.shadow.camera.updateProjectionMatrix()

sun.shadow.normalBias = 0.019

sun.shadow.bias = -0.00045

const matte = new T.MeshStandardMaterial({
  vertexColors: !0,
  roughness: 0.74,
  flatShading: !0,
})

const enamel = new T.MeshStandardMaterial({
  vertexColors: !0,
  roughness: 0.32,
  metalness: 0.18,
  flatShading: !0,
})

const trunk = new T.CylinderGeometry(0.5, 0.5, 1, 5)

const cube = new T.BoxGeometry(),
  rock = new T.DodecahedronGeometry(0.5),
  stone = new T.IcosahedronGeometry(0.5)

const tube = new T.CylinderGeometry(0.5, 0.5, 1, 16),
  cone = new T.CylinderGeometry(0.04, 0.5, 1, 8)

const bevel = new T.Shape()

for (let i = 0; i < 4; i++) {
  for (const [x, y] of [
    [-0.39, -0.46],
    [0.39, -0.46],
  ]) {
    const a = (i * pi) / 2,
      X = x * Math.cos(a) - y * Math.sin(a),
      Y = y * Math.cos(a) + x * Math.sin(a)
    !i && x < 0 ? bevel.moveTo(X, Y) : bevel.lineTo(X, Y)
  }
}

bevel.closePath()

const pad = new T.ExtrudeGeometry(bevel, {
  depth: 0.12,
  bevelSegments: 1,
  bevelSize: 0.028,
  bevelThickness: 0.03,
})

pad.rotateX(-pi / 2)

const ore = new T.CylinderGeometry(0.32, 0.45, 0.77, 6)

const quartz = new T.CylinderGeometry(0, 0.32, 0.32, 6)

function model(build, material = matte) {
  const vertices = [],
    colors = [],
    v = new T.Vector3(),
    c = new T.Color(),
    m = new T.Object3D()
  build(function part(g, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const p = g.attributes.position,
      idx = g.index
    c.set(color)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    m.rotation.set(rx, ry, rz, 'YXZ')
    m.updateMatrix()
    for (let i = 0; i < (idx ? idx.count : p.count); i++) {
      v.fromBufferAttribute(p, idx ? idx.getX(i) : i).applyMatrix4(m.matrix)
      vertices.push(v.x, v.y, v.z)
      colors.push(c.r, c.g, c.b)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return new T.Mesh(g, material)
}

const train = model((p) => {
  const red = 0xed3023
  p(cube, 1515569, 0, 0.14, 0, 0.54, 0.14, 0.9)
  for (const x of [-0.273, 0.273]) {
    for (let i = 0; i < 3; i++) {
      const z = 0.31 - 0.3 * i
      p(tube, 1515569, x, 0.144, z, 0.274, 0.08, 0.274, 0, 0, pi / 2)
      p(tube, red, 1.16 * x, 0.144, z, 0.2, 0.038, 0.2, 0, 0, pi / 2)
      p(tube, 16758317, 1.24 * x, 0.144, z, 0.084, 0.02, 0.084, 0, 0, pi / 2)
    }
    p(cube, 16758317, 1.23 * x, 0.14, 0, 0.04, 0.034, 0.62)
  }
  p(cube, red, 0, 0.234, 0, 0.64, 0.08, 0.96)
  p(tube, red, 0, 0.39, 0.12, 0.42, 0.58, 0.42, pi / 2)
  for (const z of [-0.09, 0.18, 0.4]) {
    p(tube, 16758317, 0, 0.39, z, 0.438, 0.038, 0.438, pi / 2)
  }
  p(tube, 1515569, 0, 0.39, 0.43, 0.344, 0.046, 0.344, pi / 2)
  p(tube, 0xfffcbc, 0, 0.41, 0.46, 0.19, 0.04, 0.19, pi / 2)
  p(cube, red, 0, 0.42, -0.29, 0.53, 0.4, 0.34)
  for (let i of [-1, 1]) {
    p(cube, 0x142a3c, 0.27 * i, 0.49, -0.29, 0.017, 0.19, 0.19)
    p(cube, 0x142a3c, 0.166 * i, 0.51, -0.111, 0.14, 0.16, 0.027)
  }
  p(cube, 0x941922, 0, 0.656, -0.29, 0.637, 0.094, 0.446)
  p(cube, red, 0, 0.706, -0.29, 0.58, 0.04, 0.412)
  for (let j = -1; j <= 1; j++) {
    p(cube, 0xff6250, 0.16 * j, 0.73, -0.29, 0.02, 0.02, 0.38)
  }
  p(tube, 1515569, 0, 0.634, 0.265, 0.157, 0.26, 0.157)
  p(tube, 1515569, 0, 0.785, 0.265, 0.26, 0.107, 0.26)
  p(tube, 16758317, 0, 0.84, 0.265, 0.269, 0.03, 0.269)
  p(tube, 1515569, 0, 0.862, 0.265, 0.181, 0.02, 0.181)
  p(rock, 16758317, 0, 0.608, 0.03, 0.18, 0.21, 0.18)
}, enamel)

train.scale.setScalar(0.82)

scene.add(train)

const shadow = new T.Mesh(
  new T.CircleGeometry(0.5, 24),
  new T.MeshBasicMaterial({
    color: 0x132933,
    transparent: !0,
    opacity: 0.55,
  }),
)

shadow.rotation.x = -pi / 2

shadow.scale.set(0.72, 0.66, 1)

scene.add(shadow)

const jewel = model((p) => {
  p(tube, 0x335340, 0.06, 0.014, -0.04, 0.62, 0.018, 0.45)
  for (const [x, z, size, r] of [
    [-0.147, 0.01, 0.33, 0.41],
    [0.145, 0.034, 0.32, -0.54],
    [0, -0.04, 0.53, -0.09],
  ]) {
    p(ore, 0xff9104, x, 0.38 * size, z, size, size, size, 0, 0, r)
    p(
      quartz,
      0xffdf43,
      x - 0.54 * size * Math.sin(r),
      0.38 * size + 0.54 * size * Math.cos(r),
      z,
      size,
      size,
      size,
      0,
      0,
      r,
    )
  }
}, enamel)

const arrow = model((p) => {
  for (const i of [-1, 1]) {
    p(cube, 0xfffee1, 0.082 * i, 0, 0, 0.229, 0.03, 0.075, 0, 0.61 * i)
  }
})

const barrier = model((p) => {
  p(tube, 0x802039, 0, 0.052, 0, 0.565, 0.035, 0.565)
  p(tube, 0xed3841, 0, 0.077, 0, 0.493, 0.018, 0.493)
  p(cube, 0xfff2ca, 0, 0.108, 0, 0.339, 0.035, 0.098)
})

scene.add(barrier)

const halo = model((p) => {
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6
    p(cube, 0xffdf58, 0.53 * Math.sin(a), 0.31, 0.53 * Math.cos(a), 0.052, 0.043, 0.173, 0, a)
  }
})

scene.add(halo)

const mist = new T.Mesh(
  rock,
  new T.MeshBasicMaterial({
    color: 0xfffae6,
    transparent: !0,
    opacity: 0.76,
  }),
)

const flake = new T.Mesh(
  stone,
  new T.MeshBasicMaterial({
    color: 0xffe859,
  }),
)

function pool(obj, count) {
  return Array.from(
    {
      length: count,
    },
    () => {
      const a = obj.clone()
      a.visible = !1
      scene.add(a)
      return a
    },
  )
}

const steam = pool(mist, 6),
  sparks = pool(flake, 13),
  marks = pool(arrow, 4),
  gems = pool(jewel, 34)

let surface,
  mountain,
  rails,
  ox,
  oy,
  unit,
  current,
  flight,
  burst,
  route = '',
  angle = pi / 2

for (const g of gems) {
  g.castShadow = !0
  g.receiveShadow = !0
}

function discard(obj) {
  if (obj) {
    obj.removeFromParent()
    obj.geometry.dispose()
  }
}

let terrainBounds = ''

function inFrame(x, z, y, margin) {
  const sy = y * side - 0.864 * z
  return (
    x > camera.left - margin &&
    x < camera.right + margin &&
    sy > camera.bottom - margin &&
    sy < camera.top + margin
  )
}

function hills(s) {
  scene.fog.color.set([0x4ea8aa, 0xff8554, 0x8dbfee][Math.floor(s.index / 4)])
  let seed = 306
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  return model((p) => {
    p(cube, [0x0a747c, 0x215273, 0x23508a][Math.floor(s.index / 4)], 0, -4.3, 0, 60, 0.2, 54)
    for (let i = 0; i < 380; i++) {
      const x = 26 * (rand() - 0.5),
        z = 24 * (rand() - 0.5),
        w = 0.14 + 0.69 * rand(),
        d = 0.013 + 0.025 * rand()
      inFrame(x, z, -4.19, 0.7) && p(cube, i % 3 ? 0x49b6ae : 0x90d7bd, x, -4.19, z, w, 0.008, d, 0, -0.23)
    }
    function tree(x, y, z, k) {
      if (inFrame(x, z, y, 1.8)) {
        p(trunk, 0x512f2b, x, y + 0.22 * k, z, 0.1 * k, 0.46 * k, 0.1 * k)
        for (let j = 0; j < 3; j++) {
          p(
            cone,
            [
              [0x0c4446, 0x136356, 0x329263],
              [0x963934, 0xe75d29, 0xffac32],
              [0x1a505e, 0x6ca1bc, 0xd6f5ff],
            ][Math.floor(s.index / 4)][j],
            x,
            y + k * (0.45 + 0.21 * j),
            z,
            k * (0.76 - 0.13 * j),
            0.63 * k,
            k * (0.76 - 0.13 * j),
            0,
            x,
          )
        }
      }
    }
    for (let i = 0; i < 175; i++) {
      const x = 30 * (rand() - 0.5),
        z = 26 * (rand() - 0.5)
      if (Math.abs(x) < s.w / 2 + 1.38 && Math.abs(z) < s.h / 2 + 2.1) {
        continue
      }
      const y = -1.85 - 2.3 * rand(),
        k = 1 + 2.45 * rand()
      inFrame(x, z, y, 3.1) && p(rock, i % 2 ? 0x17404a : 0x13394a, x, y - 0.57, z, k, 2.7, k, 0, x)
      inFrame(x, z, y, 3.1) &&
        p(
          rock,
          i % 2 ? 0x1d6554 : [0x317159, 0xa95c36, 0x427288][Math.floor(s.index / 4)],
          x,
          y + 0.27,
          z,
          0.9 * k,
          1.25,
          0.9 * k,
          0,
          x,
        )
      for (let j = 0; j < 3; j++) {
        tree(x + (rand() - 0.5) * k * 0.54, y + 0.76, z + (rand() - 0.5) * k * 0.55, 0.46 + 1.12 * rand())
      }
    }
    for (const c of s.cells) {
      const [x, z] = s.pos(c)
      p(pad, 0x233948, x, -4.59, z, 0.94, 26, 0.94)
      for (let j = 0; j < 6; j++) {
        const Y = -0.39 - 0.623 * j
        const width = 0.94 + 0.067 * rand()
        p(
          pad,
          [0x594654, 0x403d50, 0x29384a, 0x1e394a, 0x183344, 0x123249][j],
          x,
          Y - 0.516,
          z,
          width,
          4.37,
          width,
        )
        for (let i = 0; i < 4; i++) {
          p(
            rock,
            [0x735259, 0x674558, 0x414053, 0x33495e, 0x22364a, 0x1a3949][j],
            x + 0.216 * (i - 1.5),
            Y - 0.134 - 0.23 * rand(),
            z + 0.433,
            0.29,
            0.42 + 0.316 * rand(),
            0.19,
            0,
            x,
          )
        }
        ;(0 !== j && 2 !== j) || p(pad, 0x965738, x, Y - 0.02, z, 0.988, 0.3, 0.988)
      }
      p(pad, 0x784538, x, -0.332, z, 1, 0.98, 1)
      p(pad, 0xbd814e, x, -0.242, z, 0.994, 0.845, 0.994)
      p(
        pad,
        c === s.end ? 0x58dbb6 : [0x65a477, 0x98a44d, 0x519c94][Math.floor(s.index / 4)],
        x,
        -0.145,
        z,
        0.986,
        0.94,
        0.986,
      )
      for (let j = 0; j < 9; j++) {
        const a = rand() * pi * 2
        p(
          rock,
          j % 2 ? 0x83bb54 : 0x488650,
          x + 0.39 * Math.sin(a),
          0.003,
          z + 0.39 * Math.cos(a),
          0.038 + 0.064 * rand(),
          0.026,
          0.077,
          0,
          a,
        )
      }
      if (c === s.end) {
        for (const d of [-1, 1]) {
          p(tube, 0xffc044, x + 0.403 * d, 0.39, z - 0.36, 0.065, 0.87, 0.065)
          p(rock, 0xffd455, x + 0.403 * d, 0.87, z - 0.36, 0.137, 0.137, 0.137)
        }
        for (let i = 0; i < 8; i++) {
          for (let j = 0; j < 3; j++) {
            p(
              cube,
              (i + j) % 2 ? 0x152037 : 0xfffde7,
              x + 0.097 * (i - 3.5),
              0.72 + 0.059 * j,
              z - 0.305 - 0.075 * j,
              0.097,
              0.105,
              0.115,
              -0.63,
            )
          }
        }
        p(tube, 0x08655b, x, 0.013, z, 0.72, 0.01, 0.72)
        p(tube, 0xaaffdf, x, 0.023, z, 0.59, 0.01, 0.59)
        p(tube, 0x199782, x, 0.03, z, 0.43, 0.01, 0.43)
      }
    }
  })
}

function track(s) {
  return model((p) => {
    const stations = s.path.map(s.pos)
    const link = ([x, z], [a, b], w, y, h, color) => {
      const r = Math.atan2(a - x, b - z)
      p(cube, color, (a + x) / 2, y, (b + z) / 2, w, h, Math.hypot(a - x, b - z) + 0.014, 0, r)
    }
    const add = (v, w) => v.map((n, j) => n + w[j])
    const mul = (v, k) => v.map((n) => n * k)
    const mid = (v, w) => mul(add(v, w), 0.5)
    const prev = []
    for (let i = 0; i < stations.length; i++) {
      const b = stations[i],
        a = i ? mid(b, stations[i - 1]) : b,
        c = stations[i + 1] ? mid(b, stations[i + 1]) : b
      const count = i && i < stations.length - 1 ? 10 : 5
      for (let j = 0; j <= count; j++) {
        const t = j / count,
          pt = add(add(mul(a, (1 - t) ** 2), mul(b, 2 * t * (1 - t))), mul(c, t * t))
        let [x, z] = add(add(mul(a, t - 1), mul(b, 1 - 2 * t)), mul(c, t))
        if (Math.hypot(x, z) < 0.001) {
          continue
        }
        const r = Math.atan2(x, z),
          side = [Math.cos(r), -Math.sin(r)]
        j % 2 === 1 && p(cube, 0x61352b, pt[0], 0.037, pt[1], 0.652, 0.071, 0.11, 0, r)
        for (const k of [0, 1]) {
          const q = add(pt, mul(side, k ? 0.193 : -0.193))
          if (prev[k]) {
            link(prev[k], q, 0.087, 0.073, 0.048, 0x26334a)
            link(prev[k], q, 0.052, 0.108, 0.023, 0xd4dade)
          }
          prev[k] = q
        }
      }
    }
  })
}

export function size(s, safe) {
  const w = innerWidth,
    h = innerHeight,
    W = w - (safe.right || 0),
    H = h - (safe.top || 0) - (safe.bottom || 0)
  ox = W / 2
  oy = (safe.top || 0) + H / 2 + (h < 500 ? 0 : 1)
  unit = Math.min(W / (s.w + 0.42), (H - (h < 500 ? 146 : 202)) / (0.864 * s.h + 0.69), 155)
  unit = Math.max(12, unit)
  oy += 0.135 * unit
  camera.left = -ox / unit
  camera.right = (w - ox) / unit
  camera.top = oy / unit
  camera.bottom = (oy - h) / unit
  camera.position.set(0, 7.776, 9 * side)
  camera.lookAt(0, 0, 0)
  camera.updateProjectionMatrix()
  const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(1600000 / (w * h)))
  const pixels = [w, h, dpr].join('/')
  if (surface !== pixels) {
    surface = pixels
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h)
  }
  Object.assign(document.getElementById('play').style, {
    left: ox - (unit * s.w) / 2 + 'px',
    top: oy - unit * ((0.864 * s.h) / 2 + 0.49) + 'px',
    width: unit * s.w + 'px',
    height: unit * (0.864 * s.h + 0.49) + 'px',
  })
  const hud = document.querySelector('#hud')
  Object.assign(hud.style, {
    right: w - W + 'px',
    top: (safe.top || 0) + 7 + 'px',
    bottom: (safe.bottom || 0) + 7 + 'px',
    fontSize: Math.min(18, W / 18) + 'px',
  })
}

export function point(s, c) {
  const [x, z] = s.pos(c)
  return [ox + x * unit, oy + z * unit * 0.864]
}

export function cell(s, X, Y) {
  const x = Math.round((X - ox) / unit + (s.w - 1) / 2),
    y = Math.round((Y - oy) / (0.864 * unit) + (s.h - 1) / 2)
  return x >= 0 && x < s.w && y >= 0 && y < s.h ? y * s.w + x : -1
}

export function motion(s, from, time) {
  const [x, z] = s.pos(s.path.at(-1)),
    [a, b] = s.pos(from)
  flight = {
    a,
    b,
    time,
    r: angle,
  }
  angle = Math.atan2(x - a, z - b)
  burst = {
    x,
    z,
    time,
  }
}

export function draw(s, time, choices, tip) {
  const bounds = [s.index, camera.left, camera.right, camera.top, camera.bottom].join('/')
  if (bounds !== terrainBounds) {
    terrainBounds = bounds
    discard(mountain)
    mountain = hills(s)
    mountain.receiveShadow = mountain.castShadow = !0
    scene.add(mountain)
    renderer.shadowMap.needsUpdate = !0
  }
  if (current !== s) {
    current = s
    flight = burst = null
    angle = pi / 2
    route = ''
  }
  const key = s.path.join(',')
  if (key !== route) {
    discard(rails)
    rails = track(s)
    scene.add(rails)
    route = key
    renderer.shadowMap.needsUpdate = !0
    gems.forEach((g, i) => {
      const c = s.cells[i]
      g.visible = void 0 !== c && !s.path.includes(c) && c !== s.end
      if (g.visible) {
        const [x, z] = s.pos(c)
        g.position.set(x, 0.01, z)
      }
    })
  }
  const [gx, gz] = s.pos(s.end)
  barrier.visible = s.path.length < s.cells.length - 1 && s.path.at(-1) !== s.end
  barrier.position.set(gx, 0, gz)
  halo.visible = s.path.length === s.cells.length
  halo.position.set(gx, 0, gz)
  halo.rotation.y = 0.84 * time
  halo.scale.setScalar(1 + 0.073 * Math.sin(6 * time))
  let [x, z] = s.pos(s.path.at(-1)),
    r = angle
  if (flight) {
    let t = Math.min(1, (time - flight.time) / 0.157)
    t = t * t * (3 - 2 * t)
    x = flight.a + (x - flight.a) * t
    z = flight.b + (z - flight.b) * t
    r = flight.r + Math.atan2(Math.sin(angle - flight.r), Math.cos(angle - flight.r)) * Math.min(1, 1.52 * t)
  }
  shadow.position.set(x + 0.058, 0.138, z - 0.05)
  train.position.set(x, 0.119 + 0.009 * Math.sin(7 * time), z)
  train.rotation.y = r
  for (const [i, g] of steam.entries()) {
    g.visible = !0
    const t = (1.2 * time + i / 6) % 1
    g.position.set(
      x + Math.sin(r) * (0.265 - 0.64 * t) + 0.084 * t * Math.sin(8 * time + i),
      0.81 + 0.43 * t,
      z + Math.cos(r) * (0.265 - 0.64 * t),
    )
    g.scale.setScalar(0.134 * (1 - t * t))
    g.rotation.y = 3 * t
  }
  marks.forEach((g, i) => {
    const c = choices[i]
    g.visible = void 0 !== c && !(c === s.end && barrier.visible) && (null == tip || tip === c)
    if (!g.visible) {
      return
    }
    const [a, b] = s.pos(c),
      [u, v] = s.pos(s.path.at(-1)),
      t = 0.547 + 0.035 * Math.sin(6 * time)
    g.position.set(u + t * (a - u), 0.13, v + t * (b - v))
    g.rotation.y = Math.atan2(a - u, b - v)
    g.scale.setScalar(null == tip ? 0.93 : 1.47)
  })
  sparks.forEach((g, i) => {
    const t = burst ? (time - burst.time - 0.071) / 0.42 : 2
    g.visible = t >= 0 && t < 1
    if (g.visible) {
      const k = 0.12 + 0.45 * t
      g.position.set(
        burst.x + Math.cos(2.4 * i) * k,
        0.26 + Math.sin(pi * t) * (0.5 + 0.035 * i),
        burst.z + Math.sin(2.4 * i) * k,
      )
      g.scale.setScalar(0.12 * (1 - t))
      g.rotation.x = 8 * t
    }
  })
  renderer.render(scene, camera)
}
