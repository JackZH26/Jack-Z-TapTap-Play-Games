import { Pursuit } from './pursuit.js'

import { Atmosphere } from './air.js'

import { tailoring, dressCrew } from './crew.js'

import { terraceCafe, companion } from './leisure.js'

import { Radiance } from './radiance.js'

import { Cast, dyes } from './cast.js'

export { dyes }

import { courtyard } from './logic.js'

import * as T from './vendor/three.module.js'

import { resortPlan } from './lodges.js'

import { textures, loadTextures, upgradeTerrainPacks, horizon, floorMesh } from './terrain.js'

import { woodland } from './woodland.js'

const { PI, sin, cos, min } = Math

const snow = '#fff9e5',
  ink = '#203547'

const contact = new T.ShaderMaterial({
  transparent: !0,
  depthWrite: !1,
  vertexShader:
    '\n      varying vec2 st;\n      void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }\n    ',
  fragmentShader:
    '\n      varying vec2 st;\n      void main(){\n        vec2 p=vec2(st.x-.5,.5-st.y);\n        float occlusion=.57*pow(max(0.,1.-4.*dot(p,p)),1.8);\n        gl_FragColor=vec4(.035,.056,.097,occlusion);\n      }\n    ',
})

const ribbon = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader:
    '\n varying vec2 v;\n varying float indigo;\n void main(){\n   v=uv;\n   indigo=step(instanceColor.r,instanceColor.b);\n   vec3 p=position;\n   float u=1.-uv.x;\n   float wave=instanceMatrix[1].x/max(.001,length(instanceMatrix[1].xyz));\n   p.y+=u*(.49*sin(8.5*u-3.*wave)+.21);\n   p.x+=.04*u*u*(.5-abs(p.y));\n   p.z+=.61*sin(7.3*u)*u;\n   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);\n }',
  fragmentShader:
    '\n varying vec2 v;\n varying float indigo;\n void main(){\n   float light=.91+.12*sin(9.*v.x)+.09*v.y;\n   vec3 c=mix(vec3(.88,.027,.102),vec3(1.,.142,.226),v.y);\n   if(indigo>.5)c=mix(vec3(.058,.116,.21),vec3(.22,.34,.54),v.y);\n   if(v.y<.07||v.y>.95)c*=.73;\n   if(abs(v.x-.081)<.006||abs(v.x-.101)<.003)c=vec3(1.,.84,.51);\n   float nap=sin(v.x*1193.)*sin(v.y*320.);\n   light*=.8+.117*sin(v.x*19.)+.053*sin(v.y*13.+v.x*3.)+.026*nap;\n   gl_FragColor=vec4(light*c,1.);\n }',
})

const wool = (function weave() {
  const n = 128,
    data = new Uint8Array(65536)
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const dye =
        225 +
        11 * sin((i + (j % 8 < 4 ? j : -j)) * PI * 0.25) +
        9 * cos(j * PI * 0.5) +
        12 * sin(63.31 * j + 7.92 * i)
      const q = 4 * (j * n + i)
      data[q] = data[q + 1] = data[q + 2] = dye
      data[q + 3] = 255
    }
  }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(3, 2)
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.generateMipmaps = map.needsUpdate = !0
  return map
})()

const knit = new T.MeshPhongMaterial({
  map: wool,
  bumpMap: wool,
  bumpScale: 0.0017,
  shininess: 9,
  specular: 0x211610,
  side: T.DoubleSide,
})

