export const CINDY = 0

export const STEP = 1 / 60

export const SHOT_CLOCK = 6

export const NAMES = ['Cindy', '阿礁', '露露', '小雀', '阿曜', '弦']

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

export const teamOf = (id) => (id < 3 ? 0 : 1)

export const side = (id) => (id < 3 ? 1 : -1)

const homes = [
  [-0.8, 6.9],
  [-1.85, 1.65],
  [1.55, 1.12],
  [-2.1, -4.55],
  [0.45, -3.6],
  [2.35, -5.3],
]

const ids = [0, 1, 2, 3, 4, 5]

function random(s) {
  s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0
  return s.rng / 4294967296
}

export function personalScore(s) {
  const { hits, catches, saves } = s.personal
  return hits + catches + saves
}

function event(s, type, actor, other = -1) {
  const e = {
    n: ++s.serial,
    type,
    actor,
    other,
    at: s.t,
  }
  s.events.push(e)
  s.events.length > 20 && s.events.shift()
}

export function createMatch(seed = 1, serve = null) {
  const s = {
    rng: seed >>> 0,
    t: 0,
    serial: 0,
    events: [],
    round: 0,
    wins: [0, 0],
    out: [[], []],
    phase: 'play',
    until: 0,
    clock: 50,
    golden: !1,
    shot: 6,
    defending: 0,
    first: null === serve ? (seed >>> 4) % 2 : serve,
    ball: null,
    players: [],
    plays: 0,
    personal: {
      hits: 0,
      catches: 0,
      saves: 0,
    },
  }
  newSet(s)
  return s
}

function newSet(s) {
  s.phase = 'play'
  s.clock = 50
  s.golden = !1
  s.round++
  s.out = [[], []]
  s.returns = [0, 0]
  s.players = ids.map((i) => ({
    id: i,
    x: homes[i][0],
    z: homes[i][1],
    vx: 0,
    move: 0,
    aim: 0,
    shoulder: 0,
    up: !0,
    returnAt: 0,
    chargeAt: -1,
    catchEnd: -1,
    catchReady: 0,
    dashAt: -1,
    dashDir: 0,
    dashReady: 0,
    pose: 'ready',
    poseAt: s.t,
    walk: 0,
    think: s.t + 0.3 + 0.45 * random(s),
    goal: homes[i][0],
    noticed: -1,
    plan: '',
    decision: 0,
    stats: s.players[i]?.stats ?? {
      hits: 0,
      catches: 0,
      saves: 0,
      passes: 0,
      throws: 0,
    },
  }))
  const team = (s.first + s.round - 1) % 2
  hold(s, 0 === team ? 0 : 4, !0)
  event(s, 'serve', s.ball.owner)
}

export function live(s, team) {
  return s.players.filter((p) => teamOf(p.id) === team && p.up)
}

export const held = (s, id) => 'held' === s.ball.kind && s.ball.owner === id

export const charge = (s, p) => (p.chargeAt < 0 ? 0 : clamp((s.t - p.chargeAt) / 0.72, 0, 1))

export function target(s, p) {
  return live(s, 1 - teamOf(p.id))
    .filter((e) => e.returnAt <= s.t)
    .sort((a, b) => Math.abs(a.x - p.aim) - Math.abs(b.x - p.aim))[0]
}

export function receiver(s, p, choice = 0) {
  const list = live(s, teamOf(p.id)).filter((a) => a.id !== p.id && a.returnAt <= s.t)
  if (choice) {
    return list.sort((a, b) => (a.x - b.x) * side(p.id) * -choice)[0]
  }
  const foes = live(s, 1 - teamOf(p.id))
  const space = (a) =>
    Math.min(9, ...foes.map((f) => Math.abs(f.x - a.x))) + 0.28 * Math.min(2, Math.abs(a.x - p.x))
  return list.sort((a, b) => space(b) - space(a) || a.id - b.id)[0]
}

function pose(s, p, name) {
  p.pose = name
  p.poseAt = s.t
}

