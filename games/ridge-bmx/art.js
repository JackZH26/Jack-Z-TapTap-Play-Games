import { positions, indices } from './coachwork.js'

import { wood, triangles, sprays } from './tree-mesh.js'

import { packed, vertexCount } from './boulder-mesh.js'

import * as T from './three.module.min.js'

export { T }

export const group = () => new T.Group(),
  vec = (x, y, z) => new T.Vector3(x, y, z)

export function rng(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296
}

const panel = new T.BufferGeometry()

panel.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    positions.map((n) => n / 10000),
    3,
  ),
)

panel.setIndex(indices)

panel.computeVertexNormals()

const geometry = {
  panel,
  chip: new T.IcosahedronGeometry(1, 0),
  box: new T.BoxGeometry(),
  cone: new T.ConeGeometry(1, 1, 9),
  sector: new T.ConeGeometry(1, 1, 2, 1, !1, 0, Math.PI / 4),
  rock: new T.IcosahedronGeometry(1, 1),
  earth: new T.IcosahedronGeometry(1, 2),
  tube: new T.CylinderGeometry(1, 1, 1, 10),
  ring: new T.TorusGeometry(1, 0.1, 7, 32),
  thin: new T.TorusGeometry(1, 0.045, 5, 32),
}

const loader = new T.TextureLoader()

export function photo(file, color = !0) {
  const t = loader.load('./' + file + '.webp')
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  color && (t.colorSpace = T.SRGBColorSpace)
  return t
}

export const turf = photo('turf')

export const cliff = photo('rock_face'),
  cliffNormal = photo('rock-normal', !1),
  dirt = photo('ochre'),
  boulderColor = photo('boulder')

const scan = new T.BufferGeometry(),
  buffer = Uint8Array.from(atob(packed), (c) => c.charCodeAt(0)).buffer

scan.setAttribute('position', new T.BufferAttribute(new Int16Array(buffer, 0, 3 * vertexCount), 3, !0))

scan.setAttribute('uv', new T.BufferAttribute(new Uint16Array(buffer, 6 * vertexCount, 2 * vertexCount), 2, !0))

scan.setIndex(new T.BufferAttribute(new Uint16Array(buffer, 10 * vertexCount), 1))

scan.computeVertexNormals()

const granite = new T.MeshStandardMaterial({
  map: boulderColor,
  roughness: 0.97,
})

granite.onBeforeCompile = (shader) => {
  const varying = 'varying vec3 rockPos, rockWeight;\n'
  shader.vertexShader =
    varying +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '\n    #include <begin_vertex>\n    rockPos=position;\n    vec3 axes=pow(abs(normal),vec3(3.));\n    rockWeight=axes/max(.0001,axes.x+axes.y+axes.z);\n  ',
    )
  shader.fragmentShader =
    varying +
    'uniform sampler2D strata;\n' +
    shader.fragmentShader.replace(
      '#include <map_fragment>',
      '\n      vec3 q=rockPos*.41;\n      vec3 grit=texture2D(strata,q.zy).rgb*rockWeight.x\n        +texture2D(strata,q.xz).rgb*rockWeight.y\n        +texture2D(strata,q.xy).rgb*rockWeight.z;\n      diffuseColor.rgb*=grit*vec3(1.48,1.18,1.)+.24*texture2D(map,vMapUv).rgb;\n    ',
    )
  shader.uniforms.strata = {
    value: cliff,
  }
}

const materials = new Map()

function material(color) {
  materials.has(color) ||
    materials.set(
      color,
      new T.MeshStandardMaterial({
        color,
        roughness: 0.91,
      }),
    )
  return materials.get(color)
}

export function shape(p, key, color, x, y, z, sx, sy, sz) {
  const m = new T.Mesh(geometry[key], material(color))
  m.position.set(x, y, z)
  m.scale.set(sx, sy, sz)
  if ('rock' === key && [0x90887b, 0xaaa28f, 0x837969].includes(color)) {
    m.geometry = scan
    m.material = granite
  }
  p.add(m)
  return m
}

