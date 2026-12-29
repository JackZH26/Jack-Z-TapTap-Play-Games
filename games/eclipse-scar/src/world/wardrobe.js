// Fittings live in the same space as the skinned body. Everything is measured in
// fractions of the height of the actor, independent of the camera and the room.
import * as T from 'three'
import { v, brass, gold, dark, TAU, destroy } from './geometry.js'
import { face, jewel, chain } from './steel.js'
import { mesh } from './regalia.js'
import { colors, relics } from '../game/relics.js'
import { grade, gradeColor } from '../game/arsenal.js'
const trim = 0xf3d8a3,
  mirror = 0xb7c8d0,
  iron = 0x413846,
  ruby = 0x831420,
  ink = 0x1b1620,
  enamel = 0xffeaca,
  h = Math.PI / 2,
  axis = v(),
  vertical = v(),
  forward = v(),
  a = v(),
  c = v(),
  u = v(),
  d = v(),
  frame = new T.Matrix4()
function setFrame(o, y, z) {
  // Construct a right-handed frame even while a limb is folded.
  vertical.copy(y).normalize()
  axis.crossVectors(vertical, z)
  if (axis.lengthSq() < 1e-8) return
  axis.normalize()
  forward.crossVectors(axis, vertical).normalize()
  o.quaternion.setFromRotationMatrix(frame.makeBasis(axis, vertical, forward))
}
function color(o, item) {
  const m = o.material,
    base = m.onBeforeCompile,
    i = grade(item)
  const stone = new T.Color(colors[relics[item.id]?.house ?? item.rune]).multiplyScalar(0.82)
  const border = new T.Color(gradeColor[i]).multiplyScalar(0.91)
  m.customProgramCacheKey = () => 'relic-plate-2'
  m.onBeforeCompile = (s) => {
    base(s)
    s.uniforms.stoneColor = { value: stone }
    s.uniforms.borderColor = { value: border }
    s.fragmentShader =
      'uniform vec3 stoneColor;uniform vec3 borderColor;\n' +
      s.fragmentShader
        .replace(
          'float enamel=inlay+glass+flare;',
          `
    float enamel=inlay+glass+flare;
    vec3 dyed=mix(.92*pow(stoneColor,vec3(1.69)),pow(borderColor,vec3(1.75)),glass);
    diffuseColor.rgb*=mix(vec3(1.),dyed,enamel);
    diffuseColor.rgb*=mix(vec3(1.),borderColor,.26*cutting);
    vec2 relief=vec2(space.x+space.z*.35,space.y-.186*space.z);
    float hammer=texture2D(grit,relief*6.).g;
    float dent=smoothstep(.025,.35,hammer);
    float grain=.94+.06*cos(2166.*relief.y+7.1*cos(relief.x*324.));
    diffuseColor.rgb*=mix(grain*(.61+dent*.69),1.,enamel);
    roughnessFactor+=.14*(1.-dent)*(1.-enamel);`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    vec3 N=normalize(normal);
    float frost=step(.4,enamel);
    float cut=pow(abs(dot(ref,normalize(vec3(.22,.86,.43)))),5.);
    float heart=pow(1.-abs(dot(N,V)),1.47);
    vec3 under=pow(max(dyed,vec3(.014)),vec3(2.13));
    float lock=.775+.22*cos(297.*relief.x-533.*relief.y+2.41*ref.x);
    vec3 gem=(.25+.48*lock+cut*1.03+heart*.325)*outgoingLight+
      (.77+heart*.16)*under*enkindle+vec3(1.,.92,.83)*(spec+lines*.47);
    outgoingLight=mix(outgoingLight,gem*.76,frost);
    #include <opaque_fragment>`,
        )
  }
}
function setting(b, x, y, z, r, size = r) {
  b.rock(x, y, z, r * 1.4, size * 1.4, r * 0.77, brass, 13)
  b.rock(x, y, z + 0.002, r * 1.2, size * 1.23, r * 0.66, ink, 18)
  jewel(b, x, y, z + r * 0.69, r, size, enamel, 6, r * 0.56)
}
// Reliquary, with a counterweight and double drop chain.
function girdle(b, n) {
  b.cyl(0, 0.006, 0, 0.082, 0.075, 0.027, ink, 17, 16)
  for (let f of [-1, 1]) {
    b.ring(0, 0.005 + f * 0.012, 0, 0.079, 0.0022, brass, 13, h, 0, 0, 20)
    chain(b, v(f * 0.083, 0.017, 0.016), v(f * 0.053, -0.007, 0.075), 5, 0.0076)
    chain(b, v(f * 0.053, -0.007, 0.075), v(0, 0.005, 0.092), 4, 0.0076)
    b.ring(f * 0.055, -0.006, 0.074, 0.011, 0.0023, trim, 15, 0, f * 0.51, 0, 9)
  }
  b.rock(0, 0.002, 0.084, 0.034, 0.03, 0.016, gold, 13)
  b.ring(0, 0.002, 0.098, 0.023, 0.0037, mirror, 15, 0, 0, 0, 18)
  b.ring(0, 0.002, 0.1, 0.019, 0.0019, trim, 16, 0, 0, 0, 16)
  setting(b, 0, 0.002, 0.101, 0.012, 0.018)
  for (let k = -n; k <= n; k++) {
    const x = k * 0.015,
      z = 0.097 - Math.abs(k) * 0.004,
      y = -0.088 + 0.018 * Math.abs(k)
    chain(b, v(x, -0.012, z), v(x, y + 0.017, z), 4, 0.0051)
    b.rock(x, y, z, 0.009, 0.026, 0.008, gold, 13)
    b.rock(x, y + 0.004, z + 0.003, 0.006, 0.017, 0.007, k ? mirror : enamel, k ? 15 : 16)
  }
}
function mask(b, n) {
  // A funerary half-mask fastened along the temples. Vertical rays in the nasal
  // and radial lames under the cheekbones leave the eye line uncovered.
  for (let f of [-1, 1]) {
    const at = (p, y, z) => v(f * p, y, z)
    const profile = (j, k) => {
      const w = j / 9,
        s = Math.sin(w * 1.38),
        c = Math.cos(w * 1.38)
      const low = -0.029 + 0.018 * w + 0.014 * w * w,
        top = 0.017 - 0.011 * Math.sin(w * 4) + 0.021 * w * w
      return at(
        0.0615 * s * (0.65 + 0.35 * k),
        low + (top - low) * k,
        0.066 * c * (0.939 + 0.061 * k) + 0.005 * Math.pow(1 - w, 5) + 0.003 * Math.sin(k * Math.PI),
      )
    }
    const edge = [],
      end = [],
      line = []
    for (let j = 0; j < 9; j++) {
      const A = profile(j, 0),
        B = profile(j + 1, 0),
        C = profile(j + 1, 0.63),
        D = profile(j, 0.63),
        E = profile(j, 1),
        F = profile(j + 1, 1)
      face(b, [A, B, C, D], j % 2 ? 0x624333 : 0x443333, 13)
      face(b, [C, D, E, F], j % 2 ? 0x4a4653 : 0x585563, 15)
      if (j < 6) {
        const J = profile(j + 0.35, 0.13),
          K = profile(j + 0.35, 0.76),
          M = profile(j + 0.35, 0.88)
        b.rod(J, K, 0.0016, ink, 18, 0.0022, 5)
        b.rod(A, D, 0.00072, trim, 13, 0.00135, 5)
        b.rock(M.x, M.y, M.z, 0.0012, 0.0022, 0.0015, enamel, 16)
      }
      edge.push(E)
      end.push(A)
      line.push(D)
      if (j === 8) {
        edge.push(F)
        end.push(B)
        line.push(C)
      }
    }
    b.curve(edge, 0.0016, trim, 13, 13, 5)
    b.curve(end, 0.0017, brass, 13, 12, 5)
    b.curve(line, 0.0011, gold, 13, 12, 5)
    const brow = [
      at(0, 0.042, 0.057),
      at(0.015, 0.037, 0.058),
      at(0.038, 0.046, 0.052),
      at(0.058, 0.061, 0.029),
    ]
    const upper = [
      at(0, 0.053, 0.057),
      at(0.014, 0.045, 0.057),
      at(0.036, 0.051, 0.054),
      at(0.054, 0.077, 0.029),
    ]
    for (let j = 0; j < 3; j++) face(b, [brow[j], upper[j], upper[j + 1], brow[j + 1]], brass, 13)
    b.curve(upper, 0.00153, gold, 13, 11, 5)
    b.curve(brow, 0.00141, mirror, 15, 11, 5)
    const ear = at(0.061, 0.034, 0.017),
      temple = at(0.061, 0.058, 0.017)
    b.rod(ear, temple, 0.0058, brass, 13, 0.0044)
    b.rod(ear, at(0.048, 0.034, 0.043), 0.0061, gold, 13, 0.0024)
    b.rod(at(0.049, 0.013, 0.041), at(0.057, 0.054, 0.034), 0.002, trim, 15, 0.0023)
    b.ring(f * 0.061, 0.039, 0.019, 0.011, 0.0021, gold, 13, 0, h, 0, 12)
    b.rock(f * 0.063, 0.039, 0.019, 0.0039, 0.006, 0.0055, enamel, 14)
    for (let k = 0; k <= n + 1; k++) {
      const p = at(0.057, 0.044 - k * 0.006, 0.021 - 0.007 * k),
        m = at(0.068 + k * 0.001, 0.057 - k * 0.004, 0.003 - 0.01 * k)
      const tip = at(0.073 + 0.003 * k, 0.098 + 0.01 * n - 0.016 * k, -0.017 - 0.02 * k)
      const crest = at(0.077 + 0.004 * k, 0.065 - 0.007 * k, 0.005 - 0.008 * k)
      face(b, [p, m, tip], k % 2 ? brass : iron, 13)
      face(b, [p, crest, tip, m], k % 2 ? mirror : trim, 15)
      b.curve([p, m, tip], 0.00141, trim, k === 2 ? 16 : 13, 8, 4)
    }
  }
  b.rod(v(0, -0.019, 0.068), v(0, 0.049, 0.061), 0.0018, brass, 13, 0.005)
  b.rod(v(0, 0.017, 0.071), v(0, 0.039, 0.064), 0.0037, mirror, 15, 0.0017)
  setting(b, 0, 0.047, 0.063, 0.0055 + n * 0.0013, 0.011 + n * 0.002)
}
function plate(b, n) {
  const core = v(0, 0.016, 0.082),
    sternum = v(0, -0.098, 0.07)
  for (let f of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const y = 0.016 - 0.027 * k,
        r = 0.092 - 0.009 * k,
        z = 0.063 + 0.002 * k
      const peak = v(f * r, y + 0.031, 0.011),
        elbow = v(f * r * 0.76, y + 0.015, z - 0.015),
        toe = v(0, y - 0.018, z + 0.014),
        low = v(0, y - 0.05, z + 0.004),
        inner = v(f * r * 0.9, y - 0.02, 0.017),
        joint = v(f * r * 0.65, y - 0.028, z - 0.009)
      face(b, [peak, elbow, joint, inner], k % 2 ? ruby : iron)
      face(b, [elbow, toe, low, joint], k % 2 ? iron : ruby)
      b.rod(peak, elbow, 0.004, gold, 13, 0.0048)
      b.rod(elbow, toe, 0.0048, k ? mirror : gold, 15, 0.0027)
      if (k < n + 1) b.rod(elbow, joint, 0.0016, trim, 16, 0.0018, 5)
    }
    b.rod(core, v(f * 0.068, 0.051, 0.036), 0.01, brass, 13, 0.006)
    b.rod(sternum, core, 0.0019, trim, 15, 0.006)
  }
  b.ring(0, 0, 0.087, 0.026, 0.004, gold, 13)
  setting(b, 0, 0, 0.09, 0.016, 0.025)
}
function shoulder(b, n, f) {
  for (let k = 0; k < 3; k++) {
    const y = 0.022 - k * 0.024,
      x = f * (0.019 + 0.014 * k),
      r = 0.061 - k * 0.006
    b.ell(x, y, 0, r, 0.038, r * 0.967, k % 2 ? iron : ruby, 13, 0, 0, -f * 0.45, 9)
    b.ring(x, y - 0.006, 0, r * 0.959, 0.00245, k ? brass : trim, 15, h, 0, -f * 0.45, 12)
    b.rock(x, y + 0.004, 0.056 - k * 0.007, 0.009, 0.013, 0.006, k ? gold : enamel, k ? 13 : 16)
    for (let j = 0; j < 7; j++) {
      const t = (j * 0.099 + 0.08) * Math.PI
      b.rock(
        x + f * (r * 0.97 * Math.sin(t)),
        y + 0.003 - f * 0.019 * Math.sin(t) * f,
        r * 0.963 * Math.cos(t),
        0.003,
        0.004,
        0.003,
        trim,
        13,
      )
    }
  }
  for (let k = 0; k <= n; k++) {
    const p = v(f * (0.041 - k * 0.011), 0.033, 0.027 - k * 0.027)
    const end = v(f * (0.084 - 0.017 * k + 0.007 * n), 0.058 + 0.019 * n - 0.011 * k, -0.029 - 0.02 * k)
    const mid = p.clone().lerp(end, 0.54)
    mid.y -= 0.005
    mid.x += f * 0.006
    b.rod(p, mid, 0.019, brass, 13, 0.011, 7)
    b.rod(mid, end, 0.011, mirror, 15, 0.0003, 7)
    b.rod(p, end, 0.002, trim, 16, 0.0001, 6)
    b.rod(p, v(f * 0.047, 0.054, -0.021 * k), 0.011, gold, 13, 0.009)
  }
}

