import { T, cliff, cliffNormal, height, group, laneX, shape, rng, vec } from './art.js'

import { areaIndex, cover, length, vergeHeight } from './landscape.js'

import { refreshmentStand, wind } from './alpine.js'

const atlas = new T.TextureLoader().load('./forest.webp')

atlas.colorSpace = T.SRGBColorSpace

atlas.anisotropy = 4

const foliage = new T.MeshBasicMaterial({
  map: atlas,
  side: T.DoubleSide,
  vertexColors: !0,
  alphaTest: 0.47,
})

foliage.onBeforeCompile = (shader) => {
  shader.uniforms.wind = wind
  shader.vertexShader =
    'attribute float flex; uniform float wind;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.x += flex*sin(wind*1.8 + position.x*.54 + position.z*.3);',
    )
}

class Grove {
  points = []
  colors = []
  uvs = []
  flex = []
  indices = []
  plant(tile, x, y, z, width, h, angle, light) {
    const tree = tile < 8
    const base = this.flex.length,
      extent = tree ? 0.965 : tile < 12 ? 0.865 : 0.79
    const top = tree ? 0.016 : 0.125
    const column = tile % 4,
      row = Math.floor(tile / 4)
    const dx = Math.cos(angle),
      dz = Math.sin(angle)
    for (let level = 0; level <= 2; level++) {
      for (let i = 0; i < 3; i++) {
        const u = 0.5 * i,
          v = 0.5 * level
        const a = (u - 0.5) * width,
          b = 1 === i ? v * width * 0.14 : 0
        this.points.push(x + dx * a + dz * b, y + h * v, z - dz * a + dx * b)
        this.uvs.push((column + 0.007 + 0.986 * u) / 4, 1 - (row + extent + (top - extent) * v) / 4)
        const tint = light * (0.7 + 0.36 * v)
        this.colors.push(tint, tint, 0.98 * tint)
        this.flex.push(v * v * (tree ? 0.055 : 0.036))
        if (level && i) {
          const k = base + 3 * level + i
          this.indices.push(k - 4, k - 3, k, k - 4, k, k - 1)
        }
      }
    }
  }
  mount(parent, trees) {
    if (!this.indices.length) {
      return
    }
    const g = new T.BufferGeometry()
    for (const [name, data, size] of [
      ['position', this.points, 3],
      ['uv', this.uvs, 2],
      ['color', this.colors, 3],
      ['flex', this.flex, 1],
    ]) {
      g.setAttribute(name, new T.Float32BufferAttribute(data, size))
    }
    g.setIndex(this.indices)
    const mesh = new T.Mesh(g, foliage)
    mesh.castShadow = trees
    parent.add(mesh)
    return mesh
  }
}

function ground(s, x) {
  const a = 2 * Math.floor(s / 2)
  const side = Math.sign(x),
    off = Math.abs(x)
  const edges = [3.35, 4, 5, 7, 11, 18]
  const i = edges.findIndex((k) => k >= off)
  const l = edges[Math.max(0, i - 1)],
    r = edges[Math.max(1, i)]
  const y = (u) => T.MathUtils.lerp(vergeHeight(u, side * l), vergeHeight(u, side * r), (off - l) / (r - l))
  return T.MathUtils.lerp(y(a), y(a + 2), 0.5 * (s - a))
}

function beam(p, from, to, r, color) {
  const delta = to.clone().sub(from)
  const o = shape(p, 'tube', color, 0, 0, 0, r, delta.length(), r)
  o.position.lerpVectors(from, to, 0.5)
  o.quaternion.setFromUnitVectors(vec(0, 1, 0), delta.normalize())
  return o
}

function fence(parent, start, side, from, count) {
  let prev
  for (let i = 0; i <= count; i++) {
    const s = start + from + 2.4 * i,
      offset = 3.88 * side
    const pos = vec(laneX(s) + offset, ground(s, offset) + 0.53, start - s)
    shape(parent, 'tube', 0x805033, pos.x, pos.y - 0.28, pos.z, 0.085, 0.93, 0.085)
    shape(parent, 'tube', 0xe2b57e, pos.x, pos.y + 0.19, pos.z, 0.084, 0.025, 0.084)
    if (prev) {
      beam(parent, prev, pos, 0.055, 0xb48154)
      beam(parent, prev.clone().setY(prev.y - 0.28), pos.clone().setY(pos.y - 0.28), 0.037, 0x93633f)
    }
    prev = pos
  }
}

