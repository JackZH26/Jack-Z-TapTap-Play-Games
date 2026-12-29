import * as T from '../vendor/three.module.min.js'

import { Athlete, disposeTree } from './athletes.js'

import { decorate, texture } from './playground.js'

import { base as ASSETS } from './ground.js'

import { CourtCamera } from './court-camera.js'

function makeBall() {
  const map = texture(512, 256, (c, w, h) => {
    c.fillStyle = '#ff7722'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1000; i++) {
      c.fillStyle = '#76240044'
      c.fillRect((47 * i) % 512, (i * i * 17) % 251, 2, 2)
    }
    c.lineWidth = 9
    c.strokeStyle = '#341c22'
    for (let x = 0; x <= w; x += 128) {
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x, h)
      c.stroke()
    }
    for (let i = -1; i <= 1; i++) {
      c.beginPath()
      for (let x = 0; x <= w; x++) {
        c.lineTo(x, 128 + i * (58 + 34 * Math.cos((x * Math.PI) / 128)))
      }
      c.stroke()
    }
  })
  return new T.Mesh(
    new T.SphereGeometry(0.209, 28, 20),
    new T.MeshPhongMaterial({
      map,
      shininess: 21,
      emissive: '#672600',
    }),
  )
}

function atlasFrames(loaded, failed) {
  const tex = new T.TextureLoader().load(
    ASSETS + 'roster.webp',
    () => {
      for (const frame of frames) {
        frame.image = tex.image
        frame.needsUpdate = !0
      }
      loaded()
    },
    void 0,
    failed,
  )
  tex.colorSpace = T.SRGBColorSpace
  const frames = Array.from(
    {
      length: 6,
    },
    (_, i) => {
      const f = tex.clone()
      f.repeat.set(1 / 3, 0.5)
      f.offset.set((i % 3) / 3, i < 3 ? 0.5 : 0)
      return f
    },
  )
  return frames
}

