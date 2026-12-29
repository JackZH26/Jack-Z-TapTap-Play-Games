import * as T from './three.module.min.js'

import { seaLife } from './seabreeze.js'

import { west, tide, islands } from './tide.js'

import { mainland, sandbanks, isletXY } from './coastline.js'

import { station } from './station.js'

import { blend, GAUGE } from './route.mjs'

const V = (...a) => new T.Vector3(...a)

const box = new T.BoxGeometry(),
  rod = new T.CylinderGeometry(0.5, 0.5, 1, 12)

const oval = new T.SphereGeometry(0.5, 14, 10)

const stone = new T.DodecahedronGeometry(0.5, 0)

const up = V(0, 1, 0),
  pi = Math.PI

const steel = 0x53545b,
  iron = 0x272634,
  cream = 0xffecc0

const plain = new T.MeshLambertMaterial()

const flat = new T.MeshBasicMaterial()

const glass = new T.MeshPhongMaterial({
  shininess: 64,
  specular: 0xffeca0,
  transparent: !0,
  opacity: 0.33,
  depthWrite: !1,
})

const paint = new T.MeshPhongMaterial({
  shininess: 37,
  specular: 0x5e533b,
})

const reflection = {
  mirrorMap: {
    value: null,
  },
  mirrorMatrix: {
    value: new T.Matrix4(),
  },
  mirrorSide: {
    value: 0,
  },
  cabMatrix: {
    value: new T.Matrix4(),
  },
  cabMap: {
    value: null,
  },
  cabPlane: {
    value: new T.Vector2(),
  },
}

function glazing(shader) {
  Object.assign(shader.uniforms, reflection)
  shader.vertexShader =
    'varying vec3 location3;\n' +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      '\n    location3=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n    #include <project_vertex>',
    )
  shader.fragmentShader =
    'varying vec3 location3;\n    uniform sampler2D mirrorMap;\n    uniform mat4 mirrorMatrix;\n    uniform float mirrorSide;\n    uniform sampler2D cabMap;\n    uniform mat4 cabMatrix;\n    uniform vec2 cabPlane;\n    vec4 railReflection(vec3 direction){\n      bool cab=direction.x*cabPlane.y>.94 && abs(location3.x-cabPlane.x)<.18;\n      if(!cab && direction.z*mirrorSide<.94)return vec4(0.);\n      vec4 coord=(cab ? cabMatrix : mirrorMatrix)*vec4(location3,1.);\n      vec2 pos=coord.xy/coord.w*.5+.5;\n      if(coord.w<=0.||any(lessThan(pos,vec2(0.)))||any(greaterThan(pos,vec2(1.))))return vec4(0.);\n      return vec4(cab ? texture2D(cabMap,pos).rgb : texture2D(mirrorMap,pos).rgb,1.);\n    }\n    '
}

glass.onBeforeCompile = (shader) => {
  const fs = shader.fragmentShader
  glazing(shader)
  shader.fragmentShader += fs.replace(
    '#include <opaque_fragment>',
    '\n    vec3 v=normalize(location3-cameraPosition);\n    vec3 ray=reflect(v,inverseTransformDirection(normal,viewMatrix));\n    float fresnel=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);\n    vec3 reflected=mix(vec3(.08,.13,.19),vec3(.61,.65,.76),smoothstep(-.02,.33,ray.y));\n    reflected+=vec3(1.,.78,.42)*pow(max(0.,dot(ray,normalize(vec3(.31,.124,-1.)))),130.)*5.;\n    float band=sin(31.*ray.x+7.*ray.z)+sin(13.*ray.z)+sin(44.*ray.z);\n    float trees=smoothstep(-.012,.012,.014+band*.016-ray.y);\n    reflected=mix(reflected,vec3(.044,.065,.075),trees*.77);\n    reflected+=vec3(.58,.44,.21)*exp(-19.*abs(ray.y+.018))*(.53+.17*band);\n    reflected+=vec3(.14,.159,.155)*smoothstep(.78,.86,sin(43.*ray.x+29.*ray.z));\n    vec3 norm=inverseTransformDirection(normal,viewMatrix);\n    vec4 planar=railReflection(norm);\n    reflected=mix(reflected,planar.rgb*.88+.012,planar.a*.885);\n    float header=abs(norm.x)*smoothstep(.63,1.,abs(norm.x));\n    reflected=mix(reflected,reflected*vec3(.51,.67,.89)+vec3(.008,.022,.047),header);\n    outgoingLight=mix(outgoingLight,reflected,.74+.26*fresnel);\n    diffuseColor.a=mix(.433,.26,header)+.29*fresnel;\n    #include <opaque_fragment>',
  )
}

paint.onBeforeCompile = (shader) => {
  const fs = shader.fragmentShader
  glazing(shader)
  shader.fragmentShader += fs.replace(
    '#include <opaque_fragment>',
    '\n    vec3 norm=inverseTransformDirection(normal,viewMatrix);\n    vec3 view=normalize(cameraPosition-location3);\n    vec4 planar=railReflection(norm);\n    float grazing=1.-clamp(dot(view,norm),0.,1.);\n    vec3 ray=reflect(-view,norm);\n    vec3 sheen=mix(vec3(.021,.031,.056),vec3(.39,.55,.68),smoothstep(-.24,.29,ray.y));\n    sheen=mix(sheen,planar.rgb,.86*planar.a);\n    outgoingLight+=sheen*(.024+.293*pow(grazing,3.));\n    outgoingLight+=vec3(.023,.02,.013)*exp(-28.*abs(ray.y-.067));\n    #include <opaque_fragment>',
  )
}

const chrome = new T.MeshPhongMaterial({
  shininess: 70,
  specular: 0xffe7b4,
})

const stamp = new T.Object3D(),
  color = new T.Color()

export class Batch {
  constructor() {
    this.map = new Map()
  }
  put(shape, c, x, y, z, w, h, l, rotation, material = plain) {
    const key = shape.id + '-' + material.id
    let group = this.map.get(key)
    group ||
      this.map.set(
        key,
        (group = {
          shape,
          material,
          items: [],
        }),
      )
    stamp.position.set(x, y, z)
    stamp.scale.set(w, h, l)
    rotation?.isQuaternion ? stamp.quaternion.copy(rotation) : stamp.rotation.set(...(rotation || [0, 0, 0]))
    stamp.updateMatrix()
    group.items.push([stamp.matrix.clone(), c])
  }
  b(...a) {
    this.put(box, ...a)
  }
  pole(x, y, z, h, w, c = steel) {
    this.put(rod, c, x, y + h / 2, z, w, h, w)
  }
  bar(c, a, b, w, h = w, shape = box, material = plain) {
    const dir = V(...b).sub(V(...a)),
      mid = V(...a).addScaledVector(dir, 0.5)
    this.put(
      shape,
      c,
      mid.x,
      mid.y,
      mid.z,
      w,
      dir.length(),
      h,
      new T.Quaternion().setFromUnitVectors(up, dir.normalize()),
      material,
    )
  }
  build(target) {
    for (const { shape, material, items } of this.map.values()) {
      const m = new T.InstancedMesh(shape, material, items.length)
      items.forEach(([matrix, c], i) => {
        m.setMatrixAt(i, matrix)
        m.setColorAt(i, color.set(c))
      })
      m.matrixAutoUpdate = !1
      m.computeBoundingSphere()
      m.castShadow = !material.transparent && material !== flat && shape !== oval
      m.receiveShadow = material !== flat
      target.add(m)
    }
    this.map.clear()
  }
}

export function decal(text, bg, ink, w = 512, h = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (h > w) {
    const step = h / (text.length + 0.7)
    ctx.font = 'bold ' + Math.round(0.84 * step) + 'px sans-serif'
    ;[...text].forEach((ch, i) => ctx.fillText(ch, w / 2, (i + 0.85) * step, 0.87 * w))
  } else {
    ctx.font = 'bold ' + Math.round(0.68 * h) + 'px sans-serif'
    ctx.fillText(text, w / 2, 0.51 * h, 0.9 * w)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return 'transparent' === bg
    ? new T.MeshLambertMaterial({
        map,
        alphaTest: 0.5,
      })
    : new T.MeshBasicMaterial({
        map,
      })
}

function glow(hex, size) {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.12, '#ffffff77')
  g.addColorStop(0.42, '#ffffff20')
  g.addColorStop(1, '#ffffff00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 96, 96)
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(c),
      color: hex,
      blending: T.AdditiveBlending,
      depthWrite: !1,
    }),
  )
  sprite.scale.set(size, size, 1)
  return sprite
}

export const lap = 592 + 2 * pi * 72

export function path(distance) {
  const s = (((distance + 148) % lap) + lap) % lap
  if (s < 296) {
    return [s - 148, 0, 0]
  }
  const arc = 72 * pi,
    k = s - 296
  if (k < arc) {
    const t = k / 72
    return [148 + 72 * Math.sin(t), 72 * (Math.cos(t) - 1), t]
  }
  if (k < arc + 296) {
    return [148 - k + arc, -144, pi]
  }
  const t = (k - arc - 296) / 72
  return [-148 - 72 * Math.sin(t), -72 * (1 + Math.cos(t)), pi + t]
}

const belly = rolled(0.52, 1.29, 2.69, 0.214),
  crown = (function cabRoof() {
    const profile = new T.Shape()
    profile.moveTo(-1.309, 0)
    profile.lineTo(1.309, 0)
    profile.bezierCurveTo(1.309, 0.242, 1.013, 0.396, 0.641, 0.452)
    profile.quadraticCurveTo(0, 0.538, -0.641, 0.452)
    profile.bezierCurveTo(-1.013, 0.396, -1.309, 0.242, -1.309, 0)
    const g = new T.ExtrudeGeometry(profile, {
      depth: 13.473,
      curveSegments: 10,
      bevelSize: 0.06,
      bevelThickness: 0.063,
      bevelSegments: 3,
    })
    return g.translate(0, 0, -6.7365).rotateY(pi / 2)
  })(),
  brow = rolled(13.495, 0.348, 2.682, 0.085)

function windowBead(outer, inner) {
  function outline(path, [width, height, r]) {
    const w = width / 2,
      h = height / 2
    path.moveTo(-w + r, -h)
    path.lineTo(w - r, -h)
    path.quadraticCurveTo(w, -h, w, -h + r)
    path.lineTo(w, h - r)
    path.quadraticCurveTo(w, h, w - r, h)
    path.lineTo(-w + r, h)
    path.quadraticCurveTo(-w, h, -w, h - r)
    path.lineTo(-w, -h + r)
    path.quadraticCurveTo(-w, -h, -w + r, -h)
    return path
  }
  const rim = outline(new T.Shape(), outer)
  rim.holes.push(outline(new T.Path(), inner))
  return new T.ShapeGeometry(rim, 4)
}

const surround = [0.955, 1.071, 0.112],
  seal = [0.932, 1.05, 0.1]

const panel = windowBead([1.099, 1.128, 0.004], surround),
  trim = windowBead(surround, seal),
  gasket = windowBead(seal, [0.887, 1.008, 0.081])

