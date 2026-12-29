import * as T from './three.module.min.js'

import { paint, palette, random, spanX, spanY } from './land.js'

import { spellMeshes } from './spells.js'

import { landmarks, meadow, buildCover, treasure } from './biomes.js'

import { gateStones } from './portal.js'

const TAU = 2 * Math.PI

const geo = {
  box: new T.BoxGeometry(),
  rock: new T.DodecahedronGeometry(0.57),
  gem: new T.OctahedronGeometry(0.63),
  cone: new T.ConeGeometry(0.64, 1, 7),
  log: new T.CylinderGeometry(0.5, 0.54, 1, 8),
  disc: new T.CircleGeometry(0.54, 14).rotateX(-Math.PI / 2),
  ring: new T.TorusGeometry(0.5, 0.048, 6, 16).rotateX(Math.PI / 2),
}

const shapes = Object.keys(geo)

const ink = '#182331',
  gold = '#ffad27',
  red = '#ed3920'

export class Diorama {
  constructor(surface) {
    this.renderer = new T.WebGLRenderer({
      canvas: surface,
      antialias: !0,
      alpha: !1,
      powerPreference: 'high-performance',
    })
    this.scene = new T.Scene()
    this.camera = new T.OrthographicCamera(-8, 8, 12, -12, 0.1, 120)
    this.hemi = new T.HemisphereLight(0xfff1dd, 0xc297b1, 1.63)
    this.scene.add(this.hemi)
    this.sun = new T.DirectionalLight(0xffe3b0, 2.17)
    this.sun.position.set(-6, 11, -5)
    this.scene.add(this.sun)
    this.rim = new T.DirectionalLight(0x91dfff, 0.8)
    this.rim.position.set(3, 3, 8)
    this.scene.add(this.rim)
    this.texture = new T.CanvasTexture(document.createElement('canvas'))
    this.texture.colorSpace = T.SRGBColorSpace
    const ground = new T.Mesh(
      new T.PlaneGeometry(spanX, spanY),
      new T.MeshBasicMaterial({
        map: this.texture,
      }),
    )
    ground.rotation.x = -Math.PI / 2
    this.scene.add(ground)
    this.clock = {
      value: 0,
    }
    this.tmp = new T.Object3D()
    this.tint = new T.Color()
    this.batches = {}
    const mat = new T.MeshStandardMaterial({
      flatShading: !0,
      roughness: 0.83,
      metalness: 0.04,
    })
    for (const k of shapes.concat(['glow', 'halo'])) {
      const shape = geo[k] || geo['glow' === k ? 'gem' : 'ring']
      const material =
        'disc' === k
          ? new T.MeshBasicMaterial({
              transparent: !0,
              opacity: 0.3,
              depthWrite: !1,
            })
          : geo[k]
            ? mat
            : new T.MeshBasicMaterial()
      const obj = new T.InstancedMesh(shape, material, 1300)
      obj.frustumCulled = !1
      obj.count = 0
      obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
      this.batches[k] = obj
      this.scene.add(obj)
    }
  }
  resize(w, h, dpr) {
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(w, h, !1)
  }
  add(k, c, x, h, z, w, y = w, d = w, ry = 0, rz = 0, rx = 0) {
    const b = this.batches[k]
    if (b.count >= b.instanceMatrix.count) {
      return
    }
    const i = b.count++
    const o = this.tmp
    o.position.set(x, h, z)
    o.rotation.set(rx, ry, rz, 'YXZ')
    o.scale.set(w, y, d)
    o.updateMatrix()
    b.setMatrixAt(i, o.matrix)
    b.setColorAt(i, this.tint.set(c))
  }
  scenery(t, v, map) {
    for (const b of Object.values(this.batches)) {
      b.count = 0
    }
    const put = this.add.bind(this),
      rng = random(789 * t + v + 3921),
      [, sand, rock, light, leaf] = palette[t]
    if (this.grass) {
      this.scene.remove(this.grass)
      this.grass.geometry.dispose()
      this.grass.material.dispose()
    }
    this.grass = meadow(t, v, this.clock, map)
    this.scene.add(this.grass)
    this.hemi.color.set([0xfff1db, 0xe7f7ff, 0xffd3c7, 0xcff7eb, 0xfaffea][t])
    this.sun.color.set([0xffd891, 0xcfeaff, 0xff9b66, 0xffe7a4, 0xfff4db][t])
    this.texture.image = paint(t, v, map)
    this.texture.needsUpdate = !0
    const timber = 1 === t ? '#52405a' : '#854628'
    for (let i = 0; i < 257; i++) {
      const side = rng() > 0.5 ? 1 : -1
      let x = side * (15.91 + rng() ** 1.5 * 7),
        z = 69 * (rng() - 0.5)
      if (i < 52) {
        x = 35 * rng() - 17.5
        z = side * ((side > 0 ? 35.4 : 33.1) + 4 * rng())
      }
      if (4 === t && rng() > 0.24) {
        continue
      }
      if (i < 52 && (Math.abs(x) < 6.3 || 1 === t || 3 === t || 4 === t)) {
        continue
      }
      const w = 1 + 2.7 * rng(),
        h = 0.55 + 2 * rng() + (Math.abs(x) > 10 ? 1 : 0)
      const shade = [
        ['#ac4e2a', '#a4422b', '#c25a32'],
        ['#596a90', '#507b9a', '#6288a8'],
        ['#4e3848', '#31283b', '#39283a'],
        ['#284839', '#35513f', '#385949'],
        ['#be8965', '#ac8364', '#c49577'],
      ][t][i % 3]
      put('disc', ink, x + 0.3, 0.008, z + 0.4, 1.27 * w, 1, 1.1 * w)
      put('rock', shade, x, 0, z, w, h, 0.93 * w, rng())
      put(
        'rock',
        1 === t ? '#edffff' : 3 === t ? '#528334' : 2 === t ? '#604055' : light,
        x,
        0.35 * h,
        z,
        0.83 * w,
        0.35 * h,
        0.86 * w,
      )
      2 === t && put('glow', '#ff6820', x - 0.25, 0.27 * h, z + 0.3, 0.3, h, 0.4)
    }
    for (let j = 0; j < 129; j++) {
      const edge = j % 3 ? 6.95 : t >= 3 ? 9.65 : 1 === t ? 8.35 : 7.4
      const s = j % 2 ? 1 : -1,
        x = s * (edge + 7.4 + 3.9 * rng()),
        z = 66 * (rng() - 0.5),
        f = 0.7 + 0.7 * rng()
      if (j % 3 === 0) {
        if (0 === t) {
          put('log', '#287458', x, f, z, 0.43, 2 * f, 0.4)
          put('rock', '#448554', x, 2 * f, z, 0.45)
          for (const a of [-1, 1]) {
            put('log', '#407f52', x + 0.3 * a, 0.89 * f, z, 0.29, 0.62, 0.29, 0, 1.36)
            put('log', '#408459', x + 0.54 * a, f, z, 0.28, 0.4 * f, 0.28)
            put('rock', '#e65e35', x + 0.54 * a, 1.22 * f, z, 0.22)
          }
        } else if (1 === t) {
          put('log', timber, x, 0.7, z, 0.32, 1.5, 0.32)
          for (let n = 0; n < 3; n++) {
            const h = (1.2 + 0.78 * n) * f,
              w = (2.05 - 0.44 * n) * f
            put('cone', leaf, x, h, z, w, 1.88 * f, w)
            put('cone', '#e0f6ff', x, h + 0.29 * f, z, 0.9 * w, 1.64 * f, 0.9 * w)
          }
        } else if (2 === t) {
          for (let n = 0; n < 3; n++) {
            put('log', 1 === n ? '#c56639' : '#41283a', x, 0.6 + 0.66 * n, z, 1.02, 1 === n ? 0.16 : 1.25, 1.02)
          }
          put('glow', '#ff8a19', x, 2.58, z, 0.59, 1.15, 0.54)
        } else {
          const ht = (3 === t ? 3.2 : 2.7) * f
          put('log', timber, x, ht / 2, z, 0.42, ht, 0.45, 0, 0.15 * s)
          for (let n = 0; n < 8; n++) {
            const a = (n * TAU) / 8
            put(
              'gem',
              n % 2 ? '#328752' : '#77aa36',
              x - 0.22 * s + Math.cos(a),
              ht,
              z + Math.sin(a),
              2.8,
              0.47,
              0.87,
              -a,
              0.29,
            )
          }
        }
      } else {
        for (let n = 0; n < 4; n++) {
          put(
            'gem',
            4 === t ? '#e56346' : n % 2 ? leaf : light,
            x + 0.5 * rng(),
            0.36,
            z + 0.55 * rng(),
            0.43,
            1.22,
            0.31,
            j,
            0.6 - 0.42 * n,
          )
        }
      }
    }
    for (let i = 0; i < 52; i++) {
      const x = (i % 2 ? 1 : -1) * (13.64 + rng()),
        z = 64 * rng() - 32
      put('rock', i % 2 ? rock : light, x, 0.08, z, 0.23 + 0.3 * rng(), 0.39, 0.46, z)
    }
    for (const s of [-1, 1]) {
      put('box', rock, 2 * s, 1, -32, 1, 3.5, 1)
      put('box', light, 2 * s, 2.87, -32, 1.24, 0.32, 1.24)
      put('glow', gold, 2 * s, 3.4, -32, 0.52, 1, 0.45)
      if (0 === t || 4 === t) {
        for (let n = 0; n < 5; n++) {
          put('box', timber, s * (14.28 + 0.14 * Math.sin(n)), 0.63, 2.9 * n - 6, 0.24, 1.3, 0.3)
          put('box', timber, 14.28 * s, 0.8, 2.9 * n - 4.55, 0.23, 0.18, 2.97, 0.03)
        }
      }
    }
    put('box', 1 === t ? '#588b9b' : timber, 0, 2.53, -32, 4.5, 0.42, 0.78)
    1 === t && put('cone', gold, 0, 1.65, -32, 1.52, 1.5, 1.65)
    if (0 === t) {
      put('log', '#915238', -4.4, 2, -31, 1.2, 4.4, 1.36)
      put('cone', '#803126', -4.4, 4.4, -31, 2, 1.4, 2)
    }
    landmarks(put, t, v)
    buildCover(put, map, t, v)
    this.fixed = Object.values(this.batches).map((b) => b.count)
  }
  hero(g, time) {
    const put = this.add.bind(this),
      { x, y: z } = g.p
    const side = Math.cos(g.aim) < 0 ? -1 : 1,
      swing = 0 === g.idle && g.time > 0 ? Math.sin(21 * time) : 0,
      h = 0.06 * Math.abs(swing) + 0.035 * Math.sin(5 * time)
    put('disc', '#1a101e', x + 0.25, 0.013, z + 0.38, 1.87, 1, 1.26)
    put('disc', ink, x + 0.1, 0.016, z + 0.14, 1.57, 1, 1.05)
    put('disc', ink, x + 0.18, 0.018, z + 0.04, 1.09, 1, 0.8)
    put('halo', '#ffe691', x, 0.044, z, 1.45, 1, 1.45)
    for (const s of [-1, 1]) {
      put('box', '#452b26', x + 0.22 * s, 0.22 + h, z + s * swing * 0.19, 0.29, 0.35, 0.48)
      put('rock', '#a36033', x + 0.24 * s, 0.35 + h, z + s * swing * 0.19, 0.38, 0.24, 0.4)
    }
    put('cone', '#17606a', x, 0.88 + h, z, 0.98, 1.01, 0.94)
    put('log', '#714129', x, 0.75 + h, z, 0.78, 0.16, 0.73)
    put('box', gold, x, 0.79 + h, z + 0.35, 0.21, 0.2, 0.1)
    for (let i = 0; i < 5; i++) {
      put(
        'gem',
        i % 2 ? '#e42819' : red,
        x - side * (0.35 + 0.24 * i),
        1.06 + h + 0.12 * Math.sin(6 * time + 0.8 * i),
        z - 0.12 * i,
        0.76,
        0.21,
        0.34,
        0.1,
        0.1,
      )
    }
    put('log', red, x, 1.09 + h, z, 0.94, 0.24, 0.98)
    put('rock', '#ffe8b8', x, 1.51 + h, z - 0.08, 1.25, 1.12, 1.21)
    put('cone', '#ffe8b8', x - 0.1 * side, 2.02 + h, z - 0.08, 1.02, 0.91, 1, 0, 0.28 * side)
    put('gem', '#deb47c', x - 0.47 * side, 2.28 + h, z - 0.1, 0.82, 0.42, 0.34, 0, 0.24 * side)
    put('rock', '#151627', x + 0.08 * side, 1.64 + h, z + 0.43, 1.05, 0.82, 0.69)
    for (const s of [-1, 1]) {
      put('box', '#ffe7b4', x + 0.06 * side + 0.37 * s, 1.95 + h, z + 0.47, 0.58, 0.145, 0.25, 0, 0.61 * -s)
      put('box', '#c6271c', x + 0.08 * side + 0.18 * s, 1.34 + h, z + 0.61, 0.58, 0.16, 0.15, 0, 0.23 * s)
    }
    for (const s of [-1, 1]) {
      put('glow', '#ffdc66', x + 0.12 * side + 0.17 * s, 1.8 + h, z + 0.77, 0.158, 0.244, 0.18)
    }
    const a = x + 0.68 * side,
      b = z + 0.26 + 0.11 * swing
    put('rock', '#17606a', x + 0.46 * side, 1 + h, z + 0.1, 0.38, 0.51, 0.41)
    put('log', '#996035', a, 1.18 + h, b, 0.09, 0.63, 0.08)
    for (const l of [0.67, 1.2]) {
      put('log', '#a95219', a, l + h, b, 0.54, 0.12, 0.52)
    }
    put('glow', '#ffdc55', a, 0.94 + h, b, 0.53, 0.68, 0.53)
    for (const s of [-1, 1]) {
      put('box', '#9e531b', a + 0.19 * s, 0.94 + h, b + 0.14, 0.05, 0.54, 0.06)
    }
  }
  enemy(m, t, time) {
    const put = this.add.bind(this),
      x = m.x,
      z = m.y,
      a = -m.face + Math.PI / 2
    const k = m.type,
      boss = 5 === k,
      f = boss ? 2.35 : 4 === k ? 1.6 : 2 === k ? 1.25 : 0.91
    const c =
      m.flash > 0
        ? '#ffedc4'
        : m.slow > 0
          ? '#4d99d1'
          : 1 === k
            ? '#8f425f'
            : ['#423344', '#2c5072', '#43253a', '#244652', '#bb483d'][t]
    const shell =
      m.flash > 0 ? '#ffd796' : 1 === k ? '#da6653' : ['#795566', '#6492a9', '#853b28', '#637d43', '#ea893e'][t]
    const glow = m.weak > 0 ? '#fff565' : 1 === k ? '#ffc163' : '#ff6432'
    const walk = Math.sin(10 * time + 17 * m.id),
      h = 0.51 + 0.044 * walk
    function body(kind, color, i, j, l, w, b = w, d = w, rot = 0) {
      put(
        kind,
        color,
        x + (Math.cos(a) * i + Math.sin(a) * l) * f,
        j * f,
        z + (Math.cos(a) * l - Math.sin(a) * i) * f,
        w * f,
        b * f,
        d * f,
        a,
        rot,
      )
    }
    put('disc', ink, x, 0.028, z, 1.43 * f, 1, 1.14 * f)
    body('rock', c, 0, h, 0, 1.1, 0.86, 1.13)
    body('rock', shell, 0, h + 0.23, -0.13, 0.92, 0.64, 0.98)
    for (const s of [-1, 1]) {
      for (let n = 0; n < 2; n++) {
        body('box', ink, 0.48 * s, 0.24, 0.66 * (n - 0.5) + s * walk * 0.07, 0.42, 0.22, 0.22, 0.6 * -s)
      }
      body('glow', glow, 0.18 * s, h + 0.16, 0.49, 0.19, 0.15, 0.13, 0.36 * -s)
      body('gem', k >= 4 ? gold : c, 0.39 * s, h + 0.37, -0.11, 0.26, 1 === k ? 1.12 : 0.62, 0.31, 0.66 * -s)
      ;(4 === t || boss) && body('rock', shell, 0.69 * s, h, 0.26, 0.56, 0.54, 0.72)
      if (boss) {
        if (0 === t) {
          body('cone', '#ffe8b8', 0.66 * s, 1.04, 0.38, 0.45, 1.2, 0.42, 0.78 * -s)
          body('log', red, 0.48 * s, 0.79, 0.51, 0.34, 0.16, 0.36, 0.78 * -s)
        } else if (1 === t) {
          body('box', gold, 0.53 * s, 1.25, 0.14, 0.13, 1.04, 0.14, 0.4 * -s)
          for (const n of [0, 1]) {
            body(
              'cone',
              '#d5ffff',
              s * (0.88 - 0.39 * n),
              1.62 + 0.14 * n,
              0.14,
              0.16,
              0.65,
              0.14,
              s * (n - 0.62),
            )
          }
        } else if (2 === t) {
          body('log', ink, 0.5 * s, 1.06, -0.11, 0.54, 1.15, 0.54)
          body('glow', '#ff7721', 0.5 * s, 1.64, -0.11, 0.55, 0.66 + 0.16 * walk, 0.55)
          body('glow', glow, 0.28 * s, 0.92, 0.34, 0.25)
        } else if (3 === t) {
          for (const n of [0, 1, 2]) {
            body(
              'gem',
              1 === n ? '#ff8294' : '#ba2446',
              s * (0.31 + 0.3 * n),
              1.24 - 0.3 * n,
              -0.2,
              0.64,
              1.34,
              0.36,
              -s * (0.37 + 0.48 * n),
            )
          }
        } else {
          const lift = 0.11 * Math.cos(5 * time)
          body('rock', '#b83126', 0.92 * s, 0.69 + lift, 0.64, 0.8, 0.83, 0.8)
          for (const n of [-1, 1]) {
            body('cone', '#ff9841', s * (0.92 + 0.19 * n), 1.13 + lift, 0.71, 0.31, 0.71, 0.31, -s * n * 0.36)
          }
          1 === s && body('glow', gold, 0, 1.24, -0.13, 0.68, 0.82, 0.68)
        }
      }
    }
    ;(2 === k || k >= 4) && body('gem', glow, 0, h + 0.55, 0, 0.39, 0.59, 0.45)
  }
  render(g, view, time) {
    this.clock.value = view.low ? 0 : time
    const id = 7 * (20 * g.biome + g.room) + ((g.room + g.origin) % 7)
    const changed = id !== this.id
    if (changed) {
      this.scenery(g.biome, id % 7, g.map)
      this.id = id
    }
    Object.values(this.batches).forEach((b, i) => (b.count = this.fixed[i]))
    const { w, h, u, ox, oy } = view
    const cam = this.camera
    Object.assign(cam, {
      left: -ox / u,
      right: (w - ox) / u,
      top: oy / u,
      bottom: (oy - h) / u,
    })
    cam.position.set(0, 32, 24)
    cam.lookAt(0, 0, 0)
    cam.updateProjectionMatrix()
    if (!g.biome) {
      for (let n = 0; n < 4; n++) {
        const a = (n * Math.PI) / 2 + 0.5 * time
        this.add(
          'box',
          n % 2 ? '#f6bb6e' : '#fbe1ae',
          1.23 * Math.cos(a) - 4.4,
          3.8 + 1.23 * Math.sin(a),
          -30,
          2.35,
          0.43,
          0.12,
          0,
          a,
        )
      }
    }
    for (const k of g.caches) {
      k.taken || treasure(this.add.bind(this), k, time)
    }
    g.gate && gateStones(g, time, this.add.bind(this))
    for (const m of g.enemies) {
      this.enemy(m, g.biome, time)
    }
    for (const l of g.lamps) {
      l.lit && this.add('glow', gold, l.x, 0.32, l.y, 0.5, 0.71, 0.48)
    }
    this.hero(g, time)
    if (!view.low) {
      const emit = this.add.bind(this)
      for (const f of g.fx) {
        spellMeshes(f, emit)
      }
    }
    Object.values(this.batches).forEach((b, i) => {
      const start = changed ? 0 : this.fixed[i],
        count = b.count - start
      if (count) {
        for (const attr of [b.instanceMatrix, b.instanceColor]) {
          if (attr) {
            attr.clearUpdateRanges()
            attr.addUpdateRange(start * attr.itemSize, count * attr.itemSize)
            attr.needsUpdate = !0
          }
        }
      }
    })
    this.renderer.render(this.scene, cam)
  }
}
