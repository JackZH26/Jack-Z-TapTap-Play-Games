import * as T from '../vendor/three.module.min.js'

import { promenade, surface, banner, palms } from './shore.js'

import { CourtCamera } from './court-camera.js'

import { BALL_RADIUS, BallEffects } from './ball-effects.js'

import { Athlete, disposeTree } from './athletes.js'

import { side, teamOf, target, receiver, charge } from './match.js'

const ASSETS = './assets/summer/'

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function image(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.fetchPriority = 'low'
    img.src = url
    img.decode().then(() => resolve(img), reject)
  })
}

function texture(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function buildCourt(scene) {
  const cube = new T.BoxGeometry(),
    matrix = new T.Matrix4(),
    ends = [new T.Group(), new T.Group()]
  scene.add(...ends)
  function stand(group, draw) {
    const boxes = []
    draw((x, y, z, w, h, d, color) => {
      boxes.push([matrix.makeScale(w, h, d).setPosition(x, y, z).clone(), new T.Color(color)])
    })
    const mesh = new T.InstancedMesh(cube, new T.MeshLambertMaterial(), boxes.length)
    boxes.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, c)
    })
    mesh.receiveShadow = !0
    group.add(mesh)
    return mesh
  }
  function plane(w, h, map, lit = !1) {
    const mat = lit
      ? new T.MeshLambertMaterial({
          map,
        })
      : new T.MeshBasicMaterial({
          map,
        })
    return new T.Mesh(new T.PlaneGeometry(w, h), mat)
  }
  const floor = plane(14.1, 20.1, texture(1410, 2010, surface), !0)
  floor.geometry.rotateX(-Math.PI / 2)
  floor.receiveShadow = !0
  scene.add(floor)
  const deck = plane(22, 24, texture(1100, 1200, promenade))
  deck.rotation.x = -Math.PI / 2
  deck.position.y = -0.024
  deck.visible = !1
  scene.add(deck)
  const sand = new T.PlaneGeometry(189, 152, 1, 2)
  const uv = sand.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) {
    uv.setY(i, Math.abs(2 * uv.getY(i) - 1))
  }
  sand.rotateX(-Math.PI / 2)
  const shore = new T.Mesh(
    sand,
    new T.MeshBasicMaterial({
      color: 15069941,
    }),
  )
  shore.position.y = -0.25
  shore.visible = !1
  scene.add(shore)
  const flags = texture(768, 128, (c, w) => {
    const y = (x) => 6 + 49 * Math.sin((x * Math.PI) / w)
    c.beginPath()
    for (let x = 0; x <= w; x += 4) {
      c.lineTo(x, y(x))
    }
    c.lineWidth = 3
    c.strokeStyle = '#284061'
    c.stroke()
    for (let i = 0; i < 15; i++) {
      const x = 50 * i + 15
      c.beginPath()
      c.moveTo(x, y(x))
      c.lineTo(x + 37, y(x + 37))
      c.lineTo(x + 29, y(x) + 52)
      c.fillStyle = ['#ff555d', '#fff6d6', '#ffcb34', '#00c6bb'][i % 4]
      c.fill()
    }
  })
  const signs = texture(2048, 144, banner),
    trees = texture(2400, 900, palms)
  for (const end of [-1, 1]) {
    const group = ends[end > 0 ? 1 : 0]
    group.rotation.y = end > 0 ? Math.PI : 0
    const wall = plane(20, 1.4, signs)
    wall.position.set(0, 0.69, -11.62)
    group.add(wall)
    const grove = new T.Mesh(
      new T.PlaneGeometry(24, 9, 18, 9),
      new T.MeshBasicMaterial({
        map: trees,
      }),
    )
    grove.position.set(0, 4.44, -14.2)
    grove.material.transparent = !0
    grove.material.alphaTest = 0.08
    group.add(grove)
    stand(group, (box) => {
      box(0, 1.44, -11.68, 20.4, 0.105, 0.24, '#fff4cf')
      box(0, 1.52, -11.68, 20.4, 0.055, 0.2, '#f69e51')
      for (let i = -5; i <= 5; i++) {
        box(1.96 * i, 1.93, -11.8, 0.045, 0.85, 0.06, '#284d69')
      }
      for (let j = 0; j < 3; j++) {
        box(0, 1.78 + 0.27 * j, -11.8, 19.65, 0.026, 0.04, '#366e83')
      }
      for (const k of [-1, 1]) {
        box(2.86 * k, 2.38, -11.88, 0.054, 1.88, 0.06, '#223b59')
        box(2.86 * k, 3.33, -11.88, 0.079, 0.1, 0.09, '#fff3c5')
      }
    })
    const string = new T.Mesh(
      new T.PlaneGeometry(5.72, 0.96, 30, 2),
      new T.MeshBasicMaterial({
        map: flags,
      }),
    )
    string.position.set(0, 2.85, -11.87)
    string.material.alphaTest = 0.45
    group.add(string)
    const leaves = grove.geometry.attributes.position,
      cloth = string.geometry.attributes.position
    const sway = Array.from(
      {
        length: leaves.count,
      },
      (_, i) => {
        const k = Math.max(0, leaves.getY(i) - 0.05)
        return 0.022 * k * k
      },
    )
    const wave = Array.from(
      {
        length: cloth.count,
      },
      (_, i) => {
        const u = string.geometry.attributes.uv.getX(i)
        return {
          amplitude: 0.17 * Math.sin(u * Math.PI),
          phase: 17 * u,
          weight: 0.55 - cloth.getY(i),
        }
      },
    )
    for (const mesh of [grove, string, wall]) {
      mesh.updateMatrix()
      mesh.matrixAutoUpdate = !1
    }
    group.userData.breeze = (time) => {
      for (let i = 0; i < leaves.count; i++) {
        leaves.setZ(i, sway[i] * Math.sin(1.7 * time + 0.7 * leaves.getX(i)))
      }
      for (let i = 0; i < cloth.count; i++) {
        const f = wave[i]
        cloth.setZ(i, f.amplitude * Math.sin(f.phase - 3.2 * time) * f.weight)
      }
      leaves.needsUpdate = cloth.needsUpdate = !0
    }
  }
  const terraces = stand(scene, (box) => {
    for (const k of [-1, 1]) {
      box(8.42 * k, 0.29, 0, 0.25, 0.64, 23.5, '#0a5275')
      box(8.42 * k, 0.64, 0, 0.32, 0.105, 23.5, '#ffbe42')
      for (let tier = 0; tier < 4; tier++) {
        const x = k * (8.95 + 0.56 * tier),
          y = 0.3 + 0.35 * tier
        box(x, y, 0, 0.63, 0.38, 22.2, '#364363')
        box(x, y + 0.19, 0, 0.65, 0.08, 22.2, '#ffe5bb')
        for (let j = -16; j <= 16; j++) {
          j % 10 !== 0 &&
            box(
              x,
              y + 0.27,
              0.66 * j,
              0.49,
              0.12,
              0.56,
              ['#f55466', '#ffe1ba', '#1ecbbd', '#315f96'][Math.abs(j + tier) % 4],
            )
        }
      }
    }
  })
  terraces.visible = !1
  return {
    ends,
    floor,
    deck,
    shore,
    terraces,
  }
}

