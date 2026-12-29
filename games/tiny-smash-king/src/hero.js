import * as T from 'three'
import { cape } from './cape.js'
import { royalGear } from './regalia.js'
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'
import { wOutline } from './view.js'
import { clamp } from './structure.js'
import { angleAt, spinDuration, flight, sat } from './skills.js'
const { sin, cos, PI } = Math
const V = (...v) => new T.Vector3(...v)
const white = 0xfff6eb,
  lip = 0x41211f,
  green = 0xc7ed03,
  boot = 0xfef0df,
  skin = 0xffcb80,
  sole = 0x83d6b7,
  lemon = 0xffbc03
const unitY = V(0, 1, 0)
const ease = (t) => t * t * (3 - 2 * t)
const materials = new Map()
function material(color) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshPhongMaterial({
        color,
        specular: color === green || color === lemon ? 0xaa9461 : 0x583b2a,
        shininess: 42,
      }),
    )
  return materials.get(color)
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
function mesh(p, geo, c, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, material(c))
  p.add(m)
  m.position.set(x, y, z)
  return m
}
const sphere = new T.SphereGeometry(1, 24, 18)
function ball(p, c, x, y, z, r, h = r, d = r) {
  const m = mesh(p, sphere, c, x, y, z)
  m.scale.set(r, h, d)
  return m
}
function tube(p, c, r, points) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points.map((a) => V(...a))), 16, r, 8, false), c)
}
function cylinder(p, c, r, h, x, y, z, top = r) {
  return mesh(p, new T.CylinderGeometry(top, r, h, 32), c, x, y, z)
}
function armLink(p, from, to) {
  const m = cylinder(p, skin, 0.067, 1, 0, 0, 0, 0.079)
  return () => {
    const v = to.clone().sub(from)
    m.scale.y = v.length()
    m.position.copy(from).lerp(to, 0.5)
    m.quaternion.setFromUnitVectors(unitY, v.normalize())
  }
}
function star(p, x, y, z, r, angle) {
  const shape = new T.Shape()
  shape.moveTo(0, r)
  shape.quadraticCurveTo(0.12 * r, 0.1 * r, 0.78 * r, 0)
  shape.quadraticCurveTo(0.13 * r, -0.1 * r, 0, -r)
  shape.quadraticCurveTo(-0.13 * r, -0.1 * r, -0.78 * r, 0)
  shape.quadraticCurveTo(-0.13 * r, 0.1 * r, 0, r)
  const m = mesh(
    p,
    new T.ExtrudeGeometry(shape, { depth: 0.009, bevelThickness: 0.007, bevelSize: 0.007, bevelSegments: 3 }),
    white,
    x,
    y,
    z,
  )
  m.rotation.y = angle
}
function originalHammer(p) {
  // Handle origin is the centre of the glove, +Y points to the head.
  const grip = group(p)
  // Centreline enters a flared ferrule, on the hoop and halfway between
  // the two striking faces. No independent transforms on the barrel.
  grip.name = 'Mallet'
  const shaft = cylinder(grip, lemon, 0.075, 0.921, 0, 0.135, 0, 0.092)
  shaft.name = 'Handle'
  ball(grip, lemon, 0, -0.315, 0, 0.124, 0.1, 0.124)
  for (let i = 0; i < 2; i++) {
    const m = cylinder(grip, sole, 0.083, 0.055, 0, -0.165, 0)
    m.rotation.z = i === 0 ? 0.51 : -0.51
  }
  const socket = cylinder(grip, sole, 0.126, 0.117, 0, 0.548, 0, 0.143)
  socket.name = 'Socket'
  mesh(grip, new T.TorusGeometry(0.117, 0.012, 10, 36), 0xa4e6bd, 0, 0.495, 0).rotation.x = PI / 2
  const head = group(grip, 0, 1, 0)
  head.name = 'Barrel'
  function barrel(r, len, off, c) {
    const b = cylinder(head, c, r, len, 0, 0, off)
    b.rotation.x = PI / 2
  }
  barrel(0.396, 1.04, 0, lemon)
  barrel(0.418, 0.222, 0, sole)
  for (const side of [-1, 1]) {
    barrel(0.406, 0.049, side * 0.507, 0xffad00)
    barrel(0.365, 0.061, side * 0.541, 0xffda19)
    mesh(head, new T.TorusGeometry(0.366, 0.039, 12, 48), 0xffc211, 0, 0, side * 0.531)
    mesh(head, new T.TorusGeometry(0.404, 0.013, 8, 48), sole, 0, 0, side * 0.103)
    star(head, 0, 0, side * 0.575, 0.187, side === 1 ? 0 : PI)
    star(head, side * 0.397, 0, 0.293, 0.135, (side * PI) / 2)
  }
  return { grip, head }
}
function print(g, back) {
  const points = wOutline.map(
    ([x, y]) => new T.Vector2(x * (back ? 0.437 : 0.374), y * (back ? 0.454 : 0.362) + (back ? 0 : -0.297)),
  )
  const shape = new T.Shape(points)
  const geo = new TessellateModifier(0.063, 7).modify(
    new T.ExtrudeGeometry(shape, { depth: 0.013, bevelSegments: 3, bevelSize: 0.012, bevelThickness: 0.009 }),
  )
  const vert = geo.attributes.position
  for (let i = 0; i < vert.count; i++) {
    const x = vert.getX(i),
      y = vert.getY(i)
    vert.setZ(i, vert.getZ(i) + 0.543 * Math.sqrt(Math.max(0, 1 - (x * x) / 0.43 - (y * y) / 0.446)) + 0.012)
  }
  geo.computeVertexNormals()
  mesh(g, geo, white).rotation.y = back ? 0 : PI
}
function face(g) {
  ball(g, green, 0, 0, 0, 0.665, 0.677, 0.54)
  print(g, true)
  print(g, false)
  for (const i of [-1, 1]) {
    const eye = group(g, i * 0.171, 0.209, -0.482)
    eye.rotation.z = -0.13
    eye.rotation.y = -i * 0.217
    ball(eye, white, 0, 0, 0, 0.163, 0.195, 0.071)
    ball(eye, 0x5c321e, -0.012, -0.011, -0.061, 0.077, 0.1, 0.022)
    ball(eye, 0x241519, -0.01, -0.015, -0.077, 0.046, 0.067, 0.013)
    ball(eye, white, 0.008, 0.008, -0.094, 0.018)
    const lid = mesh(eye, new T.SphereGeometry(1, 24, 12, 0, 2 * PI, 0, PI / 2), green)
    lid.scale.set(0.17, 0.201, 0.102)
    ball(eye, green, 0, 0, -0.07, 0.177, 0.019, 0.049)
    tube(g, lip, 0.028, [
      [i * 0.088, 0.683, -0.046],
      [i * 0.197, 0.658, -0.063],
      [i * 0.335, 0.544, -0.106],
    ])
  }
  tube(g, lip, 0.022, [
    [-0.314, 0.088, -0.462],
    [-0.221, -0.002, -0.523],
    [0.022, -0.034, -0.54],
    [0.278, 0.014, -0.483],
  ])
  ball(g, 0x732626, -0.146, -0.022, -0.527, 0.128, 0.038, 0.018).rotation.z = 0.12
  ball(g, 0xff7771, -0.178, -0.036, -0.548, 0.071, 0.021, 0.018)
}
// Fingers curl around the shaft. Local +Y is always the thumb side (toward
// the barrel). The glove opening follows the forearm, not the barrel roll.
function glove(parent, side) {
  const hand = group(parent)
  hand.name = side === 1 ? 'Lead' : 'Butt'
  ball(hand, white, 0, 0, 0.055, 0.144, 0.15, 0.099)
  for (let i = -1; i <= 1; i++) {
    ball(hand, white, 0.074 * side, 0.082 * i, -0.034, 0.082, 0.061, 0.099)
    ball(hand, white, 0.013 * side, 0.082 * i, -0.092, 0.099, 0.054, 0.052)
  }
  ball(hand, white, -side * 0.082, 0.088, -0.058, 0.081, 0.071, 0.103).rotation.z = side * 0.47
  const cuff = mesh(parent, new T.TorusGeometry(0.101, 0.032, 10, 24), boot)
  return { hand, cuff }
}
const Z = V(0, 0, 1)
function segment(b, a, c) {
  const d = c.clone().sub(a)
  b.scale.y = d.length()
  b.position.copy(a).lerp(c, 0.5)
  b.quaternion.setFromUnitVectors(unitY, d.normalize())
}
// Each authored key stores a pivot, handle axis, and the striking face.
// Slerping the rigid frame avoids flipping when the handle crosses vertical.
function key(x, y, z, u, v, w, a, b, c) {
  const d = V(u, v, w).normalize(),
    right = d
      .clone()
      .cross(V(a, b, c))
      .normalize()
  const q = new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(right, d, right.clone().cross(d)),
  )
  return { p: V(x, y, z), q }
}
const wind = [
  key(0.46, 1.6, -0.69, 0.48, 0.85, 0.27, 0.05, 0.3, -1),
  key(0.51, 1.09, -0.63, 0.95, 0.22, 0.28, 0.26, 0, -1),
  key(-0.33, 1.2, -0.78, -0.93, 0.37, 0.18, -0.18, 0, -1),
  key(0.54, 0.79, -0.59, 0.89, 0.07, 0.42, 0.1, 0.92, -0.4),
  key(0.41, 1.58, -0.64, 0.72, 0.67, 0.31, 0.29, 0.32, -1),
]
const apex = [
  key(0.23, 1.93, -0.58, 0.17, 0.89, 0.45, 0, 0.45, -0.89),
  key(0.66, 1.2, -0.51, 0.86, 0.19, 0.52, 0.52, 0, -0.86),
  key(-0.52, 1.43, -0.62, -0.87, 0.43, 0.29, -0.29, 0, -0.87),
  key(0.52, 0.72, -0.59, 0.78, -0.045, -0.62, 0.09, 0.95, -0.15),
  key(0.17, 1.91, -0.71, 0.12, 0.95, 0.35, 0, 0.35, -0.95),
]
const carry = [
  key(0.06, 0.8, -0.9, -0.22, -0.22, -1, 0, -1, 0.22),
  key(-0.38, 1.02, -0.68, -0.94, -0.06, -0.54, -0.54, 0, 0.94),
  key(0.52, 0.95, -0.68, 0.98, -0.1, -0.34, 0.34, 0, 0.98),
  key(0.09, 1.47, -0.79, -0.43, 0.83, -0.71, 0.02, 0.71, 0.83),
  key(0.12, 0.74, -0.88, 0.19, -0.16, -1, 0, -1, 0.16),
]
// A direct slerp from the left shoulder to the right can take the
// barrel straight through the crown. Recover in front of the gloves.
const lowArc = key(0.598, 1.044, -1.02, 0.49, 0.31, -1, 1, 0, 0.31)
export const swings = ['举锤下劈', '回身横扫', '反手斜劈', '低位上挑', '跃起重砸']
const mix = T.MathUtils.lerp
export function character(scene, skyLight) {
  const root = group(scene),
    body = group(root),
    { grip, head } = originalHammer(root)
  face(body)
  const crown = royalGear(body, grip, skyLight)
  const cloth = cape(body)
  const arms = [],
    feet = []
  for (const i of [-1, 1]) {
    const shoe = group(root),
      leg = cylinder(root, skin, 0.108, 1, i * 0.23, 0.48, 0, 0.092)
    ball(shoe, sole, 0, 0.061, -0.07, 0.204, 0.063, 0.306)
    ball(shoe, boot, 0, 0.173, -0.069, 0.199, 0.156, 0.304)
    ball(shoe, boot, 0, 0.258, 0.012, 0.171, 0.096, 0.153)
    for (let j = 0; j < 2; j++)
      tube(shoe, white, 0.02, [
        [-0.116, 0.273, -0.115 - j * 0.075],
        [0, 0.325 - j * 0.02, -0.126 - j * 0.075],
        [0.116, 0.273, -0.115 - j * 0.075],
      ])
    const knee = ball(root, skin, 0, 0, 0, 0.103).position
    feet.push({ shoe, leg, i, knee, shin: cylinder(root, skin, 0.099, 1, 0, 0, 0, 0.106) })
    const base = V(),
      joint = ball(root, skin, 0, 0, 0, 0.078).position,
      { hand, cuff } = glove(root, i)
    arms.push({
      base,
      joint,
      hand,
      cuff,
      i,
      a: armLink(root, base, joint),
      b: armLink(root, joint, hand.position),
    })
  }
  let phase = 0,
    stride = 0
  function pose(pos, moving, dt, t, action, turn = 0, skill = null, heat = 0) {
    const id = skill?.active ? skill.id : null,
      time = skill?.time ?? 0,
      spin = id === 'spin' ? time : -1
    if (id && spin < 0) {
      const [style, fire] = {
        slam: [4, 0.89],
        rift: [0, 0.49],
        boomerang: [1, 0.29],
        stars: [4, 0.55],
        bolt: [3, 0.33],
        hole: [3, 0.51],
        dash: [1, 0.32],
        fire: [1, 0.19],
      }[id]
      let progress =
        time < fire ? (0.55 * time) / fire : 0.55 + 0.45 * sat((time - fire) / (skill.duration - fire))
      if (id === 'fire') {
        const crash = skill.crash
        if (crash) {
          const u = sat((time - crash.time) / 0.96) * 6
          const kind = [1, 2, 3, 1, 2, 0][Math.min(5, Math.floor(u))]
          action = { kind, t: u === 6 ? 1 : u % 1, duration: 1, ground: kind === 0 }
        } else action = null
      } else action = { kind: style, t: progress, duration: 1, ground: style === 4 || style === 0 }
      turn = pos.yaw - skill.origin.yaw
    }
    const orbit = spin < 0 ? 0 : angleAt(spin)
    const power = spin < 0 ? 0 : ease(clamp(Math.min(spin / 0.12, (spinDuration - spin) / 0.16), 0, 1))
    root.position.set(pos.x, pos.y, pos.z)
    root.rotation.y = -pos.yaw + turn + orbit
    if (id === 'slam') root.position.y += Math.sin(PI * sat((time - 0.08) / 0.81)) * 2.83
    const launch =
      id === 'fire' && !skill.crash
        ? ease(sat(Math.min((time + 0.022) / 0.091, (skill.duration - time) / 0.16)))
        : 0
    if (id === 'dash') root.position.y += 0.21 * Math.sin((PI * time) / skill.duration)
    root.position.y += launch * 0.58
    const k = action?.kind ?? 0,
      p = action ? clamp(action.t / action.duration, 0, 1) : 0
    const grasp = Math.max(heat, ease(clamp(Math.min(p / 0.22, (1 - p) / 0.23), 0, 1)))
    const hit = Math.exp(-((p - 0.59) ** 2) * 114) * (action ? 1 : 0)
    stride = mix(stride, moving, 1 - Math.exp(-dt * 21))
    phase += dt * (9.5 + stride * 5.5)
    const pace = stride * (1 - grasp * 0.79) * (1 - power * 0.65),
      s = sin(phase),
      walk = s * pace
    const loft = Math.sin(phase - 0.56) ** 2
    const bounce = (loft * 0.177 - 0.047) * pace,
      breath = sin(t * 2.86)
    const bob = bounce + 0.023 * breath * (1 - pace) + power * (0.086 + 0.052 * sin(orbit * 2))
    const leap = k === 4 && p > 0.065 && p < 0.55 ? Math.sin(((p - 0.065) * PI) / 0.485) * 0.628 : 0
    const facing = k === 2 ? -1 : 1,
      windup = sin(p * PI * 2)
    const drive = action ? Math.exp(-((p - 0.578) ** 2) * 39) : 0
    const lean = drive * 0.208,
      load = hit * 0.115 + (k === 3 ? 0.16 : 0) * Math.max(0, windup)
    const yaw = 0.19 * walk + facing * (k === 1 || k === 2 ? 0.91 : 0.48) * windup
    const squash = pace * (loft - 0.5) * 0.127 - 0.11 * hit + 0.032 * leap
    body.position.set(0.095 * walk, 1.213 + bob + leap - load, -lean - 0.059 * pace)
    body.scale.set(1 - squash * 0.54, 1 + squash, 1 - squash * 0.42)
    body.rotation.set(
      -0.205 * pace + 0.16 * windup - 0.246 * drive,
      yaw,
      -walk * 0.175 + 0.033 * breath + facing * 0.114 * grasp,
    )
    body.position.x -= power * 0.086
    body.rotation.z += power * 0.157
    body.position.y -= heat * (0.224 + 0.017 * sin(t * 53))
    body.rotation.x -= heat * 0.39
    body.scale.y -= heat * 0.08
    body.scale.x += heat * 0.06
    body.rotation.x -= 0.61 * launch
    body.position.z -= launch * 0.208
    // Stay seated on the ellipsoid through the squash and the jump.
    // A small counter-roll lets the gold points lag behind the gait.
    crown.rotation.z = 0.041 * walk - 0.021 * windup + 0.015 * power * sin(orbit)
    crown.rotation.x = 0.043 * heat + 0.023 * launch - 0.02 * hit
    crown.scale.set(1 / body.scale.x, 1 / body.scale.y, 0.87 / body.scale.z)
    cloth(
      dt,
      t,
      root.rotation.y + body.rotation.y,
      root.position.y + body.position.y,
      pace,
      hit,
      windup,
      power,
      Math.max(launch, Number(id === 'dash')),
      heat,
    )
    for (const { shoe, leg, shin, knee, i } of feet) {
      const swing = i * s,
        air = Math.max(0, swing),
        lift = Math.max(0, loft - 0.72) * 0.29
      const dy = (air * 0.33 + lift) * pace + leap * (1 + i * 0.19) + power * (0.104 + i * 0.086 * sin(orbit))
      const dz =
        -i * cos(phase) * 0.405 * pace +
        facing * i * (0.19 * grasp + 0.115 * drive) +
        i * leap * 0.26 +
        i * power * 0.227 +
        i * 0.2 * heat
      const dx = i * (0.255 + 0.07 * air * pace + 0.065 * grasp)
      shoe.position.set(dx, dy + 0.38 * launch, dz + (0.65 + i * 0.14) * launch)
      shoe.rotation.set(
        -launch * 0.82 - air * 0.91 * pace + cos(phase) * 0.24 * pace * i + leap * (i === 1 ? -0.69 : 0.33),
        -i * (0.2 + 0.17 * air * pace),
        i * pace * air * 0.115,
      )
      const ankle = V(dx, 0.251 + dy, dz),
        hip = V(i * 0.225 + 0.07 * walk, body.position.y - 0.33, -lean)
      knee.copy(ankle).lerp(hip, 0.48)
      knee.z -= 0.072 + air * 0.239 * pace + grasp * 0.107
      segment(leg, hip, knee)
      segment(shin, knee, ankle)
    }
    // Cocked at the right shoulder. The free glove swings opposite the boot.
    const bobLag = sin(phase * 2 - 1.25) * pace
    const rest = key(
      0.857 + 0.028 * walk,
      1.069 + 0.038 * breath + 0.065 * bobLag,
      -0.395 - 0.104 * walk,
      0.54 + 0.038 * walk,
      0.916 + 0.053 * breath,
      0.255 + 0.194 * walk + 0.023 * breath,
      0.75,
      0.09,
      -1,
    )
    const ground = !!action?.ground,
      low = ground || action?.target?.p.kind === 'car'
    const y = ground ? 0.79 : low ? 0.89 : 1.13
    const contact = key(
      0.072,
      y,
      -0.86,
      -0.075,
      ground ? -0.166 : -0.041,
      -1,
      [0, -1, 1, 0, 0][k],
      ground ? -1 : [-1, -0.15, -0.54, 1, -1][k],
      0.08,
    )
    const follow = ground
      ? key(0.03, 0.756, -0.83, k === 1 ? -0.34 : 0.12, -0.125, -1, 0, -1, 0.12)
      : carry[k]
    const path = [rest, wind[k], apex[k], contact, follow, rest],
      times = [0, 0.208, 0.322, 0.55, 0.702, 1]
    let j = 0
    while (j < 4 && p > times[j + 1]) j++
    const u = (p - times[j]) / (times[j + 1] - times[j])
    let f = j === 2 ? u * u : j === 3 ? 1 - (1 - u) ** 2 : ease(u)
    let a = path[j],
      b = path[j + 1]
    if ((j === 4 && !ground && (k === 1 || k === 3)) || (j === 0 && k === 2)) {
      if (f < 0.5) {
        b = lowArc
        f *= 2
      } else {
        a = lowArc
        f = f * 2 - 1
      }
    }
    grip.position.copy(a.p).lerp(b.p, f)
    grip.position.y += bob + leap
    grip.position.z -= lean
    grip.quaternion.copy(a.q).slerp(b.q, f)
    if (j === 4 && !ground && (k === 1 || k === 3) && u > 0.5)
      grip.position.x += 0.145 * sin(PI * (u - 0.5) * 2) ** 2
    if (id === 'boomerang') {
      // Reach past the brim to intercept the returning mallet.
      grip.position.z -= 0.29 * ease(1 - sat(Math.abs(time - 1.59) / 0.18))
    }
    if (launch) {
      const ahead = key(0.48, 1.39, -1.06, 0.17, 0.1, -1, 0, -1, -0.09)
      grip.position.lerp(ahead.p, launch)
      grip.quaternion.slerp(ahead.q, launch)
    }
    if (heat) {
      const brace = key(0.51, 0.96, -0.61, 0.89, 0.34, 0.43, 0.45, 0, -1)
      grip.position.lerp(brace.p, heat)
      grip.quaternion.slerp(brace.q, heat)
    }
    if (power) {
      // Shoulder, gripping glove and rigid mallet all orbit the same pivot.
      const out = key(
        1.035,
        1.04 + bob + 0.114 * sin(orbit),
        -0.232,
        1,
        -0.084 + 0.096 * sin(orbit),
        -0.18,
        -0.18,
        0,
        -1,
      )
      grip.position.lerp(out.p, power)
      grip.quaternion.slerp(out.q, power)
    }
    const dir = unitY.clone().applyQuaternion(grip.quaternion)
    for (const { base, joint, hand, cuff, i, a, b } of arms) {
      base
        .set(0.523 * i, 0.047, 0)
        .applyQuaternion(body.quaternion)
        .add(body.position)
      const hold = grip.position
        .clone()
        .addScaledVector(dir, i > 0 ? 0.157 + 0.082 * grasp * (1 - drive) : -0.137)
      if (i === 1) hand.position.copy(hold)
      else {
        hand.position.set(
          -0.759 - 0.096 * pace,
          1.013 + bob + 0.25 * pace + 0.194 * walk,
          -0.19 + 0.548 * walk,
        )
        hand.position.lerp(hold, grasp)
        hand.position.lerp(V(-0.826, 1.04, 0.36), launch)
        hand.position.z -= 0.514 * sin(PI * grasp)
        hand.position.lerp(V(-1.02, 1.25 + bob, 0.29), power)
      }
      joint.copy(base).lerp(hand.position, 0.53)
      joint.x += i * (0.189 + 0.064 * grasp)
      joint.y -= 0.137 + 0.055 * walk * i
      joint.z += 0.118 + 0.085 * pace
      const wrist = joint.clone().sub(hand.position).normalize()
      const axis = i === 1 ? dir : V(0.04, 1, 0.16).lerp(dir, grasp).normalize()
      let right = axis.clone().cross(wrist).normalize()
      if (right.lengthSq() < 0.001) right.set(1, 0, 0)
      hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, axis, right.clone().cross(axis)))
      cuff.position.copy(hand.position).addScaledVector(wrist, 0.132)
      cuff.quaternion.setFromUnitVectors(Z, wrist)
      a()
      b()
    }
    if (id === 'boomerang' && time > 0.29 && time < 1.59) {
      // Release the real hammer, keep the gloves at the throw, and catch
      // the grip after four turns. Barrel and socket never separate.
      const f = (time - 0.29) / 1.3,
        blend = ease(sat(Math.min(f, 1 - f) * 14))
      const q = flight(skill.origin, time)
      const local = root.worldToLocal(V(q.x, q.y, q.z))
      const roll = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -f * PI * 8)
      grip.quaternion.premultiply(roll)
      grip.position.lerp(local.sub(unitY.clone().applyQuaternion(grip.quaternion)), blend)
    }
    return head.getWorldPosition(V())
  }
  return { root, pose }
}
