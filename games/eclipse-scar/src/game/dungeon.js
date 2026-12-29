// All distances are in metres, (+x,+z) points east and south. Room IDs start at 1.
export const directions = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
export const edges = [
  [1, 2],
  [1, 5],
  [2, 3],
  [2, 6],
  [3, 4],
  [3, 7],
  [5, 6],
  [5, 9],
  [6, 7],
  [6, 10],
  [7, 8],
  [8, 12],
  [9, 13],
  [10, 11],
  [10, 14],
  [11, 12],
  [11, 15],
  [12, 16],
  [13, 14],
  [15, 16],
]
export const seals = [4, 8, 11, 13]
export const briarBanks = [
  [2.18, 5.26],
  [5.26, 7.56],
]
export const azimuth = Math.PI / 4
export const TAU = Math.PI * 2
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const heading = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
export const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const lerp = (a, b, t) => a + (b - a) * t
export const at = (p, a, s) => ({ x: p.x + Math.sin(a) * s, z: p.z + Math.cos(a) * s })
export const pad = (n) => String(n).padStart(2, '0')
export function rng(seed) {
  let z = seed >>> 0
  return () => {
    z = (Math.imul(1664525, z) + 1013904223) >>> 0
    return z / 4294967296
  }
}
// The second language travels with each authored entry.
const data = [
  [
    '雨夜殡所',
    'House of Rain',
    'rain',
    'wake',
    15,
    15,
    '冷雨带走了你的名字。让他们替你记住。',
    'The rain took your name. Let the dead remember it.',
  ],
  [
    '烛骨长廊',
    'The Bone Votive',
    'bone',
    'shrines',
    13,
    17.2,
    '烛台下埋着的，是下一批将要醒来的亡者。',
    'What sleeps below the candles will not sleep for long.',
  ],
  [
    '风琴庭',
    'Court of Pipes',
    'choir',
    'organ',
    16,
    14,
    '听风。下一列铜管，已经开始吸气。',
    'Listen. The next rank of pipes draws breath.',
  ],
  [
    '万枝交叉厅',
    'The Crossing',
    'glass',
    'bishop',
    16.5,
    14.5,
    '他替整座城祈祷，却忘了一个人。',
    'He prayed for a city and forgot one name.',
  ],
  [
    '断桨渡口',
    'Oarless Wharf',
    'fen',
    'ford',
    16.4,
    14,
    '不再有人撑船，水里却仍有桨声。',
    'No ferryman, yet the water remembers the oars.',
  ],
  [
    '余烬炉心',
    'Hearth of Cinders',
    'hearth',
    'rest',
    14,
    15.5,
    '炉旁那个人有你的脸。他的影子停在昨夜。',
    'By the fire stands a man with your face. His shadow belongs to last night.',
  ],
  [
    '悬锁桥',
    'Gallows Span',
    'chain',
    'span',
    13.4,
    17,
    '桥的尽头，早有人拉满了弓。',
    'At the end of the bridge a bow is already drawn.',
  ],
  [
    '失声钟院',
    'The Muted Chime',
    'ice',
    'bell',
    15,
    15.5,
    '城中所有的钟，都在同一秒停下。',
    'Every bell in the city stopped on the same beat.',
  ],
  [
    '魂灯浅滩',
    'Pilgrim Shoal',
    'shoal',
    'lamp',
    14.5,
    16,
    '若熄了这一盏，亡者就再也找不到回家的路。',
    'If this light fails, the dead lose their way home.',
  ],
  [
    '赎骨秤厅',
    'The Bone Scales',
    'scale',
    'hunt',
    16,
    14.4,
    '他把冠冕放上秤盘，仍比一颗牙齿轻。',
    'The crown weighed less than a single tooth.',
  ],
  [
    '无面王座',
    'Seat of Masks',
    'king',
    'king',
    15,
    16,
    '铜面下没有人。只有一道又一道王令。',
    'Behind the bronze, another decree. And another.',
  ],
  [
    '熔流分渠',
    'The Spillway',
    'flow',
    'sluice',
    16.5,
    14,
    '先看铁栅的颜色。红铁亮过两次才会冷。',
    'Watch the iron bars. Two flares before they cool.',
  ],
  [
    '逆水圣坛',
    'The Countertide',
    'tide',
    'mother',
    16,
    15,
    '她举起双灯，整条河便逆流而上。',
    'Two lamps rise, and the whole river turns back.',
  ],
  [
    '灰烬藏经楼',
    'The Burnt Archive',
    'archive',
    'pact',
    14.2,
    16.2,
    '被抹掉的姓名，全都留在纸灰上。',
    'Every name they erased survives in the ash.',
  ],
  [
    '铁棘刑室',
    'The Iron Briar',
    'iron',
    'gauntlet',
    14.5,
    16.3,
    '最后一副镣铐，照着你的手腕打成。',
    'They forged the final iron to fit your wrist.',
  ],
  [
    '黑日铸狱',
    'The Eclipsed Forge',
    'sun',
    'eclipse',
    16,
    16,
    '把偷来的四刻还给天空。然后，亲手让它停下。',
    'Give the sky its four stolen hours. Then stop its heart.',
  ],
]
export const bosses = {
  4: ['severin', '塞维林 · 戒日主教', 'Severin, Sun Vicar', 3.55, 0xffbc54],
  8: ['bell', '赫岚 · 失明司钟者', 'Herlan, the Blind Toll', 3.7, 0x76eaff],
  11: ['king', '无面之王 · 奥瑟', 'Ossur, the Faceless', 3.75, 0xe4b97d],
  13: ['mother', '缇汐 · 逆水渡母', 'Tisse, River Matron', 3.47, 0x56f7d5],
  16: ['demon', '塞维林 · 黑日真身', 'Severin, Hollow Sun', 4.35, 0xff6932],
}
export const countSeals = (s) => seals.filter((k) => s.includes(k)).length
export const rooms = [
  null,
  ...data.map(([cn, en, theme, rule, w, h, lore, story], i) => ({
    id: i + 1,
    cn,
    en,
    theme,
    rule,
    w,
    h,
    lore,
    story,
    x: i % 4,
    z: i >> 2,
    doors: [],
    solids: [],
    boss: bosses[i + 1] || null,
  })),
]
function connect(a, b, side) {
  const [dx, dz] = directions[side],
    end = dx ? a.w : a.h
  const gate = {
    side,
    to: b.id,
    dx,
    dz,
    x: dx * (end - 1.35),
    z: dz * (end - 1.35),
    fx: dx * (end - 0.28),
    fz: dz * (end - 0.28),
  }
  a.doors.push(gate)
}
for (const [u, v] of edges) {
  const a = rooms[u],
    b = rooms[v],
    side = directions.findIndex(([dx, dz]) => b.x - a.x === dx && b.z - a.z === dz)
  if (side < 0) throw Error('Misaligned rooms ' + u + '/' + v)
  connect(a, b, side)
  connect(b, a, (side + 2) % 4)
}
export const backGate = (r, from) => r.doors.find((g) => g.to === from)
export function landing(r, from) {
  const q = backGate(r, from)
  return q
    ? { x: q.x - q.dx * 2.7, z: q.z - q.dz * 2.7, yaw: Math.atan2(-q.dx, -q.dz) }
    : r.id === 1
      ? { x: 4.7 * Math.SQRT1_2, z: 4.7 * Math.SQRT1_2, yaw: Math.PI + azimuth }
      : { x: 0, z: 4.7, yaw: Math.PI }
}
export const sealed = (g, cleared) => g.to === 16 && countSeals(cleared) !== 4
export function passable(s, g) {
  return !sealed(g, s.save.cleared) && (s.won || g.to === s.from)
}
export function closestGate(s, radius = 2.75) {
  let near
  for (const q of s.room.doors) {
    const d = distance(s.p, q)
    if (d <= radius) {
      near = q
      radius = d
    }
  }
  return near
}
// The hanging bridge has four open shafts. Keep the two crossing lanes and a
// perimeter gallery connected. Both player and enemies move over the same deck.
export const spans = { x0: 4.26, x1: 9.8, z0: 4.15, z1: 12.92 }
export const gap = (p, margin = 0) => {
  const { x0, x1, z0, z1 } = spans,
    x = Math.abs(p.x),
    z = Math.abs(p.z)
  return x > x0 - margin && x < x1 + margin && z > z0 - margin && z < z1 + margin
}
function edgeOfDeck(p, m) {
  const { x0, x1, z0, z1 } = spans,
    x = Math.abs(p.x),
    z = Math.abs(p.z)
  const distances = [x - (x0 - m), x1 + m - x, z - (z0 - m), z1 + m - z]
  const k = distances.indexOf(Math.min(...distances))
  if (k < 2) p.x = (k ? x1 + m : x0 - m) * Math.sign(p.x)
  else p.z = (k === 2 ? z0 - m : z1 + m) * Math.sign(p.z)
}
// At a column / column or a column / wall junction a second push can undo
// the first. Resolve the pair at its closest feasible intersection instead of
// accumulating velocity, oscillating or slipping into the masonry.
function corner(r, p, m, originX, originZ, w, h) {
  const eps = 1e-6
  let best = Infinity,
    fx = p.x,
    fz = p.z
  const consider = (x, z) => {
    const dst = (x - originX) ** 2 + (z - originZ) ** 2
    if (
      dst >= best ||
      Math.abs(x) > w + eps ||
      Math.abs(z) > h + eps ||
      (r.id === 7 && gap({ x, z }, m - eps))
    )
      return
    for (const a of r.solids) if ((x - a.x) ** 2 + (z - a.z) ** 2 < (a.r + m - eps) ** 2) return
    best = dst
    fx = x
    fz = z
  }
  for (const a of r.solids) {
    const R = a.r + m
    if (Math.abs(a.x - originX) > R + 4 || Math.abs(a.z - originZ) > R + 4) continue
    const A = Math.atan2(originX - a.x, originZ - a.z)
    consider(a.x + Math.sin(A) * R, a.z + Math.cos(A) * R)
    for (const f of [-1, 1]) {
      const dz = h * f - a.z,
        dx = w * f - a.x
      if (Math.abs(dx) < R) for (const s of [-1, 1]) consider(w * f, a.z + s * Math.sqrt(R * R - dx * dx))
      if (Math.abs(dz) < R) for (const s of [-1, 1]) consider(a.x + s * Math.sqrt(R * R - dz * dz), h * f)
      if (r.id === 7) {
        for (const x of [spans.x0 - m, spans.x1 + m])
          if (Math.abs(x * f - a.x) < R)
            for (const s of [-1, 1]) consider(x * f, a.z + s * Math.sqrt(R ** 2 - (x * f - a.x) ** 2))
        for (const z of [spans.z0 - m, spans.z1 + m])
          if (Math.abs(z * f - a.z) < R)
            for (const s of [-1, 1]) consider(a.x + s * Math.sqrt(R ** 2 - (z * f - a.z) ** 2), z * f)
      }
    }
    for (const b of r.solids) {
      if (b === a) continue
      const S = b.r + m,
        D = distance(a, b)
      if (D >= R + S || D <= Math.abs(R - S)) continue
      const k = (D * D + R * R - S * S) / (2 * D),
        off = Math.sqrt(Math.max(0, R * R - k * k)),
        x = (b.x - a.x) / D,
        z = (b.z - a.z) / D
      for (const f of [-1, 1]) consider(a.x + x * k + f * z * off, a.z + z * k - f * x * off)
    }
  }
  p.x = fx
  p.z = fz
}
export function clampWalk(r, p, padding = 0.55) {
  const w = r.w - 0.88 - padding,
    h = r.h - 0.88 - padding
  const x = (p.x = clamp(p.x, -w, w)),
    z = (p.z = clamp(p.z, -h, h))
  let pushed = false
  for (const o of r.solids) {
    const dx = p.x - o.x,
      dz = p.z - o.z,
      n = o.r + padding
    const m2 = dx * dx + dz * dz
    if (m2 >= (n - 1e-6) ** 2) continue
    const f = n / Math.sqrt(m2 || 1)
    p.x = o.x + dx * f
    p.z = o.z + (m2 ? dz * f : n)
    pushed = true
  }
  if (r.id === 7 && gap(p, padding)) {
    edgeOfDeck(p, padding + 0.0001)
    pushed = true
  }
  if (pushed) {
    p.x = clamp(p.x, -w, w)
    p.z = clamp(p.z, -h, h)
    for (const o of r.solids)
      if ((o.x - p.x) ** 2 + (o.z - p.z) ** 2 < (o.r + padding - 1e-6) ** 2) {
        corner(r, p, padding, x, z, w, h)
        break
      }
  }
  return p
}
export function hasSight(r, a, b, clearance = 0) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    l = dx * dx + dz * dz
  if (l < 0.0001) return true
  return !r.solids.some((o) => {
    const t = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / l, 0, 1)
    return (a.x + t * dx - o.x) ** 2 + (a.z + t * dz - o.z) ** 2 < (o.r + clearance) ** 2
  })
}

