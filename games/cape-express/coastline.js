import * as T from './three.module.min.js'

import { blend } from './route.mjs'

const tau = 2 * Math.PI

const bell = (x, w) => Math.exp((-x * x) / (w * w))

const step = (lo, hi, t) => blend((t - lo) / (hi - lo))

const mix = (a, b, u) => a + (b - a) * u

function hash(x, z) {
  let a = Math.imul(x, 937319) + Math.imul(z, 1779707)
  a = Math.imul(a ^ (a >>> 16), 0x45d9f3b)
  return ((a ^ (a >>> 15)) >>> 0) / 4294967296
}

function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    a = blend(x - i),
    b = blend(z - j)
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b)
}

export function shore(x) {
  const edge = step(39, 146, Math.abs(x))
  const bay = 1.75 * bell(x - 13, 16) - 23.7 + 2.72 * Math.sin(0.035 * x) + 1.01 * Math.sin(0.082 * x)
  return (
    bay +
    edge *
      (-22 * bell(x + 129, 29) -
        9 * bell(x + 155, 47) +
        16 * bell(x + 203, 29) -
        35 * bell(x + 287, 47) +
        0.205 * Math.max(0, -x - 310) -
        14 * bell(x - 116, 40) -
        24 * bell(x - 193, 22) +
        32 * bell(x - 305, 85) -
        45 * bell(x - 425, 41) +
        0.16 * Math.max(0, x - 400) +
        6.1 * (noise(0.072 * x, 13) - 0.5) +
        3.3 * (noise(0.278 * x, 4) - 0.5) +
        1.33 * (noise(0.77 * x, 15) - 0.5))
  )
}

const shapes = [
  [2.69, 0.69, -0.63],
  [-2.73, 0.93, 0.24],
  [2.96, 0.74, -0.47],
  [-0.17, 1.11, 0.87],
]

function radius(i, a) {
  const [az, gain, turn] = shapes[i]
  const d = Math.cos(a - az)
  const delta = Math.atan2(Math.sin(a - az), d) * (i % 2 ? -1 : 1)
  const spit =
    gain *
    (0.72 * step(0.77, 1, d) ** 2 +
      0.41 * bell(delta - 0.16, 0.138) -
      0.21 * bell(delta + 0.27, 0.127) +
      0.17 * bell(delta + 0.6, 0.153))
  return (
    1 +
    0.135 * Math.cos(3 * a + 5 * turn) +
    0.064 * Math.sin(5 * a + turn) +
    0.032 * Math.sin(8 * a + i) +
    0.019 * Math.sin(13 * a - i) +
    spit +
    0.022 * Math.sin(21 * a + turn) * Math.cos(6 * a) -
    (1 === i || 3 === i ? 0.436 : 0.291) * step(0.58, 1, Math.cos(a - az - 1.31))
  )
}

export function isletXY(geometry, i, a, r) {
  const [x, z, w, d] = geometry
  const R = r * radius(i, a)
  return [x + Math.cos(a) * R * w, z + Math.sin(a) * R * d]
}

function profile(n, rows, value) {
  const data = new Uint8Array(n * rows)
  for (let j = 0; j < rows; j++) {
    for (let x = 0; x < n; x++) {
      data[j * n + x] = Math.round(255 * Math.max(0, Math.min(1, value(j, (x + 0.5) / n))))
    }
  }
  const tex = new T.DataTexture(data, n, rows, T.RedFormat)
  tex.magFilter = tex.minFilter = T.LinearFilter
  rows > 1 && (tex.wrapS = T.RepeatWrapping)
  tex.needsUpdate = !0
  return tex
}

export function shoreMaps() {
  return {
    coastProfile: {
      value: profile(2048, 1, (_, u) => (shore(1080 * (u - 0.5)) + 90) / 180),
    },
    cayProfile: {
      value: profile(512, 4, (i, u) => radius(i, u * tau) / 2.35),
    },
  }
}

