const pick = (n) => Math.floor(Math.random() * n)
export function issue(q) {
  const i = q.index
  q.bug = i
    ? {
        tip: pick(2),
        pin: pick(2),
        spots: 1 + pick(3),
        color: pick(4),
      }
    : {
        tip: 0,
        pin: 0,
        spots: 2,
        color: 0,
      }
  q.diff = i && (1 === i || pick(2)) ? pick(3) : -1
  q.pass = {
    ...q.bug,
  }
  0 === q.diff && (q.pass.tip ^= 1)
  1 === q.diff && (q.pass.pin ^= 1)
  2 === q.diff && (q.pass.spots = 1 + ((q.bug.spots + pick(2)) % 3))
  q.time = q.limit = i < 6 ? 6 : i < 12 ? 3.7 : 2.35
  q.wait = 1.45 + 0.45 * Math.random()
  q.enter = i ? 1 : 0
}
export function fresh() {
  const q = {
    index: 0,
    lives: 3,
    score: 0,
    personal: 0,
    chain: 0,
    streak: 0,
    denied: 0,
    over: !1,
    fx: null,
  }
  issue(q)
  return q
}
export function decide(q, dir, human, medals) {
  const ok = dir === (q.diff < 0 ? 1 : -1)
  let points = 0,
    bonus = 0
  if (ok) {
    q.chain = Math.max(q.chain, ++q.streak)
    bonus = human && q.index ? Math.floor((40 * q.time) / q.limit) : 0
    points = 100 + 20 * Math.min(5, q.streak - 1) + bonus
    q.score += points
    if (human) {
      q.speed = (q.speed || 0) + bonus
      q.personal += points
      if (dir < 0) {
        q.denied++
      }
      18 === q.streak && void 0
    }
  } else {
    q.lives--
    q.streak = 0
  }
  const span = ok ? 0.54 : 1.38
  q.fx = {
    dir: dir || -1,
    span,
    left: span,
    points,
    bonus,
    timeout: 0 === dir,
    ok,
  }
  q.over = 0 === q.lives || 17 === q.index
}