export function tram(front, end, name, number) {
  const car = new T.Group(),
    b = new Batch()
  const dir = front ? 1 : -1
  b.b(iron, 0, 0.72, 0, 13.24, 0.4, 2.42)
  b.b(0x4c4744, 0, 0.98, 0, 13.35, 0.19, 2.6)
  b.b(0x786b57, 0, 3.21, 0, 13.32, 0.07, 2.61)
  b.put(brow, cream, 0, 3.32, 0, 1, 1, 1, null, paint)
  b.put(crown, 0x006853, 0, 3.415, 0, 1, 1, 1, null, paint)
  end && b.pole(-6.024, 3.871, 0, 0.285, 0.029, iron)
  b.b(0x0a554c, 0, 3.816, 0, 12.56, 0.17, 1.96)
  for (const side of [-1, 1]) {
    const z = 1.343 * side
    b.put(belly, 26697, 6.49 * side, 1.42, 0, 1, 1, 1, null, paint)
    b.b(26697, 0, 1.42, 1.292 * side, 13.12, 1.17, 0.106, null, paint)
    b.b(0xffda8c, 0, 2.01, z, 13.29, 0.032, 0.025, null, chrome)
    b.b(0xf2efc6, 0, 1.947, z, 13.24, 0.018, 0.026)
    b.b(steel, 0, 0.87, z, 13.42, 0.052, 0.036)
    b.b(0xfff1cc, 0, 3.14, 0.53 * z, 12.6, 0.05, 0.1, null, flat)
    b.b(0x426179, 0, 1.37, 0.72 * z, 11, 0.54, 0.49)
    const facing = side < 0 ? [0, pi, 0] : null
    for (let j = 0; j < 12; j++) {
      const x = 1.103 * (j - 5.5),
        door = 1 === j || 10 === j
      b.b(cream, x - 0.518, 2.62, z, 0.128, 1.23, 0.065)
      b.b(cream, x, 3.216, z, 1.106, 0.098, 0.051)
      b.b(cream, x, 2.061, z, 1.106, 0.068, 0.046)
      5 === j && b.b(0xffffff, x, 1.728, 1.004 * z, 0.397, 0.165, 0.024, null, number)
      for (const offset of door ? [-0.272, 0.272] : [0]) {
        const w = door ? 0.49 : 1,
          h = door ? 0.89 : 1
        for (const [shape, tint, depth, material] of [
          [panel, cream, 0.029, paint],
          [trim, 0xb4a698, 0.029, chrome],
          [gasket, 0x392e29, 0.029, plain],
        ]) {
          b.put(shape, tint, x + offset, 2.625, z + side * depth, w, h, 1, facing, material)
        }
      }
      b.b(0x7493a2, x, 2.625, 1.004 * z, 1.04, 1.071, 0.01, null, glass)
      if (!door) {
        b.b(0x3a3232, x, 2.865, 1.014 * z, 0.91, 0.038, 0.025)
        b.b(0xc1b29b, x, 2.877, 1.022 * z, 0.896, 0.01, 0.012, null, chrome)
      }
      if (door) {
        for (const h of [2.094, 3.156]) {
          b.b(cream, x, h, 1.012 * z, 1.087, 0.075, 0.031)
        }
        for (const d of [-1, 1]) {
          b.b(cream, x + 0.026 * d, 2.625, 1.006 * z, 0.052, 0.99, 0.03)
          b.b(0xf4c19a, x + 0.078 * d, 1.818, 1.012 * z, 0.079, 0.036, 0.021, null, chrome)
          b.b(0xa38468, x + 0.51 * d, 1.829, 1.013 * z, 0.027, 0.134, 0.019, null, chrome)
        }
        for (const dx of [-0.535, 0.535, 0]) {
          b.b(0x372e2b, x + dx, 2.013, 1.028 * z, 0.031, 2.341, 0.027)
          b.b(0x927763, x + dx + 0.01, 2.013, 1.04 * z, 0.01, 2.342, 0.01, null, chrome)
        }
        b.b(0xb7a894, x, 0.815, 1.03 * z, 1.04, 0.065, 0.18)
      } else if ((j + side) % 3 !== 0) {
        const q = side * (0.68 + 0.15 * Math.sin(j))
        b.put(oval, 0xb28a69, x, 2.25, q, 0.214, 0.286, 0.234)
        b.put(oval, 0x312924, x, 2.316, q + 0.036 * side, 0.239, 0.246, 0.25)
        b.put(oval, iron, x, 1.61, 0.66 * q, 0.34, 0.21, 0.57)
        b.put(oval, j % 2 ? 0x594953 : 0x334151, x, 1.94, q, 0.43, 0.64, 0.34)
      }
      b.pole(x, 2.93, 0.5 * z, 0.29, 0.022, steel)
      j % 3 === 1 && b.pole(x + 0.37, 1.04, 0.47 * z, 2.14, 0.039, 0xb9a483)
      b.b(0xe2d3ac, x, 2.9, 0.5 * z, 0.117, 0.085, 0.022)
    }
    for (const x of [-4.6, 4.6]) {
      b.b(iron, x, 0.49, 1.03 * side, 2.85, 0.29, 0.33)
      for (const dx of [-0.87, 0.87]) {
        b.put(rod, 0x26242b, x + dx, 0.51, 0.745 * side, 0.78, 0.21, 0.78, [pi / 2, 0, 0])
        b.put(rod, steel, x + dx, 0.51, 1.15 * side, 0.33, 0.18, 0.33, [pi / 2, 0, 0])
        for (let k = 0; k < 4; k++) {
          b.pole(x + 0.43 * dx, 0.37 + 0.075 * k, 1.2 * side, 0.047, 0.26, steel)
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      b.b(k % 2 ? steel : iron, 1.52 * k - 2.4, 0.54, 0.87 * side, 1.33, 0.49, 0.39)
    }
    for (const x of [-6.63, 6.63]) {
      b.b(cream, x, 2.61, 0.98 * z, 0.21, 1.22, 0.092)
    }
    for (const edge of [-1.128, -0.685, -0.616, 0.616, 0.685, 1.128]) {
      b.b(0x1f2228, 6.768 * side, 2.634, edge, 0.044, 1.037, 0.039)
      b.b(0xbba992, 6.793 * side, 2.633, edge + 0.012, 0.017, 1.004, 0.014, null, chrome)
    }
    for (const y of [2.106, 3.148]) {
      b.b(0x986842, 6.78 * side, y, 0, 0.038, 0.022, 2.307, null, chrome)
    }
    b.b(0xa6bcc4, 6.69 * side, 2.59, 0, 0.06, 1.09, 2.45, null, glass)
    b.b(cream, 6.67 * side, 2.055, 0, 0.15, 0.104, 2.39, null, paint)
    b.b(0x343638, 6.68 * side, 3.368, 0, 0.145, 0.038, 2.33)
    for (const d of [-1, 1]) {
      for (const z of [0.686, 0.78, 1.152]) {
        b.b(0x413934, 6.738 * side, 2.61, d * z, 0.046, 1.01, 0.031)
      }
      b.b(cream, 6.703 * side, 2.62, 1.217 * d, 0.096, 1.16, 0.144, null, paint)
      b.b(0x928879, 6.754 * side, 2.034, 0.63 * d, 0.029, 0.018, 1.134, null, chrome)
    }
    b.b(0x373735, 6.255 * side, 2.09, 0, 0.56, 0.172, 1.83)
    b.b(0x232631, 6.14 * side, 2.159, 0.19, 0.39, 0.107, 0.687)
    b.pole(5.64 * side, 1.02, 0.45, 1.59, 0.044)
    b.b(0x444643, 5.71 * side, 1.786, 0.53, 0.33, 0.78, 0.539)
    for (const d of [-1, 1]) {
      b.b(0x292c31, 6.54 * side, 0.669, 0.53 * d, 0.31, 0.237, 0.989)
      b.put(rod, steel, 6.735 * side, 0.67, 0.552 * d, 0.11, 0.133, 0.11, [0, 0, pi / 2], chrome)
      b.bar(iron, [6.8 * side, 0.67, 0.549 * d], [6.92 * side, 0.272, 0.423 * d], 0.078)
      b.bar(iron, [6.92 * side, 0.272, 0.423 * d], [6.71 * side, 0.593, 0.23 * d], 0.078)
    }
    b.b(steel, 7.01 * side, 0.461, 0, 0.12, 0.247, 0.361, null, chrome)
    for (const f of [-1.23, -0.73, 0.73, 1.23]) {
      b.b(cream, 6.683 * side, 2.63, f, 0.11, 1.19, 0.085)
    }
    for (const h of [2.11, 3.15]) {
      b.b(iron, 6.748 * side, h, 0, 0.034, 0.044, 2.42)
    }
    b.b(0x252630, 6.77 * side, 0.51, 0, 0.6, 0.22, 0.42)
  }
  if (front || end) {
    const x = 6.75 * dir
    for (const d of [-1, 1]) {
      b.b(0xdab681, x - 0.016 * dir, 2.627, 1.255 * d, 0.046, 1.169, 0.065, null, paint)
      b.b(0xe7cb95, x + 0.003 * dir, 2.632, 1.176 * d, 0.061, 1.113, 0.063, null, chrome)
      b.b(0xcca975, x + 0.012 * dir, 2.63, 0.661 * d, 0.053, 1.139, 0.052, null, paint)
      b.b(0x46494a, x + 0.059 * dir, 1.184, 0.865 * d, 0.042, 0.172, 0.276, null, chrome)
      b.b(0xe4c397, x + 0.065 * dir, 1.248, 0.864 * d, 0.068, 0.026, 0.269, null, chrome)
      for (const y of [1.053, 1.864, 2.018, 3.21]) {
        b.put(rod, 0xc8b999, x + 0.028 * dir, y, 1.06 * d, 0.025, 0.056, 0.025, [0, 0, pi / 2], chrome)
      }
    }
    b.b(0x24262a, x, 1.891, 0, 0.059, 0.238, 0.96)
    b.b(0xffffff, x + 0.033 * dir, 1.891, 0, 0.042, 0.182, 0.914, null, name)
    b.put(
      new T.PlaneGeometry(1, 1),
      0xffffff,
      x + 0.015 * dir,
      1.473,
      0,
      0.517,
      0.244,
      1,
      [0, (dir * pi) / 2, 0],
      number,
    )
    b.b(0xffdc9c, x, 1.973, 0, 0.023, 0.019, 2.294, null, chrome)
    b.b(0x37343a, x, 0.838, 0, 0.123, 0.066, 2.41)
    b.put(rod, 0x373b3e, x + 0.128 * dir, 0.538, 0, 0.252, 0.535, 0.252, [0, 0, pi / 2], chrome)
    b.b(0x4b453e, x + 0.419 * dir, 0.52, 0, 0.197, 0.257, 0.239, null, chrome)
    b.b(steel, x + 0.138 * dir, 0.263, 0, 0.112, 0.061, 1.412, null, chrome)
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        b.b(0x70675d, x, 0.465 + 0.065 * j, 0.862 * d, 0.136, 0.029, 0.217)
      }
      b.bar(0x22212a, [x, 0.65, 1.067 * d], [x + 0.117 * dir, 0.333, 0.829 * d], 0.063)
    }
    b.b(0x282830, x - 0.426 * dir, 2.105, 0, 0.532, 0.167, 2.057)
    b.b(0x514743, x - 0.674 * dir, 2.177, 0.22, 0.11, 0.142, 0.55)
    for (const d of [-1, 1]) {
      b.b(0x43504f, x - 1.138 * dir, 2.589, 0.497 * d, 0.045, 1.233, 0.062)
      b.b(0xd9b97d, x - 0.065 * dir, 2.67, 0.611 * d, 0.045, 1.092, 0.027, null, chrome)
      b.b(0xd9b97d, x - 0.063 * dir, 2.983, 0.855 * d, 0.036, 0.022, 0.464, null, chrome)
      b.b(0xffe4a7, x - 0.809 * dir, 3.083, 0.881 * d, 1.028, 0.028, 0.056, null, flat)
    }
    b.bar(iron, [x, 2.34, -0.14], [x, 3.168, 0.281], 0.029)
    b.bar(iron, [x, 2.15, -0.256], [x, 2.682, 0.081], 0.046)
    b.b(0x76726a, x, 3.18, 0, 0.093, 0.065, 0.65, null, chrome)
    for (const side of [-1, 1]) {
      const z = 0.863 * side
      b.b(0x1c2529, x, 1.17, z, 0.066, 0.151, 0.271)
      b.b(0xbb9c78, x + 0.03 * dir, 1.17, z, 0.019, 0.138, 0.244, null, chrome)
      if (end) {
        b.put(oval, 0x42627c, x + 0.116 * dir, 1.485, z, 0.07, 0.201, 0.201, null, chrome)
        b.put(oval, 0x242932, x + 0.141 * dir, 1.452, z, 0.018, 0.092, 0.164)
        b.put(oval, 0xffde9b, x + 0.146 * dir, 1.536, z - 0.04, 0.017, 0.022, 0.04, null, flat)
      }
      b.put(rod, 0x232833, x, 1.48, z, 0.36, 0.099, 0.36, [0, 0, pi / 2])
      b.put(rod, steel, x, 1.48, z, 0.325, 0.16, 0.325, [0, 0, pi / 2], chrome)
      if (end) {
        b.put(rod, 0x948271, x + 0.082 * dir, 1.48, z, 0.31, 0.047, 0.31, [0, 0, pi / 2], chrome)
        b.put(rod, 0x50251f, x + 0.105 * dir, 1.48, z, 0.235, 0.019, 0.235, [0, 0, pi / 2])
      }
      b.put(rod, front ? 0xfffee0 : 0x212838, x + 0.093 * dir, 1.48, z, 0.231, 0.035, 0.231, [0, 0, pi / 2], flat)
      b.b(end ? 0xff1b04 : 0x612d25, x + 0.071 * dir, 1.17, z, 0.073, 0.108, 0.224, null, flat)
      const light = glow(front ? 0xffdb7b : 0xff2008, front ? 1.11 : 0.256)
      light.position.set(x + 0.17 * dir, front ? 1.48 : 1.17, z)
      car.add(light)
      b.bar(steel, [x, 0.72, z], [x + 0.14 * dir, 0.24, 0.57 * z], 0.068)
    }
  }
  for (let i = -1; i <= 1; i++) {
    const x = 3.1 * i
    b.b(0x857c72, x, 4, 0, 2.12, 0.4, 1.53, null, chrome)
    for (const d of [-1, 1]) {
      b.b(0xaaa298, x, 4.2, 0.71 * d, 2.13, 0.083, 0.095)
      b.b(0x2f504b, x, 3.97, 0.96 * d, 3.1, 0.087, 0.13)
    }
    for (let j = -4; j < 5; j++) {
      b.b(0x3f4444, x + 0.189 * j, 4.215, 0, 0.117, 0.035, 1.16)
    }
    for (let j = -6; j < 7; j++) {
      b.b(iron, x + 0.143 * j, 4.03, 0, 0.073, 0.24, 1.55)
    }
  }
  if (!end) {
    b.b(iron, 4.75, 3.98, 0, 1.6, 0.13, 1.04)
    for (const z of [-0.34, 0.34]) {
      for (const sign of [-1, 1]) {
        const p = [4.73 + 1.21 * sign, 4.77, z]
        b.bar(iron, [4.73, 4.02, z], p, 0.054)
        b.bar(iron, p, [4.73, 5.49, z], 0.048)
      }
    }
    b.b(iron, 4.73, 5.49, 0, 0.2, 0.056, 1.77)
  }
  b.build(car)
  return car
}

