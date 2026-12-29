import { populateTerrace, terraceMotion } from './life.js'

import { random } from './mountains.js'

import { cases } from './cases.js'

export const costs = [0, 450, 1000, 1750, 2550, 3500, ...Array(4).fill([150, 350, 600, 900]).flat()]

export const gates = [0, 4, 12, 28, 48, 72, ...Array(4).fill([1, 5, 15, 30]).flat()]

export const slot = (k) => (k < 6 ? 0 : 1 + Math.floor((k - 6) / 4))

export const clamp = (x, a, b) => Math.max(a, Math.min(x, b))

export const day = () => Math.floor((Date.now() + 28800000) / 86400000)

export const week = () => Math.floor((day() + 3) / 7)

export function tour(w = week()) {
  return [0, 1, 2, 3, 4].map((n) => 1 + 20 * n + ((7 * w + 3 * n) % 20))
}

export function weeklyRoute() {
  const w = week()
  const seed = new Date(86400000 * (7 * w - 3)).toISOString().slice(0, 10)
  return {
    week: w,
    seed,
    list: tour(w),
  }
}

export function levelOptions(save, n, challenge) {
  if (!challenge) {
    return {
      mode: 1,
      replay: !!save.stars[n],
    }
  }
  const w = challenge.week
  return {
    mode: 2,
    replay: !!save.weekly[w] || save.weeklyClears[n] === w,
  }
}

export function fresh() {
  return {
    version: 1,
    coins: 0,
    level: 1,
    open: 1,
    stars: {},
    ranks: Array(6).fill(0),
    bestHeads: {},
    best: {},
    owned: [0],
    kit: [0, -1, -1, -1, -1],
    paid: {},
    prefs: {
      sound: !0,
      friends: !0,
      pan: 100,
      closePan: 85,
      reverse: !1,
    },
    weeklyRulesVersion: 3,
    weekly: {},
    weeklyClears: {},
  }
}

export function migrate(raw) {
  const d = fresh()
  if (!raw || 'object' !== typeof raw || Array.isArray(raw)) {
    return d
  }
  const fields = ['stars', 'best', 'paid', 'prefs', 'bestHeads']
  raw.weeklyRulesVersion === d.weeklyRulesVersion && fields.push('weekly', 'weeklyClears')
  for (const k of fields) {
    raw[k] && 'object' === typeof raw[k] && Object.assign(d[k], raw[k])
  }
  for (let n = 1; n <= cases.length; n++) {
    if (d.paid['stamp' + n]) {
      d.paid['site' + n] = !0
      delete d.paid['stamp' + n]
    }
  }
  for (const k of ['pan', 'closePan']) {
    const v = d.prefs[k]
    d.prefs[k] = Number.isFinite(v) ? clamp(Math.round(v), 25, 200) : 'pan' === k ? 100 : 85
  }
  d.prefs.reverse = !0 === d.prefs.reverse
  d.open = clamp(Math.floor(+raw.open || 1), 1, 100)
  d.level = clamp(Math.floor(+raw.level || 1), 1, d.open)
  d.coins = clamp(Math.floor(+raw.coins || 0), 0, 1e8)
  Array.isArray(raw.owned) &&
    (d.owned = [...new Set([0, ...raw.owned.filter((x) => Number.isInteger(x) && costs[x] > 0)])])
  Array.isArray(raw.kit) &&
    (d.kit = d.kit.map((v, i) => (d.owned.includes(raw.kit[i]) && slot(raw.kit[i]) === i ? raw.kit[i] : v)))
  d.ranks = d.ranks.map((_, i) =>
    Number.isInteger(raw.ranks?.[i]) && d.owned.includes(i) ? clamp(raw.ranks[i], 0, 3) : 0,
  )
  return d
}

export function purchase(save, k) {
  if (!Number.isInteger(k) || null == gates[k] || save.open <= gates[k]) {
    return !1
  }
  if (!save.owned.includes(k)) {
    if (save.coins < costs[k]) {
      return !1
    }
    save.coins -= costs[k]
    save.owned.push(k)
  }
  save.kit[slot(k)] = k
  return !0
}

