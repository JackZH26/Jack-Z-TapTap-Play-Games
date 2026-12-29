export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

export const sector = 432,
  L = 1728

const runs = [
  [4, 30, 12.6 / 26],
  [42, 66, 0.37],
  [84, 114, 0.36],
  [138, 174, 0.44],
  [198, 222, 0.32],
  [246, 276, 0.4],
  [294, 330, 0.39],
  [354, 384, 0.42],
  [396, 414, 0.33],
]

export const airGoal = 3,
  flightDuration = 1.38

export const obstacles = [
  [75, 0.5, 1.8],
  [189, -0.95, 2.4375, 1],
  [344, -0.55, 1.875],
  [469, 0.96, 1.95],
  [568, 0.91, 2.34, 1],
  [721, -1.04, 1.785],
  [883, -0.84, 1.77],
  [1043, 0.91, 2.22, 1],
  [1212, -1.04, 1.98],
  [1363, 0.76, 1.965],
  [1513, -1, 2.55, 1],
  [1665, 0.79, 1.8525],
]

const walls = new Set(obstacles.filter((o) => o[3]).map((o) => o[0]))

export const high = (d) => walls.has(d)

const remaining = [0]

for (let i = obstacles.length - 1; i >= 0; i--) {
  remaining.unshift(remaining[0] + Number(!high(obstacles[i][0])))
}

export function adaptRun(run) {
  run.index = obstacles.filter((o) => o[0] + 0.32 <= run.d).length
  run.splits = []
  run.j = run.flight = 0
  3 === run.rule && run.clears + remaining[run.index] < 3 && (run.rule = 0)
}

const wrap = (d) => (d < 0 || d >= L ? ((d % L) + L) % L : d)

const smooth = (t) => t * t * (3 - 2 * t)

function profile(d, points) {
  for (let i = 1; i < points.length; i++) {
    const [a, h] = points[i - 1],
      [b, H] = points[i]
    if (d <= b) {
      return h + (H - h) * smooth((d - a) / (b - a))
    }
  }
  return 0
}

function descent(d) {
  let h = -0.023 * d * smooth(clamp(d / 4, 0, 1))
  for (const [a, b, k] of runs) {
    h -= clamp(d - a, 0, b - a) * k
  }
  return h
}

const rises = [
  [432, descent(432)],
  [542, -108],
  [632, -95],
  [732, -100],
  [814, -90],
  [864, -93],
  [976, -71],
  [1040, -75],
  [1152, -53],
  [1216, -55],
  [1310, -39],
  [1416, -26],
  [1508, -35],
  [1620, -11],
  [1696, 0],
  [L, 0],
]

export function height(m) {
  const d = wrap(m)
  return d < 432 ? descent(d) : profile(d, rises)
}

export const stairs = (d) => d >= 0 && d < 414 && runs.some(([a, b]) => a <= d && d < b)

export const grade = (d) => (height(d + 2) - height(d - 1)) / 3

const alley = (d) => 5 * Math.sin(0.051 * d) - 3 * Math.sin(0.082 * d) + 6 * Math.sin(0.025 * d) - 0.15 * d

const bank = alley(432),
  radius = 432 / Math.PI

const drift = (d) => bank * (1 - smooth(clamp((d - 864) / 432, 0, 1)))

export function center(m) {
  const d = wrap(m)
  if (d <= 414) {
    return alley(d) * smooth(clamp(d / 4, 0, 1))
  }
  const wave = (a, b) => a * Math.sin(0.052 * d) + b * Math.sin(0.085 * d)
  const bend = d < 864 ? wave(2.8, 1.7) : d < 1296 ? wave(5.1, 2.4) : wave(3.8, 2.1)
  const fade = smooth(clamp(Math.min(Math.abs(d - 864), Math.abs(d - 1296), L - d) / 38, 0, 1))
  const t = smooth(clamp((d - 414) / 30, 0, 1))
  return (1 - t) * alley(d) + t * (drift(d) + bend * fade)
}

export const slope = (d) => (center(d + 1) - center(d - 1)) / 2

export function width(m) {
  const d = wrap(m)
  const squeeze = (a, b) => clamp(Math.min(d - a, b - d) / 12, 0, 1)
  const w = 2.85 + 0.36 * Math.cos(0.045 * d) - 0.52 * squeeze(292, 329)
  return (
    w +
    (0.5 * squeeze(430, 840) - 0.24 * squeeze(1110, 1178) + 0.29 * squeeze(1280, 1700)) +
    (3.21 - w) * smooth(clamp((d - 1700) / 28, 0, 1))
  )
}