// Keep the axes clear all the way to each landing. Shared by the builder, LOS and collision.
const footprints = [
  null,
  [5.23, 1.92, 'ruin', 0.78],
  [4.8, 6.8, 'votive', 0.79],
  [9.1, 5.5, 'pipe', 1.05],
  [5.96, 6.75, 'tree', 1.03],
  [7, 5.8, 'pier', 0.6],
  [6, 6, 'obelisk', 0.92],
  [3.96, 4.22, 'chain', 0.53],
  [8, 8, 'ice', 1.03],
  [8, 6, 'reed', 0.68],
  [5.35, 6, 'tomb', 1.17],
  [9, 7.1, 'obelisk', 0.94],
  [8, 5.9, 'spout', 0.88],
  [8.4, 7.5, 'reed', 0.79],
  [5.85, 7.65, 'library', 1.22],
  [7.45, 5.4, 'cage', 1.16],
  [10, 9, 'spout', 1.04],
]
for (const r of rooms.slice(1)) {
  const [x, z, kind, rad] = footprints[r.id]
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      if (r.id === 1) {
        // The wake aisle follows the diagonal camera. Leave the player's sightline
        // open through the nave and both cardinal routes clear for the return.
        const l = sx * (sz === 1 ? 4.38 : x),
          d = sz === 1 ? 7.67 : z
        r.solids.push({ kind, x: (d + l) * Math.SQRT1_2, z: (d - l) * Math.SQRT1_2, r: rad })
      } else r.solids.push({ kind, x: x * sx, z: z * sz, r: rad })
      if ([1, 2, 3, 4, 6, 7, 8, 10, 14, 15].includes(r.id)) {
        r.solids.push({
          kind: ['votive', 'tree', 'tomb', 'library', 'chain'].includes(kind) ? kind : 'ruin',
          x: (r.w - (r.id === 7 ? 3.54 : r.id === 3 ? 3.83 : 2.6)) * sx,
          z: sz * (r.h - (r.id === 7 ? 4.04 : 3.4)),
          r: rad,
        })
      }
    }
}
// The same worn rib line is used to build both boat hulls and their colliders.
export const skiffs = [
  { x: -5.54, z: -5.11, yaw: 0.91 },
  { x: 5.01, z: 5.29, yaw: 0.74 },
]
for (const boat of skiffs)
  for (const [d, r] of [
    [0, 0.99],
    [-1.41, 0.8],
    [1.41, 0.8],
    [-2.48, 0.47],
    [2.48, 0.47],
  ]) {
    rooms[5].solids.push({ ...at(boat, boat.yaw, d), kind: 'structure', r })
  }
