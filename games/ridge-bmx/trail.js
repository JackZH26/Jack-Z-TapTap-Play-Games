import { T, group, shape, batch, stone, surface, rng, laneX, height } from './art.js'

import { length, spacing, areaIndex, fadeDistant, surfaceRow, finishGround } from './landscape.js'

import { scenery } from './wayside.js'

const painted = Object.fromEntries(
  ['gate-board', 'pine-bark', 'ranger-badge'].map((name) => {
    const map = new T.TextureLoader().load('./' + name + '.webp')
    map.colorSpace = T.SRGBColorSpace
    return [
      name,
      new T.MeshStandardMaterial({
        map,
        roughness: 0.92,
      }),
    ]
  }),
)

painted['pine-bark'].map.wrapT = T.RepeatWrapping

painted['pine-bark'].map.repeat.y = 4

function rockfall(p, x, y, z, rand) {
  for (const side of [-1, 1]) {
    const block = stone(p, x + 0.27 * side, y + 0.32, z, 0.63, rand)
    block.scale.x *= 0.72
    block.rotation.z = 0.2 * side
    shape(p, 'rock', 0x7b8051, x + 0.26 * side, y + 0.57, z, 0.26, 0.065, 0.28)
  }
  for (let i = 0; i < 6; i++) {
    stone(p, x + 1.35 * (rand() - 0.5), y + 0.06, z + 1.5 * (rand() - 0.5), 0.09 + 0.08 * rand(), rand)
  }
}

function parkedTruck(parent, x, y, z, lane, slope) {
  const car = group()
  parent.add(car)
  car.position.set(x, y, z)
  car.rotation.set(slope, 0.045 * lane, 0)
  const trim = 0x39433e
  const box = (c, x, y, z, w, h, d) => shape(car, w > 0.8 && d > 0.4 ? 'panel' : 'box', c, x, y, z, w, h, d)
  box(trim, 0, 0.32, 0, 1.09, 0.18, 2.52)
  box(3632488, 0, 0.6, 0, 1.4, 0.35, 2.88)
  box(3632488, 0, 0.81, -1.03, 1.36, 0.18, 0.78)
  box(0x526b70, 0, 1.04, -0.29, 1.17, 0.59, 0.91)
  box(14077876, 0, 1.37, -0.28, 1.31, 0.11, 1.04)
  for (const side of [-1, 1]) {
    for (const z of [-0.74, 0.18]) {
      box(3632488, 0.598 * side, 1.06, z, 0.07, 0.58, 0.067)
    }
    box(3632488, 0.61 * side, 1.06, -0.18, 0.06, 0.58, 0.043)
    box(trim, 0.724 * side, 0.81, -0.13, 0.04, 0.041, 0.16)
    box(trim, 0.72 * side, 1.12, -0.59, 0.15, 0.09, 0.115)
    box(3632488, 0.65 * side, 0.87, 0.83, 0.12, 0.33, 1.14)
    for (const axle of [-0.91, 0.9]) {
      const tire = shape(car, 'tube', 0x292c29, 0.678 * side, 0.32, axle, 0.306, 0.17, 0.306)
      tire.rotation.z = Math.PI / 2
      const hub = shape(car, 'tube', 0xa5a699, 0.77 * side, 0.32, axle, 0.168, 0.023, 0.168)
      hub.rotation.z = Math.PI / 2
    }
    box(0xb05038, 0.566 * side, 0.75, 1.451, 0.155, 0.16, 0.03)
    box(14077876, 0.51 * side, 0.73, -1.451, 0.2, 0.12, 0.03)
  }
  box(trim, 0, 0.79, 0.81, 1.17, 0.05, 1.02)
  box(3632488, 0, 0.88, 1.404, 1.29, 0.29, 0.08)
  box(14077876, 0, 0.45, 1.474, 1.39, 0.106, 0.09)
  box(0xe5d4a0, 0, 0.69, 1.451, 0.31, 0.088, 0.02)
  for (const side of [-1, 1]) {
    box(14077876, 0.704 * side, 0.71, -0.43, 0.018, 0.075, 1.68)
    box(14077876, 0.71 * side, 0.73, -0.26, 0.024, 0.24, 0.21).material = painted['ranger-badge']
    box(trim, 0.49 * side, 1.18, 0.73, 0.046, 0.73, 0.05)
    box(0xb5afa3, 0.26 * side, 1.55, 0.68, 0.049, 0.072, 1.62)
    box(trim, 0.48 * side, 1.52, 0.7, 0.05, 0.055, 1.32)
    box(0xff951c, 0.26 * side, 1.48, -0.3, 0.18, 0.09, 0.19)
  }
  for (let i = 0; i < 6; i++) {
    box(0xb5afa3, 0, 1.54, 0.01 + 0.257 * i, 0.53, 0.037, 0.042)
  }
  for (const off of [-0.27, 0.14]) {
    box(0xde6727, off, 0.91, 0.8, 0.34, 0.24, 0.67)
    box(trim, off, 0.99, 0.8, 0.355, 0.08, 0.06)
  }
  return car
}