const geos = {
  ...tailoring,
  gold: new T.SphereGeometry(0.5, 12, 8),
  crown: new T.SphereGeometry(0.5, 28, 12, 0, 2 * PI, 0, 0.52 * PI),
  pouch: (function roundedCase() {
    const g = new T.BoxGeometry(1, 1, 6, 6, 4)
    const p = g.attributes.position
    const point = new T.Vector3(),
      corner = new T.Vector3()
    for (let i = 0; i < p.count; i++) {
      point.fromBufferAttribute(p, i)
      corner.copy(point).clampScalar(-0.355, 0.355)
      point.sub(corner).normalize().multiplyScalar(0.145).add(corner)
      p.setXYZ(i, point.x, point.y, point.z)
    }
    g.computeVertexNormals()
    return g
  })(),
  cloak: (function cloak() {
    const g = new T.PlaneGeometry(1, 1, 40, 19),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = 2.48 * p.getX(i),
        y = p.getY(i)
      const f = 1 - 0.8 * y + 0.067 * cos(17 * a + 0.2 * y)
      p.setXYZ(i, Math.sin(a) * f * 0.143, 0.48 * y + 0.016 * sin(7 * a), 0.085 * Math.cos(a) * f - 0.034)
    }
    g.computeVertexNormals()
    return g
  })(),
  knit: new T.SphereGeometry(0.5, 32, 18),
  ribbon: new T.PlaneGeometry(1, 1, 22, 3),
  shadow: new T.PlaneGeometry().rotateX(-Math.PI / 2),
  box: new T.BoxGeometry(),
  shade: new T.SphereGeometry(0.5, 12, 8),
  steam: new T.SphereGeometry(0.5, 8, 6),
  orb: new T.SphereGeometry(0.5, 20, 12),
  gem: new T.DodecahedronGeometry(0.54),
  cone: new T.ConeGeometry(0.5, 1, 8),
  tube: new T.CylinderGeometry(0.5, 0.5, 1, 24),
  ring: new T.TorusGeometry(0.4, 0.1, 6, 22),
}

const mat = new T.MeshPhongMaterial({
  shininess: 26,
  specular: 0x191d20,
})

const steam = new T.MeshPhongMaterial({
  transparent: !0,
  opacity: 0.26,
  depthWrite: !1,
})

const shade = new T.ShaderMaterial({
  transparent: !0,
  depthWrite: !1,
  stencilWrite: !0,
  stencilRef: 1,
  stencilFunc: T.NotEqualStencilFunc,
  stencilZPass: T.ReplaceStencilOp,
  depthFunc: T.LessDepth,
  vertexShader:
    '\n    void main(){\n      vec4 p=instanceMatrix*vec4(position,1.);\n      p.xz+=max(0.,p.y-.068)*vec2(.81,-.42);\n      p.y=.068;\n      gl_Position=projectionMatrix*viewMatrix*p;\n    }',
  fragmentShader: 'void main(){gl_FragColor=vec4(.045,.086,.16,.34);}',
})

const cloth = new T.MeshPhongMaterial({
  map: wool,
  bumpMap: wool,
  bumpScale: 0.001,
  shininess: 12,
  side: T.DoubleSide,
})

const enamel = new T.MeshPhongMaterial({
  specular: 0xd2b88b,
  shininess: 56,
  side: T.DoubleSide,
})

const finishes = {
  gold: enamel,
  shades: enamel,
  brim: cloth,
  felt: cloth,
  skirt: cloth,
  lapel: cloth,
  chain: enamel,
  shadow: contact,
  shade,
  steam,
  ribbon,
  knit,
  cloak: knit,
  pouch: knit,
  crown: knit,
}

class Batch {
  constructor(scene) {
    this.scene = scene
    this.pools = {}
    this.tmp = new T.Object3D()
    this.rgb = new T.Color()
  }
  add(kind, color, x, y, z, a, b, d, roll = 0, yaw = 0, pitch = 0, parent) {
    if (!this.pools[kind]) {
      const o = new T.InstancedMesh(
        geos[kind],
        finishes[kind] ?? mat,
        ['shade', 'shadow', 'steam'].includes(kind) ? 160 : 1400,
      )
      o.frustumCulled = !1
      'shade' === kind && (o.renderOrder = -5)
      o.count = 0
      this.pools[kind] = o
      this.scene.add(o)
    }
    const obj = this.tmp,
      p = this.pools[kind]
    obj.position.set(x, y, z)
    obj.scale.set(a, b, d)
    obj.rotation.set(pitch, yaw, roll, 'YXZ')
    obj.updateMatrix()
    parent && obj.matrix.premultiply(parent)
    p.setMatrixAt(p.count, obj.matrix)
    p.setColorAt(p.count++, this.rgb.set(color))
  }
  clear() {
    for (const m of Object.values(this.pools)) {
      m.count = 0
    }
  }
  flush() {
    for (const m of Object.values(this.pools)) {
      for (const [attr, n] of [
        [m.instanceMatrix, 16],
        [m.instanceColor, 3],
      ]) {
        attr.clearUpdateRanges()
        attr.addUpdateRange(0, m.count * n)
        attr.needsUpdate = !0
      }
    }
  }
}

