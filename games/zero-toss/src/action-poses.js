import { charge, clamp, side, teamOf } from './match.js'

const unit = (n) => clamp(n, 0, 1)

function ease(a, b, t) {
  const n = unit((t - a) / (b - a))
  return n * n * (3 - 2 * n)
}

function beat(t, rise, hold, end) {
  return t < 0 ? 0 : ease(0, rise, t) * (1 - ease(hold, end, t))
}

const frames_guard = [0.72, -0.64, 0.35, -0.32, 0.08, 0.96, -0.68, -0.7, 0.25, 0.4, 0.36, 0.86],
  frames_carry = [0.51, -0.83, 0.25, -0.52, 0.0, 0.85, -0.78, -0.41, 0.23, 0.12, 0.8, 0.53],
  frames_coil = [0.36, 0.02, 0.96, -0.14, 0.17, 0.94, -0.82, 0.31, -0.54, -0.05, 0.89, -0.64],
  frames_snap = [0.58, -0.66, -0.52, 0.14, -0.6, 0.55, -0.24, 0.43, 0.86, 0.18, 0.19, 1.0],
  frames_finish = [0.74, -0.56, -0.42, 0.26, -0.38, 0.8, 0.51, -0.52, 0.72, 0.79, -0.58, 0.26],
  frames_push = [0.3, -0.1, 0.95, -0.1, 0.18, 0.99, -0.31, -0.12, 0.94, 0.2, 0.19, 0.98],
  frames_reach = [0.7, 0.01, 0.71, -0.42, 0.51, 0.79, -0.69, 0.04, 0.73, 0.42, 0.55, 0.76],
  frames_cradle = [0.49, -0.53, 0.42, -0.73, 0.52, 0.38, -0.59, -0.49, 0.47, 0.69, 0.53, 0.46],
  frames_recoil = [0.78, 0.35, -0.38, 0.4, 0.82, -0.36, -0.83, 0.1, -0.42, -0.26, 0.91, -0.29]

function layer(arms, pose, w) {
  if (!(w <= 0)) {
    for (let i = 0; i < 12; ++i) {
      arms[i] += (pose[i] - arms[i]) * w
    }
  }
}

export function actionPose(s, p, stride, moving, out) {
  const age = Math.max(0, s.t - p.poseAt),
    held = ['held', 'inbound'].includes(s.ball.kind) && s.ball.owner === p.id
  const guard = Number(s.defending === teamOf(p.id) && p.up)
  const load = held ? ease(0, 1, charge(s, p)) : 0
  const shot = 'throw' === p.pose ? age : -1,
    pass = 'pass' === p.pose ? age : -1
  const release = beat(shot, 0.055, 0.096, 0.23),
    finish = beat(shot, 0.18, 0.26, 0.57)
  const unwind = beat(shot, 0.11, 0.19, 0.49)
  const ready = Math.sin(s.t * (3.4 + 0.1 * p.id) + 2.8 * p.id)
  const shift = (1 - moving) * ready * (held ? 0.24 : 0.82)
  const dip = held ? Math.sin(load * Math.PI) : 0
  const push = beat(pass, 0.07, 0.16, 0.36)
  const reach = 'catch' === p.pose ? beat(age, 0.043, 0.13, 0.35) : 0
  const arriving =
    'pass' === s.ball.kind && s.ball.to === p.id ? ease(0, 1, 1 - (s.ball.at + s.ball.duration - s.t) / 0.17) : 0
  const absorbed = 'caught' === p.pose || 'receive' === p.pose
  const cradle = absorbed ? beat(age + 0.064, 0.1, 0.19, 0.42) : 0
  const recoil = 'hit' === p.pose ? beat(age + 0.015, 0.075, 0.11, 0.45) : 0
  const dash = beat(s.t - p.dashAt, 0.06, 0.13, 0.32)
  const settle = beat(s.t - p.dashAt - 0.14, 0.09, 0.14, 0.28)
  const lean = -p.dashDir * side(p.id) * dash
  const signal = held || guard || !p.up || (2 !== p.id && 5 !== p.id) ? 0 : 0.55 + 0.22 * Math.sin(3 * s.t + p.id)
  const a = out
  for (const [i, sign] of [
    [0, 1],
    [6, -1],
  ]) {
    const step = stride * sign
    a[i] = 0.34 * sign
    a[i + 1] = -0.83
    a[i + 2] = 0.21 - 0.66 * step
    a[i + 3] = 0.16 * sign
    a[i + 4] = 0.23 * step - 0.31
    a[i + 5] = 0.76 + 0.29 * step
  }
  layer(a, frames_guard, guard * (1 - 0.47 * moving))
  a[0] += 0.14 * shift
  a[7] -= 0.15 * shift
  a[4] += 0.22 * shift
  a[10] -= 0.29 * shift
  if (signal) {
    a[0] += 0.42 * signal
    a[1] += 1.0 * signal
    a[4] += 1.15 * signal
  }
  layer(a, frames_carry, Number(held))
  a[7] -= 0.49 * dip
  a[4] -= 0.4 * dip
  layer(a, frames_coil, load)
  shot >= 0 && shot < 0.066 && layer(a, frames_coil, 1 - ease(0, 0.066, shot))
  layer(a, frames_snap, release)
  layer(a, frames_finish, finish)
  pass >= 0 && pass < 0.08 && layer(a, frames_cradle, 1 - ease(0, 0.08, pass))
  layer(a, frames_push, push)
  layer(a, frames_reach, Math.max(reach, arriving))
  layer(a, frames_cradle, cradle)
  layer(a, frames_recoil, recoil)
  for (const [i, sign] of [
    [0, 1],
    [6, -1],
  ]) {
    const lead = sign * lean > 0
    a[i] += sign * dash * (lead ? 0.19 : 0.51)
    a[i + 1] += dash * (lead ? 0.25 : 0.36)
    a[i + 2] += dash * (lead ? 0.58 : -0.82)
    a[i + 4] += (lead ? 0.22 : -0.49) * dash
  }
  return {
    guard,
    load,
    dash,
    throwing: release + 0.52 * finish,
    drop:
      0.045 +
      0.076 * guard +
      0.045 * load +
      0.082 * dip +
      0.19 * dash +
      0.108 * settle +
      0.105 * cradle +
      0.05 * recoil +
      0.086 * finish,
    twist: 0.72 * load - 0.31 * release - 0.7 * unwind - 0.22 * push + 0.077 * shift,
    pitch:
      0.09 +
      0.14 * guard +
      0.11 * moving -
      0.17 * load +
      0.19 * release +
      0.37 * finish +
      0.24 * push +
      0.22 * reach -
      0.3 * cradle -
      0.41 * recoil +
      0.26 * dash,
    roll:
      -0.142 * load +
      0.16 * release +
      0.22 * finish +
      0.55 * lean +
      0.075 * stride +
      0.22 * recoil +
      0.054 * shift -
      0.14 * settle * lean,
    recoil,
    cradle,
    held,
    reach: Math.max(reach, arriving),
    release,
    finish,
    push,
  }
}