const fleet = [
  'ranger',
  'rally',
  'roadster',
  'kayak',
  'delivery',
  'ambulance',
  'timber',
  'recovery',
  'camper',
  'shuttle',
]

const finishes = [
  0x376d68, 0xd54535, 0x2388a1, 0x81944f, 0xf5af40, 0xe6ddd0, 0x6b795d, 0xdea13e, 0xd5c7a4, 0x688bae,
]

function parkedVehicle(parent, x, y, z, lane, slope, type) {
  if (0 === type) {
    return parkedTruck(parent, x, y, z, lane, slope)
  }
  const car = group()
  parent.add(car)
  car.position.set(x, y, z)
  car.rotation.set(slope, 0.025 * lane, 0)
  const style = fleet[type],
    paint = finishes[type],
    rubber = 0x272d30,
    chrome = 0xaeb8af
  const box = (color, x, y, z, w, h, d) =>
    shape(car, w > 0.8 && d > 0.4 ? 'panel' : 'box', color, x, y, z, w, h, d)
  const tube = (color, x, y, z, r, len) => shape(car, 'tube', color, x, y, z, r, len, r)
  const cabin = (z, len, roofY) => {
    const height = roofY - 0.72
    box(4809328, 0, 0.72 + height / 2, z, 1.18, height, len)
    box(paint, 0, roofY, z, 1.23, 0.085, len + 0.04)
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        box(paint, 0.575 * side, 0.72 + height / 2, z + end * (len / 2 - 0.04), 0.073, height, 0.08)
      }
      box(chrome, 0.602 * side, 0.78, z, 0.025, 0.042, len)
    }
  }
  box(rubber, 0, 0.32, 0, 1.12, 0.19, 2.62)
  box(paint, 0, 0.57, 0, 1.37, 0.35, 2.82)
  box(paint, 0, 0.747, -1.03, 1.31, 0.13, 0.72)
  for (const side of [-1, 1]) {
    for (const axle of [-0.92, 0.91]) {
      tube(rubber, 0.66 * side, 0.3, axle, 0.3, 0.19).rotation.z = Math.PI / 2
      tube(chrome, 0.762 * side, 0.3, axle, 0.146, 0.025).rotation.z = Math.PI / 2
    }
    box(15852213, 0.51 * side, 0.65, -1.42, 0.22, 0.105, 0.025)
    box(0xc33c32, 0.54 * side, 0.64, 1.42, 0.16, 0.13, 0.025)
    box(rubber, 0.668 * side, 0.91, -0.57, 0.14, 0.09, 0.16)
  }
  box(chrome, 0, 0.425, 1.44, 1.38, 0.087, 0.08)
  box(0x202d31, 0, 0.32, 1.392, 1.2, 0.132, 0.11)
  box(0x192327, 0, 0.59, 1.421, 0.345, 0.13, 0.024)
  for (const side of [-1, 1]) {
    box(0xffad2e, 0.54 * side, 0.7, 1.433, 0.15, 0.038, 0.02)
    tube(chrome, 0.444 * side, 0.307, 1.49, 0.061, 0.12).rotation.x = Math.PI / 2
    tube(rubber, 0.444 * side, 0.307, 1.555, 0.041, 0.012).rotation.x = Math.PI / 2
  }
  box(0xe8cf9d, 0, 0.59, 1.425, 0.28, 0.09, 0.022)
  if ('roadster' === style) {
    box(4809328, 0, 0.9, -0.45, 1.1, 0.32, 0.06).rotation.x = 0.32
    for (const side of [-1, 1]) {
      box(rubber, 0.31 * side, 0.86, 0.08, 0.32, 0.28, 0.34)
    }
    box(paint, 0, 0.765, 0.94, 1.32, 0.15, 0.83)
  } else if ('rally' === style || 'kayak' === style) {
    const wagon = 'kayak' === style
    cabin(wagon ? 0.16 : 0, wagon ? 1.92 : 1.1, wagon ? 1.26 : 1.1)
    if (wagon) {
      for (const z of [-0.42, 0.72]) {
        box(rubber, 0, 1.32, z, 1.25, 0.06, 0.09)
      }
      shape(car, 'earth', 0xd36c32, 0, 1.43, 0.12, 0.27, 0.13, 1.14)
    } else {
      for (const side of [-1, 1]) {
        box(rubber, 0.46 * side, 0.84, 1.12, 0.05, 0.2, 0.11)
        box(15852213, 0.27 * side, 0.82, -1.02, 0.14, 0.018, 0.7)
      }
      box(rubber, 0, 0.96, 1.13, 1.38, 0.08, 0.27)
    }
  } else if ('shuttle' === style) {
    cabin(0.06, 2.51, 1.63)
    for (const side of [-1, 1]) {
      for (const zz of [-0.6, 0.02, 0.65]) {
        box(paint, 0.6 * side, 1.16, zz, 0.065, 0.88, 0.075)
      }
      box(15852213, 0.692 * side, 0.63, 0, 0.03, 0.095, 2.63)
    }
    box(0xe6ca87, 0, 1.47, 1.33, 0.68, 0.13, 0.025)
    for (const side of [-1, 1]) {
      box(paint, 0.59 * side, 1.175, 1.32, 0.07, 0.88, 0.026)
      box(0x38454f, 0.48 * side, 0.84, 1.331, 0.17, 0.045, 0.019)
    }
    box(chrome, 0, 0.748, 1.311, 1.19, 0.046, 0.026)
  } else {
    cabin(-0.73, 0.94, 1.35)
    if ('timber' === style) {
      for (const side of [-1, 1]) {
        for (const zz of [0.02, 1.22]) {
          box(rubber, 0.61 * side, 0.93, zz, 0.065, 0.7, 0.075)
        }
      }
      for (const [xx, yy] of [
        [-0.31, 0.86],
        [0.08, 0.86],
        [0.4, 0.86],
        [-0.13, 1.12],
        [0.23, 1.12],
      ]) {
        tube(0x83552e, xx, yy, 0.62, 0.17, 1.55).rotation.x = Math.PI / 2
        tube(0xdbad69, xx, yy, 1.405, 0.15, 0.025).rotation.x = Math.PI / 2
      }
    } else if ('recovery' === style) {
      for (const side of [-1, 1]) {
        box(rubber, 0.53 * side, 0.91, 0.54, 0.09, 0.35, 1.56)
        box(paint, 0.19 * side, 1.19, 0.58, 0.11, 0.12, 1.6).rotation.x = -0.47
      }
      box(rubber, 0, 1.32, 1.25, 0.05, 0.47, 0.04)
      box(0xf49c31, 0, 1.44, -0.73, 0.72, 0.095, 0.13)
    } else {
      const top = 'camper' === style ? 1.85 : 1.61
      box('delivery' === style ? paint : 0xffecd3, 0, (top + 0.71) / 2, 0.57, 1.4, top - 0.71, 1.75)
      box(chrome, 0, top, 0.57, 1.43, 0.073, 1.78)
      box(0x304b4c, 0, 0.53, 1.42, 1.39, 0.21, 0.095)
      for (const side of [-1, 1]) {
        box(rubber, 0.54 * side, 0.72, 1.46, 0.18, 0.265, 0.046)
        box(0xe03d1c, 0.54 * side, 0.74, 1.488, 0.137, 0.167, 0.016)
        box(0xfab341, 0.54 * side, 0.8, 1.5, 0.136, 0.052, 0.015)
        box(chrome, 0.625 * side, 0.52, 1.474, 0.12, 0.05, 0.025)
        box(rubber, 0.054 * side, 1.17, 1.459, 0.029, 0.76, 0.026)
        box(0x756f65, 0.634 * side, 1.2, 1.449, 0.022, 0.68, 0.019)
        box(0xcfb792, 0.32 * side, 0.88, 1.453, 0.462, 0.019, 0.016)
        box(0xffd598, 0.59 * side, top + 0.034, 1.456, 0.075, 0.036, 0.014)
        box(chrome, 0.054 * side, 1.17, 1.479, 0.015, 0.76, 0.017)
        box(rubber, 0.11 * side, 1.01, 1.476, 0.14, 0.04, 0.041)
        for (const y of [0.935, 1.42]) {
          box(chrome, 0.572 * side, y, 1.46, 0.15, 0.058, 0.042)
        }
      }
      if ('delivery' === style || 'camper' === style || 'ambulance' === style) {
        for (const side of [-1, 1]) {
          box(rubber, 0.52 * side, top + 0.125, 0.57, 0.041, 0.14, 1.36)
        }
        for (const z of [-0.06, 1.23]) {
          box(rubber, 0, top + 0.17, z, 1.05, 0.051, 0.048)
        }
        shape(car, 'panel', 0xff8127, 0, top + 0.2, 0.68, 0.89, 0.31, 0.84)
        box(0x963811, 0, top + 0.17, 1.105, 0.78, 0.028, 0.02)
        for (const dx of [-0.28, 0.28]) {
          box(0x2b3439, dx, top + 0.225, 0.68, 0.055, 0.3, 0.86)
          box(chrome, dx, top + 0.267, 1.117, 0.062, 0.058, 0.016)
        }
      }
      if ('camper' === style) {
        box(15852213, 0, 1.6, -0.53, 1.4, 0.41, 0.7)
        for (const side of [-1, 1]) {
          box(4809328, 0.707 * side, 1.43, 0.51, 0.025, 0.35, 0.75)
        }
        box(4809328, 0, 1.43, 1.454, 0.76, 0.34, 0.025)
      } else {
        box(chrome, 0, 1.12, 1.452, 0.028, 0.74, 0.021)
        if ('ambulance' === style) {
          box(0x235a91, 0, 1.445, -0.75, 0.94, 0.12, 0.22)
          const zz = 0.45
          for (const side of [-1, 1]) {
            box(0xc6443a, 0.707 * side, 1.22, zz, 0.022, 0.13, 0.49)
            box(0xc6443a, 0.709 * side, 1.22, zz, 0.023, 0.43, 0.13)
          }
        } else {
          for (const side of [-1, 1]) {
            box(15852213, 0.707 * side, 1.12, 0.55, 0.022, 0.14, 1.45)
          }
        }
      }
    }
  }
  return car
}

