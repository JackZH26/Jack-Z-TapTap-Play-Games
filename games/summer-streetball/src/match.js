export const MID = 9.55

export const STEP = 1 / 60,
  NAMES = ['Cindy', '阿礁', '露露', '小雀', '阿曜', '弦'],
  roles = ['PG', 'C', 'SG', 'PG', 'PF', 'SF']

export const teamOf = (i) => Number(i >= 3),
  side = (i) => (teamOf(i) ? -1 : 1),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v))

export const range = (p) => Math.hypot(p.x, p.z),
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export const outside = (p) => range(p) > 6.88 || Math.abs(p.x) > 6.73

export const rim = {
  x: 0,
  z: 0,
}

const random = (s) => (s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0) / 4294967296

const player = (s, id) => s.players[id]

export function emit(s, type, id, extra = {}) {
  const e = {
    n: ++s.serial,
    type,
    id,
    at: s.t,
    ...extra,
  }
  s.events.push(e)
  s.events.length > 40 && s.events.shift()
  return e
}

export function createMatch(seed = 1, local = 0, serve = teamOf(local), full = !1) {
  const s = {
    seed,
    local,
    t: 0,
    full,
    time: full ? 90 : 180,
    clock: 12,
    team: serve,
    first: serve,
    clear: !0,
    serial: 0,
    events: [],
    score: [0, 0],
    phase: 'play',
    decided: !1,
    players: [],
    overtime: !1,
    human: !1,
    earned: 0,
    period: 0,
    axis: {
      x: 0,
      z: 0,
    },
    lastPass: null,
    request: -1,
    screen: -1,
    matchups: [3, 4, 5, 0, 1, 2],
  }
  for (let i = 0; i < 6; i++) {
    s.players.push({
      id: i,
      team: teamOf(i),
      stats: [0, 0, 0, 0, 0, 0],
      energy: 100,
      hand: 1,
    })
  }
  restart(s, serve)
  return s
}

function restart(s, team, clock = 12) {
  s.phase = 'play'
  s.clock = clock
  s.team = team
  s.clear = !0
  s.period++
  s.request = s.screen = -1
  s.lastPass = null
  const handler = team === teamOf(s.local) ? s.local : 3 * team
  const order = [handler, ...s.players.filter((p) => p.team === team && p.id !== handler).map((p) => p.id)]
  for (const p of s.players) {
    const k = p.team === team ? order.indexOf(p.id) : order.findIndex((i) => s.matchups[i] === p.id)
    const [x, z] = s.full
      ? (p.team === team
          ? [
              [0.6, 10.55],
              [-3.4, 7.3],
              [3.85, 8.3],
            ]
          : [
              [-0.48, 8.54],
              [-3.96, 5.34],
              [2.43, 6.05],
            ])[k]
      : (p.team === team
          ? [
              [0, 7.65],
              [-3.8, 2.2],
              [6.9, 1.95],
            ]
          : [
              [1.25, 5.7],
              [-2.3, 1.65],
              [5.3, 1.75],
            ])[k]
    Object.assign(p, {
      x,
      z,
      vx: 0,
      vz: 0,
      yaw: p.team === team ? Math.PI : 0,
      move: 'idle',
      at: s.t,
      busy: 0,
      think: 0,
      burst: 0,
      guard: !1,
      wind: null,
      cd: 0,
      step: 0,
      call: 0,
      energy: Math.min(100, p.energy + 22),
      dribble: 0,
      tx: x,
      tz: z,
      jump: 0,
      prep: 0,
      drive: 0,
    })
  }
  hold(s, handler)
}

function act(s, p, move, length) {
  p.at = s.t
  p.busy = s.t + length
  p.move = move
}

function stat(s, p, n, human = s.human, count = 1) {
  p.stats[n] += count
  human &&
    (p.id === s.local || (s.full && 1 === n && p.team === teamOf(s.local))) &&
    (s.earned += [1, 2, 1, 2, 2, 0][n] * count)
}

function reverseAttack(s) {
  for (const q of s.players) {
    q.x = -q.x
    q.z = 19.1 - q.z
    q.vx = -q.vx
    q.vz = -q.vz
    q.yaw += Math.PI
    q.tx = q.x
    q.tz = q.z
    q.burst = q.prep = 0
  }
}

export function toCourt(s, stick) {
  const sign = s.full && 1 === s.team ? -1 : 1
  return {
    x: sign * stick.z,
    z: -sign * stick.x,
  }
}