function rod(p, a, b, r, c) {
  const A = vec(...a),
    B = vec(...b),
    d = B.clone().sub(A),
    m = shape(p, 'tube', c, 0, 0, 0, r, d.length(), r)
  m.position.copy(A.add(B).multiplyScalar(0.5))
  m.quaternion.setFromUnitVectors(vec(0, 1, 0), d.normalize())
  return m
}

const detailStone = geometry.chip

const paintedParts = new T.MeshStandardMaterial({
  roughness: 0.78,
})

export function batch(root) {
  root.updateMatrixWorld(!0)
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map()
  root.traverse((m) => {
    if (!m.isMesh) {
      return
    }
    const plain = materials.get(m.material.color.getHex()) === m.material && !m.material.map
    const finish = plain ? paintedParts : m.material
    const key = m.geometry.uuid + finish.uuid
    sets.has(key) ||
      sets.set(key, {
        geometry: m.geometry,
        finish,
        parts: [],
      })
    sets.get(key).parts.push(m)
  })
  root.clear()
  const transform = new T.Matrix4()
  for (const { geometry, finish, parts } of sets.values()) {
    const nearOnly = (part) =>
      part.geometry === detailStone || (finish === paintedParts && part.scale.lengthSq() < 0.088)
    parts.sort((a, b) => Number(nearOnly(a)) - Number(nearOnly(b)))
    const mesh = new T.InstancedMesh(geometry, finish, parts.length)
    const distantCount = parts.findIndex(nearOnly)
    ;-1 !== distantCount && (mesh.userData.distantCount = distantCount)
    parts.forEach((part, i) => {
      mesh.setMatrixAt(i, transform.multiplyMatrices(inv, part.matrixWorld))
      finish === paintedParts && mesh.setColorAt(i, part.material.color)
    })
    ;-1 !== distantCount && mesh.computeBoundingSphere()
    root.add(mesh)
  }
  return root
}

const leafMaterial = new T.MeshLambertMaterial({
  vertexColors: !0,
  side: T.DoubleSide,
})

function crown(seed) {
  const random = rng(seed),
    positions = [],
    colors = [],
    indices = []
  for (let i = 0; i < 116; i++) {
    const az = random() * Math.PI * 2,
      up = 2 * random() - 1,
      dist = Math.cbrt(random()),
      ring = Math.sqrt(1 - up * up)
    const x = dist * ring * Math.cos(az),
      z = dist * ring * Math.sin(az),
      y = dist * up
    const yaw = 6.28 * random(),
      dx = Math.cos(yaw),
      dz = Math.sin(yaw),
      reach = 0.19 + 0.19 * random(),
      width = 0.1 + 0.1 * random()
    const n = positions.length / 3
    positions.push(
      x,
      y,
      z,
      x + dx * reach * 0.42 - dz * width,
      y + 0.06,
      z + dz * reach * 0.42 + dx * width,
      x + dx * reach,
      y + 0.015,
      z + dz * reach,
      x + dx * reach * 0.42 + dz * width,
      y - 0.045,
      z + dz * reach * 0.42 - dx * width,
    )
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
    const shade = new T.Color().setHSL(
      0.211 + 0.045 * random(),
      0.3 + 0.15 * random(),
      0.18 + 0.11 * (up + 1) + 0.07 * random(),
    )
    shade.convertSRGBToLinear()
    for (let j = 0; j < 4; j++) {
      colors.push(shade.r, shade.g, shade.b)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

const crowns = [crown(731), crown(413)]

function bytes(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer
}

const trunkGeometry = new T.BufferGeometry()

trunkGeometry.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    Array.from(new Int16Array(bytes(wood)), (n) => n / 5000),
    3,
  ),
)

trunkGeometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes(triangles)), 1))

trunkGeometry.computeVertexNormals()

const canopyGeometry = new T.BufferGeometry(),
  sprayPositions = [],
  sprayUV = [],
  sprayColors = [],
  sprayIndex = [],
  sprayRng = rng(911)

const locations = new Int16Array(bytes(sprays))

