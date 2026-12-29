export const DT = 1 / 30,
  LIMIT = 300,
  X = 24,
  Z = 30

export const maps = ['蕨谷晴川', '琥珀沙洲', '月光晶林', '樱雪温泉', '极光冰湾']

export const names = [
  '冰晶翼龙',
  '桃心角龙',
  '金焰霸王龙',
  '翡翠三角龙',
  '紫晶剑龙',
  '极光蝶龙',
  '海盐长颈龙',
  '蜜橘甲龙',
  '薄荷冠龙',
  '星夜雷龙',
]

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export const radius = (m) => 0.82 * Math.sqrt(m / 40)

export const mass = (p) => p.parts.reduce((m, b) => m + b.m, 0)

export const rank = (w, p) => 1 + w.players.filter((o) => mass(o) > mass(p)).length

export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function random(w) {
  w.seed = (Math.imul(w.seed, 1664525) + 1013904223) >>> 0
  return w.seed / 4294967296
}

export function roster(seed) {
  const pool = [
    '糯米团',
    '芋圆',
    '豆豆龙',
    '小桃酥',
    '椰椰',
    '卷尾巴',
    '柚子糖',
    '小满',
    '布丁',
    '奶盖',
    '泡泡',
    '啾啾',
    '肉松包',
    '莓莓',
    '软糖',
    '小恐梨',
    '毛栗子',
    '小贝壳',
    '团子',
    '小年糕',
    '桃桃',
    '圆滚滚',
    '小竹笋',
    '跳跳',
    '云朵糖',
    '小卷风',
    '西瓜籽',
    '米粒',
    '脆脆',
    '豆沙包',
    '小蛋挞',
    '七喜',
  ]
  const rng = {
    seed,
  }
  return Array.from(
    {
      length: 12,
    },
    () => pool.splice(Math.floor(random(rng) * pool.length), 1)[0],
  )
}

export function displayName(value) {
  return 'string' !== typeof value
    ? ''
    : Array.from(value.replace(/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]/g, '').trim())
        .slice(0, 16)
        .join('')
}

function point(w) {
  return {
    x: 23 * (2 * random(w) - 1),
    z: 29 * (2 * random(w) - 1),
  }
}

function part(w, p, x, z, m) {
  return {
    id: ++w.serial,
    owner: p.id,
    x,
    z,
    m,
    dx: 0,
    dz: -1,
    fly: 0,
    lock: 0,
    speed: 0,
  }
}

function spawn(w, p, start = !1) {
  let pt,
    best = -1
  for (let i = 0; i < (w.food.near ? 6 : 20); i++) {
    const a = point(w)
    let d = 1 / 0
    for (const o of w.players) {
      for (const b of o.parts) {
        d = Math.min(d, dist(a, b) - radius(b.m))
      }
    }
    if (d > best) {
      pt = a
      best = d
    }
  }
  start &&
    0 === p.id &&
    (pt = {
      x: 0,
      z: 3,
    })
  start &&
    1 === p.id &&
    (pt = {
      x: 2.2,
      z: -2.6,
    })
  start &&
    2 === p.id &&
    (pt = {
      x: -4,
      z: 1,
    })
  const m = start ? [32, 24, 54][p.id] || 26 + Math.floor(13 * random(w)) : 40
  p.parts = [part(w, p, pt.x, pt.z, m)]
  start || (p.rebornAt = w.t)
  p.shield = 2.2
  p.dash = p.cd = p.split = p.dead = 0
  p.aiTime = 0
}

function berry(w, pt = point(w), m = 2, owner = -1) {
  w.food.length >= 680 ||
    w.food.push({
      id: ++w.serial,
      x: clamp(pt.x, -23.8, 23.8),
      z: clamp(pt.z, -29.8, 29.8),
      m,
      type: owner >= 0 ? 3 : Math.floor(3 * random(w)),
      owner,
      until: w.t + 0.9,
    })
}

function patch(w) {
  const a = point(w),
    angle = 6.28 * random(w)
  for (let i = 0; i < 4; i++) {
    berry(
      w,
      {
        x: a.x + Math.cos(angle + 0.3 * i) * i * 0.62,
        z: a.z + Math.sin(angle + 0.3 * i) * i * 0.62,
      },
      3 === i ? 4 : 2,
    )
  }
}

export function world(
  map = Math.floor(5 * Math.random()),
  skin = 0,
  seed = 4294967296 * Math.random(),
  food = [],
) {
  const w = {
    map,
    seed,
    t: 0,
    serial: 0,
    seq: 0,
    players: [],
    food,
    events: [],
  }
  const nicknames = roster(seed)
  for (let i = 0; i < 12; i++) {
    const p = {
      id: i,
      alias: nicknames[i],
      skin: i ? [0, 2, 1, 3, 4, 5, 6, 7, 8, 9, 1, 5][i] : skin,
      parts: [],
      kills: 0,
      gain: 0,
      brain: i % 4,
    }
    w.players.push(p)
    spawn(w, p, !0)
  }
  for (let i = 0; i < (food.near ? 20 : 102); i++) {
    patch(w)
  }
  for (const p of w.players) {
    const { x, z } = p.parts[0]
    const dir = z < -25 ? 1 : -1
    for (let i = 0; i < 6; i++) {
      berry(
        w,
        {
          x: x + 0.26 * Math.sin(1.26 * i),
          z: z + dir * (1.06 + 0.55 * i),
        },
        8,
      )
    }
  }
  return w
}