function control(s, id) {
  if (s.local === id) {
    return
  }
  const prev = s.players[s.local]
  prev.guard = !1
  prev.think = 0
  s.local = id
  s.players[id].guard = !1
  emit(s, 'control', id)
}

function hold(s, id) {
  const p = player(s, id)
  if (p.team !== s.team) {
    s.full && reverseAttack(s)
    s.team = p.team
    s.clear = s.full || outside(p)
    s.clock = 12
    s.lastPass = null
    s.request = s.screen = -1
    for (const q of s.players) {
      q.guard = !1
      q.think = 0
      q.wind = null
    }
  }
  s.full && teamOf(s.local) === p.team && control(s, id)
  s.ball = {
    kind: 'held',
    owner: id,
    x: p.x,
    z: p.z,
    y: 1,
    at: s.t,
  }
  p.release = 1 / 0
  p.dribble = 0
  p.tx = p.x
  p.tz = p.z
  p.think = s.t + 0.22
  p.drive = 0
}

function stop(s, team, why, clock = 12) {
  s.phase = 'check'
  s.left = 0.72
  s.next = team
  s.reset = clock
  s.axis = {
    x: 0,
    z: 0,
  }
  emit(s, 'whistle', -1, {
    why,
  })
}

function decide(s) {
  if (!s.decided) {
    s.decided = !0
    s.human && s.earned && s.score[teamOf(s.local)] > s.score[1 - teamOf(s.local)] && (s.earned += 3)
  }
}

function end(s) {
  decide(s)
  s.phase = 'over'
  s.axis = {
    x: 0,
    z: 0,
  }
  emit(s, 'end', -1)
}

function horn(s) {
  if (s.score[0] !== s.score[1]) {
    return end(s)
  }
  s.overtime = !0
  stop(s, 1 - s.first, '加时 · 下一球定胜负')
}

function goal(s, b) {
  const p = player(s, b.from),
    team = p.team
  s.score[team] += b.points
  stat(s, p, 0, b.human, b.points)
  b.assist >= 0 && stat(s, player(s, b.assist), 1, b.assistHuman)
  const lead = s.score[team] - s.score[1 - team]
  const winner = lead > 0 && (s.overtime || s.score[team] >= 15 || !s.time)
  const special = 'dunk' === b.style || b.assist >= 0 || (lead > 0 && lead < b.points)
  s.phase = 'cheer'
  s.length = winner ? 2.1 : special ? 1.4 : teamOf(s.local) === team ? 1 : 0.75
  s.left = s.length
  s.next = 1 - team
  ;(winner || (!s.time && 0 !== lead)) && decide(s)
  s.axis = {
    x: 0,
    z: 0,
  }
  s.goal = emit(s, 'basket', p.id, {
    points: b.points,
    assist: b.assist,
    style: b.style,
    winner,
    clean: !b.rim && !b.glass,
    assistHuman: b.assistHuman,
    human: b.human,
  })
  s.ball = {
    ...b,
    kind: 'net',
    x: 0,
    z: 0,
    y: 3,
    owner: -1,
  }
}

export function skip(s) {
  'cheer' === s.phase && s.length - s.left > 0.17 && (s.left = Math.min(0.12, s.left))
}

export function mates(s, p) {
  return s.players.filter((q) => q.team === p.team && q !== p)
}

function pressure(s, p) {
  let d = 10
  for (const q of s.players) {
    q.team !== p.team &&
      'reach' !== q.move &&
      range(q) < range(p) + 0.5 &&
      (d = Math.min(d, dist(p, q) - (q.guard ? 0.27 : 0) - q.jump))
  }
  return d
}

export function openForPass(s, p) {
  if (p.team !== s.team || s.ball.owner !== s.local || p.id === s.local) {
    return !1
  }
  for (const q of s.players) {
    if (
      q.team !== p.team &&
      (dist(p, q) < 2 || Math.hypot(p.x - q.x + 0.27 * (p.vx - q.vx), p.z - q.z + 0.27 * (p.vz - q.vz)) < 1.65)
    ) {
      return !1
    }
  }
  return !0
}

export function receiver(s, p, aim) {
  if ('number' === typeof aim) {
    return player(s, aim)
  }
  const a = mates(s, p)
  const merit = (q) =>
    aim && Math.hypot(aim.x, aim.z) > 0.18
      ? ((q.x - p.x) * aim.x + (q.z - p.z) * aim.z) / Math.max(0.1, dist(p, q))
      : (s.clear ? clamp(pressure(s, q), 0, 3) - 0.08 * range(q) : outside(q) ? 6 : 0.5 * range(q)) -
        0.06 * dist(p, q)
  return merit(a[0]) >= merit(a[1]) ? a[0] : a[1]
}