for (let i = 0; i < locations.length; i += 3) {
  const x = locations[i] / 5000,
    y = locations[i + 1] / 5000,
    z = locations[i + 2] / 5000
  const angle = sprayRng() * Math.PI * 2,
    lean = 1.45 * (sprayRng() - 0.5),
    w = 0.28 + 0.32 * sprayRng(),
    h = w * (0.62 + 0.31 * sprayRng()),
    n = sprayPositions.length / 3
  const tone = new T.Color(0xf8ffbe).multiplyScalar(1.3 + (1.3 * y) / 5 + 0.55 * sprayRng())
  for (const [u, v] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    sprayPositions.push(
      x + u * w * Math.cos(angle) - v * h * Math.sin(lean) * Math.sin(angle),
      y + v * h * Math.cos(lean),
      z + u * w * Math.sin(angle) + v * h * Math.sin(lean) * Math.cos(angle),
    )
    sprayUV.push((u + 1) / 2, (v + 1) / 2)
    sprayColors.push(tone.r, tone.g, tone.b)
  }
  sprayIndex.push(n, n + 1, n + 2, n, n + 2, n + 3)
}

canopyGeometry.setAttribute('position', new T.Float32BufferAttribute(sprayPositions, 3))

canopyGeometry.setAttribute('color', new T.Float32BufferAttribute(sprayColors, 3))

canopyGeometry.setAttribute('uv', new T.Float32BufferAttribute(sprayUV, 2))

canopyGeometry.setIndex(sprayIndex)

canopyGeometry.computeVertexNormals()

const canopyMaterial = new T.MeshLambertMaterial({
  map: photo('spray'),
  vertexColors: !0,
  side: T.DoubleSide,
  alphaTest: 0.28,
  emissive: 0x314932,
  emissiveIntensity: 0.6,
})

export function tree(parent, x, y, z, size, rand) {
  const root = group()
  parent.add(root)
  root.position.set(x, y, z)
  root.rotation.y = 6.28 * rand()
  if (rand() < 0.82) {
    root.scale.set(size * (0.67 + 0.18 * rand()), size * (0.64 + 0.18 * rand()), size * (0.63 + 0.17 * rand()))
    root.add(new T.Mesh(trunkGeometry, material(0x806e55)), new T.Mesh(canopyGeometry, canopyMaterial))
    return root
  }
  const broad = rand() > 0.45,
    h = broad ? 2.7 : 3.35
  root.scale.setScalar(size)
  rod(root, [0, -0.07, 0], [0.09, 0.54 * h, 0.03], 0.095, 0x655444)
  rod(root, [0.09, 0.54 * h, 0.03], [-0.07, 0.91 * h, 0.05], 0.052, 0x786953)
  for (let j = 0; j < 8; j++) {
    const t = j / 8,
      a = 2.4 * j + 0.42 * rand(),
      span = (broad ? 0.84 : 0.61) * (1 - 0.73 * t),
      cx = Math.cos(a) * span,
      cz = Math.sin(a) * span,
      cy = h * (0.49 + 0.52 * t)
    rod(root, [0.06, cy - 0.58, 0.02], [0.6 * cx, cy - 0.23, 0.6 * cz], 0.047, 0x77644d)
    rod(root, [0.6 * cx, cy - 0.23, 0.6 * cz], [cx, cy, cz], 0.031, 0x827257)
    const m = new T.Mesh(crowns[j % 2], leafMaterial)
    m.position.set(cx, cy, cz)
    const r = (broad ? 0.72 : 0.64) * (1 - 0.33 * t)
    m.scale.set(r, r * (broad ? 0.72 : 0.89), 0.95 * r)
    m.rotation.y = a
    root.add(m)
  }
  return root
}

export function stone(p, x, y, z, size, rand) {
  const rock = shape(
    p,
    'rock',
    [0x90887b, 0xaaa28f, 0x837969][Math.floor(3 * rand())],
    x,
    y,
    z,
    size,
    size * (0.62 + 0.5 * rand()),
    0.82 * size,
  )
  rock.rotation.set(rand(), 6 * rand(), 0.3 * rand())
  return rock
}

export { rider } from './motorcycle.js'

export const laneX = (s) => 1.6 * Math.sin(0.048 * s) + 2.7 * Math.sin(0.019 * s)

export const height = (s) => 0.9 * Math.sin(0.085 * s) + 1.6 * Math.sin(0.035 * s)

export const soil = new T.MeshStandardMaterial({
  map: dirt,
  vertexColors: !0,
  roughness: 0.98,
  side: T.DoubleSide,
})

