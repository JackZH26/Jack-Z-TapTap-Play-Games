import * as T from 'three'
import { clamp, delta } from '../game/dungeon.js'
import { solarArmor } from './obsidian.js'
import { retainer } from './retinue.js'
import { invest } from './court.js'
import { fasten } from './fetters.js'
import { regents } from './vestments.js'
import { tex } from '../assets.js'
import { sword, spearPoint, binding, jewel, chain, face } from './steel.js'
import { Batch, v, TAU, brass, gold, dark, bone, red, iron, gleam } from './geometry.js'
const pi = Math.PI,
  H = pi / 2
const ivory = 0xf4d99d,
  steel = 0xb4c4d3,
  bruin = 0x614131,
  jade = 0x5ce6dc,
  ruby = 0xe61926
const gcache = new Map()
function metal() {
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.39,
    metalness: 0.63,
  })
  m.userData.heat = { value: 1 }
  m.customProgramCacheKey = () => 'worn-bronze-4'
  m.onBeforeCompile = (shader) => {
    shader.uniforms.enkindle = m.userData.heat
    shader.uniforms.grit = { value: tex.patina || tex.slate }
    shader.vertexShader =
      'attribute vec3 tile; varying float shine; varying vec3 space;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nshine=tile.z;space=position;',
      )
    shader.fragmentShader =
      'varying float shine; varying vec3 space; uniform float enkindle;uniform sampler2D grit;\n' +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `
    #include <roughnessmap_fragment>
    vec2 gUV=vec2(space.x+space.z*.38,space.y+space.z*.49);
    vec3 dust=texture2D(grit,gUV*2.1).rgb;
    vec3 grainCoat=texture2D(grit,gUV*6.37+vec2(.431,.141)).rgb;
    float patina=dot(dust,vec3(.24,.61,.15));
    float pores=dot(grainCoat,vec3(.24,.61,.15));
    float age=smoothstep(.021,.164,patina*.84+pores*.39);
    float hammering=smoothstep(.012,.114,pores);
    float leather=step(16.5,shine)*(1.-step(17.5,shine));
    float stone=step(17.5,shine)*(1.-step(18.5,shine));
    float inlay=step(13.5,shine)*(1.-step(14.5,shine));
    float cutting=step(14.5,shine)*(1.-step(15.5,shine));
    float glass=step(15.5,shine)*(1.-step(16.5,shine));
    float flare=step(18.5,shine);
    float enamel=inlay+glass+flare;
    roughnessFactor=mix(.416,.234,age)+.267*leather-.061*cutting+.058*(.61-hammering);
    diffuseColor.rgb*=mix(vec3(.318,.238,.234),vec3(1.15,1.04,.97),.35+.42*age+.23*hammering);
    float verdigris=smoothstep(.031,.169,dust.g-dust.r*.72)*(.47+.53*hammering);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.043,.134,.145),verdigris*.55*(1.-enamel));
    `,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `
    #include <metalnessmap_fragment>
    metalnessFactor=mix(.455,.83,step(12.5,shine))*(1.-.92*enamel)*(1.-.94*leather);
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
    #include <normal_fragment_maps>
    // A height-gradient in view space retains pitting under rotation even
    // where the smithing geometry has no common UV chart.
    float reliefCoat=age+.365*hammering;
    vec2 slope=vec2(dFdx(reliefCoat),dFdy(reliefCoat));
    vec3 pa=-dFdx(vViewPosition),pb=-dFdy(vViewPosition);
    vec3 coA=cross(pb,normal),coB=cross(normal,pa);
    float d0=dot(pa,coA);
    vec3 bump=sign(d0)*(coA*slope.x+coB*slope.y)/max(.000000034,abs(d0));
    float peakCoat=length(bump);
    normal=normalize(normal-(.00192*(1.-.875*enamel-.542*cutting))*bump/(1.+.00671*peakCoat));`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    float polish=sin(194.*(space.z+.8*space.y)+sin(space.z*307.));
    float f=.846+.02*polish+.143*hammering;
    vec3 V=normalize(vViewPosition);
    float grazing=pow(1.-clamp(abs(dot(normal,V)),0.,1.),2.71);
    vec3 ref=reflect(-V,normal);
    float skyband=dot(ref,vec3(.131,.976,.164));
    float lines=pow(max(0.,1.-abs(skyband-.38)),16.)+.54*pow(max(0.,1.-abs(skyband+.39)),29.);
    float spec=pow(max(0.,dot(ref,normalize(vec3(.71,.35,.45)))),56.);
    float shiny=1.-max(enamel,leather);
    outgoingLight=outgoingLight*f*(.61+.59*age);
    outgoingLight+=shiny*mix(vec3(.65,.68,.78),diffuseColor.rgb,.54)*(grazing*.36+lines*(.21+.78*cutting)+spec*1.16)*(1.-.73*stone)*(.41+.79*hammering);
    outgoingLight+=diffuseColor.rgb*(.04+cutting*.21+inlay*(1.87+grazing)*enkindle+glass*enkindle*.95+flare*enkindle*2.25);
    outgoingLight+=enamel*(.41*spec+.14*grazing)*vec3(1.,.85,.69);
    #include <opaque_fragment>`,
        )
  }
  return m
}
export function mesh(name, make) {
  if (!gcache.has(name)) {
    const b = new Batch()
    make(b)
    const geom = b.geometry()
    geom.userData.shared = true
    gcache.set(name, geom)
  }
  const x = new T.Mesh(gcache.get(name), metal())
  x.castShadow = x.receiveShadow = true
  return x
}
function shaft(b, min, max, r = 0.03, col = dark) {
  const mid = 0.5 * (min + max)
  b.cyl(0, mid, 0, r, r, max - min, col, 0, 10)
  for (let j = 0; j <= 8; j++)
    b.cyl(
      0,
      min + ((max - min) * j) / 8,
      0,
      r * 1.27,
      r * 1.11,
      j % 2 ? 0.035 : 0.02,
      j % 2 ? brass : gold,
      13,
      12,
    )
  b.lathe(
    0,
    min,
    0,
    [
      [0.001, -0.14],
      [r * 1.61, -0.055],
      [r * 1.2, -0.026],
      [r * 1.61, 0],
      [r, 0.045],
    ],
    gold,
    13,
    9,
  )
  b.rock(0, min - 0.06, 0, r * 1.35, 0.06, r * 1.35, ivory, 13)
  for (let k = 0; k < 14; k++)
    b.cyl(0, -0.164 + k * 0.022, 0, r * 1.23, r * 1.22, 0.018, k % 3 ? 0x521713 : bruin, 0, 10)
}
function crest(b, x, y, z, r, tint = ivory, n = 10) {
  b.ring(x, y, z, r, 0.011, brass, 13, 0, 0, 0, 28)
  b.ring(x, y, z, r * 0.78, 0.008, ivory, 13, 0, 0, 0, 28)
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n,
      k = Math.sin(a),
      l = Math.cos(a)
    b.rock(x + k * r, y + l * r, z, 0.021, r * (i % 2 ? 0.46 : 0.68), 0.024, tint, 13, 0, 0, -a)
  }
  b.rock(x, y, z, r * 0.55, r * 0.72, r * 0.39, tint, 14)
}
function longsword(b, tint = ruby, great = false) {
  shaft(b, -0.225, 0.22, 0.032)
  sword(b, tint, great)
}
function spear(b, tint) {
  shaft(b, -0.64, 1.32, 0.032, 0x36313a)
  spearPoint(b, tint)
}
function bell(b, c, tint, y = 1.04) {
  const profile = [
    [0.04, 0.316],
    [0.16, 0.279],
    [0.206, 0.23],
    [0.216, 0.15],
    [0.216, -0.066],
    [0.259, -0.208],
    [0.345, -0.268],
    [0.35, -0.304],
    [0.322, -0.322],
    [0.298, -0.279],
    [0.234, -0.21],
    [0.196, 0.074],
    [0.166, 0.143],
    [0.036, 0.182],
  ]
  b.lathe(0, y, 0, profile, c, 13, 40)
  for (let [r, h] of [
    [0.334, -0.29],
    [0.318, -0.255],
    [0.229, -0.134],
    [0.211, 0.114],
    [0.205, 0.222],
  ])
    b.ring(0, h + y, 0, r, 0.015, gold, 13, H, 0, 0, 28)
  for (let i = 0; i < 10; i++)
    b.with(0, y, 0, (i * TAU) / 10, (g) => {
      g.rod(v(0, 0.12, 0.217), v(0, -0.216, 0.26), 0.014, brass, 13)
      g.rock(0, 0.006, 0.232, 0.033, 0.104, 0.02, gold, 13)
      g.rock(0, 0.006, 0.243, 0.015, 0.071, 0.017, tint, 14)
    })
  for (let i = 0; i < 10; i++)
    b.with(0, y, 0, ((i + 0.5) * TAU) / 10, (g) => {
      // Lancets cast their own shadows on the bronze face.
      const z = 0.21
      g.panel(
        [
          [0, 0.112],
          [0.047, 0.037],
          [0.069, -0.124],
          [-0.069, -0.124],
          [-0.047, 0.037],
        ],
        z,
        0.026,
        0x262332,
        18,
        0.002,
      )
      for (let d of [-1, 1]) {
        g.rod(v(0, 0.121, 0.226), v(0.047 * d, 0.045, 0.228), 0.006, gold, 13, 0.004, 5)
        g.rod(v(0.047 * d, 0.045, 0.228), v(0.059 * d, -0.116, 0.248), 0.004, gold, 13, 0.005, 5)
      }
      g.rock(0, -0.041, 0.239, 0.021, 0.067, 0.012, tint, 14)
      for (let q of [-1, 1]) g.rock(0.026 * q, -0.21, 0.27, 0.024, 0.016, 0.019, bone, 13)
      g.rock(0, 0.215, 0.21, 0.045, 0.06, 0.018, i % 2 ? brass : gold, 13)
    })
  for (const h of [-0.27, -0.315, 0.201])
    b.ring(0, y + h, 0, h < 0 ? 0.345 : 0.218, 0.0055, tint, 14, H, 0, 0, 36)
  b.ell(0, y - 0.312, 0, 0.084, 0.102, 0.084, gold, 13)
  b.cyl(0, y - 0.196, 0, 0.024, 0.033, 0.276, brass)
  b.ring(0, y + 0.414, 0, 0.073, 0.009, brass, 13)
  binding(b, 0.23, 0.695, 0.05, brass, 11)
  b.cyl(0, y + 0.32, 0, 0.072, 0.038, 0.14, brass, 0)
  b.box(0, y + 0.42, 0, 0.039, 0.22, 0.048, ivory, 13)
  b.box(0, y + 0.44, 0, 0.149, 0.039, 0.048, ivory, 13)
}
function moon(b, tint, mode) {
  shaft(b, -0.75, 1.11, 0.034, mode === 'mother' ? 0x4d645c : bruin)
  const y = 1.22
  for (let i = 0; i < 2; i++) {
    const points = []
    for (let j = 0; j <= 31; j++) {
      const t = j / 31
      points.push(v(0.053 * Math.sin(t * 27 + i * pi), -0.6 + t * 1.59, 0.05 * Math.cos(t * 27 + i * pi)))
    }
    b.curve(points, 0.011, i ? brass : gold, 13, 53, 4)
  }
  if (mode === 'demon') {
    for (let side of [-1, 1]) {
      const q = [
        [0, 1.38],
        [0.18, 1.44],
        [0.453, 1.41],
        [0.661, 1.29],
        [0.884, 1.029],
        [1.1, 0.528],
        [0.83, 0.875],
        [0.711, 0.939],
        [0.717, 0.845],
        [0.579, 1.091],
        [0.22, 1.209],
        [0.04, 1.114],
      ]
      b.panel(
        q.map(([x, z]) => [x * side, z]),
        0,
        0.063,
        iron,
        13,
        0.012,
      )
      for (let d of [-1, 1]) {
        const p = (x, y, z = 0.042) => v(side * x, y, z * d)
        b.curve(
          [p(0.022, 1.367), p(0.268, 1.395), p(0.606, 1.273), p(0.839, 1.057), p(1.096, 0.543)],
          0.009,
          0xe98744,
          15,
          27,
          4,
        )
        for (let j = 6; j < q.length; j++) {
          const [x, y] = q[j],
            [u, h] = q[j - 1]
          b.rod(p(x, y), p(u, h), 0.008, tint, 14, 0.004, 5)
        }
        for (let k = 0; k < 6; k++) {
          const x = 0.155 + 0.081 * k,
            y = 1.237 - x ** 2 * 0.41
          b.panel(
            [
              [x, y + 0.054],
              [x + 0.027, y + 0.157],
              [x + 0.068, y + 0.102],
              [x + 0.054, y + 0.015],
            ].map(([a, z]) => [a * side, z]),
            0.042 * d,
            0.014,
            k % 2 ? 0x573222 : 0x70251c,
            18,
            0.003,
          )
          b.rock(x * side, y + 0.092, 0.049 * d, 0.016, 0.034, 0.017, tint, 14, 0, 0, -side * 0.293)
        }
        b.curve([p(0.167, 1.343), p(0.344, 1.324), p(0.54, 1.265), p(0.86, 1)], 0.005, 0xff2010, 14, 20, 4)
        b.rock(0, y, 0.073 * d, 0.127, 0.149, 0.05, 0x24202b, 18)
        jewel(b, 0, y, 0.127 * d, 0.047, 0.087, 0xff4917)
      }
    }
    crest(b, 0, y, 0.04, 0.169, tint)
  } else if (mode === 'severin') {
    crest(b, 0, y + 0.092, 0, 0.254, tint, 22)
    b.ring(0, y + 0.092, 0, 0.29, 0.014, ivory, 13)
    for (let f of [-1, 1]) {
      const h = y + 0.092
      b.ell(0, h, 0.067 * f, 0.149, 0.149, 0.034, iron, 18)
      b.ring(0, h, 0.095 * f, 0.117, 0.011, gold, 13)
      b.ring(0, h, 0.097 * f, 0.094, 0.004, tint, 14)
      for (let i = 0; i < 8; i++) {
        const a = (TAU * i) / 8
        b.rock(
          0.131 * Math.sin(a),
          h + 0.131 * Math.cos(a),
          0.083 * f,
          0.021,
          0.063,
          0.014,
          i % 2 ? brass : ivory,
          13,
          0,
          0,
          -a,
        )
      }
      jewel(b, 0, h, 0.122 * f, 0.051, 0.082, 0xff7420, 8)
    }
    for (let s of [-1, 1]) {
      b.panel(
        [
          [0, 0.913],
          [0.13, 1.07],
          [0.32, 1.342],
          [0.44, 1.494],
          [0.328, 1.203],
          [0.181, 1.016],
          [0.041, 0.863],
        ].map(([x, z]) => [s * x, z]),
        0,
        0.04,
        gold,
        13,
      )
      b.box(s * 0.209, 0.816, 0, 0.039, 0.46, 0.018, red, 17, 0, 0, -s * 0.068)
      b.rod(v(0.224 * s, 1.07, 0), v(0.191 * s, 0.542, 0), 0.005, gold)
      chain(b, v(0.336 * s, 1.25, 0), v(0.31 * s, 0.899, 0), 9, 0.021)
      jewel(b, 0.31 * s, 0.824, 0, 0.031, 0.077, tint, 6)
    }
    b.rock(0, 1.747, 0, 0.058, 0.182, 0.04, gold, 13)
  } else if (mode === 'mother') {
    b.ring(0, y + 0.014, 0, 0.178, 0.014, brass)
    b.ring(0, y + 0.014, 0, 0.164, 0.005, tint, 14)
    for (let f of [-1, 1]) {
      const p = (x, y, z = 0) => v(x * f, y, z)
      b.curve([p(0.022, 0.833), p(0.234, 1.082), p(0.282, 1.303), p(0.174, 1.596)], 0.023, 0x8ca694, 15)
      b.curve([p(0.021, 0.889), p(0.211, 1.14), p(0.213, 1.369), p(0.174, 1.595)], 0.008, gold, 13)
      b.rock(0.174 * f, 1.502, 0, 0.031, 0.162, 0.031, tint, 14, 0, 0, 0.39 * f)
      chain(b, p(0.27, 1.197), p(0.303, 0.901), 9, 0.018)
      jewel(b, 0.303 * f, 0.811, 0, 0.043, 0.11, tint, 7)
    }
    b.rock(0, y + 0.069, 0, 0.047, 0.442, 0.036, 0x8fb7bc, 15)
    b.rock(0, y + 0.181, 0, 0.025, 0.359, 0.021, tint, 14)
    jewel(b, 0, y + 0.018, 0, 0.099, 0.148, 0x48edcb, 9)
    b.ring(0, 0.79, 0, 0.071, 0.013, gold, 13, H)
  } else {
    for (let i = 0; i < 2; i++)
      b.ring(0, y, 0, 0.24 - i * 0.027, 0.021, gold, 13, 0, i * 0.42, 2.07, 32, 3.77)
    jewel(b, 0.011, y + 0.042, 0, 0.073, 0.094, tint, 8)
    for (let d of [-1, 1]) {
      b.ring(0, y + 0.037, 0, 0.187, 0.0045, ivory, 13, 0.23 * d, 0.72 * d, 0.39, 32)
      b.rod(v(0, 0.78, 0), v(d * 0.11, 1.078, 0.012), 0.033, brass, 13, 0.003)
      b.rock(d * 0.109, 1.073, 0.015, 0.031, 0.077, 0.031, tint, 14, 0, 0, -d * 0.313)
      b.rod(v(0, 0.998, 0), v(0.27 * d, 1.38, 0), 0.026, brass, 13, 0.003)
      chain(b, v(0.245 * d, 1.36, 0.018), v(0.245 * d, 1.14, 0.016), 8, 0.017, ivory)
      jewel(b, d * 0.245, 1.114, 0.015, 0.028, 0.06, mode === 'mother' ? jade : ivory, 5)
    }
    b.lathe(
      0,
      0,
      0,
      [
        [0.04, 0.55],
        [0.046, 0.722],
        [0.115, 0.806],
        [0.081, 0.827],
        [0.032, 0.955],
      ],
      0x685977,
      13,
      9,
    )
    b.ring(0, 0.8, 0, 0.108, 0.013, gold, 13, H)
    b.ring(0, 0.768, 0, 0.088, 0.009, tint, 14, H)
    binding(b, -0.667, -0.53, 0.039, ivory, 5)
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9
      b.rock(
        0.012 + 0.122 * Math.sin(a),
        y + 0.045 + 0.122 * Math.cos(a),
        0,
        0.016,
        i % 3 ? 0.076 : 0.165,
        0.015,
        tint,
        14,
        0,
        0,
        -a,
      )
    }
  }
}

