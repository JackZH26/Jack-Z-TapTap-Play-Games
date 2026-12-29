import { stages } from './stages.js'

import { pool as wetSample } from './wetland.js'

export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))

export function smooth(t) {
  t = clamp(t)
  return t * t * (3 - 2 * t)
}

export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

export let length = 0,
  gates = [],
  islands = [],
  bends = [],
  segments = [],
  wetStart = -1000,
  revision = 0

let cells = [],
  rows = []

export function configure(ids) {
  if (ids.length === segments.length && ids.every((id, i) => segments[i].id === id)) {
    return
  }
  revision++
  length = 0
  cells = []
  islands = []
  bends = []
  segments = ids.map((id, index) => {
    const stage = stages[id],
      start = length,
      end = start + stage.size
    const seg = {
      ...stage,
      id,
      index,
      start,
      end,
    }
    stage.island && islands.push(start + stage.island)
    for (const [a, b, k] of stage.bends) {
      bends.push([a + start, b + start, k])
    }
    for (let s = start; s < end; s += 32) {
      cells.push(seg)
    }
    length = end
    return seg
  })
  gates = segments.slice(1).map((t) => t.start)
  wetStart = segments.find((t) => 2 === t.id)?.start ?? -1000
  rows = []
  let x = 0,
    z = 0
  for (let s = -192; s <= length + 320; s++) {
    const yaw = bends.reduce((angle, [a, b, k]) => angle + k * smooth((s - a) / (b - a)), 0)
    const si = Math.sin(yaw),
      co = Math.cos(yaw)
    rows.push({
      x,
      z,
      y: height(s),
      yaw,
      si,
      co,
      slope: 0.5 * (height(s + 1) - height(s - 1)),
    })
    x += si
    z += co
  }
}

export const segment = (s) => cells[clamp(Math.floor(s / 32), 0, cells.length - 1)]

export const zone = (s) => segment(s).id

export const local = (s) => s - segment(s).start

export const pool = (s, x) => wetSample(s - wetStart + 1024, x)

export function climate(s, out) {
  out.fill(0)
  const t = segment(s),
    a = segment(s - 46),
    b = segment(s + 46)
  if (a === b) {
    out[t.id] = 1
  } else {
    const f = smooth((s - b.start + 46) / 92)
    out[a.id] = 1 - f
    out[b.id] = f
  }
  return out
}

export function rainAt(s) {
  const a = segment(s + 36),
    b = segment(s - 24)
  const t = 5 === a.id ? a : b
  if (5 !== t.id) {
    return 0
  }
  const fade =
    (t.index ? smooth((s - t.start + 36) / 42) : 1) * (t.end === length ? 1 : smooth((t.end - s + 24) / 38))
  return fade * (0.83 + 0.1 * Math.sin(0.047 * s) + 0.07 * Math.cos(0.083 * s))
}

export const film = (s, x) =>
  5 === zone(s)
    ? rainAt(s) *
      clamp(
        0.48 +
          0.12 * Math.sin(0.36 * s + 0.94 * x) +
          0.18 * Math.cos(0.17 * s - 1.36 * x) +
          0.23 * smooth((Math.abs(x) - 2.6) / 2.5),
        0.13,
        1,
      )
    : 0

export function fork(s) {
  for (const a of islands) {
    if (s >= a - 42 && s < a + 84) {
      return {
        a,
        f: smooth((s - a + 8) / 25) * smooth((a + 67 - s) / 23),
      }
    }
  }
  return null
}

export function height(s) {
  const t = segment(s),
    u = s - t.start,
    fade = smooth(u / 75) * smooth((t.size - u) / 74)
  let y = 0.8 * Math.sin(s / 33) + 0.47 * Math.cos(s / 18)
  0 === t.id && (y += 3 * smooth((u - 396) / 23) - 2.4 * smooth((u - 419) / 18))
  1 === t.id && (y += 1.8 * Math.sin(u / 44))
  ;(3 !== t.id && 4 !== t.id && 8 !== t.id) || (y += 6 * Math.sin(u / 107))
  7 === t.id && (y += 1.45 * Math.sin(u / 26))
  return y * fade
}

export const width = (s) =>
  6 +
  (0 === zone(s) ? 1.1 * smooth((local(s) - 217) / 30) * smooth((348 - local(s)) / 23) : 0) +
  4.5 * (fork(s)?.f || 0)

export const tar = (s) => (0 === zone(s) ? local(s) >= 452 : 3 === zone(s) || (zone(s) >= 5 && 7 !== zone(s)))

configure([0, 1, 2, 3, 4, 5])

export function road(s) {
  const i = clamp(Math.floor(s), -192, length + 319),
    u = clamp(s - i),
    a = rows[i + 192],
    b = rows[i + 193]
  const yaw = a.yaw + (b.yaw - a.yaw) * u,
    si = Math.sin(yaw),
    co = Math.cos(yaw)
  return {
    s,
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
    z: a.z + (b.z - a.z) * u,
    si,
    co,
    yaw,
    slope: a.slope + (b.slope - a.slope) * u,
    k: b.yaw - a.yaw,
  }
}

export function point(s, x = 0, lift = 0) {
  const p = road(s)
  return [p.x + x * p.co, p.y + lift, p.z - x * p.si]
}

export const approach = (v, target, rate, dt) => v + (target - v) * (1 - Math.exp(-rate * dt))
