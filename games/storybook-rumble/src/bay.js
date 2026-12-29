import { T, group, mesh, box, cyl, ball, rod, hoop, merge } from './shapes.js'

import { wilderness } from './grove.js'

import { themes } from './themes.js'

import { trail } from './trails.js'

import { M, tau, cap } from './sim.js'

export const paintbook = [
  [0xf7daca, 0xc78563, 0xffecd4, 0x64af83, 0xffadad, 0xef555e, 0x6293bc, 0x57d9d7, 0x569fc2],
  [0xd8f1fe, 0x719bb9, 0xf6ffff, 0x56bcab, 0xb7d8ff, 0x4aaaae, 0x94bde3, 0x71d4f8, 0x6576bb],
  [0xffdbcf, 0xc0756c, 0xffeddd, 0x9fc776, 0xffadca, 0xec769d, 0xa487c4, 0x84ddd6, 0xca93ac],
  [0xf9e6b5, 0xba7044, 0xffedb0, 0x90be60, 0xffcb75, 0xffae29, 0x83b763, 0x61d5cd, 0x689799],
]

const { sin, cos, PI } = Math

const cream = 0xffeed3,
  red = 0xee5260

const colors = paintbook.map((a) => a.map((x) => new T.Color(x)))

export function silk() {
  const m = new T.MeshStandardMaterial({
    vertexColors: !0,
    roughness: 0.83,
  })
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying float height;\n' +
      s.vertexShader.replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\n height=(modelMatrix*vec4(transformed,1.)).y;',
      )
    s.fragmentShader =
      'varying float height;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        '\n    float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);\n    float rim=pow(1.-facing,2.3)*smoothstep(.02,.92,normal.y-normal.x);\n    outgoingLight *= mix(vec3(.6,.57,.68),vec3(1.),smoothstep(-.15,.8,height));\n    outgoingLight += rim*vec3(.32,.19,.135);\n    if(diffuseColor.r>.97 && diffuseColor.g>.43 && diffuseColor.b<.18) outgoingLight+=vec3(.54,.24,.059);\n    float fleck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));\n    outgoingLight*=.957+.086*fleck;\n    #include <opaque_fragment>\n  ',
      )
  }
  return m
}