export class Court {
  constructor(canvas, images) {
    this.canvas = canvas
    this.scene = new T.Scene()
    this.scene.background = new T.Color('#006ba0')
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: !0,
      alpha: !1,
      stencil: !0,
      powerPreference: 'high-performance',
    })
    const { capabilities, extensions } = this.renderer
    const legacy = !capabilities.isWebGL2
    if (
      legacy &&
      (!capabilities.vertexTextures ||
        !extensions.has('OES_texture_float') ||
        !extensions.has('OES_standard_derivatives') ||
        !extensions.has('ANGLE_instanced_arrays'))
    ) {
      this.renderer.dispose()
      throw Error('Use the roster atlas on this GPU')
    }
    this.renderer.outputColorSpace = T.SRGBColorSpace
    this.renderer.shadowMap.enabled = !legacy
    this.renderer.shadowMap.type = T.PCFSoftShadowMap
    this.framing = new CourtCamera()
    this.camera = this.framing.camera
    this.scene.add(new T.HemisphereLight(0xebfaff, 0xab95df, 2.1))
    const sun = new T.DirectionalLight(0xffedd6, 1.87)
    sun.position.set(-12, 15, 21)
    sun.target.position.set(0, 0, 9.55)
    sun.castShadow = !0
    Object.assign(sun.shadow.camera, {
      left: -15,
      right: 15,
      top: 13,
      bottom: -13,
      near: 1,
      far: 43,
    })
    sun.shadow.mapSize.set(1536, 1536)
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.025
    this.scene.add(sun, sun.target)
    this.stadium = decorate(this.scene, images)
    let frames
    const atlas = new Promise((resolve, reject) => {
      frames = images
        ? Array.from(
            {
              length: 6,
            },
            () => new T.Texture(),
          )
        : atlasFrames(() => {
            this.atlasLoaded = !0
            resolve()
          }, reject)
    })
    this.athletes = frames.map((frame, id) => new Athlete(this.scene, id, frame, legacy))
    const full = this.loadModels()
    this.modelsSettled = full.catch(() => {})
    this.ready = images
      ? full
      : Promise.any([full, atlas.then(() => new Promise((resolve) => setTimeout(resolve, 1250)))])
    this.ball = makeBall()
    this.ball.castShadow = !0
    this.ball.material.transparent = !0
    this.ball.renderOrder = 9
    this.scene.add(this.ball)
    this.rings = frames.map((_, i) => {
      const m = new T.Mesh(
        new T.RingGeometry(0.435, 0.503, 36),
        new T.MeshBasicMaterial({
          color: i < 3 ? '#16ffee' : '#ff542b',
          side: T.DoubleSide,
        }),
      )
      m.rotation.x = -Math.PI / 2
      this.scene.add(m)
      return m
    })
    this.sparks = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 24)
    this.sparks.frustumCulled = !1
    for (let i = 0; i < 24; i++) {
      this.sparks.setColorAt(i, new T.Color(['#ffdd55', '#fff8d4', '#41ffdb'][i % 3]))
    }
    this.spark = new T.Object3D()
    this.scene.add(this.sparks)
    this.trail = Array.from(
      {
        length: 9,
      },
      (_, i) => {
        const m = new T.Mesh(
          new T.SphereGeometry(0.155 - 0.012 * i, 10, 8),
          new T.MeshBasicMaterial({
            color: '#ffe76b',
            transparent: !0,
            depthWrite: !1,
            opacity: 0.58 - 0.057 * i,
          }),
        )
        this.scene.add(m)
        return m
      },
    )
    this.localRing = new T.Mesh(
      new T.RingGeometry(0.935, 1, 64),
      new T.MeshBasicMaterial({
        color: '#ffdb64',
        side: T.DoubleSide,
        transparent: !0,
        opacity: 0.94,
        depthWrite: !1,
      }),
    )
    this.localRing.rotation.x = -Math.PI / 2
    this.localRing.renderOrder = 2
    this.scene.add(this.localRing)
    const shadowMap = texture(80, 80, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      g.addColorStop(0, 'rgba(34,48,58,.68)')
      g.addColorStop(0.54, 'rgba(37,55,60,.33)')
      g.addColorStop(1, 'rgba(25,48,55,0)')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    })
    this.shadows = frames.map(() => {
      const a = new T.Mesh(
        new T.PlaneGeometry(0.98, 0.69),
        new T.MeshBasicMaterial({
          map: shadowMap,
          transparent: !0,
          depthWrite: !1,
        }),
      )
      a.rotation.x = -Math.PI / 2
      a.renderOrder = 1
      this.scene.add(a)
      return a
    })
  }
  async loadModels() {
    await Promise.allSettled(this.athletes.map((a) => a.load(ASSETS)))
    if (!this.disposed && this.athletes.some((a) => !a.model)) {
      throw Error('Incomplete roster')
    }
  }
  async upgradeAthlete(id, buf) {
    await this.modelsSettled
    const a = this.athletes?.[id]
    if (!a || this.disposed) {
      return !1
    }
    try {
      await a.upgradeFromBuffer(buf, ASSETS)
      return a.upgraded
    } catch {
      return !1
    }
  }
  resize(w, h, insets, ratio = globalThis.devicePixelRatio) {
    this.w = w
    this.h = h
    this.framing.resize(w, h, insets)
    this.renderer.setPixelRatio(Math.min(ratio || 1, 2, 1720 / Math.max(w, h)))
    this.renderer.setSize(w, h, !1)
  }
  draw(s, dt, time, reduced) {
    this.framing.update(s, dt, reduced)
    this.stadium(s, this.framing, reduced)
    const close = this.framing.close,
      b = s.ball
    const local = s.players[s.local]
    this.localRing.position.set(local.x, 0.024, local.z)
    this.localRing.scale.setScalar(0.66 + 0.026 * Math.sin(7 * time))
    this.localRing.visible = !close
    for (const p of s.players) {
      const id = p.id
      if (!Number.isInteger(id) || id < 0 || id >= this.athletes.length) {
        continue
      }
      const a = this.athletes[id]
      a.root.visible =
        !close ||
        p.id === s.goal.id ||
        Math.hypot(p.x - s.players[s.goal.id].x, p.z - s.players[s.goal.id].z) > 2.45
      a.setLocal(p.id === s.local && !close)
      a.root.visible && a.update(s, dt, 1.16)
      const shadow = this.shadows.at(id)
      shadow.visible = a.root.visible
      shadow.position.set(p.x + 0.05, 0.012, p.z + 0.04)
      shadow.scale.set(1.55, 1.57, 1)
      const ring = this.rings.at(id)
      ring.position.set(p.x, 0.015, p.z)
      ring.visible = !close && id !== s.local && p.team === local.team
      ring.material.transparent = !0
      ring.material.opacity = 0.62
    }
    this.ball.visible = !close
    const h = this.athletes[b.owner]
    if (h) {
      const a = s.players[b.owner],
        hand = h.hand
      this.ball.position.copy(hand)
      if (a.wind || a.guard || 'fake' === a.move) {
        this.ball.position.y += a.wind ? 0.09 : -0.04
      } else {
        const cross = 'dash' === a.move && a.hand !== a.oldHand
        const phase = cross ? Math.min(1, (s.t - a.at) / 0.21) : a.step
        const rise = 1 - (2 * (phase - Math.round(phase))) ** 2
        this.ball.position.y = 0.209 + Math.max(0.01, hand.y - 0.34) * rise
      }
      this.ball.position.x += 0.094 * Math.sin(a.yaw)
      this.ball.position.z += 0.094 * Math.cos(a.yaw)
    } else {
      this.ball.position.set(b.x, 'net' === b.kind ? Math.max(0.3, 3 - 4 * (s.length - s.left)) : b.y, b.z)
    }
    if (('pass' === b.kind || 'shot' === b.kind) && s.t - b.at < 0.11) {
      if (this.launch !== b.at) {
        this.launch = b.at
        this.origin = this.lastBall?.clone() ?? this.ball.position.clone()
      }
      const f = Math.min(1, (s.t - b.at) / 0.11)
      this.ball.position.lerp(this.origin, (1 - f) ** 3)
    }
    this.lastBall || (this.lastBall = new T.Vector3())
    this.lastBall.copy(this.ball.position)
    this.ball.rotation.x += dt * (s.goalZ ? -8 : 8)
    this.ball.material.depthTest = 'net' === b.kind || 'shot' === b.kind
    const flight = 'shot' === b.kind || 'pass' === b.kind || 'loose' === b.kind
    this.ball.scale.setScalar(flight ? 1.13 : 1)
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const t = this.trail[i]
      t.visible = !reduced && !close && ['shot', 'pass'].includes(b.kind) && s.t - b.at > 0.015 * i
      t.position.copy(i ? this.trail[i - 1].position : this.ball.position)
    }
    const hit = 'cheer' === s.phase ? (s.length - s.left) / 0.25 : 2
    this.sparks.visible = !reduced && hit <= 1
    if (this.sparks.visible) {
      for (let i = 0; i < 24; i++) {
        const angle = (i * Math.PI) / 12
        const r = 0.34 + hit * (0.4 + 0.25 * Math.sin(4 * i))
        this.spark.position.set(
          Math.sin(angle) * r,
          3.04 + hit * (0.8 + 0.5 * Math.sin(7 * i) - 0.96 * hit),
          s.goalZ + Math.cos(angle) * r,
        )
        this.spark.rotation.set(angle, angle + 6 * hit, 4 * hit)
        this.spark.scale.setScalar(0.068 * (1 - hit))
        this.spark.scale.y *= 2.55
        this.spark.updateMatrix()
        this.sparks.setMatrixAt(i, this.spark.matrix)
      }
      this.sparks.instanceMatrix.needsUpdate = !0
    }
    this.renderer.render(this.scene, this.camera)
  }
  dispose() {
    this.disposed = !0
    for (const a of this.athletes) {
      a.dispose()
    }
    disposeTree(this.scene)
    this.renderer.dispose()
  }
}