function snowOnVehicle(car) {
  for (const panel of [...car.children]) {
    const { x: w, y: h, z: d } = panel.scale
    if (!(w < 0.8 || d < 0.38 || h > 0.34 || panel.position.y < 0.7)) {
      shape(
        car,
        'panel',
        0xdeeefe,
        panel.position.x,
        panel.position.y + h / 2 + 0.032,
        panel.position.z,
        1.02 * w,
        0.106,
        1.02 * d,
      )
      shape(
        car,
        'rock',
        0xf2faff,
        panel.position.x - 0.06,
        panel.position.y + h / 2 + 0.097,
        panel.position.z,
        0.45 * w,
        0.082,
        0.45 * d,
      )
      if (panel.position.y > 1.12) {
        for (const side of [-1, 1]) {
          shape(
            car,
            'rock',
            0xe4f2ff,
            panel.position.x + side * w * 0.3,
            panel.position.y + h / 2 - 0.002,
            panel.position.z + 0.47 * d,
            0.16 * w,
            0.064,
            0.08 * d,
          )
        }
      }
    }
  }
}

const pitSoil = new T.MeshStandardMaterial({
  vertexColors: !0,
  roughness: 1,
  side: T.DoubleSide,
})

const starGeometry = new T.BufferGeometry()

{
  const vertices = []
  for (let i = 0; i < 10; i++) {
    const point = (k) => {
      const angle = Math.PI / 2 + (k * Math.PI) / 5,
        radius = k % 2 ? 0.19 : 0.43
      return [radius * Math.cos(angle), radius * Math.sin(angle)]
    }
    const a = point(i),
      b = point(i + 1)
    vertices.push(
      0,
      0,
      0.145,
      ...a,
      0.035,
      ...b,
      0.035,
      0,
      0,
      -0.145,
      ...b,
      -0.035,
      ...a,
      -0.035,
      ...a,
      0.035,
      ...a,
      -0.035,
      ...b,
      -0.035,
      ...a,
      0.035,
      ...b,
      -0.035,
      ...b,
      0.035,
    )
  }
  starGeometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  starGeometry.computeVertexNormals()
}

