import { EPS, clamp, add, sub, mul, dot, cross, norm, lerp } from './math.js'

import { at, ground, nearbySurfaces } from './track.js'

export const SPEED = 12,
  RADIUS = 0.35,
  GRAVITY = 9,
  JUMP = 2.6,
  LATERAL = 5,
  AIR_ACCEL = 4,
  AIR_MAX = 4,
  FIXED_STEP = 1 / 120

export const trajectory = (p, v, a, t) => add(p, add(mul(v, t), mul(a, (t * t) / 2)))

export function flightAcceleration(v, axis, input, dt) {
  const side = dot(v, axis),
    wanted = clamp(side + 4 * input * dt, -4, 4)
  return add(
    {
      x: 0,
      y: -9,
      z: 0,
    },
    mul(axis, dt ? (wanted - side) / dt : 0),
  )
}

function roots(c, b, a, dt) {
  if (Math.abs(a) < EPS) {
    return Math.abs(b) < EPS ? [] : [-c / b].filter((t) => t >= -EPS && t <= dt + EPS)
  }
  const d = b * b - 4 * a * c
  if (d < -EPS) {
    return []
  }
  const r = Math.sqrt(Math.max(0, d))
  return [(-b - r) / (2 * a), (-b + r) / (2 * a)].filter((t) => t >= -EPS && t <= dt + EPS).sort((a, b) => a - b)
}

function barycentric(p, a, b, c) {
  const v0 = sub(b, a),
    v1 = sub(c, a),
    v2 = sub(p, a),
    d00 = dot(v0, v0),
    d01 = dot(v0, v1),
    d11 = dot(v1, v1),
    d20 = dot(v2, v0),
    d21 = dot(v2, v1),
    den = d00 * d11 - d01 * d01
  if (Math.abs(den) < EPS) {
    return null
  }
  const v = (d11 * d20 - d01 * d21) / den,
    w = (d00 * d21 - d01 * d20) / den,
    u = 1 - v - w
  return u >= -EPS && v >= -EPS && w >= -EPS
    ? {
        u,
        v,
        w,
      }
    : null
}

export function landingQuery(track, p, v, accel, dt) {
  const end = trajectory(p, v, accel, dt),
    pad = (Math.max(Math.abs(accel.x), Math.abs(accel.z)) * dt * dt) / 8 + 0.001
  const lo = {
      x: Math.min(p.x, end.x) - pad,
      y: 0,
      z: Math.min(p.z, end.z) - pad,
    },
    hi = {
      x: Math.max(p.x, end.x) + pad,
      y: 0,
      z: Math.max(p.z, end.z) + pad,
    }
  let best = null
  for (const f of nearbySurfaces(track, lo, hi)) {
    for (const [ia, ib, ic, second] of [
      [f.l0, f.r0, f.r1, !1],
      [f.l0, f.r1, f.l1, !0],
    ]) {
      let normal = norm(cross(sub(ib, ia), sub(ic, ia)))
      normal.y < 0 && (normal = mul(normal, -1))
      const c = dot(sub(p, ia), normal),
        b = dot(v, normal),
        a = dot(accel, normal) / 2
      for (const root of roots(c, b, a, dt)) {
        const t = clamp(root, 0, dt)
        if ((best && t >= best.time - EPS) || b + 2 * a * t >= -EPS) {
          continue
        }
        const velocity = add(v, mul(accel, t)),
          horizontal = norm({
            x: velocity.x,
            y: 0,
            z: velocity.z,
          }),
          direction = norm({
            x: f.t.x,
            y: 0,
            z: f.t.z,
          })
        if (dot(horizontal, direction) <= Math.cos((75 * Math.PI) / 180)) {
          continue
        }
        const point = trajectory(p, v, accel, t),
          weights = barycentric(point, ia, ib, ic)
        if (!weights) {
          continue
        }
        const along = second ? weights.v + weights.w : weights.w,
          s = f.a.s + (f.b.s - f.a.s) * along,
          frame = at(track, s),
          d = dot(sub(point, frame), frame.r)
        best = {
          time: t,
          t: dt ? t / dt : 0,
          index: f.index,
          s,
          d: clamp(d, 0.35 - frame.w, frame.w - 0.35),
          point,
          normal,
        }
      }
    }
  }
  return best
}

export function finishQuery(track, p, v, accel, dt) {
  const end = at(track, track.length),
    n = end.t,
    c = dot(sub(p, end), n),
    b = dot(v, n),
    a = dot(accel, n) / 2
  for (const root of roots(c, b, a, dt)) {
    const t = clamp(root, 0, dt)
    if (b + 2 * a * t <= EPS) {
      continue
    }
    const point = trajectory(p, v, accel, t),
      offset = sub(point, end),
      d = dot(offset, end.r)
    if (Math.abs(d) <= end.w - 0.35 + EPS && point.y >= end.y - EPS && point.y <= end.y + 3.5) {
      return {
        time: t,
        point,
      }
    }
  }
  return null
}

export function predictLanding(track, racer, seconds = 3) {
  if ('air' !== racer.status) {
    return null
  }
  let p = {
      ...racer.p,
    },
    v = {
      ...racer.v,
    }
  const axis = racer.flightRight
  for (let t = 0; t < seconds;) {
    const dt = Math.min(FIXED_STEP, seconds - t),
      accel = flightAcceleration(v, axis, racer.input, FIXED_STEP),
      hit = landingQuery(track, p, v, accel, dt),
      finish = finishQuery(track, p, v, accel, dt)
    if (finish && (!hit || finish.time < hit.time - EPS)) {
      return null
    }
    if (hit) {
      return {
        ...hit,
        in: t + hit.time,
      }
    }
    p = trajectory(p, v, accel, dt)
    v = add(v, mul(accel, dt))
    t += dt
    if (p.y < track.rescueY) {
      return null
    }
  }
  return null
}
