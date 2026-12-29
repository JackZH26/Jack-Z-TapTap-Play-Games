// The renderer, the gesture recognizer, and the keyboard all share these coordinates.
// Keep them in viewport fractions, including during entry and changes of aspect.
export const ease = (x) => {
  const t = Math.max(0, Math.min(1, x))
  return t * t * (3 - 2 * t)
}
export const clockScene = (d) => d.c === 2 && d.clockAt != null
export const choir = (d) => d.c === 3 && d.fish >= 0 && (d.notes || 0) < 3
export const guideStar = (d) => d.c === 4 && ((d.lights || 0) < 2 || d.st - d.litAt < 0.62)
export const interlude = (d) => clockScene(d) || choir(d) || guideStar(d)
export const mirrorP = (d) => (d.mirror ? { x: 0.57, y: 0.71 } : { x: 0.37, y: 0.56 })
export function alarm(d, ar) {
  const size = Math.min(ar * 0.926, 1.18)
  const start = d.st - d.clockAt,
    beats = d.beats || 0
  const catchUp = 1 - ease(start / 0.74)
  const x = 0.482 - 0.99 * catchUp + 1.3 * ease(d.transition * 2.2)
  const y = 0.51 + 0.012 * Math.sin(start * 2.13) - 0.15 * ease(d.transition * 2.3)
  const angle = (start - 0.8) * (2.23 + 0.22 * (d.tide || 0)) - 0.88
  const goal = beats === 0 ? 0 : Math.PI
  const spread = 0.76 + Math.min(1, (d.offbeat || 0) * 0.22)
  const delta = Math.abs(Math.atan2(Math.sin(angle - goal), Math.cos(angle - goal)))
  return {
    x,
    y,
    size,
    angle,
    goal,
    spread,
    ready: start > 0.72,
    hit: delta <= spread,
    face: { x: x + ((455 / 1390) * size) / ar, y: y + (61 / 1390) * size },
    radius: size * 0.085,
  }
}
export function singer(d, ar) {
  const u = d.st - (d.caughtAt || 0),
    k = 1 - ease(u / 0.88),
    left = d.fish % 2 === 1
  const f = ease(d.transition * 2.8),
    size = Math.min(0.598, ar * 0.78)
  const x = 0.5 + (left ? -1 : 1) * (Math.min(0.28, 0.213 + 0.065 * ar) + 0.62 * k + 0.57 * f)
  return { x, y: 0.501 + 0.016 * Math.sin(u * 2.7), size, left }
}
export function song(d) {
  const reverse = d.fish >= 2 !== (d.tide === 1)
  const source = [
    [0.198, 0.296],
    [0.31, 0.686],
    [0.521, 0.253],
  ]
  if (reverse) source.forEach((p) => (p[1] = 0.964 - p[1]))
  if (d.tide === 2) source.unshift(source.pop())
  return source.map(([x, y]) => ({ x: d.fish % 2 ? 1 - x : x, y }))
}
export function firefly(d, ar) {
  const count = d.lights || 0,
    side = (d.path === 1) !== (d.tide === 1) ? 1 : -1
  const a = 0.5 + 0.26 * side,
    b = 0.5 - 0.26 * side
  const n = count ? ease((d.st - d.litAt) / 0.76) : ease(d.st / 0.88)
  const base = count === 0 ? 0.5 : count === 1 ? a : b
  const destination = count === 0 ? a : count === 1 ? b : a
  const x = base + (destination - base) * n
  const y0 = count === 0 ? 0.48 : count === 1 ? 0.371 : 0.56
  const y1 = count === 0 ? 0.371 : count === 1 ? 0.56 : 0.284
  const y = y0 + (y1 - y0) * n - 0.156 * Math.sin(Math.PI * n) + 0.016 * Math.sin(d.st * 3.24)
  const size =
    Math.min(0.365, 0.462 * ar) *
    (count === 0 ? 0.16 + 0.84 * n : count === 1 ? 1 : 1 - 0.52 * n) *
    (1 - ease(d.transition * 3))
  return { x, y, size, focus: { x, y: y - 0.144 * size }, atRest: n > 0.89 }
}
export function interactionPoint(d, ar) {
  if (clockScene(d)) return alarm(d, ar).face
  if (choir(d)) return song(d)[d.notes || 0]
  if (guideStar(d)) return firefly(d, ar).focus
  return mirrorP(d)
}
export function friends(d) {
  return [d.beats === 2 && !d.offbeat, d.notes === 3 && d.chain, d.tuned && d.precise]
}
