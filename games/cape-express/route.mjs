export const SPAN = 144,
  GAUGE = 3.9,
  LANES = 4,
  CROSSING = 21

export function hash(seed, i, salt = 0) {
  let n = Math.imul(i + 17, 0x45d9f3b) ^ seed ^ Math.imul(salt + 3, 0x27d4eb2d)
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

const phrases = [
  [1, 0, 1, 0, 1, 2, 3, 2],
  [1, 0, 1, 2, 3, 2, 3, 2],
  [1, 0, 1, 2, 3, 2, 1, 0],
  [1, 0, 1, 2, 1, 2, 3, 2],
  [1, 2, 3, 2, 3, 2, 1, 0],
  [1, 2, 3, 2, 1, 0, 1, 0],
  [1, 2, 1, 0, 1, 2, 3, 2],
  [1, 2, 3, 2, 1, 2, 1, 0],
]

function phrase(seed, lap) {
  const side = (seed + lap) & 1
  return phrases[4 * side + Math.floor(4 * hash(seed, lap, 52))]
}

export function nextSeed(previous, entropy) {
  return phrase(previous, 0) === phrase(entropy, 0) ? (1 ^ entropy) >>> 0 : entropy
}

export function entryLane(seed, i) {
  return i < 0 ? 1 : phrase(seed, Math.floor(i / 8))[i % 8]
}

export function section(seed, i) {
  const from = entryLane(seed, i)
  const exit = entryLane(seed, i + 1)
  const next = entryLane(seed, i + 2)
  const prev = entryLane(seed, i - 1)
  const roll = hash(seed, i, 22)
  const quick = i > 1 && exit === prev && i % 2 === 0
  const setup = i > 0 && next === from && i % 2 === 1
  const open = Math.floor(
    i <= 0 ? 13 + 5 * roll : quick ? 7 + 11 * roll : setup ? 50 + 13 * roll : 16 + 32 * roll,
  )
  const width = i <= 0 ? 36 : Math.max(25, 36 - Math.floor(i / 2)) + Math.floor(5 * hash(seed, i, 47))
  const close = open + width
  return {
    i,
    count: 4,
    blocked: from,
    exit,
    dir: exit - from,
    open,
    close,
    barrier: close + 21 + 6,
    train: i > 0 && hash(seed, i, 4) > 0.32,
    station: i > 0 && (i % 4 === 2 || hash(seed, i, 32) > 0.86),
    theme: Math.floor(Math.max(0, i) / 3) % 3,
  }
}

export function gate(q, local) {
  return local < q.open ? 'approach' : local < q.close ? 'open' : 'missed'
}

export function switchAt(q, order) {
  return order.q.i === q.i && null != order.changedAt ? order.changedAt : (q.open + q.close) / 2
}

export function impact(crash, car) {
  const t = Math.max(0, Math.min(1, (crash.elapsed - 0.11 * car) / 0.55))
  const flip = 'miss' !== crash.reason
  const roll = crash.dir * (flip ? 1.91 : 0.26) * blend(t)
  return {
    roll,
    yaw: crash.dir * Math.sin(2.25 * t) * (flip ? 0.36 : 0.22),
    lift: (flip ? 1.8 : 0.9) * Math.sin(t * Math.PI) + (flip ? 1.28 : 0.1) * blend(t),
    shove: crash.dir * (flip ? 2.5 : 0.72) * blend(t),
  }
}

export function center(seed, s) {
  const p = (seed % 997) * 0.01
  const block = Math.floor(s / 216),
    u = blend(s / 216 - block)
  const bend = hash(seed, block, 51) * (1 - u) + hash(seed, block + 1, 51) * u
  return 13 * Math.sin(s / 116 + p) + 6 * Math.sin(s / 73 + 0.7 * p) + 31 * (bend - 0.5)
}

export function blend(u) {
  u = Math.max(0, Math.min(1, u))
  return u * u * (3 - 2 * u)
}

export function railX(seed, s, lane) {
  return center(seed, s) + 3.9 * (lane - 1)
}

export function pathLane(history, s) {
  for (let j = history.length - 1; j >= 0; j--) {
    const h = history[j]
    if (s >= h.s) {
      return h.from + (h.to - h.from) * blend((s - h.s) / (h.span || 21))
    }
  }
  return history[0].from
}