function pass(s, p, q) {
  if (!q || p.team !== q.team || p === q) {
    return
  }
  const flight = clamp(dist(p, q) / (0 === p.id && 'dash' === p.move ? 25 : 19), 0.18, 0.52)
  const low = pressure(s, p) < 0.85 && dist(p, q) > 3
  p.wind = null
  act(s, p, low ? 'bounce' : 'pass', 0.26)
  p.yaw = Math.atan2(q.x - p.x, q.z - p.z)
  s.ball = {
    kind: 'pass',
    owner: -1,
    from: p.id,
    to: q.id,
    at: s.t,
    x: p.x,
    z: p.z,
    y: 1.32,
    startX: p.x,
    startZ: p.z,
    flight,
    low,
    human: s.human && p.id === s.local,
  }
  s.lastPass = null
  s.request = -1
  emit(s, 'pass', p.id, {
    to: q.id,
  })
}

export function startShot(s, p) {
  if (!s.clear) {
    const q = mates(s, p).find(outside)
    q
      ? pass(s, p, q)
      : emit(s, 'note', p.id, {
          why: '先到三分线外清球',
        })
    return
  }
  const r = range(p),
    post = p.guard,
    fast = Math.hypot(p.vx, p.vz),
    toward = p.vx * p.x + p.vz * p.z < -0.2
  const style =
    r < 2.4 && (toward || r < 1.25)
      ? [1, 4].includes(p.id) && p.energy >= 30 && r <= 1.95 && pressure(s, p) > 0.54
        ? 'dunk'
        : 'lay'
      : post || 'back' === p.move
        ? 'fade'
        : 'jump'
  const quick = s.t - s.ball.at < 0.32 && s.lastPass
  p.wind = {
    at: s.t,
    style,
    ideal: 'dunk' === style ? 0.33 : 'lay' === style ? 0.36 : quick ? (2 === p.id ? 0.3 : 0.35) : 0.42,
    points: outside(p) ? 3 : 2,
    r,
    speed: fast,
    human: s.human && p.id === s.local,
  }
  p.guard = !1
  p.burst = 0
  act(s, p, 'gather', 0.66)
}

function release(s, p, auto = !1, elapsed) {
  const w = p.wind
  if (!w || s.ball.owner !== p.id) {
    return
  }
  const age = Number.isFinite(elapsed) ? clamp(elapsed, 0, 0.65) : s.t - w.at
  p.wind = null
  if (!auto && age < 0.165) {
    act(s, p, 'fake', 0.24)
    emit(s, 'fake', p.id)
    return
  }
  const timing = age - w.ideal,
    near = 'lay' === w.style || 'dunk' === w.style,
    d = pressure(s, p)
  const contest = clamp((1.85 - d) / 1.55, 0, 1) * ('fade' === w.style ? (5 === p.id ? 0.45 : 0.7) : 1)
  const error = clamp(3.7 * (Math.abs(timing) - 0.05), 0, 0.75)
  const three = 3 === w.points
  const movement = near ? 0 : clamp((w.speed - 2) / 14, 0, 0.21)
  let quality =
    (near ? 0.925 : three ? (2 === p.id ? 0.52 : 0.44) : 0.72) -
    contest * (three ? 0.425 : 0.355) -
    error * (near ? 0.52 : 1) -
    movement -
    0.125 * Math.max(0, w.r - 7.5) -
    (p.energy < 18 ? 0.12 : 0)
  const make = random(s) < clamp(quality, 0.025, 0.99),
    angle = random(s) * Math.PI * 2
  const why =
    contest > 0.54
      ? '受到干扰'
      : error > 0.12
        ? timing < 0
          ? '松早了'
          : '松晚了'
        : movement > 0.12
          ? '急停未稳'
          : w.r > 7.5
            ? '距离过远'
            : '节奏很好'
  const off = make ? 0.026 * Math.sqrt(random(s)) : 0.15 + 0.21 * random(s)
  const tx = Math.cos(angle) * off,
    tz = Math.sin(angle) * off
  const r = range(p) || 1,
    nx = p.x / r,
    nz = p.z / r
  const start = 'dunk' === w.style ? 0.08 : Math.max(0.05, r - (near ? 0.51 : 0.29)),
    x = nx * start,
    z = nz * start
  const y = 'dunk' === w.style ? 3.42 : near ? 2.49 : 2.3
  const flight = 'dunk' === w.style ? 0.19 : near ? 0.64 : 0.74 + 0.053 * r
  const a = s.lastPass,
    assist = a && a.to === p.id && s.t - a.at < 2 && p.dribble <= 1 ? a.from : -1
  s.ball = {
    kind: 'shot',
    owner: -1,
    from: p.id,
    at: s.t,
    x,
    y,
    z,
    vx: (tx - x) / flight,
    vz: (tz - z) / flight,
    vy: (3.05 - y) / flight + 4.9 * flight,
    points: w.points,
    style: w.style,
    human: w.human,
    assist,
    assistHuman: a?.human,
    rim: !1,
    last: p.id,
  }
  'dunk' === w.style && (p.energy -= 30)
  p.releaseHeight = p.jump
  act(s, p, w.style, 0.39)
  emit(s, 'shoot', p.id, {
    why,
    style: w.style,
    timing,
    points: w.points,
  })
}