function grit() {
  const m = new T.MeshLambertMaterial()
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 street;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '\n      street=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n      #include <project_vertex>\n    ',
      )
    shader.fragmentShader =
      '\n    varying vec3 street;\n    float grit(vec2 p){\n      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));\n      q+=dot(q,q.yzx+19.19);\n      return fract((q.x+q.y)*q.z);\n    }\n    float roughness(vec2 p){\n      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n      return mix(mix(grit(i),grit(i+vec2(1.,0.)),f.x),mix(grit(i+vec2(0.,1.)),grit(i+1.),f.x),f.y);\n    }\n    ' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '\n      #include <color_fragment>\n      vec2 p=street.xz+street.y*vec2(.84,1.);\n\n      // Fade subpixel grains to their mean before they start shimmering.\n      float footprint=length(fwidth(p));\n      float detail=mix(roughness(p*32.),.5,smoothstep(.45,1.8,footprint*32.));\n      float wear=roughness(p*5.)*.35+detail*.46+roughness(p)*.19;\n      float gritFine=mix(roughness(p*71.),.5,smoothstep(.45,1.8,footprint*71.));\n      if(street.z < -3. && street.y>=0. && street.y<.06){\n        float tire=abs(abs(fract((street.z+7.13)/3.1)-.5)-.242);\n        diffuseColor.rgb*=1.21-.34*exp(-tire*tire*71.)+.15*roughness(p*vec2(.3,1.4));\n      }\n      diffuseColor.rgb*= .318+.823*wear+.524*gritFine;\n      diffuseColor.rgb*=mix(.42,1.,smoothstep(.21,.36,wear));\n      if(street.z>2. && street.z<32. && abs(street.x+5.43)<.035){\n        vec2 face=vec2(street.z,street.y-.112*street.z);\n        vec2 cell=mat2(.82,.82,-.82,.82)*face+vec2(wear-.5,gritFine-.5)*.058;\n        vec2 edge=abs(fract(cell)-.5);\n        float joint=max(edge.x,edge.y);\n        diffuseColor.rgb*=.55+.86*grit(floor(cell));\n        diffuseColor.rgb*=1.41-1.18*smoothstep(.448,.495,joint);\n        diffuseColor.rgb*=1.+.74*smoothstep(.41,.455,joint)*step(.5,fract(cell.x));\n        diffuseColor.rgb*=mix(vec3(.64,.78,.282),vec3(1.),smoothstep(.19,.38,roughness(face*1.65)));\n      }\n      if(street.z>2. && abs(street.x)<4.09 && street.y<2.46){\n        diffuseColor.rgb*=1.16+1.49*pow(gritFine,6.);\n        diffuseColor.rgb*=mix(.49,1.,smoothstep(0.,.24,abs(street.x-3.86)));\n      }\n    ',
      )
  }
  return m
}

function line(near, far, gravel) {
  const count = Math.ceil(lap / 2)
  const pos = (s, z, y) => {
    const [x, d, a] = path(s)
    return [x + z * Math.sin(a), y, d + z * Math.cos(a)]
  }
  for (let j = 0; j < count; j++) {
    const s = (j * lap) / count - 148,
      [x, z, a] = path(s),
      w = lap / count
    const atSea = s > 148 && s < lap - 148,
      b = atSea ? far : near
    const plank = (c, y, offset, width, h, d, m) => b.b(c, ...pos(s, offset, y), width, h, d, [0, a, 0], m)
    plank(atSea ? 0x887e6d : 0x272a32, -0.28, 0, w + 0.063, 0.44, 3.69, gravel)
    if (Math.abs(x) > 4 || atSea) {
      for (let k = -1; k <= 1; k++) {
        b.b(0x392d2b, ...pos(s + (k * w) / 3, 0, -0.008), 0.229, 0.104, 2.37, [0, a, 0])
      }
    }
    for (const side of [-1, 1]) {
      plank(0x773b21, 0.083, 0.748 * side, w + 0.03, 0.136, 0.095)
      plank(0xc3b6a2, 0.157, 0.748 * side, w + 0.03, 0.032, 0.102, chrome)
    }
    if (atSea) {
      if (j % 5 === 0) {
        b.pole(x, -3.7, z, 3.03, 1.1, 0x797273)
        plank(0x998f83, -0.72, 0, 1.36, 0.51, 3.84)
      }
      for (const o of [-1.79, 1.79]) {
        plank(steel, 0.57, o, w + 0.04, 0.045, 0.063)
        plank(steel, 0.19, o, 0.07, 0.82, 0.07)
      }
    }
  }
  near.b(0x34313a, 96, -0.113, -1.88, 64, 0.108, 0.34, null, gravel)
  const chip = new T.IcosahedronGeometry(0.5, 0)
  for (let i = 0; i < 4250; i++) {
    const x = 68 + (((107 * i) % 4229) / 4229) * 17.82
    const z = 1.657 * Math.sin(3.10831 * i)
    const size = 0.066 + 0.067 * Math.abs(Math.cos(39.478 * i))
    near.put(
      chip,
      [0x262b33, 0x525057, 0x3c4250, 0x4c4747, 0x222536][i % 5],
      x,
      -0.023,
      z,
      1.64 * size,
      0.737 * size,
      size,
      [0.11, i, 0.139],
    )
  }
  for (let i = 0; i < 48; i++) {
    const s = (i * lap) / 48 - 6
    const [x, z] = path(s),
      b = s > 148 && s < lap - 148 ? far : near
    const side = s > 60 && s < 145 ? -2.19 : 2.19
    const pole = pos(s, side, 0)
    b.pole(...pole.slice(0, 3), 7.38, 0.196, 0x665f57)
    b.bar(steel, [pole[0], 6.39, pole[2]], pos(s, -0.51 * Math.sign(side), 6.39), 0.081)
    b.bar(iron, [pole[0], 7.19, pole[2]], [x, 6.39, z], 0.041)
    b.bar(iron, [x, 5.51, z], [x, 6.42, z], 0.052)
    for (let k = 0; k < 6; k++) {
      const pt = (u, h) => pos(s + (u * lap) / 48, 0, h)
      b.bar(iron, pt(k / 6, 5.51), pt((k + 1) / 6, 5.51), 0.026)
      const high = (u) => pt(u, 6.42 - 0.49 * Math.sin(u * pi))
      b.bar(iron, high(k / 6), high((k + 1) / 6), 0.026)
      k % 2 === 0 && b.bar(iron, high(k / 6), pt(k / 6, 5.51), 0.014)
    }
  }
}

