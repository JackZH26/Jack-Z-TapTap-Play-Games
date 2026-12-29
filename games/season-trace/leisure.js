import * as T from './vendor/three.module.js'

const { sin, cos, atan2, acos, hypot, PI } = Math

const base = new T.Matrix4(),
  frame = new T.Matrix4(),
  head = new T.Matrix4()

const palm = new T.Vector3(),
  collar = new T.Vector3()

const iron = '#303437',
  brass = '#c99345',
  white = '#fff4d9',
  dark = '#422417'

function line(b, m, c, x, y, z, u, v, w, r) {
  const dx = u - x,
    dy = v - y,
    dz = w - z,
    length = hypot(dx, dy, dz)
  length < 0.00001 ||
    b.add('tube', c, (x + u) / 2, (y + v) / 2, (z + w) / 2, r, length, r, 0, atan2(dx, dz), acos(dy / length), m)
}

export function terraceCafe(b, world, cup, a, t) {
  const side = Math.sign(a.yaw)
  const piece = (g, c, x, y, z, w, h, d, roll = 0, yaw = 0, pitch = 0) =>
    b.add(g, c, x, y, z, w, h, d, roll, yaw, pitch, world)
  const board = (c, x, y, z, w, h, d) => piece('box', c, x, y, z, w, h, d)
  piece('shadow', iron, 0, 0.001, 0, 0.61, 1, 0.55)
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) {
      line(b, world, iron, 0.14 * s, 0, 0.136 * j, 0.114 * s, 0.244, 0.094 * j, 0.019)
      piece('shadow', iron, 0.14 * s, 0.002, 0.136 * j, 0.102, 1, 0.086)
    }
    board(iron, 0.115 * s, 0.217, 0, 0.021, 0.025, 0.27)
    line(b, world, iron, 0.126 * s, 0.206, -0.107, 0.126 * s, 0.522, -0.152, 0.019)
  }
  for (let j = 0; j < 3; j++) {
    const z = -0.132 - 0.009 * j,
      y = 0.375 + 0.058 * j
    board(1 === j ? '#b6753f' : '#a66331', 0, y, z, 0.304, 0.048, 0.021)
    for (const s of [-1, 1]) {
      piece('orb', brass, 0.126 * s, y, z + 0.01, 0.012, 0.012, 0.008)
    }
  }
  piece('pouch', dark, 0, 0.234, 0, 0.303, 0.021, 0.254)
  piece('pouch', '#596558', 0, 0.251, 0.016, 0.285, 0.026, 0.242)
  const x = 0.15 * side,
    z = 0.427
  const disc = (c, y, d, h) => piece('tube', c, x, y, z, d, h, d)
  piece('shadow', iron, x, 0.002, z, 0.455, 1, 0.455)
  piece('shade', iron, 0, 0.232, 0, 0.36, 0.053, 0.317)
  piece('shade', iron, 0, 0.428, -0.14, 0.355, 0.203, 0.032)
  piece('shade', iron, x, 0.425, z, 0.36, 0.028, 0.36)
  piece('shade', iron, x, 0.21, z, 0.049, 0.51, 0.049)
  disc(iron, 0.012, 0.175, 0.024)
  disc(iron, 0.212, 0.037, 0.4)
  disc(brass, 0.064, 0.047, 0.019)
  disc(brass, 0.392, 0.105, 0.026)
  disc(dark, 0.414, 0.355, 0.03)
  disc('#a66331', 0.433, 0.351, 0.011)
  for (let j = -2; j <= 2; j++) {
    board('#754520', x + 0.058 * j, 0.439, z, 0.003, 0.001, 0.345 * Math.sqrt(1 - (j * j) / 9))
  }
  disc(white, 0.444, 0.157, 0.011)
  disc('#ded5bf', 0.45, 0.122, 0.002)
  for (let j = -2; j <= 2; j++) {
    piece(
      'orb',
      j % 2 ? '#ce7324' : '#e49d41',
      x + 0.019 * j,
      0.462,
      z + 0.006 * j * j,
      0.034,
      0.039 - 0.003 * j * j,
      0.066 - 0.006 * j * j,
      0,
      0.33 * j,
    )
  }
  piece('box', '#d8c7a6', x - 0.1 * side, 0.441, z, 0.048, 0.005, 0.139, 0, 0.116)
  board(iron, x - 0.097 * side, 0.445, z, 0.009, 0.004, 0.122)
  const mug = frame.multiplyMatrices(world, cup)
  const part = (g, c, u, y, w, d, h, p, tilt = 0) => b.add(g, c, u, y, w, d, h, p, 0, 0, tilt, mug)
  part('tube', white, 0, 0, 0, 0.085, 0.082, 0.085)
  part('tube', '#145151', 0, -0.009, 0, 0.086, 0.027, 0.086)
  part('tube', brass, 0, 0.027, 0, 0.086, 0.004, 0.086)
  part('tube', dark, 0, 0.041, 0, 0.075, 0.002, 0.075)
  part('ring', '#d59c60', 0, 0.042, 0, 0.066, 0.066, 0.009, PI / 2)
  part('ring', white, 0.048, 0.001, 0, 0.058, 0.06, 0.055)
  part('orb', iron, 0.063, 0.003, 0.018, 0.032, 0.027, 0.029)
  if (a.sip < 0.85) {
    const size = 1 - a.sip
    for (let i = 0; i < 3; i++) {
      const p = (0.86 * t + i / 3 + a.seed) % 1,
        r = (0.012 + 0.011 * p) * sin(PI * p) * size
      r > 0.001 &&
        part('steam', white, 0.011 * sin(6 * p + t), 0.044 + 0.13 * p, 0.005 * cos(7 * p), r, 2.3 * r, r)
    }
  }
}

