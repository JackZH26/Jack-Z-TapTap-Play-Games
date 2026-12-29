import * as T from './three.module.min.js'

import { x, z } from './logic.js'

const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos

const coats = [0xff6825, 0x4952db],
  trims = [0xbe2634, 0x153498]

const clay = new T.MeshStandardMaterial({
  vertexColors: !0,
  roughness: 0.74,
})

const pearl = new T.SphereGeometry(1, 14, 10),
  slab = new T.BoxGeometry(1, 1, 1)

const disc = new T.CylinderGeometry(1, 1, 1, 24)

const fir = new T.ConeGeometry(1, 1, 9),
  ear = new T.ConeGeometry(1, 1, 5)

const jewel = new T.OctahedronGeometry(1)

const contour = new T.Shape()

contour.moveTo(-0.38, -0.45)

for (let j = 0; j < 4; j++) {
  const a = ((j - 1) * pi) / 2,
    b = (j * pi) / 2
  contour.absarc(0 === j || 1 === j ? 0.38 : -0.38, j < 1 || j > 2 ? -0.38 : 0.38, 0.07, a, b, !1)
}

contour.closePath()

const cap = new T.ExtrudeGeometry(contour, {
  depth: 0.035,
  curveSegments: 3,
  bevelSegments: 2,
  bevelThickness: 0.031,
  bevelSize: 0.032,
})

const rim = new T.TorusGeometry(1, 0.073, 6, 32)

function batch(build) {
  const pos = [],
    norm = [],
    rgb = [],
    indices = [],
    v = new T.Vector3(),
    c = new T.Color()
  build(function add(shape, color, a, b, d, w, h = w, l = w, rx = 0, ry = 0, rz = 0) {
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))
    m.scale(new T.Vector3(w, h, l)).setPosition(a, b, d)
    const n = new T.Matrix3().getNormalMatrix(m),
      offset = pos.length / 3
    c.set(color)
    const { position, normal } = shape.attributes
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(m)
      pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(normal, i).applyNormalMatrix(n)
      norm.push(v.x, v.y, v.z)
      rgb.push(c.r, c.g, c.b)
    }
    const idx = shape.index
    for (let i = 0; i < (idx?.count ?? position.count); i++) {
      indices.push(offset + (idx ? idx.getX(i) : i))
    }
  })
  const g = new T.BufferGeometry()
  for (const [k, data] of [
    ['position', pos],
    ['normal', norm],
    ['color', rgb],
  ]) {
    g.setAttribute(k, new T.Float32BufferAttribute(data, 3))
  }
  g.setIndex(indices)
  return new T.Mesh(g, clay)
}

function fox(i) {
  const body = new T.Group(),
    face = new T.Group(),
    s = i ? -1 : 1
  const fur = coats[i],
    dark = trims[i],
    milk = 0xfff3db
  const tail = batch((add) => {
    add(pearl, fur, -0.12 * s, 0.08, -0.13, 0.136, 0.13, 0.26, 0.5, 0.77 * s)
    add(pearl, milk, -0.26 * s, 0.19, -0.257, 0.1, 0.1, 0.15, 0.56, 0.79 * s)
    add(ear, milk, -0.338 * s, 0.268, -0.336, 0.094, 0.18, 0.09, -0.72, 0, 0.68 * s)
  })
  tail.position.set(-0.11 * s, 0.15, -0.11)
  const coat = batch((add) => {
    add(pearl, fur, 0, 0.24, 0, 0.236, 0.23, 0.27)
    add(pearl, milk, 0, 0.23, 0.149, 0.162, 0.17, 0.13)
    for (const k of [-1, 1]) {
      add(pearl, 1581374, 0.13 * k, 0.077, 0.16, 0.08, 0.073, 0.106)
      add(pearl, dark, 0.16 * k, 0.09, -0.12, 0.09, 0.076, 0.108)
    }
    add(pearl, i ? 0x16d8d8 : 0xeb1441, 0, 0.34, 0.04, 0.267, 0.091, 0.264)
    add(slab, i ? 0x11bedd : 0xc81c39, 0.215 * s, 0.26, 0.21, 0.12, 0.27, 0.065, -0.33, 0, 0.46 * s)
    add(pearl, 0xffcc39, 0, 0.306, 0.306, 0.06)
  })
  const head = batch((add) => {
    add(pearl, fur, 0, 0, 0, 0.33, 0.28, 0.27)
    for (const k of [-1, 1]) {
      add(ear, dark, 0.231 * k, 0.213, -0.042, 0.17, 0.39, 0.139, 0, 0.62, 0.38 * -k)
      add(ear, 0xff9c8d, 0.238 * k, 0.209, 0.024, 0.109, 0.261, 0.104, 0, 0.62, 0.38 * -k)
      add(pearl, milk, 0.161 * k, -0.088, 0.103, 0.176, 0.112, 0.147, 0, 0, 0.37 * k)
      add(pearl, 1581374, 0.143 * k, 0.008, 0.233, 0.037, 0.057, 0.032)
      add(pearl, 16121087, 0.143 * k - 0.008, 0.029, 0.259, 0.012)
      add(pearl, 0xff9387, 0.213 * k, -0.053, 0.229, 0.044, 0.02, 0.012)
    }
    add(pearl, milk, 0, -0.089, 0.206, 0.114, 0.088, 0.117)
    add(pearl, 1581374, 0, -0.052, 0.312, 0.054, 0.037, 0.033)
    add(jewel, 0xffedaf, 0, 0.12, 0.244, 0.037, 0.063, 0.018, -0.47)
  })
  face.add(head)
  face.position.set(0, 0.55, 0.052)
  body.add(tail, coat, face)
  return {
    body,
    face,
    tail,
  }
}

