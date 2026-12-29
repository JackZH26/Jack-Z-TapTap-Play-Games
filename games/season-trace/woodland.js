import { outcrop } from './rocks.js'

import { buildings } from './lodges.js'

import * as T from './vendor/three.module.js'

import { random } from './mountains.js'

const { sin, cos, PI } = Math

class Grove {
  constructor() {
    this.xyz = []
    this.uv = []
    this.tint = []
    this.index = []
  }
  vertex(x, y, z, u, v, col, l = 1) {
    this.xyz.push(x, y, z)
    this.uv.push(u, v)
    this.tint.push(col[0] * l, col[1] * l, col[2] * l)
  }
  quad(i, j) {
    this.index.push(i, i + 1, j, j, i + 1, j + 1)
  }
  spray(id, x, y, z, w, h, a, tilt, col, light = 1, base = 0.67) {
    const i = this.xyz.length / 3,
      dx = cos(a),
      dz = sin(a)
    const u = 0.25 * ((id % 4) + 0.5),
      v = 1 - 0.25 * (Math.floor(id / 4) + 0.5)
    for (let k = 0; k < 3; k++) {
      const t = 0.5 * k
      const reach = tilt * t
      for (let side of [-1, 1]) {
        const lateral = side * w * 0.5
        this.vertex(
          x + lateral * dx - dz * reach,
          y + h * t + Math.sin(t * PI) * h * 0.08,
          z + lateral * dz + dx * reach,
          u + 0.123 * side,
          v + 0.246 * (t - 0.5),
          col,
          light * (base + (1 - base) * t),
        )
      }
    }
    this.quad(i, i + 2)
    this.quad(i + 2, i + 4)
  }
  limb(x, y, z, X, Y, Z, r, R, lum) {
    const i = this.xyz.length / 3
    const axis = new T.Vector3(X - x, Y - y, Z - z)
    const L = axis.length()
    axis.normalize()
    const side = new T.Vector3(0, 0, 1).cross(axis).normalize()
    const tangent = new T.Vector3().crossVectors(axis, side)
    for (let j = 0; j <= 7; j++) {
      const a = (2 * PI * j) / 7
      const n = side.clone().multiplyScalar(cos(a)).addScaledVector(tangent, sin(a))
      const l = (0.75 - 0.25 * n.x + 0.19 * n.z) * lum
      const c = [1.1, 0.99, 0.88]
      this.vertex(x + r * n.x, y + r * n.y, z + r * n.z, j / 7, 0, c, 0.78 * l)
      this.vertex(X + R * n.x, Y + R * n.y, Z + R * n.z, j / 7, 0.68 * L, c, l)
      j && this.quad(i + 2 * j - 2, i + 2 * j)
    }
  }
  mesh(map, season, shadow = !1) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('tint', new T.Float32BufferAttribute(this.tint, 3))
    g.setIndex(this.index)
    const mist = [
      [0.78, 0.87, 0.95],
      [0.73, 0.85, 0.8],
      [0.56, 0.75, 0.77],
      [0.93, 0.73, 0.53],
    ][season]
    const m = new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: shadow,
      depthWrite: !shadow,
      uniforms: {
        atlas: {
          value: map,
        },
        mist: {
          value: new T.Vector3(...mist),
        },
        shade: {
          value: shadow,
        },
      },
      vertexShader:
        '\n        attribute vec3 tint;\n        varying vec3 dye;\n        varying float fog;\n        varying vec2 st;\n        void main() {\n          st=uv;\n          dye=tint;\n          fog=smoothstep(.0,7.6,-position.z)*.86;\n          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);\n        }',
      fragmentShader:
        '\n        uniform sampler2D atlas;\n        uniform vec3 mist;\n        uniform bool shade;\n        varying vec3 dye;\n        varying float fog;\n        varying vec2 st;\n        void main() {\n          vec4 t=texture2D(atlas,st);\n          if (shade) gl_FragColor=vec4(.075,.115,.17,t.a*dye.r);\n          else {\n            if(t.a<.32) discard;\n            t.rgb/=max(.68,pow(t.a,.45));\n            vec3 base=t.rgb*dye;\n            float lum=dot(base,vec3(.226,.66,.114));\n            base=mix(vec3(lum),base,.89);\n            base*=.852+.202*fract(st.y*4.);\n            float needles=1.-smoothstep(.32,.92,t.a);\n            base+=vec3(.127,.098,.045)*needles;\n            gl_FragColor=vec4(mix(base,mist,fog),1.);\n          }\n        }',
    })
    m.forceSinglePass = !0
    return new T.Mesh(g, m)
  }
}

