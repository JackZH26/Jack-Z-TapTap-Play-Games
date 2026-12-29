// Compare the exact same percentage the player sees. Play stores one
// integer per board. The lower digits count down as elapsed time goes up.
const radix = 86400000
export const hundredths = (n, max) => Math.min(10000, Math.max(0, Math.floor((n * 10000) / max)))
export const percent = (n) => (n === 10000 ? '100%' : (n / 100).toFixed(2) + '%')
export function timer(ms, detail = false) {
  const two = (n) => ('0' + n).slice(-2),
    s = Math.floor(ms / 1000)
  return (
    (s >= 3600 ? Math.floor(s / 3600) + ':' : '') +
    two(Math.floor(s / 60) % 60) +
    ':' +
    two(s % 60) +
    '.' +
    String(Math.floor(ms % 1000))
      .padStart(3, '0')
      .slice(0, detail ? 3 : 1)
  )
}
export const raceKey = (progress, ms) =>
  progress * radix + radix - 1 - Math.min(radix - 1, Math.max(0, Math.floor(ms)))
export const fromKey = (n) => ({ progress: Math.floor(n / radix), ms: radix - 1 - (n % radix) })
export const compareRuns = (a, b) => b.progress - a.progress || a.ms - b.ms
export const resultLine = ({ progress, ms }) => percent(progress) + ' · ' + timer(ms, true)

// A sweep can pass multiple thresholds. Award each one at the same actual
// swing count, without counting a restored or revisited building twice.
export const stages = [5, 10, 15, 25, 35, 45, 49]
export function recordStage(save, before, after, hits) {
  let best
  if (hits <= 0 || after <= before) return
  save.splits ??= {}
  for (const stage of stages)
    if (before < stage && after >= stage) {
      if (!save.splits[stage] || hits < save.splits[stage]) {
        save.splits[stage] = hits
        best = stage
      }
    }
  return best
}