function logs(parent, start) {
  const s = start + 19,
    x = laneX(s) - 4.45,
    y = ground(s, -4.45)
  for (const [dx, dy] of [
    [-0.25, 0.14],
    [0.18, 0.14],
    [0, 0.49],
  ]) {
    shape(parent, 'tube', 0x73432a, x + dx, y + dy, -19, 0.21, 3.2, 0.21).rotation.x = Math.PI / 2
    shape(parent, 'tube', 0xe2b576, x + dx, y + dy, -17.39, 0.179, 0.024, 0.179).rotation.x = Math.PI / 2
    shape(parent, 'tube', 0xb57647, x + dx, y + dy, -17.37, 0.113, 0.013, 0.113).rotation.x = Math.PI / 2
    for (const dz of [-1.1, 1.1]) {
      shape(parent, 'tube', 0xc29765, x + dx, y + dy, -19 + dz, 0.217, 0.069, 0.217).rotation.x = Math.PI / 2
    }
  }
}

const crag = new T.MeshStandardMaterial({
  vertexColors: !0,
  roughness: 0.96,
  flatShading: !0,
  map: cliff,
  normalMap: cliffNormal,
  normalScale: new T.Vector2(0.48, 0.48),
})

crag.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    '\n    vec3 grain=texture2D(map,vMapUv).rgb;\n    diffuseColor.rgb*=vec3(.39)+grain*3.05;\n  ',
  )
}

function lookout(s) {
  const i = Math.floor(s / length)
  return i * length + (i % 2 === 0 ? 10 : 23) + (i % 3) * 1.6
}

function ledge(s, level) {
  const cut = cover(s, 1),
    ridge = cover(s, 2),
    snow = cover(s, 3)
  const inset =
    Math.floor(s / length) % 2 === 0 ? 1 - T.MathUtils.smoothstep(Math.abs(s - lookout(s)), 2.2, 5) : 0
  const fold = Math.sin(0.38 * s) + 0.55 * Math.sin(0.93 * s + 0.34 * level) + 0.23 * Math.sin(3.43 * s + level)
  const x = -4.92 - 0.61 * level - 1.61 * inset + 0.3 * fold
  const h = (2.79 + 2.3 * cut + 0.57 * Math.cos(0.47 * s) + 0.47 * Math.sin(0.18 * s)) * (1 - 0.86 * ridge)
  const y = height(s) - 0.65 + h * level * 0.25 + 0.17 * Math.sin(0.83 * s + level) - 0.59 * ridge * level
  return {
    x,
    y,
    cut,
    snow,
    ridge,
  }
}

