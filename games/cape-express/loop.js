import { warningSprite } from './warning.js'

import { renderScale } from './resolution.mjs'

import * as T from './three.module.min.js'

import { Batch, Excursion, path, lap, decal, tram } from './seaside.js'

import { SPAN, CROSSING, GAUGE, section, impact } from './route.mjs'

import { makeGuide } from './livery.js'

const circuit = 8 * SPAN

const scale = lap / circuit

const point = (s, lane, y = 0) => {
  const [x, z, a] = path(s * scale - 104),
    d = (lane - 1) * GAUGE
  return new T.Vector3(x + d * Math.sin(a), y, z + d * Math.cos(a))
}

function heading(s) {
  return path(s * scale - 104)[2]
}

function lay(b, c, s, t, lane, y, width, height, material) {
  const a = point(s, lane, y),
    end = point(t, lane, y)
  const v = end.clone().sub(a)
  b.b(c, ...a.addScaledVector(v, 0.5), v.length() + 0.04, height, width, [0, -Math.atan2(v.z, v.x), 0], material)
}

const steel = new T.MeshPhongMaterial({
  shininess: 48,
  specular: 0xffedc5,
})

const lamps = new T.MeshBasicMaterial()

const wood = [0x453333, 0x64483b, 0x584438, 0x493a38, 0x634633]

function viaduct(group) {
  const b = new Batch()
  for (let s = 0; s < circuit; s += 3) {
    const d = s + 1.5,
      [x, z, a] = path(d * scale - 104)
    const byTown = 0 === z && Math.abs(x) <= 148
    const crossing = byTown && Math.abs(x) < 4
    const span = 3 * scale
    for (let lane = 0; lane < 4; lane++) {
      const middle = point(d, lane, -0.318)
      b.b(byTown ? 0x675753 : 0xa59e92, ...middle, span + 0.48, 0.52, byTown ? 3.92 : 3.17, [0, a, 0])
      if (!crossing) {
        for (let i = 0; i < 3; i++) {
          const p = s + i + 0.5
          b.b(wood[(2 * p + lane) % 5], ...point(p, lane, 0.006), 0.264, 0.122, 2.71, [0, heading(p), 0])
        }
      }
      for (const side of [-1, 1]) {
        const at = lane + (0.68 * side) / GAUGE
        lay(b, 0x794634, s, s + 3, at, 0.096, 0.118, 0.142)
        lay(b, 0xeee1c1, s, s + 3, at, 0.185, 0.114, 0.048, steel)
      }
    }
    s % 72 === 69 && b.build(group)
    if (!crossing) {
      for (const edge of [-0.455, 3.455]) {
        lay(b, 0xb3a699, s, s + 3, edge, 0.63, 0.071, 0.073, steel)
        b.b(0x7b7167, ...point(d, edge, 0.12), 0.081, 1.06, 0.081, [0, a, 0])
      }
      if (!byTown && s % 12 === 0) {
        b.b(0x928874, ...point(d, 1.5, -0.81), 1.42, 0.72, 15.53, [0, a, 0])
        for (const lane of [0.4, 2.6]) {
          b.b(0x706d66, ...point(d, lane, -2.32), 1.29, 2.82, 1.51, [0, a, 0])
          b.b(0x544e4b, ...point(d, lane, -3.06), 1.52, 0.37, 1.82, [0, a, 0])
        }
      }
      if (s % 24 === 0) {
        for (const edge of [-0.54, 3.54]) {
          const side = edge < 0 ? 1 : -1
          const p = point(d, edge, 0)
          if (!(Math.abs(p.x) < 7 && p.z > -12)) {
            b.pole(p.x, -0.46, p.z, 5.91, 0.144, 0x7d7874)
            b.b(0x514947, ...point(d, edge + 0.14 * side, 5.11), 0.09, 0.09, 1.25, [0, a, 0])
            b.b(0xffe6ab, ...point(d, edge + 0.26 * side, 4.995), 0.31, 0.115, 0.53, [0, a, 0], lamps)
          }
        }
      }
    }
  }
  b.b(0xbc7926, 0, 0.031, 1.95, 8.31, 0.196, 15.68)
  for (const x of [-3.92, 3.92]) {
    b.b(0xffecc7, x, 0.141, 1.95, 0.12, 0.018, 15.62)
  }
  b.build(group)
}

