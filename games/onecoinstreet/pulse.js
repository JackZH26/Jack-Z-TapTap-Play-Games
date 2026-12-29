export const games = ['心跳巡游', '每日同街', '无尽夜场', '巨物周赛']
export const boards = ['pulse', 'daily', 'loop', 'giant']
export const labels = {
  F: '拳馆',
  B: '篮筐',
  V: '火山',
  T: '松树',
  C: '巴士',
  D: '耳机',
}
export const acts = ['初次心跳', '飞车早班', '小心尖刺', '失重街区', '吞城巨兽']
export const album = [
  ['破板灌篮', '拳馆接篮筐'],
  ['开往月球', '巴士接耳机'],
  ['爆米花山', '松树接火山'],
  ['琴键救星', '币落到琴键时救回'],
  ['天外来币', '连续两次正中'],
  ['一口吞街', '带着加倍分回家'],
  ['巨型唱片', '一条街打全六台'],
  ['纸片嘉年华', '五街完演或击败周赛巨物'],
  ['夜班司机', '同街搭快车三次'],
  ['满月留声', '失重街连续正中五次'],
  ['一币不落', '巡游五街全翻倍且不掉币'],
  ['天亮再走', '无尽夜场收下第八街'],
  ['七日心动', '完成七个不同日期的每日街'],
  ['巨兽图鉴', '击败四种周赛巨兽'],
]
export function calendar(mode, now = Date.now()) {
  let day = Math.floor((now + 28800000) / 86400000)
  3 === mode && (day -= (day + 3) % 7)
  return new Date(86400000 * day).toISOString().slice(0, 10)
}
export const season = (date) => ((Math.floor(Date.parse(date) / 604800000) % 4) + 4) % 4
function rand(p, n) {
  p.rng = (Math.imul(1664525, p.rng) + 1013904223) >>> 0
  return Math.floor((p.rng / 4294967296) * n)
}
export function newPulse(mode = 0, seed = Date.now() >>> 0, date = calendar(mode)) {
  ;(1 !== mode && 3 !== mode) || (seed = Date.parse(date) / 86400000)
  const p = {
    mode,
    seed,
    date,
    rng: seed,
    stage: 1,
    score: 0,
    left: 2,
    perfect: 0,
    streak: 0,
    peak: 0,
    marks: [],
    tape: [],
    tick: 0,
    hits: 0,
    doubles: 0,
    saves: 0,
    misses: 0,
    badTaps: 0,
  }
  nextStreet(p)
  return p
}
function phase(p, status) {
  p.status = status
  p.age = 0
  p.lock = 0
}
function nextStreet(p) {
  const week = season(p.date),
    boss = 3 === p.mode
  p.rule = boss ? [1, 2, 3, 4][week] : Math.min(p.stage - 1, 4)
  p.need = boss ? 5 : 1 === p.stage ? 3 : p.stage < 4 ? 4 : 5
  p.pot = p.chain = 0
  p.boarded = -1
  p.rides = 0
  p.localStreak = 0
  p.bet = !1
  p.used = ''
  p.prev = ''
  p.last = ''
  p.trail = []
  p.tempo = Math.min(26, 4 * (p.stage - 1) + (boss ? 10 : 0))
  const keys = ['F', 'B', 'T', 'V', 'C', 'D']
  for (let n = keys.length - 1; n > 0; n--) {
    const j = rand(p, n + 1)
    ;[keys[n], keys[j]] = [keys[j], keys[n]]
  }
  p.ports = {}
  ;[
    [76, 281],
    [314, 277],
    [75, 460],
    [309, 459],
    [194, 367],
    [196, 221],
  ].forEach(([x, y], i) => {
    p.ports[keys[i]] = [x + rand(p, 23) - 11, y + rand(p, 25) - 12]
  })
  p.target = 1 === p.stage && 0 === p.mode ? 'F' : keys[rand(p, 6)]
  p.x = 195
  p.y = 564
  p.show = ''
  p.flash = 0
  p.special = 0
  p.fx = null
  p.angry = !1
  phase(p, 'ready')
}
export function pointKey(p, x, y) {
  return Object.keys(p.ports).find((k) => Math.hypot(x - p.ports[k][0], y - p.ports[k][1]) < 54)
}
function fly(p, k) {
  p.target = k
  p.from = [p.x, p.y]
  p.trail = []
  p.duration = 91 - p.tempo - (p.bet ? 14 : 0) + (3 === p.rule ? 18 : 0) + (p.slow ? 15 : 0)
  p.slow = !1
  p.spike = (2 === p.rule || 4 === p.rule) && p.chain % 2 === 1
  p.taxi = (1 === p.rule || 4 === p.rule) && !p.spike && p.boarded !== p.chain
  p.rushed = !1
  p.fumbles = 0
  p.window = Math.max(14, 29 - Math.floor(p.tempo / 2) - (p.bet ? 7 : 0))
  p.apex = Math.min(111, Math.min(p.y, p.ports[k][1]) - 100)
  3 === p.rule && (p.apex *= 0.45)
  phase(p, 'flying')
}
export function timing(p) {
  if ('fall' === p.status) {
    return p.y < 493 ? 'wait' : p.y > 587 ? 'late' : 'save'
  }
  if ('flying' !== p.status) {
    return ''
  }
  const diff = p.age - p.duration
  return p.spike && diff < -p.window
    ? diff > -p.window - 32
      ? 'spike'
      : 'wait'
    : p.taxi && !p.rushed && p.age >= 14 && p.age < Math.min(40, p.duration - p.window - 3)
      ? 'taxi'
      : diff < -p.window
        ? 'wait'
        : Math.abs(diff) <= Math.round(0.39 * p.window)
          ? 'perfect'
          : diff < 0
            ? 'early'
            : 'late'
}
export function position(p, t) {
  const [x, y] = p.from,
    [X, Y] = p.ports[p.target]
  const f = t < 0.7 ? t : 0.7 + 0.3 * (1 - Math.pow(1 - (t - 0.7) / 0.3, 2))
  return [
    x +
      (X - x) * f +
      (3 === p.rule ? 49 * Math.sin(2 * Math.PI * f) : 0) +
      (1 === p.rule || 4 === p.rule ? 55 * Math.sin(Math.PI * f) * (X < 195 ? 1 : -1) : 0),
    y + (Y - y) * f - 4 * p.apex * f * (1 - f),
  ]
}
function stamp(p, i) {
  p.marks.includes(i) || p.marks.push(i)
}
function hit(p, type, name, bonus = 0) {
  p.fx = {
    key: p.target,
    x: p.x,
    y: p.y,
    type,
    name,
    bonus,
    tick: p.tick,
  }
}
function drop(p, reason) {
  p.streak = p.localStreak = 0
  p.lostWhy = reason
  p.special = 0
  hit(p, 'oops', reason)
  p.from = [p.x, Math.min(p.y, 459)]
  p.trail = []
  phase(p, 'fall')
}
function miss(p) {
  p.misses++
  p.streak = 0
  if (!p.bet && p.left) {
    p.left--
    p.x = 195
    p.y = 564
    p.trail = []
    p.show = ''
    p.special = 0
    p.fx = null
    phase(p, 'ready')
  } else {
    p.lost = p.pot
    p.pot = 0
    phase(p, 'lost')
  }
}
function cash(p) {
  p.payout = p.pot * (p.bet ? 2 : 1)
  p.score += p.payout
  p.pot = 0
  if (p.bet) {
    stamp(p, 5)
    p.doubles++
  }
  const final = 3 === p.mode || (2 !== p.mode && p.stage >= 5)
  final && stamp(p, 7)
  0 !== p.mode || 5 !== p.doubles || p.misses || stamp(p, 10)
  2 === p.mode && 8 === p.stage && stamp(p, 11)
  phase(p, final ? 'won' : 'bank')
}
function strike(p, t, key) {
  p.chain++
  p.hits++
  p.flash = 0
  const perfect = 'perfect' === t,
    k = p.target,
    duo = p.prev + k
  p.streak = perfect ? p.streak + 1 : 0
  p.peak = Math.max(p.peak, p.streak)
  perfect && p.perfect++
  p.localStreak = perfect ? p.localStreak + 1 : 0
  3 === p.rule && p.localStreak >= 5 && stamp(p, 9)
  const trick = ['FB', 'CD', 'TV'].indexOf(duo)
  const fresh = !p.used.includes(k)
  fresh && (p.used += k)
  const all = fresh && 6 === p.used.length
  all && stamp(p, 6)
  trick >= 0 && stamp(p, trick)
  2 === p.streak && stamp(p, 4)
  const bonus =
    (perfect ? 180 : 100) +
    (fresh ? 40 : 0) +
    20 * Math.min(5, p.streak) +
    (trick >= 0 ? 200 : 0) +
    (all ? 400 : 0)
  p.pot += bonus
  p.x = p.ports[k][0]
  p.y = p.ports[k][1]
  const event = all ? 'vinyl' : trick >= 0 ? ['dunk', 'orbit', 'corn'][trick] : 2 === p.streak ? 'ufo' : k
  p.show = event
  p.special = event.length > 1 ? 84 : 50
  hit(
    p,
    t,
    event.length > 1
      ? album[
          {
            dunk: 0,
            orbit: 1,
            corn: 2,
            ufo: 4,
            vinyl: 6,
          }[event]
        ][0]
      : perfect
        ? '正中！'
        : 'early' === t
          ? '早拍'
          : '尾拍',
    bonus,
  )
  p.prev = k
  if (p.chain >= p.need) {
    phase(p, 'finale')
    return
  }
  const dest = Object.keys(p.ports)
    .filter((c) => c !== k)
    .sort((a, b) => p.used.includes(a) - p.used.includes(b))
  const partner = {
    F: 'B',
    C: 'D',
    T: 'V',
  }[k]
  const next = key && key !== k ? key : perfect && partner ? partner : 'late' === t ? dest.at(-1) : dest[0]
  p.slow = 'ufo' === event || 'D' === k || 'T' === k
  p.next = next
  phase(p, 'recoil')
}
export function press(p, key = '') {
  if (!['ready', 'flying', 'fall', 'choice'].includes(p.status) || p.lock) {
    return
  }
  if ('choice' === p.status && !['bank', 'bet'].includes(key)) {
    return
  }
  p.tape.length < 900 ? p.tape.push([p.tick, key]) : (p.overflow = !0)
  if ('choice' === p.status) {
    if ('bank' === key) {
      cash(p)
    } else {
      p.bet = !0
      p.need += 2
      p.show = ''
      p.special = 0
      fly(p, Object.keys(p.ports).find((c) => !p.used.includes(c)) || 'F')
    }
    return 'choice'
  }
  if ('ready' === p.status) {
    fly(p, key || p.target)
    return 'launch'
  }
  const t = timing(p)
  if ('wait' === t) {
    p.badTaps++
    p.lock = 18
    p.flash = 17
    if ('flying' === p.status && ++p.fumbles >= 2) {
      drop(p, '抢拍两次')
      return 'oops'
    }
    return 'wait'
  }
  if ('taxi' === t) {
    3 === ++p.rides && stamp(p, 8)
    p.boarded = p.chain
    p.rushed = !0
    p.from = [p.x, p.y]
    p.age = 0
    p.duration = 42
    p.apex = 34
    p.window = 12
    p.pot += 120
    p.show = ''
    p.special = 0
    hit(p, 'taxi', '末班快车', 120)
    return 'taxi'
  }
  if ('spike' === t) {
    drop(p, '撞到尖刺')
    return 'oops'
  }
  if ('fall' !== p.status) {
    strike(p, t, key)
    return t
  }
  if ('save' === t) {
    stamp(p, 3)
    p.saves++
    p.x = Math.max(80, Math.min(310, p.x))
    p.y = 558
    p.show = 'piano'
    p.special = 58
    hit(p, 'save', '神救场！')
    p.next = key || p.target
    p.slow = !0
    phase(p, 'recoil')
    return 'save'
  }
}
export function tick(p) {
  p.tick++
  p.age++
  p.lock && p.lock--
  p.flash && p.flash--
  p.special && p.special--
  switch (p.status) {
    case 'flying': {
      const t = Math.min(1, p.age / p.duration)
      ;[p.x, p.y] = position(p, t)
      p.age > p.duration && (p.y += 12 * ((p.age - p.duration) / p.window) ** 2)
      if (p.age > p.duration + p.window) {
        drop(p, '错过光圈')
        return 'oops'
      }
      break
    }
    case 'fall': {
      const t = p.age / (3 === p.rule ? 114 : 80)
      p.x = p.from[0] + (195 - p.from[0]) * t
      p.y = p.from[1] + (525 - p.from[1]) * t * t
      if (p.y > 625) {
        miss(p)
        return 'lost'
      }
      break
    }
    case 'recoil':
      p.age >= (p.show.length > 1 ? 39 : 25) && fly(p, p.next)
      break
    case 'finale':
      if (p.age >= 68) {
        p.bet ? cash(p) : phase(p, 'choice')
        return 'choice'
      }
      break
    case 'bank':
      if (p.age >= 79) {
        p.stage++
        nextStreet(p)
        return 'street'
      }
  }
  if (('flying' === p.status || 'fall' === p.status) && p.tick % 2 === 0) {
    p.trail.push([p.x, p.y])
    p.trail.length > 10 && p.trail.shift()
  }
}
export function paradeAwards(p, medals) {
  p.marks.includes(6) && void 0
  0 === p.mode && 'won' === p.status && p.doubles >= 2 && void 0
}
export function collect(p, save) {
  if ('won' === p.status) {
    1 === p.mode && save.days.length < 7 && !save.days.includes(p.date) && save.days.push(p.date)
    3 !== p.mode || save.giants.includes(p.rule) || save.giants.push(p.rule)
    1 === p.mode && 7 === save.days.length && stamp(p, 12)
    3 === p.mode && 4 === save.giants.length && stamp(p, 13)
  }
  save.album = [...new Set([...save.album, ...p.marks])]
}