function hold(s, id, fresh) {
  const p = s.players[id]
  s.ball = {
    kind: 'held',
    owner: id,
    from: id,
    x: p.x,
    y: 1.45,
    z: p.z,
  }
  s.defending = 1 - teamOf(id)
  p.plan = ''
  p.chargeAt = -1
  p.think = s.t + 0.38 + 0.37 * random(s)
  fresh && (s.shot = 6)
}

function knock(s, p) {
  p.up = !1
  p.chargeAt = -1
  p.move = 0
  p.vx = 0
  p.catchEnd = -1
  p.dashAt = -1
  s.out[teamOf(p.id)].push(p.id)
  pose(s, p, 'hit')
}

function finishSet(s, winningTeam) {
  s.wins[winningTeam]++
  s.phase = s.wins[winningTeam] >= 2 ? 'over' : 'break'
  s.until = s.t + 2.15
  for (const p of s.players) {
    p.move = 0
    p.chargeAt = -1
    p.vx = 0
  }
  s.ball = {
    kind: 'dead',
    owner: -1,
    x: 0,
    y: 0,
    z: 0,
    from: -1,
  }
  event(s, 'over' === s.phase ? 'match' : 'set', winningTeam)
}

function checkSet(s, scored = null) {
  const a = live(s, 0).length,
    b = live(s, 1).length
  if (0 === a || 0 === b) {
    finishSet(s, a ? 0 : 1)
    return !0
  }
  if (s.golden && null !== scored) {
    finishSet(s, scored)
    return !0
  }
  if (s.clock <= 0 && !s.golden && 'shot' !== s.ball.kind) {
    if (a !== b) {
      finishSet(s, a > b ? 0 : 1)
      return !0
    }
    s.golden = !0
    event(s, 'gold', -1)
  }
  return !1
}

function restartBall(s, team) {
  const line = s.out[team]
  const id = line.length ? line[s.returns[team]++ % line.length] : live(s, team)[0].id
  s.ball = {
    kind: 'inbound',
    owner: id,
    from: id,
    x: s.players[id].x,
    y: 1.35,
    z: s.players[id].z,
    at: s.t,
  }
  s.defending = 1 - team
  s.shot = 6
  for (const p of s.players) {
    p.chargeAt = -1
  }
  line.length || hold(s, id, !0)
}

function catchBall(s, p, from) {
  const team = teamOf(p.id)
  knock(s, s.players[from])
  p.stats.catches++
  p.manualCatch && s.personal.catches++
  const saved = s.out[team].shift()
  if (void 0 !== saved) {
    const a = s.players[saved]
    a.up = !0
    a.x = clamp(a.x, -5, 5)
    a.z = 9.65 * side(a.id)
    a.returnAt = s.t + 0.55
    a.think = a.returnAt + 0.16
    pose(s, a, 'return')
    p.stats.saves++
    p.manualCatch && s.personal.saves++
  }
  hold(s, p.id, !0)
  pose(s, p, 'caught')
  event(s, void 0 === saved ? 'catch' : 'rescue', p.id, saved ?? from)
  checkSet(s, team)
}

function hit(s, p, from) {
  knock(s, p)
  s.players[from].stats.hits++
  event(s, 'hit', from, p.id)
  s.ball.manual && s.personal.hits++
  s.ball.kind = 'dead'
  checkSet(s, teamOf(from)) || restartBall(s, teamOf(p.id))
}

export function handPosition(p) {
  return {
    x: p.x + 0.3 * side(p.id),
    y: 1.46,
    z: p.z - 0.13 * side(p.id),
  }
}

function launch(s, p, manual) {
  const b = handPosition(p),
    power = charge(s, p),
    op = target(s, p)
  const z = op?.z ?? -4.5 * side(p.id),
    dz = z - b.z
  let aim = p.aim
  op && Math.abs(aim - op.x) < 0.12 * Math.abs(dz) && (aim += 0.42 * (op.x - aim))
  const dx = aim - b.x,
    len = Math.max(0.01, Math.hypot(dx, dz)),
    v = 12 + 8 * power,
    flight = len / v
  s.ball = {
    ...b,
    kind: 'shot',
    owner: -1,
    from: p.id,
    manual,
    vx: (v * dx) / len,
    vz: (v * dz) / len,
    vy: (1.06 - b.y + 1.9 * flight * flight) / flight,
    at: s.t,
    near: [],
  }
  s.defending = 1 - teamOf(p.id)
  p.chargeAt = -1
  p.stats.throws++
  s.plays++
  pose(s, p, 'throw')
  event(s, 'throw', p.id)
}