export class Valley {
  constructor(canvas, fine = !1) {
    this.canvas = canvas
    this.maps = textures()
    this.sun = new Radiance(this.maps)
    this.scenery = new T.Scene()
    this.air = new Atmosphere(this.sun)
    this.plate = this.air.plate
    this.crop = this.air.crop
    this.backdrop = this.air.output
    this.lastView = ''
    canvas.addEventListener('webglcontextrestored', () => {
      this.lastView = ''
      this.sun.dirty = !0
    })
    const renderer = (this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: !0,
      stencil: !0,
      antialias: !0,
      preserveDrawingBuffer: !0,
    }))
    renderer.setClearColor(0, 0)
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 250)
    this.scene = new T.Scene()
    this.scene.add(this.backdrop)
    this.back = new Batch(this.scene)
    this.front = new Batch(this.scene)
    this.people = new Cast(this.scene, fine)
    const key = (this.keyLight = new T.DirectionalLight('#ffe2be', 2.6))
    key.position.set(-6, 10, 3)
    this.scene.add(key, new T.HemisphereLight('#f2f6ff', '#aecbed', 1.69))
    this.cam.position.set(0, 40, Math.sqrt(8400))
    this.cam.lookAt(0, 0, 0)
  }
  loadScenery(prepareCut = !0) {
    this.readyModel = this.people.load()
    if (prepareCut) {
      this.chase = new Pursuit()
      this.chase.prepare(this)
      this.readyModel.then(() => {
        this.people.detailed && this.chase.prepare(this)
      })
    }
    loadTextures(this.maps, () => {
      this.lastView = ''
      this.sun.dirty = !0
    })
  }
  loadPacks() {
    this.people.loadDetail().then((upgraded) => {
      upgraded && this.chase && this.chase.prepare(this)
    })
    upgradeTerrainPacks(this.maps, () => {
      this.lastView = ''
      this.sun.dirty = !0
    })
  }
  resize(w, h, area) {
    this.w = w
    this.h = h
    this.area = area
    this.unit = min(area.w / 9.5, area.h / 10.4)
    this.renderer.setPixelRatio(min(1.85, window.devicePixelRatio, Math.sqrt(1550000 / (w * h))))
    this.renderer.setSize(w, h, !1)
    const pad = min(1.34, Math.sqrt(2150000 / (this.canvas.width * this.canvas.height)))
    this.plate.setSize(Math.ceil(this.canvas.width * pad), Math.ceil(this.canvas.height * pad))
    this.lastView = ''
    this.key = ''
  }
  set(s, site, pop) {
    if (this.key === s + ':' + site + ':' + pop) {
      return
    }
    this.key = s + ':' + site + ':' + pop
    this.s = s
    this.site = site
    const { unit: U, area: A, back: b } = this
    this.base = A.y + 0.38 * A.h
    const span = this.w / U / 2 + 6
    const cfg = {
      season: s,
      site,
      plan: resortPlan(site),
      walk: courtyard(pop, A),
      depth: A.h / (0.4 * U),
      span: A.w / (2 * U),
      water: (site >= 11 && site <= 15) || 9 === site || 2 === s,
      boardwalk: [3, 8, 11, 12, 13, 14, 17, 22].includes(site),
    }
    for (const m of this.scenery.children) {
      m.isInstancedMesh && m.dispose()
      m.geometry.dispose()
      m.material.dispose()
    }
    this.scenery.clear()
    this.scenery.add(horizon(this.maps, cfg), floorMesh(this.maps, cfg), ...woodland(this.maps, cfg))
    this.sun.setup(this.scenery, this.people, cfg)
    this.keyLight.position.copy(this.sun.uniforms.sunVector.value)
    this.keyLight.color.set(['#ffe3be', '#fffaee', '#fff1ce', '#ffcb8e'][s])
    this.lastView = ''
    b.clear()
    const block = (...v) => b.add('box', ...v)
    if ([1, 3, 5].includes(site)) {
      for (const x of [-4, 4]) {
        block(ink, x, 2.27, 0.5, 0.07, 4.54, 0.075)
        block(ink, x, 4.51, 0.5, 0.72, 0.072, 0.16)
      }
      for (const y of [4.48, 4.72]) {
        block(ink, 0, y, 0.5, 2 * span, 0.023, 0.029, -0.054)
      }
    }
    if ([5, 23, 25].includes(site)) {
      block('#775037', 0, 1.31, 0.36, 0.85, 2.62, 0.75)
      for (const j of [-1, 1]) {
        block('#372825', 0.398 * j, 1.32, 0.765, 0.066, 2.54, 0.081)
        block('#dda66a', 0.231 * j, 1.23, 0.77, 0.074, 0.44, 0.04)
      }
      for (let i = 1; i <= 18; i++) {
        block(i % 5 ? '#53382d' : ink, 0, 0.14 * i, 0.76, 0.84, 0.017, 0.035)
      }
      for (const y of [0.13, 1.68, 2.56]) {
        block('#332c2d', 0, y, 0.36, 0.968, 0.078, 0.893)
      }
      block('#ba925f', 0, 2.187, 0.834, 0.708, 0.735, 0.056)
      block('#292c31', 0, 2.187, 0.871, 0.668, 0.69, 0.052)
      b.add('cone', ink, 0, 2.99, 0.36, 1.21, 0.86, 1.12)
      b.add('orb', '#ffe5b3', 0, 2.187, 0.928, 0.608, 0.608, 0.096)
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6
        block(ink, 0.245 * sin(a), 2.187 + 0.245 * cos(a), 0.979, 0.021, 0.06, 0.019, -a)
      }
      block(ink, 0, 2.268, 0.993, 0.031, 0.175, 0.032)
      block(ink, 0.081, 2.163, 0.993, 0.168, 0.032, 0.032, -0.24)
    }
    b.flush()
  }
  view(cx, cy, zoom) {
    const { w, h, unit: U, area: A, cam } = this
    cam.left = (cx - A.x - 0.5 * A.w - (A.x + 0.5 * A.w) / zoom) / U
    cam.right = cam.left + w / U / zoom
    cam.top = (this.base - cy + (A.y + 0.5 * A.h) / zoom) / U
    cam.bottom = cam.top - h / U / zoom
    cam.updateProjectionMatrix()
    const width = cam.right - cam.left,
      height = cam.top - cam.bottom
    const tile = this.lastView,
      now = performance.now()
    if (this.zoom !== zoom) {
      this.zoom = zoom
      this.changedAt = now
    }
    const settled = now - this.changedAt > 90
    if (
      !tile ||
      cam.left < tile.left ||
      cam.right > tile.right ||
      cam.top > tile.top ||
      cam.bottom < tile.bottom ||
      zoom > tile.zoom * (settled ? 1.015 : 1.6) ||
      zoom < tile.zoom * (settled ? 0.984 : 0.745)
    ) {
      const marginX = 0.143 * width,
        marginY = 0.143 * height
      const plateCam = cam.clone()
      plateCam.left -= marginX
      plateCam.right += marginX
      plateCam.top += marginY
      plateCam.bottom -= marginY
      plateCam.updateProjectionMatrix()
      this.sun.bake(this.renderer, this.scenery)
      this.renderer.setRenderTarget(this.plate)
      this.renderer.render(this.scenery, plateCam)
      this.air.bake(this.renderer, plateCam, this.s)
      this.lastView = {
        left: plateCam.left,
        right: plateCam.right,
        bottom: plateCam.bottom,
        top: plateCam.top,
        zoom,
      }
    }
    const view = this.lastView,
      sx = 1 / (view.right - view.left),
      sy = 1 / (view.top - view.bottom)
    this.crop[0] = (cam.left - view.left) * sx
    this.crop[1] = (cam.bottom - view.bottom) * sy
    this.crop[2] = width * sx
    this.crop[3] = height * sy
  }
  frame(t, actors, shot = null) {
    this.people.clear()
    const { unit: U, area: A, front: b, site } = this
    b.clear()
    const box = (...args) => b.add('box', ...args)
    if ([1, 3, 5].includes(site)) {
      for (let i = -3; i <= 3; i++) {
        let x = 4.75 * i + ((0.53 * t) % 4.75),
          y = 4.48 - 0.054 * x
        box(ink, x, y - 0.34, 0.52, 0.055, 0.68, 0.07)
        b.add('orb', '#843727', x, y - 1.024, 0.55, 0.853, 0.644, 0.698)
        box('#902d1f', x, y - 0.95, 0.55, 0.748, 0.54, 0.58)
        box('#20435a', x, y - 0.88, 0.96, 0.79, 0.39, 0.065)
        box(0 === this.s ? snow : '#44505b', x, y - 0.542, 0.56, 0.84, 0.071, 0.79)
        for (const j of [-1, 0, 1]) {
          box('#27313b', x + 0.371 * j, y - 0.88, 1.014, 0.031, 0.39, 0.036)
        }
        for (const j of [-1, 1]) {
          box('#84b2bc', x + 0.182 * j, y - 0.743, 1.013, 0.305, 0.044, 0.016)
          box('#4b6a7e', x + 0.182 * j, y - 0.829, 1.016, 0.305, 0.072, 0.016)
          box('#f3ab66', x + 0.265 * j, y - 1.149, 0.93, 0.07, 0.04, 0.04)
        }
        box('#c58247', x, y - 1.086, 0.948, 0.728, 0.021, 0.04)
        box('#161c25', x, y - 0.571, 0.58, 0.912, 0.046, 0.878)
        box('#161c25', x, y - 1.28, 0.57, 0.649, 0.052, 0.58)
        box('#2b3338', x, y - 0.058, 0.5, 0.32, 0.116, 0.14)
        for (const j of [-1, 1]) {
          box('#363a36', x + 0.106 * j, y - 0.438, 0.56, 0.035, 0.379, 0.04, 0.66 * j)
        }
      }
    }
    if (8 === site || 23 === site) {
      box(ink, 1.5, 1.18, 2.1, 0.1, 2.45, 0.1)
      box(ink, 1.5, 2.45, 2.14, 0.32, 0.32, 0.22)
      for (let k = 0; k < 4; k++) {
        const a = (k * PI) / 2 + 0.87 * t
        box(snow, 1.5 + 1.01 * sin(a), 2.45 + 1.01 * cos(a), 2.13, 0.31, 1.64, 0.1, -a)
      }
    }
    for (const a of actors) {
      a.hx = a.hy = void 0
      if (a.mirror || (shot && a !== shot.actor && a.y > shot.actor.y)) {
        continue
      }
      const X = (a.x - A.x - A.w / 2) / U,
        Z = (a.y + 0.52 * a.size - this.base) / (0.4 * U)
      const H = (1.055 * a.size) / U
      const y = -0.4 * Z
      if (
        a.studio ||
        !(
          X + 1.25 * H < this.cam.left ||
          X - 1.25 * H > this.cam.right ||
          y + 1.3 * H < this.cam.bottom ||
          y - 0.22 * H > this.cam.top
        )
      ) {
        visitor(this.people, b, a, X, Z, H, t)
        if (!a.studio) {
          shot?.actor === a && shot.head && (shot.face ??= new T.Vector3()).copy(grip)
          a.hx = A.x + 0.5 * A.w + grip.x * U
          a.hy = this.base + (0.4 * grip.z - Math.sqrt(0.84) * grip.y) * U
        }
      }
    }
    b.flush()
    this.people.flush()
    if (shot) {
      this.chase ??= new Pursuit()
      this.chase.render(this, shot)
    } else {
      this.renderer.render(this.scene, this.cam)
    }
  }
}