export function beginHumanPlay(s) {
  s.human = !0
  s.earned = 0
}

export function command(s, id, key, arg) {
  const p = player(s, id),
    b = s.ball
  if ('play' !== s.phase) {
    return
  }
  const has = b.owner === id,
    attack = p.team === s.team
  if ('up' !== key) {
    if ('shot' !== key || 'pass' !== b.kind || !attack || id !== s.local || (!s.full && b.to !== id)) {
      if ('guard' !== key) {
        if ('pass' === key && has && p.wind && s.t - p.wind.at < 0.23) {
          return pass(s, p, receiver(s, p, arg))
        }
        if (!(p.wind || (s.t < p.busy && !(has && ['dash', 'back'].includes(p.move) && s.t - p.at > 0.13)))) {
          if ('shot' === key) {
            if (has) {
              return startShot(s, p)
            }
            if ('loose' === b.kind && b.y < 0.9) {
              act(s, p, 'dive', 0.44)
              return
            }
            if ('shot' === b.kind || 'loose' === b.kind || !attack) {
              act(
                s,
                p,
                ('shot' === b.kind && !b.rim && !attack && s.t - b.at < 0.38) || 'held' === b.kind
                  ? 'block'
                  : 'board',
                0.61,
              )
              emit(s, 'jump', id)
            }
          } else if ('pass' === key) {
            if (has) {
              pass(s, p, receiver(s, p, arg))
            } else if (attack) {
              s.request = id
              s.requestAt = s.t
              emit(s, 'call', id)
            } else {
              act(s, p, 'reach', 0.43)
              emit(s, 'reach', id)
            }
          } else if ('pick' === key) {
            if (s.full && !attack && id === s.local && s.human) {
              const q = mates(s, p).sort((a, b) => dist(a, s.ball) - dist(b, s.ball))[0]
              control(s, q.id)
              emit(s, 'switch', q.id)
            } else if (has) {
              s.screen = mates(s, p).find((q) => q.id % 3 === 1)?.id ?? mates(s, p)[0].id
              s.screenAt = s.t
              emit(s, 'pick', id)
            } else if (!attack) {
              const q = mates(s, p).sort((a, c) => dist(a, p) - dist(c, p))[0],
                i = s.matchups[id],
                j = s.matchups[q.id]
              s.matchups[id] = j
              s.matchups[j] = id
              s.matchups[q.id] = i
              s.matchups[i] = q.id
              emit(s, 'switch', id)
            }
          } else if ('dash' === key && s.t >= p.cd) {
            const cost = attack ? 22 : 18
            if (p.energy < cost) {
              emit(s, 'note', id, {
                why: '体力不足',
              })
              return
            }
            const a = arg || toCourt(s, s.axis),
              l = Math.hypot(a.x, a.z),
              dx = l > 0.15 ? a.x / l : -p.hand,
              dz = l > 0.15 ? a.z / l : 0
            p.oldHand = p.hand
            const across = dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)
            p.hand = has && Math.abs(across) < 0.35 ? -p.hand : across > 0 ? -1 : 1
            p.energy -= cost
            p.cd = s.t + 0.62
            p.burst = s.t + 0.255
            p.dx = dx
            p.dz = dz
            act(s, p, has && dx * p.x + dz * p.z > 0.6 * range(p) ? 'back' : 'dash', 0.27)
            emit(s, 'dash', id)
          }
        }
      } else {
        p.guard = !!arg
      }
    } else {
      b.shotUntil = s.t + 0.16
    }
  } else {
    'pass' === b.kind && id === s.local && (b.shotUntil = 0)
    has && release(s, p, !1, arg)
  }
}