function boot(b, n) {
  b.lathe(
    0,
    0,
    0,
    [
      [0.03, -0.081],
      [0.03, -0.021],
      [0.043, 0.039],
      [0.043, 0.077],
      [0.032, 0.092],
    ],
    iron,
    13,
    11,
  )
  for (const [y, r] of [
    [-0.076, 0.032],
    [-0.037, 0.032],
    [0.055, 0.045],
    [0.076, 0.047],
  ])
    b.cyl(0, y, 0, r, r * 0.99, 0.008, gold, 13)
  for (let f of [-1, 1]) {
    const mid = v(0, 0.03, 0.048),
      tip = v(0, 0.134, 0.062),
      heel = v(0, -0.083, 0.034),
      p = v(f * 0.036, 0.068, 0.022),
      q = v(f * 0.027, 0.01, 0.022)
    face(b, [tip, p, mid], mirror, 15)
    face(b, [mid, p, q, heel], ruby, 13)
    b.rod(tip, p, 0.0016, brass, 13, 0.005)
    b.rod(heel, p, 0.0032, gold, 13, 0.002)
    if (n) b.rod(heel, tip, 0.0019, trim, 16, 0.0009)
    if (n > 1) b.rod(p, v(f * 0.064, 0.107, 0.019), 0.011, mirror, 15, 0.0002)
  }
  setting(b, 0, 0.067, 0.058, 0.011, 0.023)
}
function signet(b, n) {
  for (let k = -1; k <= 1; k++) {
    b.cyl(0, k * 0.011, 0, 0.03 + k * 0.003, 0.032 + k * 0.003, 0.009, k ? gold : ruby, 13)
    b.ring(0, k * 0.011, 0, 0.03 + k * 0.003, 0.0023, trim, k ? 15 : 16, h, 0, 0, 14)
  }
  for (let f of [-1, 1]) {
    for (let k = 0; k <= n; k++)
      b.rod(
        v(0.024, 0.01, 0.018 * f),
        v(0.048 - k * 0.011, 0.038 + k * 0.01, 0.015 * f),
        0.006,
        k ? gold : mirror,
        15,
        0.0002,
        5,
      )
    b.rock(-0.028, 0.001, f * 0.011, 0.007, 0.01, 0.007, enamel, 16)
  }
  b.ring(0.031, 0.004, 0, 0.016, 0.0045, trim, 13, 0, h, 0, 12)
  b.rock(0.035, 0.004, 0, 0.013, 0.014, 0.013, enamel, 14)
}
// The ring and its matching cuff are separate. Pose the ring from the hand's
// middle ray, including the procedural fist curl used by two-handed weapons.
function finger(b, n) {
  b.cyl(0, 0, 0, 0.0094, 0.0094, 0.007, brass, 13, 16)
  for (let f of [-1, 1]) {
    b.ring(0, f * 0.00345, 0, 0.00956, 0.0011, trim, 15, h, 0, 0, 16)
    for (let i = 0; i < n + 1; i++)
      b.rock(0.009 + 0.0005 * i, 0, f * (0.006 + 0.002 * i), 0.0035, 0.004, 0.002, trim, 13)
  }
  b.ring(0.01, 0, 0, 0.006, 0.0015, gold, 13, 0, h, 0, 12)
  b.rock(0.0123, 0, 0, 0.0046, 0.0068, 0.0054, enamel, 16)
  for (const y of [-1, 1]) b.rock(0.012, 0.006 * y, 0, 0.002, 0.003, 0.0022, trim, 15)
}
function seal(b, n) {
  for (const f of [-1, 1]) {
    b.rod(v(f * 0.058, 0.025, 0.093), v(f * 0.126, 0.035, 0.149), 0.009, brass, 13, 0.004)
    b.rod(v(f * 0.126, 0.035, 0.149), v(0, 0, 0.196), 0.006, gold, 13, 0.011)
  }
  b.ring(0, 0, 0.194, 0.086, 0.0045, gold, 13, 0, 0, 0, 26)
  b.ring(0, 0, 0.194, 0.066, 0.0034, trim, 16, 0, 0, 0, 26)
  b.ring(0, 0, 0.192, 0.049, 0.0037, ink, 18, 0, 0, 0, 23)
  for (let i = 0; i < 16; i++) {
    const t = (i * TAU) / 16,
      s = Math.sin(t),
      c = Math.cos(t)
    const p = (r) => v(s * r, c * r * (c > 0 ? 0.916 : 1.16), 0.197)
    const j = 0.109 + (i % 4 === 0 ? 0.019 * n : i % 2 ? -0.029 : 0.01)
    b.rod(p(0.047), p(j), i % 2 ? 0.003 : 0.009, i % 2 ? trim : mirror, 15, 0.00036, 6)
    if (!(i % 4)) b.rock(s * 0.086, c * 0.086, 0.198, 0.008, 0.01, 0.006, enamel, 16)
  }
  setting(b, 0, 0, 0.199, 0.021, 0.043)
}
const pieces = [
  ['urgency', girdle],
  ['visor', mask],
  ['plate', plate],
  ['greaves', boot],
  ['band', signet],
  ['seal', seal],
]
export function wearable(model, pivot, grip) {
  const joint = (k) => model.getObjectByName('mixamorig' + k) || model.getObjectByName(k)
  const hip = joint('Hips'),
    spine = joint('Spine'),
    top = joint('Spine2'),
    neck = joint('Neck'),
    skull = joint('Head'),
    hair = joint('HeadTop_End'),
    nose = joint('headfront')
  const limbs = ['Right', 'Left'].map((k) =>
    ['Arm', 'ForeArm', 'Hand', 'HandMiddle4', 'UpLeg', 'Leg', 'Foot', 'ToeBase'].map((n) => joint(k + n)),
  )
  const active = Array(6).fill(null),
    ids = Array(6).fill(-1)
  function replace(slot, item) {
    const id = item ? item.id * 1000 + grade(item) * 10 + item.temper : -1
    if (ids[slot] === id) return
    ids[slot] = id
    if (active[slot]) for (const m of active[slot]) destroy(m)
    active[slot] = null
    if (!item) return
    const gradeIndex = grade(item),
      n = gradeIndex >= 4 ? 2 : gradeIndex >= 2 ? 1 : 0
    const out = (active[slot] = [])
    function add(label, make, f = 0) {
      const part = mesh('wear-' + label + '-' + n + '-' + f, (b) => make(b, n, f))
      part.name = 'relic-' + slot + '-' + label
      part.renderOrder = 21
      part.userData.power = 0.31 + 0.178 * gradeIndex + 0.066 * item.temper
      color(part, item)
      out.push(part)
      pivot.add(part)
    }
    add(...pieces[slot])
    if (slot === 2) {
      add('shell', shoulder, -1)
      add('shell', shoulder, 1)
    }
    if (slot === 3) add(...pieces[slot])
    if (slot === 4) add('finger', finger)
  }
  const local = (n, p) => pivot.worldToLocal(n.getWorldPosition(p))
  const span = (l, r, p) => local(l, p).sub(local(r, d))
  const chestAxis = v(),
    chestUp = v(),
    chestFront = v()
  return function fit(kit, t = 0, w = 0) {
    if (!kit) return
    for (let k = 0; k < 6; k++) replace(k, kit[k])
    if (!active.some(Boolean)) return
    pivot.updateWorldMatrix(true, false)
    span(limbs[1][0], limbs[0][0], chestAxis)
    span(neck, spine, chestUp)
    chestFront.crossVectors(chestAxis, chestUp).normalize()
    for (let k = 0; k < active.length; k++) {
      const parts = active[k]
      if (!parts) continue
      const main = parts[0],
        p = main.position
      if (k === 0) {
        local(hip, p)
        span(limbs[1][4], limbs[0][4], a)
        span(spine, hip, u)
        c.crossVectors(a, u)
        setFrame(main, u, c)
        main.rotateX(-0.045 + 0.04 * Math.sin(3 * t))
      } else if (k === 1) {
        local(skull, p)
        local(hair, u).sub(p)
        local(nose, c).sub(p)
        setFrame(main, u, c)
        main.rotateX(-0.148)
        main.translateY(0.027)
        main.translateZ(0.004)
        main.scale.set(0.888, 0.88, 0.962)
      } else if (k === 2) {
        local(top, p)
        p.y -= 0.023
        setFrame(main, chestUp, chestFront)
        for (let j = 0; j < 2; j++) {
          const m = parts[j + 1],
            arm = limbs[j]
          local(arm[0], m.position)
          span(arm[0], arm[1], u).normalize().multiplyScalar(0.37).add(a.copy(chestUp).normalize())
          setFrame(m, u, chestFront)
        }
      } else if (k === 3) {
        for (let j = 0; j < 2; j++) {
          const m = parts[j],
            leg = limbs[j]
          local(leg[6], a)
          local(leg[5], u)
          local(leg[7], c).sub(a)
          m.position.copy(a).lerp(u, 0.522)
          u.sub(a)
          m.scale.y = u.length() / 0.241
          setFrame(m, u, c)
        }
      } else if (k === 4) {
        const arm = limbs[1]
        local(arm[2], p)
        local(arm[1], u).sub(p)
        p.addScaledVector(u, 0.176)
        setFrame(main, u, chestFront)
        const ring = parts[1],
          fist = grip.value
        local(arm[2], a)
        local(arm[3], u).sub(a)
        const len = u.length()
        pivot
          .worldToLocal(arm[2].localToWorld(c.set(-0.01, 0, 0)))
          .sub(a)
          .normalize()
        ring.position
          .copy(a)
          .addScaledVector(u, 0.727 - 0.152 * fist)
          .addScaledVector(c, len * (0.047 - 0.017 * fist))
        setFrame(ring, u, c)
        ring.rotateY(-h)
        ring.scale.setScalar(((1 - 0.144 * fist) * len) / 0.07828)
      } else {
        local(top, p)
        p.addScaledVector(chestUp, 0.045)
        c.copy(chestFront).negate()
        setFrame(main, chestUp, c)
        main.rotateZ(0.031 * Math.sin(t * 2.103))
      }
      for (const m of parts)
        m.material.userData.heat.value = m.userData.power * (1 + 0.086 * Math.sin(t * 2.892) + w * 0.53)
    }
  }
}