for (const r of [5, 9, 13]) {
  const room = rooms[r]
  if (r === 5) {
    room.solids = room.solids.filter((o) => o.kind !== 'pier' || o.x * o.z < 0)
    for (const f of [-1, 1])
      room.solids.push({ x: f * (room.w - 2.74), z: -room.h + 2.85, r: 2.13, kind: 'structure' })
  } else for (const o of room.solids) o.kind = 'structure'
}
export const bier = { x: -6.83, z: -6.83, yaw: azimuth }
for (const d of [-2, 0, 2])
  rooms[1].solids.push({ ...at(bier, bier.yaw + Math.PI * 0.5, d), r: 1.46, kind: 'structure' })
for (const [id, axis, d, w] of [
  [13, 'x', -14.25, 4],
  [13, 'z', 13.25, 4],
]) {
  for (let i = -w; i <= w; i += 2)
    rooms[id].solids.push({ kind: 'structure', x: axis === 'x' ? d : i, z: axis === 'x' ? i : d, r: 0.98 })
}
for (const f of [-1, 1])
  for (const k of [-1, 1]) {
    for (const [id, x, z, r] of [
      [6, 4.67, 4.67, 1.05],
      [12, 6, 11.91, 1.51],
    ]) {
      rooms[id].solids.push({ kind: 'structure', x: f * x, z: k * z, r })
    }
  }
