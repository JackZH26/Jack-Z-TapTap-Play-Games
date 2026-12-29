import * as T from './three.module.min.js'

import { gap } from './tide.js'

const world = new T.Scene(),
  camera = new T.OrthographicCamera(-5, 5, 8, -8, 0.1, 60)

camera.position.z = 20

const renderer = new T.WebGLRenderer({
  canvas: document.querySelector('#toy'),
  alpha: !0,
  antialias: !0,
})

const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos

world.add(new T.HemisphereLight(0xfff8ed, 0xf3a377, 1.7))

function light(c, x, y, z, k) {
  const sun = new T.DirectionalLight(c, k)
  sun.position.set(x, y, z)
  world.add(sun)
}

light(0xffefd0, -4, 6, 6, 2.15)

light(0x87f9ff, 4, 2, -1, 2.3)

const varnish = new T.MeshPhongMaterial({
  vertexColors: !0,
  shininess: 38,
  specular: 0x443333,
})

let vertices = [],
  normals = [],
  colors = []

function add(geo, c, x, y, z, angle = 0) {
  geo.rotateZ(angle)
  geo.translate(x, y, z)
  const a = geo.index ? geo.toNonIndexed() : geo,
    col = new T.Color(c)
  vertices.push(...a.attributes.position.array)
  normals.push(...a.attributes.normal.array)
  for (let i = 0; i < a.attributes.position.count; i++) {
    colors.push(col.r, col.g, col.b)
  }
  a.dispose()
  geo.dispose()
}

function part(parent, x = 0, y = 0, z = 0) {
  const geo = new T.BufferGeometry()
  for (const [name, data] of [
    ['position', vertices],
    ['normal', normals],
    ['color', colors],
  ]) {
    geo.setAttribute(name, new T.Float32BufferAttribute(data, 3))
  }
  vertices = []
  colors = []
  normals = []
  const mesh = new T.Mesh(geo, varnish)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

function bulb(c, x, y, z, a, b = a, d = b, r = 0) {
  add(new T.SphereGeometry(1, a > 0.29 ? 28 : 12, a > 0.29 ? 18 : 9).scale(a, b, d), c, x, y, z, r)
}

function arc(c, x, y, z, r, t, start, end, angle = 0) {
  add(new T.TorusGeometry(r, t, 9, 22, end - start), c, x, y, z, start + angle)
}

const red = 0xec3222,
  cream = 0xffe4a1,
  ink = 0x260e26

const crab = new T.Group(),
  legs = [],
  eyes = [],
  claws = [],
  tips = []

world.add(crab)

bulb(0xa52123, 0, -0.14, 0, 1.07, 0.72, 0.56)

bulb(16736303, 0, 0, 0.1, 1.14, 0.78, 0.64)

bulb(cream, 0, -0.35, 0.39, 0.78, 0.36, 0.26)

for (let s of [-1, 1]) {
  bulb(0xff8665, 0.65 * s, -0.1, 0.59, 0.17, 0.095, 0.05)
  for (let i = 0; i < 3; i++) {
    bulb(cream, s * (0.73 + 0.1 * i), 0.29 - 0.12 * i, 0.53 - 0.06 * i, 0.062 - 0.01 * i)
  }
}

const body = part(crab, 0, -1.52)

arc(ink, 0, -0.15, 0.71, 0.19, 0.029, 1.11 * pi, 1.89 * pi)

const smile = part(body)

for (const s of [-1, 1]) {
  bulb(0xba2021, 0, 0.21, 0.1, 0.193, 0.39, 0.2)
  bulb(red, 0, 0.47, 0.21, 0.34, 0.36, 0.35)
  bulb(0xfff5d5, 0, 0.49, 0.31, 0.309, 0.332, 0.292)
  bulb(ink, 0.035 * -s, 0.53, 0.53, 0.187, 0.234, 0.113)
  bulb(0xffffff, 0.035 * -s - 0.06, 0.62, 0.64, 0.065)
  bulb(0xf2d7ac, 0.025, 0.475, 0.64, 0.028)
  eyes.push(part(body, 0.45 * s, 0.17, 0.34))
  for (let j = 0; j < 3; j++) {
    bulb(red, 0.34 * s, 0, 0, 0.48, 0.13, 0.13, 0.18 * s)
    bulb(16736303, 0.84 * s, -0.115, 0, 0.145, 0.32, 0.128, 0.65 * s)
    bulb(cream, 0.98 * s, -0.33, 0, 0.07, 0.14, 0.07, 0.55 * s)
    legs.push(part(crab, 0.86 * s, -1.55 - 0.27 * j, -0.18))
  }
  bulb(red, 0.32 * -s, -0.91, -0.1, 0.47, 0.205, 0.19, 0.56 * s)
  bulb(16736303, 0.08 * -s, -0.69, 0, 0.19, 0.345, 0.23, 0.12 * s)
  bulb(red, 0.04 * s, -0.34, 0.13, 0.54, 0.378, 0.33, 0.12 * s)
  bulb(16736303, 0.04 * s, -0.29, 0.19, 0.51, 0.337, 0.31, 0.12 * s)
  bulb(red, 0.443 * s, 0.092, 0.17, 0.262, 0.484, 0.25, -0.09 * s)
  bulb(cream, 0.33 * s, 0.465, 0.2, 0.135, 0.26, 0.154, 0.66 * s)
  for (let i = 0; i < 3; i++) {
    bulb(cream, s * (0.2 + 0.092 * i), 0.064 * i - 0.36, 0.47 - 0.03 * i, 0.042)
  }
  const claw = part(crab, s * gap, 0, 0.19)
  claws.push(claw)
  bulb(0xdf2620, 0, 0.21, 0, 0.194, 0.354, 0.207, 0.22 * s)
  bulb(cream, 0.113 * s, 0.49, 0.01, 0.115, 0.19, 0.135, 0.66 * -s)
  tips.push(part(claw, 0.34 * -s, -0.244, 0.21))
}

const starGeo = new T.BufferGeometry(),
  pos = [],
  idx = []

for (let j = 0; j <= 18; j++) {
  for (let i = 0; i < 100; i++) {
    const u = (j * pi) / 18,
      a = (i * pi) / 50,
      r = sin(u) * (0.38 + 0.34 * (0.5 * (1 + sin(5 * a))) ** 1.55)
    pos.push(r * cos(a), r * sin(a), 0.265 * cos(u))
    const k = 100 * j + i,
      n = 100 * j + ((i + 1) % 100)
    j < 18 && idx.push(k, k + 100, n, n, k + 100, n + 100)
  }
}

starGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))

