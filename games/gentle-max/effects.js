import { zone, pool, film, point, road, height, random, tar, width, clamp, smooth } from './course.js'

import { add, sub, mul, rgb as C, Mesh } from './mesh.js'

import { basis, transform } from './art.js'

const { sin, cos, abs } = Math

export function pose(c) {
  const r = road(c.s),
    yaw = r.yaw + c.angle
  const o = point(c.s, c.x, c.air + c.body + 0.012)
  const m = basis(yaw, c.pitch, c.roll)
  const wheel = [],
    axles = c.heavy ? [-2.75, -1.52, 2.46] : [-1.57, 1.54]
  for (const z of axles) {
    for (const a of [-1, 1]) {
      const x = a * (c.heavy ? 1.18 : 1.028)
      const p = transform(o, m, [x, 0, z])
      const s = c.s + z * cos(c.angle) - x * sin(c.angle)
      p[1] = height(s) + c.air
      wheel.push({
        p,
        a,
        z,
        s,
        x: c.x + x * cos(c.angle) + z * sin(c.angle),
      })
    }
  }
  return {
    o,
    m,
    yaw,
    wheel,
  }
}

export function effects() {
  const rnd = random(37892)
  let particles = [],
    trails = [],
    fans = [],
    tails = [],
    next = 0
  const wakes = new Float32Array(48)
  let nextWake = 0
  function drop(p, time, v, life, r, w, alpha, kind, rgb, turn = 0) {
    particles.push({
      p,
      time,
      v,
      life,
      r,
      w,
      alpha,
      kind,
      rgb,
      turn,
      seed: rnd(),
    })
  }
  const mesh = new Mesh(),
    water = new Mesh()
  return {
    render: function render(g) {
      const data = []
      mesh.clear()
      water.clear()
      function jetPoint(sample, h) {
        const { p, v, time } = sample,
          t = g.time - time
        const F = t * h * (0.8 + 0.2 * h)
        const rise = Math.max(0, v[1] * t - 16.5 * t * t) * h
        return [p[0] + v[0] * F, p[1] + 0.058 + rise * (1.36 - 0.36 * h), p[2] + v[2] * t * (0.83 + 0.17 * h)]
      }
      for (const [a, b] of fans) {
        const age = g.time - b.time
        const strength = clamp(0.64 * (a.wet + b.wet)) * (1 - smooth((age - 0.092) / 0.195))
        if (strength < 0.002) {
          continue
        }
        const col = [strength, 0.65 + 0.35 * a.seed, age]
        let u = jetPoint(a, 0),
          v = jetPoint(b, 0)
        for (const h of [0.54, 1]) {
          const m = jetPoint(a, h),
            n = jetPoint(b, h)
          water.quad(
            u,
            v,
            n,
            m,
            col,
            a.rain ? 23 : 16,
            [0, 1, 0],
            [12 * a.time, 1 === h ? 0.54 : 0, 12 * b.time, h],
          )
          u = m
          v = n
        }
      }
      const power = clamp(0.78 * g.tail + 0.65 * g.boost + 0.49 * g.brake)
      if (power > 0.035) {
        const { o, m } = pose(g),
          duration = 0.048 + 0.137 * power
        for (const [j, a] of [-1, 1].entries()) {
          let p = transform(o, m, [0.91 * a, 0.946, -2.67]),
            age = 0
          for (let i = tails.length - 1; i >= 0; i--) {
            const q = tails[i].p[j],
              t = (g.time - tails[i].time) / duration
            if (t > 1.32) {
              break
            }
            const w = [0, 0.096 + 0.077 * power, 0]
            water.quad(
              sub(p, w),
              sub(q, w),
              add(q, w),
              add(p, w),
              [power, g.brake, g.boost],
              24,
              [0, 1, 0],
              [age, 0, t, 1],
            )
            age = t
            p = q
          }
        }
      }
      for (const a of trails) {
        mesh.quad(...a.p, a.color, a.mat || 7, [0, 1, 0])
      }
      function sprite(p, w, h, t, kind, col, a) {
        data.push(...p, w, h, t, kind, ...col, a)
      }
      for (const can of g.cans) {
        if (can.taken || can.s < g.s - 20 || can.s > g.s + 85) {
          continue
        }
        sprite(point(can.s, can.x, 1.25), 3.34, 3.34, 0, 2, [0.03, 0.8, 1], 0.32)
        const ring = (a, r) => point(can.s + sin(a) * r, can.x + cos(a) * r, 0.062)
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12 + 1.8 * g.time,
            b = a + 0.245
          i % 6 < 5 && mesh.quad(ring(a, 0.93), ring(b, 0.93), ring(b, 1.08), ring(a, 1.08), [0.035, 0.9, 1], 19)
        }
      }
      const base = 32 * Math.floor(g.s / 32)
      for (let block = base - 32; block <= base + 64; block += 32) {
        const rand = random(18511 + block)
        if (g.rain > 0.01) {
          const rain = random(74843 + block)
          for (let i = 0; i < 928; i++) {
            const s = block + 32 * rain(),
              x = 34 * rain() - 17,
              k = rain(),
              v = 18 * rain()
            if (s < g.s - 16 || s > g.s + 41) {
              continue
            }
            const y = (v + 3600 - g.time * (22 + 5 * k)) % 18
            const p = point(s, x - 0.16 * y + 0.43 * sin(0.31 * s + 0.71 * g.time), y)
            const fade = smooth((s - g.s + 16) / 8) * smooth((g.s + 41 - s) / 19)
            sprite(
              p,
              0.008 + 0.014 * k,
              0.132 + 0.225 * k,
              0.13 + 0.1 * sin(0.24 * s + 0.57 * g.time),
              8,
              [0.66, 0.84, 1],
              (0.27 + 0.35 * k) * g.rain * fade,
            )
          }
          for (let s = block; s < block + 32; s += 2) {
            if (5 === zone(s) && s % 24 === 0 && s > g.s - 8 && s < g.s + 62) {
              for (const a of [-1, 1]) {
                const hue = a < 0 ? [0.43, 0.84, 1] : [1, 0.68, 0.25]
                sprite(point(s, 4.05 * a, 8.11), 3.7, 2.58, 0, 2, hue, 0.36)
                sprite(point(s, 4.05 * a, 8.13), 2.73, 0.5, 0, 2, hue, 0.64)
                sprite(point(s, 7.18 * a, 4.48), 1.25, 3.47, 0, 2, hue, 0.17)
              }
            }
          }
        }
        for (let i = 0; i < 182; i++) {
          const s = block + 32 * rand(),
            x = 48 * rand() - 24,
            y = 13 * rand(),
            t = rand()
          if (abs(s - g.s) > 40) {
            continue
          }
          const p = point(s, x + 1.8 * sin(0.95 * g.time + i), y + sin(1.75 * g.time + i))
          const id = zone(s),
            fade = smooth((40 - abs(s - g.s)) / 16)
          if (5 !== id && 9 !== id) {
            if (7 !== id) {
              if (6 !== id) {
                if (4 === id || 3 === id || 2 === id || 8 === id) {
                  if (3 === id && i % 2) {
                    continue
                  }
                  p[1] = height(s) + ((y + 1300 - g.time * (2 === id ? 11 : 1.53)) % 13)
                  4 === id &&
                    sprite(p, 0.031 + 0.052 * t, 0.042 + 0.058 * t, 0, 3, [1, 1, 1], 0.82 * fade * (1 - g.rain))
                  if (3 === id || 8 === id) {
                    const angle = 8 * t + g.time * (1.52 + t),
                      size = 0.125 + 0.12 * t
                    sprite(
                      p,
                      size,
                      size * (0.31 + 0.79 * abs(cos(1.64 * angle))),
                      angle,
                      4,
                      8 === id ? [1, 0.49 + 0.34 * t, 0.78] : [1, 0.084 + 0.42 * t, 0.026],
                      0.96 * fade,
                    )
                  }
                  2 === id && sprite(p, 0.011, 0.182, -0.12, 3, [0.82, 0.91, 1], 0.36 * fade)
                } else {
                  sprite(
                    p,
                    0.043 + 0.044 * t,
                    0.025 + 0.033 * t,
                    -0.57,
                    3,
                    [1, 0.8, 0.52],
                    (0.21 + 0.27 * t) * fade,
                  )
                }
              } else {
                i % 3 === 0 && sprite(p, 0.056, 0.04, -0.21, 3, [0.9, 1, 1], 0.65 * fade)
              }
            } else {
              p[1] = height(s) + ((y + g.time * (1.6 + t)) % 11)
              sprite(p, 0.026 + 0.04 * t, 0.09, -0.31, 3, [1, 0.24 + 0.51 * t, 0.032], 0.87 * fade)
            }
          }
        }
      }
      for (const a of particles) {
        const t = g.time - a.time,
          u = t / a.life,
          rock = 3 === a.kind || 5 === a.kind || 6 === a.kind
        const pos = add(a.p, mul(a.v, rock ? t : 0.5 * (1 - Math.exp(2 * -t))))
        if (4 === a.kind) {
          pos[0] += sin(7 * t + a.turn) * t + 2.6 * t
          pos[1] += 0.47 * a.v[1] * sin(3.14 * u) + 0.31 * cos(7 * t + a.turn)
          sprite(
            pos,
            a.r,
            a.r * (0.18 + abs(sin(a.turn + 9 * t))),
            a.turn + 5.6 * t,
            4,
            a.rgb,
            1 - smooth((u - 0.58) / 0.42),
          )
          continue
        }
        if (7 === a.kind) {
          sprite(pos, a.r + u * a.w, 0.41 * (a.r + u * a.w), a.turn, 7, a.rgb, a.alpha * (1 - u))
          continue
        }
        if (6 === a.kind) {
          pos[1] -= 11 * t * t
          if (pos[1] > a.p[1]) {
            const stretch = 1 + 2.7 * (1 - u)
            sprite(pos, a.r, a.r * stretch, a.turn * (1 + 3.7 * t), 6, a.rgb, a.alpha * (1 - smooth(u)))
          }
          continue
        }
        if (rock) {
          pos[1] -= (5 === a.kind ? 15 : 10) * t * t
        } else {
          pos[0] += t * t * 1.4
          pos[1] += t * t * 0.57
        }
        const w = a.r + a.w * (1 - (1 - u) ** 2)
        sprite(
          pos,
          w,
          w * (5 === a.kind ? 1.53 : rock ? 0.76 : 0.85),
          a.turn + t * (a.seed - 0.48),
          a.kind,
          a.rgb,
          a.alpha * (1 - smooth((u - 0.24) / 0.76)),
        )
      }
      for (const c of [g, ...g.traffic]) {
        if (abs(g.s - c.s) > 106) {
          continue
        }
        const { o, m } = pose(c)
        for (const a of [-1, 1]) {
          const p = transform(o, m, [a * (c.heavy ? 0.95 : 0.76), 0.9, c.heavy ? -3.67 : -2.5])
          sprite(p, 1.16, 0.87, 0, 2, [1, 0.105, 0.026], 0.52)
          if (c === g) {
            const strength = 0.1 + 0.124 * smooth((g.s - 2320) / 160) + 0.124 * g.tail + 0.29 * g.brake
            const flare = transform(o, m, [0.86 * a, 0.94, -2.71])
            sprite(
              flare,
              1.07 + 0.77 * g.brake,
              0.11 + 0.085 * g.brake,
              -g.roll,
              2,
              [1, 0.13, 0.03],
              0.31 + 0.56 * g.brake,
            )
            g.rain > 0.01 &&
              sprite(
                transform(o, m, [0.88 * a, 0.36, -3.69]),
                1.26,
                0.93,
                0,
                2,
                [1, 0.076, 0.009],
                g.rain * (0.28 + 0.32 * g.brake),
              )
            sprite(transform(o, m, [0.72 * a, 1.03, -3.01]), 2, 1.22, 0, 2, [1, 0.12, 0.04], strength)
            sprite(transform(o, m, [0.93 * a, 1.06, 2.86]), 1.22, 1.14, 0, 2, [1, 0.83, 0.5], 0.47)
          }
          if (c.jet > 0.04) {
            const f = (0.9 + 0.1 * sin(52 * g.time + a)) * c.jet
            const jet = (x, z, lift = 0) =>
              transform(o, m, [0.94 * a + x, 0.52 + 0.045 * z + lift, -2.98 - z * f])
            for (const [r, z, lift, color] of [
              [0.235, 3.35, 0, [0.02, 0.41, 1]],
              [0.143, 2.12, 0.025, [0.68, 1, 1]],
            ]) {
              const tip = jet(0, z, lift),
                left = jet(-0.6 * r, 0.55 * z, lift),
                right = jet(0.6 * r, 0.55 * z, lift)
              mesh.quad(jet(-r, 0, lift), jet(r, 0, lift), right, left, color, 19)
              mesh.quad(left, right, tip, tip, color, 19)
            }
            for (let j = 0; j < 6; j++) {
              const r = (1.25 - 0.14 * j) * f
              sprite(jet(0, 0.52 * j), r, 0.83 * r, 0, 2, [0.012, 0.6, 1], 0.46 - 0.046 * j)
            }
            sprite(jet(0, 0.15), 0.52 * f, 0.38 * f, 0, 2, [0.86, 1, 1], 0.94)
          } else if (c.boost > 0.09) {
            const f = 0.79 + 0.21 * sin(52 * g.time)
            const pipe = transform(o, m, [0.94 * a, 0.52, -2.96])
            sprite(pipe, 1.02 * f, 0.79 * f, 0, 2, [1, 0.42, 0.08], 0.94)
            sprite(pipe, 0.294 * f, 0.228 * f, 0, 2, [1, 0.9, 0.48], 1)
          }
          sprite(
            transform(o, m, [0.85 * a, 0.84, c.heavy ? 3.66 : 2.52]),
            0.88,
            0.77,
            0,
            2,
            [1, 0.78, 0.37],
            0.61,
          )
        }
      }
      return {
        mesh,
        water,
        data: new Float32Array(data),
      }
    },
    update: function update(g) {
      if (!(g.time < next)) {
        next = g.time + 0.024
        tails = tails.filter((t) => g.time - t.time < 0.215)
        fans = fans.filter((pair) => g.time - pair[1].time < 0.29)
        particles = particles.filter((a) => a.time + a.life > g.time)
        trails = trails.filter((a) => a.time + 3.3 > g.time)
        for (const c of [g, ...g.traffic]) {
          if (abs(g.s - c.s) > 94) {
            c.last = null
            continue
          }
          const { o, m, yaw, wheel } = pose(c)
          const slip = clamp(2.1 * abs(c.slide)),
            power = c === g ? 1 : c.heavy ? 0.83 : 0.52
          c === g &&
            tails.push({
              time: g.time,
              p: [-1, 1].map((a) => transform(o, m, [0.91 * a, 0.946, -2.67])),
            })
          const mark = [],
            spray = []
          const record = c === g && 2 === zone(g.s) && g.time >= nextWake
          if (record) {
            wakes.copyWithin(8, 0, 40)
            wakes.fill(0, 0, 8)
            nextWake = g.time + 0.051
          }
          for (const [i, { p, a, z, s, x }] of wheel.entries()) {
            if (c.air > 0.035) {
              continue
            }
            const id = zone(s),
              sand = abs(x) > width(s) - 1,
              hard = tar(s) && !sand,
              wet = pool(s, x)
            const strength =
              (hard ? 0.73 * slip : 0.23 + 1.15 * slip + (sand ? 0.43 : 0)) * power * (z > 0 ? 0.44 : 1) +
              1.35 * c.land
            const f = (4 === id ? 0.168 : 0.106) + 0.088 * slip + (c.heavy ? 0.045 : 0)
            const edge = [-1, 1].map((t) => add(p, [cos(yaw) * t * f, 0.059, -sin(yaw) * t * f]))
            mark[i] = edge
            if (c.last?.[i] && s > 2 && (!hard || slip > 0.25)) {
              const [u, v] = c.last[i]
              const col =
                4 === id ? 0x829dcb : 2 === id ? 0x412b22 : 1 === id ? 0xc88234 : hard ? 0x312929 : 0x914524
              5 === id ||
                wet ||
                trails.push({
                  time: g.time,
                  p: [u, v, edge[1], edge[0]],
                  color: mul(C(col), 4 === id ? 1.04 - 0.2 * slip : 1.29 - 0.48 * slip),
                  mat: 4 === id ? 13 : 7,
                })
              if (4 === id) {
                const lift = [0.074 * cos(yaw), 0.047, 0.074 * -sin(yaw)]
                trails.push({
                  time: g.time,
                  p: [v, add(v, lift), add(edge[1], lift), edge[1]],
                  color: [0.96, 0.99, 1],
                  mat: 13,
                })
              }
            }
            const color = hard
              ? [0.49, 0.49, 0.56]
              : 7 === id
                ? [0.49, 0.36, 0.36]
                : 1 === id
                  ? [1, 0.72, 0.33]
                  : [1, 0.596, 0.368]
            const push = a * (1.2 + 2 * rnd()) + 9 * c.slide
            const speed = [cos(yaw) * push - 3 * sin(yaw), 1 + 1.6 * rnd(), -sin(yaw) * push - 3 * cos(yaw)]
            if (5 === id) {
              const layer = film(s, x),
                intensity = power * (0.6 + 0.63 * layer) * clamp(c.v / 31, 0.35, 1.16)
              const force = (0.54 + 0.54 * slip) * intensity
              const side = a * (3.1 + 2.4 * rnd() + 2.2 * slip) + 2.7 * c.slide
              const jet = (k, up, back) => [
                cos(yaw) * side * k - sin(yaw) * back,
                up,
                -sin(yaw) * side * k - cos(yaw) * back,
              ]
              const sheet = {
                p,
                v: jet(1, 3.46 + 2.61 * force + 1.53 * rnd(), 0.13 * -c.v),
                time: g.time,
                wet: force,
                seed: rnd(),
                rain: !0,
              }
              spray[i] = sheet
              c.spray?.[i]?.rain && g.time - c.spray[i].time < 0.048 && fans.push([c.spray[i], sheet])
              const color = C(z < 0 ? 0xabc5e5 : 0x95c5e4)
              ;(z < 0 || rnd() < 0.42) &&
                drop(
                  p,
                  g.time,
                  jet(0.54, 1.2 + 2.74 * rnd(), 1.54),
                  0.49,
                  0.105,
                  0.84 + 0.41 * force,
                  0.28 * intensity,
                  1,
                  color,
                  6 * rnd(),
                )
              for (let j = 0; j < 3 + 4 * force; j++) {
                const k = 0.26 + 0.95 * rnd()
                drop(
                  p,
                  g.time,
                  jet(k, 1.17 + rnd() * (2.46 + 3.65 * force), 4 * rnd() - 1),
                  0.29 + 0.21 * rnd(),
                  0.008 + 0.013 * rnd(),
                  0,
                  0.58 + 0.35 * rnd(),
                  6,
                  j % 3 ? color : C(0xf1f8ff),
                  -a * (0.46 + 0.63 * rnd()),
                )
              }
              continue
            }
            if (2 === id) {
              const force = Math.sqrt(wet) * clamp(c.v / 27, 0.42, 1.16) * power
              if (wet > 0.015) {
                const entry = !c.spray?.[i],
                  k = force * (entry ? 1.22 : 1) * (z > 0 ? 1.05 : 0.87)
                const outward = a * (5.1 + 3.3 * k + 1.98 * rnd()) + 2.7 * c.slide
                const lift = (3.04 + 6.04 * k) * (0.84 + 0.32 * rnd())
                const carry = c.v * (z > 0 ? 0.31 : 0.19)
                const jet = (side, up, forward) => [
                  cos(yaw) * side + sin(yaw) * forward,
                  up,
                  -sin(yaw) * side + cos(yaw) * forward,
                ]
                const v = jet(outward, lift, carry)
                const front = {
                  p,
                  v,
                  time: g.time,
                  wet: k,
                  seed: rnd(),
                }
                spray[i] = front
                !entry && g.time - c.spray[i].time < 0.045 && fans.push([c.spray[i], front])
                record && z < 0 && wakes.set([x, s, g.time, force], a < 0 ? 0 : 4)
                const haze = jet(0.81 * outward, 0.59 * lift, 0.56 * carry)
                drop(p, g.time, haze, 0.38, 0.083, 0.39 + 0.28 * k, 0.36 * k, 5, C(0xcfb89b), 0.7 * a)
                for (let j = 0; j < 3 + 6 * k; j++) {
                  const factor = 0.47 + 0.96 * rnd()
                  const velocity = jet(
                    outward * factor,
                    lift * (0.45 + 0.87 * rnd()),
                    carry * (0.21 + 0.93 * rnd()),
                  )
                  const mud = rnd() < 0.45
                  const r = mud ? 0.021 + 0.024 * rnd() : 0.013 + 0.018 * rnd()
                  drop(
                    p,
                    g.time,
                    velocity,
                    0.27 + 0.36 * rnd(),
                    r,
                    0,
                    0.68 + 0.31 * rnd(),
                    6,
                    C(mud ? 0x6f4730 : rnd() < 0.53 ? 0xffefcf : 0xd4dadd),
                    -a * (0.46 + 0.76 * rnd()),
                  )
                }
                z < 0 &&
                  drop(
                    p,
                    g.time,
                    jet(0.46 * outward, 0.01, 0.14 * carry),
                    0.32,
                    0.119,
                    0.28,
                    0.53,
                    7,
                    C(0xe2d4bc),
                    0.24 * a,
                  )
              } else {
                rnd() < 0.59 &&
                  drop(p, g.time, mul(speed, 1.53), 0.32, 0.026 + 0.048 * rnd(), 0, 0.87, 3, C(0x542c1d))
              }
              continue
            }
            if (3 === id || 8 === id) {
              const gust = sin(0.25 * s + 1.2 * a) + 0.57 * sin(0.63 * s)
              const count = (z < 0 ? 2 : 1) + Number(sand || slip > 0.32) + Number(gust > 0.39)
              for (let j = 0; j < count; j++) {
                const vx = a * (1.2 + 5.94 * rnd()) + 7 * c.slide,
                  back = 1 + 4.28 * rnd()
                const rise = 0 === j ? 2.9 + 5.13 * rnd() : 1 + 4.52 * rnd()
                drop(
                  p,
                  g.time,
                  [cos(yaw) * vx - sin(yaw) * back, rise, -sin(yaw) * vx - cos(yaw) * back],
                  1.24 + 0.66 * rnd(),
                  0.106 + 0.16 * rnd(),
                  0,
                  1,
                  4,
                  C(
                    (8 === id
                      ? [0xff89b1, 0xffc9cc, 0xffd5da, 0xf698bb, 0xff6699]
                      : [0xce190b, 0xff6810, 0xffac2d, 0xf32f04, 0xeb380b])[Math.floor(5 * rnd())],
                  ),
                  6.27 * rnd(),
                )
              }
              slip > 0.25 && rnd() < 0.5 && drop(p, g.time, speed, 0.45, 0.12, 1.21, 0.2, 1, C(0xb1a393))
              continue
            }
            if (4 === id) {
              const force = (0.53 + slip + 0.41 * Number(sand)) * power
              drop(
                p,
                g.time,
                mul(speed, 1.58),
                0.64 + 0.43 * force,
                0.31,
                1.2 + 1.49 * force,
                0.369 + 0.32 * force,
                1,
                mul([0.83, 0.902, 1], 0.82 + 0.23 * rnd()),
                6 * rnd(),
              )
              for (let j = 0; j < 3; j++) {
                drop(
                  p,
                  g.time,
                  [speed[0] * rnd() * 3, 1 + 5.2 * rnd(), speed[2] * rnd() * 2],
                  0.67,
                  0.024 + 0.081 * rnd(),
                  0,
                  1,
                  3,
                  C(j ? 0xf7fdff : 0xaac6ee),
                )
              }
              continue
            }
            if (strength > 0 && rnd() < 0.49 + 0.71 * strength) {
              const q = add(p, [1.36 * (rnd() - 0.5), 0.16, 1.34 * (rnd() - 0.5)])
              drop(
                q,
                g.time,
                speed,
                0.36 + 0.46 * rnd() + 0.9 * strength,
                0.36 + 0.27 * rnd(),
                1.49 + strength * (2.94 + 0.65 * rnd()),
                0.42 + 0.36 * strength,
                1,
                mul(color, 0.76 + 0.4 * rnd()),
                4 * rnd(),
              )
              rnd() < 0.45 * strength &&
                drop(
                  q,
                  g.time,
                  mul(speed, 0.54),
                  1.4 + 0.89 * rnd(),
                  0.84,
                  4.5,
                  0.25,
                  1,
                  mul(color, 1.13),
                  3 * rnd(),
                )
              drop(p, g.time, mul(speed, 1.7), 0.19, 0.13, 0.62, 0.77, 1, mul(color, 0.81))
            }
            if (!hard && rnd() < 0.98 * strength) {
              const size = 0.033 + 0.096 * rnd()
              drop(
                p,
                g.time,
                [1.9 * speed[0], 2 + 5 * rnd(), 2 * speed[2]],
                0.57,
                size,
                0,
                0.98,
                3,
                mul(C(0x763322), 0.78 + 0.73 * rnd()),
              )
            }
          }
          c.last = mark
          c.spray = spray
          if (c.heavy || c.boost > 0.1) {
            const pos = transform(o, m, c.heavy ? [1.08, 3.52, 0.31] : [0.92, 0.61, -2.48])
            rnd() < 0.6 && drop(pos, g.time, [-sin(yaw), 2, -cos(yaw)], 0.7, 0.13, 1.03, 0.55, 1, C(0x453941))
          }
          if (c.hit > 0.43) {
            const p = transform(o, m, [1, 0.7, 1.6])
            for (let j = 0; j < 5; j++) {
              drop(
                p,
                g.time,
                [9 * rnd() - 4, 3 + 5 * rnd(), 8 * rnd() - 4],
                0.37,
                0.069,
                0,
                1,
                3,
                [1, 0.67, 0.18],
              )
            }
          }
        }
      }
    },
    wakes,
  }
}
