import * as T from 'three'
import { V, group, pos, bar, loft, bake, oval, cyl, box, pair, pi, plate } from './sculpt.js'
import { cfg, clamp, spinHeading, crescentAngle, liveFraction } from './sim.js'
import { horse } from './horse.js'
import { portrait } from './heads.js'
import { vambrace } from './arsenal.js'
import {
  materials,
  finish,
  sheet,
  mantle,
  tendon,
  tube,
  rivet,
  ring,
  along,
  elbow,
  flesh,
  silk,
  cloth,
  gun,
  iron,
  edge,
  brass,
  bronze,
  dark,
  strap,
  wine,
  sin,
  cos,
  eased,
  tau,
} from './atelier.js'

function cuirass(body, seat, id, mat, weight) {
  const c = cloth[id],
    trim = silk[id],
    m = [gun, 0x46536a, 0x344940, 0x383339][id],
    width = weight * 0.223
  mantle(
    body,
    c,
    [
      [-0.074, 0.198, 0.156],
      [0.078, 0.188, 0.153],
      [0.24, 0.163 * weight, 0.128],
      [0.44, width, 0.157],
      [0.531, width, 0.14],
      [0.581, 0.191, 0.104],
      [0.642, 0.068, 0.068],
    ],
    32,
    0.028,
  )
  mantle(
    body,
    flesh[id],
    [
      [0.595, 0.088, 0.071],
      [0.651, 0.071, 0.067],
      [0.697, 0.061, 0.062, -0.004],
      [0.753, 0.059, 0.065, -0.017],
    ],
    20,
  )
  for (let j = 0; j < 7; j++) {
    const y = 0.185 + 0.051 * j,
      w = (0.164 + 0.009 * j) * weight,
      d = 0.144 + 0.004 * j
    const n = 20
    for (let k = 0; k < n; k++) {
      const a = (tau * (k + 0.5 * (j % 2))) / n,
        b = a + tau / n - 0.018
      mantle(
        body,
        (j + k) % 4 ? m : iron,
        [
          [y + 0.072, w + 0.003, d - 0.001, 0, 0.41],
          [y + 0.024, w + 0.008, d + 0.004],
          [y + 0.012, w + 0.011, d + 0.007],
          [y, w + 0.01, d + 0.005, 0, 0.5],
        ],
        3,
        0,
        a,
        b,
      )
      for (const da of [0.06, 0.215])
        rivet(
          body,
          j % 3 ? bronze : brass,
          sin(a + da) * (w + 0.008),
          y + 0.027,
          -cos(a + da) * (d + 0.004),
          0.0048,
        )
    }
  }
  mantle(
    body,
    brass,
    [
      [0.427, width + 0.009, 0.171],
      [0.446, width + 0.009, 0.179],
      [0.53, width + 0.005, 0.164],
      [0.575, width * 0.91, 0.123],
    ],
    28,
  )
  mantle(
    body,
    m,
    [
      [0.435, width + 0.013, 0.179],
      [0.476, width + 0.016, 0.18],
      [0.548, width, 0.16],
      [0.589, width * 0.87, 0.122],
    ],
    32,
  )
  mantle(body, strap, [
    [0.115, 0.188 * weight, 0.167],
    [0.149, 0.19 * weight, 0.17],
    [0.226, 0.183 * weight, 0.164],
    [0.232, 0.18 * weight, 0.162],
  ])
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16
    const piece = box(
      body,
      j % 2 ? bronze : brass,
      0.19 * weight * sin(a),
      0.172,
      -0.17 * cos(a),
      0.049,
      0.057,
      0.016,
    )
    piece.rotation.y = -a
  }
  for (const [radius, hue] of [
    [0.063, brass],
    [0.044, edge],
    [0.033, bronze],
  ])
    ring(body, hue, 0, 0.177, -0.183, radius, 0.007, 0.84)
  mantle(
    body,
    id === 1 ? 0xd4c5ad : trim,
    [
      [0.522, 0.195, 0.165],
      [0.569, 0.213, 0.156],
      [0.598, 0.149, 0.133],
      [0.617, 0.108, 0.109],
      [0.649, 0.095, 0.102],
    ],
    32,
    0.052,
  )
  for (const s of pair) {
    const point = (x, y, z) => [x * s, y, z]
    for (let j = 0; j < 3; j++) {
      tube(
        body,
        j === 0 ? brass : bronze,
        [
          point(0.004, 0.427 + j * 0.03, -0.183),
          point(0.083, 0.476 + j * 0.024, -0.175),
          point(0.144, 0.494 + j * 0.017, -0.154),
          point(0.195, 0.555 + j * 0.016, -0.086),
        ],
        0.007,
      )
      tube(
        body,
        trim,
        [
          point(-0.032, 0.558 + j * 0.015, -0.163 + j * 0.005),
          point(0.177, 0.585 + j * 0.008, -0.109),
          point(0.223, 0.605, 0.016),
          point(0.207, 0.521, 0.119),
        ],
        0.024,
      )
    }
    ring(body, edge, s * 0.145, 0.549, -0.148, 0.041, 0.007)
    oval(body, bronze, s * 0.145, 0.549, -0.147, 0.038, 0.038, 0.016)
    rivet(body, id === 0 ? wine : edge, s * 0.145, 0.549, -0.163, 0.015)
    tendon(seat, c, [
      point(0.127, 0.064, 0).concat(0.105, 0.13),
      point(0.248, -0.072, -0.121).concat(0.114, 0.14),
      point(0.329, -0.213, -0.245).concat(0.105, 0.116),
      point(0.362, -0.298, -0.286).concat(0.084, 0.093),
    ])
    tendon(seat, strap, [
      [s * 0.357, -0.235, -0.273, 0.081],
      [s * 0.397, -0.363, -0.218, 0.09, 0.086],
      [s * 0.407, -0.55, -0.184, 0.069, 0.07],
      [s * 0.409, -0.651, -0.167, 0.051, 0.059],
      [s * 0.41, -0.698, -0.209, 0.063],
      [s * 0.414, -0.71, -0.316, 0.065, 0.05],
      [s * 0.423, -0.691, -0.41, 0.014],
    ])
    for (let j = 0; j < 5; j++) {
      const y = -0.353 - j * 0.053,
        r = 0.094 - j * 0.006,
        z = -0.226 + 0.011 * j
      cyl(seat, gun, s * 0.411, y, z, r, r - 0.008, 0.052)
      cyl(seat, bronze, s * 0.411, y + 0.026, z, r + 0.003, r, 0.008)
    }
    tube(
      seat,
      strap,
      [point(0.246, 0.007, 0.029), point(0.453, -0.208, -0.153), point(0.471, -0.525, -0.237)],
      0.019,
    )
    tube(
      seat,
      brass,
      [
        point(0.349, -0.742, -0.278),
        point(0.351, -0.583, -0.253),
        point(0.416, -0.541, -0.231),
        point(0.486, -0.587, -0.257),
        point(0.496, -0.74, -0.278),
      ],
      0.011,
    )
    box(seat, brass, s * 0.422, -0.747, -0.279, 0.167, 0.021, 0.066)
    for (let j = 0; j < 6; j++) {
      for (const layer of [0, 1])
        sheet(seat, layer ? m : brass, 12, 3, (u, v) => {
          const f = (j + 0.89 * v) / 6,
            z = (u - 0.5) * (0.38 + 0.154 * f) - 0.068 + 0.14 * f
          return [
            s * (0.279 + 0.16 * Math.sqrt(f + 0.02) + 0.042 * sin(u * pi) + 0.008 * layer),
            0.035 - f * 0.582 - 0.031 * sin(pi * u) + 0.01 * layer,
            z,
            0.64 + 0.34 * sin(u * pi),
          ]
        })
      for (let l = 0; l < 4; l++)
        rivet(
          seat,
          edge,
          s * (0.322 + 0.166 * Math.sqrt((j + 0.37) / 6)),
          0.004 - j * 0.097,
          -0.214 + l * 0.101 + j * 0.016,
          0.006,
        )
    }
  }
  oval(body, trim, 0, 0.573, -0.151, 0.084, 0.052, 0.059, 16)
  ring(body, brass, 0, 0.566, -0.208, 0.038, 0.006, 1.27)
  oval(body, bronze, 0, 0.566, -0.208, 0.034, 0.047, 0.015)
  rivet(body, id === 2 ? 0x4d9681 : wine, 0, 0.566, -0.224, 0.021)
  finish(body, mat)
  finish(seat, mat)
}