function pine(add, a, b, h) {
  add(disc, 0x7ca6cd, a, 0.012, b, 0.44, 0.016, 0.37)
  add(disc, 0x69374a, a, 0.19, b, 0.122, 0.38, 0.122)
  for (let j = 0; j < 3; j++) {
    const r = 0.413 - 0.079 * j,
      y = 0.359 + 0.177 * j * h
    add(fir, [0x104259, 0x087070, 0x0ba38f][j], a, y, b, r, 0.448 * h, r, 0, 0.7 * j)
    add(fir, 0xc1e9ff, a, y + 0.098, b, 0.88 * r, 0.393 * h, 0.88 * r, 0, 0.7 * j)
  }
  for (let j = 0; j < 6; j++) {
    add(jewel, j % 2 ? 0xffb02d : 0xff4758, a + 0.32 * cos(j), 0.27 + 0.04 * j, b + 0.32 * sin(j), 0.056)
  }
}

function terrain(m) {
  return batch((add) => {
    for (let n = 0; n < 25; n++) {
      const a = x(n) - 2,
        b = z(n) - 2,
        hole = m.ice.includes(n)
      add(slab, 0x25779c, a, -0.36, b, 0.995, 0.41, 0.995)
      add(slab, 0x69c9e1, a, -0.2, b, 1, 0.18, 1)
      if (2 === b) {
        for (let k = -2; k <= 2; k++) {
          add(
            jewel,
            k % 2 ? 0x84e0f4 : 0x52b7dc,
            a + 0.19 * k,
            -0.36,
            b + 0.482,
            0.125,
            0.2 + 0.12 * cos(43 * k + n),
            0.07,
          )
        }
      }
      if (hole) {
        add(slab, 0x14223f, a, -0.082, b, 0.986, 0.066, 0.986)
        for (let j = 0; j < 8; j++) {
          const u = (j * pi) / 4,
            r = 0.39
          add(ear, 0xff3645, a + r * cos(u), 0.013, b + r * sin(u), 0.092, 0.184, 0.095, 0, j, 0.25)
        }
        for (const k of [-1, 1]) {
          add(slab, 0xff5260, a, -0.024, b, 0.55, 0.02, 0.102, 0, 0.79 * k)
        }
        continue
      }
      add(slab, 0x8abcdf, a, -0.097, b, 0.978, 0.154, 0.978)
      add(cap, n % 2 ? 0xd9eaff : 0xc7e3fe, a, -0.063, b, 1, 1, 1, -pi / 2)
      for (let j = 0; j < 3; j++) {
        add(jewel, 0xffffff, a - 0.37 + 0.09 * j, 0.009, b + 0.26 + 0.086 * cos(n + j), 0.03, 0.012, 0.021)
      }
      m.pines.includes(n) && pine(add, a, b, 0.86 + 0.09 * sin(n))
      const i = m.goal.indexOf(n)
      if (!(i < 0)) {
        add(disc, trims[i], a, 0.039, b, 0.461, 0.07, 0.461)
        add(disc, coats[i], a, 0.078, b, 0.428, 0.046, 0.428)
        add(rim, 0xffde75, a, 0.108, b, 0.373, 0.373, 0.373, pi / 2)
        for (const k of [-1, 1]) {
          add(ear, coats[i], a + 0.25 * k, 0.199, b - 0.287, 0.124, 0.258, 0.124, 0, 0, 0.24 * -k)
          add(jewel, 0xffda40, a + 0.251 * k, 0.332, b - 0.287, 0.057)
        }
        add(jewel, 0xffffc2, a, 0.131, b, 0.125, 0.056, 0.27)
        add(jewel, 0xffffc2, a, 0.131, b, 0.25, 0.056, 0.117)
      }
    }
  })
}

