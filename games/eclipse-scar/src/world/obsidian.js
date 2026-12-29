import { headMount } from './bearing.js'
import * as T from 'three'
import { v, TAU } from './geometry.js'
import { face, jewel, chain } from './steel.js'
import { rng, clamp } from '../game/dungeon.js'
import { faultMap } from './fault.js'
const { cos, sin } = Math
const rock = 0x373145,
  iron = 0x3a3033,
  edge = 0x867471,
  coal = 0x221e29,
  rust = 0xb87b47,
  fire = 0xff500c,
  white = 0xffc85e
const up = v(0, 1, 0)
// Bind-space sampling keeps the molten cracks attached even along a bent knee.
export function vitrify(mat, size = 1, coat = 0) {
  const old = mat.onBeforeCompile,
    key = mat.customProgramCacheKey()
  const u = (mat.userData.kiln = { value: new T.Vector4(0, 1, size, coat) })
  mat.customProgramCacheKey = () => key + '-vitrified'
  mat.onBeforeCompile = (shader) => {
    old.call(mat, shader)
    shader.uniforms.igneous = u
    shader.uniforms.faults = { value: faultMap() }
    shader.vertexShader =
      'varying vec3 fossil;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
  #include <begin_vertex>
  fossil=position;
  `,
      )
    shader.fragmentShader =
      'uniform sampler2D faults;uniform vec4 igneous;varying vec3 fossil;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   vec3 pos=fossil*igneous.z;
   vec2 skin=pos.xy+pos.z*vec2(.632,.723);
   vec4 high=texture2D(faults,skin*3.45+.04);
   vec4 block=texture2D(faults,skin*1.17+high.g*.064);
   float mass=block.g*.73+high.a*.41;
   float pulse=.68+.25*sin(igneous.x*2.34+mass*11.+2.43*block.b)+.08*sin(igneous.x*11.37);
   float power=igneous.y;
   float seam=(1.-smoothstep(.007,.042+power*.023,block.r));
   float flour=1.-smoothstep(.0,.078,high.r);
   float temp=(seam*1.26+flour*.66)*(.21+mass)*smoothstep(.42-.048*power,.739,mass);
   temp+=step(.79,high.b)*max(.0,(mass-.701)*2.71)+max(0.,power-1.42)*.063;
   vec3 vein=mix(vec3(4.68,.323,.014),vec3(6.47,2.36,.223),smoothstep(.52,1.59,temp*power*pulse));
   vec3 cool=vec3(.33,.39,.55);
   float iron=igneous.w;
   float bright=smoothstep(.097,.55,dot(diffuseColor.rgb,vec3(.51,.39,.10)));
   float rimAsh=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
   vec3 soot=outgoingLight*mix(cool,cool+.38,iron)*(.275+.48*high.b+.172*bright+iron*.33);
   soot+=vec3(.029,.032,.057)*block.b*(.2+high.g)+rimAsh*vec3(.113,.082,.069);
   outgoingLight=soot+(vein*temp*pulse*.81+vec3(.206,.038,.002)*mass*mass*mass)*power;
   #include <opaque_fragment>`,
      )
  }
  return mat
}
// Chipped layers with independent ridge and recess normals.
function splinter(b, v0, v1, r, depth, j, heat = true) {
  const axis = v1.clone().sub(v0).normalize(),
    n = v(0.08, -0.046, 1)
  const x = axis.clone().cross(n).normalize(),
    z = axis.clone().cross(x).normalize()
  const rand = rng(367 + j * 119)
  const band = (pct, width, tilt) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = ((k + 0.38) * TAU) / 6 + tilt,
        w = width * (0.83 + 0.37 * rand())
      return v0
        .clone()
        .lerp(v1, pct + (rand() - 0.5) * 0.146)
        .addScaledVector(x, r * w * cos(a))
        .addScaledVector(z, depth * w * sin(a))
    })
  const core = band(0.09, 0.82, 0.2),
    rim = band(0.478, 1, 0.04),
    tip = band(0.72, 0.506, -0.188)
  for (let i = 0; i < 6; i++) {
    const k = (i + 1) % 6
    for (const [a, c] of [
      [core, rim],
      [rim, tip],
    ]) {
      face(b, [a[k], c[k], a[i]], i % 2 ? iron : rock, 18)
      face(b, [a[i], c[k], c[i]], k % 3 ? rock : edge, 18)
    }
    face(b, [tip[i], tip[k], v1], i % 2 ? coal : edge, 18)
    face(b, [core[k], core[i], v0], coal, 18)
  }
  if (heat)
    for (let k of [0, 2, 4]) {
      b.rod(rim[k], tip[k], 0.0028, fire, 19, 0.0011, 4)
      if (j % 3 === 0) b.rod(core[k], rim[k], 0.003, 0xff983a, 14, 0.0015, 4)
    }
}
function mantle(b, f) {
  const p = (x, y, z) => v(x * f, y, z)
  b.ell(0, -0.017, 0.012, 0.115, 0.112, 0.115, iron, 18, 0, 0, -0.13 * f, 10)
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      x = 0.054 * cos(a),
      z = 0.036 + 0.082 * sin(a)
    splinter(
      b,
      p(x, -0.094, z * 0.53),
      p(0.118 + x * 1.61, 0.119 + 0.068 * cos(a + 0.34) + 0.112 * (i % 3 === 0), z),
      0.067,
      0.044,
      i + 14,
    )
  }
  for (let i = 0; i < 2; i++) {
    const R = 0.126 - i * 0.014,
      y = -0.068 + i * 0.028
    b.ring(0, y, 0, R, 0.007, rust, 13, 1.55, 0, 0.07 * f, 12)
    for (let j = 0; j < 9; j++) {
      const a = (j * TAU) / 9
      b.rock(R * sin(a), y, R * cos(a), 0.009, 0.015, 0.009, white, 14)
    }
  }
}
function helm(b) {
  b.ell(0, 0.021, 0.027, 0.076, 0.088, 0.078, rock, 18, 0.18, 0.11, 0, 12)
  b.ell(0, 0.034, 0.093, 0.064, 0.061, 0.03, coal, 18, 0, 0, 0, 12)
  for (const s of [-1, 1]) {
    const p = (x, y, z) => v(x * s, y, z)
    splinter(b, p(0.021, -0.004, 0.033), p(0.104, 0.133, -0.044), 0.029, 0.063, 22)
    splinter(b, p(0.041, -0.036, 0.079), p(0.069, 0.077, 0.105), 0.027, 0.018, 12)
    const pts = [
      p(0.05, 0.043, 0.034),
      p(0.089, 0.067, 0.029),
      p(0.133, 0.119, 0.044),
      p(0.119, 0.197, 0.092),
      p(0.076, 0.244, 0.1),
    ]
    for (let k = 0; k < 4; k++) {
      const r = 0.034 - k * 0.0081
      b.rod(pts[k], pts[k + 1], r, k === 0 ? rust : iron, 13, r - 0.0075, 9)
      b.rod(
        pts[k].clone().add(v(0, 0, r)),
        pts[k + 1].clone().add(v(0, 0, r - 0.008)),
        0.004,
        fire,
        19,
        0.0032,
        4,
      )
    }
    b.rod(p(0.007, 0.014, 0.123), p(0.049, 0.036, 0.115), 0.009, white, 19, 0.0026, 5)
    for (let j = 0; j < 3; j++) {
      const x = 0.013 + j * 0.012,
        h = 0.052 - 0.016 * j
      b.rod(p(x, 0.004, 0.109), p(x * 0.76, -h, 0.112), 0.0067, rust, 13, 0.0035, 6)
    }
  }
  b.rock(0, 0.054, 0.108, 0.016, 0.066, 0.013, rust, 13, -0.12)
  jewel(b, 0, 0.057, 0.121, 0.008, 0.033, white)
}
function ribs(b) {
  b.ell(0, -0.025, 0, 0.131, 0.169, 0.109, iron, 18, 0.02, 0, 0, 10)
  for (let s of [-1, 1]) {
    const p = (x, y, z) => v(x * s, y, z)
    for (let j = 0; j < 6; j++) {
      const r = 0.146 - 0.009 * j,
        y = 0.061 - j * 0.034
      splinter(b, p(0.005, y - 0.066, 0.097), p(r * 1.12, y + 0.037, 0.007), 0.032, 0.061, 90 + j)
      b.curve(
        [
          p(0.007, y - 0.049, 0.126),
          p(0.056, y - 0.017, 0.117),
          p(0.095, y, 0.084),
          p(0.113, y - 0.012, 0.057),
        ],
        j % 2 ? 0.006 : 0.003,
        j % 2 ? rust : fire,
        j % 2 ? 13 : 19,
        7,
        4,
      )
    }
    chain(b, p(0.088, 0.041, 0.057), p(0.072, -0.174, 0.057), 7, 0.018, rust)
  }
  b.ring(0, 0.003, 0.126, 0.056, 0.008, rust, 13, 0, 0, 0, 15)
  b.ell(0, 0.003, 0.121, 0.048, 0.055, 0.021, fire, 19, 0, 0, 0, 12)
  b.ring(0, 0.003, 0.137, 0.035, 0.007, white, 14, 0, 0, 0, 17)
  b.ell(0, 0.001, 0.143, 0.028, 0.031, 0.006, coal, 18, 0, 0, 0, 13)
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9
    b.rock(0.061 * sin(a), 0.064 * cos(a), 0.127, 0.009, 0.026, 0.01, rust, 13, 0, 0, -a)
  }
}
function gauntlets(b) {
  b.cyl(0, 0, 0, 0.051, 0.079, 0.142, iron, 18, 8)
  for (let j = 0; j < 8; j++) {
    const f = (j * TAU) / 8
    splinter(
      b,
      v(0.037 * sin(f), -0.081, 0.037 * cos(f)),
      v(0.076 * sin(f), 0.109 + 0.017 * sin(f * 3), 0.076 * cos(f)),
      0.039,
      0.034,
      j + 6,
    )
  }
  b.cyl(0, -0.058, 0, 0.067, 0.068, 0.018, rust, 13, 10)
  b.cyl(0, -0.048, 0, 0.071, 0.071, 0.005, fire, 19, 10)
}