function shelves(parent, start) {
  const positions = [],
    colors = [],
    uvs = [],
    indices = []
  const red = new T.Color(0xc76d50),
    limestone = new T.Color(0xb6ad98),
    granite = new T.Color(0x7c8899)
  const grass = new T.Color(0x849742),
    white = new T.Color(0xe1f2ff)
  for (let i = 0; i < 4; i++) {
    const cols = 32
    for (let j = 0; j <= cols; j++) {
      const s = start + j,
        a = ledge(s, i),
        b = ledge(s, i + 1)
      const n = positions.length / 3,
        split = 0.16 * Math.sin(2.57 * s + i)
      const lip = b.x + 0.46 + split,
        y = b.y - 0.11 + 0.057 * Math.sin(2.19 * s)
      const rock = red.clone().lerp(limestone, a.cut).lerp(granite, a.snow)
      const rim = rock
        .clone()
        .lerp(grass, (0.32 + 0.25 * Math.sin(0.9 * s + 1.9 * i)) * (1 - a.cut))
        .lerp(white, a.snow)
      const ox = laneX(s)
      const outline = [
        [a.x - 0.04, a.y - 0.1, rock, 0.42],
        [a.x + 0.15 + split, a.y + 0.09, rock, 0.74],
        [lip + 0.13, y - 0.12, rock, 1.18],
        [lip, y, rock, 0.98],
        [b.x, b.y, rim, 0.96],
        [3 === i ? b.x - 1.9 : b.x - 0.1, 3 === i ? ground(s, b.x - 1.9) - 0.45 : b.y - 0.09, rim, 0.69],
      ]
      for (const [x, h, c, shade] of outline) {
        positions.push(x + ox, h, start - s)
        const light = shade * (0.94 + 0.12 * Math.sin(21 * i + 0.94 * s))
        colors.push(c.r * light, c.g * light, c.b * light)
        uvs.push(0.41 * (s + 0.28 * x), 0.52 * h - 0.09 * x)
      }
      for (let k = 0; j && k < 5; k++) {
        const t = n + k
        indices.push(t - 6, t, t - 5, t - 5, t, t + 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, crag)
  mesh.castShadow = mesh.receiveShadow = !0
  parent.add(mesh)
}

const distantSlope = new T.MeshBasicMaterial({
  vertexColors: !0,
  side: T.DoubleSide,
})

function ridges(parent, start, trees, rand) {
  const pos = [],
    colors = [],
    indices = []
  for (let k = 0; k < 2; k++) {
    const far = 1 === k
    for (let j = 0; j <= 16; j++) {
      const s = start + 2 * j
      const ridge = cover(s, 2),
        winter = cover(s, 3),
        t = far ? 1 : 0
      const x = 17 + 12 * t + 2.3 * Math.sin(0.13 * s + 1.4 * k)
      const y =
        height(s) -
        5 +
        2.7 * t +
        1.6 * Math.sin(0.16 * s + 2 * k) +
        0.9 * Math.cos(0.23 * s + k) +
        0.3 * Math.sin(1.7 * s) -
        6.0 * ridge
      const n = pos.length / 3
      pos.push(x - 6, y - 10, start - s, x, y, start - s)
      const c = new T.Color(far ? 0x6695ab : 0x447e70).lerp(new T.Color(0xc0d9ea), 0.9 * winter)
      c.multiplyScalar(0.9 + 0.21 * Math.sin(0.4 * s + k))
      colors.push(0.51 * c.r, 0.62 * c.g, 0.74 * c.b, c.r, c.g, c.b)
      j && indices.push(n - 2, n - 1, n, n, n - 1, n + 1)
      if (j && ridge < 0.3) {
        const h = 1.8 + 1.64 * rand()
        trees.plant(winter > 0.5 ? 4 : 1, x, y - 0.46, start - s, h, h, 0.25, 0.6 + 0.21 * rand())
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  parent.add(new T.Mesh(g, distantSlope))
}

export function scenery(parent, decor, index, seed) {
  const start = index * length,
    zone = areaIndex(start)
  const rand = rng(seed ^ Math.imul(index + 7, 67327))
  const trees = new Grove(),
    grass = new Grove()
  const side = index % 2 === 0 ? -1 : 1
  const stop = lookout(start)
  const station = 5.08 * side
  let deckY = ground(stop, station)
  for (const x of [-0.94, 0.94]) {
    for (const z of [-1.67, 1.67]) {
      deckY = Math.max(deckY, ground(stop - z, station + x))
    }
  }
  const kiosk = group()
  decor.add(kiosk)
  kiosk.position.set(laneX(stop) + station, deckY, start - stop)
  kiosk.rotation.y = -Math.atan(0.5 * (laneX(stop + 1) - laneX(stop - 1)))
  refreshmentStand(kiosk, 0, 0, 0, side, Math.abs(index) % 3 === 2)
  for (const x of [-0.86, 0.86]) {
    for (const z of [-1.57, 1.57]) {
      const h = Math.max(0.26, deckY - ground(stop - z, station + x) + 0.32)
      shape(kiosk, 'box', 0x594031, x, 0.5 * -h, z, 0.14, h, 0.14)
      shape(kiosk, 'rock', 0x9a8975, x, 0.24 - h, z, 0.32, 0.26, 0.32)
    }
  }
  fence(decor, start, 1, 2, 2 === zone ? 11 : side > 0 ? 10 : 6)
  2 === zone && fence(decor, start, -1, 14, 6)
  0 === zone && index % 2 === 1 && logs(decor, start)
  shelves(parent, start)
  ridges(parent, start, trees, rng(seed ^ Math.imul(index + 1, 14821)))
  if (0 === zone && side > 0) {
    const x = laneX(stop + 4.0) + 6.58
    trees.plant(2, x, ground(stop + 4, 6.58) - 0.18, start - stop - 4, 5.6, 6.9, -0.12, 1.08)
  }
  for (const bank of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const s = start + ((j + rand()) * length) / 12
      const offset = bank * (bank < 0 ? 6.85 + 4.2 * rand() : 5.92 + 6.8 * rand())
      if (bank === side && Math.abs(s - stop) < 6.6) {
        continue
      }
      if ((2 === zone || bank > 0) && j % 6 < 3) {
        continue
      }
      if (1 === zone && j % 3 !== 0) {
        continue
      }
      const snowy = rand() < cover(s, 3),
        pine = bank < 0 || rand() < 0.39
      const tile = snowy ? 4 + (j % 2) : pine ? [0, 1, 7][j % 3] : [2, 3, 6][j % 3]
      const h = (pine ? (bank < 0 ? 7.1 : 5.5) : 4.3) * (0.6 + 0.8 * rand())
      const w = Math.min(h * (pine ? 0.86 : 1.02), 1.95 * (Math.abs(offset) - 3.5))
      const x = laneX(s) + offset,
        y = bank < 0 ? Math.max(ground(s, offset), ledge(s, 4).y - 0.56) : ground(s, offset)
      trees.plant(tile, x, y - 0.18, start - s, w, h, -0.17 * bank + 0.2 * rand(), 0.77 + 0.32 * rand())
      pine &&
        !snowy &&
        bank < 0 &&
        shape(decor, 'tube', 0x68452e, x, y + 0.04 * h - 0.38, start - s, 0.017 * h, 0.5 * h + 1.2, 0.017 * h)
    }
    for (let j = 0; j < 152; j++) {
      const s = start + rand() * length,
        offset = bank * (3.4 + rand() ** 2 * 2.99)
      const x = laneX(s) + offset,
        y = ground(s, offset),
        z = start - s
      if (bank === side && Math.abs(s - stop) < 3.0 && Math.abs(offset) > 3.47) {
        continue
      }
      const snowy = rand() < cover(s, 3)
      if (j % 4 === 0 || (1 === zone && j % 2 === 0)) {
        const size = 0.037 + rand() ** 2 * 0.24
        const color = snowy ? 0xd3e2f5 : [0x97755c, 0xc09a78, 0xe5bd8c, 0x765c49][j % 4 || j % 3]
        shape(decor, 'chip', color, x, y, z, size, 0.62 * size, 0.87 * size).rotation.y = 6 * rand()
      } else {
        if (snowy && j % 7 !== 0) {
          continue
        }
        const shrub = Math.abs(offset) > 4.24 && j % 3 !== 0
        const tile = snowy ? 14 : shrub ? [12, 13, 15][j % 3] : [8, 9, 10, 8, 11, 9, 8][j % 7]
        const size = shrub ? 0.52 + 0.71 * rand() : 0.2 + 0.34 * rand()
        grass.plant(tile, x, y - 0.08, z, 1.43 * size, 0.94 * size, 1.8 * rand() - 0.9, 0.73 + 0.38 * rand())
      }
    }
  }
  for (let j = 0; j < 56; j++) {
    const s = start + rand() * length,
      shoulder = (j % 2 ? 1 : -1) * (2.71 + 0.71 * rand())
    if (cover(s, 3) > 0.5) {
      continue
    }
    const r = 0.014 + rand() ** 2 * 0.065
    shape(
      decor,
      'chip',
      [0xbd754b, 0xdfab7d, 0x966042][j % 3],
      laneX(s) + shoulder,
      ground(s, 3.35),
      start - s,
      1.28 * r,
      0.66 * r,
      r,
    ).rotation.y = 6 * rand()
  }
  trees.mount(parent, !0)
  return grass.mount(parent, !1)
}