function plan(s, p) {
  const b = s.ball,
    h = player(s, b.owner),
    attack = s.team === p.team
  p.think = s.t + 0.12 + 0.11 * random(s)
  p.guard = !1
  let goal = p
  if (h === p) {
    const q = receiver(s, p),
      age = s.t - b.at,
      r = range(p),
      d = pressure(s, p)
    if (s.full && r > 8.2 && s.clock > 1.2 && (s.overtime || s.time > 1)) {
      goal = {
        x: 0.6 * p.x,
        z: 2,
      }
      if (age > 0.58 && range(q) < r - 3.2 && pressure(s, q) > 1.35) {
        return pass(s, p, q)
      }
    } else if (s.clear) {
      if (!p.wind && p.busy <= s.t) {
        const want = player(s, s.request)
        if (want && want.team === p.team && want !== p && s.t - s.requestAt < 1.2 && age > 0.22) {
          if (dist(p, want) > 1 && pressure(s, want) > 0.38) {
            pass(s, p, want)
            return
          }
          if (s.t - s.requestAt > 0.35) {
            emit(s, 'note', want.id, {
              why: '拉开再接！',
            })
            s.request = -1
          }
        }
        const threat = pressure(s, q),
          lane = r < 2.2 && d > 0.48,
          open = d > 1.46 && r < 7.85
        if (
          (outside(p) && age < 0.55 && d > 1.3 && random(s) < 0.72) ||
          s.clock < 1.05 ||
          (!s.overtime && s.time < 0.88) ||
          lane ||
          (open && (2 === p.id || r < 5 || age > 1.5)) ||
          age > 3.6
        ) {
          startShot(s, p)
          p.release = s.t + p.wind.ideal + 0.26 * (random(s) - 0.5)
        } else if (age > 0.84 && s.clock > 2 && (threat > d + 1.02 || random(s) < 0.048)) {
          pass(s, p, q)
        } else {
          age > 0.42 && r > 3 && s.screen < 0 && random(s) < 0.12 && command(s, p.id, 'pick')
          const dir = p.x > 0 ? -1 : 1
          goal = {
            x: r > 3 ? 0.43 * p.x + 1.55 * dir : 0.1,
            z: 0.36,
          }
          age > 0.5 &&
            d < 1.35 &&
            random(s) < 0.52 &&
            command(s, p.id, 'dash', {
              x: dir,
              z: -0.55,
            })
        }
      }
    } else {
      outside(q) && dist(p, q) > 2 && age > 0.3 && pass(s, p, q)
      goal = {
        x: 4 * Math.sign(p.x || 1),
        z: 7.6,
      }
    }
  } else if ('loose' === b.kind || 'shot' === b.kind) {
    const rebound = 'loose' === b.kind || b.rim || b.vy < 0
    const nearest = mates(s, p).filter((q) => dist(q, b) < dist(p, b)).length
    goal =
      2 === nearest
        ? {
            x: p.x > 0 ? 4 : -4,
            z: 6.45,
          }
        : rebound
          ? {
              x: b.x + 0.16 * b.vx,
              z: b.z + 0.16 * b.vz,
            }
          : {
              x: 0.18 * p.x,
              z: 0.52,
            }
    rebound && dist(b, p) < 1.55 && b.y < 3.7 && b.vy <= 0
      ? command(s, p.id, 'shot')
      : nearest < 2 && (p.guard = !0)
  } else if (attack) {
    const a = h || player(s, b.to)
    if (p === a) {
      p.tx = p.x
      p.tz = p.z
      return
    }
    const dir = p.x > a.x ? 1 : -1
    if (s.full && a.z > 8.45 && s.screen !== p.id) {
      goal = {
        x: dir * (p.id % 3 === 1 ? 2.55 : 4.55),
        z: Math.max(2, a.z - 4.7),
      }
    } else if (s.clear) {
      if (p.id === s.screen && s.t - s.screenAt < 3) {
        const mark = player(s, s.matchups[a.id])
        ;(!p.prep || s.t - p.prep > 4) &&
          (goal = {
            x: mark.x + 0.55 * dir,
            z: mark.z + 0.23,
          })
        dist(p, mark) < 1.08 && !p.prep && (p.prep = s.t)
        if (p.prep && s.t - p.prep < 0.62) {
          goal = p
          p.guard = !0
        } else {
          p.prep &&
            (goal = {
              x: 0.84 * dir,
              z: 0.75,
            })
        }
      } else {
        p.prep = 0
        const cutter = p.id % 3 === 1 || (a.id % 3 === 1 && p.id % 3 === 0)
        goal = cutter
          ? {
              x: dir * (range(a) > 3 ? 1.75 : 4.7),
              z: 1.22 + 0.85 * Math.sin(s.t),
            }
          : {
              x: 6.89 * dir,
              z: 2.1 + 1.5 * Math.cos(0.82 * s.t + p.id),
            }
        if (s.t - p.call > 7 && s.t - b.at > 1 && openForPass(s, p)) {
          p.call = s.t
          emit(s, 'open', p.id)
        }
      }
    } else {
      goal = {
        x: 5.5 * dir,
        z: 5.85,
      }
    }
  } else {
    const mark = player(s, s.matchups[p.id]),
      r = range(mark) || 1
    const on = h === mark || b.to === mark.id,
      gap = on ? (s.period % 3 === 1 ? 1.3 : 0.94) : 1.34
    goal = {
      x: mark.x * (1 - gap / r),
      z: mark.z * (1 - gap / r),
    }
    p.guard = dist(p, mark) < 1.46
    h &&
      !on &&
      range(h) < 3.55 &&
      range(p) < 4.6 &&
      (goal = {
        x: 0.53 * h.x,
        z: 0.53 * h.z,
      })
    h &&
      !on &&
      p.id % 3 === 1 &&
      s.screen >= 0 &&
      s.period % 3 !== 1 &&
      s.t - s.screenAt > 1 &&
      s.t - s.screenAt < 3 &&
      (goal = {
        x: h.x,
        z: h.z - 0.87,
      })
    h &&
      dist(p, h) < 1.56 &&
      ((h.wind && s.t - h.wind.at > 0.15 && random(s) < 0.32) || ('fake' === h.move && random(s) < 0.32)
        ? command(s, p.id, 'shot')
        : !h.wind && s.t - b.at > 0.45 && random(s) < 0.027 && command(s, p.id, 'pass'))
    'pass' === b.kind && dist(b, p) < 1.65 && random(s) < 0.14 && command(s, p.id, 'pass')
  }
  p.tx = goal.x
  p.tz = goal.z
}

