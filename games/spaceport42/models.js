import * as T from './three.js'

import { RoundedBoxGeometry } from './three.js'

import { mergeGeometries } from './three.js'

const iron = 0x49555c,
  light = 0xadb3ae,
  black = 0x151e23

export const group = () => new T.Group()

let plate

export function setSteel(map) {
  plate = map
  plate.wrapS = plate.wrapT = T.RepeatWrapping
  plate.anisotropy = 4
}

const skin = new T.MeshStandardMaterial({
  vertexColors: !0,
  metalness: 0.56,
  roughness: 0.47,
})

skin.onBeforeCompile = (s) => {
  s.vertexShader =
    'varying vec3 part;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npart=position;')
  s.fragmentShader =
    'varying vec3 part;\nuniform sampler2D grit, steel;\n' +
    s.fragmentShader
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n vec2 uv1=(part.xy+part.z*vec2(.51,.87))*.38;\n float n=texture2D(grit,uv1).r;\n float stains=texture2D(steel,uv1*.63).r;\n diffuseColor.rgb*=clamp(.025+stains*2.37,.11,1.38)*(.64+.58*n);\n diffuseColor.rgb*=mix(.63,1.,smoothstep(-.3,.55,part.y));\n ',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor+=.23*(.52-n);',
      )
  s.uniforms.grit = {
    value: noise,
  }
  s.uniforms.steel = {
    value: plate,
  }
}

let seed = 177

const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296

const data = new Uint8Array(262144)

for (let i = 0; i < data.length; i++) {
  data[i] = 130 * rnd() + 75
}

for (let i = 0; i < 5600; i++) {
  let j = Math.floor(rnd() * data.length),
    c = 205 * rnd()
  for (let k = 0; k < 50 * rnd(); k++) {
    data[(j + k) % data.length] = c
  }
}

const noise = new T.DataTexture(data, 512, 512, T.RedFormat)

noise.wrapS = noise.wrapT = T.RepeatWrapping

noise.generateMipmaps = !0

noise.minFilter = T.LinearMipmapLinearFilter

noise.needsUpdate = !0

const lit = new T.MeshBasicMaterial({
  vertexColors: !0,
  toneMapped: !1,
})

const cube = new T.BoxGeometry().toNonIndexed()

const cyl = new T.CylinderGeometry(1, 1, 1, 20).toNonIndexed(),
  ball = new T.SphereGeometry(1, 18, 12).toNonIndexed()

export function build(fn) {
  let batches = [[], []]
  function shape(geo, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, glow = !1) {
    let a = geo.clone().scale(w, h, d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    let col = new T.Color(c),
      v = new Float32Array(3 * a.attributes.position.count)
    for (let i = 0; i < v.length; i += 3) {
      col.toArray(v, i)
    }
    a.setAttribute('color', new T.BufferAttribute(v, 3))
    batches[+glow].push(a)
  }
  function b(...args) {
    shape(cube, ...args)
  }
  fn({
    b,
    tube: function tube(c, x, y, z, r, l, axis = 'y') {
      shape(cyl, c, x, y, z, r, l, r, 'z' === axis ? Math.PI / 2 : 0, 0, 'x' === axis ? Math.PI / 2 : 0)
    },
    round: function round(c, x, y, z, w, h, d, r = 0.08) {
      shape(new RoundedBoxGeometry(w, h, d, 1, r), c, x, y, z, 1, 1, 1)
    },
    beam: function beam(c, v, u, r) {
      let p = new T.Vector3(...v),
        q = new T.Vector3(...u),
        d = q.clone().sub(p),
        m = q.add(p).multiplyScalar(0.5)
      let a = cube
        .clone()
        .scale(r, d.length(), r)
        .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()))
      shape(a, c, m.x, m.y, m.z, 1, 1, 1)
    },
    glow: (c, ...a) => b(c, ...a, 0, 0, 0, !0),
    oval: (...a) => shape(ball, ...a),
  })
  let o = group()
  batches.forEach((a, i) => {
    if (!a.length) {
      return
    }
    let m = new T.Mesh(mergeGeometries(a), i ? lit : skin)
    m.castShadow = !i
    m.receiveShadow = !i
    o.add(m)
  })
  return o
}