starGeo.setIndex(idx)

starGeo.computeVertexNormals()

add(starGeo, 0xffac09, 0, 0, 0)

for (let j = 0; j < 5; j++) {
  let a = pi / 2 + j * pi * 0.4
  for (let i = 0; i < 3; i++) {
    bulb(0xffed65, (0.27 + 0.135 * i) * cos(a), (0.27 + 0.135 * i) * sin(a), 0.25 - 0.036 * i, 0.054 - 0.009 * i)
  }
}

bulb(0xffed79, 0, 0, 0.26, 0.168, 0.168, 0.087)

const star = part(world)

bulb(0x441068, 0, 0, 0, 0.5)

for (let i = 0; i < 12; i++) {
  let a = (i * pi) / 6
  add(new T.ConeGeometry(0.14, 0.46, 10), 0x470973, 0.556 * cos(a), 0.556 * sin(a), 0, a - pi / 2)
  bulb(0xe35ccc, 0.398 * cos(a), 0.398 * sin(a), 0.29, 0.064)
}

for (let s of [-1, 1]) {
  bulb(0xff6697, 0.16 * s, 0.06, 0.46, 0.145, 0.1, 0.06, 0.52 * s)
  bulb(ink, 0.138 * s, 0.068, 0.512, 0.05, 0.063, 0.037)
}

arc(ink, 0, -0.23, 0.47, 0.124, 0.027, 0.24, pi - 0.24)

const bad = [part(world)]

for (let j = 1; j < 3; j++) {
  let m = bad[0].clone()
  world.add(m)
  bad.push(m)
}

export function layout(w, h, x, y, k) {
  renderer.setDrawingBufferSize(w, h, Math.min(2, devicePixelRatio, Math.sqrt(1250000 / (w * h))))
  Object.assign(camera, {
    left: -x / k,
    right: (w - x) / k,
    top: y / k,
    bottom: (y - h) / k,
  })
  camera.updateProjectionMatrix()
}

export function render(q, t, y, shift) {
  const f = Math.sin((pi * q.flash) / 0.48),
    hurt = q.hit && !q.hit.ok ? f : 0
  crab.position.set(q.x, -3.35, 0)
  body.position.y = 0.045 * sin(4 * t) - 1.52 - 0.13 * hurt
  body.rotation.z = 0.034 * sin(5 * t) + 0.11 * hurt
  smile.rotation.z = (q.over && !q.hp) || hurt > 0.3 ? pi : 0
  smile.position.y = smile.rotation.z ? -0.51 : 0
  legs.forEach(
    (leg, i) =>
      (leg.rotation.z = (i > 2 ? 1 : -1) * (0.14 - (i % 3) * 0.29 + 0.19 * sin(9 * t + 3 * i + 5 * q.x))),
  )
  eyes.forEach((eye, i) => {
    eye.scale.y = 1 - 0.69 * Math.max(hurt, Math.max(0, Math.cos(2.25 * t)) ** 100)
    eye.rotation.z = 0.18 * Math.tanh(q.x - q.star)
  })
  claws.forEach((c, i) => {
    const s = i ? 1 : -1,
      snap = q.hit?.side === s ? f : 0
    c.rotation.z = s * (0.042 * sin(4 * t) - 0.14 * snap)
    tips[i].rotation.z = s * (0.23 - 1.15 * snap)
    c.position.y = 0.04 * sin(4 * t) + 0.17 * snap
  })
  star.visible = !q.over
  star.position.set(q.star + shift, y, 1)
  star.rotation.set(0.26 * sin(4 * t), 0.25 * cos(3 * t), 1.67 * t)
  bad.forEach((m, i) => {
    m.visible = !q.over && i < q.spikes.length
    if (m.visible) {
      m.position.set(q.spikes[i] + shift, y, 1)
      m.rotation.z = 0.19 * sin(4 * t + i)
    }
  })
  renderer.render(world, camera)
}