function pass(s, p, choice) {
  const inbound = 'inbound' === s.ball.kind
  const dest = receiver(s, p, choice)
  if (!dest) {
    return !1
  }
  const start = handPosition(p)
  s.ball = {
    ...start,
    kind: 'pass',
    owner: -1,
    from: p.id,
    to: dest.id,
    at: s.t,
    start,
    duration: clamp(Math.hypot(dest.x - p.x, dest.z - p.z) / 15, 0.18, 0.62),
    inbound,
  }
  p.chargeAt = -1
  p.stats.passes++
  pose(s, p, 'pass')
  event(s, 'pass', p.id, dest.id)
  return !0
}

export function input(s, id, cmd, human = !1) {
  const manual = human && 0 === id
  const p = s.players[id]
  if (!p || 'play' !== s.phase || !cmd) {
    return !1
  }
  const val = Number.isFinite(cmd.v) ? cmd.v : 0
  if ('pass' === cmd.k && (held(s, id) || ('inbound' === s.ball.kind && s.ball.owner === id))) {
    return pass(s, p, Math.sign(val))
  }
  if (!p.up || p.returnAt > s.t) {
    return !1
  }
  if ('move' === cmd.k) {
    p.move = clamp(val, -1, 1)
    return !0
  }
  if ('dash' === cmd.k && s.t >= p.dashReady && p.chargeAt < 0 && 0 !== val) {
    p.dashAt = s.t
    p.dashDir = Math.sign(val)
    p.dashReady = s.t + 0.95
    p.catchEnd = -1
    pose(s, p, 'dash')
    event(s, 'dash', id)
    return !0
  }
  if ('catch' === cmd.k && !held(s, id) && s.t >= p.catchReady && s.t - p.dashAt >= 0.24) {
    p.manualCatch = manual
    p.catchEnd = s.t + 0.15
    p.catchReady = s.t + 0.38
    pose(s, p, 'catch')
    event(s, 'reach', id)
    return !0
  }
  if (!held(s, id)) {
    return !1
  }
  switch (cmd.k) {
    case 'charge':
      if (p.chargeAt >= 0) {
        return !1
      }
      p.chargeAt = s.t
      p.move = 0
      pose(s, p, 'charge')
      event(s, 'charge', id)
      return !0

    case 'aim':
      p.aim = clamp(val, -7.3, 7.3)
      return !0

    case 'cancel':
      if (p.chargeAt < 0) {
        return !1
      }
      p.chargeAt = -1
      pose(s, p, 'ready')
      event(s, 'cancel', id)
      return !0

    case 'throw':
      if (p.chargeAt < 0) {
        return !1
      }
      launch(s, p, manual)
      return !0

    default:
      return !1
  }
}