function road(b, m, town, deck) {
  b.b(0x3a3e52, 0, -0.61, -6.716, 296, 1.23, 9.568, null, m)
  b.b(0x494752, 0, -1.71, -3, 296, 2.86, 16, null, m)
  b.b(0xb0a99a, 0, -0.29, -11.81, 299, 0.86, 1.78, null, m)
  b.b(0x968167, 0, -1.57, -12.11, 298, 3.42, 1.18, null, m)
  b.b(0xe7aa50, 0, 0.016, -7.13, 274, 0.021, 0.095)
  b.b(cream, -18.979, 0.021, -6.481, 2.16, 0.018, 0.209, null, m)
  for (const sign of [-1, 1]) {
    b.b(cream, -19.619, 0.021, 0.291 * sign - 6.481, 0.925, 0.017, 0.134, [0, 0.649 * -sign, 0])
  }
  for (const z of [-4.21, -10.54]) {
    b.b(0xf1ece1, 0, 0.017, z, 274, 0.02, 0.099, null, m)
  }
  for (const side of [-1, 1]) {
    b.b(0xa1907a, 76 * side, -0.129, -2.058, 141, 0.523, 0.309, null, m)
    for (let j = 0; j < 53; j++) {
      const x = side * (6.4 + 2.664 * j)
      b.b(0xb8aa96, x, 0.361, -2.136, 0.112, 0.792, 0.13)
      b.b(0xdbc9ab, x, 0.819, -2.136, 0.131, 0.061, 0.134)
      if (side < 0 && j < 12) {
        for (const y of [0.33, 0.527, 0.781]) {
          b.put(rod, 0x7f6354, x, y, -2.21, 0.034, 0.021, 0.034, [pi / 2, 0, 0])
        }
      }
    }
    for (let j = 0; j < 35; j++) {
      const x = side * (151.1 + (j % 5) * 0.86)
      b.put(
        stone,
        j % 3 ? 0x786857 : 0x887664,
        x,
        -0.863,
        1.34 * Math.floor(j / 5) - 11.8,
        2.41,
        1.51 + 0.5 * Math.sin(j),
        2.22,
        [0, 1.31 * j, 0],
      )
    }
  }
  const bend = new T.TorusGeometry(3.55, 0.064, 5, 36, pi)
  for (const side of [-1, 1]) {
    b.put(bend, 0xebe6ce, 137 * side, 0.014, -7.13, 1, 1, 0.31, [pi / 2, 0, (-side * pi) / 2])
    b.put(rod, 0x9b9687, 136 * side, 0.098, -7.13, 1.54, 0.169, 1.54)
    b.put(oval, 0x48612a, 136 * side, 0.418, -7.13, 1.243, 0.973, 1.164)
    b.pole(136 * side, 0.239, -7.13, 2.18, 0.084, 0x57545d)
    b.put(rod, 0x284f87, 136 * side, 2.184, -7.13, 0.805, 0.101, 0.805, [0, 0, pi / 2])
    b.b(cream, 135.938 * side, 2.184, -7.13, 0.039, 0.085, 0.529)
    for (const lean of [-1, 1]) {
      b.b(cream, 135.939 * side, 2.184 + 0.092 * lean, -7.13 - 0.156 * side, 0.047, 0.082, 0.271, [
        side * lean * 0.75,
        0,
        0,
      ])
    }
    b.b(0xbda688, 144 * side, 0.098, -7.09, 4.82, 0.193, 8.331, null, m)
    for (let k = -4; k <= 4; k++) {
      b.pole(142.158 * side, 0, -7.16 + k, 1.067, 0.096)
      b.b(k % 2 ? 0xf6b342 : 0x372d28, 142.158 * side, 0.699, k - 7.16, 0.131, 0.269, 0.996)
      b.put(oval, 0x3b5828, 144.78 * side, 0.617, k - 7.142, 2.112, 1.565, 2.394)
      b.put(stone, 0x655951, 148.948 * side, -2.604, k - 7.163, 3.472, 3.088, 3.524, [k, k, 0])
    }
    b.b(0x73624e, 147.83 * side, -1.349, -7.182, 0.63, 3.181, 10.273, null, m)
    for (let k = 0; k < 33; k++) {
      const x = side * (6 + 4.26 * k)
      b.b(0x464343, x, -1.284, -12.764, 0.121, 2.786, 0.166, null, m)
      for (const y of [-0.12, -1.285, -2.213]) {
        b.b(0x685849, x, y, -12.726, 4.246, 0.048, 0.147, null, m)
      }
    }
  }
  {
    const x = -35.7
    b.pole(x, 0, -3.171, 6.19, 0.143, 0x534a46)
    b.bar(steel, [x, 5.93, -3.171], [x, 5.93, -9.156], 0.107)
    b.bar(steel, [x, 6.139, -3.171], [x, 5.93, -6.088], 0.041)
    b.b(0xaba18d, x, 5.646, -6.008, 0.321, 0.622, 2.576)
    for (let i = -1; i <= 1; i++) {
      b.put(
        rod,
        1 === i ? 0x3df59e : 0x272633,
        x + 0.172,
        5.646,
        0.752 * i - 6.008,
        0.466,
        0.071,
        0.466,
        [0, 0, pi / 2],
        flat,
      )
    }
    b.b(0xe5dfcd, x, 5.65, -8.34, 0.16, 0.578, 2.192)
    b.b(
      0xffffff,
      x + 0.089,
      5.671,
      -8.34,
      0.019,
      0.489,
      2.06,
      null,
      decal('潮風臨海駅前', '#eae8dd', '#3d444b', 512, 118),
    )
  }
  for (let j = 0; j < 16; j++) {
    b.b(j % 2 ? iron : 16757539, -32.31, 0.14 + 0.238 * j, -3.21, 0.148, 0.239, 0.148)
  }
  b.b(0xd39b32, -32.12, 0.798, -3.2, 0.462, 0.568, 0.51)
  b.b(iron, -31.878, 0.864, -3.2, 0.027, 0.26, 0.326)
  for (const y of [2.74, 3.28, 3.82]) {
    b.put(rod, iron, -32.3, y, -3.45, 0.415, 0.335, 0.415, [0, 0, pi / 2])
    b.put(rod, 0x512227, -32.131, y, -3.45, 0.336, 0.018, 0.336, [0, 0, pi / 2], chrome)
  }
  for (const a of [-0.84, 0.84]) {
    b.b(0xe9af4a, -32.26, 4.417, -3.23, 0.084, 0.137, 1.101, [a, 0, 0])
  }
  b.pole(-47.38, 0, 2.789, 9.67, 0.262, 0x84786d)
  b.pole(-26.38, 0, 2.789, 9.67, 0.262, 0x84786d)
  for (const y of [0.5, 0.97, 2.59, 3.615, 3.854, 5.944, 6.09, 7.23]) {
    b.pole(-26.38, y, 2.789, 0.092, 0.281, 0x423a32)
  }
  for (const y of [6.86, 7.54, 9.112]) {
    b.b(steel, -47.38, y, 2.789, 0.083, 0.069, 1.563)
    b.b(steel, -26.38, y, 2.789, 0.083, 0.069, 1.563)
    for (const d of [-1, 1]) {
      const z = 2.789 + 0.713 * d
      b.pole(-26.38, y, z, 0.207, 0.088, 0x917d6a)
      b.pole(-47.38, y, z, 0.207, 0.088, 0x917d6a)
      const wire = (k) => [
        k * (k < 0 ? 3 : 4.61) - 26.38,
        y + 0.163 - 0.012 * Math.abs(k) * (7 - Math.abs(k)),
        z + (Math.max(0, k) * (0.471 - 0.462 * d)) / 7,
      ]
      for (let j = -7; j < 7; j++) {
        b.bar(iron, wire(j), wire(j + 1), 0.018)
      }
    }
  }
  b.pole(-23.69, 0, 3.321, 2.861, 0.055, 0xc46013)
  b.put(rod, 0xb6450e, -23.69, 2.767, 3.321, 0.746, 0.119, 0.746, [0, 0, pi / 2])
  b.put(rod, 0x845738, -23.614, 2.767, 3.321, 0.074, 0.077, 0.074, [0, 0, pi / 2])
  b.pole(-55.9, 0, -11.18, 3.481, 0.088)
  b.put(new T.CylinderGeometry(0.647, 0.647, 0.094, 3), 0x27497c, -55.9, 3.24, -11.18, 1, 1, 1, [
    0,
    pi / 6,
    pi / 2,
  ])
  b.pole(-18.424, 0, -3.026, 7.5, 0.22, 0x342f30)
  b.pole(-18.424, 0, -3.026, 0.47, 0.346, 0x958670)
  for (const y of [0.058, 0.23, 0.601, 0.688, 2.951, 4.863, 4.976, 6.15, 6.503]) {
    b.put(
      rod,
      0x5a4642,
      -18.424,
      y,
      -3.026,
      y < 0.7 ? 0.258 : 0.232,
      0.039,
      y < 0.7 ? 0.258 : 0.232,
      null,
      chrome,
    )
  }
  for (let i = 0; i < 3; i++) {
    b.b(0xffe1ad, -18.341, 0.413 + 0.072 * i, -3.026, 0.019, 0.024, 0.247)
  }
  b.b(steel, -25.5, 5.873, -9.57, 0.31, 0.46, 3.39)
  b.b(0xaea497, -25.283, 5.873, -8.767, 0.16, 0.464, 1.775)
  b.b(steel, -25.159, 5.914, -8.69, 0.109, 0.071, 1.697)
  b.b(iron, -25.309, 5.882, -9.57, 0.124, 0.377, 3.19)
  for (let i = -1; i <= 1; i++) {
    b.put(rod, 0x323442, -25.206, 5.882, 0.433 * i - 10.36, 0.276, 0.288, 0.276, [0, 0, pi / 2])
  }
  b.bar(steel, [-25.5, 5.873, -8.07], [-25.5, 5.873, -12.278], 0.11)
  b.pole(-25.5, 0, -12.278, 6.349, 0.139)
  b.bar(steel, [-18.424, 6.2, -3.026], [-18.424, 6.2, 0], 0.074)
  b.bar(iron, [-18.424, 6.2, 0], [-18.424, 5.51, 0], 0.041)
  b.bar(steel, [-18.424, 6.78, -3.026], [-18.424, 6.2, -0.614], 0.039)
  const rail = (a, c, z, y) => {
    if (z < -10 || z > 0) {
      for (let x = a; x <= c; x += 2.75) {
        b.pole(x, 0.02, z, y, 0.084, 0xc7bfae)
      }
    }
    for (let j = 1; j <= 3; j++) {
      b.b(0xc4bba8, (a + c) / 2, (j * y) / 3, z, c - a, 0.086, 0.061, null, m)
    }
  }
  rail(-147, 147, -12.43, 1.1)
  for (const x of [-76, 76]) {
    b.b(0xc8b493, x, 0.098, -2.12, 142, 0.249, 0.231, null, m)
  }
  for (const side of [-1, 1]) {
    const x = 75 * side
    rail(x - 70, x + 70, -2.12, 0.81)
  }
  b = town
  const gable = new T.Shape()
  gable.moveTo(-4.26, 0)
  gable.lineTo(0, 1.642)
  gable.lineTo(4.26, 0)
  gable.closePath()
  const attic = new T.ExtrudeGeometry(gable, {
    depth: 10.697,
    bevelEnabled: !1,
  })
    .translate(0, 0, -5.3485)
    .rotateY(pi / 2)
  const streetGable = attic
    .clone()
    .rotateY(-pi / 2)
    .scale(1.24, 1, 0.77)
  for (const side of [-1, 1]) {
    const x = 75 * side
    rail(x - 70, x + 70, 2.06, 0.81)
    b.b(0x706b5e, x, -0.19, 6.2, 142, 0.48, 8, null, m)
    for (let j = 0; j < 12; j++) {
      const xx = side * (17 + 11.13 * j) + (side < 0 && 0 === j ? 0.41 : 0)
      if (7 === j || 10 === j) {
        continue
      }
      const h = [
        side < 0 ? 6.96 : 6.35,
        side < 0 ? 7.12 : 9.42,
        6.53,
        6.17,
        9.52,
        12.64,
        6.78,
        6.1,
        9.57,
        6.51,
        9.2,
        6.23,
      ][j]
      const facade = side < 0 && 1 === j ? 0xaf9181 : [0xe4c9a7, 0xffe6be, 0xc97751, 0xc0ada3][j % 4]
      b.b(facade, xx, h / 2, 10, 10.52, h, 8, null, m)
      b.b(0x756e65, xx, -0.339, 10, 10.91, 0.78, 8.36, null, m)
      b.b(0x3c362d, xx, -0.346, 10, 11.56, 0.097, 9.09)
      b.b(steel, xx, h + 0.23, 10, 11, 0.46, 8.64)
      const facing = j % 4 === 0
      b.put(facing ? streetGable : attic, facade, xx, h + 0.35, 10, 1, 1, 1, null, m)
      const roofColor = [0x7c5647, 0x37404c, 0x654746][j % 3]
      for (const d of [-1, 1]) {
        if (facing) {
          b.b(roofColor, xx + 2.677 * d, h + 1.264, 10, 5.932, 0.217, 8.87, [0, 0, 0.301 * -d])
          b.b(0xe2d1b3, xx + 2.677 * d, h + 1.147, 5.537, 5.932, 0.129, 0.134, [0, 0, 0.301 * -d])
          b.b(0x49372e, xx + 5.489 * d, h + 0.395, 10, 0.165, 0.193, 8.931)
        } else {
          b.b(roofColor, xx, h + 1.244, 10 + 2.116 * d, 11.32, 0.212, 4.882, [0.345 * d, 0, 0])
          b.b(0x392f31, xx, h + 0.491, 10 + 4.436 * d, 11.352, 0.216, 0.113)
        }
        b.b(0x987662, xx + 5.116 * d, 0.476 * h, 6.046, 0.174, 0.959 * h, 0.223)
      }
      facing
        ? b.b(0x6a5144, xx, h + 2.153, 10, 0.24, 0.137, 8.985)
        : b.b(0xa48b6f, xx, h + 2.129, 10, 11.434, 0.157, 0.234)
      if (j % 3 === 1) {
        b.pole(xx + 3.57, h + 1.748, 10, 2.472, 0.052)
        b.b(iron, xx + 3.57, h + 3.74, 10, 0.037, 0.041, 1.826)
        for (let k = -3; k <= 3; k++) {
          b.b(steel, xx + 3.57, h + 3.74, 10 + 0.252 * k, 1.21, 0.033, 0.032)
        }
      }
      if ([6, 8, 9, 11].includes(j)) {
        const d = 8 === j ? -side : side
        const edge = xx + 5.285 * d
        b.pole(edge + 0.11 * d, 0, 13.76, h + 0.35, 0.143, 0x574e50)
        b.b(0x948371, edge, 0.246, 10, 0.12, 0.52, 8)
        for (let y = 1.59; y < h; y += 3.04) {
          for (const z of [7.46, 9.22, 12.25]) {
            b.b(0x584940, edge, y, z, 0.092, 1.6, 1.33)
            b.b(0x354653, edge + 0.053 * d, y, z, 0.049, 1.47, 1.21, null, chrome)
            b.b(cream, edge + 0.094 * d, y, z, 0.057, 1.5, 0.066)
            b.b(0x615d53, edge + 0.177 * d, y + 0.85, z, 0.56, 0.1, 1.54)
          }
          b.b(cream, edge + 0.18 * d, y - 0.52, 10.81, 0.42, 0.59, 0.86)
          b.put(rod, 0x85766a, edge + 0.397 * d, y - 0.52, 10.81, 0.42, 0.058, 0.42, [0, 0, pi / 2])
        }
      }
      const seasideHome = side < 0 && 0 === j
      for (let floor = seasideHome ? 2.49 : 1.69; floor < h; floor += 3.04) {
        b.b(cream, xx, floor - 1.23, 5.36, 9.82, 0.21, 1.45)
        b.b(cream, xx, floor - 0.31, 4.66, 9.68, 0.058, 0.058)
        if (seasideHome) {
          for (const d of [-1, 1]) {
            b.b(0xc78143, xx + 5.02 * d, floor, 5.787, 0.463, 3.05, 0.731)
            b.b(0xd9c6aa, xx + 4.736 * d, floor, 5.452, 0.109, 3.05, 0.082)
            b.b(0xb3a293, xx + 4.451 * d, floor, 5.912, 0.167, 2.06, 0.199)
          }
          for (let k = -33; k <= 33; k++) {
            b.b(0xa49b89, xx + 0.146 * k, floor - 0.759, 4.663, 0.023, 0.922, 0.039)
          }
          b.b(0xffedcb, xx, floor - 0.75, 4.66, 9.71, 0.029, 0.037)
          for (const d of [-1, 1]) {
            b.b(0xf4d9b4, xx + 4.83 * d, floor - 0.755, 4.709, 0.122, 0.921, 0.115)
          }
        } else {
          for (let i = -15; i <= 15; i++) {
            b.b(cream, xx + 0.32 * i, floor - 0.76, 4.66, 0.039, 0.92, 0.04)
          }
        }
        for (let i = -2; i <= 2; i++) {
          b.b(0x354454, xx + 1.79 * i, floor, 5.94, 1.59, 1.99, 0.087, null, chrome)
          b.b(0xa7a397, xx + 1.79 * i, floor, 5.83, 0.047, 1.99, 0.045)
          if (j < 5) {
            for (const d of [-1, 1]) {
              b.b(0xd8c7a5, xx + 1.79 * i + 0.831 * d, floor, 5.854, 0.056, 2.04, 0.079)
              b.b(0xecdeca, xx + 1.79 * i, floor + 1.009 * d, 5.818, 1.69, 0.092, 0.19)
            }
            b.b(0x6f766f, xx + 1.79 * i, floor + 0.77, 5.813, 1.631, 0.059, 0.056)
            b.b(0xecc29b, xx + 1.79 * i, floor + 1.095, 5.563, 1.737, 0.068, 0.872, [0.179, 0, 0])
          }
        }
      }
    }
  }
  function ramp(c, x, z, w, h, d, y = 0, material = m) {
    b.b(c, x, 0.06 + 0.112 * (z - 2) + y - 0.5 * h, z, w, h, d, [-0.112, 0, 0], material)
  }
  ramp(0x554f50, 0, 17, 12, 0.5, 30)
  for (const side of [-1, 1]) {
    ramp(0xece1cc, 3.91 * side, 17, 0.112, 0.022, 30, 0.021)
    ramp(0xa79f93, 4.81 * side, 17, 1.39, 0.29, 30, 0.161)
    for (let j = 0; j < 30; j++) {
      ramp(0xb4a499, 4.22 * side, 2.5 + j, 0.241, 0.32, 0.988, 0.198)
    }
    ramp(0x686458, 6.9 * side, 17, 2.94, 4.2, 30, side < 0 ? 2.53 : 0.59)
    for (let j = 0; j < 72; j++) {
      b.pole(5.68 * side, (side < 0 ? 2.53 : 0.59) + 0.042 * j, 2 + 0.37 * j, 1, 0.045, 0xb7aea0)
    }
    ramp(cream, 5.68 * side, 15, 0.088, 0.085, 26, side < 0 ? 3.57 : 1.63)
  }
  for (let j = -5; j <= 5; j++) {
    ramp(0xeedec8, 0.721 * j, 5.91, 0.403, 0.021, 1.72, 0.018)
  }
  for (const z of [4.24, 7.27]) {
    ramp(0xe4dace, -1.9, z, 3.82, 0.02, 0.199, 0.024)
  }
  const mark = decal('止', 'transparent', '#ece3d3', 128, 128)
  for (const [j, t] of ['止', 'ま', 'れ'].entries()) {
    const z = 8.33 + 1.48 * j
    const tex = j ? decal(t, 'transparent', '#ece3d3', 128, 128) : mark
    b.b(0xffffff, -1.89, 0.102 + 0.112 * (z - 2), z, 1.64, 1.762, 0.021, [-pi / 2 - 0.112, 0, 0], tex)
  }
  ramp(cream, 2.24, 9.16, 0.184, 0.021, 2.31, 0.024)
  for (const d of [-1, 1]) {
    b.b(cream, 2.24 + 0.245 * d, 0.9842800000000002, 9.94, 0.168, 0.022, 0.953, [-0.112, 0.734 * -d, 0], m)
  }
  for (const x of [-4.05, 4.05]) {
    for (let j = 0; j < 16; j++) {
      ramp(0x282936, x, 5 + 0.104 * j, 0.197, 0.036, 0.059, 0.026)
    }
  }
  b.put(rod, 0x7e7063, 0.88, 0.961, 9.77, 0.71, 0.037, 0.71, [-0.112, 0, 0], m)
  for (let k = -4; k <= 4; k++) {
    ramp(0x524948, 0.88, 9.77 + 0.058 * k, 0.53, 0.026, 0.009, 0.058)
  }
  b = deck
  for (let j = -5; j <= 5; j++) {
    b.b(0xde8822, 0.73 * j, 0.072, 0, 0.721, 0.115, 4.08, null, m)
  }
  for (const z of [-1, 1]) {
    b.b(cream, 0, 0.136, 1.84 * z, 7.92, 0.018, 0.08)
  }
}