export const starCount = (v) => Number(!!(1 & v)) + Number(!!(2 & v)) + Number(!!(4 & v))

export function settle(d, q) {
  if (q.paid) {
    return 0
  }
  q.paid = !0
  let { n, slow, miss, hint, par, time, bounty } = q,
    old = d.stars[n] || 0
  const mask = 1 | (slow || miss || hint ? 0 : 2) | (!slow && time <= par ? 4 : 0)
  q.stars = mask
  let pay = old ? 0 : bounty
  pay += 30 * starCount(mask & ~old & 6)
  const once = (key, v) => {
    if (!d.paid[key]) {
      d.paid[key] = !0
      pay += v
    }
  }
  if (!slow) {
    d.best[n] = Math.min(d.best[n] ?? 1e6, time)
    if (d.date !== day()) {
      d.date = day()
      d.count = 0
    }
    if (old && d.count < 10) {
      d.count++
      pay += 20 === d.kit[4] ? 35 : 20
    }
    switch (d.kit[4]) {
      case 18:
        hint || once('help' + n, 20)
        break

      case 19:
        4 & mask && once('rush' + n, 30)
        break

      case 21:
        d.paid['site' + n] = !0
        ;[0, 1, 2, 3].every((i) => d.paid['site' + (4 * q.site - i)]) && once('set' + q.site, 100)
    }
  }
  q.headPay = 0
  if (!slow) {
    const record = d.bestHeads[n] || 0
    q.headPay = 50 * Math.max(0, q.headshots - record)
    if (q.headPay) {
      d.bestHeads[n] = q.headshots
      pay += q.headPay
    }
  }
  d.stars[n] = old | mask
  d.open = Math.max(d.open, Math.min(100, n + 1))
  d.level = Math.min(100, n + 1)
  d.coins += pay
  return pay
}

const twinTypes = ['give', 'take', 'beats', 'bell', 'echo', 'trail', 'swing', 'sign', 'mask', 'link', 'season']

export function mission(n, slow = !1, variant = 0) {
  let [letters, type, seconds, par, pop, bounty, seasons] = cases[n - 1]
  const cast = Array.from(letters, (l) => l.charCodeAt(0) - 65),
    s = (n - 1) % 4
  const m = {
    n,
    type,
    seconds,
    par,
    pop,
    bounty,
    cast,
    seasons,
    site: Math.ceil(n / 4),
    season: s,
    slow,
    step: 0,
    kills: 0,
    headshots: 0,
    fired: 0,
    ammo: 0,
    nextShot: 0,
    miss: 0,
    time: 0,
    t: 0,
    bell: -99,
    hint: !1,
    phaseAt: 0,
    variant,
  }
  m.ring = ['bell', 'echo', 'intel'].includes(type)
  populate(m)
  return m
}

export function populate(q) {
  const r = random(114477 + 353 * q.n + 197 * q.step + 129 * q.variant)
  const k = (q.kind = q.cast[q.step])
  const arr = []
  for (let i = 0; i < q.pop; i++) {
    let kind = 0 === i || (1 === i && q.n > 1) ? k : Math.floor(16 * r())
    ;(i >= 2 || (1 === i && 1 === q.n)) && (kind === k || (0 === kind && q.n < 5)) && (kind = 12 + (i % 4))
    arr.push({
      id: i,
      crew: 0 === i || (1 === i && q.n > 1),
      kind,
      tone: (i < 2 ? q.n : i + q.n) % 4,
      idx: i + q.n,
      decoy: 1 === i && q.n > 1 && !twinTypes.includes(q.type),
      seed: 6.28 * r(),
    })
  }
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  if (1 === q.n) {
    const j = arr.findIndex((a) => !a.id)
    ;[arr[3], arr[j]] = [arr[j], arr[3]]
  }
  const slot = {
    16: 6,
    17: 0,
    20: 8,
    33: 0,
    42: 9,
    67: 11,
    88: 14,
  }[q.n]
  if (null != slot && 0 === q.variant) {
    const j = arr.findIndex((a) => 0 === a.id)
    ;[arr[slot], arr[j]] = [arr[j], arr[slot]]
  }
  if (['take', 'give'].includes(q.type)) {
    let ai = arr.findIndex((a) => !a.id),
      bi = arr.findIndex((a) => 1 === a.id)
    const j = ai % 2 ? ai - 1 : Math.min(ai + 1, arr.length - 1)
    j !== ai && ([arr[bi], arr[j]] = [arr[j], arr[bi]])
  }
  q.hp = q.maxHp = q.n >= 21 && (q.n % 5 === 0 || q.n >= 91) && !q.variant ? 150 : 90
  q.actors = arr
  populateTerrace(q)
  q.phaseAt = q.t
  q.bell = -99
}

