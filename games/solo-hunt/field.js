export const X = 13.5,
  Y = 31,
  foot = 0.55

const limit = (v, r) => Math.max(-r, Math.min(r, v))

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

const rect = ([x, y, w, h]) => ({
  x,
  y,
  w,
  h,
  l: x - w / 2,
  r: x + w / 2,
  t: y - h / 2,
  b: y + h / 2,
})

const spines = [
  [
    [-4.9, -0.6, 2.3, 4.7],
    [4.8, 5.7, 2.6, 2.6],
    [2.5, -6.4, 6.2, 2],
    [-2.5, 9, 6.5, 2],
    [-9, 5.5, 2, 6.3],
    [9.2, -2, 2.1, 6],
  ],
  [
    [2.7, -1, 2, 7],
    [-4, 5.2, 2.6, 7.6],
    [6.4, 8, 6, 2],
    [-6, -7, 6.5, 2],
    [9, -4, 2.4, 6],
  ],
  [
    [-3.5, -4, 2.6, 7.2],
    [3.7, 4.6, 2.8, 8.5],
    [-6, 5, 7, 2.6],
    [5, -5, 6.8, 2.3],
    [9.4, 5.5, 2, 5],
  ],
  [
    [-4.7, -0.5, 2.5, 4.5],
    [4.7, -0.5, 2.5, 4.5],
    [0, 8.4, 8.6, 2],
    [-7, -8.2, 5.4, 2],
    [7, -8.2, 5.4, 2],
  ],
  [
    [-3, 0, 2.8, 3.2],
    [3.8, -5.6, 3.8, 4.7],
    [4.6, 5, 3, 3],
    [-4.5, 8.5, 3, 3],
    [-9, -6.5, 2.2, 5.6],
    [9.5, 0, 2, 3],
  ],
  [
    [-4.4, -3, 9.5, 2.6],
    [5.1, 6.2, 8.4, 2.7],
    [-6.5, 7, 3, 4],
    [8, -4, 2, 7],
  ],
  [
    [-3, 3, 2.4, 8],
    [3.1, -3, 2.4, 8],
    [-8, -6.5, 4, 3],
    [7, 7, 6, 3],
    [9.4, -1, 2, 4],
  ],
  [
    [-4, 3, 2.6, 3.1],
    [4, 3, 2.6, 3.1],
    [-4, -5.3, 2.6, 3.1],
    [4, -5.3, 2.6, 3.1],
    [0, 9.3, 3, 2],
  ],
  [
    [-4.6, -3, 2.4, 11],
    [4.6, 3, 2.4, 11],
    [-6.9, 8.7, 6, 2],
    [7, -8.7, 6, 2],
  ],
  [
    [-6, 0, 8, 3.3],
    [6, 0, 8, 3.3],
    [0, -7.6, 5.6, 2],
    [0, 8, 5.6, 2],
  ],
  [
    [-6.6, 5.3, 6, 2.1],
    [3.5, -2, 2.7, 10.6],
    [-4, -4, 3.8, 5],
    [6.7, 8.5, 6.5, 2.1],
    [9.7, -3, 2, 6],
  ],
  [
    [-5, 0, 3, 8],
    [5, 0, 3, 8],
    [-7, -9, 6, 2],
    [7, 9, 6, 2],
  ],
  [
    [-3.1, -2.1, 3, 5],
    [3.2, 3.7, 3, 4],
    [7.1, -5.1, 4.6, 3.6],
    [-4.9, 7.3, 6.2, 2.6],
    [-9.5, -3, 2.2, 7],
  ],
  [
    [-4.5, 0, 6.1, 2.5],
    [4.5, -5.2, 6.4, 2.4],
    [5, 6, 5.7, 3.3],
    [-5, -8, 2.6, 3],
    [-7.3, 8.4, 3, 2],
  ],
  [
    [-3, 4.6, 2.2, 9],
    [3, 4.6, 2.2, 9],
    [0, -6, 8.6, 2.6],
    [-9, -0.8, 2, 5],
    [9, -0.8, 2, 5],
  ],
  [
    [-4.3, 4, 3, 3],
    [4.3, -4, 3, 3],
    [-6.3, -5.7, 4, 3],
    [6.3, 6.4, 3, 3],
    [0.1, 9, 3, 2],
  ],
  [
    [-3.6, 2, 2.3, 8],
    [3.7, -3, 2.4, 9],
    [6.2, 7.9, 6.2, 2.6],
    [-6, -7.3, 6.4, 2.6],
  ],
  [
    [-5.1, -2, 7.6, 2.7],
    [5.1, 6.5, 7.6, 2.7],
    [-6.3, 6, 3, 3.4],
    [6, -3.8, 3, 5],
  ],
  [
    [-5, 4, 2.5, 7],
    [2, -5.6, 7.2, 2.5],
    [6.5, 4.8, 3, 4.5],
    [-8, -6.4, 3, 3],
    [0, 9.7, 2.5, 2],
  ],
  [
    [-5.6, 0, 3.6, 3.4],
    [5.6, 0, 3.6, 3.4],
    [0, -9, 5, 2.6],
    [-6.3, 8.2, 5, 2.6],
    [6.3, 8.2, 5, 2.6],
  ],
]