function makeBall() {
  const map = texture(512, 256, (c, w, h) => {
    const fill = c.createLinearGradient(0, 0, 0, h)
    fill.addColorStop(0, '#fff9a9')
    fill.addColorStop(0.46, '#ffdf21')
    fill.addColorStop(1, '#ff710d')
    c.fillStyle = fill
    c.fillRect(0, 0, w, h)
    for (let x = -128; x <= 512; x += 128) {
      c.beginPath()
      c.moveTo(x, 0)
      c.bezierCurveTo(x + 180, 87, x - 48, 162, x + 128, h)
      c.lineWidth = 5
      c.strokeStyle = '#9f4e22'
      c.stroke()
      c.save()
      c.translate(x + 86, 82)
      c.transform(1, 0, 0.32, 1, 0, 0)
      c.fillStyle = '#202450'
      c.fill(new Path2D('M1 8L41 0L76 81L36 69L17 36L41 45L30 24L12 26Z'))
      c.fillStyle = '#ff6736'
      c.fill(new Path2D('M50 0L63 5L89 76L76 61Z'))
      c.restore()
    }
  })
  return new T.Mesh(
    new T.SphereGeometry(BALL_RADIUS, 28, 20),
    new T.MeshPhongMaterial({
      map,
      shininess: 22,
      specular: 0xffeead,
      emissiveMap: map,
      emissive: 0x939393,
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
  constructor(canvas) {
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
    this.renderer.shadowMap.enabled = !0
    this.renderer.shadowMap.type = T.PCFSoftShadowMap
    this.framing = new CourtCamera()
    this.camera = this.framing.camera
    this.scene.add(new T.HemisphereLight(0xebfaff, 0xab95df, 2.1))
    const sun = new T.DirectionalLight(0xffedd6, 1.87)
    sun.position.set(-10, 17, -7)
    sun.castShadow = !0
    Object.assign(sun.shadow.camera, {
      left: -11,
      right: 11,
      top: 14,
      bottom: -14,
      near: 1,
      far: 43,
    })
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.025
    this.scene.add(sun, sun.target)
    const sky = new T.Mesh(
      new T.CylinderGeometry(76, 76, 40, 72, 1, !0),
      new T.MeshBasicMaterial({
        color: 14989263,
        side: T.BackSide,
        fog: !1,
      }),
    )
    sky.position.y = 15.6
    sky.visible = !1
    this.scene.add(sky)
    this.sky = sky
    this.stadium = buildCourt(this.scene)
    this.shown = {
      ends: !1,
      ball: !1,
    }
    let frames
    const atlas = new Promise((resolve, reject) => {
      frames = atlasFrames(() => {
        this.atlasLoaded = !0
        resolve()
      }, reject)
    })
    this.athletes = frames.map((frame, id) => new Athlete(this.scene, id, frame, legacy))
    for (const a of this.athletes) {
      a.warm = (object) => this.renderer.compile(object, this.camera, this.scene)
    }
    this.firstFrame = new Promise((resolve) => {
      this.drewFirstFrame = resolve
    })
    const models = atlas
      .then(() => this.firstFrame)
      .then(
        () => sleep(1500),
        () => {},
      )
      .then(() => this.loadModels())
    this.modelsSettled = models.catch(() => {})
    this.ready = Promise.any([atlas, models])
    this.ready.then(
      () => this.loadScenery(),
      () => {},
    )
    this.ball = makeBall()
    this.ball.castShadow = !0
    this.ball.material.transparent = !0
    this.ball.renderOrder = 9
    this.scene.add(this.ball)
    this.effects = new BallEffects(this.scene)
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
    this.localRing.visible = !1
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
      a.visible = !1
      this.scene.add(a)
      return a
    })
  }
  revealNext() {
    const { terraces, deck, shore } = this.stadium
    const steps = [
      () => {
        this.localRing.visible = !0
        for (const a of this.shadows) {
          a.visible = !0
        }
      },
      () => {
        this.shown.ball = !0
      },
      () => {
        this.sky.visible = shore.visible = !0
      },
      () => {
        deck.visible = !0
      },
      () => {
        this.shown.ends = !0
      },
      () => {
        terraces.visible = !0
      },
    ]
    this.revealed ??= 0
    this.revealed < steps.length && steps[this.revealed++]()
  }
  async loadScenery() {
    const photos = [
      [
        'bay.webp',
        this.sky.material,
        (tex) => {
          tex.wrapS = T.MirroredRepeatWrapping
          tex.repeat.x = 4
          tex.offset.x = 0.55
        },
      ],
      [
        'shore.webp',
        this.stadium.shore.material,
        (tex) => {
          tex.anisotropy = 4
          tex.wrapS = T.MirroredRepeatWrapping
          tex.repeat.set(9, 1.85)
        },
      ],
    ]
    for (const [name, material, setup] of photos) {
      let img
      try {
        img = await image(ASSETS + name)
      } catch {
        continue
      }
      await frame()
      if (this.disposed) {
        return
      }
      const tex = new T.Texture(img)
      tex.colorSpace = T.SRGBColorSpace
      setup(tex)
      tex.needsUpdate = !0
      material.map = tex
      material.color.set(0xffffff)
      material.needsUpdate = !0
    }
  }
  async loadModels() {
    for (const athlete of this.athletes) {
      await frame()
      if (this.disposed) {
        return
      }
      try {
        await athlete.load(ASSETS)
      } catch {}
    }
    if (this.athletes.some((a) => !a.model)) {
      throw Error('Incomplete roster')
    }
  }
  async upgradeAthletes() {
    await this.modelsSettled
    this.athletePackJob && (await this.athletePackJob)
    if (!this.athletePackJob && !this.disposed) {
      this.athletePackJob = (async () => {
        for (const id of [0, 1, 3, 4, 5]) {
          if (this.disposed || document.hidden) {
            return
          }
          const athlete = this.athletes[id]
          if (athlete && !athlete.upgraded) {
            try {
              const buf = await fetch('./packs/summer/athlete-' + id + '.glb').then((r) => {
                if (!r.ok) {
                  throw Error('pack')
                }
                return r.arrayBuffer()
              })
              if (this.disposed) {
                return
              }
              await athlete.upgradeFromBuffer(buf, ASSETS)
            } catch {}
          }
        }
      })().finally(() => {
        this.athletePackJob = null
      })
      await this.athletePackJob
    }
  }
  resize(w, h, insets) {
    this.w = w
    this.h = h
    this.framing.resize(w, h, insets)
    this.maxRatio = Math.min(devicePixelRatio || 1, 2, 1840 / Math.max(w, h))
    this.renderScale = 1
    this.sampleTime = 0
    this.sampleFrames = 0
    this.renderer.setPixelRatio(this.maxRatio)
    this.renderer.setSize(w, h, !1)
  }
  project(x, y, z) {
    return this.framing.project(x, y, z)
  }
  render(s, id, dt, reduced = !1) {
    this.sampleTime += dt
    this.sampleFrames++
    if (this.sampleTime >= 1.2) {
      const mean = this.sampleTime / this.sampleFrames
      const next =
        mean > 0.044
          ? Math.max(0.62, this.renderScale - 0.14)
          : mean < 0.022
            ? Math.min(1, this.renderScale + 0.07)
            : this.renderScale
      if (next !== this.renderScale) {
        this.renderScale = next
        this.renderer.setPixelRatio(this.maxRatio * next)
      }
      this.sampleTime = 0
      this.sampleFrames = 0
    }
    const p = s.players[id],
      b = s.ball
    this.framing.update(s, id, dt, reduced)
    const { deck, floor, ends } = this.stadium
    deck.rotation.order = 'YXZ'
    deck.rotation.y = floor.rotation.y = side(id) > 0 ? 0 : Math.PI
    for (const [i, end] of ends.entries()) {
      end.visible = this.shown.ends && (i ? 1 : -1) * this.camera.position.z < 10.7
      end.visible && end.userData.breeze(reduced ? 0 : s.t)
    }
    for (const a of this.athletes) {
      a.setLocal(a.id === id)
      a.update(s, dt, this.framing.playerScale)
      const at = s.players[a.id],
        shadow = this.shadows[a.id]
      shadow.position.set(at.x, 0.012, at.z)
      shadow.scale.setScalar(this.framing.playerScale)
    }
    this.localRing.position.set(p.x, 0.023, p.z)
    this.localRing.scale.setScalar(Math.max(0.53, 10 / this.project(p.x, 0, p.z).scale))
    this.ball.visible = this.shown.ball && 'dead' !== b.kind
    const owner = b.owner >= 0 ? b.owner : b.from >= 0 ? b.from : id
    const hand = this.athletes[owner].hand
    if ('held' === b.kind || 'inbound' === b.kind) {
      this.ball.position.copy(hand)
    } else {
      this.ball.position.set(b.x, b.y, b.z)
      this.ball.rotation.x += 9 * dt
      this.ball.rotation.z += 5 * dt
    }
    this.effects.update(s, this, this.ball.position, hand, reduced, charge(s, s.players[owner]))
    if (!this.shown.ball) {
      const fx = this.effects
      fx.ring.visible = fx.impact.visible = !1
      for (const layer of fx.layers) {
        layer.mesh.visible = !1
      }
    }
    this.renderer.render(this.scene, this.camera)
    if (this.drewFirstFrame) {
      this.drewFirstFrame()
      this.drewFirstFrame = null
    } else {
      this.revealNext()
    }
    return overlays(this, s, id, this.ball.position)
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

export function overlays(view, s, id, ball) {
  const p = s.players[id],
    aim = target(s, p),
    mate = receiver(s, p)
  return {
    players: s.players.map((a) => view.project(a.x, 1.98 * view.framing.playerScale, a.z)),
    ball: view.project(ball.x, ball.y, ball.z),
    aim: view.project(p.aim, 1.14, aim?.z ?? 4.5 * -side(id)),
    focus: aim?.id,
    pass: mate?.id,
    danger: 'shot' === s.ball.kind && s.defending === teamOf(id),
    charge: charge(s, p),
  }
}