function move(s, p, manual) {
  !manual && s.t >= p.think && plan(s, p)
  p.wind && 'jump' === p.wind.style && p.wind.r > 5 && s.t - p.wind.at > 0.2 && (p.vx = p.vz = 0)
  p.wind && ((!manual && s.t >= p.release) || s.t - p.wind.at >= 0.65) && release(s, p, !0)
  p.busy <= s.t && !p.wind && (p.move = 'idle')
  const age = s.t - p.at,
    has = s.ball.owner === p.id,
    def = p.team !== s.team
  const axis = manual
    ? toCourt(s, s.axis)
    : {
        x: (p.tx ?? p.x) - p.x,
        z: (p.tz ?? p.z) - p.z,
      }
  const k = manual ? 1 : 1 / Math.max(0.58, Math.hypot(axis.x, axis.z))
  let vx = axis.x * k,
    vz = axis.z * k,
    speed = p.guard ? (def ? 3.65 : has ? 2.4 : 0) : has ? 4.72 : 5.56
  if (manual && def && s.full && 'idle' === p.move && !p.guard && !vx && !vz && 'held' === s.ball.kind) {
    const lag = p.z - s.ball.z
    if (lag > 5) {
      vz = -clamp(0.6 * (lag - 5), 0, 1)
      vx = clamp(0.09 * (s.ball.x - p.x), -0.33, 0.33) * -vz
      speed /= Math.max(1, Math.hypot(vx, vz))
    }
  }
  'reach' === p.move && (speed *= 0.28)
  'dive' === p.move && (speed *= 1.22)
  if (p.burst > s.t) {
    speed = 3 === p.id ? 9.6 : 8.65
    vx = p.dx
    vz = p.dz
  }
  if (p.wind) {
    const r = range(p) || 1
    speed =
      'dunk' === p.wind.style
        ? clamp(8 * (r - 0.43), 0, 5.3)
        : 'lay' === p.wind.style
          ? 2.1
          : 'fade' === p.wind.style
            ? -1.88
            : 0
    vx = -p.x / r
    vz = -p.z / r
  } else {
    ;['jump', 'lay', 'fade', 'block', 'board', 'dunk'].includes(p.move) && (speed = 0)
  }
  const ease = p.burst > s.t ? 0.68 : Math.hypot(vx, vz) < 0.1 ? 0.43 : 0.31
  p.vx += (vx * speed - p.vx) * ease
  p.vz += (vz * speed - p.vz) * ease
  p.x += p.vx * STEP
  p.z += p.vz * STEP
  p.cd < s.t && (p.energy = Math.min(100, p.energy + 0.3))
  const elevate = 'block' === p.move || 'board' === p.move
  p.jump = elevate
    ? Math.sin((age / 0.61) * Math.PI) * (p.id % 3 === 1 ? 1.05 : 0.76)
    : p.wind
      ? Math.sin((clamp((age - 0.125) / (p.wind.ideal - 0.125), 0, 1) * Math.PI) / 2) *
        ('dunk' === p.wind.style ? 1.14 : 'lay' === p.wind.style ? 0.53 : 0.39)
      : ['jump', 'dunk', 'lay', 'fade'].includes(p.move)
        ? (1 - (age / 0.39) ** 2) * (p.releaseHeight ?? 0.39)
        : 0
  if (!['pass', 'bounce'].includes(p.move)) {
    const target = def ? (p.guard ? s.ball : player(s, s.matchups[p.id])) : has ? rim : s.ball
    p.yaw =
      !p.guard && !p.wind && !p.jump && Math.hypot(p.vx, p.vz) > 1.4 && (!has || p.burst > s.t)
        ? Math.atan2(p.vx, p.vz)
        : Math.atan2(target.x - p.x, target.z - p.z)
  }
  if (has && !p.wind) {
    const prev = Math.floor(p.step + 0.5)
    p.step += STEP * (1.72 + 0.14 * Math.hypot(p.vx, p.vz))
    if (Math.floor(p.step + 0.5) > prev) {
      p.dribble++
      emit(s, 'bounce', p.id)
    }
  }
}