function landform(x, z) {
  const d = z - shore(x),
    ax = Math.abs(x)
  const track = Math.hypot(Math.max(0, ax - 148), z + 72) - 72
  const ridge =
    10 * bell(x + 91, 59) +
    17 * bell(x - 71, 65) +
    22 * bell(x + 227, 39) +
    10 * bell(x - 181, 31) +
    12 * bell(x + 310, 30)
  const setback = step(12.7, 75 + 26 * noise(0.043 * x, 1), z)
  const outside = step(151, 254, ax)
  const waterEdge = step(1, 16, d)
  const rise = Math.max(outside * step(7, 63, d), setback)
  const valley = 1 - 0.69 * bell(x - 1.7 + 13 * Math.sin(z / 51), 18)
  const mass =
    (ridge +
      4 +
      15 * noise(0.011 * x, 0.013 * z) +
      11 * noise(0.034 * x, 0.027 * z) +
      4 * noise(0.099 * x, 0.111 * z)) *
    valley
  const ridgeNoise = 2.18 * (noise(0.247 * x, 0.225 * z) - 0.5) + 0.84 * (noise(0.61 * x, 0.85 * z) - 0.5)
  const bluff = Math.min(
    1,
    0.67 * bell(x + 140, 19) +
      bell(x - 185, 29) +
      1.3 * bell(x + 282, 23) +
      0.52 * step(0.43, 0.85, noise(0.026 * x, 35)),
  )
  const eroded = bluff * step(1, 8, d) * (1.58 + 1.61 * noise(0.063 * x, 0.062 * z) + 0.75 * ridgeNoise)
  const apron = mix(0.247 * d - 3.734 + 0.116 * Math.sin(0.16 * x), -0.385, waterEdge)
  const shelf = bell(d - 8, 10) * eroded
  const clearance = step(9, 36, Math.abs(track))
  const street = Math.max(step(146, 166, ax), step(14, 32, z), 1 - step(-28, -16, z))
  const height =
    apron +
    shelf * street * step(9, 17, Math.abs(track)) +
    rise * (mass + ridgeNoise) * Math.min(street, clearance) * waterEdge
  return height
}

function terrainMesh(positions, colors, indices) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const material = new T.MeshLambertMaterial({
    vertexColors: !0,
    side: T.DoubleSide,
  })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 terrain;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '\n      #include <begin_vertex>\n      terrain=position;',
      )
    shader.fragmentShader =
      'varying vec3 terrain;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '\n      #include <color_fragment>\n      vec2 p=terrain.xz+terrain.y*vec2(.57,1.3);\n      // Reduce the fine sand texture when a grain is smaller than a pixel.\n      float footprint=length(fwidth(p));\n      float n=fract(52.982*fract(dot(floor(p*10.),vec2(.06711,.005837))));\n      float bands=sin(terrain.y*11.3+sin(terrain.x*.43)+sin(terrain.z*.391));\n      float speck=fract(52.982*fract(dot(floor(p*39.),vec2(.06711,.005837))));\n      diffuseColor.rgb*=1.+.43*(n-.5)*(1.-smoothstep(.05,.28,footprint))+\n        .31*(speck-.5)*(1.-smoothstep(.017,.067,footprint))+.038*bands;\n      float shingle=1.-smoothstep(28.,63.,abs(terrain.x));\n      diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.55,.64),shingle);\n    ',
      )
  }
  const mesh = new T.Mesh(geo, material)
  mesh.receiveShadow = mesh.castShadow = !0
  material.shadowSide = T.BackSide
  return mesh
}