export function solarArmor(model, g, mesh) {
  const bone = (k) => model.getObjectByName('mixamorig' + k)
  const arms = [],
    bound = [],
    a = v(),
    b = v(),
    c = v(),
    normal = v(),
    xAxis = v(),
    orient = new T.Matrix4()
  const add = (name, make) => {
    const part = mesh('seal/' + name, make)
    vitrify(part.material, 1, 1)
    g.add(part)
    bound.push(part)
    return part
  }
  const cuirass = add('ribs', ribs),
    head = add('horn', helm)
  const spine = bone('Spine1'),
    collar = bone('Neck'),
    skull = bone('Head')
  const follow = headMount(skull, head, 0.019, 0.007)
  for (const f of [-1, 1]) {
    const k = f > 0 ? 'Left' : 'Right'
    const shell = add('mantle' + f, (b) => mantle(b, f)),
      fist = add('fist', gauntlets)
    arms.push({ f, shell, fist, arm: bone(k + 'Arm'), elbow: bone(k + 'ForeArm'), wrist: bone(k + 'Hand') })
  }
  const local = (node, p) => g.worldToLocal(node.getWorldPosition(p))
  g.userData.fit = (pivot, w) => {
    const p = g.userData.forge || 1,
      t = g.userData.clock || 0
    g.updateWorldMatrix(true, false)
    local(spine, a)
    local(collar, b)
    cuirass.position.copy(a).lerp(b, 0.36)
    b.sub(a).normalize()
    local(arms[1].arm, a)
    local(arms[0].arm, c).sub(a)
    normal.crossVectors(c, b).normalize()
    xAxis.crossVectors(b, normal).normalize()
    cuirass.quaternion.setFromRotationMatrix(orient.makeBasis(xAxis, b, normal))
    cuirass.rotateX(-0.035)
    local(skull, head.position)
    follow(g)
    head.rotateX(-0.082)
    for (const { f, shell, fist, arm, elbow, wrist } of arms) {
      local(arm, shell.position)
      shell.position.addScaledVector(xAxis, 0.043 * f)
      shell.quaternion.copy(cuirass.quaternion)
      shell.rotateZ(-f * (0.137 + 0.19 * w + 0.103 * (p - 1)))
      local(elbow, b)
      local(wrist, c)
      fist.position.copy(c).lerp(b, 0.56)
      b.sub(c)
      fist.scale.y = clamp(b.length() / 0.173, 0.72, 1.32)
      fist.quaternion.setFromUnitVectors(up, b.normalize())
    }
    for (const part of bound) {
      part.material.userData.kiln.value.x = t
      part.material.userData.kiln.value.y = 0.764 + p * 0.375 + w * 0.412
      part.material.userData.heat.value = 0.73 + 0.22 * w
    }
  }
}
