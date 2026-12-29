import { COATS, metres, calendar, snapshot, restore, ticketOf, DRAW_LIMIT, finished } from './route.js'

const PROFILE_KEY = 'kitten.express.profile.v2'
export const ACTIVE_KEY = 'kitten.express.active.v2'
export const uid = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('')
export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]
export const MILESTONES = [
  ['初见霓虹', '前进 50 米', (p) => p.best >= 50],
  ['穿针引线', '一局连续擦身 6 次', (p) => p.chain >= 6],
  ['双车穿缝', '一局从两车之间穿过 3 次', (p) => p.twins >= 3],
  ['千钧一发', '一局 5 次在最后半秒滑开并擦身', (p) => p.precise >= 5],
  ['高架夜行', '前进 150 米', (p) => p.best >= 150],
  ['一路向前', '前进 300 米', (p) => p.best >= 300],
  ['十二只猫', '用每种小猫跑过 30 米', (p) => p.records.every((v) => v >= 30)],
  ['苏醒的城', '累计前进 5 公里', (p) => p.total >= 5000],
]
export const storage = {
  volatile: false,
  get(key, fallback = null) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback
    } catch {
      return fallback
    }
  },
  set(key, obj) {
    try {
      if (obj == null) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify(obj))
      return true
    } catch {
      this.volatile = true
      return false
    }
  },
}
export function emptyProfile() {
  return {
    version: 2,
    best: 0,
    chain: 0,
    twins: 0,
    precise: 0,
    total: 0,
    runs: 0,
    cat: -1,
    records: COATS.map(() => 0),
    local: [],
    muted: false,
    week: -1,
    weeklyBest: 0,
    latest: [],
    uploads: [],
    events: [],
    friends: [],
  }
}
export function loadProfile() {
  const raw = storage.get(PROFILE_KEY)
  const p = emptyProfile()
  if (raw?.version === 2) {
    for (const k of Object.keys(p)) {
      const a = raw[k],
        b = p[k]
      if (Array.isArray(b) ? Array.isArray(a) : typeof a === typeof b) p[k] = a
    }
    p.records = COATS.map((_, i) => Math.max(0, Number(p.records[i]) || 0))
    p.local = p.local
      .filter(
        (x) =>
          Number.isInteger(x?.cat) &&
          COATS[x.cat] &&
          Number.isSafeInteger(x.metres) &&
          x.metres >= 0 &&
          Number.isFinite(x.at),
      )
      .slice(0, 50)
    p.uploads = p.uploads.filter((x) => x && typeof x.id === 'string' && Array.isArray(x.inputs))
    p.friends = p.friends.filter((code) => /^[A-Z0-9]{6}$/.test(code)).slice(0, 50)
  } else {
    const old = storage.get('kitten.express.profile.v1')
    if (old?.best >= 0 && Number.isSafeInteger(old.best)) p.best = old.best
    p.muted = Boolean(old?.muted)
  }
  saveProfile(p)
  return p
}
export const saveProfile = (p) => storage.set(PROFILE_KEY, p)
export function saveAttempt(run, meta) {
  return storage.set(ACTIVE_KEY, { v: 2, at: Date.now(), run: snapshot(run), meta })
}
export function resumeAttempt(p) {
  const active = storage.get(ACTIVE_KEY)
  if (!active) return
  try {
    if (
      active.v !== 2 ||
      p.latest.includes(active.meta.id) ||
      !/^[a-f0-9]{32}$/.test(active.meta.id) ||
      !Number.isSafeInteger(active.meta.count)
    )
      throw Error()
    if (active.run.ticket != null && active.run.ticket !== ticketOf(active.meta.id)) throw Error('无效旅程')
    return { run: restore(active.run), meta: active.meta }
  } catch {
    storage.set(ACTIVE_KEY, null)
  }
}
export function newAttempt(previous = '') {
  // Reject the final 96 of 2^32 values to avoid modulo bias.
  let id = uid()
  while (ticketOf(id) >= DRAW_LIMIT) id = uid()
  return { id, at: Date.now(), previous, count: 0, session: uid() }
}
export function commitRun(p, g, meta) {
  const distance = metres(g)
  if (!finished(g) || p.latest.includes(meta.id) || (g.ticket != null && g.ticket !== ticketOf(meta.id)))
    return null
  const before = p.best
  const medals = MILESTONES.map(([, , test]) => test(p))
  p.runs++
  p.best = Math.max(p.best, distance)
  p.chain = Math.max(p.chain, g.topChain)
  p.twins = Math.max(p.twins, g.doublePasses)
  p.precise = Math.max(p.precise, g.precise)
  p.records[g.cat] = Math.max(p.records[g.cat], distance)
  p.cat = g.cat
  p.total += distance
  const now = Date.now(),
    { week } = calendar(now)
  p.weeklyBest = Math.max(p.week === week ? p.weeklyBest : 0, distance)
  p.week = week
  const line = { id: meta.id, cat: g.cat, metres: distance, at: now }
  if (g.ticket != null) line.outcome = g.scene
  p.local.push(line)
  p.local.sort((a, b) => b.metres - a.metres || a.at - b.at)
  const rank = 1 + p.local.filter((v) => v.metres > distance).length
  p.local.length = Math.min(p.local.length, 50)
  p.latest = [meta.id, ...p.latest].slice(0, 64)
  const newMedals = MILESTONES.filter(([, , test], i) => !medals[i] && test(p))
  saveProfile(p)
  storage.set(ACTIVE_KEY, null)
  return {
    id: meta.id,
    distance,
    best: p.best,
    record: distance > before,
    rank: rank > 50 ? null : rank,
    newMedals,
  }
}

export class Board {
  constructor(profile) {
    this.p = profile
    this.online = false
  }
  async read() {
    return {
      scope: 'local',
      list: this.p.local.map((x, i, a) => ({ ...x, rank: a.findIndex((y) => y.metres === x.metres) + 1 })),
    }
  }
}
