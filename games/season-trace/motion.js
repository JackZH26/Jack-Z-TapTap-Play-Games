import * as T from './vendor/three.module.js'

const { sin, cos, exp, min, max, sqrt, abs } = Math

const v = (...xyz) => new T.Vector3(...xyz)

const bind = [v(0, 0.49, 0), v(0, 0.555, 0), v(0, 0.838, -0.016)]

for (const s of [-1, 1]) {
  bind.push(
    v(0.092 * s, 0.783, -0.021),
    v(0.14 * s, 0.629, -0.039),
    v(0.171 * s, 0.489, 0.002),
    v(0.058 * s, 0.5, -0.009),
    v(0.078 * s, 0.274, 0.004),
    v(0.102 * s, 0.076, -0.019),
  )
}

const quat = new T.Quaternion(),
  rot = new T.Euler(),
  tmp = v(),
  offset = v()

const m = Array.from(bind, () => new T.Matrix4())

const identity = new T.Matrix4()

function joint(j, parent, x, y, z) {
  const p = bind[j],
    a = m[j]
  a.makeRotationFromEuler(rot.set(x, y, z, 'YXZ'))
  a.setPosition(offset.copy(p).sub(tmp.copy(p).applyMatrix4(a)))
  return a.premultiply(parent)
}

const diff = v(),
  normal = v(),
  axis = v(),
  origin = v(),
  target = v(),
  mid = v(),
  hinge = v()

function segment(j, start, end) {
  const a = m[j],
    p = bind[j]
  quat.setFromUnitVectors(diff.subVectors(bind[j + 1], p).normalize(), normal.subVectors(end, start).normalize())
  a.makeRotationFromQuaternion(quat)
  a.setPosition(offset.copy(start).sub(tmp.copy(p).applyMatrix4(a)))
}

function bend(j, parent, goal, poleX, poleY, poleZ) {
  origin.copy(bind[j]).applyMatrix4(parent)
  target.copy(goal)
  const d = axis.subVectors(target, origin).length()
  axis.normalize()
  const a = bind[j].distanceTo(bind[j + 1]),
    b = bind[j + 1].distanceTo(bind[j + 2])
  const reach = min(d, a + b - 0.0001)
  const along = (a * a - b * b + reach * reach) / (2 * reach)
  hinge.set(poleX, poleY, poleZ)
  hinge.addScaledVector(axis, -hinge.dot(axis)).normalize()
  mid
    .copy(origin)
    .addScaledVector(axis, along)
    .addScaledVector(hinge, sqrt(max(0, a * a - along * along)))
  segment(j, origin, mid)
  segment(j + 1, mid, target)
}

function leg(j, foot, tilt, s) {
  bend(j, m[0], foot, 0.15 * s, 0, 1)
  const ankle = joint(j + 2, identity, tilt, 0.055 * s, 0)
  ankle.elements[12] += target.x - bind[j + 2].x
  ankle.elements[13] += target.y - bind[j + 2].y
  ankle.elements[14] += target.z - bind[j + 2].z
}

const center = v(),
  wrist = v(),
  hand = v(),
  cup = new T.Matrix4()

function holdCup(a, trunk, breath) {
  const tip = -0.47 * a.tip
  center.set(0, 0.884, 0.061).applyMatrix4(m[2])
  center.y -= 0.041 * cos(tip) + 0.0425 * sin(tip)
  center.z += 0.0425 * cos(tip) - 0.041 * sin(tip)
  local.set(0.115, 0.495 + 0.009 * sin(breath), 0.207)
  center.lerp(local, 1 - a.sip)
  center.z += 0.043 * sin(Math.PI * a.sip)
  cup.makeRotationX(tip).setPosition(center)
  hand.set(0.066, 0, 0).applyMatrix4(cup)
  wrist.copy(hand).add(
    local
      .set(0.018, -0.036 * a.sip, 0.016 * a.sip - 0.043)
      .normalize()
      .multiplyScalar(0.0493),
  )
  bend(9, trunk, wrist, 0.78, -1, -0.45)
  quat.setFromUnitVectors(diff.set(0.01, -0.04, 0.027).normalize(), normal.subVectors(hand, wrist).normalize())
  m[11].makeRotationFromQuaternion(quat)
  m[11].setPosition(offset.copy(wrist).sub(tmp.copy(bind[11]).applyMatrix4(m[11])))
  return cup
}

const states = new WeakMap()

const clamp = (x, lo, hi) => min(hi, max(lo, x))