function crossing(town, road, townGroup, roadGroup, signs) {
  const arms = [],
    lamps = [],
    red = glow(0xff1b0d, 1.38)
  const sign = decal('ふみきり  ➜', '#240f08', '#ffae25', 396, 105)
  const hood = new T.CylinderGeometry(0.207, 0.208, 0.282, 16, 1, !0, 0.56 * -pi, 1.12 * pi)
  const visor = new T.MeshPhongMaterial({
    side: T.DoubleSide,
    specular: 0x948169,
  })
  for (const side of [-1, 1]) {
    const x = 4.04 * side,
      z = -1 === side ? 2.01 : -2.18
    const b = -1 === side ? town : road,
      scene = -1 === side ? townGroup : roadGroup
    for (let j = 0; j < 16; j++) {
      b.pole(x, 0.267 * j, z, 0.267, 0.118, j % 2 ? iron : 16757539)
    }
    for (const d of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        b.b(i % 2 ? 16757539 : iron, x + 0.177 * i, 3.97 + 0.141 * i * d, z + 0.072 * d, 0.231, 0.176, 0.084, [
          0,
          0,
          0.672 * d,
        ])
      }
    }
    for (let j = 0; j < 2; j++) {
      const y = 2.54 + 0.56 * j
      b.put(rod, iron, x, y, z + 0.145, 0.42, 0.26, 0.42, [pi / 2, 0, 0])
      b.put(hood, 0x282633, x, y, z + 0.394, 1, 1, 1, [-pi / 2, 0, 0], visor)
      b.put(rod, 0x282936, x, y, z + 0.259, 0.437, 0.103, 0.437, [pi / 2, 0, 0], chrome)
      b.put(rod, 0x1c1a20, x, y, z + 0.315, 0.355, 0.024, 0.355, [pi / 2, 0, 0])
      b.bar(steel, [x - 0.209, y, z + 0.046], [x + 0.206, y, z + 0.046], 0.064)
      const lamp = new T.Mesh(oval, new T.MeshBasicMaterial())
      lamp.scale.set(0.301, 0.301, 0.139)
      lamp.position.set(x, y, z + 0.328)
      b.put(oval, 0xff926d, x - 0.041, y + 0.068, z + 0.392, 0.046, 0.026, 0.012, null, flat)
      const halo = red.clone()
      halo.position.set(x, y, z + 0.449)
      scene.add(lamp, halo)
      lamps.push({
        lamp,
        halo,
        j,
      })
    }
    for (const h of [1.114, 1.816, 2.284, 2.856, 3.425, 4.043]) {
      b.pole(x, h, z, 0.057, 0.153, steel)
      b.put(rod, 0xb4a785, x, h + 0.026, z + 0.078, 0.027, 0.031, 0.027, [pi / 2, 0, 0], chrome)
    }
    b.b(iron, x, 1.52, z, 0.68, 0.39, 0.372)
    b.b(0xffffff, x, 1.52, z + 0.19, 0.612, 0.23, 0.027, null, sign)
    b.b(steel, x - 0.51, 0.79, z, 0.36, 1.57, 0.34)
    b.b(0xe6dac7, x - 0.51, 1.548, z + 0.067, 0.324, 0.348, 0.301)
    b.put(rod, 0x76201c, x - 0.51, 1.552, z + 0.222, 0.158, 0.04, 0.158, [pi / 2, 0, 0])
    b.b(0xeadfd0, x - 0.51, 1.16, z + 0.185, 0.299, 0.302, 0.023)
    for (let j = 0; j < 4; j++) {
      b.b(steel, x - 0.51, 1.055 + 0.055 * j, z + 0.199, 0.236, 0.016, 0.013)
    }
    b.bar(iron, [x, 4.159, z], [x, 5.32, z], 0.052)
    b.b(iron, x, 4.73, z, 0.122, 0.323, 0.18)
    for (const d of [-1, 1]) {
      const xx = 3.73 * d
      b.b(0x393338, xx, 0.54, z, 0.47, 1.02, 0.51)
      b.b(16757539, xx, 0.83, z, 0.49, 0.36, 0.52)
      for (const k of [-1, 0, 1]) {
        b.b(iron, xx + 0.166 * k, 0.829, z + 0.265, 0.072, 0.322, 0.023, [0, 0, -0.46])
      }
      b.b(steel, xx, 0.169, z, 0.57, 0.194, 0.599)
      const arm = new T.Group(),
        stripes = new Batch()
      for (let j = 0; j < 12; j++) {
        stripes.b(j % 2 ? iron : 16757539, -d * (j + 0.5) * 0.31, 0, 0, 0.31, 0.078, 0.078)
      }
      stripes.build(arm)
      arm.position.set(xx, 0.88, z)
      arms.push({
        arm,
        d,
      })
      scene.add(arm)
    }
  }
  let b = new Batch()
  const disk = (x, y, z, c, r, d = 0.085) => b.put(rod, c, x, y, z, r, d, r, [pi / 2, 0, 0], chrome)
  for (const x of [-4.706, 4.29]) {
    b.pole(x, 0.32, 5.08, 2.83, 0.09, x < 0 ? steel : 0xd04b16)
    disk(x, 3.06, 5.08, 0xbb411a, 0.909)
    disk(x, 3.06, 5.134, x < 0 ? 0x163778 : 0x88939a, 0.793)
    x < 0 && b.b(0xbb2c18, x, 3.06, 5.19, 0.814, 0.079, 0.06, [0, 0, -0.58])
  }
  b.pole(-4.307, 0.21, 3.75, 2.74, 0.054, 0xc5c1af)
  b.put(new T.CylinderGeometry(0.5, 0.5, 1, 3), 0x183f88, -4.307, 2.93, 3.75, 0.93, 0.056, 1.02, [-pi / 2, 0, 0])
  b.put(oval, cream, -4.307, 3.05, 3.79, 0.091, 0.091, 0.053)
  for (const d of [-1, 1]) {
    b.bar(cream, [-4.307, 2.87, 3.79], [0.093 * d - 4.307, 2.741, 3.79], 0.035)
    b.bar(cream, [-4.307, 3, 3.79], [0.089 * d - 4.307, 2.912, 3.79], 0.03)
    b.b(cream, 0.106 * d - 4.307, 2.693, 3.793, 0.16, 0.033, 0.016)
  }
  b.b(cream, -4.307, 2.94, 3.79, 0.049, 0.126, 0.029)
  for (let i = 0; i < 7; i++) {
    b.pole(4.29, 1.51 + 0.151 * i, 5.08, 0.071, 0.099, cream)
  }
  const mirror = new T.ShaderMaterial({
    vertexShader:
      'varying vec2 face;\n    void main(){face=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 face;\n    void main(){\n      vec2 p=face*(1.+dot(face,face)*2.24);\n      vec3 col=mix(vec3(.87,.72,.46),vec3(.08,.31,.56),smoothstep(-.05,.47,p.y));\n      if(p.y<.08-.17*abs(p.x))col=vec3(.172,.137,.124);\n      if(p.y<.68*abs(p.x)-.023&&abs(p.x)>-.98*p.y+.17)\n        col=p.x<0.?vec3(.143,.164,.044):vec3(.68,.57,.363);\n      if(abs(p.y+.044)<.021||abs(abs(p.x)+.99*p.y-.143)<.019&&p.y<0.)col=vec3(.93,.77,.58);\n      col+=vec3(.66,.52,.36)*pow(max(.0,1.-length(p-vec2(.23,.09))),7.);\n      gl_FragColor=vec4(col,1.);\n    }',
  })
  b.put(new T.CircleGeometry(0.38, 30), 0xffffff, 4.29, 3.06, 5.185, 1, 1, 1, null, mirror)
  b.build(signs)
  b = town
  b.b(0x76716a, 4.87, 0.98, 2.45, 0.85, 1.96, 0.62)
  b.b(0xf1e8db, 4.87, 1.17, 2.78, 0.58, 0.74, 0.03)
  const warning = decal('踏切注意', '#e7dfcf', '#982313', 256, 64)
  for (const d of [-1, 1]) {
    b.b(steel, 4.87 + 0.358 * d, 1.163, 2.769, 0.021, 1.44, 0.065)
    b.b(0xc2b8a5, 4.87, 0.974 + 0.941 * d, 2.447, 0.931, 0.073, 0.688)
  }
  b.b(0xffffff, 4.87, 0.979, 2.829, 0.479, 0.135, 0.026, null, warning)
  b.b(0xffffff, 4.43, 1.248, 2.45, 0.029, 0.13, 0.538, null, warning)
  b.put(rod, 0xc93627, 4.87, 1.319, 2.823, 0.287, 0.039, 0.287, [pi / 2, 0, 0])
  b.put(rod, 0xf4e6d2, 4.87, 1.319, 2.853, 0.208, 0.03, 0.208, [pi / 2, 0, 0])
  b.b(0xbd2824, 4.87, 1.32, 2.889, 0.232, 0.037, 0.025, [0, 0, -0.68])
  for (let i = 0; i < 5; i++) {
    b.b(0x453e35, 4.87, 0.28 + 0.067 * i, 2.78, 0.487, 0.037, 0.047)
    b.b(0x393944, 4.429, 0.28 + 0.067 * i, 2.42, 0.027, 0.028, 0.439)
  }
  b.pole(5.89, 0, 3.26, 9.7, 0.283, 0x857b71)
  for (let j = 0; j < 7; j++) {
    b.pole(5.89, 1.21 * j, 3.26, 0.054, 0.301)
  }
  for (const h of [5.77, 6.357, 6.47, 7.27, 8.04]) {
    b.b(steel, 5.89, h, 3.26, 0.644, 0.078, 0.191)
    for (const d of [-1, 1]) {
      b.pole(5.89 + 0.251 * d, h, 3.26, 0.173, 0.082, 0xab9b78)
      b.bar(iron, [5.89, h, 3.26], [5.89 + 0.443 * d, h - 0.289, 3.311], 0.021)
    }
  }
  for (const h of [6.34, 6.46, 7.3, 8.13]) {
    for (let j = -7; j < 7; j++) {
      const wire = (k) => [5.89 + 3 * k, h + 0.005 * k * k + 0.081 * k, 3.26 + 0.18 * k]
      b.bar(iron, wire(j), wire(j + 1), 6.34 === h ? 0.056 : 0.019)
    }
  }
  b = road
  b.pole(5.21, 0, -3.98, 5.64, 0.122)
  b.b(steel, 6.09, 5.48, -3.98, 1.67, 0.28, 0.22)
  b.b(steel, 6.51, 5.28, -3.98, 2.7, 0.096, 0.11)
  b.b(iron, 7.63, 5.28, -3.98, 1.21, 0.401, 0.43)
  disk(7.29, 5.28, -3.73, 0x11ffc7, 0.238)
  return (t, driving) => {
    const lift = driving ? 0 : blend((t - 9.31) / 3.15) * (1 - blend((t - 68) / 7))
    for (const { arm, d } of arms) {
      arm.rotation.z = -1.249 * d * lift
    }
    for (const { lamp, halo, j } of lamps) {
      halo.visible = lift < 1 && Math.floor(2.49 * t) % 2 === j
      lamp.material.color.setHex(halo.visible ? 0xff2009 : 0x4c0c14)
    }
  }
}