function event(w, type, b, extra = {}) {
  w.events.push({
    type,
    at: w.t,
    n: ++w.seq,
    id: b.id,
    owner: b.owner,
    x: b.x,
    z: b.z,
    ...extra,
  })
}

export const canEat = (a, b) => a.m >= 1.2 * b.m

function bot(w, p) {
  const a = p.parts[0]
  if (p.aiTime > w.t) {
    return {
      x: p.bot.x,
      z: p.bot.z,
    }
  }
  p.aiTime = w.t + 0.13 + 0.17 * random(w)
  let target,
    threat,
    prey,
    best = -1 / 0
  const bold = 1 === p.brain,
    shy = 3 === p.brain
  for (const o of w.players) {
    if (!(p === o || o.shield > 0)) {
      for (const b of o.parts) {
        const d = dist(a, b),
          gap = d - radius(b.m)
        if (!(gap > 10)) {
          if (canEat(b, a) && gap < (shy ? 6 : 3.8) && 50 - gap > best) {
            best = 50 - gap
            threat = target = b
          } else if (
            canEat(a, b) &&
            d < (bold ? 11 : 7.5) &&
            best < 10 - d + (2 === p.brain && o.parts.length > 1 ? 5 : 0)
          ) {
            best = 10 - d + (2 === p.brain && o.parts.length > 1 ? 5 : 0)
            prey = target = b
          }
        }
      }
    }
  }
  if (!threat && !prey) {
    for (const f of w.food.near?.(a, 7) ?? w.food) {
      const d = (f.x - a.x) ** 2 + (f.z - a.z) ** 2
      if (-d / f.m > best) {
        best = -d / f.m
        target = f
      }
    }
  }
  let x = (target?.x ?? 0) - a.x,
    z = (target?.z ?? 0) - a.z
  if (threat) {
    x = -x
    z = -z
  }
  Math.abs(a.x) > X - radius(a.m) - 1.4 && x * a.x > 0 && (x = 2 * -Math.sign(a.x))
  Math.abs(a.z) > Z - radius(a.m) - 1.4 && z * a.z > 0 && (z = 2 * -Math.sign(a.z))
  const d = Math.hypot(x, z) || 1,
    noise = 0.48 * (random(w) - 0.5)
  const split =
    prey && !threat && a.m >= 2.4 * prey.m && d < 3.7 * radius(a.m) && d > 1.1 * radius(a.m) && random(w) < 0.61
  const dash = !split && (threat || prey) && d > 1.6 && random(w) < (bold ? 0.38 : 0.15)
  p.bot = {
    x: x / d + noise,
    z: z / d - noise,
  }
  return {
    ...p.bot,
    split,
    dash,
  }
}