export function stage(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: !0,
    antialias: !0,
    powerPreference: 'low-power',
  })
  const world = new T.Scene(),
    cam = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 80)
  cam.position.set(0, 16, 12)
  cam.lookAt(0, 0, 0)
  const key = new T.DirectionalLight(0xffefd9, 1.84)
  key.position.set(-4, 8, 4)
  const back = new T.DirectionalLight(0x9aefff, 0.82)
  back.position.set(2, 5, -5)
  world.add(key, back, new T.HemisphereLight(0xfffaff, 0xb6c9ff, 1.39))
  const actors = [fox(0), fox(1)]
  const shades = actors.map((a) => {
    const shadow = new T.Mesh(
      disc,
      new T.MeshBasicMaterial({
        color: 0x23376a,
        transparent: !0,
        opacity: 0.28,
      }),
    )
    world.add(a.body, shadow)
    return shadow
  })
  let field, lastMap
  return {
    resize(size, dpr) {
      renderer.setSize(Math.round(size * dpr), Math.round(size * dpr), !1)
    },
    draw(m, from, to, t, clock, loss) {
      if (lastMap !== m) {
        if (field) {
          world.remove(field)
          field.geometry.dispose()
        }
        lastMap = m
        field = terrain(m)
        world.add(field)
      }
      actors.forEach(({ body, face, tail }, i) => {
        const k = i ? -1 : 1,
          go = from[i] !== to[i],
          a = Math.min(1, 1.28 * t),
          e = a * a * (3 - 2 * a)
        const jump = sin(pi * a),
          squash = sin(pi * Math.max(0, (t - 0.78) / 0.22))
        const u = from[i],
          v = to[i],
          dx = x(v) - x(u),
          dz = z(v) - z(u)
        const px = x(u) - 2 + dx * e,
          pz = z(u) - 2 + dz * e
        const fall = loss && m.ice.includes(v) ? Math.max(0, (t - 0.65) / 0.35) : 0
        const y = m.goal.includes(v) ? 0.16 : 0
        body.position.set(
          px,
          y * e + (m.goal.includes(u) ? 0.16 : 0) * (1 - e) + jump * (go ? 0.38 : 0.06) - 0.22 * fall,
          pz,
        )
        body.scale.setScalar(1 - 0.96 * fall)
        body.scale.y *= 1 + 0.055 * jump - 0.095 * squash
        body.rotation.set(
          -0.08 * jump * dz,
          0.124 * k + 0.68 * dx * jump,
          0.25 * -dx * jump + (go ? 0 : 0.15 * jump),
        )
        face.rotation.set(0.034 * sin(2 * clock + i) - 0.69 + 0.17 * jump, 0, 0.052 * k * sin(2.2 * clock + i))
        tail.rotation.x = 0.19 * sin(4 * clock + i) + 0.55 * jump
        tail.rotation.y = 0.21 * cos(3 * clock + i)
        shades[i].position.set(px + 0.042, y + 0.023, pz + 0.018)
        shades[i].scale.set(0.34 - 0.06 * jump, 0.015, 0.275)
        shades[i].visible = !fall
      })
      renderer.render(world, cam)
    },
  }
}