export function mainland(scene, b, foliage, rock) {
  const verts = [],
    inks = [],
    indices = []
  const basalt = new T.MeshLambertMaterial()
  basalt.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 outcrop;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '\n      outcrop=(instanceMatrix*vec4(transformed,1.)).xyz;\n      #include <project_vertex>',
      )
    shader.fragmentShader =
      'varying vec3 outcrop;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '\n      #include <color_fragment>\n      float h=outcrop.y+.23*outcrop.z+.136*outcrop.x;\n      vec2 u=outcrop.xz+outcrop.y*vec2(.62,.48);\n      float n=fract(45.354*fract(dot(floor(u*17.),vec2(.32413,.05325))));\n      float vein=sin(12.*h+sin(u.x*1.4)+sin(u.y));\n      float joint=smoothstep(.73,.92,vein+.22*n);\n      float splash=smoothstep(-3.18,-1.82,outcrop.y);\n      diffuseColor.rgb*=mix(vec3(.44,.51,.6),vec3(.93,.94,.92),splash)*\n         (.63+.71*n+.17*sin(27.*h)-.256*joint);\n    ',
      )
  }
  const color = new T.Color(),
    sand = new T.Color(0xad976e),
    wet = new T.Color(0x695644)
  const cliff = new T.Color(0x947d63),
    pine = new T.Color(0x536a32)
  for (let j = 0; j <= 68; j++) {
    for (let i = 0; i <= 220; i++) {
      const a = (i / 220) * 2 - 1
      const x = a * (242 + 299 * a ** 8)
      const u = j / 68
      const z = shore(x) - 3 + u * (81 + 290 * u ** 5)
      const y = landform(x, z)
      const steep = Math.abs(y - landform(x, z + 1.35)) + Math.abs(y - landform(x + 1.26, z))
      const d = z - shore(x)
      const g = noise(0.149 * x, 0.178 * z)
      const dune = step(7, 16, d + 5 * g) * step(79, 134, Math.abs(x)) * (0.29 + 0.69 * g)
      const verge = step(17, 25, d) * step(112, 143, Math.abs(x)) * (0.41 + 0.54 * g)
      const scrub = Math.max(verge, dune, step(5, 16, d) * step(-0.52, 0.64, y)) * (1 - step(1.36, 3.89, steep))
      color
        .copy(wet)
        .lerp(sand, step(0.87, 4.93, d))
        .lerp(cliff, step(0.82, 3.46, steep))
        .lerp(pine, scrub)
        .multiplyScalar(0.49 + 0.5 * noise(0.19 * x, 0.16 * z) + 0.36 * hash(i, j))
      verts.push(x, y, z)
      inks.push(color.r, color.g, color.b)
      if (i && j) {
        const c = 221 * j + i
        indices.push(c - 220 - 2, c - 1, c, c - 220 - 2, c, c - 220 - 1)
      }
    }
  }
  scene.add(terrainMesh(verts, inks, indices))
  let seed = 3927
  const rnd = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const leaf = new T.PlaneGeometry()
  const trunk = new T.CylinderGeometry(0.058, 0.147, 1, 5)
  for (let j = 0; j < 5800; j++) {
    const x = 662 * rnd() - 331,
      z = rnd() ** 1.63 * 157 - 17
    if ((Math.abs(x) < 146 && z < 17.9) || z < shore(x) + 9) {
      continue
    }
    const y = landform(x, z)
    if (
      y < 0.34 ||
      Math.abs(Math.hypot(Math.max(0, Math.abs(x) - 148), z + 72) - 72) < 13 ||
      (Math.abs(x) < 5 && z < 44)
    ) {
      continue
    }
    const grove = noise(0.047 * x, 0.054 * z)
    if (grove < 0.246) {
      continue
    }
    const h = (1.52 + rnd() ** 2 * 3.36 + 4.8 * grove) * (z > 83 ? 1.54 : 1)
    const w = h * (0.92 + 0.8 * rnd())
    const kind = [0xb0cf94, 0xc8ce9c, 0x87bdab, 0xbfcf8b, 0xbcd1d2][j % 5]
    h > 4 && z < 78 && b.put(trunk, 0x554637, x, y + 0.232 * h, z, 1, 0.773 * h, 1, [0, 0, 0.374 * (rnd() - 0.5)])
    for (let k = 0; k < 2; k++) {
      b.put(
        leaf,
        kind,
        x,
        y + 0.46 * h,
        z,
        w,
        0.941 * h,
        1,
        [0.42 * k - 0.12, 2.44 * j + 1.57 * k, 0.92 * rnd() - 0.46],
        foliage,
      )
    }
  }
  for (let j = 0; j < 1800; j++) {
    const x = (j % 2 ? -1 : 1) * (101 + 162 * rnd()),
      z = shore(x) + 3 + 66 * rnd()
    const ax = Math.abs(x)
    if (ax < 152 && z > -18 && z < 19) {
      continue
    }
    const track = Math.hypot(Math.max(0, ax - 148), z + 72) - 72
    if (track > -7.8 && track < 12.8) {
      continue
    }
    const y = landform(x, z),
      d = z - shore(x)
    const g = 0.64 * noise(0.113 * x, 0.12 * z) + 0.36 * noise(0.049 * x, 0.065 * z)
    if (y < -1.85 || g < 0.35) {
      continue
    }
    const inland = step(-12, 14, z) + step(224, 270, ax)
    const w = (0.88 + 2.6 * rnd()) * (1 + 0.76 * inland) * step(3, 11, d)
    const h = w * (0.25 + g ** 2 * 0.92 + 0.37 * inland)
    if (w < 0.3) {
      continue
    }
    const c = [0xbecd96, 0xd7d284, 0xb5cdac, 0x80a56e, 0xf4e5ac][j % 5]
    for (let k = 0; k < 2; k++) {
      b.put(leaf, c, x, y + 0.29 * h, z, w, 1.24 * h, 1, [0.45 * k, 1.44 * j + 1.57 * k, 0.3 * rnd()], foliage)
    }
  }
  for (const side of [-1, 1]) {
    let prev
    for (let i = 0; i < 54; i++) {
      const x = side * (69 + 2.12 * i)
      const z = Math.min(shore(x) + 8.1, -18.76)
      const y = landform(x, z)
      const clearance = Math.hypot(Math.max(0, Math.abs(x) - 148), z + 72) - 72
      if (i % 23 === 5 || i % 23 === 6 || clearance > -10 || y < -1.85) {
        prev = null
      } else {
        b.pole(x, y - 0.35, z, 1.32, 0.142, 0x645042)
        if (prev) {
          for (const h of [0.337, 0.76]) {
            b.bar(0x8f7b62, [prev.x, prev.y + h, prev.z], [x, y + h, z], 0.082, 0.08)
          }
        }
        prev = {
          x,
          y,
          z,
        }
      }
    }
  }
  for (let j = 0; j < 167; j++) {
    const x = (j % 2 ? -1 : 1) * (92 + 188 * rnd()),
      z = shore(x) + 6.73 * rnd() - 1
    if (noise(0.044 * x, 1) < 0.53 && Math.abs(x + 135) > 14) {
      continue
    }
    const w = 0.46 + 3.33 * rnd() ** 2
    for (let k = 0; k < 12; k++) {
      const r = w * (1 - k / 14),
        px = x + (rnd() - 0.5) * w * 2.49,
        pz = z + (rnd() - 0.5) * w * 2.93
      const y = Math.max(-3.57, landform(px, pz) - 0.27)
      Math.abs(Math.hypot(Math.max(0, Math.abs(px) - 148), pz + 72) - 72) < 8.6 ||
        b.put(
          rock,
          [0x665b50, 0x674f46, 0x8a7664, 0x574e4a][k % 4],
          px,
          y,
          pz,
          1.61 * r,
          0.68 * r,
          1.19 * r,
          [0.19 + 0.2 * rnd(), 0.32 + 0.69 * rnd(), 0.12 * rnd()],
          basalt,
        )
    }
  }
  for (let i = 0; i < 633; i++) {
    const x = 654 * rnd() - 327
    if (Math.abs(x) < 79 || noise(0.022 * x, 4) < 0.27) {
      continue
    }
    const z = shore(x) + 13.42 * (rnd() - 0.71)
    const w = 0.19 + 1.66 * rnd() ** 2
    b.put(
      rock,
      i % 4 ? 0x705c4b : 0x9b8267,
      x,
      -3.371,
      z,
      1.423 * w,
      0.813 * w,
      w,
      [0.45 * rnd(), x, 0.371 * rnd()],
      basalt,
    )
  }
}