function landscape(land, sea, scene, ocean, street) {
  let b = land
  const leaves = foliage(),
    sprig = new T.PlaneGeometry()
  const cluster = (x, y, z, w, batch = b) => {
    const angle = 3.11 * Math.sin(41 * x + 33 * z + 27 * y)
    for (let a = 0; a < 3; a++) {
      batch.put(
        sprig,
        0xffffff,
        x,
        y,
        z,
        w,
        w,
        1,
        [0.39 * a, 2.12 * a + angle, 0.46 * Math.sin(angle + a)],
        leaves,
      )
    }
  }
  let seed = 17
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  for (const [x, z, y] of [
    [-16, -279, 2],
    [23, -246, 2.51],
    [83, -263, 3.63],
    [180, -282, 3.37],
    [228, -304, 2.69],
  ]) {
    b.put(oval, 0x453c38, x, -3.123, z, 3.97, 0.59, 0.982)
    b.pole(x, -3.07, z, y + 0.34, 0.089, iron)
    b.put(new T.CylinderGeometry(0.029, 1, 1, 3), 0xffefde, x + 0.22, 0.49 * y - 2.76, z, 1.64, y, 0.393)
  }
  const cape = new T.MeshLambertMaterial({
    fog: !1,
    emissive: 0x615044,
  })
  const ridge = new T.MeshLambertMaterial({
    fog: !1,
    emissive: 0x77707c,
  })
  for (let i = 0; i < 63; i++) {
    const z = 2.64 * i - 67
    const x = -318 - 37 * Math.sin(0.083 * i) + 8 * Math.cos(0.48 * i)
    const height =
      4 + 23 * Math.sin((Math.PI * i) / 63) ** 0.64 + 3.17 * Math.sin(0.45 * i) + 1.63 * Math.cos(1.72 * i)
    b.put(stone, 0x37352f, x, -4, z, 36, 2 * height, 24, [0, i, 0], ridge)
    b.put(stone, 0x463e37, x + 9, height - 6, z, 11, 6, 9, [0, i, 0], ridge)
  }
  for (let i = 0; i < 107; i++) {
    const x = 111 * rand() - 55.5,
      height = 1 - Math.pow(Math.abs(x) / 57, 1.63)
    const h = 2.3 + height * (11.37 + 2.12 * rand())
    const z = 28 * rand() - 329
    b.put(stone, 0x50533e, 223 + x, -3.3, z, 14.41, 2 * h, 20.2, [0, rand(), 0], cape)
    for (let j = 0; j < 5; j++) {
      const y = rand(),
        x1 = 223 + x + 4.16 * rand(),
        d = rand()
      b.put(
        stone,
        j % 2 ? 0x525436 : 0x454635,
        x1,
        h - 3.83,
        z + 4 * d,
        5.81 + 2 * y,
        2 + 4.21 * y,
        6.17,
        [0, rand(), 0],
        cape,
      )
      b.put(
        stone,
        j % 2 ? 0xa58c6b : 0x826950,
        x1,
        -3.09,
        -295.84 - 9 * d,
        4.2,
        3 + 6 * height * y,
        5.3,
        [0, rand(), 0],
        cape,
      )
    }
  }
  b.put(rod, steel, 220, 14, -309, 0.78, 9.46, 0.78, null, cape)
  b.put(rod, 0xedd7b3, 220, 17.82, -309, 3.39, 1.41, 3.39, null, cape)
  b.put(rod, 0x3f4548, 220, 18.56, -309, 3.69, 0.361, 3.69, null, cape)
  b.put(oval, 0xffcf88, 220, 19.2, -309, 1.35, 1.36, 1.35, null, flat)
  seed = 17
  for (let i = 0; i < 204; i++) {
    rand()
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 22; j++) {
      const x = sign * (8.9 + 61 * rand()),
        z = 2.8 + 1.21 * rand(),
        h = 1 + 4 * rand()
      if (!(x > 62)) {
        b.pole(x, 0, z, h, 0.179, 0x59433a)
        for (let i = 0; i < 9; i++) {
          cluster(
            x + 2.47 * rand() - 1.23,
            h + 0.59 * Math.cos(3.8 * i) + rand(),
            z + rand(),
            1.34 + 0.39 * Math.sin(1.46 * i),
          )
        }
      }
    }
    for (let j = 0; j < 245; j++) {
      const z = 12 * rand() + 2.5
      cluster(sign * (5.37 + 1.71 * rand()), 0.112 * z + (sign < 0 ? 2.275 : 0.49) + rand() ** 3, z, 0.88)
    }
  }
  for (let i = 0; i < 135; i++) {
    const x = -13.3 - 0.23 * i
    cluster(
      x,
      0.61 + 0.17 * Math.sin(1.327 * x) + 0.22 * Math.cos(4.712 * x),
      3.17,
      1.02 + 0.43 * Math.sin(5.79 * x),
    )
  }
  for (let j = 0; j < 27; j++) {
    cluster(1.9 * rand() - 8, 4.74 + 2.74 * rand(), 5 + 2 * rand(), 2.2)
  }
  const wild = new Batch()
  mainland(scene, wild, leaves, stone)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 69; j++) {
      cluster(
        side * (144.93 + rand() - 0.47),
        0.504 + 0.573 * rand(),
        8.43 * rand() - 11.21,
        1.57 + 0.81 * rand(),
        street,
      )
    }
    for (let i = 0; i < 58; i++) {
      const x = side * (74 + 104 * rand()),
        z = 16.71 + 3.05 * rand()
      const h = 4.23 + 7 * rand()
      b.pole(x, -0.53, z, 0.78 * h, 0.19, 0x514233)
      for (let k = 0; k < 5; k++) {
        cluster(x + 2 * rand(), 0.53 * h + rand() * h * 0.49, z + 2 * rand(), h * (0.47 + 0.264 * rand()))
      }
    }
    for (const j of [7, 10]) {
      const x = side * (17 + 11.13 * j) + (side < 0 && 0 === j ? 1.14 : 0)
      b.b(0x6b615c, x, -0.14, 10, 11.66, 0.34, 8.47)
      for (let k = 0; k < 4; k++) {
        cluster(x + 7 * rand() - 3.5, 2.1, 10 + 3 * rand(), 6.3)
      }
    }
  }
  wild.build(scene)
  sandbanks(ocean, islands)
  b = sea
  const frond = new T.BufferGeometry(),
    verts = [],
    indices = []
  for (let i = 0; i <= 14; i++) {
    const f = i / 14,
      y = 2.91 * f - 3.76 * f * f
    const w = 0.148 * Math.sin(f * pi) ** 0.56 * (i % 2 ? 0.65 : 1)
    verts.push(f, y - 0.153, -w, f, y, 0, f, y - 0.153, w)
    if (i < 14) {
      const a = 3 * i
      indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4)
    }
  }
  frond.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  frond.setIndex(indices)
  frond.computeVertexNormals()
  const canopy = new T.MeshLambertMaterial({
    side: T.DoubleSide,
  })
  for (const [index, island] of islands.entries()) {
    const [x, z, w, d] = island
    if (3 === index) {
      continue
    }
    for (let j = 0; j < [94, 34, 73][index]; j++) {
      const a = 2.4 * j,
        r = 0.72 * Math.sqrt(rand())
      const [px, pz] = isletXY(island, index, a, Math.min(r, 0.684))
      if (!(Math.hypot((px - x) / w, (pz - z) / d) > 0.726 || (1 === index && px < x - 3))) {
        b.put(stone, j % 3 ? 0x375521 : 0x608236, px, -1.95, pz, 3.4, 1.13 + 1.22 * rand(), 2.97)
        cluster(px, 0.54 * rand() - 0.78, pz, 2.1 + 2.41 * rand())
        cluster(x + 1.09 * (px - x), -1.76, z + 1.112 * (pz - z), 2.81)
      }
    }
    for (let j = 0; j < [16, 8, 19][index]; j++) {
      const a = 2.41 * j,
        r = 0.71 * rand()
      const [px, pz] = isletXY(island, index, a, Math.min(r, 0.651))
      if (Math.hypot((px - x) / w, (pz - z) / d) > 0.728) {
        continue
      }
      const h = 4.12 + 4.87 * rand()
      b.bar(0x825334, [px, -2.68, pz], [px + Math.sin(a), h - 2, pz], 0.234, 0.23, rod)
      for (let k = 0; k < 9; k++) {
        const t = 2.4 * k + 0.823 * j,
          len = 1.61 + 1.42 * rand(),
          c = [0x3e7937, 0x87ab34, 0x628f32, 0x337849, 0x87a644][(k + j) % 5]
        b.put(
          frond,
          c,
          px + Math.sin(a),
          h - 2,
          pz,
          len,
          0.74 + 0.59 * Math.sin(4.5 * k) ** 2,
          len,
          new T.Quaternion().setFromEuler(new T.Euler(0, t, 0.267 * ((k % 3) - 1), 'YXZ')),
          canopy,
        )
      }
    }
    if (1 === index) {
      for (let j = 0; j < 3; j++) {
        const px = x - 7 - 5.65 * j,
          pz = z - 13.7 + 2.11 * Math.sin(4.93 * j)
        b.put(oval, [0xfbbd53, 0x19a9ac, 0xef6c32][j], px, -3.09, pz, 4.63, 0.51, 0.886, [0, 0.28 * j, 0])
        b.put(oval, 0x614333, px, -2.901, pz, 2.37, 0.178, 0.661, [0, 0.28 * j, 0])
        b.b(cream, px, -2.786, pz, 0.121, 0.081, 1.686, [0, 0.28 * j, 0])
      }
      continue
    }
    const huts = 0 === index ? 4 : 3,
      planks = 4 === huts ? 95 : 73
    const length = 0.304 * planks
    b.b(0x9f704b, x + w - 4.25 + length / 2, -1.93, z, length, 0.23, 1.38)
    for (let k = 0; k < planks; k++) {
      const dx = x + w - 4.1 + 0.304 * k
      b.b([0x9d6742, 0x915c3c, 0xb88055][k % 3], dx, -1.808, z, 0.294, 0.072, 1.438)
      if (k % 7 === 0) {
        b.pole(dx, -3.69, z - 0.667, 2.62, 0.144, 0x694226)
        b.pole(dx, -1.123, z - 0.667, 0.206, 0.165, 0xffdca2)
        b.b(0x623f28, dx, -1.061, z - 0.667, 0.201, 0.077, 0.202)
      }
    }
    for (let j = 0; j < huts; j++) {
      const xx = x + w + 3 + 6.78 * j
      for (const d of [-1, 1]) {
        for (let k = -8; k <= 8; k++) {
          b.b(0x743c2b, xx + 1.556 * d, 1.618, z + 3 + 0.337 * k, 3.672, 0.101, 0.058, [0, 0, 0.569 * -d])
        }
      }
      b.b(0xb98050, xx, -1.87, z + 3, 5.56, 0.32, 5.97)
      const gable = new T.CylinderGeometry(2.71, 2.71, 3.9, 3)
      b.put(gable, 0x99623e, xx, 0.747, z + 3, 1, 1, 0.601, [pi / 2, 0, 0])
      b.b(0x613722, xx, 2.587, z + 3, 0.23, 0.21, 5.748)
      for (const e of [-1, 1]) {
        for (const side of [-1, 1]) {
          b.b(0x8a4626, xx + 1.49 * e, 1.624, z + 3 + 2.815 * side, 3.63, 0.196, 0.154, [0, 0, 0.571 * -e])
          b.b(0x663617, xx + 2.167 * e, -0.41, z + 3 + 1.937 * side, 0.162, 2.942, 0.164)
          b.b(0xffcf75, xx + 1.682 * e, 0.189, z + 3 + 1.993 * side, 0.197, 0.334, 0.155, null, flat)
        }
      }
      b.b(0xebbf86, xx, -0.53, z + 3, 4.42, 2.61, 3.88)
      for (const e of [-1, 1]) {
        b.b(0x285469, xx, -0.56, z + 3 + 1.95 * e, 2.41, 2.19, 0.12, null, chrome)
        b.b(0x844427, xx + 1.46 * e, 1.59, z + 3, 3.64, 0.258, 5.57, [0, 0, 0.57 * -e])
        for (let l = 0; l < 6; l++) {
          b.b(
            0 === index ? (l % 2 ? 0xb16a39 : 0xa7582e) : l % 2 ? 0xc29356 : 0xaa8147,
            xx + e * (l + 0.5) * 0.49,
            2.54 - 0.32 * l,
            z + 3,
            0.69,
            0.139,
            5.72,
            [0, 0, 0.57 * -e],
          )
        }
        b.b(0x59301f, xx + 2.19 * e, -0.48, z + 3, 0.185, 2.93, 4.03)
        b.b(0x784321, xx, -1.04, z + 3 + 2.83 * e, 5.62, 0.086, 0.095)
        for (let l = -4; l <= 4; l++) {
          b.b(0xbd8c66, xx + 0.63 * l, -1.39, z + 3 + 2.83 * e, 0.06, 0.76, 0.06)
        }
        for (const f of [-1, 1]) {
          b.pole(xx + 2.32 * e, -3.8, z + 3 + 2.4 * f, 1.91, 0.253, 0x694428)
        }
      }
    }
  }
}

const tint = new T.MeshPhongMaterial({
  transparent: !0,
  depthWrite: !1,
  opacity: 0.43,
  shininess: 84,
  specular: 0x292421,
})

