import * as T from 'three'
import { V, group, contact, world, sin, cos, pi, tau } from '../../grove/common.js'
import {
  both,
  oval,
  form,
  stick,
  line,
  lock,
  red,
  ember,
  gold,
  tea,
  ink,
  ox,
  navy,
  up,
  knot,
  tassel,
  mesh,
} from './forms.js'
import { portrait } from './portrait.js'
import { winter } from './winter.js'
const skin = 0xffc09e,
  boot = 0x34212a
function face(chest) {
  const h = group(chest, 'Coco head', 0, 0.539, 0.013)
  const face = group(h, 'Peach complexion', 0, 0.003, 0.006)
  h.scale.setScalar(0.935)
  face.scale.set(0.923, 0.982, 0.973)
  return { h, eyes: portrait(face), braids: winter(h) }
}
function coat(chest) {
  form(
    chest,
    0x29263c,
    [
      [-0.286, 0.342, 0.245],
      [-0.254, 0.338, 0.243],
      [0.04, 0.202, 0.157],
      [0.17, 0.144, 0.115],
    ],
    26,
  )
  form(
    chest,
    0xbe7946,
    [
      [-0.278, 0.102, 0.026, 0, 0.237],
      [0.122, 0.065, 0.032, 0, 0.141],
    ],
    10,
  )
  for (let j = 0; j < 3; j++) {
    let y = -0.205 + j * 0.079,
      z = 0.252 - 0.021 * j
    stick(chest, tea, [-0.035, y, z], [0.035, y, z], 0.007)
    oval(chest, gold, 0.027, y, z + 0.004, 0.012)
  }
  // Open bell-shaped indigo mantle. Surface decorations follow the same folds.
  const at = (a, t, extra = 0) => {
    const r = 1 + 0.04 * t * sin(a * 9) + 0.023 * t * cos(a * 6)
    return [
      (0.169 + t * 0.228 + extra) * sin(a) * r,
      0.184 - 0.36 * t + 0.022 * t * sin(4 * a),
      (0.124 + 0.158 * t + extra) * cos(a) * r,
    ]
  }
  const p = [],
    idx = [],
    colors = []
  for (let i = 0; i <= 54; i++) {
    const a = 0.22 + ((tau - 0.44) * i) / 54
    for (let j = 0; j <= 6; j++) {
      const k = p.length / 3
      p.push(...at(a, j / 6))
      let value = 0.74 + 0.2 * cos(9 * a) + 0.16 * sin(4 * a) + 0.08 * j
      colors.push(value, value, value)
      if (i && j) idx.push(k - 8, k - 1, k, k - 8, k, k - 7)
    }
  }
  mesh(chest, navy, p, idx, colors)
  for (const t of [0.73, 0.96])
    line(
      chest,
      0xd5a36c,
      Array.from({ length: 65 }, (_, i) => at(0.22 + ((tau - 0.44) * i) / 64, t, 0.004)),
      t > 0.8 ? 0.008 : 0.004,
      88,
      4,
    )
  for (let i = 0; i < 10; i++) {
    const a = 0.48 + (i * (tau - 0.96)) / 9
    const curl = [
      [-0.22, 0.9],
      [-0.106, 0.89],
      [-0.121, 0.823],
      [-0.09, 0.77],
      [0.008, 0.77],
      [0.048, 0.831],
      [0.004, 0.86],
      [-0.036, 0.828],
    ]
    line(
      chest,
      0xf6c988,
      curl.map(([x, t]) => at(a + x, t, 0.006)),
      0.011,
      16,
    )
    line(
      chest,
      0xedbb78,
      [
        [0.033, 0.892],
        [0.097, 0.811],
        [0.133, 0.889],
        [0.22, 0.896],
      ].map(([x, t]) => at(a + x, t, 0.006)),
      0.009,
      8,
    )
  }
  for (const s of both)
    line(
      chest,
      0xc18b56,
      [0, 0.33, 0.66, 1].map((t) => at(s * 0.22, t, 0.003)),
      0.007,
    )
  const scarf = group(chest, 'Vermilion scarf', 0, 0.216, 0),
    ends = []
  // One continuous folded scarf, so the crossing folds never fight for depth.
  const folds = [
    [0.151, -0.062, 0.62],
    [0.218, -0.085, 0.78],
    [0.249, -0.064, 1.06],
    [0.26, -0.032, 1.02],
    [0.242, -0.016, 0.64],
    [0.259, -0.002, 1.11],
    [0.263, 0.019, 1.18],
    [0.244, 0.033, 0.7],
    [0.254, 0.057, 1.14],
    [0.242, 0.077, 1.21],
    [0.19, 0.09, 1.02],
    [0.151, 0.06, 0.7],
  ]
  const weave = [],
    quads = [],
    hues = [],
    N = 44
  folds.forEach(([radius, y, shade], j) => {
    for (let i = 0; i < N; i++) {
      const a = (i * tau) / N,
        dip = 0.022 * cos(a * 2) + 0.036 * sin(a * 2 + 1.4 * y) * (1 - Math.abs(y) * 3.1)
      const r = radius + 0.007 * sin(a * 4 + j * 0.37)
      weave.push(r * sin(a), y - dip, (r - 0.014) * cos(a))
      const intensity = shade * (0.945 + 0.054 * cos(i * 2.22 + 0.72 * j))
      hues.push(intensity, intensity, intensity)
      const k = j * N + i,
        next = j * N + ((i + 1) % N),
        step = N * folds.length
      quads.push(k, next, (next + N) % step, k, (next + N) % step, (k + N) % step)
    }
  })
  mesh(scarf, 0xf52c1b, weave, quads, hues)
  for (let s of both) {
    const q = group(scarf, 'Flying silk ' + s, s * 0.073, 0.014, -0.18)
    ends.push(q)
    const l = s < 0 ? 0.48 : 0.64
    lock(
      q,
      red,
      [
        [0, 0, 0],
        [s * 0.048, -0.132, -0.099],
        [s * 0.079, -0.31, -0.177],
        [s * 0.103, -l * 0.87, -0.218],
        [s * 0.114, -l, -0.232],
      ],
      [0.067, 0.084, 0.086, 0.085, 0.083],
      0.105,
      [1, 0, 0],
      8,
    )
    for (let j = -3; j <= 3; j++) {
      const x = s * 0.114 + 0.022 * j
      stick(
        q,
        ember,
        [x, -l + 0.014, -0.23],
        [x + 0.006, -l - 0.027 - 0.013 * cos(j * 2), -0.244],
        0.009,
        0.006,
        4,
      )
    }
  }
  knot(chest, 0, 0.088, 0.217, 1.1)
  for (let s of both) tassel(chest, 0.03 * s, 0.065, 0.219, 0.91).rotation.x = -0.31
  return { scarf, ends }
}
function legs(a) {
  for (const s of both) {
    const leg = group(a, 'Gaiter ' + s, s * 0.139, 0, s * 0.026)
    leg.rotation.y = 0.15 * s
    form(
      leg,
      0xe5b270,
      [
        [0.358, 0.085, 0.105],
        [0.391, 0.12, 0.125],
        [0.46, 0.149, 0.162],
        [0.56, 0.135, 0.141],
        [0.658, 0.094, 0.098],
      ],
      16,
      (v, a, t, r) => {
        const k = 1 + 0.07 * sin(6 * a) * sin(pi * t)
        v.x *= k
        v.z *= k
        r.multiplyScalar(0.76 + 0.2 * sin(t * pi) + 0.12 * sin(6 * a))
      },
    )
    stick(leg, skin, [0, 0.259, 0], [0, 0.371, 0], 0.076, 0.092)
    form(
      leg,
      boot,
      [
        [0.024, 0.117, 0.177, 0, 0.044],
        [0.084, 0.116, 0.166, 0, 0.041],
        [0.132, 0.105, 0.134, 0, 0.021],
        [0.201, 0.088, 0.092],
        [0.29, 0.103, 0.101],
        [0.32, 0.114, 0.113],
      ],
      14,
    )
    form(
      leg,
      ink,
      [
        [0, 0.113, 0.173, 0, 0.048],
        [0.038, 0.12, 0.18, 0, 0.048],
      ],
      14,
    )
    for (let i of both)
      form(
        leg,
        boot,
        [
          [0.027, 0.057, 0.076, 0.051 * i, 0.151],
          [0.08, 0.056, 0.078, 0.051 * i, 0.146],
          [0.13, 0.05, 0.056, 0.049 * i, 0.11],
          [0.15, 0.041, 0.047, 0.037 * i, 0.066],
        ],
        10,
      )
    line(
      leg,
      ink,
      [
        [0, 0.036, 0.228],
        [0, 0.091, 0.22],
        [0, 0.131, 0.17],
        [0, 0.143, 0.115],
      ],
      0.005,
      8,
    )
    for (let j = 0; j < 3; j++)
      line(
        leg,
        j === 1 ? ember : ox,
        Array.from({ length: 21 }, (_, i) => [
          0.106 * sin((i * pi) / 10),
          0.212 + 0.027 * j + 0.027 * sin((i * pi) / 10) * (j === 1 ? 1 : -1),
          0.105 * cos((i * pi) / 10),
        ]),
        0.012,
        22,
      )
    contact(leg, 0, 0.005, 0.047, 0.2, 0.28, 0.83)
  }
}
export function girl() {
  const a = group(world, 'Coco', -0.754, 0, 0.944)
  a.rotation.y = 0.675
  contact(a, 0, 0.005, 0, 0.56, 0.39, 0.66)
  legs(a)
  const pivot = group(a, 'Waist', 0, 0.54, 0),
    chest = group(pivot, 'Indigo mantle', 0, 0.246, 0)
  stick(chest, skin, [0, 0.179, 0], [0, 0.39, 0], 0.097, 0.088, 20)
  const head = face(chest),
    silk = coat(chest)
  const mitt = group(a, 'Palm'),
    grip = group(a, 'Umbrella grip'),
    elbow = group(a, 'Elbow')
  oval(mitt, skin, 0, 0, 0, 0.069, 0.047, 0.067, 1)
  for (let i = -1; i <= 1; i++) oval(mitt, skin, 0.047, -0.005, 0.031 * i, 0.047, 0.036, 0.021)
  oval(mitt, skin, 0.005, -0.01, 0.054, 0.043, 0.034, 0.029)
  const segments = []
  for (const [u, v, c] of [
    [0.126, 0.095, navy],
    [0.074, 0.044, skin],
    [0.088, 0.083, 0x59252a],
  ]) {
    const m = stick(a, c, [0, 0, 0], [0, 1, 0], u, v, 12)
    m.userData.joint = true
    segments.push(m)
  }
  oval(elbow, navy, 0, 0, 0, 0.098)
  for (const s of both) oval(chest, navy, s * 0.205, 0.066, 0.029, 0.118, 0.118, 0.124)
  stick(chest, navy, [-0.184, 0.064, 0], [-0.399, -0.057, 0.109], 0.12, 0.107, 12)
  oval(chest, navy, -0.399, -0.057, 0.109, 0.103)
  const holding = group(chest, 'Holding forearm', -0.399, -0.057, 0.109)
  stick(holding, skin, [0, 0, 0], [-0.164, 0.217, 0.206], 0.071, 0.052)
  stick(holding, ox, [-0.109, 0.144, 0.137], [-0.131, 0.173, 0.164], 0.062, 0.061)
  oval(grip, skin, 0, 0, 0, 0.068, 0.081, 0.067)
  for (let j = 0; j < 4; j++) oval(grip, skin, 0.019, -0.048 + 0.03 * j, 0.046, 0.052, 0.021, 0.029)
  oval(grip, skin, 0.03, 0.054, 0.018, 0.048, 0.036, 0.051)
  function link(mesh, p, q) {
    const v = q.clone().sub(p)
    mesh.position.lerpVectors(p, q, 0.5)
    mesh.scale.y = v.length()
    mesh.quaternion.setFromUnitVectors(up, v.normalize())
  }
  function reach(pt, pet, rest = false) {
    const local = (v) => a.worldToLocal(chest.localToWorld(v))
    const held = V(-0.168, 0.227, 0.211)
    if (rest)
      holding.quaternion.setFromUnitVectors(held.clone().normalize(), V(-0.17, -0.293, 0.023).normalize())
    grip.position.copy(a.worldToLocal(holding.localToWorld(held)))
    const S = local(V(0.227, 0.068, 0.049)),
      end = local(rest ? V(0.55, -0.298, 0.109) : V(0.359, -0.155, 0.151))
    end.lerp(a.worldToLocal(pt.clone()), pet)
    end.y += 0.161 * sin(pi * pet)
    const delta = end.clone().sub(S),
      length = delta.length(),
      axis = delta.normalize()
    const bend = rest ? V(0.65, 0.44, 0.04) : V(0.68, -0.78 + pet * 0.87, -0.34)
    bend.addScaledVector(axis, -bend.dot(axis)).normalize()
    const e = S.clone()
      .lerp(end, 0.5)
      .addScaledVector(bend, Math.sqrt(Math.max(0.006, 0.242 ** 2 - length ** 2 * 0.25)))
    elbow.position.copy(e)
    mitt.position.copy(end)
    mitt.rotation.z = -1.21 * (1 - pet)
    mitt.rotation.y = -0.75 * pet
    const wrist = end.clone().lerp(e, 0.11)
    wrist.y += 0.012 * pet
    link(segments[0], S, e)
    link(segments[1], e, wrist)
    link(segments[2], e, e.clone().lerp(wrist, 0.27))
    return length
  }
  return { a, pivot, chest, mitt, grip, segments, reach, ...head, ...silk }
}
