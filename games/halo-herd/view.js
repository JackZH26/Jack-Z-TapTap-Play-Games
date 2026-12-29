import * as T from './three.module.min.js'

import { sculpt } from './sculpt.js'

import { dragon } from './dragon.js'

import { batch, texture, shadows, decals, island } from './island.js'

import { clamp, radius, dist, mass, canEat } from './world.js'

const TAU = 2 * Math.PI

const angle = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

function ringMap(i) {
  return texture(256, (c) => {
    c.translate(128, 128)
    const col = ['#27eaff', '#69ff89', '#ff3741', '#fff7cb', '#ffe269'][i]
    c.lineWidth = 6
    c.strokeStyle = col
    c.shadowColor = col
    c.shadowBlur = 10
    const arc = (r) => {
      c.beginPath()
      c.arc(0, 0, r, 0, TAU)
      c.stroke()
    }
    3 === i && c.setLineDash([16, 10])
    arc(115)
    arc(115)
    c.strokeStyle = 'white'
    c.lineWidth = 2.8
    arc(115)
    if (0 === i) {
      c.lineWidth = 2
      arc(108)
    }
    if (2 === i) {
      for (let j = 0; j < 4; j++) {
        c.rotate(Math.PI / 2)
        c.beginPath()
        c.moveTo(113, -11)
        c.lineTo(93, 0)
        c.lineTo(113, 11)
        c.fillStyle = col
        c.fill()
        c.stroke()
      }
    }
  })
}

import { pose } from './motion.js'

export { pose }

function makeBeacon() {
  const root = new T.Group()
  root.visible = !1
  const rays = texture(256, (c, n) => {
    const glow = c.createLinearGradient(0, n, 0, 0)
    glow.addColorStop(0, '#fffba9d9')
    glow.addColorStop(0.13, '#baffd054')
    glow.addColorStop(0.39, '#8afdf13c')
    glow.addColorStop(0.78, '#d8ffbc7d')
    glow.addColorStop(1, '#fffff300')
    c.fillStyle = glow
    c.fillRect(0, 0, n, n)
    for (const x of [11, 17, 61, 110, 125, 132, 162, 182, 221, 238]) {
      const ray = c.createLinearGradient(0, n, 0, x % 45)
      ray.addColorStop(0, '#fffed2b0')
      ray.addColorStop(1, '#f7fff000')
      c.fillStyle = ray
      c.fillRect(x, 0, (x % 3) + 1, n)
    }
  })
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.71, 1.19, 1, 40, 1, !0),
    new T.MeshBasicMaterial({
      map: rays,
      transparent: !0,
      side: T.DoubleSide,
      depthWrite: !1,
    }),
  )
  const ring = new T.Mesh(
    new T.TorusGeometry(1.22, 0.035, 6, 64),
    new T.MeshBasicMaterial({
      color: 0xfffd9a,
      transparent: !0,
      depthWrite: !1,
    }),
  )
  ring.rotation.x = Math.PI / 2
  root.add(beam, ring)
  const stars = texture(64, (c) => {
    c.fillStyle = '#feffcf'
    c.beginPath()
    c.moveTo(32, 0)
    c.quadraticCurveTo(36, 28, 62, 32)
    c.quadraticCurveTo(36, 36, 32, 64)
    c.quadraticCurveTo(28, 36, 2, 32)
    c.quadraticCurveTo(28, 28, 32, 0)
    c.fill()
  })
  const sparkle = new T.SpriteMaterial({
    map: stars,
    transparent: !0,
    depthWrite: !1,
  })
  const motes = Array.from(
    {
      length: 9,
    },
    () => {
      const sprite = new T.Sprite(sparkle)
      root.add(sprite)
      return sprite
    },
  )
  root.update = (b, age) => {
    const fade = clamp((2.2 - age) / 0.65, 0, 1)
    root.position.set(b.x, 0.08, b.z)
    const r = radius(b.m)
    const height = (5.4 + 2.5 * r) * (0.65 + 0.35 * Math.min(1, age / 0.18))
    beam.position.y = height / 2
    beam.scale.set(r, height, r)
    beam.material.opacity = sparkle.opacity = fade
    const wave = (age / 0.95) % 1
    ring.position.y = 0.045
    ring.scale.setScalar(r * (1 + 0.65 * wave))
    ring.material.opacity = fade * (1 - wave)
    motes.forEach((m, i) => {
      const u = (0.77 * age + 0.39 * i) % 1
      const angle = 2.4 * i
      m.position.set(Math.sin(angle) * r * 1.35, u * height, Math.cos(angle) * r * 1.35)
      m.scale.setScalar((0.29 + (i % 3) * 0.057) * Math.sin(u * Math.PI))
    })
  }
  return root
}