function car(c) {
  const group = new T.Group(),
    b = new Batch()
  b.put(rolled(3.77, 0.774, 1.67, 0.143), c, 0, 0.61, 0, 1, 1, 1, null, paint)
  b.b(0x2e2d33, 0, 0.295, 0, 3.35, 0.219, 1.53)
  b.b(0x131c24, 1.887, 0.509, 0, 0.048, 0.19, 0.942)
  for (const d of [-1, 1]) {
    b.b(0xffcd49, 1.94 * d, 0.494, 0, 0.042, 0.177, 0.329)
    for (let i = 0; i < 4; i++) {
      b.b(0x413e2a, 1.964 * d, 0.498, 0.062 * (i - 1.5), 0.011, 0.084, 0.032)
    }
    for (let j = 0; j < 2; j++) {
      b.b(0x989898, 1.924 * d, 0.733 + 0.079 * j, 0, 0.029, 0.028, 0.983, null, chrome)
      b.b(0x283738, 1.913 * d, 0.635 + 0.092 * j, 0, 0.033, 0.069, 0.986)
    }
  }
  for (const d of [-1, 1]) {
    b.b(0xd3c8af, 1.879 * d, 0.381, 0, 0.082, 0.069, 1.511, null, chrome)
    b.b(0xffdc62, 1.924 * d, 0.438, 0, 0.019, 0.123, 0.332)
    b.b(0x9c8f82, 1.875 * d, 0.772, 0, 0.033, 0.045, 0.724, null, chrome)
    b.b(0x474341, 0.627, 1.018, 0.947 * d, 0.173, 0.127, 0.195)
    b.put(oval, c, 0.671, 1.072, 1.026 * d, 0.189, 0.174, 0.236)
    for (const x of [-0.931, 0.074]) {
      b.b(steel, x, 0.812, 0.843 * d, 0.207, 0.035, 0.02, null, chrome)
    }
    for (const x of [-1.21, 1.21]) {
      b.put(rod, 0xa99988, x, 0.349, 0.919 * d, 0.375, 0.039, 0.375, [pi / 2, 0, 0], chrome)
      b.put(rod, 0x282428, x, 0.349, 0.944 * d, 0.164, 0.019, 0.164, [pi / 2, 0, 0])
    }
    b.bar(steel, [0.994, 1.614, 0.77 * d], [1.207, 0.907, 0.77 * d], 0.074)
  }
  b.b(0x536e92, 1.143, 1.276, 0, 0.04, 0.724, 1.51, [0, 0, 0.284], tint)
  for (const side of [-1, 1]) {
    b.b(0x364c68, -0.264, 1.266, 0.78 * side, 2.496, 0.641, 0.022, null, tint)
    b.b(0x39343b, 0.124, 1.133, 0.39 * side, 0.235, 0.45, 0.477)
    if (side > 0) {
      b.put(oval, 0x243042, 0.452, 1.113, 0.39, 0.319, 0.368, 0.43)
      b.put(oval, 0x623e32, 0.473, 1.33, 0.39, 0.26, 0.293, 0.242)
      b.put(oval, 0x22212a, 0.445, 1.393, 0.39, 0.29, 0.212, 0.25)
    }
    b.b(0x252630, 0.203, 1.273, 0.805 * side, 0.069, 0.691, 0.027)
    b.b(0x484141, 0.002, 0.769, 0.844 * side, 3.301, 0.039, 0.013)
    b.b(0x3d3632, 1.897, 0.702, 0.656 * side, 0.046, 0.206, 0.376)
  }
  b.bar(steel, [1.3, 0.94, -0.522], [1.0, 1.571, -0.31], 0.024)
  b.b(iron, 1.124, 1.485, 0, 0.15, 0.097, 0.32)
  b.b(iron, 1.204, 1.122, 0, 0.082, 0.055, 1.078, [0.113, 0, 0.267])
  b.b(0x243747, -1.498, 1.27, 0, 0.07, 0.69, 1.57, null, paint)
  b.b(0x34343d, 0.56, 1.537, 0, 0.47, 0.034, 0.129)
  b.b(0x1f222b, 0.872, 1.007, 0, 0.592, 0.103, 1.454)
  b.put(rolled(2.867, 0.166, 1.693, 0.081), c, -0.285, 1.65, 0, 1, 1, 1, null, paint)
  for (const side of [-1, 1]) {
    for (const x of [-1.39, -0.18, 1.09]) {
      b.b(c, x, 1.26, 0.79 * side, 0.11, 0.82, 0.09)
    }
    for (const x of [-1.21, 1.21]) {
      b.put(rod, iron, x, 0.349, 0.793 * side, 0.64, 0.22, 0.64, [pi / 2, 0, 0])
    }
    b.b(0xffedba, 1.926, 0.699, 0.666 * side, 0.031, 0.078, 0.319, null, flat)
    b.b(0xfe2913, -1.89, 0.751, 0.565 * side, 0.033, 0.161, 0.36, null, flat)
  }
  b.build(group)
  return group
}

const framing = [
  {
    from: 0,
    until: 3.6,
    axis: 'x',
    pan: -0.057,
    pitch: -0.00357,
    zoom: -3.102,
    advance: 0.692,
    offset: 0.093,
    rise: 0.089,
    sweep: -0.032,
    tilt: 0.02438,
    speed: -0.782,
    travel: 0.184,
  },
  {
    from: 3.6,
    until: 6.8,
  },
  {
    from: 6.8,
    until: 10.2,
    axis: 'x',
    pan: -0.00129,
    pitch: 0.00759,
    zoom: -5.054,
    advance: 0.722,
    offset: 0.062,
    rise: 0.059,
    sweep: 0.00836,
    tilt: -0.02438,
    speed: 0,
    travel: -0.049,
  },
  {
    from: 10.2,
    until: 15.2,
    axis: 'z',
    pan: 0.032,
    pitch: -0.006,
    zoom: -0.576,
    advance: -0.566,
    offset: -0.131,
    rise: 0.083,
    sweep: -0.006,
    tilt: 0.021,
    speed: 0.61,
    travel: -0.038,
  },
  {
    from: 15.2,
    until: 20,
    axis: 'x',
    pan: 0.04232,
    pitch: 0,
    zoom: 0,
    advance: 0,
    offset: 0,
    rise: -0.137,
    sweep: 0,
    tilt: 0.00599,
    speed: 0,
    travel: 0.184,
  },
]

export class Excursion {
  constructor() {
    const scene = (this.scene = new T.Scene())
    this.camera = new T.PerspectiveCamera(53, 1, 0.054, 980)
    this.water = tide(scene)
    this.finish = film()
    this.reflect = reflectionPass()
    const sun = (this.sun = new T.DirectionalLight(0xffd48b, 4.34))
    sun.castShadow = !0
    Object.assign(sun.shadow.camera, {
      left: -32,
      right: 32,
      bottom: -26,
      top: 26,
      near: 0.5,
      far: 165,
    })
    sun.shadow.camera.updateProjectionMatrix()
    const shadowRes = Math.min(innerWidth, innerHeight) < 540 ? 1024 : 1536
    sun.shadow.mapSize.set(shadowRes, shadowRes)
    sun.shadow.bias = -0.00018
    sun.shadow.normalBias = 0.024
    this.skyLight = new T.HemisphereLight(0xd1deff, 0x978379, 1.28)
    scene.add(sun, sun.target, this.skyLight)
    scene.fog = new T.FogExp2(0xe8cbaa, 0.00398)
    const m = grit(),
      town = new Batch(),
      street = new Batch(),
      deck = new Batch(),
      b = new Batch()
    const far = new Batch()
    this.ocean = new T.Group()
    this.town = new T.Group()
    this.street = new T.Group()
    this.single = new T.Group()
    this.viaduct = new T.Group()
    scene.add(this.ocean, this.town, this.street, this.single)
    this.single.add(this.viaduct)
    line(b, far, m)
    b.build(this.single)
    far.build(this.viaduct)
    road(street, m, town, deck)
    deck.build(this.single)
    station(town, steel, chrome, flat, rod)
    landscape(town, far, scene, this.ocean, street)
    far.build(this.ocean)
    this.life = seaLife(this.ocean)
    this.signs = new T.Group()
    this.town.add(this.signs)
    this.signal = crossing(town, street, this.town, this.street, this.signs)
    town.build(this.town)
    street.build(this.street)
    const name = decal('西 岬    ↔    藍 湾', '#11171e', '#fffbe7', 384, 82)
    const numbers = ['305', '306', '356', '355'].map((n) => {
      const label = decal([...n].join(' '), 'transparent', '#ffefcf', 224, 99)
      return new T.MeshBasicMaterial({
        map: label.map,
        alphaTest: 0.26,
      })
    })
    this.cars = Array.from(
      {
        length: 4,
      },
      (_, i) => tram(0 === i, 3 === i, name, numbers[i]),
    )
    this.traffic = [car(0xf1ead7), car(0xa53f31)]
    this.traffic[1].rotation.y = pi
    scene.add(...this.cars, ...this.traffic)
  }
  render(renderer, seconds, still = !1) {
    const t = seconds % 78,
      cam = this.camera
    const width = renderer.domElement.width,
      height = renderer.domElement.height
    cam.aspect = width / height
    const narrow = cam.aspect < 1
    const pose = (eye, look, fov) => {
      cam.position.set(...eye)
      cam.lookAt(...look)
      cam.fov = fov + (narrow ? 22 : 0)
      cam.updateProjectionMatrix()
    }
    this.single.visible = !0
    this.ocean.visible = this.viaduct.visible = t >= 20
    this.street.position.z = this.town.position.z = 0
    cam.clearViewOffset()
    for (const car of this.cars) {
      car.scale.setScalar(1)
      car.visible = !0
    }
    let lead
    if (t < 3.6) {
      lead = 3.26 * t - 11.264 + 0.183 * t * t
      const z = (narrow ? 23 : 16.878) - 1.045 * t
      pose([0, 2.32 + 0.098 * z, z], [0, 2.32 + 0.098 * z - 0.096 * z, 0], 50)
    } else if (t < 6.8) {
      const u = (t - 154 / 30) / 1.6,
        q = u * u
      const x = 1.488 * u - 13.015 + 0.228 * q
      const y = 1.727 - 0.056 * u,
        z = 0.175 * u - 3.575 - 0.187 * q
      const cab = 5.347 * u - 20.5 + 1.825 * q
      const pitch = 0.0158 + 0.105 * u - 0.007 * q
      const yaw = 0.3081 + 0.1487 * u - 0.0058 * q
      const focus = blend((1.25 - cam.aspect) / 0.65)
      const heading = yaw + focus * (Math.atan2(-z, x - cab) - yaw)
      lead = cab - 6.75
      pose([x, y, z], [x - Math.cos(heading), y + Math.tan(pitch), z + Math.sin(heading)], 62.1)
    } else if (t < 10.2) {
      const u = t - 6.8
      lead = 49.65 + 3.104 * u
      pose([0.302 * u - 3.213, 2.176, 8.246 - 0.19 * u], [narrow ? 1.64 : 2.17 + 0.679 * u, 2.171, -9], 59)
    } else if (t < 15.2) {
      const u = t - 10.2
      lead = 115.22 + 5.8 * u - 0.443 * u * u - 0.51 * blend((u - 0.81) / 1.13)
      const x = 69 + 0.39 * u
      pose([x, 2.759, 3.17], [x + 15, 2.322, -1.37 - 0.444 * u], 58.7)
    } else if (t < 20) {
      const u = t - 15.2
      lead = 139.05 + 5.82 * u
      pose([1 + 2.4 * u, 1.963, -11.52 - 0.219 * u], [15.46 + 0.941 * u, 0.643 * u - 1.66, -27.5], 54)
    } else {
      const u = (t - 20) / 58
      lead = 167 + u * (lap - 178)
      const [x, z, a] = path(lead - 20)
      const chase = blend((t - 20) / 4) * (1 - blend((t - 68) / 5))
      const distance = 40 + 18 * chase + 10 * blend((t - 73) / 3),
        off = -12 - 9 * chase
      pose(
        [
          x - distance * Math.cos(a) + off * Math.sin(a),
          8 + chase * (10 + 6 * Math.sin(u * pi * 5)) + 5.4 * blend((t - 73) / 3),
          z + distance * Math.sin(a) + off * Math.cos(a),
        ],
        [x, 1.5, z],
        52,
      )
    }
    const shot = framing.find((v) => t < v.until)
    if (cam.aspect > 1.25 && shot?.axis) {
      const strength = blend((cam.aspect - 1.25) / 0.39)
      const f = (t - shot.from) / (shot.until - shot.from) - 0.5
      cam.rotateOnWorldAxis(up, (shot.pan + f * shot.sweep) * strength)
      cam.rotateX((shot.pitch + f * shot.tilt) * strength)
      cam.fov += shot.zoom * strength
      cam.position[shot.axis] += (shot.offset + f * shot.travel) * strength
      cam.position.y += shot.rise * strength
      lead += (shot.advance + f * shot.speed) * strength
      cam.updateProjectionMatrix()
    }
    if (!still) {
      cam.position.y += 0.032 * Math.sin(8.72 * t)
      cam.rotateZ(0.004 * Math.cos(4.36 * t))
    }
    this.cars.forEach((c, i) => {
      const [x, z, a] = path(lead - 13.94 * i)
      c.position.set(x, 0.049, z)
      c.rotation.y = a
    })
    this.present(renderer, t, !1)
  }
  present(renderer, t, driving) {
    const cam = this.camera
    this.single.visible = !driving
    this.street.position.z = driving ? -GAUGE : 0
    this.town.position.z = driving ? 2 * GAUGE : 0
    const arc = 2.36 * pi,
      side = 274 + arc
    this.traffic.forEach((car, i) => {
      if (!driving && t >= 3.6 && t < 6.8) {
        const dt = t - 3.6
        car.position.set(i ? -30.76 - 9.8 * dt : 4.43 * dt - 30.87, 0, i ? -5.81 : -9.41)
        car.rotation.y = i ? pi : 0
        return
      }
      const shift = !driving && t >= 6.8 ? 38 : 0
      const dist = i ? side + 143 + 8.2 * t + (driving || t >= 3.6 ? 0 : 27) : 52.9 + 10.8 * t + shift
      const local = dist % side
      const d = dist % (2 * side) < side ? 1 : -1
      const angle = Math.max(0, local - 274) / 2.36
      const x = Math.min(local, 274) - 137 + 2.36 * Math.sin(angle)
      car.position.set(d * x, 0, this.street.position.z - 7.13 - 2.36 * d * Math.cos(angle))
      car.rotation.y = (d > 0 ? 0 : pi) - angle
    })
    this.signs.visible = driving || t < 6.8 || t >= 10.2
    this.signal(t, driving)
    const bed = this.ocean.visible ? this.life(renderer, cam, t, this.quality, driving) : null
    this.water(cam, t, driving, bed)
    const sun = this.sun
    sun.target.position
      .copy(cam.position)
      .addScaledVector(cam.getWorldDirection(V()), driving || t >= 20 ? 39 : 16)
    const wide = driving || t >= 20
    const bounds = wide ? 76 : 32
    const lightCam = sun.shadow.camera
    if (lightCam.right !== bounds) {
      lightCam.left = -bounds
      lightCam.right = bounds
      lightCam.top = 0.8125 * bounds
      lightCam.bottom = -lightCam.top
      lightCam.far = wide ? 265 : 165
      lightCam.updateProjectionMatrix()
    }
    this.scene.fog.color.setHex(driving ? 0xc2ddeb : wide ? 0xbec2d0 : 0xe8cbaa)
    this.scene.fog.density = driving ? 0.00255 : wide ? 0.00309 : 0.00398
    const platformShot = !driving && t >= 10.2 && t < 15.2
    if (!driving && t >= 3.6 && t < 6.8) {
      this.scene.fog.color.setHex(0xa49da9)
      this.scene.fog.density = 0.00602
    }
    const direction = platformShot
      ? V(0.42, 0.266, -1).normalize()
      : !driving && t < 3.6
        ? V(0.193, 0.303, -1).normalize()
        : !driving && t >= 3.6 && t < 6.8
          ? V(0.473, 0.333, -1).normalize()
          : wide
            ? V(0.312, 0.36, -1).normalize()
            : west
    sun.position.copy(sun.target.position).addScaledVector(direction, wide ? 132 : 82)
    sun.intensity = platformShot ? 4.71 : !driving && t < 6.8 ? 5.25 : 4.34
    const opening = !driving && t < 3.6
    this.skyLight.intensity = opening ? 0.813 : wide ? 1.12 : 1.28
    opening && (sun.intensity = 5.84)
    if (driving) {
      this.skyLight.intensity = 1.93
      sun.intensity = 5.06
    }
    const shadow = renderer.shadowMap
    const prev = shadow.enabled
    shadow.enabled = 0 !== this.quality
    try {
      reflection.mirrorSide.value = 0
      reflection.mirrorMap.value = null
      reflection.cabPlane.value.set(0, 0)
      reflection.cabMap.value = null
      if (0 !== this.quality && !this.scene.overrideMaterial && (!driving || cam.position.z < -26)) {
        const closeUp = !driving && t >= 3.6 && t < 15.2
        closeUp && this.reflect(renderer, this, !1, t < 6.8 ? 1 : -1)
        this.reflect(renderer, this, driving || t >= 15.2)
      }
      this.finish(renderer, this.scene, cam, t, this.quality, driving)
    } finally {
      shadow.enabled = prev
    }
  }
}