export const required = (q) => Number(q.seasons[q.step])

export const rightSeason = (q) => 'shift' === q.type || q.season === required(q)

export function ready(q) {
  return (
    !!rightSeason(q) &&
    !(q.ring && q.bell < 0) &&
    !('mask' === q.type && (q.t - q.phaseAt) % 5.6 < 2.65) &&
    !(q.ring && q.t - q.bell < ('echo' === q.type ? 1.8 : 0.85)) &&
    q.t - q.phaseAt >=
      ({
        give: 2.45,
        take: 2.45,
        mask: 2.8,
        beats: 1.8,
        link: 0.8,
        season: 0.7,
        trail: 0.6,
      }[q.type] || 0)
  )
}

export function walkingGrid(pop, A) {
  const rows = pop <= 6 ? 2 : pop <= 15 ? 3 : 4
  const ratio = A.h / A.w,
    cols = ratio < 0.84 ? Math.ceil(pop / 2) : Math.ceil(pop / rows)
  const lines = Math.ceil(pop / cols),
    cell = A.w / cols
  const span = A.h * (ratio < 0.83 ? 0.255 : 2 === lines ? 0.21 : A.h < 600 ? 0.276 : 0.3)
  const size = Math.min(cell * (pop < 9 ? 0.72 : 0.97), (span / (lines - 1)) * 1.11, 0.16 * A.h)
  const first = A.h * (ratio < 0.83 ? 0.444 : 2 === lines ? 0.44 : 0.427)
  const stride = span / (lines - 1)
  return {
    cell,
    cols,
    size,
    first,
    stride,
    lines,
  }
}

export function courtyard(pop, A) {
  const { first, stride, size, lines } = walkingGrid(pop, A)
  const start = (first + 0.52 * size * 0.91) / A.h - 0.38
  const step = (stride + 0.52 * size * 0.044) / A.h
  const half = Math.min(0.42 * step, 0.009 + (0.236 * size) / A.h)
  return {
    start,
    step,
    half,
    last: lines - 1,
  }
}

