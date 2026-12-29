import { V, group, world, contact, pi, cos, sin } from '../../grove/common.js'
import {
  both,
  oval,
  line,
  form,
  stick,
  lock,
  knot,
  tassel,
  gaze,
  ivory,
  red,
  ember,
  ox,
  gold,
  ink,
  unlit,
  box,
} from './forms.js'
import { lantern } from './relics.js'
const black = 0x27212a,
  umber = 0x503032,
  tan = 0xc76c36,
  milk = 0xffe4b2
function legs(a) {
  for (let s of both)
    for (let front of both) {
      const fore = front > 0
      const q = group(
        a,
        (fore ? 'Forepaw ' : 'Hindpaw ') + s,
        0.103 * s,
        0,
        (fore ? 0.238 : -0.248) - s * 0.038,
      )
      form(
        q,
        0xffffff,
        fore
          ? [
              [0.04, 0.046, 0.053, 0, 0.012],
              [0.114, 0.043, 0.046],
              [0.16, 0.041, 0.043],
              [0.271, 0.045, 0.053, 0, -0.017],
              [0.322, 0.054, 0.063, 0, -0.022],
              [0.398, 0.076, 0.088, 0, -0.008],
              [0.493, 0.087, 0.096],
              [0.557, 0.059, 0.061],
            ]
          : [
              [0.043, 0.049, 0.055, 0, -0.053],
              [0.107, 0.044, 0.047, 0, -0.082],
              [0.194, 0.041, 0.043, 0, -0.104],
              [0.226, 0.051, 0.055, 0, -0.095],
              [0.303, 0.069, 0.076, 0, -0.019],
              [0.357, 0.088, 0.111, 0, 0.006],
              [0.446, 0.097, 0.123, 0, -0.022],
              [0.521, 0.087, 0.098, 0, -0.031],
              [0.557, 0.061, 0.077, 0, -0.034],
            ],
        12,
        (v, a, t, r, i) => {
          r.setHex(i < 2 ? milk : i < 4 ? tan : i === 4 ? umber : black)
          if (i === 1 || i === 4) v.y += 0.011 * cos(a * 5)
        },
      )
      let z = fore ? 0.052 : 0
      oval(q, milk, 0, 0.049, z, 0.066, 0.047, 0.092)
      for (let j = -1; j <= 1; j++)
        oval(q, ivory, j * 0.039, 0.034, z + 0.061 - 0.012 * j * j, 0.027, 0.034, 0.044)
      contact(q, 0, 0.005, z, 0.116, 0.157, 0.93)
    }
}
function plume(b) {
  const tail = group(b, 'Plume', 0, 0.051, -0.37)
  tail.scale.setScalar(0.92)
  // Spiral swept in the sagittal plane, tapering into a white hooked tip.
  const P = [
    [0, 0, 0],
    [0, 0.048, -0.126],
    [0, 0.149, -0.225],
    [0, 0.274, -0.26],
    [0, 0.39, -0.221],
    [0, 0.475, -0.13],
    [0, 0.5, -0.018],
    [0, 0.472, 0.086],
    [0, 0.401, 0.145],
    [0, 0.325, 0.151],
    [0, 0.285, 0.115],
  ]
  const width = [0.063, 0.083, 0.1, 0.101, 0.11, 0.112, 0.104, 0.093, 0.076, 0.049, 0.005]
  const base = lock(tail, 0xffffff, P, width, 1.08, [1, 0, 0], 14)
  const colors = base.geometry.attributes.color
  for (let i = 0; i < colors.count; i++) {
    const isWhite = i / 14 >= 4.9 && i / 14 < 9.2 && cos((i * pi) / 7) < 0.17
    colors.setXYZ(i, ...(isWhite ? [1, 0.78, 0.46] : [0.021, 0.014, 0.023]))
  }
  for (let j = 1; j <= 8; j++) {
    for (let i = 0; i < 7; i++) {
      const a = (2 * pi * i) / 7 + j * 0.72
      const point = (idx, w) => {
        const v = V(...P[idx]),
          t = V(...P[Math.min(10, idx + 1)])
            .sub(V(...P[Math.max(0, idx - 1)]))
            .normalize()
        return v.addScaledVector(V(cos(a), -t.z * sin(a), t.y * sin(a)), w * width[idx]).toArray()
      }
      const pale = j >= 4 && sin(a) < (j === 4 ? -0.45 : 0.31)
      let c = pale ? (i % 3 ? milk : ivory) : i % 3 ? black : umber
      lock(
        tail,
        c,
        [point(j - 1, 0.76), point(j, 1.02), point(j + 1, 1.15)],
        [0.032, 0.051, 0.003],
        0.52,
        [sin(a), -cos(a), 0.13],
        6,
      )
    }
  }
  return tail
}
function skull(neck) {
  const head = group(neck, 'Songzi head', 0, 0.141, 0.118),
    eyes = [],
    ears = []
  oval(head, black, 0, 0, 0, 0.193, 0.176, 0.182, 2)
  for (let s of both) {
    const ear = group(head, s < 0 ? 'Upright ear' : 'Folded ear', s * 0.121, 0.115, -0.042)
    ears.push(ear)
    const folded = s > 0
    const rows = folded
      ? [
          [-0.051, 0.05, 0.042],
          [0.028, 0.085, 0.055],
          [0.088, 0.07, 0.049, 0.023, 0.019],
          [0.112, 0.044, 0.033, 0.035, 0.042],
        ]
      : [
          [-0.038, 0.06, 0.035],
          [0.022, 0.078, 0.046],
          [0.115, 0.055, 0.03, -0.014],
          [0.209, 0.007, 0.005, -0.022],
        ]
    form(ear, black, rows, 10)
    if (folded) {
      lock(
        ear,
        0x382630,
        [
          [0.018, 0.082, 0.015],
          [0.054, 0.093, 0.055],
          [0.077, 0.046, 0.102],
          [0.095, -0.038, 0.108],
          [0.092, -0.065, 0.104],
        ],
        [0.049, 0.078, 0.076, 0.043, 0.008],
        0.52,
      )
    } else {
      form(
        ear,
        0xb25b42,
        [
          [0.004, 0.038, 0.009, 0, 0.042],
          [0.05, 0.05, 0.011, -0.009, 0.039],
          [0.169, 0.005, 0.005, -0.021, 0.016],
        ],
        9,
      )
      for (let j = 0; j < 3; j++)
        lock(
          ear,
          tan,
          [
            [0.034 - 0.019 * j, -0.01, 0.051],
            [0.025 - 0.02 * j, 0.055 - 0.008 * j, 0.055],
          ],
          [0.016, 0.001],
        )
    }
    eyes.push(gaze(head, s, true))
    lock(
      head,
      milk,
      [
        [s * 0.043, 0.053, 0.164],
        [s * 0.078, 0.073, 0.15],
        [s * 0.114, 0.078, 0.125],
      ],
      [0.005, 0.019, 0.006],
      0.79,
      [0, 1, 0],
    )
    oval(head, milk, s * 0.088, -0.074, 0.079, 0.104, 0.083, 0.107)
    for (let j = 0; j < 4; j++) {
      const y = 0.016 - 0.037 * j
      const c = [umber, tan, milk, ivory][j]
      lock(
        head,
        c,
        [
          [0.078 * s, y, 0.137],
          [s * 0.147, y - 0.019, 0.092],
          [s * (0.226 - 0.006 * j), y - 0.065, 0.039],
        ],
        [0.028, 0.054, 0.0015],
        1.38,
        [0, 1, 0],
      )
    }
  }
  // Long muzzle with a continuous tapered bridge.
  const muzzle = group(head, 'Muzzle', 0, -0.062, 0.111)
  muzzle.rotation.x = pi / 2
  form(
    muzzle,
    0xffffff,
    [
      [0, 0.119, 0.092],
      [0.048, 0.118, 0.086],
      [0.116, 0.099, 0.063],
      [0.169, 0.085, 0.054],
      [0.206, 0.063, 0.043],
      [0.222, 0.033, 0.03],
    ],
    16,
    (v, a, t, r) => r.setHex(cos(a) < -0.65 && t < 0.7 ? 0xb66535 : milk),
  )
  oval(head, ink, 0, -0.033, 0.316, 0.048, 0.031, 0.031)
  oval(head, unlit(0xe9c79f), -0.012, -0.017, 0.34, 0.009, 0.003, 0.005)
  const mouth = group(head, 'Jaw', 0, -0.102, 0.133)
  oval(mouth, ivory, 0, -0.018, 0.077, 0.074, 0.033, 0.102)
  oval(mouth, ink, 0, 0.004, 0.078, 0.081, 0.023, 0.106)
  oval(mouth, 0xe56c66, 0, -0.013, 0.175, 0.033, 0.027, 0.032)
  for (const s of both) {
    line(
      head,
      ink,
      [
        [s * 0.138, -0.077, 0.151],
        [s * 0.109, -0.102, 0.189],
        [s * 0.083, -0.111, 0.226],
        [s * 0.06, -0.11, 0.293],
        [0, -0.105, 0.327],
      ],
      0.005,
      10,
    )
    for (let j = 0; j < 3; j++)
      oval(head, 0x924825, s * (0.094 - 0.008 * j), -0.073 + 0.011 * (j % 2), 0.241 + j * 0.019, 0.004)
  }
  return { head, ears, eyes, mouth }
}
function saddle(b) {
  const pad = group(b, 'Lamp pad', 0, 0.158, -0.022)
  box(pad, 0x532b23, 0, 0.017, 0, 0.318, 0.049, 0.231)
  for (let s of both) {
    box(pad, 0x693628, s * 0.161, -0.045, 0, 0.038, 0.148, 0.23).rotation.z = s * 0.117
    line(
      pad,
      red,
      [
        [s * 0.178, -0.004, -0.123],
        [s * 0.185, -0.111, -0.11],
        [s * 0.185, -0.116, 0],
        [s * 0.185, -0.11, 0.111],
        [s * 0.167, 0.009, 0.115],
      ],
      0.012,
      12,
    )
    for (let j of both) {
      oval(pad, gold, s * 0.185, -0.063, 0.074 * j, 0.009, 0.017, 0.017)
      line(
        b,
        red,
        [
          [s * 0.151, 0.136, -0.022 + j * 0.09],
          [s * 0.168, 0.008, -0.022 + j * 0.09],
          [s * 0.128, -0.109, -0.022 + j * 0.09],
          [0, -0.168, -0.022 + j * 0.09],
        ],
        0.018,
        10,
      )
    }
    line(
      b,
      ember,
      [
        [0, -0.061, 0.411],
        [s * 0.153, 0.001, 0.356],
        [s * 0.201, 0.061, 0.239],
        [s * 0.17, 0.141, 0.069],
      ],
      0.014,
    )
    line(
      b,
      ox,
      [
        [0, -0.076, 0.407],
        [s * 0.153, -0.015, 0.353],
        [s * 0.201, 0.045, 0.239],
        [s * 0.17, 0.126, 0.069],
      ],
      0.009,
    )
    tassel(pad, 0.19 * s, -0.104, 0.09, 0.78)
  }
  knot(b, 0, -0.062, 0.41, 0.76)
  tassel(b, 0, -0.068, 0.409, 0.73)
  stick(pad, gold, [0, 0.034, 0], [0, 0.068, 0], 0.046)
  const socket = group(pad, 'Lamp socket', 0, 0.068, 0)
  socket.rotation.y = pi / 2
  return lantern(socket)
}
export function dog() {
  const a = group(world, 'Songzi', 0.274, 0, 1.136)
  a.rotation.y = -1.255
  contact(a, 0, 0.008, 0, 0.427, 0.646, 0.73)
  legs(a)
  const b = group(a, 'Withers', 0, 0.458, 0)
  const trunk = group(b, 'Brindle', 0, 0, 0)
  trunk.rotation.x = pi / 2
  form(
    trunk,
    0xffffff,
    [
      [-0.422, 0.021, 0.033],
      [-0.376, 0.125, 0.132],
      [-0.29, 0.172, 0.162],
      [-0.162, 0.151, 0.146, 0, -0.011],
      [-0.057, 0.149, 0.153, 0, -0.004],
      [0.104, 0.165, 0.172],
      [0.213, 0.183, 0.205, 0, 0.008],
      [0.312, 0.154, 0.177],
      [0.387, 0.088, 0.134],
      [0.408, 0.024, 0.063],
    ],
    18,
    (v, a, t, r, i, j) => {
      r.setHex(
        (cos(a) > 0.52 && i > 2) || i >= 8 ? milk : cos(a) > 0.21 ? tan : (j + i * 5) % 7 ? black : umber,
      )
    },
  )
  const neck = group(b, 'Ruff', 0, 0.094, 0.255)
  oval(neck, black, 0, 0.027, 0.026, 0.156, 0.15, 0.152)
  oval(neck, milk, 0, -0.001, 0.079, 0.143, 0.161, 0.112)
  for (let s of both)
    for (let j = 0; j < 4; j++) {
      const z = 0.094 - 0.051 * j
      lock(
        neck,
        j < 2 ? ivory : black,
        [
          [s * 0.077, 0.082, z],
          [s * 0.137, 0.024, z],
          [s * 0.161, -0.051, z - 0.05],
        ],
        [0.025, 0.052, 0.004],
        1,
        [0, 0, 1],
      )
    }
  const tail = plume(b)
  return { a, b, neck, tail, links: [tail], ...skull(neck), ...saddle(b) }
}