export function surface(p, rows) {
  const pos = [],
    col = [],
    uv = [],
    idx = []
  rows.forEach((row, i) =>
    row.forEach(([x, y, z, color, u, v], j) => {
      pos.push(x, y, z)
      const c = new T.Color(color)
      col.push(c.r, c.g, c.b)
      uv.push(u, v)
      if (i && j) {
        let d = i * row.length + j,
          a = d - row.length - 1
        idx.push(a, d - 1, a + 1, a + 1, d - 1, d)
      }
    }),
  )
  let g = new T.BufferGeometry()
  for (const [k, data, n] of [
    ['position', pos, 3],
    ['color', col, 3],
    ['uv', uv, 2],
  ]) {
    g.setAttribute(k, new T.Float32BufferAttribute(data, n))
  }
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = new T.Mesh(g, soil)
  p.add(m)
  return m
}

const tau = 2 * Math.PI

export const seamLatitude = (a) => 0.68 * Math.sin(2 * a + 0.33)

function mound(a, center, width, height) {
  const angle = Math.atan2(Math.sin(a - center), Math.cos(a - center))
  if (Math.abs(angle) >= width) {
    return 0
  }
  const t = 1 - (angle / width) ** 2
  return height * t * t * t
}

export const trailRadius = (a) => 5 + mound(a, 1.32, 0.32, 0.46) + mound(a, 4.82, 0.25, 0.29)

function radial(a, latitude) {
  return vec(Math.sin(latitude), Math.cos(latitude) * Math.cos(a), Math.cos(latitude) * Math.sin(a))
}

const seamSamples = Array.from(
  {
    length: 480,
  },
  (_, i) => {
    const a = (tau * i) / 480
    return radial(a, seamLatitude(a))
  },
)

function clearance(n) {
  let best = -1
  for (const c of seamSamples) {
    best = Math.max(best, c.dot(n))
  }
  return 5 * Math.acos(Math.min(1, best))
}

function groundRadius(a, l, edge) {
  const outside = T.MathUtils.smoothstep(edge, 0.72, 1.62)
  const land = 0.13 * Math.sin(3 * a + 2 * l) * Math.cos(l) ** 2 + 0.12 * Math.cos(5 * l + 2 * a) * Math.cos(l)
  return 5 + (trailRadius(a) - 5) * (1 - outside) + land * outside
}

export function seamPoint(a) {
  return radial(a, seamLatitude(a)).multiplyScalar(trailRadius(a))
}

const distanceTable = [0]

let previousPoint = seamPoint(0)

for (let i = 1; i <= 1024; i++) {
  const point = seamPoint((tau * i) / 1024)
  distanceTable.push(distanceTable[i - 1] + point.distanceTo(previousPoint))
  previousPoint = point
}

export function seamAngle(distance) {
  const total = distanceTable[1024],
    d = T.MathUtils.euclideanModulo(distance, total)
  let low = 0,
    high = 1024
  while (high - low > 1) {
    const mid = (low + high) >> 1
    distanceTable[mid] <= d ? (low = mid) : (high = mid)
  }
  return (tau * (low + (d - distanceTable[low]) / (distanceTable[high] - distanceTable[low]))) / 1024
}