function disposeLand(g) {
  g.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose()
      o.dispose?.()
      if (!o.material.vertexColors) {
        o.material.map?.dispose()
        o.material.dispose()
      }
    }
  })
}

export class RenderQuality {
  density = 2
  shadows = !0
  samples = 0
  elapsed = 0
  slowWindows = 0
  update(delta, ratio) {
    if (!delta) {
      this.samples = this.elapsed = this.slowWindows = 0
      return !1
    }
    if (!this.shadows) {
      return !1
    }
    this.elapsed += Math.min(delta, 0.15)
    if (++this.samples < 6) {
      return !1
    }
    const severe = this.elapsed >= 0.5
    this.slowWindows = this.elapsed > 0.21 ? this.slowWindows + 1 : 0
    this.samples = this.elapsed = 0
    if (!severe && this.slowWindows < 4) {
      return !1
    }
    this.slowWindows = 0
    this.shadows = !severe && ratio > 1
    this.density = severe ? 1 : Math.max(1, ratio - 0.25)
    return !0
  }
}

export class View {
  quality = new RenderQuality()
  constructor(canvas) {
    const renderer = (this.r = new T.WebGLRenderer({
      canvas,
      alpha: !1,
      antialias: !0,
      powerPreference: 'high-performance',
    }))
    renderer.setClearColor('#a5dead')
    this.scene = new T.Scene()
    this.cam = new T.PerspectiveCamera(52, 1, 0.15, 180)
    const hemi = new T.HemisphereLight(0xfffaff, 0xf9cede, 1.22)
    const light = new T.DirectionalLight(0xffefcf, 2.38)
    light.position.set(-5, 8, -4)
    const edge = new T.DirectionalLight(0xbbedff, 0.86)
    edge.position.set(2, 1.5, 3)
    this.scene.add(hemi, light, edge)
    this.sky = hemi
    this.sun = light
    this.bodies = new Map()
    this.effects = []
    this.seq = 0
    this.beacon = makeBeacon()
    this.scene.add(this.beacon)
    this.rings = Array.from(
      {
        length: 5,
      },
      (_, i) => decals(this.scene, ringMap(i), 48),
    )
    for (const m of this.rings) {
      m.renderOrder = 3
    }
    this.shade = shadows(this.scene, 740)
    const f = sculpt(0.71)
    f.ball(0, 0, 0, 0.143, 0.154, 0.143, 'white', 0, 0, 13)
    f.ball(0.072, 0.132, 0.032, 0.087, 0.034, 0.051, '#60be48', 0.4, 0, 9)
    const fruit = f.mesh(1)
    this.berries = batch(this.scene, fruit.geometry, fruit.material, 680)
    this.sparks = batch(this.scene, new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), 900)
    this.dynamic = [this.shade, this.berries, this.sparks, ...this.rings]
    this.focus = new T.Vector3()
    this.camPoint = new T.Vector3()
    this.projected = new T.Vector3()
    this.catalog = new T.Scene()
    const fill = hemi.clone(),
      key = light.clone(),
      rim = edge.clone()
    fill.intensity = 1.39
    fill.groundColor.set('#ffeadd')
    key.position.set(3.7, 7, -4)
    key.color.set('#fff9eb')
    key.intensity = 2.14
    rim.position.set(-5, 4, 2)
    rim.color.set('#fff1fd')
    rim.intensity = 2.69
    this.catalog.add(fill, key, rim)
    const pool = shadows(this.catalog, 8)
    for (const s of [-1, 1]) {
      pool.put(0.465 * s, 0.018, -0.083, 0.35, 1, 0.386)
      pool.put(0.465 * s, 0.016, -0.083, 0.31, 1, 0.295)
    }
    pool.put(0, 0.003, 0, 1.19, 1, 1.55)
    pool.flush()
    const plinth = new T.Mesh(
      new T.CylinderGeometry(1.78, 1.88, 0.23, 96),
      new T.MeshPhongMaterial({
        color: 0xccefb7,
        specular: 0xf7ffee,
        shininess: 50,
      }),
    )
    plinth.position.y = -0.122
    this.catalog.add(plinth)
    this.catalog.background = texture(256, (c, n) => {
      const grad = c.createRadialGradient(128, 110, 6, 128, 128, 184)
      grad.addColorStop(0, '#fffff5')
      grad.addColorStop(0.49, '#f4ffc4')
      grad.addColorStop(0.77, '#c6f6c3')
      grad.addColorStop(1, '#94dfc7')
      c.fillStyle = grad
      c.fillRect(0, 0, n, n)
      for (let i = 0; i < 24; i++) {
        c.fillStyle = '#fff9'
        c.beginPath()
        c.arc(128 + 121 * Math.sin(65 * i), 128 + 118 * Math.cos(78 * i), (i % 4) + 0.5, 0, TAU)
        c.fill()
      }
    })
    renderer.shadowMap.enabled = !0
    renderer.shadowMap.type = T.PCFSoftShadowMap
    light.castShadow = !0
    light.shadow.mapSize.set(1024, 1024)
    light.shadow.normalBias = 0.028
    light.shadow.bias = -0.0008
    light.shadow.camera.far = 85
    this.scene.add(light.target)
    this.shadowPlane = new T.Mesh(
      new T.PlaneGeometry(48, 60).rotateX(-Math.PI / 2),
      new T.ShadowMaterial({
        opacity: 0.235,
        color: 0x2a2047,
        depthWrite: !1,
      }),
    )
    this.shadowPlane.receiveShadow = !0
    this.shadowPlane.position.y = 0.012
    this.scene.add(this.shadowPlane)
    this.portrait = new T.PerspectiveCamera(28, 1, 0.1, 50)
    this.portrait.position.set(1.57, 2.083, -7.12)
    this.portrait.lookAt(0, 1.532, 0)
  }
  resize(w, h, safe) {
    const ratio = Math.min(devicePixelRatio, this.quality.density, Math.sqrt(1900000 / (w * h)))
    ;(this.w === w && this.h === h && this.r.getPixelRatio() === ratio) ||
      this.r.setDrawingBufferSize(w, h, ratio)
    this.w = w
    this.h = h
    this.safe = safe
    this.cam.aspect = w / h
    this.cam.setViewOffset(w, h, safe.right / 2, 0.5 * (safe.bottom - safe.top) - 0.03 * h, w, h)
  }
  setIsland(w) {
    if (this.land) {
      this.scene.remove(this.land)
      disposeLand(this.land)
    }
    this.sky.color.set([0xfffaff, 0xffeedc, 0xb7c5ff, 0xffeaff, 0xccf4ff][w.map])
    this.sun.color.set([0xffefcf, 0xffd398, 0xe1caff, 0xfff0ef, 0xffffff][w.map])
    this.land = island(w.map)
    this.scene.add(this.land)
    this.landId = w.map
  }
  beginRound(seq) {
    for (const m of this.bodies.values()) {
      this.scene.remove(m)
    }
    for (const e of this.effects) {
      e.ghost && this.scene.remove(e.ghost)
    }
    this.effects = []
    this.bodies.clear()
    this.seq = seq
    this.zoom = 0
    this.beacon.visible = !1
  }
  event(e, time) {
    const v = {
      ...e,
      start: time,
    }
    if ('eat' === e.type) {
      v.ghost = dragon(e.skin, 0.55)
      v.mouth = new T.Vector3(e.x, 1, e.z)
      this.scene.add(v.ghost)
    }
    this.effects.push(v)
  }
  draw(w, me, delta, t, showcase = -1) {
    if (this.quality.update(delta, this.r.getPixelRatio())) {
      this.sun.castShadow = this.shadowPlane.visible = this.quality.shadows
      this.resize(this.w, this.h, this.safe)
    }
    ;(this.land && this.landId === w.map) || this.setIsland(w)
    for (const e of w.events) {
      if (e.n > this.seq) {
        this.seq = e.n
        this.event(e, t)
      }
    }
    const own = w.players[me],
      main = own.parts[0],
      a = this.cam,
      dt = Math.min(0.1, delta)
    const approach = (k) => 1 - Math.exp(-k * dt)
    const age = w.t - (own.rebornAt ?? -1 / 0)
    this.beacon.visible = !!main && age >= 0 && age < 2.2
    if (main) {
      const center = this.camPoint.set(0, 0, 0)
      for (const b of own.parts) {
        center.x += b.x
        center.z += b.z
      }
      center.divideScalar(own.parts.length)
      let span = 0
      for (const b of own.parts) {
        span = Math.max(span, dist(b, center) + radius(b.m))
      }
      const visible = Math.max(9, Math.min(26, 8.7 * radius(mass(own))), 3.25 * span)
      if (!this.zoom || this.lastSpawn !== own.rebornAt) {
        this.zoom = visible
        this.focus.copy(center)
      }
      this.zoom += (visible - this.zoom) * approach(visible > this.zoom ? 7 : 2)
      this.focus.lerp(center, approach(12))
      this.lastSpawn = own.rebornAt
      this.beacon.visible && this.beacon.update(main, age)
    }
    const pitch = (70 * Math.PI) / 180
    a.fov += (52 + (own.dash ? 4 : 0) - a.fov) * approach(8)
    const distance =
      ((this.zoom || 10) / (2 * Math.tan((26 * Math.PI) / 180) * Math.min(1, a.aspect))) *
      Math.max(this.w / (this.w - this.safe.right), this.h / (this.h - this.safe.top - this.safe.bottom))
    a.near = Math.max(0.15, 0.01 * distance)
    a.far = Math.max(180, distance + 120)
    a.position.set(this.focus.x, distance * Math.sin(pitch), this.focus.z + distance * Math.cos(pitch))
    a.lookAt(this.focus)
    a.updateProjectionMatrix()
    a.updateMatrixWorld()
    const extent = Math.min(41, 1.65 * this.zoom)
    this.sun.position.copy(this.focus).add(new T.Vector3(-14, 26, -13))
    this.sun.target.position.copy(this.focus)
    Object.assign(this.sun.shadow.camera, {
      left: -extent,
      right: extent,
      bottom: -extent,
      top: extent,
    })
    this.sun.shadow.camera.updateProjectionMatrix()
    this.land.userData.cull(a)
    this.land.userData.water.material.uniforms.t.value = t
    for (const m of this.dynamic) {
      m.count = 0
    }
    const near = (b, extra = 0.2) => {
      const q = this.projected.set(b.x, 0, b.z).project(a)
      return Math.abs(q.x) < 1 + extra && Math.abs(q.y) < 1 + extra
    }
    for (const f of w.food) {
      if (!near(f)) {
        continue
      }
      const scale = f.m > 2 ? 1.36 : 1
      this.berries.put(
        f.x,
        0.205 + 0.044 * Math.sin(3 * t + f.id),
        f.z,
        scale,
        scale,
        scale,
        f.id,
        ['#fa426c', '#ffb127', '#9763ff', '#ff9f12'][f.type],
      )
      this.shade.put(f.x, 0.025, f.z, 0.24, 1, 0.18)
      this.sparks.put(f.x - 0.05, 0.32, f.z - 0.043, 0.04, 0.047, 0.04, 0, '#fff9bc')
    }
    if (w.map >= 2) {
      for (let j = 0; j < 60; j++) {
        const x = this.focus.x + Math.sin(93.3 * j) * this.zoom * 0.64 + 0.31 * Math.sin(t + j)
        const z = this.focus.z + Math.cos(38.7 * j) * this.zoom * 1.3
        const y = (1.92 * j + 6 - ((0.63 * t) % 6)) % 6
        const s = 3 === w.map ? 0.052 : 0.028
        this.sparks.put(
          x,
          y,
          z,
          s,
          0.7 * s,
          1.6 * s,
          t + j,
          3 === w.map ? '#fff0f4' : 2 === w.map ? '#8dfdff' : '#ffffff',
        )
      }
    }
    const used = new Set(),
      markers = []
    const leader = w.t >= 270 ? w.players.reduce((a, b) => (mass(a) > mass(b) ? a : b)) : null
    for (const p of w.players) {
      for (const b of p.parts) {
        const mine = p === own,
          r = radius(b.m)
        let nearest = main
        for (const c of own.parts) {
          dist(c, b) < dist(nearest, b) && (nearest = c)
        }
        const kind = mine
          ? 0
          : !nearest || p.shield || own.shield
            ? 3
            : canEat(b, nearest)
              ? 2
              : canEat(nearest, b)
                ? 1
                : 3
        if (!near(b, 0.55 + 0.22 * r) && !mine && p !== leader) {
          continue
        }
        const low = !mine && (!this.quality.shadows || r / this.zoom < 0.127 || p.parts.length > 1)
        const id = b.id + '-' + p.skin + '-' + low
        used.add(id)
        let model = this.bodies.get(id)
        if (!model) {
          model = dragon(p.skin, low ? 0.55 : 1)
          this.bodies.set(id, model)
          this.scene.add(model)
          model.traverse((o) => {
            o.isMesh && (o.castShadow = !0)
          })
        }
        const ev = this.effects.findLast((e) => 'eat' === e.type && e.id === b.id)
        const bite = ev ? t - ev.start : 0
        const burst = this.effects.findLast((e) => ('split' === e.type || 'merge' === e.type) && e.id === b.id)
        const pop = burst ? 0.19 * Math.sin(Math.min(1, (t - burst.start) / 0.34) * Math.PI) : 0
        const scale = 0.755 * r * (1 + pop),
          bob = pose(model, t + b.id, b.speed, bite, p.dash, {
            dt,
            split: pop / 0.19,
            glide: b.fly,
            facing: Math.max(0, b.dz),
            turn: angle(model.rotation.y, Math.atan2(-b.dx, -b.dz)),
            beat: this.effects.some((e) => 'fruit' === e.type && e.id === b.id && t - e.start < 0.085) ? 1 : 0,
          })
        const rot = Math.atan2(-b.dx, -b.dz)
        model.rotation.y += angle(model.rotation.y, rot) * (1 === model.scale.x ? 1 : approach(22))
        this.networked && model.userData.ready && Math.hypot(model.position.x - b.x, model.position.z - b.z) < 3
          ? model.position.lerp(this.camPoint.set(b.x, bob * scale, b.z), approach(38))
          : model.position.set(b.x, bob * scale, b.z)
        model.userData.ready = !0
        model.scale.setScalar(scale)
        if (ev) {
          const head = model.getObjectByName('head')
          for (const fx of this.effects) {
            fx.mouth && fx.id === b.id && t - fx.start < 0.42 && head.localToWorld(fx.mouth.set(0, -0.41, -0.56))
          }
        }
        this.shade.put(b.x + 0.16 * r, 0.038, b.z + 0.19 * r, 0.92 * r, 1, 1.1 * r, rot)
        this.shade.put(b.x, 0.042, b.z, 0.73 * r, 1, 0.83 * r, rot)
        this.rings[kind].put(model.position.x, 0.055, model.position.z, 1.11 * r, 1, 1.11 * r)
        p.shield > 0 && this.rings[3].put(b.x, 0.06, b.z, 1.24 * r, 1, 1.24 * r, t)
        p === leader && this.rings[4].put(b.x, 0.061, b.z, 1.31 * r, 1, 1.31 * r)
        if (mine || 2 === kind || p === leader) {
          const offset = mine ? 1.44 * r : 0
          const q = this.projected.set(b.x, 1.45 * r, b.z - offset).project(a)
          markers.push({
            mine,
            leader: leader === p,
            x: (q.x + 1) * this.w * 0.5,
            y: (1 - q.y) * this.h * 0.5,
            gap: nearest ? dist(nearest, b) - r : 100,
            lock: b.lock,
          })
        }
        if (b.speed > 1) {
          for (let j = 0; j < (p.dash ? 9 : 3); j++) {
            const f = (2.32 * t + 0.319 * j) % 1,
              s = (1 - f) * r * (p.dash ? 0.146 : 0.086),
              l = r * (0.55 + f * (p.dash ? 2.6 : 0.8))
            this.sparks.put(
              b.x - b.dx * l + 0.2 * Math.cos(4 * j),
              0.1 + 0.25 * f,
              b.z - b.dz * l + 0.2 * Math.sin(4 * j),
              s,
              s,
              s,
              t,
              p.dash ? '#ffedab' : '#fff4cc',
            )
          }
        }
      }
    }
    for (const [id, m] of this.bodies) {
      if (!used.has(id)) {
        this.scene.remove(m)
        this.bodies.delete(id)
      }
    }
    this.effects = this.effects.filter((e) => {
      const age = t - e.start
      if (age > 0.91) {
        e.ghost && this.scene.remove(e.ghost)
        return !1
      }
      if (e.ghost) {
        const v = w.players[e.owner].parts.find((c) => c.id === e.id)
        const f = Math.min(1, age / 0.42),
          s = (1 - f * f) * radius(e.size) * 0.86,
          r = v ? radius(v.m) : 1
        const arc = Math.sin(f * Math.PI) * r
        const pull = f * f * (3 - 2 * f)
        e.ghost.visible = f < 1
        e.ghost.position.set(e.fromX, 0, e.fromZ).lerp(e.mouth, pull)
        e.ghost.position.y += 2.1 * arc
        if (v) {
          e.ghost.position.x += v.dx * arc * 1.47
          e.ghost.position.z += v.dz * arc * 1.47
        }
        e.ghost.rotation.set(4.6 * f, 3 * f, 2.4 * f)
        e.ghost.scale.set(s * (1 - 0.48 * f), s * (1 + 1.14 * f), s)
      }
      const origin = e.mouth || e
      const f = (age - (e.ghost ? 0.411 : 0)) / 0.46
      if (f > 0 && f < 1) {
        for (let j = 0; j < (e.ghost ? 26 : 'fruit' === e.type ? 4 : 10); j++) {
          const s = (1 - f) * (e.ghost ? 0.145 : 0.074),
            d = f * (e.ghost ? 2 : 0.8)
          this.sparks.put(
            origin.x + Math.cos(2.4 * j) * d,
            (e.mouth ? e.mouth.y : 0.36) + Math.sin(3 * f) * ((j % 3) * 0.38 + 0.56),
            origin.z + Math.sin(2.4 * j) * d,
            s,
            2 * s,
            s,
            t + j,
            ['#fff3a6', '#ffffff', '#5ffff1'][j % 3],
          )
        }
      }
      return !0
    })
    for (const m of this.dynamic) {
      m.flush()
    }
    showcase >= 0 ? this.preview(showcase, t) : this.r.render(this.scene, a)
    return markers
  }
  preview(k, t) {
    if (this.species !== k) {
      this.sample && this.catalog.remove(this.sample)
      this.species = k
      this.sample = dragon(k)
      this.catalog.add(this.sample)
    }
    const w = this.w - this.safe.right,
      h = this.h - this.safe.top - this.safe.bottom
    const s = Math.min(0.95 * w, 0.49 * h, 440)
    const r = this.r
    this.sample.rotation.y = (this.spin || 0) + (this.overhead ? 0 : 0.34 * Math.sin(0.594 * t) - 0.27)
    const camera = this.portrait
    if (this.overhead) {
      camera.fov = 52
      camera.position.set(0, 5.89, 2.144)
      camera.lookAt(0, 0, 0)
    } else {
      camera.fov = 28
      camera.position.set(1.57, 2.083, -7.12)
      camera.lookAt(0, 1.532, 0)
    }
    camera.setViewOffset(s, s, (s - w) / 2, s / 2 - this.safe.top - 0.39 * h, this.w, this.h)
    this.sample.position.y = pose(this.sample, t, this.overhead ? 3.6 : 0, 0, 0, {
      dt: Math.min(0.06, t - (this.lastPose ?? t)),
      display: !this.overhead,
    })
    this.lastPose = t
    r.render(this.catalog, camera)
  }
}
