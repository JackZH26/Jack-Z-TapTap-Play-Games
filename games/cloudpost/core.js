import { EPS, clamp, add, sub, mul, dot, length, norm, approach, random } from './math.js'

import { makeTrack, at, ground } from './track.js'

import {
  SPEED,
  RADIUS,
  GRAVITY,
  JUMP,
  LATERAL,
  AIR_ACCEL,
  AIR_MAX,
  trajectory,
  flightAcceleration,
  landingQuery,
  finishQuery,
} from './physics.js'

export { SPEED, RADIUS, GRAVITY, JUMP, LATERAL, AIR_ACCEL, AIR_MAX }

export const SKINS = ['晨邮一号', '柠檬信箱', '莓果专递', '松果邮车', '蓝天航件', '落日珍邮'],
  PRICES = [0, 100, 180, 260, 360, 500]

export const NAMES = ['你', '松果', '小纸帽', '木铃', '棉花糖', '海盐', '小风车']

export function createRace(index = 1, seed = 20261209, id = '') {
  const track = makeTrack(index),
    rand = random(seed),
    profiles =
      1 === index
        ? Array(6).fill('careful')
        : ['careful', 'careful', 'balanced', 'balanced', 'balanced', 'adventurous']
  const racers = Array.from(
    {
      length: 7,
    },
    (_, i) => {
      const s = 10 - 1.5 * i,
        d = i ? (i % 2 ? -1 : 1) : 0
      return {
        id: i,
        s,
        d,
        p: ground(track, s, d),
        vd: 0,
        input: 0,
        status: 'track',
        finishedAt: null,
        alive: !0,
        profile: i ? profiles[i - 1] : 'balanced',
        decision: 0,
        targetD: d,
        plan: null,
        attempted: [],
        shortcuts: [],
        flightAge: 0,
        landedAt: -99,
        finishRank: null,
        skin: i ? 1 + ((i - 1) % 5) : 0,
        noise: 0.5 * (rand() - 0.5),
      }
    },
  )
  return {
    id,
    seed,
    track,
    racers,
    phase: 'ready',
    countdown: 3,
    elapsed: 0,
    events: [],
    trace: [],
    score: 0,
    humanPoints: 0,
    finishedBy: null,
    handled: !1,
    result: '',
    firstFinish: null,
    cooldowns: new Map(),
  }
}

export function startRace(race) {
  'ready' === race.phase && (race.phase = 'countdown')
}

export function control(race, id, input) {
  const r = race.racers[id]
  r && Number.isFinite(input) && (r.input = clamp(input, -1, 1))
}

function trace(race, event) {
  race.events.push(event)
  race.trace.push({
    ...event,
    at: race.elapsed,
  })
  race.trace = race.trace.slice(-160)
}

function finishRacer(race, r, atTime) {
  if (null === r.finishedAt) {
    r.finishedAt = atTime
    r.status = 'finished'
    r.alive = !1
    r.input = 0
    r.p = ground(race.track, race.track.length, r.d)
    r.s = race.track.length
    race.firstFinish = null === race.firstFinish ? atTime : Math.min(race.firstFinish, atTime)
    trace(race, {
      type: 'finish',
      id: r.id,
      time: atTime,
      s: r.s,
    })
  }
}

function launch(race, r, time) {
  const f = at(race.track, r.s)
  r.status = 'air'
  r.sTakeoff = r.s
  r.takeoff = {
    ...r.p,
  }
  r.flightRight = {
    ...f.r,
  }
  r.flightForward = {
    ...f.t,
  }
  r.v = add(
    mul(f.t, SPEED),
    add(mul(f.r, clamp(r.vd, -AIR_MAX, AIR_MAX)), {
      x: 0,
      y: JUMP,
      z: 0,
    }),
  )
  r.flightAge = 0
  trace(race, {
    type: 'takeoff',
    id: r.id,
    s: r.s,
    x: r.p.x,
    y: r.p.y,
    z: r.p.z,
    time,
  })
}

function airborne(race, r, dt, time) {
  const accel = flightAcceleration(r.v, r.flightRight, r.input, dt)
  const land = landingQuery(race.track, r.p, r.v, accel, dt),
    finish = finishQuery(race.track, r.p, r.v, accel, dt)
  if (finish && (!land || finish.time < land.time - EPS)) {
    finishRacer(race, r, time + finish.time)
  } else {
    if (land) {
      const old = r.sTakeoff
      r.s = land.s
      r.d = land.d
      r.p = ground(race.track, r.s, r.d)
      r.vd = clamp(dot(add(r.v, mul(accel, land.time)), at(race.track, r.s).r), -LATERAL, LATERAL)
      r.status = 'track'
      r.landedAt = time + land.time
      const shortcut = race.track.shortcuts.find(
        (q) => old >= q.window[0] - 4 && old <= q.window[1] + 7 && r.s >= q.targetS[0] && r.s <= q.targetS[1] + 1,
      )
      shortcut && !r.shortcuts.includes(shortcut.id) && r.shortcuts.push(shortcut.id)
      trace(race, {
        type: 'land',
        id: r.id,
        from: old,
        s: r.s,
        air: r.flightAge + land.time,
        shortcut: shortcut?.id || null,
        x: r.p.x,
        y: r.p.y,
        z: r.p.z,
        time: time + land.time,
      })
      const remaining = dt - land.time
      remaining > EPS && onTrack(race, r, remaining, time + land.time)
      return
    }
    r.p = trajectory(r.p, r.v, accel, dt)
    r.v = add(r.v, mul(accel, dt))
    r.flightAge += dt
    if (r.p.y < race.track.rescueY) {
      r.status = 'fallen'
      r.alive = !1
      r.input = 0
      trace(race, {
        type: 'fall',
        id: r.id,
        s: r.sTakeoff,
        time: time + dt,
      })
    }
  }
}