function move(w, p, input, dt) {
  for (const k of ['cd', 'split', 'shield', 'dash']) {
    p[k] = p[k] <= dt + 1e-6 ? 0 : p[k] - dt
  }
  if (!p.parts.length) {
    p.dead -= dt
    p.dead <= 0 && spawn(w, p)
    return
  }
  const u = input ?? bot(w, p)
  const len = Math.hypot(u.x, u.z),
    power = Math.min(1, len)
  const a = p.parts[0],
    x = len ? u.x / len : a.dx,
    z = len ? u.z / len : a.dz
  if (u.split && !p.split && p.parts.length < 4) {
    const originals = [...p.parts].sort((l, r) => r.m - l.m)
    for (const b of originals) {
      if (b.m < 80 || p.parts.length >= 4) {
        continue
      }
      b.m /= 2
      const child = part(w, p, b.x, b.z, b.m)
      child.dx = x
      child.dz = z
      child.fly = 0.3
      child.launch = (3.6 * radius(2 * b.m)) / 0.3
      b.lock = child.lock = 8
      p.parts.unshift(child)
      p.split = 0.6
      event(w, 'split', child)
    }
  } else if (u.dash && !p.cd && p.parts.every((b) => b.m >= 20)) {
    p.cd = 3
    p.dash = 0.65
    p.ax = x
    p.az = z
    for (const b of p.parts) {
      b.shed = 0.05 * b.m
      b.m -= b.shed
      b.trail = 3
    }
    event(w, 'dash', a)
  }
  if (p.dash && len) {
    const ang = Math.atan2(x * p.az - z * p.ax, x * p.ax + z * p.az)
    const theta = Math.atan2(p.ax, p.az) + clamp(ang, -1.74 * dt, 1.74 * dt)
    p.ax = Math.sin(theta)
    p.az = Math.cos(theta)
  }
  for (const b of p.parts) {
    b.lock = b.lock <= dt + 1e-6 ? 0 : b.lock - dt
    b.m = Math.max(0, b.m - (0.014 * Math.max(0, b.m - 150) + 0.06 * Math.max(0, b.m - 720)) * dt)
    const v = clamp(4.2 * (b.m / 40) ** -0.21, 1.9, 5.5)
    if (b.fly > 1e-6) {
      b.speed = b.launch * Math.min(1, b.fly / dt)
      b.fly = b.fly <= dt + 1e-6 ? 0 : b.fly - dt
    } else {
      b.speed = p.dash ? 2.2 * v : v * power
      if (p.dash || len) {
        b.dx = p.dash ? p.ax : x
        b.dz = p.dash ? p.az : z
      }
    }
    if (b.trail && p.dash < 0.21 * b.trail) {
      berry(w, b, b.shed / 3, p.id)
      b.trail--
    }
    b.x += b.dx * b.speed * dt
    b.z += b.dz * b.speed * dt
  }
  for (let i = 0; i < p.parts.length; i++) {
    for (let j = i + 1; j < p.parts.length; j++) {
      const b = p.parts[i],
        c = p.parts[j]
      if (b.fly > 0 || c.fly > 0) {
        continue
      }
      const d = dist(b, c) || 0.001,
        span = radius(b.m) + radius(c.m)
      const ready = !b.lock && !c.lock
      if (ready && d < 0.68 * span) {
        b.x = (b.x * b.m + c.x * c.m) / (b.m + c.m)
        b.z = (b.z * b.m + c.z * c.m) / (b.m + c.m)
        b.m += c.m
        p.parts.splice(j--, 1)
        event(w, 'merge', b)
        continue
      }
      const gap = ready ? 0 : 0.9 * span
      const force = clamp(0.5 * (d - gap), -0.14, dt * (d > 2 * span ? 4.2 : ready && !power ? 3.6 : 0.48))
      const fx = ((c.x - b.x) / d) * force,
        fz = ((c.z - b.z) / d) * force
      b.x += fx
      b.z += fz
      c.x -= fx
      c.z -= fz
    }
  }
  for (const b of p.parts) {
    const r = radius(b.m)
    b.x = clamp(b.x, -X + r, X - r)
    b.z = clamp(b.z, -Z + r, Z - r)
    const pickup = r + 0.1 + 0.6 * Math.max(0, 0.95 - r)
    const food = w.food.near?.(b, pickup) ?? w.food
    for (let i = food.length - 1; i >= 0; i--) {
      const f = food[i]
      if (
        !(Math.abs(f.x - b.x) > pickup || Math.abs(f.z - b.z) > pickup || (f.owner === p.id && f.until > w.t)) &&
        dist(f, b) <= pickup
      ) {
        b.m += f.m
        p.gain += f.m
        event(w, 'fruit', b, {
          x: f.x,
          z: f.z,
          value: f.m,
        })
        if (food === w.food) {
          food[i] = food.at(-1)
          food.pop()
        } else {
          w.food.remove(f)
        }
      }
    }
  }
}

export function tick(w, inputs = {}, dt = DT) {
  if (w.t >= 300) {
    return
  }
  w.t = w.t >= 300 - dt - 1e-7 ? 300 : w.t + dt
  while (w.events.length && w.t - w.events[0].at > 0.95) {
    w.events.shift()
  }
  for (const p of w.players) {
    move(w, p, inputs[p.id], dt)
  }
  const live = w.players
    .filter((p) => !p.shield)
    .flatMap((p) => p.parts)
    .sort((a, b) => b.m - a.m)
  for (const b of live) {
    if (!b.m) {
      continue
    }
    const p = w.players[b.owner]
    for (const c of live) {
      if (!c.m || b.owner === c.owner || !canEat(b, c) || dist(b, c) > radius(b.m)) {
        continue
      }
      const victim = w.players[c.owner],
        value = 0.8 * c.m
      event(w, 'eat', b, {
        target: c.id,
        skin: victim.skin,
        other: c.owner,
        fromX: c.x,
        fromZ: c.z,
        size: c.m,
        value,
      })
      victim.parts.splice(victim.parts.indexOf(c), 1)
      victim.parts.length || (victim.dead = 2)
      for (let j = 0; j < 4; j++) {
        const ang = 1.57 * j + w.t
        berry(
          w,
          {
            x: b.x + Math.cos(ang) * (radius(b.m) + 1),
            z: b.z + Math.sin(ang) * (radius(b.m) + 1),
          },
          0.05 * c.m,
        )
      }
      b.m += value
      p.gain += value
      p.kills++
      c.m = 0
    }
  }
  w.food.length < 475 && patch(w)
}
