import { clamp } from './match.js'

const lerp = (a, b, t) => a + (b - a) * t

export function actionPose(s, p, stride, run, arms) {
  const b = s.ball,
    held = b.owner === p.id,
    m = p.move,
    t = s.t - p.at,
    wind = p.wind
  const cheer = 'cheer' === s.phase && s.goal.id === p.id && s.length - s.left > 0.18
  const u = cheer ? s.length - s.left : 0
  const up = clamp(3.6 * (u - 0.08), 0, 1),
    hit = Math.sin(Math.PI * up),
    sway = Math.sin(8 * u)
  const defense = p.team !== s.team,
    guard = +p.guard,
    dash = +('dash' === m || 'back' === m),
    throwing = +('pass' === m || 'bounce' === m)
  const load = wind ? clamp(t / 0.22, 0, 1) : 0,
    finish = +['jump', 'lay', 'fade', 'dunk'].includes(m)
  const effort = wind ? Math.sin(Math.PI * clamp(t / wind.ideal, 0, 1)) : 0
  let drop = 0.045 + 0.115 * guard + 0.045 * run + 0.16 * effort + 0.13 * dash + ('dive' === m ? 0.52 : 0)
  let pitch = 0.05 + 0.18 * run + 0.13 * guard + 0.21 * dash + ('dive' === m ? 0.84 : 0),
    twist = 0.19 * -stride,
    roll = -dash * p.hand * 0.22
  const phase = Math.cos(p.step * Math.PI * 2)
  const landing = finish && t > 0.25 ? Math.sin(Math.PI * clamp((t - 0.25) / 0.14, 0, 1)) : 0
  drop += 0.072 * landing
  pitch += 0.12 * landing
  if (held && !wind) {
    pitch += 0.075 + 0.038 * (1 - phase)
    roll -= p.hand * (0.055 + 0.035 * phase)
    drop += 0.039 * (1 - phase)
  }
  'fade' === m && (pitch = -0.29)
  'back' === m && (pitch = -0.185)
  'bounce' === m && (pitch += 0.18)
  if (wind && 'fade' === wind.style) {
    twist += 0.55 * clamp(t / 0.35, 0, 1)
    pitch = -0.2
  }
  if (held && p.guard) {
    twist = 0.63 * p.hand
    pitch = 0.26
  }
  if (dash && held) {
    twist += p.hand * Math.sin((t / 0.27) * Math.PI) * 0.48
    pitch += 3 === p.id ? 0.18 : 0.09
  }
  if (cheer) {
    pitch = 0.2 * hit - 0.08
    twist = 0.2 * sway
    drop = 0.05 + 0.05 * hit
    roll = 0.07 * sway
  }
  for (let i = 0; i < 2; i++) {
    const k = i ? -1 : 1,
      main = (1 === p.hand) === !!i,
      sw = k * stride
    let a = [0.25 * k, -1, 0.91 * sw, 0.18 * k, -0.65 + run, 0.68 + 0.45 * sw]
    const blend = (target, f = 1) => {
      for (let j = 0; j < 6; j++) {
        a[j] = lerp(a[j], target[j], f)
      }
    }
    defense &&
      blend([0.87 * k, -0.62, -0.1, 0.59 * k, 0.12, 0.81], 0.72 * (1 - run) + guard * (0.28 + 0.72 * run))
    if (held) {
      blend(
        main
          ? [k * (0.42 + 0.45 * dash), -0.87, 0.36, 0.2 * k, 0.69 * phase - 0.36, 0.84]
          : [0.54 * k, -0.82, -0.53, 0.14 * k, -0.42, 0.85],
      )
      p.guard && blend([0.55 * k, -0.65, 0.2, 0.67 * -k, -0.17, 0.8])
    } else {
      guard && !defense && blend([0.38 * k, -0.91, 0.09, 0.72 * -k, 0.12, 0.6])
    }
    if (wind || finish || 'fake' === m) {
      const f = 'fake' === m ? Math.sin(clamp(t / 0.24, 0, 1) * Math.PI) : finish ? 1 : load
      const high = finish ? 1 : wind ? clamp((t - 0.6 * wind.ideal) / 0.13, 0, 1) : 0
      blend([0.38 * k, -0.63, 0.65, 0.66 * -k, 0.46, 0.89])
      blend([0.17 * k, 0.31, 0.88, 0.42 * -k, 1, 0.15], f)
      blend([0.14 * k, 1, 0.26, 0.23 * -k, 1, 0.3], high * (i || ('dunk' === m && 1 === p.id) ? 1 : 0.48))
      'dunk' === m && blend([0.32 * k, 0.82, 0.7, 0.38 * -k, 0.76, 0.72], i || 1 === p.id ? 1 : 0.16)
    }
    const style = wind?.style ?? m
    if ('dunk' === style || 'lay' === style) {
      const extend = clamp(wind ? (t - 0.075) / 0.21 : 1 - 4 * (t - 0.07), 0, 1)
      'dunk' === style
        ? blend([0.17 * k, 0.85, 0.62, 0.49 * -k, 0.92, 0.54], extend)
        : i || blend([0.82, -0.4, -0.3, 0.16, -0.7, 0.42], extend)
    }
    throwing &&
      blend(
        [0.3 * k, -0.24, 0.96, 0.45 * -k, 'bounce' === m ? -0.52 : 0.01, 1],
        Math.sin(Math.PI * clamp(t / 0.31 + 0.12, 0, 1)),
      )
    ;('reach' !== m && 'dive' !== m) ||
      blend([0.24 * k, -0.2, 1, 0.14 * -k, -0.43, 1], i || 'dive' === m ? 1 : 0.3)
    ;('block' !== m && 'board' !== m) ||
      blend([0.41 * k, 0.86, 0.13, 0.21 * -k, 1, 0.12], clamp(2 * p.jump, 0, 1))
    !held &&
      defense &&
      p.guard &&
      'idle' === m &&
      'held' === b.kind &&
      p.id % 3 !== 1 &&
      i &&
      blend([-0.5, 0.52, 0.63, 0.23, 0.88, 0.51], 0.83)
    'held' === b.kind &&
      b.owner === p.id &&
      !wind &&
      s.lastPass &&
      s.t - b.at < 0.17 &&
      blend([0.38 * k, -0.46, 0.69, 0.54 * -k, 0.04, 0.75], 1 - (s.t - b.at) / 0.17)
    held || b.to !== p.id || blend([0.55 * k, -0.37, 0.78, 0.45 * -k, 0.21, 0.86])
    !held && s.request === p.id && s.t - s.requestAt < 0.72 && i && blend([-0.52, 1, 0.15, 0.27, 1, 0])
    if (cheer) {
      const raise = [0.8 * k, 0.18, 0.38, 0.48 * -k, 1, 0.75],
        point = [0.82 * k, 0.19, 0.62, 0.75 * k, 0.04, 0.74],
        chest = [0.47 * k, -1, 0.17, 0.76 * -k, 0.58, 0.7]
      const sets = [
        i ? raise : chest,
        i ? chest : point,
        i ? point : [0.2, 1, 0.2, -0.2, 0.93, 0.38],
        i ? raise : point,
        raise,
        i ? chest : [0.65, -0.69, 0.2, 0.49, -0.77, 0.21],
      ]
      const followThrough = i ? chest : [0.22 * k, 0.93, 0.27, 0.09 * -k, 0.94, 0.32]
      const flex = [0.86 * k, 0.35 - 0.78 * hit, 0.12, 0.24 * -k, 0.93, 0.44]
      const pose = s.goal.winner
        ? raise
        : 'dunk' === s.goal.style
          ? flex
          : 3 === s.goal.points
            ? followThrough
            : sets[p.id]
      blend(pose, up)
      a[2] += 0.15 * sway
    }
    arms.set(a, 6 * i)
  }
  return {
    held,
    drop,
    pitch,
    roll,
    twist,
    dash,
    guard,
    throwing,
    load,
    finish,
    reach: finish,
    push: throwing,
    cradle: load,
  }
}
