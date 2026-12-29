import { warningSprite } from './warning.js'

import { renderScale } from './resolution.mjs'

import { Shoal } from './wildlife.js'

import { enamel, light, loadCoast, village, strips, trackBed } from './coast.js'

import { lagoon, horizon, causticTile } from './lagoon.js'

import { roof, makeGuide } from './livery.js'

import * as T from './three.module.min.js'

import { SPAN, GAUGE, CROSSING, impact, railX, center, blend, section, hash } from './route.mjs'

const ahead = Math.ceil(440 / SPAN)

const pierCount = (ahead + 2) * (SPAN / 24)

const seaHaze = new T.Color(0.17, 0.52, 0.71)

const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 12, 8),
  rock = new T.IcosahedronGeometry(1, 1)

const mats = new Map()

function mat(c, lit = !0) {
  const k = c + lit
  mats.has(k) ||
    mats.set(
      k,
      lit
        ? new T.MeshStandardMaterial({
            color: c,
            roughness: 0.62,
          })
        : new T.MeshBasicMaterial({
            color: c,
          }),
    )
  return mats.get(k)
}

const scratch = new T.Object3D(),
  v = new T.Vector3(),
  up = new T.Vector3(0, 1, 0)

function mesh(parent, g, c, x, y, z, sx, sy, sz, lit = !0) {
  const m = new T.Mesh(g, mat(c, lit))
  m.position.set(x, y, z)
  m.scale.set(sx, sy, sz)
  parent.add(m)
  return m
}

const palettes = [
  ['#91bdee', '#c1d9ea', '#239caa', '#fff8d7', '#b3d6de'],
  ['#967fb1', '#ffc09e', '#557f9e', '#ffe2b0', '#dfabb0'],
  ['#293366', '#807bb2', '#213b64', '#d8e4ff', '#737da6'],
]

const glowCanvas = document.createElement('canvas')

glowCanvas.width = glowCanvas.height = 64

const glowCtx = glowCanvas.getContext('2d'),
  grad = glowCtx.createRadialGradient(32, 32, 0, 32, 32, 32)

grad.addColorStop(0, '#fff')

grad.addColorStop(0.14, 'rgba(255,247,202,.84)')

grad.addColorStop(0.45, 'rgba(255,219,143,.22)')

grad.addColorStop(1, 'rgba(255,219,143,0)')

glowCtx.fillStyle = grad

glowCtx.fillRect(0, 0, 64, 64)

const lamp = new T.SpriteMaterial({
  map: new T.CanvasTexture(glowCanvas),
  blending: T.AdditiveBlending,
  depthWrite: !1,
  transparent: !0,
})

function facade(night) {
  const cv = document.createElement('canvas')
  cv.width = 64
  cv.height = 128
  const ctx = cv.getContext('2d')
  ctx.fillStyle = night ? '#283450' : '#8ab0bc'
  ctx.fillRect(0, 0, 64, 128)
  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 8; col++) {
      const r = hash(83, row, col)
      ctx.fillStyle = night
        ? r > 0.77
          ? '#ffd69e'
          : r > 0.55
            ? '#7ec2d7'
            : '#26344b'
        : r > 0.62
          ? '#bddbe0'
          : '#497d98'
      ctx.fillRect(8 * col + 1, 6 * row + 2, 5, 3)
    }
  }
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({
    map: tex,
  })
}

const facades = [facade(!1), facade(!0)]

const shorePlane = new T.PlaneGeometry()

const display = new T.MeshBasicMaterial({
  map: (function surfaceTexture(width, height, paint) {
    const cv = document.createElement('canvas')
    cv.width = width
    cv.height = height
    paint(cv.getContext('2d'))
    const map = new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    return map
  })(512, 128, (ctx) => {
    ctx.fillStyle = '#132d3c'
    ctx.fillRect(0, 0, 512, 128)
    ctx.fillStyle = '#67eadf'
    ctx.fillRect(0, 0, 12, 128)
    ctx.font = 'bold 52px sans-serif'
    ctx.fillText('TIDE PORT', 30, 66)
    ctx.font = '23px sans-serif'
    ctx.fillStyle = '#dfe8db'
    ctx.fillText('OCEAN LINE   /   PLATFORM 02', 32, 105)
    ctx.fillStyle = '#e7b772'
    ctx.beginPath()
    ctx.moveTo(446, 26)
    ctx.lineTo(480, 52)
    ctx.lineTo(446, 77)
    ctx.fill()
  }),
})

function airTraffic() {
  const group = new T.Group(),
    plane = new T.Group()
  group.add(plane)
  mesh(plane, ball, '#e8f2f5', 0, 0, 0, 3.6, 0.35, 0.4)
  mesh(plane, cube, '#bdcbd3', -0.28, 0, 0, 1, 0.13, 6.6)
  mesh(plane, cube, '#e7edf1', -2.75, 0.1, 0, 0.55, 0.11, 2.5)
  mesh(plane, cube, '#e66a63', -2.78, 0.55, 0, 0.68, 0.95, 0.14)
  for (const side of [-1, 1]) {
    mesh(plane, ball, '#536473', 0.15, -0.24, 1.48 * side, 0.51, 0.2, 0.21)
    mesh(plane, cube, '#d6e2ec', -10, -0.18, 1.48 * side, 14, 0.07, 0.15)
  }
  const flock = []
  for (let n = 0; n < 7; n++) {
    const bird = new T.Group()
    group.add(bird)
    for (const side of [-1, 1]) {
      const pivot = new T.Group()
      bird.add(pivot)
      mesh(pivot, ball, '#f6f0db', 0.48 * side, 0, 0, 0.6, 0.055, 0.2)
    }
    flock.push(bird)
  }
  return {
    group,
    plane,
    flock,
  }
}

