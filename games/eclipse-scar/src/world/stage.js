import * as T from 'three'
import { rooms, clamp, rng, delta, distance, passable, azimuth } from '../game/dungeon.js'
import { afterworld } from './rift.js'
import { meet } from './encounter.js'
import { compose } from './compose.js'
import { deckArea } from './span.js'
import { sky, stageAssets } from '../assets.js'
import { v, destroy } from './geometry.js'
import { stone, palettes, atlasMap } from './material.js'
import { structure, unpack } from './sculpt.js'
import { atmosphere } from './air.js'
import { celestialBody, frameDaybreak } from './helios.js'
import { river } from './river.js'
import { wetSurface } from './reflection.js'
import { cutaway } from './cutaway.js'
import { Finish } from './finish.js'
import { welcome } from './witness.js'
import { Actors } from './actors.js'
import { Effects } from './effects.js'
import { installPortals, Windows } from './portal.js'

const origin = v(0, 0, 0),
  clock = () => performance.now(),
  wide = new T.Vector2()
const whole = (x) => Math.max(1, Math.round(x))
function roomScene(r, { land, parts, lamps, field, transmission }) {
  const p = palettes[r.id],
    scene = new T.Scene(),
    rand = rng(172 + r.id * 1067)
  scene.environment = sky
  scene.environmentIntensity = 0.35
  scene.background = new T.Color(p[0])
  scene.fog = new T.FogExp2(p[0], 0.014)
  const hemi = new T.HemisphereLight(p[1], 0x554332, 0.64)
  const sun = new T.DirectionalLight(p[2], p[3]),
    rim = new T.DirectionalLight(0xb5ccfd, 1.14)
  sun.position.set(-9, 23, -11)
  rim.position.set(3, 4, 11)
  sun.shadow.mapSize.setScalar(1536)
  sun.shadow.bias = -0.00024
  sun.shadow.normalBias = 0.022
  Object.assign(sun.shadow.camera, { left: -21, right: 21, bottom: -21, top: 21, near: 0.5, far: 64 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.radius = 2
  sun.shadow.autoUpdate = false
  const light = new T.PointLight(0xffdcb3, 6.15, 6.5, 1.65),
    slash = new T.PointLight(0xff4000, 0, 7.83, 1.45)
  light.position.set(0, 3, 0)
  scene.add(sun, rim, hemi, light, slash)
  const mat = stone(r, field, transmission),
    uniforms = mat.userData.u
  const [ground, architecture, props, orb] = parts.map((a, i) => unpack(a, mat, i))
  scene.add(ground, architecture, props)
  const backdrop = land && afterworld(r.id, scene.background, uniforms.uTime)
  if (land) {
    const exterior = unpack(land, backdrop, 0)
    exterior.frustumCulled = false
    exterior.receiveShadow = false
    exterior.renderOrder = 88
    scene.add(exterior)
  }
  if (orb) {
    orb.position.set(0, r.id === 6 ? 4.34 : 6.15, r.id === 6 ? -2.95 : 0)
    scene.add(orb)
  }
  const skyfire = orb ? celestialBody(scene, orb, uniforms, r, [sun, hemi, rim]) : null
  const water = river(scene, r, uniforms)
  const portals = installPortals(scene, r, mat)
  const air = atmosphere(scene, r, p, lamps, rand)
  let touched = clock()
  return {
    r,
    scene,
    light,
    slash,
    portals,
    water,
    ground,
    architecture,
    props,
    sun,
    mat,
    uniforms,
    touched,
    shadowAt: -5000,
    tick(t, level, battle, volume = false) {
      uniforms.uTime.value = t
      if (backdrop) {
        const s = battle || this.cast?.image
        backdrop.uniforms.dawn.value =
          r.id === 16 && s?.won
            ? s.daybreak
              ? T.MathUtils.smoothstep(t - s.daybreak.start, 0.51, 1.61)
              : 1
            : 0
      }
      mat.userData.contact?.tick(t)
      if (mat.userData.contact) uniforms.uKinetic.value = battle?.save?.motion ?? 0
      if (!battle?.boss) mat.userData.contact?.shine(null)
      skyfire?.(t, battle || this.cast?.image)
      air(t, level < 1, volume)
    },
    dispose() {
      this.cast?.dispose()
      this.cue?.dispose()
      this.cue = null
      sun.shadow.dispose()
      for (let p of portals) p.rt?.dispose()
      mat.userData.field.dispose()
      mat.userData.transmission.dispose()
      mat.userData.contact?.map.dispose()
      destroy(scene)
    },
  }
}
export async function entrance(ready) {
  // Unpack the PBR hall on the worker while textures and skins arrive.
  // Dawn still owns the visible GL context and all pending player input.
  const [shell] = await Promise.all([structure(1, true), ready])
  atlasMap()
  return roomScene(rooms[1], shell)
}
export class Stage {
  constructor(canvas, staging = false) {
    const gl = (this.driver = new T.WebGLRenderer({
      canvas,
      powerPreference: 'high-performance',
      antialias: true,
      alpha: false,
      stencil: false,
    }))
    gl.toneMapping = T.ACESFilmicToneMapping
    gl.toneMappingExposure = 0.82
    gl.outputColorSpace = T.SRGBColorSpace
    gl.shadowMap.enabled = true
    gl.shadowMap.type = T.PCFSoftShadowMap
    gl.info.autoReset = false
    this.windows = new Windows(gl)
    this.camera = new T.PerspectiveCamera(39, 1, 0.12, 105)
    this.refCamera = new T.PerspectiveCamera()
    this.cache = new Map()
    this.pending = new Map()
    this.warmed = new Set()
    this.target = v(0, 0, 0)
    this.mirror = new T.WebGLRenderTarget(512, 512, {
      type: gl.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
    })
    this.mirrorAt = -5000
    this.orbit = this.facing = this.preference = azimuth
    this.zoom = 1
    this.look = 0
    this.softFocus = 0
    this.q = 2
    this.auto = true
    this.frames = []
    this.avg = 0
    this.slow = 0
    this.good = 0
    this.bottom = 0
    this.touch = matchMedia('(pointer:coarse)').matches
    this.finish = new Finish(gl, this.touch)
    const ctx = gl.getContext(),
      dbg = ctx.getExtension('WEBGL_debug_renderer_info')
    this.gpu = dbg ? ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'WebGL 2'
    // A CPU rasterizer has to compile every shader and shade every sample
    // on the same cores as the simulation. Start it on the direct path.
    this.software = /swiftshader|llvmpipe|software rasterizer|microsoft basic render|softpipe|lavapipe/i.test(
      this.gpu,
    )
    if (!staging) this.resize(1, 1)
  }
  resize(w = this.width, h = this.height) {
    this.width = w = Math.max(1, w)
    this.height = h = Math.max(1, h)
    const maxPixels = [635000, 1160000, this.touch ? 1750000 : 3100000, 5030000][this.q]
    const density =
      this.q === 3
        ? Math.max(this.touch ? 1.38 : 1.5, devicePixelRatio * 1.16)
        : Math.max(0.5, devicePixelRatio) * (this.q === 0 ? 0.77 : this.q === 1 ? 0.9 : 1)
    const scale = Math.min([1, 1.45, 2, 2.6][this.q], Math.sqrt(maxPixels / w / h), density)
    this.fitShadow()
    this.driver.setSize(whole(w * scale), whole(h * scale), false)
    this.finish.size(whole(w * scale), whole(h * scale), this.q)
    this.camera.aspect = w / h
    this.mirror.setSize(whole(w * scale * 0.44), whole(h * scale * 0.44))
    this.mirrorAt = -5000
    this.frames = []
  }
  fitShadow() {
    if (!this.current) return
    const shadow = this.current.sun.shadow
    const size = [896, 1024, 1536, 2048][this.q]
    if (size !== shadow.mapSize.x) {
      shadow.mapSize.setScalar(size)
      shadow.map?.setSize(size, size)
      this.current.shadowAt = -5000
    }
  }
  quality(n) {
    this.auto = n < 0
    this.q = this.auto ? (this.software ? 0 : 2) : n
    if (this.width) this.resize()
    this.slow = this.good = this.bottom = 0
  }
  sample(dt) {
    if (!this.auto || !Number.isFinite(dt) || dt <= 0.001 || dt > 1.8) return
    // Short bursts from loading or focus changes must not set a new tier.
    // Repeated very long frames still need to trigger a drop.
    this.bottom = dt > 0.068 ? this.bottom + 1 : 0
    if (this.bottom >= 7 && this.q > 0) {
      this.q--
      this.bottom = this.good = this.slow = 0
      this.resize()
      return
    }
    if (dt > 0.36) return
    this.frames.push(dt * 1000)
    if (this.frames.length < 38) return
    const hist = this.frames.sort((a, b) => a - b),
      time = hist.slice(3, -3).reduce((a, b) => a + b, 0) / (hist.length - 6)
    this.avg = time
    this.slow = time > 27.5 || hist[31] > 36 ? this.slow + 1 : 0
    this.good = time < 17.8 && hist[31] < 19 ? this.good + 1 : 0
    this.frames = []
    const old = this.q
    if (this.slow >= 2 && old > 0) this.q--
    if (this.good >= 10 && old < 2) this.q++
    if (old !== this.q) {
      this.resize()
      this.good = this.slow = 0
    }
  }
  async load(id, surface) {
    if (this.cache.has(id)) return this.cache.get(id)
    if (this.pending.has(id)) return this.pending.get(id)
    // At first boot, start all HTTP requests before constructing the halls.
    // The atlas and light probe usually finish well before the two rigged
    // actors, leaving a window for shader compilation on slower networks.
    const shellTask = surface
      ? new Promise((resolve) => setTimeout(resolve, 0)).then(() => structure(id))
      : structure(id)
    const promise = Promise.all([surface || stageAssets(rooms[id]), shellTask])
      .then(([, shell]) => {
        atlasMap()
        const obj = roomScene(rooms[id], shell)
        this.cache.set(id, obj)
        this.prune(id)
        if (this.current && this.raid) {
          welcome(obj, this.raid)
          this.stageDoor(obj)
        }
        return obj
      })
      .finally(() => this.pending.delete(id))
    this.pending.set(id, promise)
    return promise
  }
  prune(latest) {
    const max = this.touch ? 4 : 5
    if (this.cache.size <= max) return
    const list = [...this.cache]
      .filter(([k, v]) => v !== this.current && k !== latest)
      .sort((a, b) => a[1].touched - b[1].touched)
    while (this.cache.size > max && list.length) {
      const [id, s] = list.shift()
      s.dispose()
      this.cache.delete(id)
    }
  }
  activate(obj, s, orient = true) {
    if (this.current && this.current !== obj) {
      // The portal windows render without shadows. Only the inhabited room
      // needs a live depth map. Transfer its render target through the doorway.
      const old = this.current.sun.shadow,
        next = obj.sun.shadow
      if (old.map && !next.map) {
        next.map = old.map
        old.map = null
        next.mapSize.copy(old.mapSize)
      }
      this.current.sun.castShadow = false
      for (const p of this.current.portals) {
        p.unseal = undefined
        p.ready = 0
        p.time = -1e6
        p.rt?.dispose()
        p.rt = null
        p.surf.material.uniforms.frame.value = null
      }
    }
    this.displaced = obj.cast
    this.uploads = null
    this.raid = s
    this.current = obj
    obj.touched = clock()
    this.fitShadow()
    this.cache.set(s.room.id, obj)
    if (orient) {
      this.facing = this.orbit = this.preference
    }
    this.gateBlend = 0
    this.manual = 0
    this.aim = null
    this.framing = 1
    this.intro = s.started === false && (!s.won || s.room.id === 6) ? 1 : 0
    obj.sun.castShadow = true
    obj.shadowAt = -5000
    this.mirrorAt = -5000
    this.target.set(s.p.x, 0.62, s.p.z)
    this.move(s, 1)
  }
  // The active opening renderer still draws to the default framebuffer.
  // Prepare programs and maps without drawing or resizing the live canvas.
  primeOpening(view, n, s) {
    const gl = this.driver
    this.quality(n)
    try {
      gl.resetState()
      this.finish.size(8, 8, this.q)
      view.sun.castShadow = true
      if (s?.room.id === 1 && gl.extensions.has('KHR_parallel_shader_compile')) {
        // Compile the reflected figures while the opening remains playable.
        // The first live draw adopts these programs before the preview retires.
        const cast = new Actors({ current: view, camera: this.camera })
        view.cast = {
          dispose() {
            cast.dispose()
            view.cast = null
          },
        }
        cast.frame(s, 0)
        cast.group.visible = false
        view.cue = new Effects(Object.assign(Object.create(this), { current: view }))
        view.cue.group.visible = false
        view.cue.prime()
        const tex = new Set([sky])
        for (const u of Object.values(view.uniforms))
          if (u.value?.isTexture && !u.value.isRenderTargetTexture) tex.add(u.value)
        view.scene.traverse((o) => {
          const t = o.material?.map
          if (t?.isTexture && !t.isRenderTargetTexture) tex.add(t)
        })
        this.uploads = [...tex]
      }
      this.prepare(view)
    } finally {
      gl.resetState()
    }
  }
  primeGuard(group) {
    const { driver: gl, camera, finish } = this,
      target = gl.getRenderTarget()
    const start = gl.info.programs.length
    try {
      gl.setRenderTarget(null)
      finish.bind()
      gl.compile(group, camera, this.current.scene)
      if (finish.active && !this.warmed.has('silver')) {
        // Both skinned clothes and rigid weapons feed the hero silhouette.
        // Compile only, with a shared geometry and the real override material.
        const { cover, tile } = finish.silver
        gl.setRenderTarget(tile)
        for (const Type of [T.SkinnedMesh, T.Mesh])
          gl.compile(new Type(finish.mesh.geometry, cover.overrideMaterial), camera, cover)
        this.warmed.add('silver')
      }
      return gl.info.programs.slice(start)
    } finally {
      gl.setRenderTarget(target)
    }
  }
  preparing() {
    // Upload one map per frame on the shared context. Only query a program's
    // uniforms after the asynchronous linker says that program is ready.
    const gl = this.driver
    if (!gl.extensions.has('KHR_parallel_shader_compile')) return false
    if (this.uploads?.length) {
      gl.resetState()
      try {
        gl.initTexture(this.uploads.pop())
      } finally {
        gl.resetState()
      }
    }
    let wait = false
    for (const p of gl.info.programs) {
      if (!p.isReady()) wait = true
      else p.getUniforms()
    }
    return wait || !!this.uploads?.length
  }
  // Trigger all the shader variants used by reflection, doorway and regular
  // rendering before the player can reach a gate. The actual geometry of
  // adjacent rooms still arrives asynchronously, without a second WebGL context.
  prepare(view = this.current) {
    if (this.compiled) return
    this.compiled = !!this.current
    const { driver: gl, camera } = this
    const { scene, sun } = view
    const target = gl.getRenderTarget(),
      on = sun.castShadow
    try {
      if (this.q > 0) {
        gl.setRenderTarget(this.mirror)
        sun.castShadow = false
        gl.compile(view.ground, camera, scene)
        sun.castShadow = true
        gl.compile(view.ground, camera, scene)
      }
      if (!this.current) this.finish.prime()
      gl.setRenderTarget(null)
      this.finish.bind()
      gl.compile(scene, camera)
    } finally {
      gl.setRenderTarget(target)
      sun.castShadow = on
    }
  }
  // A distant room can own a dormant FX rig. It never steps, emits or
  // changes the player's view until we walk through its door. The inherited
  // stage retains live quality and skeleton references after activation.
  takeEffects() {
    const view = this.current
    const fx = view.cue || new Effects(this)
    view.cue = null
    fx.group.visible = true
    this.fx = fx
    return fx
  }
  stageDoor(view) {
    const { driver: gl, camera } = this
    const { sun, scene } = view
    const target = gl.getRenderTarget(),
      on = sun.castShadow
    try {
      if (this.q > 0) {
        gl.setRenderTarget(this.mirror)
        sun.castShadow = false
        gl.compile(scene, camera)
      }
      gl.setRenderTarget(null)
      this.finish.bind()
      sun.castShadow = true
      if (view.r.boss && !view.cue && !this.raid.save.cleared.includes(view.r.id)) {
        view.cue = new Effects(Object.assign(Object.create(this), { current: view }))
        view.cue.group.visible = false
      }
      gl.compile(scene, camera)
    } finally {
      gl.setRenderTarget(target)
      sun.castShadow = on
    }
  }
  resetView() {
    this.look = 0
    this.zoom = 1
    this.rotate(azimuth - this.facing)
  }
  rotate(step) {
    this.preference = this.facing += step
    this.manual = 3.4
    this.aim = null
  }
  move(s, dt) {
    const C = this.camera,
      W = C.aspect
    compose.call(this, s, dt)
    this.portrait = meet(this, s, C)
    if (s.daybreak) frameDaybreak(this, s, C, W)
  }
  project(x, y, z) {
    const p = v(x, y, z).project(this.camera)
    return {
      x: (0.5 + 0.5 * p.x) * this.width,
      y: (0.5 - 0.5 * p.y) * this.height,
      visible: p.z < 1 && p.z > -1,
    }
  }
  footprint() {
    const P = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([x, y]) => {
      const eye = this.camera.position,
        d = v(x, y, 0.7).unproject(this.camera).sub(eye)
      return eye.clone().addScaledVector(d, -eye.y / d.y)
    })
    const area =
      Math.abs(
        P.reduce((n, p, j) => {
          const q = P[(j + 1) % 4]
          return n + p.x * q.z - p.z * q.x
        }, 0),
      ) * 0.5
    const r = this.current.r
    return +(deckArea(r) / area).toFixed(2)
  }
  draw(s, dt, allow = true) {
    const view = this.current,
      gl = this.driver,
      c = this.camera,
      t = clock()
    if (!view) return
    gl.info.reset()
    this.prepare()
    this.move(s, dt)
    view.tick(s.clock, this.q, s, this.finish.active)
    view.water?.update(s)
    const foe = this.portrait ? this.activeCast.portrait : s.boss,
      protectedArea = view.uniforms.uRival.value
    const axis = this.portrait ? foe : s.p
    view.uniforms.uPlayer.value.set(
      axis.x,
      this.portrait ? foe.height * 0.63 : 1.07 + (s.p.elevation || 0) * 0.8,
      axis.z,
    )
    if (foe && (!s.won || s.daybreak))
      protectedArea.set(foe.x, 0.61 * foe.height + (foe.elevation || 0), foe.z, foe.height * 0.66)
    else protectedArea.set(0, 0, 0, 0)
    cutaway(view.uniforms.uLimits.value, s.room, c.position, axis, protectedArea.w ? foe : null)
    view.light.position.set(s.p.x + 1.32, 3.22, s.p.z + 1.22)
    if (t - view.shadowAt > (this.q === 0 ? 165 : this.q === 1 ? 64 : this.q === 2 ? 22 : 11)) {
      view.sun.shadow.needsUpdate = true
      view.shadowAt = t
    }
    if (
      allow &&
      (s.started || s.won) &&
      s.clock > 0.45 &&
      !this.pending.size &&
      t - (this.requested || 0) > 695
    ) {
      // Keep one vacancy on phones with four exits. A doorway in focus wins
      // the last slot, so we never thrash between four neighbouring worlds.
      const max = this.touch ? 3 : 4
      const doors = view.r.doors
      if (doors.filter((g) => this.cache.has(g.to)).length < max) {
        const pick = doors
          .filter((g) => !this.cache.has(g.to))
          .sort((a, b) => distance(a, s.p) - distance(b, s.p))[0]
        if (pick) {
          this.requested = t
          this.load(pick.to).catch(() => {
            this.requested = clock() + 4500
          })
        }
      }
    }
    this.windows.refresh(
      view,
      s,
      c,
      this.q,
      (id) => {
        const item = this.cache.get(id)
        if (item) {
          item.touched = t
          welcome(item, s)
          return item
        }
        if (allow && !this.pending.size && t - (this.requested || 0) > 360) {
          this.requested = t
          this.load(id).catch(() => {
            this.requested = clock() + 4500
          })
        }
      },
      t,
    )
    wetSurface(this, view, c, t)
    this.finish.bind()
    gl.render(view.scene, c)
    this.finish.show(c, view, this.activeCast?.rows.get(s.p), s, !this.portrait)
    if (this.displaced) {
      this.displaced.dispose()
      this.displaced = null
    }
    this.draws = gl.info.render.calls
    this.tris = gl.info.render.triangles
  }
}