function bodies(s) {
  for (const p of s.players) {
    for (let i = p.id + 1; i < 6; i++) {
      const q = s.players[i],
        d = dist(p, q)
      if (d >= 0.79) {
        continue
      }
      const dx = d ? (p.x - q.x) / d : 1,
        dz = d ? (p.z - q.z) / d : 0
      const weight = p.guard && !p.jump ? 0.12 : q.guard && !q.jump ? 0.88 : 0.5
      const shift = 0.79 - d
      p.x += dx * shift * weight
      p.z += dz * shift * weight
      q.x -= dx * shift * (1 - weight)
      q.z -= dz * shift * (1 - weight)
    }
    p.x = clamp(p.x, -7.3, 7.3)
    p.z = clamp(p.z, -1.23, s.full ? 19.1 + 1.23 : 9.35)
  }
}

function deflect(s, b, p, type) {
  const prev = player(s, b.from)
  if ('block' === type) {
    stat(s, p, 4)
  } else if ('steal' === type) {
    stat(s, p, 3)
    stat(s, prev, 5, b.human)
  }
  emit(s, type, p.id, {
    human: s.human && p.id === s.local,
  })
  'steal' === type
    ? hold(s, p.id)
    : Object.assign(b, {
        kind: 'loose',
        vx: 4 * (b.x - p.x),
        vy: -1.7,
        vz: 3.2,
        last: p.id,
        at: s.t,
      })
}