function biscuitFloor(scene) {
  const c = document.createElement('canvas'),
    size = (c.width = c.height = 1536)
  const p = c.getContext('2d'),
    s = size / (M.n * M.tile)
  p.fillStyle = '#f1e2dc'
  p.fillRect(0, 0, size, size)
  p.scale(s, s)
  p.translate(23, 23)
  for (let z = -22; z <= 22; z += 2) {
    for (let x = -22; x <= 22; x += 2) {
      p.beginPath()
      p.roundRect(x - 0.997, z - 0.997, 1.994, 1.994, 0.115)
      p.fillStyle = (x + z) % 4 ? '#fffdfd' : '#fffafa'
      p.fill()
      p.lineWidth = 0.018
      p.strokeStyle = '#e2c9be'
      p.stroke()
      p.lineWidth = 0.044
      p.strokeStyle = '#fffefe'
      p.beginPath()
      p.moveTo(x - 0.87, z - 0.978)
      p.lineTo(x + 0.87, z - 0.978)
      p.stroke()
    }
  }
  p.fillStyle = '#e4cabc'
  for (let j = -21; j <= 21; j += 4) {
    for (let i = -21; i <= 21; i += 4) {
      p.beginPath()
      p.moveTo(i - 0.075, j)
      p.lineTo(i, j - 0.085)
      p.lineTo(i + 0.075, j)
      p.lineTo(i, j + 0.085)
      p.fill()
    }
  }
  for (const [x, z, , a, b] of [...M.wall, ...M.cotton, ...M.grass]) {
    for (let n = 1; n <= 12; n++) {
      let r = n * n * 0.007
      p.fillStyle = 'rgba(72,30,56,' + 0.051 * (1 - n / 13) + ')'
      p.beginPath()
      p.roundRect(x - a - r, z - b - r + 0.045, 2 * (a + r), 2 * (b + r), 0.19 + r)
      p.fill()
    }
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const mat = new T.MeshStandardMaterial({
    map: tex,
    roughness: 0.94,
  })
  const floor = mesh(scene, new T.PlaneGeometry(46, 46), mat)
  floor.rotation.x = -PI / 2
  floor.receiveShadow = !0
  return mat
}

export function sea(scene) {
  const m = new T.ShaderMaterial({
    uniforms: {
      uTime: {
        value: 0,
      },
      nearWater: {
        value: new T.Color(),
      },
      farWater: {
        value: new T.Color(),
      },
    },
    vertexShader:
      'varying vec2 plane;\n    void main(){plane=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 plane;uniform vec3 nearWater,farWater;uniform float uTime;\n    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}\n    void main(){\n     vec2 p=plane; float t=uTime*.55;\n     float d=max(abs(p.x),abs(p.y))-23.;\n     vec2 q=vec2(p.x+.23*sin(.74*p.y+t),p.y+.086*sin(p.x+t));\n     float f=sin(.18*q.x+.14*q.y+t)*.04+sin(.53*q.y-.17*q.x+t)*.024;\n     vec3 col=mix(nearWater,farWater,clamp(.12+.76*smoothstep(.4,20.,d)+f,0.,1.));\n     float coast=length(vec2(mod(p.x+10.65,21.3)-10.65,p.y+34.5))-7.14;\n     float shore=min(d,coast);\n     col*=.65+.31*smoothstep(-.15,2.6,shore);\n     float wave=shore+.095*sin(p.x*1.55+t)+.11*sin(p.y+t);\n     col+=vec3(.11,.24,.22)*(1.-smoothstep(.026,.08,abs(wave-.48-.12*sin(t))))*smoothstep(-.5,.4,sin(.9*p.x+p.y));\n     vec2 cell=q*vec2(.39,1.13);float k=hash(floor(cell));\n     vec2 v=abs(fract(cell)-.5);float a=1.-smoothstep(.105,.147,v.x*.41+v.y);\n     col+=a*smoothstep(.675,1.,k)*(.54+.46*sin(23.*k+2.*t))*vec3(.94,.84,.59);\n     col+=vec3(.17,.07,.02)*smoothstep(.6,1.,sin(q.x*.27+.33*q.y+t))*.4;\n     col=mix(col,vec3(.96,.71,.62),smoothstep(38.,94.,length(p)));\n     gl_FragColor=vec4(col,1.);\n     #include <colorspace_fragment>\n    }',
  })
  mesh(scene, new T.PlaneGeometry(360, 360).rotateX(-PI / 2), m, 0, -0.78, 0)
  return m.uniforms
}

export function bollard(o, x, z, h = 1.15) {
  cyl(o, cream, x, 0.5 * h, z, 0.204, 0.234, h, 12)
  cyl(o, cream, x, h - 0.09, z, 0.261, 0.26, 0.152, 12)
  ball(o, red, x, h, z, 0.282, 0.274, 0.282)
}

function crossing(o, offset, full) {
  let at = (t, x = 0) => [offset + 0.38 * sin(t * tau) + x, 0.005 + 0.32 * sin(t * PI), -22.9 - 5.61 * t]
  for (let k = 0; k < 10; k++) {
    const a = at(k / 10),
      b = at((k + 1) / 10),
      d = b[0] - a[0]
    const p = box(
      o,
      0xf6c597,
      a[0] + d / 2,
      (a[1] + b[1]) / 2 - 0.225,
      (a[2] + b[2]) / 2,
      full ? 3.52 : 2.5,
      0.49,
      0.635,
      0.064,
    )
    p.rotation.x = Math.atan((b[1] - a[1]) / 0.561)
    const pos = p.geometry.attributes.position
    p.geometry = p.geometry.clone()
    for (let i = 0; i < pos.count; i++) {
      p.geometry.attributes.position.setX(i, pos.getX(i) - (pos.getZ(i) * d) / 0.561)
    }
    for (let side of [-1, 1]) {
      let p = at(k / 10, (full ? 1.66 : 1.18) * side),
        q = at((k + 1) / 10, (full ? 1.66 : 1.18) * side)
      p[1] += 0.14
      q[1] += 0.14
      rod(o, cream, p, q, 0.135, 0.135, 9)
    }
    if (k % 4 === 0) {
      for (const side of [-1, 1]) {
        let [x, y, z] = at(k / 10, (full ? 1.55 : 1.12) * side)
        const post = group(o, x, y, z)
        bollard(post, 0, 0, 0.94)
      }
    }
  }
}

export function lanternHouse(o, x, z, r, height, roof, main = !1) {
  const b = group(o, x, 0, z)
  cyl(b, 0xffebd5, 0, height / 2, 0, r, 1.018 * r, height, 36)
  for (let y of [0.26, height - 0.12]) {
    cyl(b, cream, 0, y, 0, r + 0.13, r + 0.18, 0.28, 40)
  }
  mesh(b, new T.SphereGeometry(r + 0.18, 40, 16, 0, tau, 0, 0.5 * PI), roof, 0, height, 0).scale.y = main
    ? 0.84
    : 0.63
  cyl(b, cream, 0, height - 0.19, 0, r + 0.28, r + 0.27, 0.42, 40)
  cyl(b, 0xe7bd9b, 0, height - 0.415, 0, r + 0.064, r + 0.084, 0.094, 40)
  if (main) {
    for (let j = 0; j < 12; j++) {
      let angle = (tau * j) / 12
      const v = group(b)
      v.rotation.y = angle
      ball(v, 0xffd38a, 0, height + 1.17, r - 0.084, 0.158, 0.278, 0.119).rotation.x = -0.34
    }
    for (let j = 0; j < 6; j++) {
      const v = group(b)
      v.rotation.y = (j * PI) / 3
      ball(v, 0x61a179, 0, height + 0.84 * r, 0.47, 0.36, 0.11, 0.83)
    }
    for (let j = 0; j < 18; j++) {
      let from = (PI * j) / 18
      let p = mesh(
        b,
        new T.TorusGeometry(1.83, 0.449, 14, 4, PI / 18 + 0.002),
        j % 2 ? red : cream,
        0,
        1.65,
        r + 0.77,
      )
      p.rotation.z = from
    }
    for (let d of [-1, 1]) {
      cyl(b, cream, 1.83 * d, 0.37, r + 0.77, 0.447, 0.449, 0.74, 24)
      cyl(b, cream, 1.83 * d, 1.51, r + 0.77, 0.447, 0.449, 0.33, 24)
    }
    for (let d of [-1, 1]) {
      cyl(b, cream, 1.83 * d, 0.24, r + 0.77, 0.544, 0.561, 0.49, 24)
      cyl(b, red, 1.83 * d, 1.04, r + 0.77, 0.45, 0.45, 0.635, 24)
    }
    box(b, 0xb46955, 0, 0.7, r + 0.015, 1.7, 1.77, 0.076, 0.024)
    ball(b, 0xb46955, 0, 1.52, r, 0.85, 0.85, 0.118, 24)
    box(b, 0xffc25a, 0, 0.54, r + 0.122, 0.44, 1.1, 0.05, 0.022)
    ball(b, 0xffc25a, 0, 1.065, r + 0.11, 0.219, 0.237, 0.06)
  } else {
    ball(b, 0xff8073, 0, height + 0.74 * r, 0, 0.44, 0.372, 0.44)
    ball(b, 0x689f58, 0.19, height + 0.74 * r + 0.33, 0, 0.25, 0.084, 0.119).rotation.z = 0.43
  }
  for (let j = 0; j < 10; j++) {
    if (main && 0 === j) {
      continue
    }
    let q = group(b)
    q.rotation.y = (tau * j) / 10
    let y = main ? height - 1.59 : 0.46 * height
    box(q, 0xc38a69, 0, y, r - 0.026, 0.61, 0.91, 0.076, 0.036)
    ball(q, 0xc38a69, 0, y + 0.434, r - 0.015, 0.307, 0.325, 0.047)
    box(q, 0xffbe54, 0, y, r, 0.46, 0.793, 0.068, 0.03)
    ball(q, 0xffbe54, 0, y + 0.39, r, 0.231, 0.248, 0.061)
    box(q, cream, 0, y - 0.401, r, 0.65, 0.098, 0.17, 0.047)
  }
}

function outpost(parent, offset) {
  const q = group(parent, offset, 0, -34.5)
  cyl(q, 0xda885c, 0, -0.63, 0, 7.18, 7.05, 1.12, 56)
  cyl(q, cream, 0, -0.14, 0, 7.08, 7.21, 0.325, 56)
  for (let i = 2; i < 34; i++) {
    if ((i >= 3 && i <= 7) || (i >= 28 && i <= 32)) {
      continue
    }
    let wall = group(q)
    wall.rotation.y = (i * tau) / 35
    box(wall, cream, 0, 0.13, 6.89, 1.26, 0.42, 0.428, 0.097)
  }
  lanternHouse(q, 0, 1.94, 3.64, 5.58, paintbook[0][5], !0)
  for (let d of [-1, 1]) {
    let b = group(q, 6.27 * d, 0, 2.09)
    cyl(b, cream, 0, -0.427, 0, 3.02, 2.93, 1, 36)
    lanternHouse(b, 0, 0, 1.97, 2.99, paintbook[0][6])
  }
}

export function parcel(o) {
  box(o, 0xe85055, 0, 0.59, 0, 1.36, 1.16, 1.36, 0.115)
  box(o, 0xff7264, 0, 1.101, 0, 1.445, 0.28, 1.445, 0.074)
  for (let k = 0; k < 2; k++) {
    let p = group(o)
    p.rotation.y = (k * PI) / 2
    box(p, 0xffcb68, 0, 0.654, 0, 0.204, 1.274, 1.465, 0.033)
    let loop = hoop(o, 0xffc459, 0.49 * (k - 0.5), 1.38, 0, 0.191, 0.064, 16)
    loop.scale.x = 1.24
    loop.rotation.z = 0.81 * (k - 0.5)
  }
  box(o, 0x6fcdd4, 0, 0.61, 0.754, 0.318, 0.318, 0.064, 0.038).rotation.z = PI / 4
  ball(o, 0xffde82, 0, 1.37, 0, 0.14, 0.127, 0.157)
}

function star(o, x, z, r, color) {
  const shape = new T.Shape()
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 0.362 * r : r,
      u = (i * PI) / 4
    shape[i ? 'lineTo' : 'moveTo'](cos(u) * s, sin(u) * s)
  }
  shape.closePath()
  mesh(o, new T.ShapeGeometry(shape).rotateX(-PI / 2), color, x, 0.184, z)
}