function ai(s, p) {
  if (!p.up || p.returnAt > s.t) {
    return
  }
  if (held(s, p.id)) {
    if (s.t < p.think) {
      return
    }
    if (p.chargeAt < 0) {
      const allies = receiver(s, p)
      if (allies && s.shot > 2.9 && random(s) < 0.27) {
        input(s, p.id, {
          k: 'pass',
        })
        return
      }
      const opponents = live(s, 1 - teamOf(p.id)).filter((x) => x.returnAt <= s.t)
      if (!opponents.length) {
        return
      }
      const openings = opponents.map((foe) => {
        const spentCatch = 'catch' === foe.pose && s.t - foe.poseAt > 0.15 && s.t - foe.poseAt < 0.4
        const spentStep = s.t - foe.dashAt > 0.24 && s.t - foe.dashAt < 0.76
        const edge = Math.abs(foe.x) > 4.7 ? 0.26 : 0
        return {
          foe,
          value: (spentCatch ? 0.85 : 0) + (spentStep ? 0.5 : 0) + edge + 0.85 * random(s),
        }
      })
      const foe = openings.sort((a, b) => b.value - a.value)[0].foe
      p.aim = foe.x + 0.19 * foe.vx + 1.1 * (random(s) - 0.5)
      input(s, p.id, {
        k: 'charge',
      })
      p.think = s.t + 0.24 + 0.55 * random(s)
    } else {
      const guard = target(s, p)
      if (s.shot > 1.4 && 'catch' === guard?.pose && s.t - guard.poseAt < 0.135 && random(s) < 0.55) {
        input(s, p.id, {
          k: 'cancel',
        })
        p.think = s.t + 0.18
      } else {
        input(s, p.id, {
          k: 'throw',
        })
      }
    }
    return
  }
  const b = s.ball
  if ('shot' === b.kind && teamOf(b.from) !== teamOf(p.id)) {
    if (p.noticed !== b.at) {
      p.noticed = b.at
      p.plan = 'observe'
      p.decision = b.at + 0.22 + 0.42 * random(s)
    }
    if ('observe' === p.plan && s.t >= p.decision) {
      const eta = (p.z - b.z) / b.vz,
        predicted = b.x + b.vx * eta
      if (eta > -0.03 && eta < 0.72 && Math.abs(predicted - p.x) < 0.86) {
        p.plan = random(s) < 0.46 ? 'catch' : 'dash'
        p.decision = s.t + Math.max(0, eta - ('catch' === p.plan ? 0.13 : 0.24)) + 0.12 * (random(s) - 0.5)
      }
    }
    if (('catch' === p.plan || 'dash' === p.plan) && s.t >= p.decision) {
      input(s, p.id, {
        k: p.plan,
        v: (p.x >= b.x ? 1 : -1) * (Math.abs(p.x) > 5.1 ? -1 : 1),
      })
      p.plan = 'done'
    }
    if ('observe' !== p.plan) {
      p.move = 0
      return
    }
  }
  if (s.t >= p.think) {
    const drift = 1.35 * (random(s) - 0.5)
    const carrier = s.players[b.owner] ?? s.players[b.from]
    let home = homes[p.id][0]
    carrier &&
      teamOf(carrier.id) === teamOf(p.id) &&
      Math.abs(home - carrier.x) < 0.8 &&
      (home += home >= carrier.x ? 0.75 : -0.75)
    p.goal = clamp(home + drift, -5.6, 5.6)
    p.think = s.t + 0.55 + 0.85 * random(s)
    'held' === b.kind &&
      carrier &&
      teamOf(carrier.id) !== teamOf(p.id) &&
      carrier.chargeAt >= 0 &&
      Math.abs(p.x - carrier.shoulder) < 1.2 &&
      random(s) < 0.15 &&
      input(s, p.id, {
        k: 'catch',
      })
  }
  p.move = clamp(1.7 * (p.goal - p.x), -0.68, 0.68)
}

function movePlayers(s, dt, human) {
  for (const p of s.players) {
    ;(human && 0 === p.id) || ai(s, p)
    p.shoulder += (Math.round(2 * p.aim) / 2 - p.shoulder) * Math.min(1, 7 * dt)
    if (!p.up) {
      p.x += (6.9 * side(p.id) - p.x) * Math.min(1, 3.4 * dt)
      const order = s.out[teamOf(p.id)].indexOf(p.id)
      p.z += (side(p.id) * (2.8 + 1.5 * order) - p.z) * Math.min(1, 4 * dt)
      continue
    }
    const returning = p.returnAt > s.t,
      d = s.t - p.dashAt
    const v = returning ? 0 : d >= 0 && d < 0.24 ? (1.7 * p.dashDir) / 0.24 : p.chargeAt < 0 ? 4.15 * p.move : 0
    p.vx = v
    p.x = clamp(p.x + v * dt, -6.45, 6.45)
    p.walk += Math.abs(v) * dt
    const goalZ = homes[p.id][1] + side(p.id) * (s.defending === teamOf(p.id) ? 0.36 : -0.6)
    p.z += (goalZ - p.z) * Math.min(1, dt * (returning ? 3.9 : 2.3))
  }
}