export function planet(makeFir, makeStand) {
  const p = group(),
    props = group(),
    rand = rng(211)
  p.add(props)
  const rows = [],
    masks = []
  for (let i = 0; i <= 168; i++) {
    const a = (tau * i) / 168,
      row = []
    for (let k = 0; k <= 88; k++) {
      const l = (k / 88 - 0.5) * Math.PI,
        n = radial(a, l),
        edge = clearance(n),
        r = groundRadius(a, l, edge)
      const wear = T.MathUtils.smoothstep(edge, 0.59 + 0.055 * Math.sin(11 * a), 0.92 + 0.07 * Math.sin(7 * a))
      const rut = Math.exp(-((edge - 0.28) ** 2) / 0.008)
      const snowCap = T.MathUtils.smoothstep(n.x, 0.38, 0.74)
      const c = new T.Color(0xffab6a)
        .lerp(new T.Color(0xbc946d), 0.48 * rut)
        .lerp(new T.Color(0xb9cf80), wear)
        .lerp(new T.Color(0xd0eaff), snowCap)
      row.push([n.x * r, n.y * r, n.z * r, c.getHex(), (i / 168) * 12, (k / 88) * 6])
      masks.push(wear, snowCap)
    }
    rows.push(row)
  }
  const globe = surface(p, rows)
  globe.geometry.setAttribute('meadow', new T.Float32BufferAttribute(masks, 2))
  globe.material = soil.clone()
  globe.material.onBeforeCompile = (shader) => {
    shader.uniforms.turfMap = {
      value: turf,
    }
    shader.vertexShader =
      'attribute vec2 meadow;varying vec2 vMeadow;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMeadow=meadow;')
    shader.fragmentShader =
      'uniform sampler2D turfMap;varying vec2 vMeadow;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        'vec3 path = texture2D(map,vMapUv).rgb; vec3 grass = texture2D(turfMap,vMapUv).rgb; diffuseColor.rgb *= mix(mix(.45+path*.9,.33+grass*1.3,vMeadow.x),vec3(.73+.23*vMeadow.x),vMeadow.y);',
      )
  }
  for (let i = 0; i < 148; i++) {
    const a = rand() * tau,
      l = Math.asin(2 * rand() - 1),
      n = radial(a, l),
      edge = clearance(n)
    if (edge < 1.62) {
      continue
    }
    const q = group()
    props.add(q)
    q.position.copy(n).multiplyScalar(groundRadius(a, l, edge) - 0.035)
    q.quaternion.setFromUnitVectors(vec(0, 1, 0), n)
    if (n.x > 0.46 && i % 3 !== 1) {
      makeFir(q, 0.38 + 0.31 * rand())
    } else if (i % 15 === 0 && n.x < -0.12) {
      q.scale.setScalar(0.35)
      makeStand(q, 0, 0, 0, 1, i % 2 === 0)
    } else {
      i % 2 === 0 ? tree(q, 0, 0, 0, 0.46 + 0.46 * rand(), rand) : stone(q, 0, 0, 0, 0.26 + 0.55 * rand(), rand)
    }
  }
  const bank = group()
  props.add(bank)
  const lakeNormal = vec(3.55, 2.8, -2.04).normalize()
  bank.position
    .copy(lakeNormal)
    .multiplyScalar(
      groundRadius(Math.atan2(lakeNormal.z, lakeNormal.y), Math.asin(lakeNormal.x), clearance(lakeNormal)),
    )
  bank.quaternion.setFromUnitVectors(vec(0, 1, 0), lakeNormal)
  const water = shape(bank, 'earth', 0x377d76, 0, 0.13, 0, 1.35, 0.12, 1.08)
  water.material.roughness = 0.27
  for (let k = 0; k < 20; k++) {
    const a = (k * Math.PI) / 10
    stone(bank, 1.28 * Math.cos(a), 0.13, 1.01 * Math.sin(a), 0.19 + 0.19 * rand(), rand)
  }
  for (let k = 0; k < 11; k++) {
    shape(bank, 'box', k % 3 === 0 ? 0x99774d : 0xa58a61, 0.13 * k - 0.55, 0.32, 0.35, 0.12, 0.065, 0.37)
  }
  for (const a of [0.61, 2.7, 4.4, 5.4]) {
    const ledge = group()
    props.add(ledge)
    const n = vec(3.6, 3.2 * Math.cos(a), 3.2 * Math.sin(a)).normalize()
    if (clearance(n) < 2.1) {
      continue
    }
    ledge.position.copy(n).multiplyScalar(groundRadius(a, Math.asin(n.x), clearance(n)) - 0.16)
    ledge.quaternion.setFromUnitVectors(vec(0, 1, 0), n)
    const rock = stone(ledge, 0, 0.09, 0, 1.07, rand)
    shape(ledge, 'rock', 0xdfeeff, 0.04, 0.86, 0, 1.14, 0.58, 0.89)
    rock.scale.set(1.5, 1.32, 1.12)
    rock.rotation.z = 0.32
    tree(ledge, -0.75, 0.35, -0.48, 0.47, rand)
  }
  batch(props)
  return p
}