function well(o) {
  cyl(o, 0xe0a561, 0, 0.053, 0, 1.6, 1.59, 0.14, 40)
  cyl(o, cream, 0, 0.122, 0, 1.573, 1.61, 0.087, 40)
  cyl(o, 0x63d9c7, 0, 0.152, 0, 1.334, 1.346, 0.056, 40)
  star(o, 0, 0, 0.943, 0xffffda)
}

function cookie(o) {
  box(o, 0xa65c42, 0, 0.269, 0, 1.994, 0.58, 1.994, 0.132)
  box(o, paintbook[0][2], 0, 0.652, 0, 1.989, 0.34, 1.969, 0.076)
  box(o, paintbook[0][1], 0, 1.157, 0, 1.991, 0.714, 1.991, 0.155)
}

function garden(o, low) {
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7,
      r = 0.62 + 0.12 * sin(5 * i)
    ball(o, paintbook[0][3], 0.57 * cos(a), 0.49 + 0.12 * cos(2 * i), 0.56 * sin(a), r, 0.71, r, low ? 7 : 10)
  }
  ball(o, 0x9ace78, -0.178, 1.02, -0.112, 0.64, 0.757, 0.61, low ? 8 : 12)
}

function soft(o) {
  for (let d of [-1, 1]) {
    box(o, paintbook[0][4], 0.496 * d, 0.704, 0, 0.997, 1.47, 1.99, 0.312)
  }
}