const districts = [
  [
    [-6, 15, 7, 2.5],
    [5, 16.5, 3, 6.5],
    [-2, 23, 3.5, 6],
    [7, 27, 5, 2],
  ],
  [
    [-5, 16, 3.4, 6.4],
    [3.7, 15, 4.4, 3],
    [6, 22, 6.4, 2.3],
    [-5.6, 25.5, 6, 2.6],
  ],
  [
    [0, 15, 10, 2.6],
    [-8.5, 21, 2.3, 5.3],
    [2, 23.4, 6.6, 3.3],
  ],
  [
    [-7, 16, 5, 2.5],
    [2, 17, 2.7, 8],
    [-3.7, 24.5, 3, 5.6],
    [8, 25, 3.5, 3.3],
  ],
  [
    [-5.2, 15, 8, 2.1],
    [6, 15, 6, 2.1],
    [-2.3, 22, 3.3, 5.5],
    [6, 25.5, 5.8, 3],
  ],
  [
    [-6.7, 17.4, 3.3, 7.5],
    [5.7, 17, 3.4, 7.4],
    [0, 26, 8.5, 2.6],
  ],
]

const names = [
  '道岔货场',
  '西风支线',
  '断崖缺口',
  '双栏围场',
  '松针岛',
  '错冰阶',
  '水晶弯',
  '回声钟阵',
  '分流槽',
  '铸桥',
  '泄火渠',
  '炉心柱阵',
  '盘根径',
  '青石台',
  '遗迹甬道',
  '四方祭台',
  '旧栈桥',
  '碎礁湾',
  '回潮弯',
  '蟹钳隘口',
]

const maps = new Map()

export function field(room) {
  if (maps.has(room)) {
    return maps.get(room)
  }
  const blocks = spines[room].map(rect)
  for (const s of [-1, 1]) {
    const i = (room + (s < 0 ? 2 : 0) + Math.floor(room / 4)) % districts.length
    for (const [x, y, w, h] of districts[i]) {
      blocks.push(rect([room % 2 ? x : -x, y * s, w, h]))
    }
  }
  const result = {
    name: names[room],
    blocks,
    graphs: new Map(),
  }
  maps.set(room, result)
  return result
}

export function clear(map, p, r = 0.55) {
  return (
    Math.abs(p.x) <= X - r &&
    Math.abs(p.y) <= Y - r &&
    !map.blocks.some((b) => p.x > b.l - r && p.x < b.r + r && p.y > b.t - r && p.y < b.b + r)
  )
}

export function open(map, p, r = 0.55) {
  let x = limit(p.x, X - r),
    y = limit(p.y, Y - r)
  for (const b of map.blocks) {
    const l = b.l - r,
      a = b.r + r,
      t = b.t - r,
      d = b.b + r
    if (x <= l || x >= a || y <= t || y >= d) {
      continue
    }
    const m = Math.min(x - l, a - x, y - t, d - y)
    m === x - l ? (x = l) : m === a - x ? (x = a) : (y = m === y - t ? t : d)
  }
  return {
    x,
    y,
  }
}

export function slide(map, p, dx, dy, r = 0.55) {
  const end = {
    x: limit(p.x + dx, X - r),
    y: limit(p.y + dy, Y - r),
  }
  if (sight(map, p, end, r)) {
    p.x = end.x
    p.y = end.y
    return
  }
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.5))
  for (let i = 0; i < steps; i++) {
    let x = limit(p.x + dx / steps, X - r),
      y = limit(p.y + dy / steps, Y - r)
    for (const b of map.blocks) {
      p.y > b.t - r && p.y < b.b + r && x > b.l - r && x < b.r + r && (x = dx > 0 ? b.l - r : b.r + r)
    }
    for (const b of map.blocks) {
      x > b.l - r && x < b.r + r && y > b.t - r && y < b.b + r && (y = dy > 0 ? b.t - r : b.b + r)
    }
    p.x = x
    p.y = y
  }
}

