const { sin, cos, PI, exp, min, max } = Math

const clamp = (x) => min(1, max(0, x))

function bell(t, c, w) {
  const x = clamp(1 - Math.abs(t - c) / w)
  return x * x * (3 - 2 * x)
}

const bounce = [0, 0.109, 0.058, 0.085, 0.161, 0.105, 0.202, 0.151, 0.08]

const lean = [0, 0.18, 0.076, 0.115, 0.12, 0.165, 0.122, 0.109, 0.062]

export function beatMotion(a, p, g, pace, dt, diff) {
  const age = g.t - a.cast,
    shot = g.t - a.shoot
  const rush = clamp(1.85 * (pace - p.pace))
  p.rush = max(rush, (p.rush || 0) * exp(13 * -dt))
  const k = a.id
  let hit = 0
  for (const f of g.fx) {
    f.a !== a ||
      f.chain ||
      ('beam' !== f.type && 'pulse' !== f.type) ||
      (hit = max(hit, bell(g.t - f.time, 0.06, 0.115)))
  }
  const load = a.hold ? g.power(a) : a.fire ? clamp(a.fire.power || 0) : 0
  const punch = a.shoot ? bell(shot, 0.055, 0.079) : 0
  const rebound = a.shoot ? bell(shot, 0.172, 0.095) : 0
  const pre = a.fire ? clamp((g.t - a.fire.start) / max(0.01, a.fire.at - a.fire.start)) : 0
  const weight = 2 === a.id || 8 === a.id
  const takeoff = bell(age, weight ? 0.218 : 0.178, weight ? 0.164 : 0.132)
  const land = bell(age, weight ? 0.412 : 0.351, 0.139)
  const active = age >= 0 && g.t < a.until
  return {
    load,
    rush: p.rush,
    hit,
    punch,
    rebound,
    pre,
    age,
    takeoff,
    land,
    drag: clamp(Math.abs(diff)) * Math.sign(diff),
    active,
    contact: bell(g.t - a.hurt, 0.048, 0.093) * (a.impact || 0.55),
    stance: active ? min(clamp(6 * age), clamp(6 * (a.until - g.t))) : 0,
    spin: 5 === k && a.shoot ? clamp(shot / (a.swing % 2 === 1 && a.strength >= 0.999 ? 0.19 : 0.255)) : 1,
  }
}

export function acting(i, p, b, h, tail, m, t, phase, speed, side, forward) {
  const { load, rush, hit, punch, rebound, pre, age, takeoff, land, active, contact, stance } = m.anim
  const { hand, bank, brake, force, dash } = m
  const stride = sin(phase),
    lift = stride * stride * swingSpeed(speed)
  const step = sin(2 * phase - 0.56) * speed
  const settle = 0.085 * land + 0.084 * contact + 0.06 * brake + 0.05 * pre
  const stretch = 0.052 * rush + 0.052 * punch + 0.046 * takeoff + 0.044 * lift - settle
  const compress = 0.036 * load * (1 + 0.12 * sin(21 * t))
  const shape = stretch - compress
  p.scale.y *= 1 + shape
  p.scale.x *= 1 - 0.53 * shape
  p.scale.z *= 1 - 0.41 * shape
  p.position.y += bounce[i] * lift + 0.088 * takeoff - 0.046 * land
  p.position.z += 0.096 * rush - 0.093 * load + 0.089 * punch - 0.082 * rebound
  p.rotation.x += 0.17 * rush * forward - 0.085 * brake + 0.057 * step + 0.07 * pre
  p.rotation.z += 0.095 * bank - 0.11 * rush * side
  b.rotation.x += speed * lean[i] * forward - 0.173 * contact + 0.11 * land
  b.rotation.z -= 0.092 * stride * speed + 0.053 * bank
  h.rotation.x += -0.081 * step - 0.115 * rush + 0.119 * brake - 0.11 * rebound + 0.096 * load
  h.rotation.y += 0.138 * m.anim.drag + 0.075 * stride * speed
  h.rotation.z += 0.088 * step + 0.109 * contact * hand
  tail.rotation.x += 0.31 * rush - 0.29 * brake - 0.17 * step - 0.23 * load + 0.228 * rebound
  tail.rotation.y -= 0.42 * bank + 0.21 * stride * speed
  const snap = punch * (0.6 + 0.4 * force)
  switch (i) {
    case 1:
      b.rotation.z += hand * (0.19 * pre - 0.182 * snap)
      p.position.x += 0.14 * hand * (snap - 0.48 * rebound)
      p.position.z += 0.154 * punch + 0.21 * dash
      tail.rotation.z += 0.43 * hand * (rebound - punch)
      break

    case 2:
      b.rotation.x += 0.19 * pre - 0.225 * load + 0.23 * hit
      p.position.y -= 0.068 * (load + land)
      b.rotation.z += 0.13 * stance - 0.139 * hit
      p.scale.x *= 1 + 0.06 * (hit + pre)
      h.rotation.x -= 0.19 * hit
      break

    case 3:
      b.rotation.y += 0.34 * load - 0.318 * (punch + hit)
      p.position.z -= 0.132 * punch + 0.206 * hit
      b.rotation.x -= 0.225 * hit
      h.rotation.y -= 0.186 * load
      tail.rotation.z += 0.286 * hit
      break

    case 4:
      p.position.y += 0.22 * punch + 0.18 * hit
      b.rotation.z += 0.22 * load - 0.24 * punch
      h.rotation.x += 0.176 * (hit - rebound)
      p.scale.y *= 1 + 0.045 * hit
      break

    case 5: {
      const u = m.anim.spin
      p.rotation.y = u < 1 ? 2 * hand * PI * (u * u * (3 - 2 * u)) : 0
      p.rotation.z += 0.202 * hand * (load - punch) + 0.106 * stance * sin(age * PI * 2)
      b.rotation.y -= 0.45 * hand * load
      h.rotation.y += 0.32 * hand * load
      tail.rotation.y += 0.5 * hand * (snap - 0.7 * rebound) + 0.37 * stance
      break
    }

    case 6:
      p.position.y += 0.084 * lift + 0.117 * dash
      b.rotation.x += 0.165 * load - 0.25 * punch
      p.rotation.z += 0.17 * punch - 0.106 * rebound - 0.14 * dash
      h.rotation.z -= 0.145 * land
      break

    case 7:
      p.position.y += 0.174 * hit + 0.092 * load * max(0, sin(19 * t))
      b.rotation.z += hand * (0.24 * hit - 0.194 * rebound)
      tail.rotation.x += 0.34 * punch
      break

    case 8:
      p.rotation.z += 0.095 * step - 0.177 * load + 0.119 * rebound
      b.rotation.y += 0.29 * (punch - rebound)
      h.rotation.z += 0.211 * hit
      active && (tail.rotation.z += 0.115 * sin(9 * age) * stance)
  }
}