function cape(torso, id) {
  const n = 38,
    m = 29
  const fabric = sheet(torso, silk[id], n, m, (u, v) => [u, v, 0])
  delete fabric.userData.dye
  const colors = fabric.geometry.attributes.color,
    p = fabric.geometry.attributes.position
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const x = Math.min(i, n - i),
        y = m - j
      let color = new T.Color(silk[id])
      if (x === 1 || y === 1 || (x === 3 && y < 9) || (y === 3 && x < 9) || (y === 5 && x % 4 === 1))
        color = new T.Color(id === 0 ? 0xc1974a : 0x8a713b)
      color.multiplyScalar(0.83 + 0.15 * cos((8 * pi * i) / n))
      colors.setXYZ(j * (n + 1) + i, ...color.toArray())
    }
  fabric.material = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.84 })
  fabric.frustumCulled = false
  fabric.castShadow = true
  return {
    fabric,
    flutter(t, g, kick, twist) {
      for (let j = 0; j <= m; j++)
        for (let i = 0; i <= n; i++) {
          const f = j / m,
            a = (2 * i) / n - 1,
            v = f * (1 - 0.134 * a * a),
            u = f * f
          const ripple = sin(9 * v - 4.8 * t + 1.63 * a),
            flute = cos(a * 15 + v * 3.1 + 0.35 * ripple) * 0.049 + cos(a * 27 - 4 * v) * 0.018
          const lift = clamp(g + 0.55 * kick)
          const x =
            a * (0.227 + 0.371 * f) +
            (0.121 * cos(4 * v - 2.46 * t) + 0.197 * sin(v * 3 + t * 1.74) + 0.48 * kick - 0.81 * twist) * u
          const y =
            0.609 -
            (1.097 - 0.795 * lift) * v -
            0.076 * a * a +
            0.091 * v * ripple +
            0.047 * f * sin(a * 8 + 3 * v) +
            flute * 0.64
          const z = 0.085 + (1.13 + 0.72 * lift) * v + 0.172 * sin(v * 3.14) + 0.056 * v * ripple + flute
          p.setXYZ(j * (n + 1) + i, x, y, z)
        }
      p.needsUpdate = true
      fabric.geometry.computeVertexNormals()
    },
  }
}
export function rider(scene, id) {
  const root = group(scene),
    mat = materials(),
    mount = horse(root, id, mat, cloth[id])
  const seat = group(mount.wither, 0, 0.428, 0.026),
    body = group(seat)
  const weight = [1.045, 0.981, 1.075, 1.16][id]
  cuirass(body, seat, id, mat, weight)
  const face = portrait(body, id, mat)
  const arms = pair.map((s) => vambrace(body, s, id, mat))
  const tip = group(arms[1].hand, 0, 2.168, 0)
  const drape = id < 2 ? cape(body, id) : null
  const shadow = new T.Mesh(
    new T.PlaneGeometry(2.07, 3.56),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 v;void main(){gl_FragColor=vec4(.072,.059,.091,.53*exp(-dot(v,v)*17.));}',
    }),
  )
  root.add(shadow)
  shadow.rotation.x = -pi / 2
  shadow.position.y = 0.018
  function pose(a, t, guard = false, intro = false, parry = 0) {
    const m = a.move,
      k = m?.k ?? -1,
      s = cfg[k]
    const wind = m ? eased(clamp(m.t / s.wind)) : 0
    const swing = m ? eased(clamp((m.t - s.wind + 0.039) / (s.live + 0.039))) : 0
    const back = m ? eased(clamp((m.t - s.wind - s.live) / s.recover)) : 0
    const draw = wind * (1 - swing),
      cut = sin(pi * swing),
      release = (1 - back) * swing,
      act = wind * (1 - back)
    const rush = [4, 7, 12, 15].includes(k),
      spin = [10, 13].includes(k),
      high = [5, 8, 9, 11].includes(k)
    const vortex = k === 3,
      hook = k === 2,
      rift = k === 5
    const cycle = vortex ? spinHeading(m) - a.yaw : 0,
      turn = hook ? crescentAngle(m) : 0
    const raise = vortex ? eased(clamp(wind * 1.19)) * (1 - back) : 0
    const chop = rift ? eased(clamp((m.t - s.wind + 0.14) / 0.225)) : 0
    const pace = a.gait || 0,
      stride = pace * sin(a.walk || 0),
      hurt = a.flash || 0,
      repel = sin(pi * clamp(parry / 0.46))
    const rear = vortex
      ? 0.37 * draw * (1 - pace)
      : ([8, 11, 13].includes(k) ? 0.94 : high ? 0.32 : 0.09) * (draw + cut * 0.23)
    root.visible = a.fallen < 1.8
    if (!root.visible) return
    pos(root, a.x, -clamp((a.fallen - 0.45) / 1.32) * 3.68, a.z)
    root.rotation.y = -a.yaw
    for (const x of [mat, mat.steel]) x.emissive.set(0xff571a).multiplyScalar(hurt * 1.55)
    mount.animate(a, t, rear)
    seat.rotation.x = -rear * 0.23 - 0.036 * stride
    const slash = k === 1 || k === 14 ? -1 : 1
    const twist = guard
      ? -0.18 + 0.27 * repel
      : vortex
        ? raise * (0.155 * sin(cycle + 0.29) - 0.05)
        : hook
          ? -turn * 0.38 * act
          : rift
            ? act * (0.18 - 0.34 * chop)
            : slash * ((spin ? -0.71 : -0.43) * draw + (spin ? 0.92 : 0.44) * release)
    body.position.y = 0.014 * sin(2.51 * t + id) + 0.036 * Math.abs(stride) + 0.046 * draw
    body.rotation.set(
      -0.125 * pace -
        0.24 * cut -
        (rush ? 0.26 : 0) * act +
        hurt * 0.72 +
        0.013 * sin(t * 2.17) +
        0.097 * draw -
        0.14 * repel,
      twist,
      0.046 * stride - 0.105 * draw + (a.stun > 0 ? 0.25 : 0) - a.fallen * 0.45,
    )
    if (vortex) {
      body.rotation.x *= 1 - 0.86 * raise
      body.rotation.z += 0.065 * raise * sin(cycle - 0.93)
    }
    if (rift) body.rotation.x += act * (0.14 * (1 - chop) - 0.275 * chop)
    if (hook) body.rotation.x -= 0.19 * act * Math.sin(liveFraction(m) * tau) ** 2
    face(t, pace, draw, (intro ? 0.267 : -twist * 0.68) - 0.027, cut, stride, raise)
    const right = arms[1].hand
    for (let i = 1; i >= 0; i--) {
      const { side, arm, lower, hand, blade, pauldron } = arms[i]
      const grip = !blade && (guard || rush || high || parry > 0)
      const opposite = id === 1 && side < 0
      const delay = opposite ? sin(swing * pi * 2) * 0.38 : 0
      const idlePitch = id === 1 ? (opposite ? 2.21 : 0.79) : id === 3 ? 1.076 : id === 2 ? 0.53 : 0.47
      let pitch =
        idlePitch +
        (rush ? 1.5 - idlePitch : high ? -0.67 - idlePitch : 0.03 - idlePitch) * draw +
        (1.57 - idlePitch) * release +
        0.039 * stride
      let angle = side * 0.15 + slash * (spin ? 1.48 * draw - 2.01 * release : 0.69 * draw - 0.92 * release)
      let roll = -side * (0.184 + 0.18 * pace + 0.08 * draw)
      if (k === 14) pitch += 1.91 * draw - 1.22 * release
      if (spin) {
        pitch += 1.02 * draw + 0.19 * cut
        roll += 0.32 * cut
      }
      if (rift) {
        pitch = idlePitch + (-0.64 + 2.78 * chop - idlePitch) * act
        angle = 0.15 + act * (0.21 * (1 - chop) - 0.15)
        roll *= 1 - act
      }
      if (hook) {
        angle = 0.15 + act * (turn + twist - 0.15)
        pitch = idlePitch + act * (1.61 + 0.18 * sin(tau * liveFraction(m)) - idlePitch)
        roll *= 1 - act
      }
      if (guard || parry > 0) {
        roll = -1.326 + 0.58 * repel
        pitch = 0.055
        angle = 0.11 - 0.47 * repel
      }
      if (intro) {
        pitch = 0.23
        angle = 0.09
        roll = -0.19
      }
      hand.rotation.set(-pitch + delay, -angle, roll, 'YXZ')
      if (grip) {
        hand.position.copy(V(0, -0.473, 0).applyQuaternion(right.quaternion)).add(right.position)
        hand.quaternion.copy(right.quaternion)
        if ((rush || high) && !guard) {
          hand.position.copy(V(0, 0.293, 0).applyQuaternion(right.quaternion)).add(right.position)
        }
      } else if (!blade) {
        pos(hand, -0.104, 0.295 + 0.023 * stride, -0.367)
        hand.rotation.set(-0.52, 0, -0.66)
      } else if (guard || parry > 0) pos(hand, 0.219, 0.469 + 0.084 * repel, -0.392 - 0.08 * repel)
      else {
        const x = 0.412 + 0.057 * draw - 0.248 * release + (spin ? 0.12 * cut : 0) - (rush ? 0.157 : 0) * act
        const y =
          0.377 + 0.221 * draw + 0.111 * cut - 0.062 * release + (high ? 0.12 : 0) * draw + 0.036 * stride
        pos(
          hand,
          side * x,
          y + delay * 0.16,
          -0.274 + 0.245 * draw - (rush ? 0.225 : 0.192) * release - 0.11 * cut,
        )
        if ((rush || high) && id !== 1 && parry <= 0) {
          const shaft = V(0, 1, 0).applyQuaternion(hand.quaternion)
          hand.position.x = 0.104 - shaft.x * 0.207
          hand.position.y = 0.4 + 0.064 * draw - shaft.y * 0.119
          hand.position.z = -0.302 + 0.165 * draw - 0.121 * release - shaft.z * 0.145
        }
        if (intro) pos(hand, 0.34 * side, 0.42, -0.243)
        if (vortex) {
          // The right palm turns the shaft above the crown. Horse heading
          // and torso counter-rotation cancel out of its world-space sweep.
          const yaw = cycle + twist
          const q = new T.Quaternion().setFromEuler(
            new T.Euler(-pi * 0.5 + 0.062 * sin(cycle * 2), -yaw, 0.045 * cos(cycle), 'YXZ'),
          )
          hand.quaternion.slerp(q, raise)
          hand.position.lerp(
            V(0.177 + 0.126 * sin(yaw), 1.124 + 0.019 * cos(2 * yaw), -0.078 - 0.103 * cos(yaw)),
            raise,
          )
        } else if (hook) {
          hand.position.lerp(
            V(
              0.17 + 0.345 * sin(angle),
              0.422 - 0.12 * sin(tau * liveFraction(m)),
              -0.145 - 0.395 * cos(angle),
            ),
            act,
          )
        } else if (rift) {
          hand.position.lerp(V(0.132, 0.645 - 0.31 * chop, -0.3 - 0.161 * chop), act)
        }
      }
      const shoulder = V(side * 0.217 * weight, 0.539, 0.008)
      const span = hand.position.clone().sub(shoulder)
      if (span.length() > 0.641) hand.position.copy(shoulder).add(span.setLength(0.641))
      const joint = elbow(
        shoulder,
        hand.position,
        V(side * (0.68 + 0.55 * raise), -0.91 + 0.72 * raise, 0.68),
        0.307,
        0.335,
      )
      along(arm, shoulder, joint, 0.307)
      along(lower, joint, hand.position, 0.335)
      pauldron.position.copy(shoulder)
      pauldron.quaternion.identity().slerp(arm.quaternion, 0.63)
    }
    drape?.flutter(t, pace, vortex ? raise * (0.84 + 0.16 * cos(cycle)) : cut, twist)
  }
  return { root, pose, cloth: drape?.fabric, tip }
}