function barrierBoard() {
  const g = new T.Group(),
    b = new Batch()
  for (let j = -4; j <= 4; j++) {
    b.b(j % 2 ? 0xffad18 : 0x241c26, 0, 0.41, 0.317 * j, 0.56, 0.65, 0.32, [0.15, 0, 0])
  }
  for (const z of [-0.97, 0.97]) {
    b.pole(0, 0.66, z, 1.3, 0.136, 0x473c38)
  }
  const y = 1.52
  b.b(0x371b29, 0, y, 0, 0.24, 2.31, 2.87)
  b.b(0xff372b, -0.137, y, 0, 0.055, 2.12, 2.66, null, lamps)
  for (const side of [-1, 1]) {
    b.b(0xfffcdd, -0.18, y, 0, 0.057, 1.96, 0.31, [0.785 * side, 0, 0], lamps)
  }
  b.build(g)
  return g
}

export class Ring extends Excursion {
  constructor(canvas, context) {
    super()
    this.r = new T.WebGLRenderer({
      canvas,
      context,
      antialias: !0,
      powerPreference: 'high-performance',
    })
    this.r.debug.onShaderError = (gl, program, vs, fs) => {
      throw new Error(
        gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || gl.getProgramInfoLog(program) || 'WebGL program',
      )
    }
    const dbg = context?.getExtension?.('WEBGL_debug_renderer_info')
    const sw = dbg && /swiftshader|llvmpipe/i.test(context.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
    this.maxQuality = this.quality = sw ? 0 : 2
    if (sw) {
      this.r.shadowMap.enabled = !1
      this.sun.shadow.mapSize.set(512, 512)
    }
    this.slow = 0
    this.fast = 0
    this.route = new T.Group()
    this.scene.add(this.route)
    viaduct(this.route)
    this.barrier = barrierBoard()
    this.danger = warningSprite(T, this.camera, this.cars[0], new T.Vector3(6.25, 3.9, 0))
    this.line = makeGuide((_, d, l, y) => point(d, l, y), 3.91 / scale)
    this.route.add(this.line, this.danger, this.barrier)
    const name = decal('急 行', '#6e1917', '#fff', 384, 80)
    const number = decal('8 2', '#57201c', '#fff', 224, 98)
    this.oncoming = [0, 1, 2].map((i) => {
      const c = tram(0 === i, 2 === i, name, number)
      c.traverse((m) => {
        if (!m.instanceColor) {
          return
        }
        const ink = new T.Color()
        for (let k = 0; k < m.count; k++) {
          m.getColorAt(k, ink)
          ink.g > 1.5 * ink.r && ink.g > ink.b && m.setColorAt(k, ink.setHex(0xaf3127))
        }
      })
      this.route.add(c)
      return c
    })
    this.wireMaterial = new T.MeshBasicMaterial({
      wireframe: !0,
      color: 0x8ccce4,
    })
  }
  async warm() {
    const r = this.r
    if (!r.getContext().getExtension('KHR_parallel_shader_compile')) {
      return
    }
    const previous = r.getRenderTarget()
    const shadows = r.shadowMap.enabled
    const target = new T.WebGLRenderTarget(1, 1)
    let ready
    try {
      0 !== this.maxQuality && (r.shadowMap.enabled = !0)
      r.setRenderTarget(target)
      ready = r.compileAsync(this.scene, this.camera)
    } finally {
      r.setRenderTarget(previous)
      r.shadowMap.enabled = shadows
      target.dispose()
    }
    let timeout
    try {
      await Promise.race([
        ready,
        new Promise((resolve) => {
          timeout = setTimeout(resolve, 1200)
        }),
      ])
    } finally {
      clearTimeout(timeout)
    }
  }
  resize(safe = {}) {
    this.safe = safe
    const ratio = renderScale(innerWidth, innerHeight, devicePixelRatio, this.quality)
    this.r.setDrawingBufferSize(innerWidth, innerHeight, ratio)
  }
  adapt(dt) {
    const slow = dt > (2 === this.quality ? 0.03 : 0.049)
    this.slow = Math.max(0, this.slow + (slow ? 1 : -1) * Math.min(0.12, dt))
    this.fast = dt < 0.019 ? this.fast + dt : 0
    if (this.quality > this.maxQuality) {
      this.quality = this.maxQuality
    } else if (this.quality > 0 && this.slow > 1.2) {
      this.quality--
    } else {
      if (!(this.quality < this.maxQuality && this.fast > 14)) {
        return
      }
      this.quality++
    }
    this.slow = this.fast = 0
    this.resize(this.safe)
  }
  setWire(flag) {
    this.wire = flag
    this.scene.overrideMaterial = flag ? this.wireMaterial : null
  }
  ride(t, still) {
    this.route.visible = !1
    super.render(this.r, t, still)
  }
  render(seed, s, laneAt, order, t, view, bank) {
    this.ocean.visible = this.route.visible = !0
    const idx = Math.floor(s / SPAN),
      sec = section(seed, idx),
      base = idx * SPAN
    const { local, from, to } = order
    const place = (obj, d, lane, y, rot = 0) => {
      obj.position.copy(point(d, lane, y))
      obj.rotation.y = heading(d) + rot
    }
    const at = (d) => point(d, laneAt(d), 0.083)
    this.cars.forEach((car, i) => {
      car.visible = 2 !== i
      if (!car.visible) {
        return
      }
      const d = s - 9.8 * Math.min(i, 2)
      const dir = at(d + 3).sub(at(d - 3))
      car.position.copy(at(d))
      const hit = order.crash && impact(order.crash, i)
      car.rotation.set(hit?.roll ?? 0, -Math.atan2(dir.z, dir.x) - (hit?.yaw ?? 0), 0, 'YXZ')
      if (hit) {
        const a = heading(d)
        car.position.x += Math.sin(a) * hit.shove
        car.position.z += Math.cos(a) * hit.shove
        car.position.y += hit.lift
      }
      car.scale.set(0.625, 0.827, 0.918)
    })
    this.oncoming.forEach((car, i) => {
      car.visible = sec.train
      if (car.visible) {
        place(car, base + 2 * sec.barrier - (s - base) + 9.8 * i, sec.blocked, 0.083, Math.PI)
        car.scale.set(0.625, 0.827, 0.918)
      }
    })
    this.barrier.visible = !sec.train
    place(this.barrier, base + sec.barrier, sec.blocked, 0.23)
    this.line.updatePath(seed, order, t)
    const cam = this.camera,
      aspect = innerWidth / innerHeight,
      narrow = aspect < 0.75
    cam.fov = narrow ? 64 : 53
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      ((this.safe.right || 0) - (this.safe.left || 0)) / 2,
      0,
      innerWidth,
      innerHeight,
    )
    this.danger.update(order.warning)
    const rear = point(s - 18, laneAt(s - 18), 0)
    const aim = point(s + 12, 0.72 * laneAt(s) + 0.28, 0)
    const axis = rear.clone().sub(aim).normalize()
    cam.position.copy(rear).addScaledVector(axis, narrow ? 24.5 : 25)
    cam.position.y = narrow ? 14.5 : 10.6
    cam.lookAt(aim)
    bank &&
      null != order.changedAt &&
      local < order.changedAt + CROSSING &&
      cam.rotateZ(0.026 * -(to - from) * Math.sin((Math.PI * (local - order.changedAt)) / CROSSING))
    if ('side' === view) {
      const [x, z, a] = path(s * scale - 104)
      const side = 0 === z ? -1 : 1
      cam.position.set(
        x - 22 * Math.cos(a) + 19 * side * Math.sin(a),
        7.8,
        z + 22 * Math.sin(a) + 19 * side * Math.cos(a),
      )
      cam.lookAt(point(s - 8, laneAt(s - 8), 1.7))
    }
    this.present(this.r, t, !0)
  }
}