function fly(s, dt) {
  const b = s.ball
  if ('held' === b.kind) {
    Object.assign(b, handPosition(s.players[b.owner]))
    return
  }
  if ('inbound' === b.kind) {
    s.t - b.at >= 2 && pass(s, s.players[b.owner], 0)
    return
  }
  if ('pass' === b.kind) {
    const f = clamp((s.t - b.at) / b.duration, 0, 1),
      dest = handPosition(s.players[b.to])
    for (const k of ['x', 'y', 'z']) {
      b[k] = b.start[k] + (dest[k] - b.start[k]) * f
    }
    b.y += 0.28 * Math.sin(Math.PI * f)
    if (f >= 1) {
      hold(s, b.to, b.inbound)
      pose(s, s.players[b.to], 'receive')
      event(s, 'receive', b.to, b.from)
    }
    return
  }
  if ('shot' !== b.kind) {
    return
  }
  const dx = b.vx * dt,
    dz = b.vz * dt,
    dy = b.vy * dt - 1.9 * dt * dt
  let first = null,
    firstF = 1 / 0
  for (const p of live(s, s.defending)) {
    if (p.returnAt > s.t) {
      continue
    }
    const f = clamp(((p.x - b.x) * dx + (p.z - b.z) * dz) / (dx * dx + dz * dz || 1), 0, 1)
    const x = b.x + dx * f,
      z = b.z + dz * f,
      y = b.y + dy * f
    const dash = s.t - p.dashAt < 0.24,
      catching =
        p.catchEnd >= s.t &&
        Math.abs(b.vz) / Math.max(0.01, Math.hypot(b.vx, b.vz)) >= Math.cos((55 * Math.PI) / 180)
    const dist = Math.hypot(p.x - x, p.z - z)
    if (dash && dist < 1.12 && dist > 0.36 && !b.near.includes(p.id)) {
      b.near.push(p.id)
      event(s, 'skim', p.id)
    }
    if (
      dist < (catching ? 0.72 : dash ? 0.32 : 0.47) &&
      y > 0.1 &&
      y < (catching ? 1.92 : dash ? 1.19 : 1.64) &&
      f < firstF
    ) {
      first = {
        p,
        catching,
      }
      firstF = f
    }
  }
  let boundary = 1 / 0
  for (const [v, d, limit] of [
    [b.x, dx, 7.05],
    [b.z, dz, 10.05],
  ]) {
    Math.abs(v + d) > limit && 0 !== d && (boundary = Math.min(boundary, ((d > 0 ? limit : -limit) - v) / d))
  }
  b.y + dy <= 0.14 && dy < 0 && (boundary = Math.min(boundary, (0.14 - b.y) / dy))
  if (first && firstF <= boundary) {
    first.catching ? catchBall(s, first.p, b.from) : hit(s, first.p, b.from)
  } else if (boundary <= 1) {
    event(s, 'ground', b.from)
    restartBall(s, s.defending)
  } else {
    b.x += dx
    b.z += dz
    b.y += dy
    b.vy -= 3.8 * dt
  }
}

export function step(s, dt = STEP, human = !1) {
  s.t += dt
  if ('over' !== s.phase) {
    if ('break' !== s.phase) {
      s.clock = Math.max(0, s.clock - dt)
      if ('held' === s.ball.kind || ('pass' === s.ball.kind && !s.ball.inbound)) {
        s.shot = Math.max(0, s.shot - dt)
        if (s.shot <= 0) {
          const last = s.ball.from
          event(s, 'turnover', last)
          restartBall(s, 1 - teamOf(last))
        }
      }
      movePlayers(s, dt, human)
      fly(s, dt)
      'play' === s.phase && checkSet(s)
    } else {
      s.t >= s.until && newSet(s)
    }
  }
}
