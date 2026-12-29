import { box, carve } from './bearings.js'
// Damage still settles per strike in combat. Batch ONLY adjacent numbers for
// one enemy, preserving a counter or a heal as its own legible event.
export function raise(list, e, t) {
  if (!Number.isFinite(e.amount) || e.amount < 1) return
  const kind = e.source === 'counter' ? 'counter' : e.type
  let prev
  for (let i = list.length - 1; i >= 0; i--) {
    const q = list[i]
    if (q.to === e.to && q.kind === kind && t >= q.t && t - q.t < 0.112) {
      prev = q
      break
    }
  }
  if (prev) {
    const heavy = !!(e.heavy || prev.heavy || prev.amount + e.amount >= 72)
    if (e.amount > prev.peak) {
      prev.source = e.source
      prev.peak = e.amount
    }
    prev.amount += e.amount
    prev.heavy = heavy
    prev.bump = t
    return
  }
  if (list.length >= 24) list.shift()
  const side =
    kind === 'hurt' ? -1 : kind === 'heal' ? 1 : list.filter((p) => p.to === e.to).length % 2 ? -1 : 1
  list.push({ ...e, kind, peak: e.amount, t, bump: t, side })
}
const source = {
  counter: '#ffdf81',
  trap: '#ffaa5d',
  shadow: '#acfbff',
  skill: '#ffedc2',
  relic: '#e7b7ff',
  seal: '#acf6ff',
}
// Try the previous lane first. Numbers float away from their actual hit
// point. Keep the body, reticle, controls, bars and other numbers free.
export function damageNumbers(c, list, clock, project, bounds, blocked, small, motion) {
  let left = 0
  for (const p of list) {
    const big = p.heavy || p.type !== 'hit'
    const life = (clock - p.t) / (big ? 0.82 : 0.69)
    if (life > 1) continue
    list[left++] = p
    const a = project(p, (p.height || 2) * 0.91)
    if (!a.visible || a.x < 0 || a.x > bounds.right + 12 || a.y < 0 || a.y > bounds.bottom + 12) continue
    const kick = motion * Math.max(0, 1 - (clock - p.bump) / 0.108)
    const text = (p.type === 'hurt' ? '−' : p.type === 'heal' ? '+' : '') + Math.round(p.amount)
    const size = Math.round(((big ? 21 : 16) - 2 * small) * (1 + 0.18 * kick))
    c.font = 'bold ' + size + 'px Georgia,serif'
    const hw = c.measureText(text).width * 0.5 + 2.4,
      hh = size * 0.47 + 2
    const reach = small ? 18 : 31
    const x0 = a.x + p.side * (reach + life * 14 * motion),
      y0 = a.y - 17 - (0.35 + 0.65 * motion) * (small ? 29 : 48) * Math.sqrt(life)
    let x,
      y,
      ok = false
    for (let j = -1; j < 14; j++) {
      const lane = j < 0 ? p.lane : j
      if (lane == null || j === p.lane) continue
      const side = lane % 2 ? -1 : 1
      x = lane % 2 ? a.x - p.side * (reach + 8) : x0
      x += p.side * side * (lane > 7 ? reach + 16 : 0)
      y = y0 + [0, -22, 23, -45][(lane >> 1) % 4]
      if (
        x - hw < bounds.left ||
        x + hw > bounds.right ||
        y - hh < bounds.top ||
        y + hh > bounds.bottom ||
        carve(blocked, x, y, hw, hh)
      )
        continue
      blocked.push(box(x, y, hw, hh))
      p.lane = lane
      ok = true
      break
    }
    if (!ok) continue
    c.globalAlpha = Math.min(1, (1 - life) * 3.43)
    c.textAlign = 'center'
    c.lineWidth = big ? 3.15 : 2.6
    c.fillStyle =
      p.type === 'hurt'
        ? '#ff8567'
        : p.type === 'heal'
          ? '#8bffdf'
          : source[p.source] || (big ? '#ffdb89' : '#fff5df')
    c.strokeStyle = '#130c11e8'
    c.strokeText(text, x, y + 0.32 * size)
    c.fillText(text, x, y + 0.32 * size)
  }
  list.length = left
  c.globalAlpha = 1
}
export function gauge(m, value, t, motion) {
  if (!m) return { at: t, remain: value, last: value, hold: t }
  if (value >= m.remain || value > m.last || !motion || m.at > t) {
    m.at = m.hold = t
    m.remain = m.last = value
    return m
  }
  const dt = t - m.at
  if (value < m.last) {
    m.last = value
    m.hold = t + 0.151
  }
  if (m.hold < t) {
    m.remain = Math.max(value, value + (m.remain - value) * Math.exp(-dt * 10.1) - 0.013 * dt)
  }
  m.at = t
  return m
}