for (const [id, axis, d, w] of [
  [11, 'z', -13.46, 4],
  [15, 'x', -13.1, 2],
  [15, 'z', 14.91, 2],
  [16, 'x', 14.3, 2],
  [16, 'z', 14.3, 2],
]) {
  for (let i = -w; i <= w; i += 2)
    rooms[id].solids.push({
      kind: 'structure',
      x: axis === 'x' ? d : i,
      z: axis === 'x' ? i : d,
      r: id === 15 ? 1.03 : 1.24,
    })
}
for (let i = -8; i <= 8; i += 2) {
  rooms[10].solids.push({ kind: 'structure', x: -14.35, z: i, r: 1.28 })
  if (Math.abs(i) >= 4) rooms[10].solids.push({ kind: 'structure', x: i, z: 12.76, r: 1.28 })
  rooms[2].solids.push({ kind: 'structure', x: i, z: -15.94, r: 0.92 })
}
for (let f of [-1, 1]) {
  for (let i = -12; i <= 12; i += 2)
    if (f < 0 || Math.abs(i) >= 4) {
      rooms[3].solids.push({
        kind: 'structure',
        x: i,
        z: f * 12.72,
        r: Math.abs(i) >= 5 && Math.abs(i) <= 9 ? 1.07 : 0.72,
      })
    }
  for (let i = -3; i <= 3; i += 2) rooms[4].solids.push({ kind: 'structure', x: i, z: f * 12.9, r: 0.85 })
  for (let i = -2; i <= 2; i += 2)
    rooms[8].solids.push({ kind: 'structure', x: 5.3 * f + i, z: -13.06, r: 1.23 })
}
// Returns a shortest discovered route, never reinterpreted as a teleport.
export function route(from, to, cleared) {
  if (from === to) return [from]
  const seen = new Set([from]),
    paths = [[from]]
  for (const path of paths) {
    const id = path.at(-1)
    for (const g of rooms[id].doors) {
      if (seen.has(g.to) || sealed(g, cleared)) continue
      if (g.to === to) return [...path, g.to]
      seen.add(g.to)
      paths.push([...path, g.to])
    }
  }
  return []
}
export function checkGraph() {
  const all = rooms.slice(1)
  const exits = all.flatMap((r) => r.doors)
  if (exits.length !== edges.length * 2 || all.length !== 16) throw Error('Incorrect room or door count')
  for (const r of all) {
    if (!route(1, r.id, seals).length || new Set(r.doors.map((g) => g.side)).size !== r.doors.length)
      throw Error('Disconnected or duplicate ' + r.id)
    for (const g of r.doors) {
      const next = rooms[g.to],
        back = backGate(next, r.id),
        dest = landing(next, r.id)
      if (
        !back ||
        back.side !== (g.side + 2) % 4 ||
        distance(back, dest) < 2.65 ||
        !hasSight(next, dest, { x: 0, z: 0 }, 0.65) ||
        distance(clampWalk(next, { ...dest }), dest) > 0.01
      )
        throw Error('Invalid landing ' + r.id + '/' + next.id)
    }
  }
  return {
    rooms: all.length,
    passages: edges.length,
    faces: exits.length,
    cycles: 1 + edges.length - all.length,
    degrees: all.map((r) => r.doors.length),
  }
}