export function implement(key) {
  const tint =
    [ruby, 0x7eeaff, 0xffae32, 0xbc79ff][key] ||
    { severin: 0xffca52, king: ivory, bell: 0x73dcff, mother: jade, demon: 0xff3b11, witch: 0xb682ff }[key] ||
    bone
  const obj = mesh('prop-' + key, (b) => {
    if (key === 0 || key === 'king' || key === 'elite') longsword(b, tint, key !== 0)
    else if (key === 1) spear(b, tint)
    else if (key === 2 || key === 'bell') {
      shaft(b, -0.47, 1.02, 0.044)
      bell(b, key === 'bell' ? 0x627d83 : brass, tint)
    } else if (key === 'archer') {
      shaft(b, -0.21, 0.658, 0.039)
      const ice = 0x70d3ff
      // Paired bone limbs, a false-front ivory stirrup and a central glass quarrel.
      for (const f of [-1, 1]) {
        const arc = [
          [0, 0.515],
          [0.14, 0.514],
          [0.33, 0.422],
          [0.466, 0.27],
          [0.585, 0.156],
          [0.668, 0.152],
        ]
        const back = [
          [0.612, 0.091],
          [0.51, 0.113],
          [0.355, 0.26],
          [0.283, 0.309],
          [0.12, 0.342],
          [0, 0.317],
        ]
        b.panel(
          [...arc, ...back].map(([x, y]) => [f * x, y]),
          0,
          0.047,
          0x4c4647,
          13,
          0.005,
        )
        for (const d of [-1, 1]) {
          b.curve(
            arc.map(([x, y]) => v(x * f, y, d * 0.021)),
            0.012,
            ivory,
            13,
          )
          b.curve(
            back.map(([x, y]) => v(x * f, y, d * 0.021)),
            0.009,
            brass,
            13,
          )
          b.curve(
            [
              [0, 0.431],
              [0.19, 0.405],
              [0.33, 0.351],
              [0.51, 0.169],
              [0.621, 0.124],
            ].map(([x, y]) => v(x * f, y, d * 0.031)),
            0.007,
            ice,
            14,
          )
          b.ring(0.17 * f, 0.426, d * 0.034, 0.052, 0.011, gold, 13, 0, 0, 0, 10)
          b.rock(0.17 * f, 0.426, d * 0.04, 0.039, 0.039, 0.022, ice, 16)
        }
        b.rod(v(0.064 * f, 0.18, -0.039), v(0.064 * f, 0.643, -0.039), 0.009, brass, 13, 0.011, 5)
        b.rod(v(0.064 * f, 0.643, -0.039), v(0, 0.738, -0.039), 0.011, ivory, 15, 0.006, 5)
        b.rock(0.62 * f, 0.128, 0, 0.029, 0.044, 0.045, brass, 13)
      }
      b.rock(0, 0.412, -0.078, 0.044, 0.094, 0.024, gold, 13)
      b.rock(0, 0.412, -0.099, 0.023, 0.059, 0.012, ice, 14)
    } else if (key === 'dead' || key === 'heavy') {
      const heavy = key === 'heavy'
      shaft(b, -0.172, 0.345, 0.039)
      // A chipped executioner's blade is thick along the riveted back, honed to a
      // thin irregular edge. Both sides are modelled so it reads on the backswing.
      const edge = [
        [0.142, 0.211],
        [0.243, 0.505],
        [0.216, 0.537],
        [0.257, 0.531],
        [0.317, 0.735],
        [0.296, 0.762],
        [0.321, 0.757],
        [0.282, 1.01],
      ]
      b.panel(
        [[-0.044, 0.166], ...edge, [-0.107, 0.809], [-0.05, 0.682], [-0.097, 0.52], [-0.045, 0.376]],
        0,
        0.041,
        heavy ? 0x465167 : 0x593e38,
        13,
        0.005,
      )
      for (const d of [-1, 1]) {
        const ridge = (y, z) => v(0.086 + (y - 0.211) * 0.18, y, z * d)
        for (let i = 1; i < edge.length; i++) {
          const [x, y] = edge[i - 1],
            [u, j] = edge[i]
          const sided = [v(x, y, d * 0.027), v(u, j, d * 0.027), ridge(j, 0.048), ridge(y, 0.048)]
          face(b, d === 1 ? sided : sided.reverse(), i === 4 || i === 1 ? steel : bone, 15)
        }
        b.rod(ridge(0.23, 0.045), ridge(0.957, 0.045), 0.007, brass, 13, 0.004, 5)
        b.rod(v(0.006, 0.24, d * 0.028), v(-0.021, 0.806, d * 0.028), 0.013, brass, 13, 0.008, 6)
        for (let i = 0; i < 5; i++)
          b.rock(
            -0.007 + 0.026 * Math.sin(i * 1.88),
            0.29 + 0.132 * i,
            d * 0.047,
            0.019,
            0.019,
            0.015,
            ivory,
            13,
          )
        if (heavy) {
          b.ring(0.097, 0.698, 0.045 * d, 0.104, 0.018, brass, 13, 0, 0, 0, 16)
          b.ring(0.097, 0.698, 0.053 * d, 0.076, 0.008, ivory, 13, 0, 0, 0, 16)
          b.rock(0.097, 0.698, 0.059 * d, 0.045, 0.09, 0.017, 0xff6c1c, 14)
          b.rod(v(0.064, 0.336, 0.038 * d), v(0.094, 0.587, 0.038 * d), 0.009, gold, 13, 0.006, 6)
          b.rod(v(0.098, 0.807, 0.038 * d), v(0.226, 0.947, 0.038 * d), 0.007, gold, 13, 0.003, 5)
        }
      }
      b.rod(v(-0.112, 0.21, 0), v(0.158, 0.218, 0), 0.029, brass, 13, 0.018)
      b.rod(v(-0.112, 0.205, 0), v(-0.157, 0.329, 0), 0.036, steel, 15, 0.003)
      if (heavy) {
        chain(b, v(-0.121, 0.205, 0), v(-0.128, 0.007, 0), 6, 0.022, brass)
        b.rock(-0.128, -0.026, 0, 0.035, 0.067, 0.035, gold, 13)
      }
    } else moon(b, tint, key)
  })
  // authored in metres, the pivot's local unit is the height of the entire character
  const scale =
    key === 1
      ? 0.463
      : key === 'dead'
        ? 0.42
        : key === 'archer'
          ? 0.55
          : key === 'demon'
            ? 0.506
            : key === 0
              ? 0.421
              : key === 2
                ? 0.426
                : key === 'bell'
                  ? 0.397
                  : key === 'king'
                    ? 0.422
                    : 0.469
  obj.scale.setScalar(scale)
  obj.userData.start = (key === 0 ? 0.245 : 0.566) * scale
  obj.userData.end = (key === 1 ? 1.94 : key === 0 || key === 'king' || key === 'elite' ? 1.63 : 1.43) * scale
  obj.userData.key = key
  obj.userData.tint = tint
  if (key === 'archer') windlass(obj)
  return obj
}
// The stock and limbs are fixed. Nock, string and quarrel travel together
// until release. The outgoing trail in Effects starts at this same socket.
function windlass(tool) {
  const dart = mesh('quarrel', (b) => {
    b.rod(v(0, 0, 0), v(0, 0.748, 0), 0.013, steel, 15, 0.013, 6)
    b.rock(0, 0.785, 0, 0.053, 0.14, 0.038, 0x70d3ff, 14)
    b.rock(0, 0.041, 0, 0.039, 0.083, 0.013, bone, 13)
  })
  tool.add(dart)
  const branches = [-1, 1].map((sign) => {
    const end = mesh('bow-string', (b) => b.rod(v(0, 0, 0), v(0, 1, 0), 0.006, bone, 13, 0.004, 4))
    end.position.set(0.634 * sign, 0.124, 0)
    tool.add(end)
    return end
  })
  const up = v(0, 1, 0),
    vector = v()
  let empty = false
  tool.userData.beat = (pose) => {
    const aim = pose.id === 'archer',
      t = pose.ratio
    if (aim && t > 0.3 && t < 1) empty = false
    if (aim && t >= 1) empty = true
    const pull = aim ? Math.min(1, Math.max(0, (t - 0.116) / 0.43)) : 0
    const flex = aim && pose.age > 0 ? 0.049 * Math.exp(-19 * pose.age) * Math.sin(136 * pose.age) : 0
    const y = empty ? 0.155 + flex : 0.145 - 0.293 * pull * pull * (3 - 2 * pull)
    dart.position.set(0, y, -0.068)
    dart.visible = !empty
    dart.material.userData.heat.value = 0.63 + pull * 2.78
    for (const string of branches) {
      vector.copy(dart.position).sub(string.position)
      string.scale.y = vector.length()
      string.quaternion.setFromUnitVectors(up, vector.normalize())
    }
  }
}
// Split coronas are independent moving parts. The inner assembly reverses at phase changes.
export function reliquary(e, model) {
  const main = new T.Group()
  const { kind, tint: t, model: n } = e
  if (e.object) {
    const obj = mesh(kind, (b) => {
      if (kind === 'mask') {
        b.ell(0, 0.525, 0, 0.286, 0.37, 0.141, brass, 13)
        b.ell(0, 0.583, 0.095, 0.247, 0.266, 0.087, gold, 13)
        for (let f of [-1, 1]) {
          b.ell(0.103 * f, 0.576, 0.179, 0.067, 0.029, 0.014, dark, 0, 0, 0, 0.16 * f)
          b.ell(0.101 * f, 0.579, 0.186, 0.046, 0.009, 0.008, t, 14)
          b.rock(0.127 * f, 0.453, 0.119, 0.087, 0.142, 0.058, gold, 13)
          b.rock(0.246 * f, 0.456, 0.079, 0.059, 0.229, 0.064, brass, 13, 0, 0, 0.25 * f)
        }
        b.rock(0, 0.478, 0.168, 0.051, 0.128, 0.091, ivory, 13)
        b.ell(0, 0.352, 0.141, 0.087, 0.018, 0.011, iron, 0)
        b.ell(0, 0.32, 0.136, 0.073, 0.019, 0.013, gold, 13)
        for (let j = -3; j <= 3; j++) {
          b.rock(
            j * 0.083,
            0.799,
            0.058,
            0.052,
            0.28 - Math.abs(j) * 0.037,
            0.065,
            ivory,
            13,
            0,
            0,
            -j * 0.16,
          )
        }
        b.rock(0, 0.757, 0.161, 0.046, 0.088, 0.04, t, 14)
        b.ring(0, 0.571, -0.013, 0.395, 0.011, gold, 13)
      } else if (kind === 'pact') {
        b.ell(0, 0.5, 0, 0.14, 0.154, 0.14, 0x7c0000, 0)
        b.rock(0, 0.5, 0, 0.115, 0.237, 0.116, 0xff543c, 14)
        for (let j = 0; j < 3; j++)
          b.ring(0, 0.5, 0, 0.285 + j * 0.058, 0.012, gold, 13, 0.2 + j * 0.91, 0.42, 0.54, 20)
        for (let j = 0; j < 6; j++)
          b.with(0, 0, 0, (j * TAU) / 6, (b) => {
            b.rock(0, 0.53, 0.28, 0.043, 0.267, 0.059, dark)
            b.rock(0, 0.65, 0.3, 0.02, 0.139, 0.03, t, 14)
          })
      } else {
        const mast = kind === 'shrine'
        b.lathe(
          0,
          0,
          0,
          [
            [0.41, 0],
            [0.41, 0.052],
            [0.301, 0.083],
            [0.298, 0.109],
            [0.13, 0.14],
            [0.098, 0.266],
            [0.33, 0.34],
            [0.36, 0.39],
            [0.105, 0.43],
          ],
          mast ? 0x897259 : 0x455562,
          0,
          8,
        )
        for (const y of [0.086, 0.289, 0.37, 0.819])
          b.cyl(0, y, 0, y < 0.28 ? 0.315 : 0.246, y < 0.28 ? 0.3 : 0.282, 0.028, gold, 13, 8)
        b.lathe(
          0,
          0.816,
          0,
          [
            [0.336, 0],
            [0.36, 0.039],
            [0.136, 0.134],
            [0.054, 0.222],
            [0.005, 0.285],
          ],
          brass,
          13,
          8,
        )
        for (let i = 0; i < 8; i++)
          b.with(0, 0, 0, (i * TAU) / 8, (b) => {
            b.cyl(0, 0.604, 0.224, 0.021, 0.012, 0.505, brass, 13, 6)
            b.rock(0, 0.777, 0.225, 0.04, 0.113, 0.057, gold, 13)
          })
        b.rock(0, 0.598, 0, 0.089, 0.184, 0.095, t, 14)
        b.ell(0, 0.51, 0, 0.102, 0.086, 0.102, t, 14)
      }
    })
    main.add(obj)
    const isMask = kind === 'mask',
      isPact = kind === 'pact'
    const corona = mesh('halo-' + kind, (b) => {
      const radius = isMask ? 0.29 : isPact ? 0.36 : 0.245
      b.ring(0, 0, 0, radius, 0.006, t, 14, 0, 0, 0, 36)
      for (let i = 0; i < 8; i++) {
        const a = (TAU * i) / 8
        b.rock(
          Math.sin(a) * radius,
          Math.cos(a) * radius,
          0,
          0.019,
          i % 2 ? 0.026 : 0.063,
          0.012,
          gold,
          14,
          0,
          0,
          -a,
        )
      }
    })
    main.add(corona)
    let pending = null,
      release = -1,
      previous = null,
      yaw = 0
    main.userData.tick = (s, f) => {
      const time = s.time ?? f,
        step = previous == null ? 0 : Math.min(0.08, Math.max(0, time - previous))
      previous = time
      let mark = null
      for (const h of s.haz || [])
        if (h.owner === e && (!mark || h.len - h.age < mark.len - mark.age)) mark = h
      let charge = mark ? Math.min(1, mark.age / mark.len) : 0
      if (kind === 'shrine' && s.en?.filter((foe) => foe.hp > 0).length < 8)
        charge = Math.max(0, Math.min(1, 1 - (s.nextWave - time) / 1.35))
      if (pending && mark !== pending && e.hp > 0 && !s.won && pending.age >= pending.len - 0.027)
        release = time
      if (kind === 'shrine' && time >= s.nextWave - 0.02 && charge > 0.95) release = time
      pending = mark
      const after = time - release,
        flash =
          after >= 0 && after < 0.36 ? Math.sin((Math.PI * after) / 0.36) * (1 - after / 0.36) ** 2 * 2.34 : 0
      const hit = Math.sin(Math.min(1, (e.hit || 0) / 0.142) * pi)
      if (isMask) {
        // The pedestal already faces its spawn bearing. Use the local turn
        // alone. Hold the prior heading when the player passes through it.
        const dx = s.p.x - e.x,
          dz = s.p.z - e.z
        const target = mark?.a ?? (dx * dx + dz * dz > 0.09 ? Math.atan2(dx, dz) : e.a + yaw)
        const turn = delta(e.a + yaw, target) * (1 - Math.exp(-16 * step))
        yaw += clamp(turn, -6 * step, 6 * step)
      }
      obj.rotation.set(
        isMask ? -0.32 * charge + 0.41 * flash : hit * 0.091,
        isPact ? f * 0.57 + charge * 0.93 : yaw,
        isMask || isPact ? 0.083 * Math.sin(f * 3.33) + 0.247 * hit : 0.043 * hit,
        'YXZ',
      )
      obj.position.y =
        0.032 +
        (isMask || isPact ? 0.063 * Math.sin(f * 2.84) + 0.186 * charge - 0.129 * flash : -0.023 * charge)
      obj.material.userData.heat.value =
        1.03 + 0.34 * Math.sin(f * 6.44) + charge * 2.45 + flash * 1.74 + hit * 0.886
      corona.visible = charge + flash > 0.009
      if (corona.visible) {
        corona.position.set(0, obj.position.y + (isMask ? 0.54 : isPact ? 0.5 : 0.493 + 0.527 * charge), 0)
        corona.rotation.set(isMask ? 0 : 1.26, yaw + charge * 0.7, (isPact ? -1 : 1) * time * 2.36, 'YXZ')
        corona.scale.setScalar(0.86 + 0.55 * charge + flash * 0.78)
        corona.material.userData.heat.value = 1.22 + 1.6 * charge + flash
      }
    }
  } else if (e.arm) {
    retainer(e, model, main, mesh)
    // Broken sunburst in the room's metal. Its rays follow the shoulders
    // without adding rotations to the head, and open wider at each threshold.
    const crest = mesh('warden-' + e.seat, (b) => {
      const rays = 4 + (e.seat % 5)
      for (const side of [-1, 1]) {
        for (let i = 0; i < rays; i++) {
          const a = side * (0.29 + (i * 1.69) / rays),
            x = Math.sin(a),
            y = Math.cos(a)
          const h = (i % 2 ? 0.059 : 0.108) + (e.seat % 3) * 0.012
          b.rock(x * 0.266, y * 0.266, 0, 0.022, h, 0.021, brass, 13, 0, 0, -a)
          b.rock(x * 0.26, y * 0.26, 0.017, 0.01, h * 0.85, 0.009, t, 14, 0, 0, -a)
        }
      }
      b.ring(0, 0, 0, 0.193, 0.011, gold, 13)
      b.ring(0, 0, 0, 0.214, 0.004, t, 14)
      b.rock(0, 0.23, 0.021, 0.041, 0.101, 0.028, t, 14)
    })
    main.add(crest)
    const dress = main.userData.fit
    main.userData.fit = (pivot, w) => {
      dress?.(pivot, w)
      crest.position.set(0, 0.855 - 0.052 * w, -0.14)
      crest.scale.setScalar(0.92 + 0.095 * e.phase + 0.067 * w)
      crest.material.userData.heat.value = 1.21 + e.phase * 0.38 + w * 1.73
    }
  } else if (e.boss) {
    regents(main, e, mesh, model)
    if (model) main.userData.clasps = fasten(main, e, model, mesh)
    if (model && e.model === 'demon') solarArmor(model, main, mesh)
    else if (model) invest(main, e.model, model, mesh)
  } else if (model && e.kind === 'dead')
    invest(main, 'dead', model, mesh, Number.isInteger(e.id) ? e.id % 3 : 2)
  else if (model) retainer(e, model, main, mesh)
  return main
}