const mount = new T.Matrix4(),
  grip = new T.Vector3()

function visitor(cast, b, a, X, Z, H, t) {
  const { kind: k, act, decoy } = a
  const { bones, world, flow, cup } = cast.add(a, X, Z, H, t)
  const facePoint = () => grip.set(0, 0.91, 0.012).applyMatrix4(bones[2]).applyMatrix4(world)
  const col = a.mask || dyes[k],
    dark = '#172938'
  if (!a.studio) {
    for (const s of [-1, 1]) {
      grip.set(0.102 * s, 0.076, 0.012).applyMatrix4(bones[s < 0 ? 8 : 14])
      const scale = 1 - Math.min(0.88, 12 * Math.max(0, grip.y - 0.076))
      grip.applyMatrix4(world)
      b.add(
        'shadow',
        ink,
        grip.x,
        0.069,
        grip.z,
        0.172 * scale * H,
        1,
        0.267 * scale * H,
        0,
        Math.atan2(world.elements[8], world.elements[10]),
      )
    }
  }
  let joint = 1
  function part(type, c, x, y, z, w, h, d, roll = 0, sp = 0, p = 0) {
    const base = joint < 0 ? world : mount.multiplyMatrices(world, bones[joint])
    b.add(type, c, x, y, z, w, h, d, roll, sp, p, base)
  }
  const oval = (...v) => part('orb', ...v),
    box = (...v) => part('box', ...v)
  cup && terraceCafe(b, world, cup, a, t)
  a.dog && companion(b, world, bones, a, t, X, Z, H)
  if (a.crew) {
    dressCrew(
      a,
      (type, color, x, y, z, w, h, d, roll, spin, pitch, index) => {
        b.add(type, color, x, y, z, w, h, d, roll, spin, pitch, mount.multiplyMatrices(world, bones[index]))
      },
      flow,
    )
    joint = 1 === k || 7 === k ? 2 : 1
    if (0 === k) {
      part('knit', a.mask || '#bd152b', 0, 0.834, 0.022, 0.194, 0.063, 0.184)
      part('knit', col, -0.012, 0.822, 0.042, 0.195, 0.049, 0.156, -0.085)
      for (let j = 0; j < (decoy ? 1 : 2); j++) {
        const w = j ? 0.316 : 0.453,
          ang = 0.113 * flow - 0.265 + 0.49 * j + 0.198 * act
        part(
          'ribbon',
          col,
          -0.079 - 0.5 * w * cos(ang),
          0.822 + 0.5 * w * sin(ang),
          0.065 + 0.023 * j,
          w,
          j ? 0.051 : 0.059,
          0.066,
          -ang,
        )
      }
      part('knit', col, -0.092, 0.822, 0.064, 0.083, 0.069, 0.064, -0.34)
      a.flower && oval(snow, -0.099, 0.829, 0.096, 0.082, 0.08, 0.041)
    } else if (1 === k) {
      part(decoy ? 'orb' : 'box', snow, 0, 1.063, -0.015, 0.119, 0.121, 0.118, 0.07)
      box('#4f89a6', 0, 1.064, 0.051, 0.022, 0.112, 0.012)
    } else if (2 === k) {
      box('#352e23', -0.071, 0.644, 0.087, 0.026, 0.307, 0.014, -0.61)
      for (const s of [-1, 1]) {
        part('tube', '#564334', 0.154 * s - 0.111, 0.535 + 0.101 * s, 0.108, 0.119, 0.031, 0.122, -0.99)
        part('tube', '#978462', 0.167 * s - 0.111, 0.535 + 0.11 * s, 0.108, 0.112, 0.008, 0.122, -0.99)
      }
      part('tube', '#122f28', -0.111, 0.535, 0.108, 0.105, 0.4, 0.11, -0.99)
      for (const j of decoy ? [1] : [-1, 1]) {
        part('tube', snow, 0.098 * j - 0.111, 0.535 + 0.065 * j, 0.108, 0.127, 0.055, 0.126, -0.99)
      }
    } else if (3 === k || 11 === k) {
      const x = 0.006 * flow - 0.147,
        h = 0.484 + 0.046 * act
      box(dark, -0.076, 0.611, 0.078, 0.021, 0.301, 0.02, -0.58)
      if (3 === k) {
        part('knit', '#d4890d', x, h, 0.11, 0.235, 0.235, 0.094)
        part('knit', '#ffcc27', x, h, 0.129, 0.224, 0.224, 0.096)
        part('pouch', '#4a3725', x, h + 0.094, 0.158, 0.042, 0.036, 0.016)
        oval('#ffba4e', x, h + 0.093, 0.171, 0.015, 0.015, 0.007)
        decoy || oval(col, x + 0.051, h + 0.039, 0.164, 0.162, 0.175, 0.038)
      } else {
        part(decoy ? 'orb' : 'ring', snow, x, h, 0.127, 0.222, 0.222, 0.158)
      }
    } else if ([4, 6, 10].includes(k)) {
      joint = -1
      grip.set(0.181, 0.449, 0.029).applyMatrix4(bones[11])
      const x = grip.x + 0.056,
        y = grip.y + 0.014,
        z = grip.z + 0.041,
        rot = (10 === k ? 0.785 : 0) + 0.034 * flow
      part('pouch', dark, grip.x, grip.y, grip.z + 0.015, 0.048, 0.055, 0.055)
      oval(dark, grip.x - 0.024, grip.y + 0.004, z + 0.054, 0.034, 0.034, 0.073)
      oval('#36414a', grip.x - 0.006, grip.y + 0.013, z + 0.081, 0.045, 0.023, 0.021, -0.28)
      for (const side of [-1, 1]) {
        const u = 0.083 * side,
          v = 0.071
        for (const sign of [-1, 1]) {
          oval(
            '#e9cb88',
            x + u * cos(rot) - sign * v * sin(rot),
            y + u * sin(rot) + sign * v * cos(rot),
            z + 0.045,
            0.011,
            0.011,
            0.008,
          )
        }
      }
      part('pouch', ink, x, y, z, 0.216, 0.191, 0.046, rot)
      part('pouch', 10 === k ? '#6bffed' : '#ffcb47', x, y, z + 0.028, 0.202, 0.178, 0.026, rot)
      if (4 !== k || decoy) {
        part(decoy ? 'orb' : 'box', dark, x, y, z + 0.046, 0.11, 0.11, 0.018, rot)
      } else {
        for (const j of [-1, 1]) {
          box(dark, x + 0.047 * j, y + 0.041 * j, z + 0.046, 0.09, 0.08, 0.012)
        }
      }
    } else if (5 === k) {
      part('cloak', col, 0, 0.578, 0.048, 1, 1, 1, 0.026 * flow)
      part('knit', a.mask || '#552661', 0, 0.796, 0, 0.256, 0.073, 0.191)
      decoy || part('cone', snow, 0.138, 0.394, 0.146, 0.112, 0.126, 0.037)
    } else if (7 === k) {
      oval(ink, 0, 0.917, 0.059, 0.157, 0.058, 0.047)
      for (let j of [-1, 1]) {
        box('#ffc12e', 0.035 * j, 0.915, 0.084, 0.074, 0.021, 0.018, j * (decoy ? 0 : 0.48))
      }
    } else if (8 === k) {
      oval('#ffba4e', -0.101, 0.67, 0.081, 0.158, 0.051, 0.054)
      for (let j = -1; j <= (decoy ? 0 : 1); j++) {
        oval(
          act > 0.65 ? '#fff781' : '#b40444',
          0.058 * j - 0.101,
          0.682 + 0.034 * (1 - Math.abs(j)),
          0.085,
          0.061,
          0.078,
          0.059,
          -0.37 * j,
        )
      }
    } else if (9 === k) {
      box(ink, -0.063, 0.638, 0.074, 0.03, 0.249, 0.016, -0.54)
      part('pouch', '#121c25', -0.122, 0.496, 0.104, 0.24, 0.182, 0.075)
      box('#624b37', -0.122, 0.581, 0.138, 0.186, 0.012, 0.016)
      for (let j of [-1, 0, 1]) {
        box('#ffba4e', 0.065 * j - 0.122, 0.496, 0.147, 0.036, 0.137, 0.015, decoy ? 0 : -0.39)
      }
    }
    facePoint()
  } else {
    if (!cup) {
      const pack = k % 3 === 1 ? '#60412c' : '#253136'
      oval(pack, 0, 0.659, -0.104, 0.216, 0.287, 0.151)
      part('pouch', pack, 0, 0.667, -0.115, 0.192, 0.224, 0.122)
      part('pouch', '#382f28', 0, 0.69, -0.185, 0.162, 0.079, 0.055)
      part('tube', k % 2 ? '#986644' : '#454843', 0, 0.793, -0.114, 0.088, 0.241, 0.087, PI / 2)
      for (const s of [-1, 1]) {
        part('tube', dark, 0.085 * s, 0.793, -0.114, 0.092, 0.023, 0.092, PI / 2)
        box('#2b2926', 0.065 * s, 0.69, -0.174, 0.02, 0.244, 0.023)
        part('pouch', '#202328', 0.066 * s, 0.778, -0.022, 0.022, 0.055, 0.136)
        if (5 !== k && 'chat' !== a.activity && !a.dog) {
          box('#958873', 0.066 * s, 0.716, 0.074, 0.021, 0.025, 0.011)
          box('#25262c', 0.066 * s, 0.716, 0.081, 0.016, 0.013, 0.005)
          box('#4e4d47', 0.066 * s, 0.689, 0.076, 0.012, 0.032, 0.007)
        }
      }
    }
    joint = 2
    if ([3, 4, 9, 13, 15].includes(k)) {
      const cap = ['#4d4e42', '#343742', '#2c4459', '#73604b'][a.tone || 0]
      part('crown', cap, 0, 0.947, -0.009, 0.148, 0.137, 0.18)
      part('tube', cap, 0, 0.95, -0.009, 0.146, 0.009, 0.178)
      oval(cap, 0, 0.951, 0.063, 0.153, 0.011, 0.099, -0.026, 0, -0.13)
      box('#af9168', 0, 0.975, 0.078, 0.033, 0.018, 0.004)
    }
    if ([2, 8, 11, 14].includes(k)) {
      part('knit', dark, 0, 0.956, -0.008, 0.143, 0.047, 0.168)
      part('knit', col, 0, 0.962, -0.007, 0.147, 0.021, 0.17)
    }
    if ([1, 6, 7].includes(k)) {
      part('knit', col, 0, 0.975, -0.008, 0.155, 0.114, 0.178)
      part('tube', col, 0, 0.958, -0.007, 0.157, 0.035, 0.187)
      for (let j = -3; j <= 3; j++) {
        box(1 === k ? '#70a3bc' : '#ffba4e', 0.02 * j, 0.959, 0.086 - 0.004 * j * j, 0.009, 0.031, 0.011)
      }
    }
    facePoint()
  }
}