export function woodland(maps, cfg) {
  const { season: s, site, span, depth, water, boardwalk, walk } = cfg
  const r = random(1353 + 221 * site)
  const branch = new Grove(),
    plants = new Grove(),
    shade = new Grove()
  const neutral = [1, 1, 1]
  const snow = 0 === s
  const green = [0.77, 0.95, 0.79]
  const autumn = [1.04, 0.86, 0.59]
  const warm = [1.12, 1, 0.86]
  const fade = snow ? [0.86, 0.97, 1.05] : 3 === s ? warm : neutral
  function shadow(x, z, w, h, alpha, id = 15, a = 0) {
    shade.spray(id, x, 0.018, z, w, 0, a, h, [alpha, 0, 0], 1, 1)
  }
  for (let row = 0; row < 3; row++) {
    for (let x = 2.1 * -span; x < 2.1 * span; x += 0.21 + 0.46 * r() + 0.14 * row) {
      const z = 1.72 * row - 6.04 + 0.76 * r()
      const h = 1.39 + 2.04 * r() + 0.64 * sin(0.93 * x + site) + 0.4 * sin(2.2 * x + row)
      const w = h * (0.39 + 0.53 * r())
      const pine = snow || r() < (3 === s ? 0.19 : 0.87)
      const id = pine ? (snow ? 10 : 11) : 3 === s ? (r() < 0.7 ? 2 : 14) : 1 === s ? 4 : 3
      plants.spray(
        id,
        x,
        -1.2,
        z,
        (r() < 0.5 ? -1 : 1) * w,
        h + 1.1,
        0.32 * sin(29 * x + site),
        0.28 * h * sin(8.62 * x + row),
        fade,
        0.71 + 0.47 * r(),
        0.68,
      )
    }
  }
  const ridge = random(547 + site)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 122; i++) {
      const z = ridge() * (0.9 * depth + 8) - 8
      const x = side * (1.26 * span + 2.9 + 8.5 * ridge())
      const h = 1.86 + 3.6 * ridge()
      const species = snow ? 10 : 3 === s && ridge() > 0.42 ? 14 : 11
      plants.spray(
        species,
        x,
        -0.18,
        z,
        0.51 * h,
        h,
        0.34 - 0.69 * ridge(),
        0.07 * h,
        fade,
        0.66 + 0.36 * ridge(),
        0.79,
      )
    }
  }
  function conifer(x, z, h) {
    const w = h * (0.2 + 0.098 * r())
    const start = 0.095 + 0.11 * r()
    const lean = (r() - 0.5) * h * 0.08
    branch.limb(x, -0.2, z, x + lean, 0.97 * h, z, 0.022 * h, 0.003 * h, 0.87)
    const count = 64 + Math.floor(4 * h)
    for (let j = 0; j < count; j++) {
      const p = j / count
      const t = start + (1 - start) * p
      const a = 2.4 * j + 0.54 * r()
      const length = w * (1 - 0.91 * p) * (0.64 + 0.49 * r())
      const rise = length * (0.53 * p - 0.35 + 0.27 * r())
      const X = x + lean * t,
        Z = z,
        Y = h * t
      const light = (1.01 + 0.048 * sin(a) + 0.1 * cos(a) + 0.2 * r()) * (0.84 + 0.25 * p)
      plants.spray(
        snow ? 0 : 1,
        X,
        Y,
        Z,
        length * (0.71 + 0.52 * r()),
        rise,
        a,
        length,
        fade,
        light * (snow ? 1.15 : 1),
        snow ? 0.84 : 0.67,
      )
      j % 3 !== 0 &&
        plants.spray(
          snow ? 0 : 1,
          X,
          Y,
          Z,
          0.58 * length,
          rise + 0.57 * length,
          a + 0.1,
          0.85 * length,
          fade,
          light * (snow ? 1.16 : 1),
          0.83,
        )
    }
    plants.spray(snow ? 0 : 1, x + lean, 0.91 * h, z, 0.083 * h, 0.137 * h, 0, 0, fade)
    shadow(x, z - 0.53, 0.62 * h, 0.87 * h, 0.23, 10, -1.03)
  }
  function maple(x, z, h) {
    const bloom = 1 === s && r() < 0.65
    const lean = (r() - 0.5) * h * 0.26
    const t = 0.37 * h,
      foot = 0.032 * h
    branch.limb(x, -0.14, z, x + 0.5 * lean, t, z, foot, 0.61 * foot, 1.12)
    const orange = r() < 0.34
    for (let j = 0; j < 11; j++) {
      const a = 2.4 * j + 0.59 * r(),
        radius = h * (0.12 + 0.22 * r()) * (1 - j / 13)
      const X = x + lean + cos(a) * radius,
        Z = z + sin(a) * radius,
        Y = t + h * (0.16 + 0.17 * r() + (0.19 * j) / 11)
      const u = x + 0.5 * lean + 0.48 * (X - x),
        v = 0.45 * (Y - t) + t,
        w = z + 0.66 * (Z - z)
      branch.limb(x + 0.5 * lean, t - 0.034, z, u, v, w, 0.44 * foot, 0.28 * foot, 1.23)
      branch.limb(u, v, w, X, Y, Z, 0.29 * foot, 0.05 * foot, 1.32)
      for (let m = 0; m < 9; m++) {
        const b = 2.4 * m + a,
          R = h * (0.048 + 0.13 * r())
        const P = X + cos(b) * R,
          Q = Z + sin(b) * R
        const id = 3 === s ? (orange || r() < 0.09 ? 14 : 2) : bloom ? 4 : 3
        const bright = (0.7 + 0.34 * r() - 0.09 * cos(b) + (0.08 * j) / 11) * (3 === s ? 1.02 : 1)
        const col =
          3 === s ? (orange ? warm : [1.04, 0.81, 0.69]) : bloom ? [1, 0.97, 1.02] : 2 === s ? green : neutral
        plants.spray(
          id,
          P,
          Y - 0.09 * h + 0.06 * r() * h,
          Q,
          h * (0.142 + 0.152 * r()),
          h * (0.14 + 0.16 * r()),
          b + 0.4,
          0.24 * (r() - 0.5) * h,
          col,
          bright,
          0.62,
        )
      }
    }
    shadow(x, z - 0.9, 0.88 * h, 0.85 * h, 0.31, 3, -1.03)
  }
  for (let i = 0; i < 2; i++) {
    for (let x = 2.2 * -span; x < 2.2 * span; x += 1.32 + 1.65 * r()) {
      const z = 1.46 * i - 4.7 + 0.38 * r()
      const h = 2.55 + 2.28 * r() + (Math.abs(x) / span > 0.64 ? 0.73 : -0.64)
      ;(Math.abs(x) < 0.12 * span && i > 0) ||
        Math.abs(x) > 1.5 * span ||
        (snow || r() < (2 === s ? 0.64 : 0.14) ? conifer(x, z, h) : maple(x, z, h))
    }
  }
  for (let side of [-1, 1]) {
    const x = side * (0.986 * span + 0.12 * r())
    snow || 2 === s
      ? conifer(x, water ? -0.25 : 1.3, 5.43 + 1.12 * r())
      : maple(x, water ? -0.2 : 1.13, 4.79 + 1.44 * r())
    for (let k = 0; k < 5; k++) {
      const tx = side * (span + 1.46 + 2.5 * r()),
        tz = (k + 0.17) * depth * 0.089
      snow || k % 3 === 0 ? conifer(tx, tz, 3.4 + 2.67 * r()) : maple(tx, tz, 3.2 + 1.9 * r())
    }
  }
  const samples = Math.floor(span * depth * 15)
  for (let i = 0; i < 74 * span; i++) {
    const x = (r() - 0.5) * span * 3.5
    const z = water ? -0.18 - 0.91 * r() : 1.38 * r() - 0.95
    if (Math.abs(x / span - 0.48 * cfg.plan.side) < 0.209) {
      continue
    }
    const h = 0.15 + r() ** 1.95 * 0.67 + 0.076 * sin(2 * x)
    const id = snow ? 12 : 3 === s ? (r() < 0.69 ? 2 : 14) : 1 === s ? (r() < 0.3 ? 7 : 3) : r() < 0.52 ? 6 : 3
    plants.spray(id, x, -0.11, z, 1.74 * h, h, 0.5 - r(), 0.25 * h, fade, 0.73 + 0.49 * r())
  }
  for (let i = 0; i < samples; i++) {
    const x = (r() - 0.5) * span * 3,
      z = r() * depth * 0.8
    const d = z / depth,
      side = Math.abs(x) / span
    const center = 0.72 * sin(0.33 * z + site) + 0.21 * sin(0.8 * z + 0.41 * site)
    const dist = Math.abs(x - center) / span
    if (water && z < 2.3) {
      continue
    }
    const row = Math.max(0, Math.min(walk.last, Math.round((d - walk.start) / walk.step)))
    const lane = Math.abs(d - walk.start - walk.step * row) / walk.half
    const onPlanks =
      (boardwalk && lane < 1) || (d > 0.004 && d < 0.168 && Math.abs(x / span - 0.48 * cfg.plan.side) < 0.35)
    const verge = side > 0.914 || d > 0.476 || d < 0.045
    if (3 === s && r() < (onPlanks ? 0.15 : dist < 0.46 ? 0.39 : 0.76)) {
      const size = 0.124 + r() ** 2 * 0.36
      plants.spray(
        8,
        x,
        0.029 + 0.014 * r(),
        z,
        size,
        0.022,
        r() * PI * 2,
        1.5 * size,
        r() < 0.5 ? [1.24, 1.89, 1.45] : [1.18, 0.53, 0.68],
        0.57 + 0.65 * r(),
        1,
      )
    }
    if (onPlanks || (!verge && (lane < 0.74 || dist < 0.37 + 0.31 * r()))) {
      continue
    }
    const height = verge ? 0.24 + r() ** 1.4 * 0.67 : 0.119 + r() ** 1.5 * 0.27
    const col = snow ? neutral : 3 === s ? autumn : 2 === s ? green : warm
    const id = snow
      ? 12
      : 3 === s
        ? r() < 0.36
          ? 13
          : r() < 0.78
            ? 14
            : 2
        : 1 === s && r() < 0.42
          ? 7
          : r() < (verge ? 0.67 : 0.91)
            ? 5
            : 6
    if ((snow || 3 === s) && !verge) {
      continue
    }
    if (snow && r() < 0.65) {
      continue
    }
    const wildGrass = 5 === id && i % 3 !== 1
    const size = height * (0 === s ? 0.86 : wildGrass ? 1.32 : 1.06)
    const ground = (side > 1 ? 0.13 : 0.0) - (verge ? 0.135 : 0.255) * size
    for (let j = 0; j < (verge ? 3 : 1); j++) {
      plants.spray(
        wildGrass ? 9 : id,
        x,
        ground,
        z,
        size * (0.57 + 0.94 * r()),
        size * (0.77 + 0.83 * r()),
        2.07 * j + r(),
        size * (r() - 0.4),
        col,
        0.67 + 0.41 * r(),
        0.82,
      )
    }
    shadow(x, z - 0.65 * height, 1.68 * height, 1.41 * height, verge ? 0.37 : 0.16)
  }
  for (let k = 0; k < 104; k++) {
    const x = (k % 2 ? 1 : -1) * span * (0.42 + 0.66 * r()),
      z = depth * (0.526 + 0.12 * r())
    const h = (0.31 + 1.21 * r()) * (Math.abs(x) / span)
    const id = snow
      ? r() < 0.12
        ? 10
        : 12
      : 3 === s
        ? r() < 0.55
          ? 2
          : 14
        : 1 === s
          ? r() < 0.58
            ? 7
            : 4
          : 6
    plants.spray(id, x, 0, z, 1.19 * h, h, 0.5 - r(), 0.32 * h, fade, 0.67 + 0.47 * r())
  }
  return [
    outcrop(maps, cfg, shadow),
    buildings(maps, cfg, shadow),
    branch.mesh(maps['bark-pine'], s),
    plants.mesh(maps.flora, s),
    shade.mesh(maps.flora, s, !0),
  ]
}
