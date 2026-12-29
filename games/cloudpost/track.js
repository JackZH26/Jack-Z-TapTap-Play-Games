import { EPS, clamp, add, sub, mul, dot, cross, norm, distance, lerp } from './math.js'

export const TRACK_NAMES = [
  '第一封晨邮',
  '云隙试飞',
  '纸帽弯道',
  '环线取巧',
  '风车来信',
  '蓝翼侧风',
  '错层邮路',
  '远岛投递',
  '两次飞跃',
  '窄轨晚霞',
  '港口会车',
  '珍邮终点',
]

export const THEMES = ['晨邮云站', '风车群岛', '落日邮港']

export const TARGETS = [45, 50, 55, 55, 60, 60, 65, 65, 65, 70, 70, 75]

const BOOKMARKS = [1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4],
  cache = new Map()

const UP = {
  x: 0,
  y: 1,
  z: 0,
}

function pathBuilder() {
  const points = []
  let p = {
    x: 0,
    y: 0,
    z: 0,
  }
  const point = (v) => {
    ;(!points.length || distance(points.at(-1), v) > 1e-6) &&
      points.push({
        ...v,
      })
    p = {
      ...v,
    }
  }
  point(p)
  return {
    points,
    line: (q) => {
      const start = {
          ...p,
        },
        n = Math.max(1, Math.ceil(distance(start, q) / 0.65))
      for (let i = 1; i <= n; i++) {
        point(lerp(start, q, i / n))
      }
    },
    curve: (a, b, q) => {
      const start = {
          ...p,
        },
        n = Math.max(12, Math.ceil((distance(start, a) + distance(a, b) + distance(b, q)) / 0.65))
      for (let i = 1; i <= n; i++) {
        const t = i / n,
          u = 1 - t
        point({
          x: u * u * u * start.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t * t * t * q.x,
          y: u * u * u * start.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * q.y,
          z: u * u * u * start.z + 3 * u * u * t * a.z + 3 * u * t * t * b.z + t * t * t * q.z,
        })
      }
    },
    point,
    get end() {
      return p
    },
  }
}

function connect(b, length, sign = 1) {
  const p = {
      ...b.end,
    },
    L = length,
    A = Math.min(5, 0.08 * L) * sign
  const q = (x, z) => ({
    x: p.x + x,
    y: p.y,
    z: p.z + z,
  })
  b.curve(q(L / 6, 0), q(L / 3, A), q(L / 2, A))
  b.curve(q((2 * L) / 3, A), q((5 * L) / 6, 0), q(L, 0))
}

const modulePoints = (function modulePath() {
  const b = pathBuilder(),
    v = (x, z) => ({
      x,
      y: 0,
      z,
    }),
    k = 4.4182779984
  b.line(v(14, 0))
  b.curve(v(14 + k, 0), v(22, 8 - k), v(22, 8))
  b.line(v(22, 22))
  b.curve(v(22, 22 + k), v(14 + k, 30), v(14, 30))
  b.line(v(-8, 30))
  b.curve(v(-8 - k, 30), v(-16, 22 + k), v(-16, 22))
  b.line(v(-16, 14))
  b.curve(v(-16, 14 - k), v(-8 - k, 6), v(-8, 6))
  let s = 0
  const arc = [0]
  for (let i = 1; i < b.points.length; i++) {
    s += distance(b.points[i - 1], b.points[i])
    arc.push(s)
  }
  const end = s
  for (let i = 0; i < b.points.length; i++) {
    const t = arc[i] / end
    b.points[i].y = -6 * (3 * t * t - 2 * t * t * t)
  }
  b.point(b.points.at(-1))
  b.line({
    x: 30,
    y: -6,
    z: 6,
  })
  return b.points
})()

