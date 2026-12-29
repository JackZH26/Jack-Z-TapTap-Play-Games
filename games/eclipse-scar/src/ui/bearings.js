// Place direction markers in screen space. Score free positions near the
// projected bearing first. A UI rect, the hero, and earlier labels block space.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
export const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
export function box(cx, cy, hw, hh) {
  return { left: cx - hw, right: cx + hw, top: cy - hh, bottom: cy + hh }
}
export function carve(bars, x, y, width, height) {
  const left = x - width,
    right = x + width,
    top = y - height,
    bottom = y + height
  for (const b of bars) if (left < b.right && right > b.left && top < b.bottom && bottom > b.top) return true
  return false
}
export function locate(bounds, bars, origin, theta, w = 23, h = 20) {
  const l = bounds.left + w + 3,
    r = bounds.right - w - 3,
    t = bounds.top + h + 2,
    b = bounds.bottom - h - 2
  const dx = Math.sin(theta),
    dy = -Math.cos(theta)
  const ox = clamp(origin.x, l, r),
    oy = clamp(origin.y, t, b)
  const d = Math.min(
    Math.abs((dx > 0 ? r - ox : l - ox) / (dx || 1e-8)),
    Math.abs((dy > 0 ? b - oy : t - oy) / (dy || 1e-8)),
  )
  const tx = ox + dx * d,
    ty = oy + dy * d
  let best = null,
    score = Infinity
  if (!carve(bars, tx, ty, w, h)) return { x: tx, y: ty }
  const trial = (x, y) => {
    if (x < l || x > r || y < t || y > b) return
    const pdx = x - ox,
      pdy = y - oy,
      dist2 = pdx * pdx + pdy * pdy
    const off = (x - tx) ** 2 + (y - ty) ** 2
    const cost =
      off + Math.min(36000, d * d * 0.9 + 2600) * (1 - (pdx * dx + pdy * dy) / Math.sqrt(dist2 + 0.001))
    if (cost >= score || carve(bars, x, y, w, h)) return
    score = cost
    best = { x, y }
  }
  const xs = [tx, l, r],
    ys = [ty, t, b]
  for (const o of bars) {
    if (o.left - w - 1 > l) xs.push(o.left - w - 1)
    if (o.right + w + 1 < r) xs.push(o.right + w + 1)
    if (o.top - h - 1 > t) ys.push(o.top - h - 1)
    if (o.bottom + h + 1 < b) ys.push(o.bottom + h + 1)
  }
  for (const x of xs) for (const y of ys) trial(x, y)
  return best
}