const sides = [-1, 1]

export { freightModels as cargo } from './freight.js'

export { carrier as deck, guide as shaft, weightTruck as slider, bridge as joint } from './climber.js'

export const jaws = build(({ b, tube, glow }) => {
  for (let i = 0; i < 4; i++) {
    for (let u of sides) {
      for (let t of sides) {
        let x = 3 * i - 4.5 + 1.23 * u
        b(15898912, x, 0, 3 * t, 0.32, 0.68, 0.22)
        b(iron, x, 0.32, 2.85 * t, 0.34, 0.22, 0.46)
        tube(black, x, 0.04, 3.16 * t, 0.125, 0.15, 'z')
        glow(0xff8125, x, 0.28, 3.13 * t, 0.18, 0.096, 0.05)
      }
    }
  }
})

export const hoist = build(({ b, tube, glow }) => {
  for (let s of sides) {
    b(iron, 0, 0, 2.84 * s, 11.6, 0.39, 0.35)
    for (let t of sides) {
      tube(iron, 5.75 * s, -2.3, 3 * t, 0.076, 4.85)
      b(15898912, 5.75 * s, -4.65, 3 * t, 0.3, 0.59, 0.28)
    }
    for (let t of sides) {
      b(15898912, 5.41 * s, 0.08, 2.82 * t, 0.87, 0.68, 0.73)
      glow(0x8afad6, 5.41 * s, 0.41, 2.82 * t, 0.42, 0.09, 0.42)
    }
    for (let j = -5; j <= 5; j++) {
      b(15898912, j, 0, 2.84 * s, 0.34, 0.42, 0.38, 0, 0, 0.34)
    }
    b(iron, 5.48 * s, 0, 0, 0.36, 0.34, 5.69)
    for (let i = -1; i < 2; i++) {
      tube(light, 5.47 * s, 0.19, 1.53 * i, 0.2, 0.11)
    }
  }
})

export const pallet = build(({ b }) => {
  b(iron, 0, 0.01, 0, 11.95, 0.12, 6.03)
  for (let i = -5; i <= 5; i++) {
    b(i % 2 ? black : 15898912, i, -0.055, 0, 0.97, 0.16, 6.04)
  }
})

export const latchArm = build(({ b, tube, glow }) => {
  b(iron, 3.41, 0, 0, 6.79, 0.78, 1.83)
  for (let s of sides) {
    tube(light, 3.43, 0.42, 0.6 * s, 0.21, 6.47, 'x')
    b(15898912, 0.56, 0.21, 0.92 * s, 1.16, 1.34, 0.41)
    b(black, 0.38, 0.24, 0.95 * s, 0.36, 1.4, 0.44)
    glow(0x83ffcf, 0.66, 0.92, 0.92 * s, 0.6, 0.1, 0.22)
  }
  for (let i = 0; i < 10; i++) {
    b(black, 0.55 * i + 1.35, 0.4, 0, 0.14, 0.21, 0.7)
  }
})