function batchCar(root) {
  const buckets = new Map()
  for (const m of [...root.children]) {
    const lit = !m.material.isMeshBasicMaterial,
      key = m.geometry.attributes.color ? 'shell' : lit ? 'trim' : 'light'
    buckets.has(key) ||
      buckets.set(key, {
        p: [],
        n: [],
        c: [],
      })
    const dst = buckets.get(key),
      g = m.geometry,
      pos = g.attributes.position,
      norm = g.attributes.normal,
      color = g.attributes.color
    m.updateMatrix()
    const nm = new T.Matrix3().getNormalMatrix(m.matrix)
    for (let k = 0; k < (g.index?.count ?? pos.count); k++) {
      const j = g.index ? g.index.getX(k) : k
      v.fromBufferAttribute(pos, j).applyMatrix4(m.matrix)
      dst.p.push(v.x, v.y, v.z)
      v.fromBufferAttribute(norm, j).applyMatrix3(nm).normalize()
      dst.n.push(v.x, v.y, v.z)
      const c = m.material.color
      dst.c.push(
        c.r * (color ? color.getX(j) : 1),
        c.g * (color ? color.getY(j) : 1),
        c.b * (color ? color.getZ(j) : 1),
      )
    }
    root.remove(m)
  }
  for (const [key, a] of buckets) {
    const geom = new T.BufferGeometry()
    for (const [name, buf] of [
      ['position', a.p],
      ['normal', a.n],
      ['color', a.c],
    ]) {
      geom.setAttribute(name, new T.Float32BufferAttribute(buf, 3))
    }
    root.add(
      new T.Mesh(
        geom,
        'light' !== key
          ? new T.MeshStandardMaterial({
              vertexColors: !0,
              side: T.DoubleSide,
              roughness: 'shell' === key ? 0.48 : 0.56,
              metalness: 'shell' === key ? 0.12 : 0.26,
            })
          : new T.MeshBasicMaterial({
              vertexColors: !0,
              side: T.DoubleSide,
            }),
      ),
    )
  }
}

function makeCar(nose, traffic) {
  const root = new T.Group(),
    pos = [],
    col = []
  const rings = nose
    ? [
        [-5.82, 0.14, 0.42],
        [-5.56, 0.38, 0.54],
        [-5.2, 0.57, 0.74],
        [-4.45, 0.87, 1.0],
        [-3.25, 1, 1.52],
        [-2, 1, 1.77],
        [4.45, 1, 1.77],
        [4.68, 0.93, 1.66],
      ]
    : [
        [-4.68, 0.95, 1.68],
        [-4.45, 1, 1.77],
        [4.45, 1, 1.77],
        [4.68, 0.95, 1.68],
      ]
  const profile = [
    [-0.87, 0],
    [-1, 0.1],
    [-1, 0.26],
    [-1, 0.41],
    [-1, 0.58],
    [-0.96, 0.82],
    [-0.79, 0.96],
    [-0.5, 1],
    [0.5, 1],
    [0.79, 0.96],
    [0.96, 0.82],
    [1, 0.58],
    [1, 0.41],
    [1, 0.26],
    [1, 0.1],
    [0.87, 0],
  ]
  const panel = (r, k) => [profile[k][0] * r[1] * 1.27, 0.47 + profile[k][1] * r[2], r[0]]
  function tri(a, b, c, color) {
    pos.push(...a, ...b, ...c)
    let t = new T.Color(color)
    for (let q = 0; q < 3; q++) {
      col.push(t.r, t.g, t.b)
    }
  }
  for (let j = 0; j < rings.length - 1; j++) {
    for (let k = 0; k < profile.length; k++) {
      const l = (k + 1) % profile.length,
        wind = nose && 3 === j && k >= 5 && k <= 9
      const c = wind
        ? '#29374c'
        : 2 === k || 12 === k
          ? traffic
            ? '#2567a2'
            : '#f19762'
          : 0 === k || 14 === k || 15 === k
            ? '#525467'
            : '#fff2de'
      const a = panel(rings[j], k),
        b = panel(rings[j], l),
        d = panel(rings[j + 1], k),
        e = panel(rings[j + 1], l)
      tri(a, b, e, c)
      tri(a, e, d, c)
    }
  }
  for (const r of [rings[0], rings[rings.length - 1]]) {
    for (let k = 1; k < profile.length - 1; k++) {
      tri(panel(r, 0), panel(r, k), panel(r, k + 1), '#eee1cf')
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  root.add(
    new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        vertexColors: !0,
        side: T.DoubleSide,
      }),
    ),
  )
  for (const side of [-1, 1]) {
    mesh(root, cube, '#243552', 1.24 * side, 1.65, nose ? 0.97 : 0, 0.075, 0.59, nose ? 6.85 : 8.65)
    for (let z = nose ? -2.4 : -3.85; z < 4.1; z += 1.12) {
      mesh(root, cube, '#293851', 1.245 * side, 1.68, z, 0.073, 0.51, 0.9)
      mesh(root, cube, '#dfcda8', 1.289 * side, 1.68, z, 0.018, 0.32, 0.65, !1)
      const seat = mesh(root, ball, '#566377', 1.305 * side, 1.58, z + 0.12, 0.015, 0.11, 0.115)
      mesh(root, ball, '#626b77', seat.position.x, 1.7, z + 0.12, 0.015, 0.063, 0.062)
      const gl = mesh(root, cube, '#bfdae3', 1.309 * side, 1.69, z - 0.19, 0.012, 0.32, 0.045, !1)
      gl.rotation.x = -0.39
    }
    const door = nose ? 3.58 : 3.8
    for (const end of [-0.32, 0.32]) {
      mesh(root, cube, '#aeb0ae', 1.278 * side, 1.22, door + end, 0.014, 1.12, 0.025)
    }
    nose && mesh(root, ball, '#fff4c7', 0.59 * side, 1.1, -5.1, 0.24, 0.095, 0.2, !1)
  }
  mesh(root, cube, '#34394a', 0, 0.4, 0, 2, 0.46, 7.7)
  for (const z of [-3, 3]) {
    mesh(root, cube, '#292d37', 0, 0.24, z, 2.19, 0.44, 1.2)
  }
  batchCar(root)
  const skylight = roof(nose, traffic)
  root.add(skylight)
  root.userData.roof = skylight.material
  if (nose) {
    for (const side of [-1, 1]) {
      const flare = new T.Sprite(lamp)
      flare.position.set(0.59 * side, 1.12, -5.22)
      flare.scale.setScalar(2.7)
      root.add(flare)
    }
  }
  return root
}