export function sandbanks(group, geometries) {
  const sand = new T.Color(0xffefcb),
    green = new T.Color(0x608432),
    wet = new T.Color(0xd3b980)
  const c = new T.Color()
  for (const [i, geo] of geometries.entries()) {
    const verts = [],
      inks = [],
      faces = []
    for (let j = 0; j <= 16; j++) {
      for (let k = 0; k < 168; k++) {
        const a = (k * tau) / 168,
          r = j / 15
        const [x, z] = isletXY(geo, i, a, r)
        const fringe = Math.hypot((x - geo[0]) / geo[2], (z - geo[1]) / geo[3])
        const core = (1 - step(0.47, 0.834, fringe)) * (1 - step(0.583, 0.82, r)) * (3 === i ? 0.092 : 1)
        const wave = noise(0.27 * x, 0.32 * z) - 0.5
        const h =
          0.166 * wave * step(0.41, 0.85, r) -
          3.284 +
          (3 === i ? 0.7 : 1.38) * (1 - r * r) +
          core * (0.711 + 0.61 * noise(0.45 * x, 0.45 * z))
        verts.push(x, h, z)
        c.copy(sand)
          .lerp(green, core)
          .lerp(wet, step(0.713, 0.997, r - 0.103 * wave))
          .multiplyScalar(1 + 0.13 * wave)
        inks.push(c.r, c.g, c.b)
        if (j) {
          const p = 168 * j + k,
            q = 168 * j + ((k + 1) % 168)
          faces.push(p - 168, q - 168, p, p, q - 168, q)
        }
      }
    }
    group.add(terrainMesh(verts, inks, faces))
  }
}