function fraction(map, a, b, r) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  let best = 1
  for (const k of map.blocks) {
    const l = k.l - r,
      h = k.r + r,
      t = k.t - r,
      d = k.b + r
    if ((a.x <= l && b.x <= l) || (a.x >= h && b.x >= h) || (a.y <= t && b.y <= t) || (a.y >= d && b.y >= d)) {
      continue
    }
    const start = Math.max(
      0 === dx ? -1 / 0 : ((dx > 0 ? l : h) - a.x) / dx,
      0 === dy ? -1 / 0 : ((dy > 0 ? t : d) - a.y) / dy,
    )
    const end = Math.min(
      0 === dx ? 1 / 0 : ((dx > 0 ? h : l) - a.x) / dx,
      0 === dy ? 1 / 0 : ((dy > 0 ? d : t) - a.y) / dy,
    )
    start < end && start < best && (best = Math.max(0, start))
  }
  return best
}

export const sight = (map, a, b, r = 0) => 1 === fraction(map, a, b, r)

export function stop(map, a, b, r = 0) {
  const t = fraction(map, a, b, r)
  return open(
    map,
    {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
    },
    r,
  )
}

function network(map, r) {
  if (map.graphs.has(r)) {
    return map.graphs.get(r)
  }
  const nodes = [],
    m = r + 0.055
  for (const b of map.blocks) {
    for (const x of [b.l - m, b.r + m]) {
      for (const y of [b.t - m, b.b + m]) {
        clear(
          map,
          {
            x,
            y,
          },
          r,
        ) &&
          nodes.push({
            x,
            y,
          })
      }
    }
  }
  const cost = nodes.map((a) => nodes.map((b) => (sight(map, a, b, r) ? dist(a, b) : 1 / 0)))
  const next = nodes.map(() => nodes.map((_, i) => i))
  const n = nodes.length
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const d = cost[i][k] + cost[k][j]
        if (d < cost[i][j]) {
          cost[i][j] = d
          next[i][j] = next[i][k]
        }
      }
    }
  }
  const result = {
    nodes,
    cost,
    next,
  }
  map.graphs.set(r, result)
  return result
}

export function route(map, a, b, r = 0.55) {
  const goal = clear(map, b, r) ? b : open(map, b, r)
  if (sight(map, a, goal, r)) {
    return [goal]
  }
  const { nodes, cost, next } = network(map, r)
  const starts = [],
    ends = []
  for (let i = 0; i < nodes.length; i++) {
    sight(map, a, nodes[i], r) && starts.push([i, dist(a, nodes[i])])
    sight(map, goal, nodes[i], r) && ends.push([i, dist(goal, nodes[i])])
  }
  let start,
    end,
    best = 1 / 0
  for (const [i, d] of starts) {
    for (const [j, e] of ends) {
      const n = d + cost[i][j] + e
      if (n < best) {
        best = n
        start = i
        end = j
      }
    }
  }
  if (void 0 === start) {
    return []
  }
  const path = [nodes[start]]
  while (start !== end) {
    start = next[start][end]
    path.push(nodes[start])
  }
  path.push(goal)
  while (path.length > 1 && sight(map, a, path[1], r)) {
    path.shift()
  }
  return path
}

export function stations(room, mirror = 1, reverse = !1) {
  const map = field(room),
    side = mirror * (room % 2 ? -1 : 1),
    north = reverse ? 1 : -1
  const points = [
    [8.6, 22],
    [-8.8, -22],
    [7.8, -9],
  ]
  room % 4 === 1 && points.splice(0, 3, [-8.6, 21], [8.8, -17], [-8.7, -26])
  room % 4 === 2 && points.splice(0, 3, [7.8, 17], [-8.6, -24], [8.4, 26])
  return points.map(([x, y]) =>
    open(
      map,
      {
        x: side * x,
        y: north * y,
      },
      1.4,
    ),
  )
}

export function supplies(room, mirror, reverse) {
  const s = mirror * (room % 2 ? -1 : 1) * (room % 4 === 1 ? -1 : 1),
    d = reverse ? -1 : 1
  return [
    {
      x: 10.5 * -s,
      y: 27.9 * -d,
      kind: 'ash',
    },
    {
      x: 10.5 * s,
      y: 28.2 * d,
      kind: 'heal',
    },
  ]
}
