// Palette IDs are stable save keys. Schedule order is independent of the gallery.
export const opening = [0, 2, 3, 4, 5, 8]
// Each pair defines a scene and its duration in seconds, counted between blend midpoints.
export const journey = [
  [9, 13],
  [7, 12],
  [6, 15],
  [17, 10],
  [21, 11],
  [16, 14],
  [22, 13],
  [20, 11],
  [15, 12],
  [18, 14],
  [12, 12],
  [19, 10],
  [1, 13],
  [13, 11],
  [14, 10],
  [10, 13],
  [11, 12],
  [23, 14],
  [0, 15],
  [2, 13],
  [3, 11],
  [4, 15],
  [5, 12],
  [8, 14],
]
const cycle = journey.reduce((sum, [, duration]) => sum + duration, 0)
const fast = 5,
  end = opening.length * fast
function blend(a, b, at, delta) {
  const half = at <= end ? 1.1 : 1.9
  const u = Math.min(1, Math.max(0, 0.5 + (0.5 * delta) / half))
  return { a, b, f: u * u * u * (u * (6 * u - 15) + 10), id: delta < 0 ? a : b, at }
}
export function skyProgram(elapsed) {
  const seconds = Math.max(0, elapsed)
  if (seconds < end) {
    const i = Math.min(opening.length, Math.max(1, Math.round(seconds / fast)))
    return blend(opening[i - 1], opening[i] ?? journey[0][0], i * fast, seconds - i * fast)
  }
  const lap = Math.floor((seconds - end) / cycle)
  let start = end + lap * cycle
  for (let i = 0; i < journey.length; i++) {
    const [id, duration] = journey[i],
      next = start + duration
    if (seconds < next) {
      const prior = i ? journey[i - 1][0] : lap ? journey.at(-1)[0] : opening.at(-1)
      if (seconds - start < duration * 0.5) return blend(prior, id, start, seconds - start)
      return blend(id, journey[(i + 1) % journey.length][0], next, seconds - next)
    }
    start = next
  }
}