function ballStep(s) {
  const b = s.ball,
    age = s.t - b.at
  if ('held' === b.kind) {
    const p = player(s, b.owner)
    b.x = p.x
    b.z = p.z
    b.y = p.wind ? 1.5 + p.jump : 0.12 + 0.96 * Math.abs(Math.cos(Math.PI * p.step))
    if (!s.clear && outside(p)) {
      s.clear = !0
      emit(s, 'clear', p.id)
    }
    for (const q of s.players) {
      if (
        q.team !== p.team &&
        'reach' === q.move &&
        !p.wind &&
        s.t - q.at > 0.064 &&
        s.t - q.at < 0.18 &&
        age > 0.22 &&
        dist(p, q) < (p.guard ? 0.77 : 1.16) &&
        b.y < 0.84 &&
        p.burst <= s.t
      ) {
        deflect(
          s,
          {
            from: p.id,
            human: s.human,
          },
          q,
          'steal',
        )
        return
      }
    }
  } else if ('pass' === b.kind) {
    const q = player(s, b.to),
      f = clamp(age / b.flight, 0, 1)
    b.x = b.startX + (q.x - b.startX) * f
    b.z = b.startZ + (q.z - b.startZ) * f
    b.y = b.low ? 0.13 + 1.12 * Math.abs(2 * f - 1) : 1.25 + 0.52 * Math.sin(Math.PI * f)
    b.low && age >= b.flight / 2 && age - STEP < b.flight / 2 && emit(s, 'bounce', b.from)
    for (const p of s.players) {
      if (
        p.team !== q.team &&
        f > 0.09 &&
        f < 0.94 &&
        dist(p, b) < ('reach' === p.move ? 0.51 : p.guard ? 0.205 : 0.095) &&
        b.y > 0.47
      ) {
        return deflect(s, b, p, 'steal')
      }
    }
    if (f >= 1) {
      s.lastPass = {
        from: b.from,
        to: q.id,
        at: s.t,
        human: b.human,
      }
      hold(s, q.id)
      q.id === s.local && s.clear && b.shotUntil > s.t && startShot(s, q)
      emit(s, 'catch', q.id)
    }
  } else {
    for (let i = 0; i < 4; i++) {
      const dt = STEP / 4,
        oldY = b.y
      b.x += b.vx * dt
      b.z += b.vz * dt
      b.y += b.vy * dt - 4.9 * dt * dt
      b.vy -= 9.8 * dt
      if ('shot' === b.kind && age < 0.3 && 'dunk' !== b.style) {
        for (const p of s.players) {
          if (
            p.team !== s.team &&
            'block' === p.move &&
            p.jump > 0.41 &&
            b.y < 2.07 + p.jump &&
            dist(p, b) < 0.68
          ) {
            return deflect(s, b, p, 'block')
          }
        }
      }
      if (b.z < -0.255 && b.z > -0.47 && b.vz < 0 && b.y > 2.94 && b.y < 4.13 && Math.abs(b.x) < 1) {
        b.glass = !0
        b.vz *= -0.72
        b.z = -0.254
        emit(s, 'glass', b.from)
      }
      const r = range(b)
      if ('shot' === b.kind && oldY >= 3.05 && b.y < 3.05 && r < 0.111) {
        return goal(s, b)
      }
      if ('shot' === b.kind && b.vy < 0 && b.y > 3.05 && Math.hypot(r - 0.23, b.y - 3.05) < 0.124 && r > 0.107) {
        b.rim = !0
        b.vy = 0.48 * Math.abs(b.vy)
        b.vx = (b.x / r) * 2.1
        b.vz = (b.z / r) * 2.1 + 0.57
        emit(s, 'rim', b.from)
      }
      b.y < 2.92 && b.vy < 0 && 'shot' === b.kind && age > 0.18 && (b.kind = 'loose')
      if (b.y < 0.12) {
        b.y = 0.12
        b.vy = 0.62 * Math.abs(b.vy)
        b.vx *= 0.74
        b.vz *= 0.74
        b.vy > 1 && emit(s, 'bounce', b.from)
      }
    }
    if (Math.abs(b.x) > 7.5 || b.z < -1.45 || b.z > (s.full ? 20.55 : 9.55)) {
      return stop(s, 1 - teamOf(b.last), '出界', teamOf(b.last) === s.team ? 12 : s.clock)
    }
    if ('loose' === b.kind && s.clock <= 0 && !b.rim) {
      return stop(s, 1 - s.team, '进攻超时')
    }
    if ('loose' === b.kind && age > 0.14) {
      const avail = s.players.filter((p) => dist(p, b) < ('dive' === p.move ? 1.38 : 0.89) && b.y < 1.91 + p.jump)
      const rank = (p) => p.jump - dist(p, b) + (p.guard ? 0.23 : 0) + (p.id % 3 === 1 ? 0.08 : 0)
      const q = avail.sort((p, q) => rank(q) - rank(p))[0]
      if (q) {
        b.rim && (s.clock = 12)
        stat(s, q, 2)
        hold(s, q.id)
        s.lastPass = null
        emit(s, 'board', q.id)
      }
    }
  }
}

export function step(s, human = !1) {
  if ('over' !== s.phase) {
    s.human = human
    if ('play' === s.phase) {
      s.t += STEP
      for (const p of s.players) {
        move(s, p, human && s.local === p.id)
      }
      bodies(s)
      ballStep(s)
      if ('play' === s.phase) {
        s.time = Math.max(0, s.time - STEP)
        s.clock = Math.max(0, s.clock - STEP)
        if ('shot' !== s.ball.kind) {
          if (!s.time && !s.overtime) {
            return horn(s)
          }
          s.clock || s.ball.rim || stop(s, 1 - s.team, '进攻超时')
        }
      }
    } else {
      s.left -= STEP
      if (s.left <= 0) {
        if (s.decided) {
          return end(s)
        }
        if (!s.time && !s.overtime) {
          return horn(s)
        }
        restart(s, s.next, 'check' === s.phase ? s.reset : 12)
      }
    }
  }
}