export function companion(b, world, bones, a, t, X, Z, H) {
  const { x, yaw, z, step, speed, sniff } = a.dog,
    s = a.side
  const ginger = a.idx % 3 !== 0
  const coat = ginger ? '#b86223' : '#393b43',
    light = ginger ? '#ed9f45' : '#86817b',
    bib = '#ffefcf',
    ink = '#161619'
  const bob = 0.013 * speed * sin(2 * step)
  base.makeScale(H, H, H).setPosition(X, 0.068, Z)
  frame.makeRotationY(yaw).setPosition(x, bob, z).premultiply(base)
  const ball = (c, u, v, w, dx, dy, dz, roll = 0, tilt = 0, m = frame) =>
    b.add(dx > 0.065 ? 'knit' : 'orb', c, u, v, w, dx, dy, dz, roll, 0, tilt, m)
  b.add('shadow', ink, 0, 0.002 - bob, 0, 0.32, 1, 0.54, 0, 0, 0, frame)
  b.add('shade', ink, 0, 0.18, 0, 0.158, 0.19, 0.35, 0, 0, 0.16 * sniff, frame)
  ball(coat, 0, 0.178, 0, 0.141, 0.151, 0.303, 0, 0.17 * sniff)
  ball(bib, 0, 0.163, 0.069, 0.139, 0.143, 0.198)
  ball(coat, 0, 0.218, -0.008, 0.145, 0.101, 0.287, 0, 0.17 * sniff)
  ball(light, 0, 0.184, -0.103, 0.15, 0.158, 0.143)
  for (const j of [-1, 1]) {
    for (const k of [-1, 1]) {
      const stride = sin(step) * j * k * speed,
        lift = Math.max(0, cos(step) * j * k) * speed
      const u = 0.047 * j,
        w = 0.099 * k + 0.014 * k,
        y = 0.017 + 0.046 * lift - bob,
        paw = w + 0.062 * stride
      const knee = w + 0.028 * stride + (k < 0 ? 0.027 : -0.014)
      const joint = 0.085 + 0.018 * lift
      ball(k > 0 ? bib : coat, u, 0.147, w, 0.069, 0.104, 0.081, 0, -0.32 * stride)
      line(b, frame, k > 0 ? light : coat, u, 0.159, w, u, joint, knee, 0.051)
      ball(light, u, joint, knee, 0.048, 0.05, 0.051)
      line(b, frame, bib, u, joint, knee, u, y, paw, 0.033)
      b.add('shadow', ink, u, 0.002 - bob, paw, 0.085 * (1 - 0.75 * lift), 1, 0.103, 0, 0, 0, frame)
      b.add('shade', ink, u, (0.159 + y) / 2, (w + paw) / 2, 0.048, 0.195, 0.055, 0, 0, -0.31 * stride, frame)
      ball(bib, u, y, paw + 0.009, 0.047, 0.034, 0.069)
    }
  }
  let u = 0,
    y = 0.204,
    w = -0.114
  for (let i = 1; i <= 6; i++) {
    const p = i / 6,
      dx = 0.069 * sin(8.5 * t + a.seed) * p,
      dy = 0.204 + 0.124 * p,
      dz = -0.114 - 0.096 * sin(2.58 * p)
    line(b, frame, i < 5 ? coat : bib, u, y, w, dx, dy, dz, 0.047)
    ball(i < 5 ? light : bib, dx, dy, dz, 0.054, 0.053, 0.054)
    u = dx
    y = dy
    w = dz
  }
  const turn = 0.12 * sin(2.6 * t + a.seed) - 0.16 * s
  const dip = 1.26 * sniff - 0.18 + 0.048 * cos(3.6 * t)
  head
    .makeRotationY(turn)
    .multiply(base.makeRotationX(dip))
    .setPosition(0, 0.212 - 0.052 * sniff, 0.095 + 0.041 * sniff)
    .premultiply(frame)
  b.add('shade', ink, 0, 0.08, 0.085, 0.168, 0.196, 0.23, 0, 0, 0, head)
  const face = (c, u, v, w, dx, dy, dz, roll = 0, tilt = 0) => ball(c, u, v, w, dx, dy, dz, roll, tilt, head)
  face(bib, 0, 0.021, 0.031, 0.147, 0.164, 0.145)
  b.add('tube', '#b72f20', 0, 0.05, 0.044, 0.155, 0.029, 0.15, 0, 0, 0.21, head)
  face(brass, 0, 0.036, 0.119, 0.029, 0.035, 0.011)
  face(coat, 0, 0.096, 0.065, 0.169, 0.145, 0.16)
  for (const j of [-1, 1]) {
    b.add('cone', coat, 0.055 * j, 0.161, 0.042, 0.071, 0.099, 0.054, 0.25 * -j, 0, -0.12, head)
    b.add('cone', '#743b2b', 0.055 * j, 0.161, 0.054, 0.048, 0.066, 0.041, 0.25 * -j, 0, -0.12, head)
    face(light, 0.046 * j, 0.085, 0.111, 0.068, 0.072, 0.046)
    face(ink, 0.034 * j, 0.103, 0.136, 0.019, 0.022, 0.016)
    face(white, 0.034 * j - 0.003, 0.108, 0.144, 0.005, 0.005, 0.003)
  }
  for (const j of [-1, 1]) {
    face(light, 0.035 * j, 0.124, 0.131, 0.028, 0.012, 0.012, -0.28 * j)
    face(bib, 0.036 * j, 0.06, 0.13, 0.062, 0.043, 0.027, 0.39 * j)
  }
  face(bib, 0, 0.122, 0.131, 0.026, 0.077, 0.028)
  face(ink, 0, 0.052, 0.146, 0.074, 0.027, 0.07)
  face('#dc786d', 0, 0.042, 0.17, 0.029, 0.027, 0.038, 0, -0.32)
  face(bib, 0, 0.073, 0.149, 0.091, 0.052, 0.085)
  face(ink, 0, 0.087, 0.185, 0.044, 0.031, 0.026)
  collar.set(0.056 * -s, 0.064, 0.009).applyMatrix4(head)
  palm
    .set(0.181 * s, 0.449, 0.029)
    .applyMatrix4(bones[s < 0 ? 5 : 11])
    .applyMatrix4(world)
  const sag = Math.min(0.14, Math.max(0.018, 0.43 * (0.59 - palm.distanceTo(collar) / H))) * H
  b.add('ring', dark, palm.x, palm.y, palm.z, 0.081 * H, 0.082 * H, 0.044 * H)
  b.add('orb', brass, collar.x, collar.y, collar.z, 0.026 * H, 0.027 * H, 0.026 * H)
  u = palm.x
  y = palm.y
  w = palm.z
  for (let j = 1; j <= 10; j++) {
    const p = j / 10,
      dx = palm.x + (collar.x - palm.x) * p,
      dy = palm.y + (collar.y - palm.y) * p - 4 * p * (1 - p) * sag,
      dz = palm.z + (collar.z - palm.z) * p + 0.049 * sin(PI * p) * H
    line(b, null, 10 === j ? brass : '#812d15', u, y, w, dx, dy, dz, 0.009 * H)
    u = dx
    y = dy
    w = dz
  }
}