const gold = new T.MeshStandardMaterial({
  color: 0xffc422,
  emissive: 0xff9d08,
  emissiveIntensity: 0.72,
  metalness: 0.12,
  roughness: 0.25,
})

gold.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',
    '\n    float shine=smoothstep(.33,.82,dot(normal,normalize(vec3(-.55,.87,.55))));\n    totalEmissiveRadiance+=vec3(.28,.39,.13)*shine;\n  ',
  )
}

function addStarRow(parent, items, start, s) {
  for (const lane of [-1, 0, 1]) {
    const mesh = new T.Mesh(starGeometry, gold)
    mesh.position.set(laneX(s) + lane * spacing, height(s) + 0.91, start - s)
    parent.add(mesh)
    items.push({
      kind: 'star',
      lane,
      s,
      mesh,
      passed: !1,
    })
  }
}

export function buildSegment(index, seed) {
  const start = index * length,
    rand = rng(seed + 9137 * index),
    zone = areaIndex(start),
    p = group(),
    decor = group(),
    rows = []
  p.add(decor)
  p.position.z = -start
  const banks = []
  for (let i = 0; i <= 16; i++) {
    const s = start + 2 * i
    const row = surfaceRow(s, 2 * -i, banks)
    for (const vertex of row) {
      vertex[0] += laneX(s)
    }
    rows.push(row)
  }
  const traffic = index > 0 && index % 4 !== 0
  const terrainKind = ['log', 'gap', 'rock', 'gate'][(Math.max(1, Math.floor(index / 4)) - 1) % 4]
  const ravine = index > 0 && !traffic && 'gap' === terrainKind
  const ground = surface(p, rows)
  if (ravine) {
    const position = ground.geometry.getAttribute('position'),
      faces = ground.geometry.index.array,
      kept = [],
      pit = [],
      edges = new Map()
    const point = (i, drop = 0) => [position.getX(i), position.getY(i) - drop, position.getZ(i)]
    for (let i = 0; i < faces.length; i += 3) {
      const tri = [faces[i], faces[i + 1], faces[i + 2]],
        row = Math.floor(Math.min(...tri) / rows[0].length)
      const center =
        tri.reduce((v, n) => v + position.getX(n) - laneX(start + 2 * Math.floor(n / rows[0].length)), 0) / 3
      if (row < 7 || row >= 9 || Math.abs(center) >= 3.35) {
        kept.push(...tri)
      } else {
        for (const n of tri) {
          pit.push(...point(n, 1.0))
        }
        for (let j = 0; j < 3; j++) {
          const a = tri[j],
            b = tri[(j + 1) % 3],
            k = Math.min(a, b) + ',' + Math.max(a, b)
          edges.has(k) ? edges.delete(k) : edges.set(k, [a, b])
        }
      }
    }
    for (const [a, b] of edges.values()) {
      pit.push(...point(a), ...point(b), ...point(b, 1), ...point(a), ...point(b, 1), ...point(a, 1))
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pit, 3))
    g.computeVertexNormals()
    const colors = []
    for (let i = 0; i < pit.length; i += 3) {
      const top = height(start - pit[i + 2]) - pit[i + 1] < 0.1
      const c = new T.Color(top ? 0x906449 : 0x251e23)
      colors.push(c.r, c.g, c.b)
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    p.add(new T.Mesh(g, pitSoil))
    ground.geometry.setIndex(kept)
  }
  const grass = scenery(p, decor, index, seed)
  const winter = 3 === zone
  const items = []
  if (index >= 1) {
    const s = start + 16,
      x = laneX(s),
      y = height(s),
      z = start - s
    const kind = traffic ? 'truck' : terrainKind
    if (traffic) {
      const row = index - 1 - Math.floor(index / 4)
      const direction = 1 & seed ? 1 : -1
      const openLane = [-1, 0, 1, 0][row % 4] * direction
      for (const lane of [-1, 0, 1]) {
        if (lane === openLane || (0 === row && 0 !== lane)) {
          continue
        }
        const type = (3 * row + lane + 1 + ((seed >>> 0) % 10)) % 10
        const car = parkedVehicle(
          decor,
          x + lane * spacing,
          y,
          z,
          lane,
          Math.atan(height(s + 0.5) - height(s - 0.5)),
          type,
        )
        winter && snowOnVehicle(car)
        items.push({
          kind,
          lane,
          openLane,
          s,
          passed: !1,
        })
      }
    }
    if ('rock' === kind) {
      for (const dx of [-2.65, -1.65, -0.58, 0.55, 1.62, 2.66]) {
        rockfall(decor, x + dx, y, z, rand)
      }
    }
    if ('gap' === kind) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const zz = side * (1.73 + 0.075 * i)
          const plank = shape(
            decor,
            'box',
            0xb98752,
            x + 0.86 * (i - 3),
            height(s - zz) - 0.09,
            z + zz,
            0.16,
            0.095,
            0.76 - (i % 3) * 0.11,
          )
          plank.rotation.set(0.36 * -side, side * (i - 1) * 0.13, 0.05)
        }
        for (let i = 0; i < 5; i++) {
          stone(decor, x + side * (2.65 + 0.45 * rand()), y - 0.55, z + 2.6 * (rand() - 0.5), 0.2, rand)
        }
      }
    }
    if ('log' === kind) {
      winter && shape(decor, 'rock', 0xe7eff8, x, y + 0.58, z, 3.31, 0.1, 0.24)
      let log = shape(decor, 'tube', 0x825938, x, y + 0.3, z, 0.32, 6.8, 0.32)
      log.rotation.z = Math.PI / 2
      log.material = painted['pine-bark']
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ring = shape(
            decor,
            'thin',
            0x976536,
            x + 3.425 * side,
            y + 0.3,
            z,
            0.07 + 0.073 * i,
            0.07 + 0.073 * i,
            0.25,
          )
          ring.rotation.y = Math.PI / 2
        }
        const twig = shape(decor, 'tube', 0x76553b, x + 0.6 * side, y + 0.46, z - 0.14, 0.035, 0.55, 0.035)
        twig.rotation.x = -0.98
        twig.rotation.z = 0.48 * side
        shape(decor, 'rock', 0x5c653a, x + 0.64 * side, y + 0.58, z - 0.33, 0.16, 0.06, 0.16)
      }
      for (const sign of [-1, 1]) {
        const knot = shape(decor, 'tube', 0x70563e, x + 1.78 * sign, y + 0.43, z + 0.15, 0.062, 0.54, 0.074)
        knot.rotation.x = 0.78 * sign
      }
      for (const sign of [-1, 1]) {
        let cut = shape(decor, 'tube', 0xd0a065, x + 3.405 * sign, y + 0.3, z, 0.27, 0.025, 0.27)
        cut.rotation.z = Math.PI / 2
      }
    }
    let overhead
    if ('gate' === kind) {
      overhead = group()
      p.add(overhead)
      for (const side of [-1, 1]) {
        shape(overhead, 'box', 0x70523a, x + 3.27 * side, y + 0.8, z, 0.13, 1.6, 0.17)
      }
      shape(overhead, 'box', 0x8e714c, x, y + 1.5, z, 6.75, 0.33, 0.23)
      for (const dx of [-2.2, 0, 2.2]) {
        shape(overhead, 'box', 0xe1ceae, x + dx, y + 1.5, z + 0.122, 2.2, 0.28, 0.022).material =
          painted['gate-board']
      }
      for (const side of [-1, 1]) {
        const brace = shape(overhead, 'box', 0x9b805a, x + 3.04 * side, y + 1.29, z, 0.11, 0.53, 0.13)
        brace.rotation.z = 0.71 * -side
      }
      for (const side of [-1, 1]) {
        shape(overhead, 'box', 0x534b40, x + 3.24 * side, y + 1.49, z + 0.144, 0.17, 0.28, 0.022)
        for (const dy of [-0.083, 0.083]) {
          shape(overhead, 'earth', 0x9a856d, x + 3.24 * side, y + 1.49 + dy, z + 0.169, 0.024, 0.024, 0.014)
        }
      }
      for (const dx of [-3, 3]) {
        shape(overhead, 'box', 0xf8b943, x + dx, y + 1.5, z + 0.16, 0.32, 0.29, 0.054)
        shape(overhead, 'box', 0x382922, x + dx, y + 1.5, z + 0.19, 0.087, 0.28, 0.012).rotation.z = 0.41
      }
      batch(overhead)
    }
    traffic ||
      items.push({
        kind,
        lane: 0,
        s,
        overhead,
        passed: !1,
      })
    addStarRow(p, items, start, s + 7)
  } else if (0 === index) {
    addStarRow(p, items, start, 9)
    addStarRow(p, items, start, 23)
  }
  finishGround(ground, banks, items)
  batch(decor)
  const details = []
  p.traverse((m) => {
    m.isMesh && fadeDistant(m.material)
    if (m.isInstancedMesh) {
      null != m.userData.distantCount && details.push(m)
      m.receiveShadow = !0
      m.castShadow = !m.material.alphaTest && 'IcosahedronGeometry' !== m.geometry.type
    }
  })
  ground.receiveShadow = !0
  return {
    p,
    items,
    index,
    grass,
    details,
  }
}

export function release(segment) {
  segment.p.traverse((o) => {
    o.isInstancedMesh ? o.dispose() : o.isMesh && o.geometry !== starGeometry && o.geometry.dispose()
  })
  segment.p.removeFromParent()
}