function carriageProbe(renderer) {
  const data = new Float32Array(32768)
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 128; x++) {
      const lat = (y + 0.5) / 64,
        az = (x + 0.5) / 128
      const sky = lat > 0.5,
        horizon = Math.exp(23 * -Math.abs(lat - 0.55))
      const ribbon = sky
        ? Math.exp(-Math.pow(13 * (lat - 0.71), 2)) * Math.pow(0.5 + 0.5 * Math.cos(6.283 * (az - 0.18)), 8) * 2.5
        : 0
      const i = 4 * (128 * y + x)
      data.set(
        [
          (sky ? 0.22 : 0.045) + 0.67 * horizon + ribbon,
          (sky ? 0.38 : 0.075) + 0.77 * horizon + ribbon,
          (sky ? 0.59 : 0.12) + 0.84 * horizon + ribbon,
          1,
        ],
        i,
      )
    }
  }
  const tex = new T.DataTexture(data, 128, 64, T.RGBAFormat, T.FloatType)
  tex.mapping = T.EquirectangularReflectionMapping
  tex.needsUpdate = !0
  const gen = new T.PMREMGenerator(renderer),
    target = gen.fromEquirectangular(tex)
  gen.dispose()
  tex.dispose()
  return target
}

export class Railway {
  constructor(canvas, context, renderer) {
    this.r =
      renderer ??
      new T.WebGLRenderer({
        canvas,
        context,
        antialias: !0,
        powerPreference: 'high-performance',
      })
    this.r.debug.onShaderError = (gl, program) => {
      throw new Error(gl.getProgramInfoLog(program) || 'Shader link failed')
    }
    loadCoast()
    this.scene = new T.Scene()
    this.camera = new T.PerspectiveCamera(55, 1, 0.18, 570)
    this.scene.fog = new T.Fog('#779aa9', 85, 440)
    this.coatProbe = carriageProbe(this.r)
    this.hemi = new T.HemisphereLight(0xfff6e0, 0x7d86a5, 1.9)
    this.scene.add(this.hemi)
    const sun = new T.DirectionalLight(0xffecd7, 2.2)
    sun.position.set(-45, 64, -32)
    this.scene.add(sun)
    this.sun = sun
    this.tints = palettes.map((p) => p.map((c) => new T.Color(c)))
    this.reflect = new T.WebGLRenderTarget(288, 384)
    this.mirror = this.camera.clone()
    this.reflectTick = 0
    this.quality = 2
    this.slowTime = 0
    this.fastTime = 0
    const sand = new T.TextureLoader().load(new URL('./lagoon.webp', import.meta.url).href)
    sand.colorSpace = T.SRGBColorSpace
    sand.wrapS = sand.wrapT = T.MirroredRepeatWrapping
    this.shoal = new Shoal()
    const reef = new T.TextureLoader().load(new URL('./coral.webp', import.meta.url).href)
    reef.colorSpace = T.SRGBColorSpace
    this.water = new T.Mesh(
      new T.PlaneGeometry(1700, 1700),
      new T.ShaderMaterial({
        uniforms: {
          sand: {
            value: sand,
          },
          shoal: {
            value: this.shoal.target.texture,
          },
          origin: {
            value: this.shoal.origin,
          },
          reef: {
            value: reef,
          },
          horizontalScale: {
            value: 1,
          },
          lace: {
            value: causticTile(),
          },
          piers: {
            value: new Float32Array(pierCount),
          },
          baseZ: {
            value: 0,
          },
          mirrorWeight: {
            value: 1,
          },
          night: {
            value: 0,
          },
          sunset: {
            value: 0,
          },
          ref: {
            value: this.reflect.texture,
          },
          vp: {
            value: new T.Matrix4(),
          },
          t: {
            value: 0,
          },
          sea: {
            value: new T.Color(),
          },
          shine: {
            value: new T.Color(),
          },
          mist: {
            value: new T.Color(),
          },
        },
        vertexShader:
          'uniform mat4 vp;varying vec4 R;varying vec3 P; void main(){P=(modelMatrix*vec4(position,1.)).xyz;R=vp*vec4(P,1.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
        defines: {
          PIER_COUNT: pierCount,
          PIER_SPACING: 24,
        },
        fragmentShader: lagoon,
      }),
    )
    this.water.rotation.x = -Math.PI / 2
    this.water.position.y = -6
    this.scene.add(this.water)
    const clouds = new T.TextureLoader().load(new URL('./cloud-bank.webp', import.meta.url).href, (t) => {
      t.wrapS = T.RepeatWrapping
      t.needsUpdate = !0
    })
    this.duskLoadedAt = 1 / 0
    this.sky = new T.Mesh(
      new T.SphereGeometry(470, 36, 18),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: !1,
        uniforms: {
          dusk: {
            value: clouds,
          },
          cloudBank: {
            value: clouds,
          },
          horizontalScale: {
            value: 1,
          },
          skyTime: {
            value: 0,
          },
          twilight: {
            value: 0,
          },
          night: {
            value: 0,
          },
          farWater: this.water.material.uniforms.mist,
          zen: {
            value: new T.Color(),
          },
          horizon: {
            value: new T.Color(),
          },
        },
        vertexShader:
          'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: horizon,
      }),
    )
    this.scene.add(this.sky)
    this.air = airTraffic()
    this.scene.add(this.air.group)
    this.chunks = new Map()
    this.cars = [makeCar(!0, !1), makeCar(!1, !1), makeCar(!0, !1)]
    this.cars.forEach((c) => this.scene.add(c))
    this.headBeam = new T.Mesh(
      new T.ConeGeometry(1, 1, 20, 1, !0),
      new T.ShaderMaterial({
        transparent: !0,
        depthWrite: !1,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        uniforms: {
          alpha: {
            value: 0,
          },
        },
        vertexShader:
          'varying float fade;void main(){fade=position.y+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying float fade;uniform float alpha;void main(){gl_FragColor=vec4(1.,.87,.63,alpha*fade*fade);}',
      }),
    )
    this.headBeam.rotation.x = Math.PI / 2
    this.headBeam.scale.set(1.4, 19, 0.55)
    this.headBeam.position.set(0, 1.1, -14.3)
    this.cars[0].add(this.headBeam)
    this.enemy = makeCar(!0, !0)
    this.scene.add(this.enemy)
    this.enemyCars = [this.enemy, makeCar(!1, !0), makeCar(!0, !0)]
    this.scene.add(...this.enemyCars.slice(1))
    for (const car of [...this.cars, ...this.enemyCars]) {
      car.userData.coat = car.children[0].material
      car.userData.coat.envMap = this.coatProbe.texture
      enamel(car.userData.coat)
      enamel(car.userData.roof)
      car.userData.windows = car.children.find((m) => m.material?.isMeshBasicMaterial).material
    }
    this.guide = makeGuide((seed, d, lane, y) => new T.Vector3(railX(seed, d, lane), y, -d), 4.45)
    this.scene.add(this.guide)
    const shadowTemplate = new T.Mesh(
      new T.PlaneGeometry(2.83, 9.6),
      new T.MeshBasicMaterial({
        color: '#524867',
        transparent: !0,
        opacity: 0.38,
        depthWrite: !1,
      }),
    )
    shadowTemplate.rotation.x = -Math.PI / 2
    this.cars.forEach((car) => {
      const shadow = shadowTemplate.clone()
      shadow.position.set(0.14, 0.17, 0)
      car.add(shadow)
    })
    this.danger = warningSprite(T, this.camera, this.cars[0], new T.Vector3(0, 2.2, -4.45))
    this.scene.add(this.danger)
  }
  setWire(active) {
    this.wire = active
    for (const m of mats.values()) {
      m.wireframe = active
    }
    for (const group of [...this.cars, ...this.enemyCars]) {
      group.traverse((o) => {
        o.material?.vertexColors && (o.material.wireframe = active)
      })
    }
    this.sky.visible = !active
    this.water.visible = !active
    this.scene.background = active ? new T.Color('#091017') : null
  }
  adapt(dt) {
    if (dt <= 0) {
      return
    }
    const sample = Math.min(dt, 0.2)
    const threshold = 2 === this.quality ? 0.029 : 0.055
    this.slowTime = Math.max(0, this.slowTime + (dt > threshold ? sample : -sample))
    this.fastTime = dt < 0.02 ? this.fastTime + dt : 0
    if (this.quality > 0 && this.slowTime >= 1.2) {
      this.quality--
    } else {
      if (!(this.quality < 2 && this.fastTime >= 15)) {
        return
      }
      this.quality++
    }
    this.slowTime = this.fastTime = 0
    this.resize(this.safe)
    this.water.material.uniforms.mirrorWeight.value = 2 === this.quality ? 1 : 0
    const scale = [8, 16, 36][this.quality]
    this.shoal.target.setSize(24 * scale, 40 * scale)
    this.reflectTick = 0
  }
  clear() {
    this.reflectTick = 0
    for (const g of this.chunks.values()) {
      this.drop(g)
    }
    this.chunks.clear()
  }
  drop(g) {
    this.scene.remove(g)
    g.traverse((o) => {
      o.isInstancedMesh && o.dispose()
    })
  }
  build(seed, i) {
    const g = new T.Group(),
      batches = new Map(),
      sec = section(seed, i),
      base = i * SPAN
    function put(geom, color, x, y, z, sx, sy, sz, rot = 0, lit = !0, quat = null) {
      const m = color.isMaterial ? color : mat(color, lit),
        k = geom.uuid + m.uuid
      batches.has(k) ||
        batches.set(k, {
          geom,
          m,
          a: [],
        })
      scratch.position.set(x, y, z + base)
      scratch.scale.set(sx, sy, sz)
      scratch.rotation.set(0, rot, 0)
      quat && scratch.quaternion.copy(quat)
      scratch.updateMatrix()
      batches.get(k).a.push(scratch.matrix.clone())
    }
    function bar(c, a, b, w, h = w, lit = !0) {
      const d = new T.Vector3().subVectors(b, a),
        p = a.clone().lerp(b, 0.5),
        q = new T.Quaternion().setFromUnitVectors(up, d.clone().normalize())
      put(cube, c, p.x, p.y, p.z, w, d.length(), h, 0, lit, q)
    }
    function pt(s, l, y) {
      return new T.Vector3(railX(seed, s, l), y, -s)
    }
    for (let j = 0; j < SPAN; j += 4) {
      const s = base + j,
        count = sec.count,
        mid = (count - 1) / 2
      const a = pt(s, mid, -0.53),
        b = pt(s + 4, mid, -0.53)
      const angle = -Math.atan2(b.x - a.x, 4)
      for (let l = 0; l < count; l++) {
        const ax = railX(seed, s + 2, l)
        put(cube, '#c2b5ab', ax, -0.52, -s - 2, 2.85, 0.79, 4.24, angle)
        const length = 4 / Math.cos(angle)
        put(strips[(j / 4) % 6], trackBed, ax, 0, -s - 2, 2.76, 1, length + 0.055, angle)
        if (sec.train || l !== sec.blocked || !(j > sec.barrier)) {
          for (const side of [-1, 1]) {
            put(cube, '#819398', railX(seed, s, l + 0.24 * side), 0.12, -s, 0.2, 0.09, 0.19, angle)
          }
          for (const o of [-0.19, 0.19]) {
            bar('#89685d', pt(s, l + o, 0.068), pt(s + 4, l + o, 0.068), 0.16, 0.11)
            bar('#ffe2bb', pt(s, l + o, 0.146), pt(s + 4, l + o, 0.146), 0.1, 0.065)
          }
        }
      }
      if (j % 12 === 0) {
        for (const l of [-0.5, count - 0.48]) {
          put(cube, '#85868b', railX(seed, s, l), -0.7, -s, 0.09, 1.04, 0.1, angle)
        }
      }
      for (const edge of [-0.48, count - 0.5]) {
        bar('#b3a9a0', pt(s, edge, 0.63), pt(s + 4, edge, 0.63), 0.09)
        j % 8 === 0 && put(cube, '#ffe2bb', railX(seed, s, edge), 0.26, -s, 0.09, 0.78, 0.09)
      }
      if (j % 24 === 0) {
        put(cube, '#ffebcd', a.x, -3.28, -s, 2.2, 5.44, 2.2)
        put(cube, '#9e9899', a.x, -5.65, -s, 3.15, 0.65, 3.15)
        put(cube, '#beb5af', a.x, -1.6, -s, 3.0, 0.55, 2.9)
        put(cube, '#ffebcd', a.x, -1.8, -s, 3.3 * count, 0.9, 1.85)
      }
    }
    const bx = railX(seed, base + sec.barrier, sec.blocked)
    if (!sec.train) {
      put(cube, '#433c48', bx, 0.76, -base - sec.barrier, 2.85, 1.5, 0.46)
      for (const d of [-1, 1]) {
        bar(
          '#ffcf68',
          new T.Vector3(bx - 0.6, 0.8 + 0.48 * d, -base - sec.barrier + 0.3),
          new T.Vector3(bx + 0.6, 0.8 - 0.48 * d, -base - sec.barrier + 0.3),
          0.18,
          0.16,
          !1,
        )
      }
    }
    if (i % 3 === 0) {
      const at = base + 119,
        x = center(seed, at) + 29
      put(rock, '#92b497', x, -5.2, -at, 10, 4.2, 15)
      for (let n = 0; n < 9; n++) {
        const px = x + 5 * Math.cos(2.4 * n),
          pz = -at + 8 * Math.sin(2.4 * n)
        put(rock, n % 2 ? '#94bb7a' : '#73a48d', px, -2, pz, 1.8, 1.8 + hash(seed, i, n), 2.2)
      }
      for (let n = 0; n < 5; n++) {
        const width = 3.5 - 0.29 * n
        put(cube, n % 2 ? '#ed896f' : '#ffeed2', x, 0.1 + 2.35 * n, -at, width, 2.37, width, 0.36)
      }
      put(cube, '#455877', x, 10.95, -at, 3.7, 0.32, 3.7, 0.36)
      put(cube, '#ffe0a0', x, 12, -at, 1.8, 1.78, 1.8, 0.36, !1)
      put(ball, '#e3836b', x, 13, -at, 1.9, 0.9, 1.9)
    }
    for (let n = 0; n < 9; n++) {
      const s = base + 16 * n,
        r = hash(seed, i, n + 10)
      const side = n % 2 ? 1 : -1
      put(
        rock,
        2 === sec.theme ? '#53547a' : '#9fc599',
        center(seed, s) + side * (66 + 88 * r),
        -6,
        -s,
        18 + 25 * r,
        5 + 9 * r,
        24 + 20 * r,
      )
    }
    const coastAt = base + 97
    const coastX = center(seed, coastAt)
    const shoreSide = i % 2 === 0 ? -1 : 1
    const width = 49 + 17 * hash(seed, i, 513)
    const height = 0.4 * width
    put(
      shorePlane,
      village,
      coastX + 43 * shoreSide,
      0.32 * height - 6,
      -coastAt,
      width,
      height,
      1,
      0.81 * -shoreSide,
      !1,
    )
    for (let n = 0; n < 8; n++) {
      const f = hash(seed, i, n + 110),
        at = base + 16 * n,
        x = center(seed, at) - 79 - (n % 3 === 0 ? 24 : 0) - 16 * f,
        night = 2 === sec.theme
      const h = 6 + f * f * 17 + (5 === n ? 9 : 0),
        w = 3 + 3 * f
      put(cube, '#677d85', x, -5.65, -at, w + 4, 2.7, 12)
      put(cube, facades[+night], x, 0.5 * h - 5, -at, w, h, 4.7)
      put(cube, facades[+night], x + 0.35, h - 5 + 0.065 * h, -at, 0.65 * w, 0.13 * h, 3.4)
      if (f > 0.63) {
        put(cube, '#92a4b5', x, 1.13 * h - 3, -at, 0.15, 4, 0.15)
        put(ball, '#ff895f', x, 1.13 * h - 0.95, -at, 0.17, 0.17, 0.17, 0, !1)
      }
      n % 3 === 0 && put(cube, night ? '#7ae1f3' : '#d4e5ea', x, h - 5, -at, w + 0.12, 0.19, 4.8, 0, !1)
    }
    if (sec.station) {
      for (let j = 64; j < 140; j += 4) {
        const at = base + j,
          c = center(seed, at) + ((sec.count - 3) * GAUGE) / 2,
          half = sec.count * GAUGE * 0.5 + 0.6
        const angle = -Math.atan2(center(seed, at + 4) - center(seed, at), 4)
        const cell = (x, y, w, h, color, lit = !0) => put(cube, color, c + x, y, -at, w, h, 4.24, angle, lit)
        for (const side of [-1, 1]) {
          cell(side * (half + 1.4), 0.04, 3.15, 0.68, '#a1aab3')
          cell(side * (half + 0.06), 0.405, 0.18, 0.04, '#ffc477', !1)
          cell(side * (half + 1.65), 8.4, 3.6, 0.28, '#b9d3dc')
          cell(side * (half + 3.14), 8.37, 0.12, 0.18, '#83f1ef', !1)
          if (j % 24 === 16) {
            const sx = c + side * (half + 0.55)
            put(cube, display, sx, 4.8, -at, 3.5, 0.88, 0.18, angle, !1)
            put(cube, '#526478', sx, 6.64, -at, 0.075, 3.4, 0.075)
          }
          if (j % 12 === 4) {
            const planter = c + side * (half + 1.65)
            put(cube, '#d8aa88', planter, 0.71, 2.4 - at, 0.85, 0.62, 1.5)
            put(ball, '#80ae95', planter, 1.12, 2.4 - at, 0.57, 0.46, 0.89)
            put(ball, '#f7b9ae', planter + 0.12, 1.36, 2.4 - at, 0.53, 0.32, 0.66)
            const x = c + side * (half + 2.2)
            put(cube, '#afc5c5', x, 3.76, -at, 0.38, 7.1, 0.48)
            for (const reach of [-1, 1]) {
              bar('#b7ced3', new T.Vector3(x, 5.8, -at), new T.Vector3(x + 1.75 * reach, 8.4, -at), 0.21)
            }
            1 === side &&
              j % 24 === 4 &&
              bar(
                '#e6d4bf',
                new T.Vector3(c - half - 2.6, 8.4, -at),
                new T.Vector3(c + half + 2.6, 8.4, -at),
                0.22,
                0.45,
              )
            put(cube, '#234052', x - 0.62 * side, 3.1, -at, 1.4, 0.66, 0.13)
            put(cube, '#87fff8', x - 0.62 * side, 3.2, 0.08 - at, 1.08, 0.08, 0.03, 0, !1)
            put(cube, '#47728a', x - 0.6 * side, 0.96, -at, 1.6, 0.16, 0.58)
          }
        }
        for (const side of [-1, 1]) {
          for (let k = 0; k < 6; k++) {
            const u = (k + 0.5) / 6
            const radius = half + 2.7
            const x = side * (1.15 + u * (radius - 1.15))
            const height = 8.65 + 3.2 * (1 - u) * (1 - u)
            const slope = Math.atan((6.4 * -side * (1 - u)) / (radius - 1.15))
            const rotation = new T.Quaternion().setFromEuler(new T.Euler(0, angle, slope, 'YXZ'))
            put(
              cube,
              k % 3 === 1 ? '#9bcfd0' : '#fff2d7',
              c + x,
              height,
              -at,
              (radius - 1.15) / 6 / Math.cos(slope) + 0.06,
              0.19,
              4.28,
              0,
              !0,
              rotation,
            )
            0 === k && cell(1.14 * side, height + 0.31, 0.14, 0.13, '#ffce91', !1)
          }
        }
      }
    }
    if (i % 3 === 1) {
      const s = base + 85,
        x = center(seed, s) - 48,
        z = -s
      for (let k = -1; k <= 1; k += 2) {
        bar('#e3d8cf', new T.Vector3(x + 7 * k, -6, z), new T.Vector3(x, 17, z), 0.56)
        for (let j = 1; j < 9; j++) {
          bar('#d8d4cd', new T.Vector3(x, 16 - 0.49 * j, z), new T.Vector3(x + k * (7 + 2.6 * j), 1.4, z), 0.082)
        }
      }
      put(cube, '#baafb2', x, 1, z, 66, 0.79, 2.4)
    }
    if (i % 3 === 0) {
      const s = base + 45,
        x = center(seed, s) - 37,
        z = -s,
        cy = 9,
        r = 12
      const wp = (a, k = 1) =>
        new T.Vector3(x + k * r * Math.cos(a) * 0.32, cy + k * r * Math.sin(a), z + k * r * Math.cos(a) * 0.948)
      for (let n = 0; n < 48; n++) {
        let a = (n * Math.PI) / 24,
          b = ((n + 1) * Math.PI) / 24
        bar(2 === sec.theme ? '#ffa2da' : '#efc2d4', wp(a), wp(b), 0.19, 0.16, !1)
        bar(2 === sec.theme ? '#8eafff' : '#e6dcda', wp(a, 0.89), wp(b, 0.89), 0.11, 0.11, !1)
        if (n % 2 === 0) {
          bar('#bfaec2', wp(a, 0), wp(a), 0.075)
          const p = wp(a)
          put(ball, n % 4 ? '#eeb4d3' : '#f7d19b', p.x, p.y - 0.35, p.z, 0.47, 0.55, 0.39, 0, !1)
          put(cube, '#a9a4c2', p.x, -5.95, p.z + 4 * Math.sin(a), 1.1, 0.03, 2.4, 0, !1)
        }
      }
      for (const d of [-1, 1]) {
        bar('#ffebcd', new T.Vector3(x + 1, -4, z + 5 * d), wp(0, 0), 0.53)
      }
      put(cube, '#a99592', x, -3.4, z, 8, 1.1, 29)
    }
    for (const { geom, m, a } of batches.values()) {
      const obj = new T.InstancedMesh(geom, m, a.length)
      a.forEach((v, k) => obj.setMatrixAt(k, v))
      g.add(obj)
    }
    g.position.z = -base
    this.scene.add(g)
    return g
  }
  loadDusk() {
    new T.TextureLoader().load(new URL('./sunset.webp', import.meta.url).href, (texture) => {
      this.sky.material.uniforms.dusk.value = texture
      this.duskLoadedAt = performance.now()
    })
  }
  resize(safe) {
    this.safe = safe
    const ratio = renderScale(innerWidth, innerHeight, devicePixelRatio, this.quality)
    this.r.setDrawingBufferSize(innerWidth, innerHeight, ratio)
    this.reflectTick = 0
    this.camera.aspect = innerWidth / innerHeight
    this.camera.setViewOffset(
      innerWidth,
      innerHeight,
      ((safe.right || 0) - (safe.left || 0)) / 2,
      0,
      innerWidth,
      innerHeight,
    )
    this.camera.updateProjectionMatrix()
    this.sky.material.uniforms.horizontalScale.value = this.camera.projectionMatrix.elements[0]
  }
  render(seed, s, laneAt, order, time, view = 'drive', bank = !1) {
    if (this.seed !== seed) {
      this.clear()
      this.seed = seed
    }
    const i = Math.floor(s / SPAN),
      sec = section(seed, i),
      z = -s
    for (let k = i - 1; k <= i + ahead; k++) {
      this.chunks.has(k) || this.chunks.set(k, this.build(seed, k))
    }
    for (const [k, g] of this.chunks) {
      if (k < i - 1 || k > i + ahead) {
        this.drop(g)
        this.chunks.delete(k)
      }
    }
    const color = this.tints[sec.theme],
      prev = this.tints[section(seed, i - 1).theme],
      mix = blend((s - i * SPAN) / 84),
      tint = (k) => prev[k].clone().lerp(color[k], mix)
    this.sky.material.uniforms.zen.value.copy(tint(0))
    this.sky.material.uniforms.horizon.value.copy(tint(1))
    this.scene.fog.color.copy(tint(4))
    this.water.material.uniforms.sea.value.copy(tint(2))
    this.water.material.uniforms.shine.value.copy(tint(3))
    this.water.material.uniforms.mist.value.copy(this.scene.fog.color)
    this.water.material.uniforms.t.value = time
    const dark = (2 === sec.theme ? mix : 0) + (2 === section(seed, i - 1).theme ? 1 - mix : 0)
    this.hemi.intensity = 1.43 - 0.85 * dark
    this.scene.fog.far = 440 - 76 * dark
    for (const car of [...this.cars, ...this.enemyCars]) {
      car.userData.coat.envMapIntensity = 0.48 - 0.28 * dark
    }
    lamp.opacity = 0.62 + 0.36 * dark
    const sunset = (1 === sec.theme ? mix : 0) + (1 === section(seed, i - 1).theme ? 1 - mix : 0)
    this.scene.fog.color.lerp(seaHaze, 0.42 * (1 - sunset - dark))
    light.dusk.value = sunset
    light.moon.value = dark
    light.clock.value = time
    this.hemi.color.setRGB(1 - 0.37 * sunset, 0.95 - 0.42 * sunset, 1)
    this.hemi.groundColor.setRGB(0.28 + 0.14 * sunset, 0.34 - 0.11 * sunset, 0.53)
    this.sun.position.set(-45, 64 - 44 * sunset, -32 - 21 * sunset)
    this.sun.color.setRGB(1, 0.91 - 0.49 * sunset, 0.83 - 0.66 * sunset)
    this.sun.intensity = 1.68 - 1.23 * dark + 1.05 * sunset
    const px = (d) => railX(seed, d, laneAt(d))
    this.cars.forEach((c, j) => {
      const d = s - 9.8 * j
      c.position.set(px(d), 0.12, -d)
      const hit = order.crash && impact(order.crash, j)
      c.rotation.set(
        0,
        -Math.atan2(px(d + 2.8) - px(d - 2.8), 5.6) + (2 === j ? Math.PI : 0) - (hit?.yaw ?? 0),
        (2 === j ? 1 : -1) * (hit?.roll ?? 0),
        'YXZ',
      )
      if (hit) {
        c.position.y += hit.lift
        c.position.x += hit.shove
      }
    })
    const ds = s - i * SPAN,
      es = i * SPAN + 2 * sec.barrier - ds
    this.enemyCars.forEach((c, j) => {
      c.visible = sec.train
      const at = es + 9.8 * j
      c.position.set(railX(seed, at, sec.blocked), 0.12, -at)
      c.rotation.y = (2 === j ? 0 : Math.PI) - Math.atan2(center(seed, at + 2) - center(seed, at - 2), 4)
    })
    const { local, from, to, changedAt } = order
    this.guide.updatePath(seed, order, time)
    this.danger.update(order.warning)
    const turnDir = to - from
    for (const c of [...this.cars, ...this.enemyCars]) {
      c.userData.windows.color.setRGB(1 + 0.8 * dark, 1 + 0.4 * dark, 1 - 0.16 * dark)
    }
    this.headBeam.material.uniforms.alpha.value = 0.48 * (sec.station ? 1 : dark)
    const water = this.water.material.uniforms
    water.horizontalScale.value = this.camera.projectionMatrix.elements[0]
    this.wire || this.shoal.render(this.r, seed, s, time)
    water.night.value = dark
    water.sunset.value = sunset
    if (this.pierIndex !== i || this.pierSeed !== seed) {
      this.pierIndex = i
      this.pierSeed = seed
      water.baseZ.value = (i - 1) * SPAN
      for (let n = 0; n < pierCount; n++) {
        const at = water.baseZ.value + 24 * n
        const count = section(seed, Math.floor(at / SPAN)).count
        water.piers.value[n] = railX(seed, at, 0.5 * (count - 1))
      }
    }
    this.water.position.z = z
    const c = this.camera
    const enclosed =
      (sec.station ? blend((ds - 44) / 20) : 0) + (section(seed, i - 1).station ? 1 - blend(ds / 37) : 0)
    if ('side' === view && enclosed < 0.05) {
      c.position.set(px(s) + 34, 4.1, z - 15)
      c.lookAt(px(s) - 2, 1.25, z + 6)
    } else {
      const narrow = innerWidth / (innerHeight || 1) < 0.72
      const previousCount = section(seed, i - 1).count
      const laneCount = previousCount + (sec.count - previousCount) * blend(ds / 26)
      const aimX = center(seed, s + 34) + (laneCount - 3) * GAUGE * 0.5
      const tailX = px(s) - 0.68 * (aimX - px(s))
      const back = (narrow ? 36 : 31) - 17 * enclosed
      const openX = 0.78 * tailX + 0.22 * px(s - 17) + (narrow ? 0.5 : 2)
      c.position.set(
        openX * (1 - enclosed) + px(s - back) * enclosed,
        (narrow ? 14 : 11) * (1 - enclosed) + 4.5 * enclosed,
        z + back,
      )
      c.lookAt(aimX, 1.3, z - 34)
      if (bank && null != changedAt && local < changedAt + CROSSING) {
        const progress = (local - changedAt) / CROSSING
        c.rotateZ(0.018 * -turnDir * Math.sin(Math.PI * progress) ** 2)
      }
    }
    this.sky.material.uniforms.skyTime.value = time
    this.sky.material.uniforms.night.value = dark
    this.sky.material.uniforms.twilight.value = sunset * blend((performance.now() - this.duskLoadedAt) / 600)
    const flight = 0.032 * time
    this.air.plane.position.set(
      center(seed, s) + 115 * Math.sin(flight),
      29 + 5 * Math.sin(0.3 * flight),
      z - 155,
    )
    this.air.plane.rotation.y = flight
    this.air.flock.forEach((bird, n) => {
      const phase = 0.19 * time + 0.065 * n
      bird.position.set(
        px(s) + 24 * Math.sin(phase) + 0.65 * n,
        15 + Math.sin(1.7 * phase) + 0.26 * n,
        z - 44 - 1.6 * n,
      )
      bird.rotation.y = phase
      bird.children.forEach(
        (wing, j) => (wing.rotation.z = (j ? 1 : -1) * (0.22 + 0.46 * Math.sin(4.2 * time + n))),
      )
    })
    this.sky.position.copy(c.position)
    this.hemi.intensity *= 1 - 0.19 * enclosed
    this.sun.intensity *= 1 - 0.3 * enclosed
    if (this.previousView !== view) {
      this.reflectTick = 0
      this.previousView = view
    }
    if (!this.wire && 2 === this.quality && this.reflectTick++ % 3 === 0) {
      const mc = this.mirror
      mc.projectionMatrix.copy(c.projectionMatrix)
      mc.position.copy(c.position)
      mc.position.y = -12 - c.position.y
      const dest = c.getWorldDirection(new T.Vector3())
      dest.y *= -1
      mc.up.set(0, -1, 0)
      mc.lookAt(mc.position.clone().add(dest))
      mc.updateMatrixWorld()
      this.water.material.uniforms.vp.value.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse)
      const showGuide = this.guide.visible
      this.guide.visible = !1
      this.water.visible = !1
      this.r.setRenderTarget(this.reflect)
      this.r.render(this.scene, mc)
      this.r.setRenderTarget(null)
      this.water.visible = !0
      this.guide.visible = showGuide
    }
    this.r.render(this.scene, c)
  }
}