export function arrange(q, A) {
  const { n, actors, type, pop, t, phaseAt } = q
  const { cell, cols, size, first: origin, stride } = walkingGrid(pop, A)
  const beat = t - phaseAt,
    cycle = beat % 5.6,
    ring = t - q.bell
  const wave = (v) => Math.max(0, 1 - 3.35 * Math.abs(v))
  for (let j = 0; j < pop; j++) {
    const a = actors[j],
      row = Math.floor(j / cols),
      count = Math.min(cols, pop - row * cols)
    const slot = j % cols
    const baseX = A.x + A.w / 2 + (slot - (count - 1) / 2) * cell
    const pulse = 0.77 * beat + row + 0.31 * q.n
    const route = (q.site - 1) % 5
    const baseY = A.y + origin + stride * row
    const amplitude = 'mask' === type ? 0.21 : pop > 15 ? 0.156 : 0.177
    const routeTime = 1.02 * beat + a.seed
    const swing = Math.sin(routeTime + 0.136 * Math.sin(2 * routeTime))
    a.size = size * (0.91 + 0.044 * row)
    a.x = baseX + Math.min(0.43 * size, cell * amplitude) * swing
    ;(q.site % 5 !== 3 && 11 !== q.site && 9 !== q.site) || (a.x += 0.086 * cell * Math.sin(beat + row))
    a.y = baseY + 0.096 * size * Math.cos(1.7 * beat + a.seed) + 0.065 * size * Math.sin(1.25 * slot + n)
    0 === route && (a.y += Math.sin(pulse) * size * 0.06)
    1 === route && (a.x += Math.cos(0.5 * pulse) * cell * 0.072)
    2 === route && (a.y += Math.sin(1.7 * pulse + slot) * size * 0.061)
    3 === route && (a.y += Math.sin(pulse + slot) * size * 0.1)
    4 === route && (a.x += 0.105 * (A.x + A.w / 2 - baseX) * (0.5 + 0.5 * Math.cos(pulse)))
    a.x = clamp(a.x, A.x + 0.36 * size, A.x + A.w - 0.36 * size)
    a.move = Math.abs(Math.cos(routeTime))
    a.act = Math.max(0, Math.sin(3 * beat + a.seed))
    a.flower = 0 === q.kind && n >= 40 && 0 === a.id
    a.token = 0
    a.mask = null
    a.mark = ''
    a.passing = 0
    a.cue = !1
    a.ripple = 0
    a.mirror = !1
    a.foot = !1
    a.activity &&
      'rest' !== a.activity &&
      terraceMotion(
        a,
        baseX,
        baseY,
        slot,
        count,
        cell,
        beat,
        row * cols + count < pop && !(actors[j - cols]?.id <= 1) ? clamp(3 * (1.27 - stride / a.size), 0, 1) : 0,
      )
    if (a.id > 1) {
      continue
    }
    const first = 0 === a.id
    switch (type) {
      case 'wind':
        a.act = Math.max(0, Math.sin(1.37 * (t + 1)))
        break

      case 'mirror':
        a.mirror = !first
        break

      case 'swing':
        if (first) {
          a.x += Math.sin(3 * t) * Math.min(0.09 * cell, 0.11 * size)
        } else {
          a.x = baseX
          a.y = baseY
          a.act = 0
          a.move = 0
        }
        break

      case 'sign':
        a.mark = ['◆', '✦', '☾', '▲'][(n + Number(!first)) % 4]
        break

      case 'beats':
      case 'bell':
      case 'echo': {
        const p = ('beats' === type ? beat : ring) % 3.8
        const early = 'echo' === type ? 0.55 : 0.66
        const late = 'echo' === type ? 1.86 : 1.62
        a.act =
          q.ring && q.bell < 0
            ? 0
            : 'echo' === type
              ? wave(p - (first ? late : early))
              : wave(p - early) + (first ? wave(p - late) : 0)
        a.cue = !0
        a.ripple = a.act
        ;(!q.ring || q.bell >= 0) &&
          p >= late &&
          p < 3.55 &&
          (a.mark = 'echo' === type ? (first ? 'Ⅱ' : 'Ⅰ') : first ? '••' : '•')
        break
      }

      case 'link':
      case 'season':
        a.token = first ? 2 : 1
        break

      case 'trail':
        a.foot = first
        break

      case 'mask':
        cycle < 2.65 ? first || (a.mask = '#223147') : (a.mask = first ? '#223147' : null)
        a.mark = cycle >= 2.65 ? '↔' : ''
        break

      case 'shift':
        a.mark = first ? '✧' : ''
    }
  }
  if ('give' === type || 'take' === type) {
    const source = actors.find((a) => a.id === ('give' === type ? 0 : 1)),
      dest = actors.find((a) => a.id === ('give' === type ? 1 : 0))
    const f = clamp((cycle - 1.36) / 1.04, 0, 1)
    q.pass = {
      x: source.x + (dest.x - source.x) * f,
      y: source.y + (dest.y - source.y) * f - size * (0.785 + 0.31 * Math.sin(f * Math.PI)),
      r: 0.123 * size,
    }
    const side = Math.sign(dest.x - source.x)
    source.passing = side * Math.max(0, 1 - 1.55 * Math.abs(cycle - 1.36))
    dest.passing = -side * Math.max(0, 1 - 1.55 * Math.abs(cycle - 2.4))
    source.act = 1 - f
    dest.act = f
  } else {
    q.pass = null
  }
}