function build(index, padding) {
  const b = pathBuilder(),
    shortcuts = [],
    count = Math.max(2, BOOKMARKS[index - 1])
  connect(b, 30 + padding, index % 2 ? 1 : -1)
  for (let i = 0; i < count; i++) {
    const origin = {
        ...b.end,
      },
      start = b.points.length - 1
    for (const q of modulePoints.slice(1)) {
      b.point(add(origin, q))
    }
    const low = b.points.findIndex(
      (p, n) =>
        n > start &&
        Math.abs(p.x - (origin.x - 8)) < 0.1 &&
        Math.abs(p.y - origin.y + 6) < 0.01 &&
        Math.abs(p.z - origin.z - 6) < 0.1,
    )
    i < BOOKMARKS[index - 1] &&
      shortcuts.push({
        id: `${index}-${i + 1}`,
        startIndex: start,
        lowIndex: Math.max(start + 1, low),
        origin,
      })
    i < count - 1 && connect(b, 40 + padding, (i + index) % 2 ? 1 : -1)
  }
  connect(b, 30 + padding, index % 2 ? -1 : 1)
  let length = 0
  const points = b.points.map((p, i) => {
    i && (length += distance(b.points[i - 1], p))
    return {
      ...p,
      s: length,
    }
  })
  const halfWidth = index >= 10 ? 2 : index >= 7 ? 2.25 : 2.5
  for (let i = 0; i < points.length; i++) {
    const t = norm(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(0, i - 1)]))
    points[i].t = t
    points[i].r = norm(cross(t, UP))
    points[i].w = halfWidth
  }
  for (const q of shortcuts) {
    q.takeoffS = points[q.startIndex].s
    q.window = [q.takeoffS - 6, q.takeoffS + 4]
    q.targetS = [points[q.lowIndex].s, points[q.lowIndex].s + 37]
    q.target = {
      x: q.origin.x + 18,
      y: q.origin.y - 6,
      z: q.origin.z + 6,
    }
    q.side = 1
  }
  return {
    index,
    theme: Math.floor((index - 1) / 4),
    name: TRACK_NAMES[index - 1],
    points,
    length,
    halfWidth,
    shortcuts,
    minY: points.at(-1).y,
    rescueY: points.at(-1).y - 14,
    revision: 1,
  }
}

export function makeTrack(index = 1) {
  index = clamp(0 | index, 1, 12)
  if (cache.has(index)) {
    return cache.get(index)
  }
  const desired = 12 * TARGETS[index - 1]
  let track,
    lo = 0,
    hi = 300
  for (let i = 0; i < 13; i++) {
    const mid = (lo + hi) / 2
    track = build(index, mid)
    track.length < desired ? (lo = mid) : (hi = mid)
  }
  track = build(index, (lo + hi) / 2)
  bakeSurfaces(track)
  cache.set(index, track)
  return track
}

export function at(track, s) {
  const points = track.points
  s = clamp(s, 0, track.length)
  let lo = 0,
    hi = points.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    points[mid].s <= s ? (lo = mid) : (hi = mid)
  }
  const a = points[lo],
    b = points[Math.min(lo + 1, points.length - 1)],
    u = (s - a.s) / (b.s - a.s || 1),
    p = lerp(a, b, u),
    t = norm(lerp(a.t, b.t, u))
  return {
    ...p,
    s,
    t,
    r: norm(cross(t, UP)),
    w: a.w,
    index: lo,
  }
}

export function ground(track, s, d = 0) {
  const p = at(track, s)
  return {
    ...add(p, mul(p.r, d)),
    s,
    t: p.t,
    r: p.r,
    w: p.w,
    index: p.index,
  }
}

function bakeSurfaces(track) {
  const surfaces = [],
    buckets = new Map()
  for (let i = 0; i < track.points.length - 1; i++) {
    const a = track.points[i],
      b = track.points[i + 1],
      w = a.w - 0.35,
      l0 = add(a, mul(a.r, -w)),
      r0 = add(a, mul(a.r, w)),
      l1 = add(b, mul(b.r, -w)),
      r1 = add(b, mul(b.r, w))
    let normal = norm(cross(sub(l1, l0), sub(r0, l0)))
    normal.y < 0 && (normal = mul(normal, -1))
    const face = {
      index: i,
      a,
      b,
      l0,
      r0,
      l1,
      r1,
      normal,
      t: norm(sub(b, a)),
    }
    surfaces.push(face)
    for (
      let z = Math.floor(Math.min(l0.z, r0.z, l1.z, r1.z) / 12);
      z <= Math.floor(Math.max(l0.z, r0.z, l1.z, r1.z) / 12);
      z++
    ) {
      for (
        let x = Math.floor(Math.min(l0.x, r0.x, l1.x, r1.x) / 12);
        x <= Math.floor(Math.max(l0.x, r0.x, l1.x, r1.x) / 12);
        x++
      ) {
        const key = x + ',' + z
        buckets.has(key) || buckets.set(key, [])
        buckets.get(key).push(face)
      }
    }
  }
  track.surfaces = surfaces
  track.buckets = buckets
}

export function nearbySurfaces(track, p, q) {
  const found = new Set()
  for (let z = Math.floor(Math.min(p.z, q.z) / 12); z <= Math.floor(Math.max(p.z, q.z) / 12); z++) {
    for (let x = Math.floor(Math.min(p.x, q.x) / 12); x <= Math.floor(Math.max(p.x, q.x) / 12); x++) {
      for (const f of track.buckets.get(x + ',' + z) || []) {
        found.add(f)
      }
    }
  }
  return found
}