export const gantry = build(({ beam, b, tube, glow }) => {
  for (let s of sides) {
    for (let t of sides) {
      let x = 10.2 * s,
        z = 5.8 * t
      for (let a of sides) {
        for (let u of sides) {
          b(iron, x + a, -10, z + u, 0.34, 58, 0.34)
        }
      }
      for (let i = -10; i < 5; i++) {
        let y = 4 * i
        for (let s1 of sides) {
          tube(iron, x + 0.47 * s1, y, z - 0.24, 0.19, 4.2)
          b(13844761, x + 0.94 * s1, y + 0.38, z + 1, 0.51, 0.56, 0.36)
          for (let j = 0; j < 6; j++) {
            b(light, x + 0.95 * s1, y + 0.9 + 0.46 * j, z + 0.96, 0.49, 0.07, 0.11)
          }
        }
        b(black, x, y, z, 2.58, 0.47, 2.58)
        beam(light, [x - 1, y, z + 1], [x + 1, y + 4, z + 1], 0.18)
        beam(iron, [x - 1, y, z - 1], [x + 1, y + 4, z - 1], 0.21)
        beam(iron, [x - s, y, z - 1], [x - s, y + 4, z + 1], 0.23)
        glow(0xffae52, x, y + 0.28, z + 1.24, 1.76, 0.099, 0.08)
      }
      tube(15898912, x + 1.32 * s, -10, z, 0.27, 58)
      b(iron, x, -1.87, z, 4.6, 0.86, 6.7)
      for (let i = -5; i < 6; i++) {
        b(15898912, x + 0.4 * i, -1.4, z, 0.18, 0.1, 6.38)
      }
      if (t < 0) {
        for (let i = -3; i < 4; i++) {
          b(iron, 0.96 * x, 6 * i, z - 3.81, 4.2, 3.25, 3.23)
          b(black, 0.96 * x, 6 * i, z - 2.1, 3.65, 2.4, 0.26)
          for (let j = -3; j <= 3; j++) {
            b(light, 0.96 * x, 6 * i + 0.31 * j, z - 1.96, 3.72, 0.11, 0.13)
          }
        }
      }
    }
  }
})

export const sector = build(({ b, tube, glow, beam }) => {
  b(iron, 0, 0, 0, 9.6, 3, 4)
  b(black, 0, 0.74, 2, 9.54, 1.28, 0.35)
  for (let i = -4; i <= 4; i++) {
    glow(0xffe5a3, i, 0.75, 2.27, 0.69, 0.24, 0.08)
    b(light, i, -0.63, 2.1, 0.88, 1.31, 0.48)
    b(black, i, 1.58, 0, 0.113, 0.33, 3.91)
  }
  for (let s of sides) {
    tube(iron, 0, 1.63 * s, 1.78, 0.22, 9.65, 'x')
    beam(15263193, [4.72 * s, 1.9, 1.75], [0, 3.4, 1.75], 0.27)
  }
  for (let i = -4; i <= 4; i++) {
    b(iron, i, 2.28, 1.52, 0.085, 1.11, 0.15)
    for (let s of sides) {
      b(s > 0 ? 15263193 : iron, 1.03 * i, -1.74, 1.91 * s, 0.84, 0.69, 0.64)
      b(black, 1.03 * i, -1.76, 2.27 * s, 0.67, 0.43, 0.14)
      b(light, i, 0.035, 2.4 * s, 0.93, 0.12, 0.22)
      b(black, i, 3.71, 0.33 * s, 0.75, 0.21, 0.55)
    }
  }
  tube(15263193, 0, 2.64, -0.21, 1.09, 8.42, 'x')
  for (let k of [-3, 0, 3]) {
    tube(iron, k, 2.64, -0.21, 1.12, 0.29, 'x')
  }
})

export const wing = build(({ b, tube, glow }) => {
  tube(15263193, 0, 0, 0, 1.57, 8, 'z')
  for (let s of sides) {
    tube(black, 0, 0, 3 * s, 1.65, 0.42, 'z')
    b(2119800, 6.5 * s, 0, 0, 10, 0.22, 5)
    for (let i = 0; i <= 10; i++) {
      b(light, s * (1.5 + i), 0, 0, 0.067, 0.32, 5.14)
    }
    for (let i = -2; i <= 2; i++) {
      b(iron, 6.5 * s, 0, 1.24 * i, 10, 0.31, 0.08)
    }
    glow(0xff6f29, 11.53 * s, 0, 0, 0.21, 0.35, 0.2)
  }
})
