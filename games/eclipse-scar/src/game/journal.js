// A bounded diary in the existing player save. No requests, accounts, device
const limit = 72
let serial = 0,
  session = ''
const build = typeof BUILD === 'string' ? BUILD : 'source'
const whole = (n, hi = 4294967295) => Number.isSafeInteger(n) && n >= 0 && n <= hi
const letter = /^[a-z][a-z0-9]*$/
const ident = /^[0-9a-z]{6,16}[.][0-9a-z]{1,9}$/
function identity() {
  if (!session)
    session = ('000000000000' + Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(36)).slice(-11)
  return session + '.' + (++serial).toString(36)
}
export function trace(s, name, n = 0) {
  const d = s.save,
    t = d.tracks
  const stamp = {
    id: identity(),
    name,
    build,
    room: s.room.id,
    weapon: d.weapon,
    n,
    at: Math.max(0, Math.round(s.time * 100) / 100),
    run: d.run,
    attempt: d.attempt,
    mode: d.contract + 2,
    seed: d.seed,
    minute: Math.floor(Date.now() / 60000),
  }
  if (name === 'retry') stamp.previous = d.attempt
  if (name === 'start') {
    const retry = t.find(
      (e) => e.name === 'retry' && e.run === d.run && e.room === s.room.id && e.attempt === d.attempt - 1,
    )
    if (retry) stamp.previous = retry.attempt
  }
  if (['exit', 'retry', 'retreat', 'fail', 'reset'].includes(name)) {
    stamp.x = Math.round(s.p.x * 10) / 10
    stamp.z = Math.round(s.p.z * 10) / 10
  }
  t.push(stamp)
  if (t.length > limit) t.splice(0, t.length - limit)
  return stamp
}
export function readDiary(src) {
  if (!Array.isArray(src)) return []
  const out = [],
    seen = new Set()
  for (const q of src.slice(-limit)) {
    if (
      !q ||
      typeof q.name !== 'string' ||
      q.name.length > 30 ||
      !letter.test(q.name) ||
      !whole(q.room, 16) ||
      !q.room
    )
      continue
    const stamp = {
      name: q.name,
      room: q.room,
      weapon: whole(q.weapon, 3) ? q.weapon : 0,
      n: typeof q.n === 'string' ? q.n.slice(0, 28) : Number.isFinite(q.n) ? q.n : 0,
      at: Number.isFinite(q.at) && q.at >= 0 ? q.at : 0,
      run: whole(q.run) ? q.run : 1,
      attempt: whole(q.attempt) ? q.attempt : 0,
    }
    if (typeof q.id === 'string' && ident.test(q.id)) {
      if (seen.has(q.id)) continue
      seen.add(q.id)
      stamp.id = q.id
      if (typeof q.build === 'string') stamp.build = q.build.slice(0, 26)
      for (const k of ['mode', 'seed', 'minute', 'previous']) if (whole(q[k])) stamp[k] = q[k]
      for (const k of ['x', 'z']) if (Number.isFinite(q[k]) && Math.abs(q[k]) <= 32) stamp[k] = q[k]
    }
    out.push(stamp)
  }
  return out
}
