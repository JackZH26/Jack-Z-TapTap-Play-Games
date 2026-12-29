const models = [
  [100, 1, 1.05, 0.28],
  [90, 3, 1.12, 0.26],
  [135, 2, 1.24, 0.42],
  [165, 1, 1.02, 0.38],
  [115, 5, 0.86, 0.18],
  [180, 3, 0.93, 0.32],
]

export const tiers = [100, 250, 450]

export function weapon(save, fixed = !1, k = fixed ? 0 : save.kit[0]) {
  const [power, count, recovery, gap] = models[k]
  const rank = fixed ? 0 : save.ranks[k]
  const slot = fixed ? -1 : save.kit[3]
  return {
    k,
    rank,
    power: power + 20 * rank,
    capacity: count + (16 === slot ? 1 : 0),
    reload: recovery * (1 - 0.1 * rank) * (15 === slot ? 0.75 : 1),
    gap,
    quiet: 14 === save.kit[3],
    misses: 17 === slot ? 3 : 2,
  }
}

export function upgrade(save, k) {
  if (!Number.isInteger(k) || !save.owned.includes(k)) {
    return !1
  }
  const price = tiers[save.ranks[k]]
  if (!price || save.coins < price) {
    return !1
  }
  save.coins -= price
  save.ranks[k]++
  return !0
}

export function hitZone(a, x, y, z) {
  if (null != a.down) {
    return null
  }
  const size = a.size
  if (!size) {
    return null
  }
  const seated = 'cafe' === a.activity
  const hx = a.hx ?? a.x,
    hy = a.hy ?? a.y - size * (seated ? 0.17 : 0.41)
  if (Math.hypot((x - hx) / (0.094 * size), (y - hy) / (0.095 * size)) <= 1) {
    return 'head'
  }
  const dx = Math.abs(x - a.x),
    dy = y - a.y
  const top = hy - a.y + 0.046 * size
  return dy < top || dy > 0.53 * size
    ? null
    : dx <= Math.max(5 / z, size * (seated ? 0.25 : dy > 0.19 * size ? 0.167 : 0.206))
      ? 'body'
      : null
}

export function resolveHit(q, actor, zone, gun) {
  if (!actor || !zone) {
    q.miss++
    return 1 !== q.n && q.miss >= gun.misses ? 'miss' : 'empty'
  }
  if (0 !== actor.id) {
    q.pick = actor
    q.miss++
    return actor.crew ? 'wrong' : 'civilian'
  }
  q.hp = 'head' === zone ? 0 : Math.max(0, q.hp - gun.power)
  if (q.hp) {
    return 'hurt'
  }
  q.kills++
  'head' === zone && q.headshots++
  return 'head' === zone ? 'headshot' : 'kill'
}

export function refill(q, gun) {
  if (q.t < q.nextShot) {
    return !1
  }
  q.ammo || (q.ammo = gun.capacity)
  return !0
}

export function spend(q, gun) {
  if (!refill(q, gun)) {
    return !1
  }
  q.ammo--
  q.fired++
  q.nextShot = q.t + (q.ammo ? gun.gap : gun.reload)
  return !0
}