function recolor(g) {
  const a = g.geometry.attributes.color,
    keys = []
  for (let i = 0; i < a.count; i++) {
    const k = colors[0].findIndex(
      (c) => Math.abs(a.getX(i) - c.r) + Math.abs(a.getY(i) - c.g) + Math.abs(a.getZ(i) - c.b) < 0.00001,
    )
    k >= 0 && keys.push(i, k)
  }
  return (id) => {
    for (let i = 0; i < keys.length; i += 2) {
      let c = colors[id][keys[i + 1]]
      a.setXYZ(keys[i], c.r, c.g, c.b)
    }
    a.needsUpdate = !0
  }
}

export function* valley(parent, low, gl) {
  const scene = group(parent),
    mat = silk(),
    floor = biscuitFloor(scene),
    lake = sea(parent)
  const live = [],
    tints = []
  const bake = (o) => {
    const p = merge(o, mat)
    p && tints.push(recolor(p))
  }
  yield
  const edge = group(scene)
  box(edge, 0xb87651, 0, -0.696, 0, 46.15, 1.27, 46.15, 0.23)
  box(edge, cream, 0, -0.22, 0, 46.24, 0.36, 46.24, 0.122)
  for (let i = 0; i < 4; i++) {
    const q = group(edge)
    q.rotation.y = (i * PI) / 2
    for (let x = -22; x < 23; x += 2) {
      ;(!i && (Math.abs(x) < 2 || Math.abs(Math.abs(x) - 19) < 2)) ||
        box(q, cream, x, 0.061, -23.08, 1.99, 0.322, 0.38, 0.121)
    }
  }
  bake(edge)
  for (let x of [0, -21.3, 21.3]) {
    let island = group(scene)
    island.name = x ? 'satellite' : 'bakery'
    crossing(island, x, !x)
    outpost(island, x)
    bake(island)
    yield
  }
  const groups = Array.from(
    {
      length: 9,
    },
    () => group(scene),
  )
  function tile(x, z) {
    return group(groups[(x < -6 ? 0 : x > 6 ? 2 : 1) + (z < -6 ? 0 : z > 6 ? 6 : 3)], x, 0, z)
  }
  const mid = (M.n - 1) / 2
  M.rows.forEach((row, j) =>
    Array.from(row, (c, i) => {
      const x = (i - mid) * M.tile,
        z = (j - mid) * M.tile
      '#' === c && cookie(tile(x, z))
      'C' === c && soft(tile(x, z))
      'G' === c && garden(tile(x, z), low)
    }),
  )
  for (const [x, z] of M.well) {
    well(tile(x, z))
  }
  const plaza = group(scene)
  star(plaza, 0, 0, 1.25, cream)
  plaza.position.y = -0.169
  bake(plaza)
  for (let i = 0; i < groups.length; i++) {
    bake(groups[i])
    i % 3 === 2 && (yield)
  }
  let demo = group()
  parcel(demo)
  const geo = merge(demo, mat).geometry
  for (const [x, z] of M.cache) {
    const box = mesh(parent, geo, mat, x, 0, z)
    box.receiveShadow = box.castShadow = !0
    live.push(box)
  }
  let release,
    current = -1
  return (g, t, cam) => {
    const id = g.theme ?? 0
    if (id !== current) {
      current = id
      release?.()
      release = null
      const world = trail(themes[id].trail)
      scene.visible = !world
      if (world) {
        release = wilderness(parent, world, mat, low, well)
      } else {
        for (const paint of tints) {
          paint(id)
        }
      }
      const color = colors[themes[id].score ?? id]
      lake.nearWater.value.copy(color[7])
      lake.farWater.value.copy(color[8])
      if ('desert' === world?.id) {
        lake.nearWater.value.setHex(0xee9d63)
        lake.farWater.value.setHex(0xd7694e)
      }
    }
    const dusk = cam.isOrthographicCamera
      ? cap(1.14 * ((cam.right - cam.left) / (cam.top - cam.bottom) - 0.73))
      : 0.14
    scene.visible && floor.color.copy(colors[id][0]).lerp(new T.Color(0xb0aacf), 0.68 * dusk)
    lake.uTime.value = t
    for (let q of live) {
      q.visible = !1
    }
    for (const b of g.boxes) {
      let q = live[b.i]
      q.position.set(b.x, 0, b.y)
      q.visible = !0
      q.scale.y = 1 - 0.19 * cap(1 - 7 * (g.t - b.flash || 1))
      q.rotation.z = b.hp < 900 ? 0.09 : 0
    }
  }
}
