import source from './data/arena.js'

export function compile(map) {
  const { rows, tile, legend } = map,
    n = rows.length,
    mid = (n - 1) / 2
  if (!(n % 2) || rows.some((r) => r.length !== n)) {
    throw Error('Expected a square matrix with a middle tile')
  }
  const world = {
    ...map,
    n,
    hardRadius: (n * tile) / 2,
    wall: [],
    grass: [],
    cotton: [],
    cache: [],
    well: [],
    spawn: [],
  }
  const marked = new Set()
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      let k = rows[j][i],
        type = legend[k]
      if (!type) {
        throw Error('Unknown cell ' + i + ',' + j)
      }
      if ('open' === type || marked.has(j * n + i)) {
        continue
      }
      let x = (i - mid) * tile,
        y = (j - mid) * tile
      if ('S' === k || 'W' === k) {
        world[type].push([x, y, 'S' === k ? 0.84 : 1.52])
        continue
      }
      if ('B' === k) {
        world.cache.push([x, y, 0.74, 0.74, 0.74])
        continue
      }
      let w = 1,
        h = 1,
        free = (u, v) => rows[v]?.[u] === k && !marked.has(v * n + u)
      while (free(i + w, j)) {
        w++
      }
      more: while (j + h < n) {
        for (let u = i; u < i + w; u++) {
          if (!free(u, j + h)) {
            break more
          }
        }
        h++
      }
      for (let v = j; v < j + h; v++) {
        for (let u = i; u < i + w; u++) {
          marked.add(v * n + u)
        }
      }
      let hx = (w * tile) / 2,
        hy = (h * tile) / 2
      world[type].push([x + hx - tile / 2, y + hy - tile / 2, Math.hypot(hx, hy), hx, hy])
    }
  }
  if (8 !== world.spawn.length || 4 !== world.well.length) {
    throw Error('Invalid spawn or well count')
  }
  return world
}

export const grid = compile(source)

const { abs, max, min, sqrt } = Math

export const extent = (p) => max(abs(p.x), abs(p.y))

export const inside = (q, a, inset = 0) =>
  null != q.hx
    ? abs(a.x - q.x) <= q.hx - inset && abs(a.y - q.y) <= q.hy - inset
    : (q.x - a.x) ** 2 + (q.y - a.y) ** 2 <= (q.r - inset) ** 2

export function separation(p, b) {
  const x = abs(p.x - b.x) - b.hx,
    y = abs(p.y - b.y) - b.hy
  return x > 0 && y > 0 ? sqrt(x * x + y * y) : max(x, y)
}

export function sweep(p, u, v, b, r, limit = 1 / 0) {
  const x = p.x - b.x,
    y = p.y - b.y,
    w = b.hx,
    h = b.hy,
    dx = abs(x) - w,
    dy = abs(y) - h
  if (dx > r + limit || dy > r + limit) {
    return 1 / 0
  }
  if (dx <= 0 && dy <= 0) {
    return 0
  }
  if (max(dx, 0) ** 2 + max(dy, 0) ** 2 < r * r - 1e-10) {
    return 0
  }
  const X = w + r,
    Y = h + r
  if ((x >= X && u >= 0) || (x <= -X && u <= 0) || (y >= Y && v >= 0) || (y <= -Y && v <= 0)) {
    return 1 / 0
  }
  let tx = 0 === u ? -1 / 0 : ((u > 0 ? -X : X) - x) / u,
    ty = 0 === v ? -1 / 0 : ((v > 0 ? -Y : Y) - y) / v
  let t = max(0, tx, ty)
  if (t > limit) {
    return 1 / 0
  }
  const a = x + u * t,
    c = y + v * t
  if (abs(a) > X + 0.000001 || abs(c) > Y + 0.000001) {
    return 1 / 0
  }
  if (!r || abs(a) <= w || abs(c) <= h) {
    return t
  }
  let i = (a < 0 ? -w : w) - x,
    j = (c < 0 ? -h : h) - y,
    f = i * u + j * v,
    k = r * r - (i * i + j * j - f * f)
  if (k < 0 || f < 0) {
    return 1 / 0
  }
  t = f - sqrt(k)
  return t >= -1e-8 && t <= limit ? max(0, t) : 1 / 0
}

export function normalAngle(b, p) {
  if (!b.hx) {
    return Math.atan2(p.y - b.y, p.x - b.x)
  }
  let x = p.x - b.x,
    y = p.y - b.y
  return Math.atan2(y - max(-b.hy, min(b.hy, y)), x - max(-b.hx, min(b.hx, x)))
}

export function separate(a, b) {
  const x = a.x - b.x,
    y = a.y - b.y,
    r = a.r + 0.001
  if (abs(x) >= b.hx + r || abs(y) >= b.hy + r) {
    return !1
  }
  let u = x - max(-b.hx, min(b.hx, x)),
    v = y - max(-b.hy, min(b.hy, y)),
    d = u * u + v * v
  if (d >= r * r) {
    return !1
  }
  if (d) {
    let push = r / sqrt(d) - 1
    a.x += push * u
    a.y += push * v
  } else {
    b.hx - abs(x) < b.hy - abs(y)
      ? (a.x = b.x + (x < 0 ? -1 : 1) * (b.hx + r))
      : (a.y = b.y + (y < 0 ? -1 : 1) * (b.hy + r))
  }
  return !0
}

export function edgeTime(a, u, v, r) {
  const d = grid.hardRadius - r
  return min(0 === u ? 1 / 0 : ((u > 0 ? d : -d) - a.x) / u, 0 === v ? 1 / 0 : ((v > 0 ? d : -d) - a.y) / v)
}

const N = grid.n,
  T = grid.tile,
  H = (N - 1) / 2,
  base = grid.rows.join('')

const cell = (a) => max(0, min(N - 1, Math.round(a.y / T) + H)) * N + max(0, min(N - 1, Math.round(a.x / T) + H))

const points = Array.from(base, (_, i) => ({
  x: ((i % N) - H) * T,
  y: (Math.floor(i / N) - H) * T,
}))

const adj = points.map((_, i) =>
  [i - N, i + 1, i + N, i - 1].filter(
    (n) => n >= 0 && n < N * N && '#' !== base[n] && (abs(n - i) > 1 || Math.floor(n / N) === Math.floor(i / N)),
  ),
)

export function waypoint(g, a, goal) {
  if (!g.walls.length || g.clear(a, goal, 0.845, goal)) {
    return goal
  }
  let id = cell(goal)
  if (g.pathCount !== g.boxes.length) {
    g.pathCount = g.boxes.length
    g.routes = new Map()
    g.closed = new Set(g.boxes.map(cell))
  }
  if (!g.routes.has(id)) {
    let next = new Int16Array(N * N).fill(-1),
      queue = [id]
    next[id] = id
    for (let i = 0; i < queue.length; i++) {
      for (let n of adj[queue[i]]) {
        if (-1 === next[n] && !g.closed.has(n)) {
          next[n] = queue[i]
          queue.push(n)
        }
      }
    }
    g.routes.set(id, next)
  }
  let chain = g.routes.get(id),
    b = cell(a),
    q = points[b]
  for (let i = 0; i < 5 && b !== id; i++) {
    b = chain[b]
    if (b < 0 || !g.clear(a, points[b], 0.841, goal)) {
      break
    }
    q = points[b]
  }
  return q
}