export function world(x, d) {
  if (d <= 432) {
    return [x, -d]
  }
  if (d >= L) {
    return [x, L - d]
  }
  const a = drift(d),
    r = radius + a - x
  if (d < 864) {
    const theta = (d - 432) / radius
    return [a + radius - r * Math.cos(theta), -432 - r * Math.sin(theta)]
  }
  if (d <= 1296) {
    return [2 * (radius + a) - x, d - 1296]
  }
  const theta = (d - 1296) / radius
  return [radius + r * Math.cos(theta), r * Math.sin(theta)]
}

export class Ride {
  constructor(rule = 0) {
    Object.assign(this, {
      rule,
      damage: 0,
      crash: !1,
      cause: '',
      lastJump: -100,
      d: 0,
      x: 0,
      v: 0,
      vx: 0,
      t: 0,
      j: 0,
      flight: 0,
      steer: 0,
      tilt: 0,
      kick: 0,
      hit: 0,
      hits: 0,
      clears: 0,
      index: 0,
      combo: 0,
      penalty: 0,
      chain: 0,
      done: !1,
    })
  }
  step(dt, input, event) {
    if (this.done || this.crash) {
      return
    }
    let s = this,
      d = s.d,
      ground = s.j <= 0
    s.t += dt
    s.hit = Math.max(0, s.hit - dt)
    s.kick *= Math.exp(12 * -dt)
    s.steer += (input.turn - s.steer) * (1 - Math.exp(-dt * (input.turn ? 10 : 19)))
    const grip = ground ? 1 : 0.16
    const arc = (d >= 432 && d < 864) || d >= 1296
    const bend = (slope(d + 3) - slope(d - 3)) / 6 + (arc ? 1 / radius : 0)
    s.vx +=
      (30 * s.steer -
        s.vx * (input.turn ? 4.85 : 6.25) -
        s.x * (input.turn ? 0 : 4.4) -
        bend * s.v * s.v * 0.35) *
      grip *
      dt
    s.x += dt * s.vx
    s.tilt += (clamp(0.22 * -s.steer - bend * s.v * s.v * 0.016, -0.36, 0.36) - s.tilt) * (1 - Math.exp(6 * -dt))
    if (input.jump && ground && 2 !== s.rule) {
      s.flight = 0
      s.lastJump = d
      event('jump')
    }
    const next = d + s.v * dt
    if (!ground || (input.jump && 2 !== s.rule)) {
      s.flight += dt
      const u = Math.min(1, (2 * s.flight) / 1.38 - 1)
      s.j = 1.68 * (1 - u * u) * (1 + 0.76 * u * u)
      if (1 === u) {
        s.flight = 0
        s.kick = 1
        event('land')
      }
    }
    1 !== s.rule &&
      next < L &&
      Math.floor(next / 432) > Math.floor(d / 432) &&
      (s.damage = Math.max(0, s.damage - 1))
    s.d = Math.min(next, L)
    s.v = clamp(
      s.v +
        dt *
          (ground
            ? 5.7 + 6 * Math.max(0, grade(d)) - 9 * grade(d) - 0.041 * s.v * s.v - (input.brake ? 16 : 0)
            : 0),
      0,
      19,
    )
    function knock(side, why = 'rail') {
      if (!(s.hit > 0)) {
        s.hit = 0.86
        s.cause = why
        s.hits++
        s.damage++
        s.damage >= (1 === s.rule ? 1 : 3) && (s.crash = !0)
        s.chain = 0
        s.v *= 0.36
        s.penalty += 1.5
        event('hit', side)
      }
    }
    const limit = width(next) - 0.36
    if (Math.abs(s.x) > limit) {
      const sign = Math.sign(s.x)
      ;(Math.abs(s.vx) > 1.4 || s.v > 8) && knock(sign)
      s.x = sign * (limit - 0.05)
      s.vx = 1.6 * -sign
    }
    const o = obstacles[s.index]
    if (o && next >= o[0] - 0.42) {
      if (Math.abs(s.x - o[1]) < 0.5 * o[2] + 0.23) {
        if (high(o[0]) || s.j < 0.53) {
          const reason = high(o[0])
            ? 'tall'
            : d - s.lastJump < 1.9
              ? 'late'
              : d - s.lastJump < 29
                ? 'early'
                : 'low'
          knock(0, reason)
          if (high(o[0])) {
            s.x = o[1] - Math.sign(o[1]) * (o[2] / 2 + 0.45)
            s.vx = 0
          }
          s.index++
        } else if (next >= o[0] + 0.32) {
          s.clears++
          s.chain++
          s.combo = Math.max(s.combo, s.chain)
          s.v = Math.min(19, s.v + 1.6)
          event('clear')
          s.index++
        }
      } else if (next >= o[0] + 0.32) {
        s.chain = 0
        s.index++
        event('pass')
      }
    }
    if (3 === s.rule && s.index > 0 && s.clears + remaining[s.index] < 3) {
      s.crash = !0
      s.cause = 'short'
    }
    s.done = s.d >= L && !s.crash
  }
}