function onTrack(race, r, dt, time) {
  const width = at(race.track, r.s).w - RADIUS
  r.vd = approach(r.vd, r.input * LATERAL, (LATERAL / 0.18) * dt)
  const nextD = r.d + r.vd * dt
  let exit = 1
  Math.abs(r.d) > width + EPS
    ? (exit = 0)
    : Math.abs(nextD) > width + EPS &&
      Math.abs(r.vd) > EPS &&
      (exit = clamp(((r.vd > 0 ? width : -width) - r.d) / (r.vd * dt), 0, 1))
  const finishPart = (race.track.length - r.s) / (SPEED * dt)
  if (finishPart >= -EPS && finishPart <= Math.min(1, exit) + EPS) {
    r.d += r.vd * dt * clamp(finishPart, 0, 1)
    finishRacer(race, r, time + dt * clamp(finishPart, 0, 1))
  } else {
    r.s += SPEED * dt * exit
    r.d += r.vd * dt * exit
    r.p = ground(race.track, r.s, r.d)
    if (exit < 1 - EPS) {
      launch(race, r, time + dt * exit)
      airborne(race, r, dt * (1 - exit), time + dt * exit)
    } else {
      r.p = ground(race.track, r.s, r.d)
    }
  }
}

function collisions(race) {
  const now = race.elapsed
  for (let i = 0; i < race.racers.length; i++) {
    for (let j = i + 1; j < race.racers.length; j++) {
      const a = race.racers[i],
        b = race.racers[j]
      if ('track' !== a.status || 'track' !== b.status || Math.abs(a.s - b.s) >= 2 * RADIUS) {
        continue
      }
      const forward = Math.abs(a.s - b.s),
        required = Math.sqrt(Math.max(0, (2 * RADIUS) ** 2 - forward ** 2)),
        gap = a.d - b.d
      if (Math.abs(gap) >= required - EPS) {
        continue
      }
      const sign = Math.abs(gap) > EPS ? Math.sign(gap) : (race.seed + i + j) % 2 ? 1 : -1,
        separation = (required - Math.abs(gap)) / 2
      a.d += sign * separation
      b.d -= sign * separation
      const key = i + ':' + j,
        last = race.cooldowns.get(key) ?? -99
      if (now - last >= 0.25 && now - a.landedAt >= 0.25 && now - b.landedAt >= 0.25) {
        a.vd = clamp(a.vd + 0.9 * sign, -LATERAL, LATERAL)
        b.vd = clamp(b.vd - 0.9 * sign, -LATERAL, LATERAL)
        race.cooldowns.set(key, now)
        trace(race, {
          type: 'bump',
          id: i,
          other: j,
          impulse: 0.9,
          time: now,
        })
      }
    }
  }
}

export function rankOf(race, id = 0) {
  const r = race.racers[id]
  if (null !== r.finishedAt) {
    return 1 + race.racers.filter((o) => null !== o.finishedAt && o.finishedAt < r.finishedAt - 1e-6).length
  }
  const s = 'air' === r.status ? r.sTakeoff : r.s
  return (
    1 +
    race.racers.filter(
      (o) =>
        o !== r &&
        (null !== o.finishedAt ||
          (!['fallen', 'dnf'].includes(o.status) && ('air' === o.status ? o.sTakeoff : o.s) > s + EPS)),
    ).length
  )
}

export function stepRace(race, dt, human = !1) {
  race.events = []
  if ('ready' === race.phase || ['won', 'finished', 'lost'].includes(race.phase)) {
    return
  }
  if ('countdown' === race.phase) {
    race.countdown = Math.max(0, race.countdown - dt)
    if (race.countdown <= EPS) {
      race.phase = 'racing'
      trace(race, {
        type: 'go',
        id: 0,
      })
    }
    return
  }
  const oldScore = race.score
  collisions(race)
  const time = race.elapsed
  for (const r of race.racers) {
    'track' === r.status ? onTrack(race, r, dt, time) : 'air' === r.status && airborne(race, r, dt, time)
  }
  race.elapsed += dt
  if (null !== race.firstFinish && race.elapsed >= race.firstFinish + 35) {
    for (const r of race.racers) {
      if (!['finished', 'fallen', 'dnf'].includes(r.status)) {
        r.status = 'dnf'
        r.alive = !1
        trace(race, {
          type: 'dnf',
          id: r.id,
          time: race.elapsed,
        })
      }
    }
  }
  const p = race.racers[0],
    progress = 'air' === p.status ? p.sTakeoff : p.s
  race.score = Math.max(
    race.score,
    Math.floor(1000 * clamp((progress - 10) / (race.track.length - 10), 0, 1)) +
      ('finished' === p.status ? 100 : 0),
  )
  human && (race.humanPoints += Math.max(0, race.score - oldScore))
  if ('finished' === p.status) {
    p.finishRank = rankOf(race)
    race.phase = p.finishRank <= 3 ? 'won' : 'finished'
    race.result = 'finish'
    race.finishedBy = human ? 'human' : 'ai'
  } else if ('fallen' === p.status || 'dnf' === p.status) {
    race.phase = 'lost'
    race.result = p.status
    race.finishedBy = human ? 'human' : 'ai'
  }
}

