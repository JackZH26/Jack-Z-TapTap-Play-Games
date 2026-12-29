export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n))

export const ease = (t) => 1 - (1 - clamp(t)) ** 3

export const stars = (n, steps) => (steps <= n ? 3 : steps <= n + Math.ceil(n / 5) ? 2 : 1)

export const ready = (p, done) => p.needs.every((id) => done.has(id))

export function remaining(level, done) {
  const missing = level.pieces.filter((p) => !done.has(p.id))
  return missing.filter((p) => p.tray === missing[0].tray)
}

export function restore(level, ids) {
  const done = new Set()
  for (const id of ids) {
    const p = remaining(level, done).find((p) => p.id === id)
    if (!p || !ready(p, done)) {
      break
    }
    done.add(id)
  }
  return done
}

export function attempt(open, done, pick, target) {
  if (!pick || !target || !open.includes(pick) || !open.includes(target)) {
    return 'cancel'
  }
  if (pick.name !== target.name) {
    return 'shape'
  }
  if (!ready(target, done)) {
    return 'order'
  }
  done.add(target.id)
  return 'fit'
}

export function hit(open, pick, x, y, unit, preferred) {
  if (!pick) {
    return
  }
  let best,
    cost = 1 / 0
  for (const p of open) {
    const dx = Math.abs(p.x - x),
      dy = Math.abs(p.y - y)
    const wx = Math.max(23 / unit, p.w / 2 + 8 / unit),
      wy = Math.max(23 / unit, p.h / 2 + 8 / unit)
    if (dx > wx || dy > wy) {
      continue
    }
    const match = pick.name === p.name
    const center = Math.hypot(dx / wx, dy / wy)
    const c = center + (match ? 0 : 1.6) + (p === preferred ? -0.11 : 0)
    if (c < cost) {
      cost = c
      best = p
    }
  }
  return best
}

export const duration = (p) => (/螺丝/.test(p.name) ? 0.46 : /盖|壳|框|线|主板/.test(p.name) ? 0.35 : 0.27)