const ease = (x) => x * x * (3 - 2 * x)

const local = v()

function stand(x, z, h, yaw) {
  return [-1, 1].map((s) => {
    const p = v(
      x + h * (0.094 * s * cos(yaw) - 0.019 * sin(yaw)),
      0,
      z - h * (0.094 * s * sin(yaw) + 0.019 * cos(yaw)),
    )
    return {
      p,
      from: p.clone(),
      to: p.clone(),
      u: 1,
      lift: 0,
      tilt: 0,
    }
  })
}

export function pose(a, x, z, h, t) {
  const id = a.idx,
    seed = a.seed ?? id,
    breath = t * (1.65 + (id % 9) * 0.04) + seed
  let st = states.get(a)
  if (
    !st ||
    t < st.time ||
    t - st.time > 0.32 ||
    abs(st.h - h) > 0.002 ||
    Math.hypot(x - st.x, z - st.z) > 0.42 * h
  ) {
    const yaw = a.yaw ?? 0.19 * sin(seed)
    st = {
      x,
      z,
      h,
      time: t,
      yaw,
      look: yaw,
      vx: 0,
      vz: 0,
      feet: stand(x, z, h, yaw),
      swing: -1,
      roll: 0,
      stride: 0,
      trailing: 0,
      chest: 0,
      arm: 0,
    }
    states.set(a, st)
  }
  const dt = t - st.time
  if (dt > 0) {
    const follow = 1 - exp(-11 * dt)
    st.vx += ((x - st.x) / (dt * h) - st.vx) * follow
    st.vz += ((z - st.z) / (dt * h) - st.vz) * follow
    st.x = x
    st.z = z
    st.time = t
  }
  const speed = min(0.96, Math.hypot(st.vx, st.vz)),
    travel = clamp(2.5 * speed, 0, 1)
  const rhythm = 0.5 + 0.5 * cos(t * (1.05 + (id % 5) * 0.094) + 2.11 * seed)
  const pause = ease(clamp((rhythm - 0.27) / 0.64, 0, 1)) * (1 - 0.35 * travel)
  const seated = 'cafe' === a.activity,
    chat = 'chat' === a.activity,
    walkingDog = 'dog' === a.activity
  const action =
    seated || chat || walkingDog || 'pace' === a.activity || a.studio || a.cue || a.passing || 5 === a.kind
      ? 0
      : 1 + (id % 4)
  const check = 1 === action ? pause : 0
  const adjust = 2 === action ? pause : 0
  const greet = 3 !== action || a.crew ? 0 : pause
  const turn = 4 === action ? pause : 0
  const scan =
    !a.crew || a.studio || a.cue || a.passing
      ? 0
      : 0.43 * Math.tanh(3.1 * sin(0.92 * t + seed)) * ease(clamp(0.65 + 0.64 * cos(1.31 * t + id), 0, 1))
  const eye =
    a.lead ??
    a.yaw ??
    -0.36 * check +
      0.47 * turn +
      0.28 * sin(0.78 * t + seed) +
      0.14 * sin(1.72 * t + id) +
      0.78 * Math.tanh(3 * st.vx)
  st.look += (eye + scan - st.look) * (1 - exp(-12 * dt))
  st.yaw += ((a.yaw ?? 0.69 * eye) - st.yaw) * (1 - exp(-4 * dt))
  const yaw = st.yaw,
    c = cos(yaw),
    u = sin(yaw)
  let far = 0.078,
    next = -1
  for (let i = 0; i < 2; i++) {
    const s = 2 * i - 1,
      f = st.feet[i]
    const dx = (x - f.p.x) / h + 0.094 * s * c - 0.019 * u,
      dz = (z - f.p.z) / h - 0.094 * s * u - 0.019 * c
    const d = Math.hypot(dx, dz) + 0.011 * s * Math.tanh(4 * (st.vx * c - st.vz * u))
    if (d > far) {
      far = d
      next = i
    }
  }
  if (st.swing < 0 && next >= 0) {
    st.swing = next
    const f = st.feet[next],
      s = 2 * next - 1
    f.from.copy(f.p)
    f.u = 0
    f.duration = clamp(0.341 - 0.22 * speed, 0.158, 0.32)
    const lead = 1.27 * f.duration
    f.to.set(
      x + h * (0.094 * s * c - 0.019 * u + st.vx * lead),
      0,
      z + h * (0.094 * -s * u - 0.019 * c + st.vz * lead),
    )
    const support = st.feet[1 - next].p
    const gap = (s * ((f.to.x - support.x) * c - (f.to.z - support.z) * u)) / h
    if (gap < 0.084) {
      f.to.x += s * (0.084 - gap) * c * h
      f.to.z -= s * (0.084 - gap) * u * h
    }
    f.height = clamp((f.to.distanceTo(f.p) / h) * 0.235, 0.018, 0.065)
  }
  if (st.swing >= 0) {
    const f = st.feet[st.swing]
    f.u = min(1, f.u + dt / f.duration)
    f.p.lerpVectors(f.from, f.to, ease(f.u))
    f.lift = f.height * sin(f.u * Math.PI) ** 2 * (1 + 0.23 * cos(f.u * Math.PI))
    f.tilt = 0.39 * sin(2 * Math.PI * f.u) * travel
    1 === f.u && (st.swing = -1)
  }
  const [l, r] = st.feet
  const phase = clamp((((r.p.z - l.p.z) * c + (r.p.x - l.p.x) * u) / h) * 4, -1, 1)
  const weight = clamp(19 * (l.lift - r.lift), -1, 1)
  const still = 1 - travel
  const shift = Math.tanh(1.7 * sin(0.82 * t + seed) + 0.45 * cos(1.38 * t + id))
  st.roll += (weight - st.roll) * (1 - exp(-14 * dt))
  st.stride += (travel - st.stride) * (1 - exp(-6.5 * dt))
  st.chest += (clamp(st.look - yaw, -0.7, 0.7) - st.chest) * (1 - exp(-6 * dt))
  const sway = (0.008 + 0.011 * still) * shift + 0.021 * st.roll,
    lean = (seated ? 0.12 - 0.17 * a.sip : chat ? 0.05 * a.talk : 0) + 0.076 * st.stride + 0.021 * cos(breath)
  const drive = st.swing < 0 ? 0 : (2 * st.swing - 1) * sin(Math.PI * st.feet[st.swing].u)
  st.arm += (0.75 * phase + 0.44 * drive - st.arm) * (1 - exp(-9 * dt))
  st.trailing += (st.arm - st.trailing) * (1 - exp(-6 * dt))
  const pelvis = joint(
    0,
    identity,
    0.015 + 0.018 * travel,
    0.135 * phase + 0.035 * shift * still,
    -0.054 * st.roll + 0.031 * shift * still,
  )
  pelvis.elements[12] += sway
  pelvis.elements[13] += -0.017 - 0.012 * st.stride + 0.202 * (l.lift + r.lift) + 0.003 * sin(breath)
  const fall = a.down || 0
  pelvis.elements[13] -= 0.285 * fall
  if (seated) {
    pelvis.elements[12] = 0
    pelvis.elements[13] = -0.202
  }
  for (let i = 0; !seated && i < 2; i++) {
    const f = st.feet[i],
      dx = (f.p.x - x) / h,
      dz = (f.p.z - z) / h
    const hip = origin.copy(bind[i ? 12 : 6]).applyMatrix4(pelvis)
    const horizontal = (hip.x - dx * c + dz * u) ** 2 + (hip.z - dx * u - dz * c) ** 2
    const drop = hip.y - 0.076 - f.lift - sqrt(max(0.078, 0.423 ** 2 - horizontal))
    drop > 0 && (pelvis.elements[13] -= drop)
  }
  const act = ease(a.act || 0),
    gesture = a.passing || 0
  const trunk = joint(
    1,
    pelvis,
    lean + 1.07 * fall + 0.023 * sin(breath) + 0.016 * st.arm,
    (chat ? 0.16 * a.side * a.talk : 0) -
      0.215 * st.arm +
      0.086 * sin(0.62 * breath) +
      0.21 * st.chest +
      0.14 * gesture,
    0.25 * fall + 0.067 * st.roll - 0.055 * shift + 0.018 * sin(breath),
  )
  joint(
    2,
    trunk,
    (chat
      ? 0.17 * a.nod
      : seated
        ? 0.16 - 0.11 * a.sip - 0.21 * a.tip
        : walkingDog
          ? 0.22 + 0.24 * a.dog.sniff
          : 0) -
      (a.crew && !a.studio ? 0.235 : 0.115) -
      lean +
      0.063 * cos(1.09 * breath) +
      0.34 * check +
      0.12 * adjust -
      0.085 * greet +
      0.051 * act,
    (chat ? 0.38 * a.side : walkingDog ? a.side * (0.29 + 0.2 * a.dog.sniff) : 0) +
      st.look -
      yaw +
      0.048 * sin(1.84 * breath) -
      0.15 * st.chest,
    -0.047 * cos(0.83 * breath),
  )
  for (let i = 0; i < 2; i++) {
    const s = 2 * i - 1,
      j = 3 + 6 * i,
      f = st.feet[i]
    const dx = (f.p.x - x) / h,
      dz = (f.p.z - z) / h
    local.set(dx * c - dz * u, 0.076 + f.lift, dx * u + dz * c)
    seated && local.set(0.098 * s, 0.076, 0.222 + 0.032 * s)
    if (fall) {
      local.z -= fall * (0.21 + 0.04 * s)
      local.x += 0.068 * s * fall
    }
    leg(j + 3, local, f.tilt, s)
    if (fall) {
      joint(j, trunk, -0.1 - 0.74 * fall, 0, s * (0.19 + 0.24 * fall))
      joint(j + 1, m[j], -0.36 - 0.45 * fall, 0, 0.18 * s)
      joint(j + 2, m[j + 1], -0.1, 0, 0)
      continue
    }
    if (seated) {
      if (1 === i) {
        holdCup(a, trunk, breath)
      } else {
        wrist.set(-0.119, 0.354, 0.132)
        bend(j, trunk, wrist, -0.63, -0.35, -1)
        joint(5, identity, -0.72, 0.28, 0.31)
        m[5].elements[12] += wrist.x - bind[5].x
        m[5].elements[13] += wrist.y - bind[5].y
        m[5].elements[14] += wrist.z - bind[5].z
      }
      continue
    }
    if (chat || (walkingDog && a.side === s)) {
      const weight = walkingDog
        ? 0.49 + 0.095 * cos(1.8 * t + seed) + 0.076 * a.dog.sniff
        : s === a.side
          ? a.hand
          : a.reply
      joint(
        j,
        trunk,
        -0.07 - 0.44 * weight + 0.06 * sin(breath),
        -s * (0.31 + 0.17 * sin(1.44 * breath + s)) * weight,
        s * ((0.31 + 0.1 * cos(breath)) * weight - 0.16),
      )
      joint(j + 1, m[j], -0.34 - weight * (1.21 + 0.21 * cos(breath)), -s * (0.21 + 0.16 * weight), 0)
      joint(j + 2, m[j + 1], -0.09 * weight, 0.31 * -s * weight, 0.19 * s * sin(2.13 * breath) * weight)
      continue
    }
    const holds = a.crew && 1 === s && [4, 6, 10].includes(a.kind)
    const offer = max(0, s * gesture),
      wave = 1 !== s || holds ? 0 : a.cue ? act : greet
    const watch = 0 === i ? check : 0,
      tug = 0 === i ? adjust : 0
    const arm = s * (0.38 * st.arm + 0.135 * st.trailing) + 0.061 * sin(breath + s) + 0.068 * sin(1.21 * seed)
    const reach = holds ? 0.27 + 0.4 * act : 0.02
    joint(
      j,
      trunk,
      arm - reach - 0.88 * offer - 0.58 * wave - 0.62 * watch - 0.38 * tug,
      s * (0.08 + 0.095 * sin(0.64 * breath) - 0.58 * watch - 0.37 * tug),
      s *
        ((5 === a.kind && a.crew ? 0.22 : a.crew ? -0.072 : -0.152) +
          0.057 * travel +
          0.13 * offer +
          1.02 * wave +
          0.28 * tug +
          0.32 * watch +
          (holds ? 0.21 + 0.32 * act : 0)),
    )
    joint(
      j + 1,
      m[j],
      -0.46 -
        0.183 * cos(breath + s) -
        0.25 * abs(arm) -
        (holds ? 0.215 + 0.59 * act : 0) -
        1.25 * wave -
        0.32 * offer -
        1.23 * watch -
        1.73 * tug,
      -s * (0.18 + 0.18 * act + 0.38 * tug + 0.56 * watch),
      s * (0.047 + 0.16 * wave * sin(10 * t)),
    )
    joint(
      j + 2,
      m[j + 1],
      0.115 * sin(1.72 * breath) + 0.19 * s * st.trailing - 0.1 * offer - 0.15 * tug,
      0.55 * watch,
      0.14 * -s + 0.31 * wave * sin(12 * t),
    )
  }
  return {
    bones: m,
    yaw,
    cup: seated ? cup : null,
    flow: sin(3.45 * t + id) + 0.32 * sin(6.14 * t + seed) + 0.36 * st.arm,
  }
}