export function newSave() {
  return {
    version: 1,
    wallet: 0,
    skin: 0,
    owned: [0],
    unlocked: 1,
    entry: 1,
    records: {},
    best: 0,
    settled: [],
    settings: {
      music: 0.65,
      sound: 0.85,
      reduced: !1,
      sensitivity: 1,
    },
  }
}

export function readSave(value) {
  const s = newSave()
  try {
    const x = 'string' === typeof value ? JSON.parse(value) : value
    if (!x || 1 !== x.version) {
      return s
    }
    for (const k of ['wallet', 'best']) {
      Number.isFinite(x[k]) && (s[k] = clamp(Math.floor(x[k]), 0, 1e9))
    }
    s.owned = [
      ...new Set([
        0,
        ...(Array.isArray(x.owned) ? x.owned.filter((n) => Number.isInteger(n) && n >= 0 && n < 6) : []),
      ]),
    ]
    s.skin = s.owned.includes(x.skin) ? x.skin : 0
    s.unlocked = clamp(Number.isFinite(x.unlocked) ? Math.floor(x.unlocked) : 1, 1, 12)
    s.entry = clamp(Number.isFinite(x.entry) ? Math.floor(x.entry) : 1, 1, s.unlocked)
    if (x.records && 'object' === typeof x.records) {
      for (let i = 1; i <= 12; i++) {
        const r = x.records[i]
        r &&
          Number.isInteger(r.rank) &&
          r.rank >= 1 &&
          r.rank <= 7 &&
          Number.isFinite(r.time) &&
          r.time > 0 &&
          r.time < 600 &&
          (s.records[i] = {
            rank: r.rank,
            time: r.time,
            shortcuts: Array.isArray(r.shortcuts)
              ? r.shortcuts.filter((id) => makeTrack(i).shortcuts.some((q) => q.id === id))
              : [],
          })
      }
    }
    s.settled = Array.isArray(x.settled) ? x.settled.filter((v) => 'string' === typeof v).slice(-100) : []
    for (const k of ['music', 'sound']) {
      Number.isFinite(x.settings?.[k]) && (s.settings[k] = clamp(x.settings[k], 0, 1))
    }
    Number.isFinite(x.settings?.sensitivity) && (s.settings.sensitivity = clamp(x.settings.sensitivity, 0.7, 1.3))
    s.settings.reduced = !!x.settings?.reduced
  } catch {}
  return s
}

export function takeControls(race) {
  if (!race.playerStarted) {
    race.playerStarted = !0
    race.demoPoints = race.humanPoints
  }
}

export function personalPoints(race) {
  return race?.playerStarted ? Math.max(0, race.humanPoints - race.demoPoints) : 0
}

export function completeDelivery(race) {
  if ('human' === race.finishedBy) {
    race.playerStarted || (race.finishedBy = 'ai')
    race.humanPoints = personalPoints(race)
    race.demoPoints = 0
    race.racers[0].shortcuts = [...new Set(race.playerCuts || [])]
  }
}

export function settle(save, race) {
  if ('human' !== race.finishedBy || !race.id || save.settled.includes(race.id)) {
    return 0
  }
  save.settled.push(race.id)
  save.settled = save.settled.slice(-100)
  save.best = Math.max(save.best, race.humanPoints)
  const p = race.racers[0]
  if ('finished' !== p.status) {
    return 0
  }
  const index = race.track.index,
    rank = rankOf(race),
    old = save.records[index],
    reward = 10 + (rank <= 3 ? 10 : 0) + (1 === rank ? 5 : 0) + (old ? 0 : 20)
  save.records[index] = {
    rank: Math.min(old?.rank ?? 7, rank),
    time: Math.min(old?.time ?? 1 / 0, p.finishedAt),
    shortcuts: [...new Set([...(old?.shortcuts || []), ...p.shortcuts])],
  }
  save.wallet += reward
  rank <= 3 && (save.unlocked = Math.min(12, Math.max(save.unlocked, index + 1)))
  return reward
}

export function equip(save, skin) {
  if (!Number.isInteger(skin) || skin < 0 || skin >= 6) {
    return !1
  }
  if (!save.owned.includes(skin)) {
    if (save.wallet < PRICES[skin]) {
      return !1
    }
    save.wallet -= PRICES[skin]
    save.owned.push(skin)
  }
  save.skin = skin
  return !0
}