// Path through the deck for pursuers. An arrow can cross empty space even
// when a boot cannot. Each corner is shared by four sight lines.
const deckNodes = [-11.12, 0, 11.12].flatMap((x) => [-14.43, 0, 14.43].map((z) => ({ x, z })))
export function overDeck(a, b, m) {
  const dx = b.x - a.x,
    dz = b.z - a.z
  const { x0, x1, z0, z1 } = spans
  for (let x of [-1, 1])
    for (let z of [-1, 1]) {
      let lo = 0,
        hi = 1
      for (const [start, shift, min, max] of [
        [a.x * x, dx * x, x0 - m, x1 + m],
        [a.z * z, dz * z, z0 - m, z1 + m],
      ]) {
        if (Math.abs(shift) < 0.00001) {
          if (start <= min || start >= max) {
            lo = 1
            hi = 0
            break
          }
          continue
        }
        const u = (min - start) / shift,
          v = (max - start) / shift
        lo = Math.max(lo, Math.min(u, v))
        hi = Math.min(hi, Math.max(u, v))
      }
      if (lo < hi) return false
    }
  return true
}
export function deckRoute(a, b, m = 0.5) {
  const limit = Math.min(m, 0.53) - 0.02
  if (overDeck(a, b, limit)) return b
  let best = Infinity,
    goal = b
  for (const u of deckNodes) {
    if (distance(a, u) < 0.19 || !overDeck(a, u, limit)) continue
    for (const v of deckNodes) {
      if (!overDeck(v, b, Math.min(limit, 0.42))) continue
      const d = distance(a, u) + Math.abs(u.x - v.x) + Math.abs(u.z - v.z) + distance(b, v)
      if (d < best) {
        goal = u
        best = d
      }
    }
  }
  return goal
}