function reflectionPass() {
  const wideTarget = new T.WebGLRenderTarget(1, 1)
  const cabTarget = new T.WebGLRenderTarget(1, 1)
  const virtual = new T.PerspectiveCamera()
  const waterline = new T.Plane(),
    clip = new T.Vector4(),
    corner = new T.Vector4()
  const sight = V(),
    vertical = V()
  let seaTick = 0
  return (renderer, world, sea, cab = 0) => {
    if (sea && seaTick++ % 2 !== 0 && wideTarget.width > 1) {
      world.water.show(virtual, wideTarget.texture)
      return
    }
    const target = cab ? cabTarget : wideTarget
    const { camera, scene, cars } = world
    const side = Math.sign(camera.position.z)
    const ratio = Math.min(
      cab ? 0.31 : 0.42,
      (cab ? 440 : 576) / Math.max(renderer.domElement.width, renderer.domElement.height),
    )
    const rw = Math.max(1, Math.ceil(renderer.domElement.width * ratio))
    const rh = Math.max(1, Math.ceil(renderer.domElement.height * ratio))
    ;(target.width === rw && target.height === rh) || target.setSize(rw, rh)
    virtual.copy(camera)
    virtual.layers.disable(1)
    const axis = sea ? 'y' : cab ? 'x' : 'z'
    const plane = sea ? -3.2 : cab ? cars[cab > 0 ? 0 : 3].position.x + 6.72 * cab : 1.346 * side
    virtual.position[axis] = 2 * plane - camera.position[axis]
    camera.getWorldDirection(sight)
    sight[axis] *= -1
    vertical.set(0, 1, 0).applyQuaternion(camera.quaternion)
    vertical[axis] *= -1
    virtual.up.copy(vertical)
    virtual.lookAt(sight.add(virtual.position))
    virtual.updateMatrixWorld()
    if (sea || cab) {
      waterline.normal.set(cab, sea ? 1 : 0, 0)
      waterline.constant = -(cab || 1) * plane
      waterline.applyMatrix4(virtual.matrixWorldInverse)
      clip.set(...waterline.normal, waterline.constant)
      corner.set(Math.sign(clip.x), Math.sign(clip.y), 1, 1).applyMatrix4(virtual.projectionMatrixInverse)
      const scale = 2 / clip.dot(corner)
      if (scale > 0 && Number.isFinite(scale)) {
        const e = virtual.projectionMatrix.elements
        for (let j = 0; j < 4; j++) {
          e[4 * j + 2] = clip.getComponent(j) * scale - e[4 * j + 3]
        }
        virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert()
      }
    }
    const previous = renderer.getRenderTarget()
    const old = renderer.shadowMap.autoUpdate
    const mask = side > 0 ? world.street : world.town
    const clearAlpha = renderer.getClearAlpha()
    if (sea) {
      world.water.hide()
      renderer.setClearAlpha(0)
    } else {
      cab || (mask.visible = !1)
      for (const car of cars) {
        car.visible = !1
      }
    }
    try {
      renderer.shadowMap.autoUpdate = !1
      renderer.setRenderTarget(target)
      renderer.render(scene, virtual)
      if (sea) {
        return
      }
      if (cab) {
        reflection.cabMap.value = target.texture
        reflection.cabMatrix.value.multiplyMatrices(virtual.projectionMatrix, virtual.matrixWorldInverse)
        reflection.cabPlane.value.set(plane, cab)
        return
      }
      reflection.mirrorMap.value = target.texture
      reflection.mirrorMatrix.value.multiplyMatrices(virtual.projectionMatrix, virtual.matrixWorldInverse)
      reflection.mirrorSide.value = side
    } finally {
      renderer.setRenderTarget(previous)
      renderer.shadowMap.autoUpdate = old
      if (sea) {
        world.water.show(virtual, target.texture)
        renderer.setClearAlpha(clearAlpha)
      } else {
        cab || (mask.visible = !0)
        for (const car of cars) {
          car.visible = !0
        }
      }
    }
  }
}

function rolled(width, height, depth, r) {
  const geom = new T.BoxGeometry(width, height, depth, 7, 7, 7)
  const { position, normal } = geom.attributes
  const extent = V(width, height, depth).multiplyScalar(0.5)
  const inner = extent.clone().subScalar(r),
    low = inner.clone().negate()
  for (let i = 0; i < position.count; i++) {
    const p = V().fromBufferAttribute(position, i)
    for (const key of ['x', 'y', 'z']) {
      const t = p[key] / extent[key]
      p[key] = Math.sign(t) * (inner[key] + (r * (7 * Math.abs(t) - 1)) / 6)
    }
    const q = p.clone().clamp(low, inner)
    const n = p.sub(q).normalize()
    q.addScaledVector(n, r)
    position.setXYZ(i, ...q)
    normal.setXYZ(i, ...n)
  }
  return geom
}

function foliage() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  let i = 39
  const rnd = () => (i = Math.imul(i, 48271) >>> 0) / 4294967296
  for (let i = 0; i < 48; i++) {
    const a = 2.4 * i,
      r = 94 * Math.sqrt(rnd())
    const cx = 128 + Math.cos(a) * r,
      cy = 129 + Math.sin(a) * r
    const hue = 69 + 29 * rnd(),
      value = 8 + 15 * rnd()
    for (let j = 0; j < 51; j++) {
      const turn = a + rnd() * pi * 2
      const reach = 32 * Math.sqrt(rnd())
      const x = cx + Math.cos(turn) * reach,
        y = cy + Math.sin(turn) * reach
      const light = value + 10 * rnd() + (10 * (cy - y)) / 32 + 9 * (1 - y / 128)
      ctx.fillStyle = 'hsl(' + hue + ',48%,' + Math.max(9, light) + '%)'
      ctx.beginPath()
      ctx.ellipse(x, y, 2.2 + 5.6 * rnd(), 1.5 + 2.2 * rnd(), turn + 0.85 * rnd(), 0, 2 * pi)
      ctx.fill()
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const leaf = new T.MeshLambertMaterial({
    map,
    alphaTest: 0.44,
    side: T.DoubleSide,
  })
  leaf.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '\n      #include <normal_fragment_begin>\n      vec2 rim=vMapUv-.5;\n      normal=normalize(mat3(viewMatrix)*vec3(0.,.65,0.)+vec3(rim*1.79,.65-dot(rim,rim)*2.));\n    ',
    )
  }
  return leaf
}

function film() {
  const buffer = new T.WebGLRenderTarget(1, 1, {
    samples: devicePixelRatio < 1.5 ? 2 : 0,
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    photo: {
      value: buffer.texture,
    },
    px: {
      value: new T.Vector2(),
    },
    phase: {
      value: 0,
    },
    drive: {
      value: !1,
    },
    exposure: {
      value: new T.Vector3(),
    },
    fill: {
      value: new T.Vector3(),
    },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: !1,
    depthWrite: !1,
    vertexShader: '\n    varying vec2 v;\n    void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}\n  ',
    fragmentShader:
      '\n    varying vec2 v;\n    uniform vec2 px;\n    uniform sampler2D photo;\n    uniform float phase;\n    uniform bool drive;\n    uniform vec3 exposure,fill;\n    vec3 readLight(vec2 q){return texture2D(photo,q).rgb;}\n    void main(){\n      vec2 p=v-.5;\n      float r=dot(p,p);\n      vec3 c;\n      if (drive) {\n        // Match the raster grid. The tour lens warp otherwise resamples\n        // every sleeper, even when the buffers have identical dimensions.\n        c=readLight(v);\n        vec3 a=readLight(v+vec2(px.x,0.)), b=readLight(v-vec2(px.x,0.));\n        vec3 u=readLight(v+vec2(0.,px.y)), d=readLight(v-vec2(0.,px.y));\n        vec3 soft=.25*(a+b+u+d);\n        vec3 edge=clamp((c-soft)*.21,-.011,.022);\n        c+=edge*smoothstep(vec3(.008),vec3(.064),c);\n        float luma=dot(c,vec3(.2126,.7152,.0722));\n        c*=1.+.22*(1.-smoothstep(.04,.48,luma));\n        c+=vec3(.004,.006,.007)*(1.-smoothstep(.05,.32,luma));\n        c*=1.-r*.105;\n      } else {\n        vec2 uv=.5+p*(.987+.027*r);\n        c=readLight(uv);\n        vec3 bloom=vec3(0.);\n        for(int i=0;i<16;i++){\n          float j=float(i)+.5;\n          vec2 d=vec2(sin(j*2.399),cos(j*2.399));\n          vec3 s=readLight(uv+d*px*(.5+j*j*.08));\n          bloom+=s*smoothstep(.54,.99,dot(s,vec3(.22,.69,.09)));\n        }\n        c+=bloom*.016+vec3(.002,.003,.006);\n        c=mix(c,vec3(dot(c,vec3(.212,.715,.073))),.026);\n        c*=1.-r*.39;\n        c+=.012*max(vec3(0.),c-.43);\n      }\n      // A graduated filter balances the sunlit skyline and shaded foreground.\n      c*=mix(fill,exposure,smoothstep(.135,.78,v.y));\n      c=c*(1.26+.124*c)/(1.+.57*c);\n      float grain=fract(52.982*fract(dot(gl_FragCoord.xy+phase,vec2(.06711,.005837))));\n      gl_FragColor=vec4(c,1.);\n      #include <colorspace_fragment>\n      gl_FragColor.rgb+=(grain-.5)*(drive ? .003 : .019);\n    }',
  })
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  const balance = [
    [
      [1.26, 1.19, 1.22],
      [0.83, 0.94, 1.14],
    ],
    [
      [1.26, 1.197, 1.162],
      [0.99, 1.061, 1.096],
    ],
    [
      [1, 0.995, 1.04],
      [0.796, 0.782, 0.803],
    ],
    [
      [1.321, 1.361, 1.408],
      [0.886, 0.911, 1.026],
    ],
    [
      [1.102, 0.974, 0.855],
      [0.649, 0.596, 0.522],
    ],
    [
      [1, 1, 1],
      [1, 1, 1],
    ],
  ]
  return (r, world, cam, t, quality = 2, driving = !1) => {
    const grade = balance[driving || t >= 20 ? 5 : framing.findIndex((shot) => t < shot.until)]
    uniforms.exposure.value.fromArray(grade[0])
    uniforms.fill.value.fromArray(grade[1])
    const w = r.domElement.width,
      h = r.domElement.height
    uniforms.drive.value = driving
    const ratio = driving ? 1 : Math.min(1, [720, 1080, 1630][quality] / Math.max(w, h))
    buffer.setSize(Math.ceil(w * ratio), Math.ceil(h * ratio))
    uniforms.px.value.set(1 / buffer.width, 1 / buffer.height)
    uniforms.phase.value = Math.floor(24 * t) % 71
    r.setRenderTarget(buffer)
    try {
      r.render(world, cam)
    } finally {
      r.setRenderTarget(null)
    }
    r.render(scene, camera)
  }
}