function swingSpeed(v) {
  return min(1, 1.14 * v)
}

export function hands(i, m, d, shoulder, elbow, wrist, run, speed) {
  const { rush, hit, punch, pre, load, land, takeoff, rebound, contact, stance, age } = m.anim
  const lead = d === (1 === i || 7 === i ? m.hand : 1),
    push = punch + 0.49 * hit
  shoulder.rotation.x += 0.235 * d * run * speed * (1 - load) + 0.29 * rush - 0.21 * contact
  shoulder.rotation.z += d * (0.193 * takeoff + 0.117 * land + 0.113 * contact)
  wrist.rotation.x += 0.27 * (rebound - punch)
  const accent = lead || 2 === i || 5 === i ? push : 0.44 * push
  wrist.scale.setScalar(1 + accent * (1 === i ? 0.305 : 2 === i ? 0.239 : 0.137) + 0.057 * load)
  elbow.scale.y = 1 + accent * (1 === i ? 0.233 : 0.09) - 0.046 * pre
  if (1 === i) {
    shoulder.rotation.x += lead ? 0.357 * pre - 0.215 * push : 0.326 * rebound
    elbow.rotation.x -= lead ? 0.197 * rebound : 0.362 * pre
  }
  if (2 === i) {
    shoulder.rotation.x -= 0.528 * stance + 0.295 * pre - 0.47 * hit
    elbow.rotation.x += 0.328 * hit
  }
  if (3 === i) {
    shoulder.rotation.x -= lead ? 0.47 * (hit + stance) : 0.18 * stance
    elbow.rotation.z += d * (0.318 * hit - 0.234 * load)
  }
  if (4 === i) {
    shoulder.rotation.z += d * (0.31 * hit + 0.46 * push)
    wrist.rotation.z += 0.29 * d * rebound
  }
  if (5 === i) {
    shoulder.rotation.z += d * (0.42 * stance + 0.19 * punch)
    shoulder.rotation.x += d * (0.39 * push + 0.26 * load)
  }
  if (6 === i) {
    elbow.rotation.x -= 0.37 * load
    shoulder.rotation.x += d * (0.45 * push + 0.33 * m.dash)
  }
  if (7 === i) {
    shoulder.rotation.x -= lead ? 0.37 * hit + 0.214 * pre : -0.293 * hit
    wrist.rotation.x -= 0.415 * push
  }
  if (8 === i) {
    elbow.rotation.z += 0.29 * d * push
    wrist.rotation.z += d * (0.43 * hit + 0.22 * sin(12 * age) * stance)
  }
}
