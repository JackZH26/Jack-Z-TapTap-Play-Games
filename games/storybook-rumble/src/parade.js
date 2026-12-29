export function scorecard() {
  const marks = Array(9).fill(0)
  let started = !1,
    partial = !1
  function close() {
    started = !1
  }
  return {
    restore: function restore() {
      try {
        const data = JSON.parse(localStorage.getItem('storybook-rumble/solo/v1') || '{}')
        for (let i = 1; i <= 8; i++) {
          const place = data.places?.[i]
          Number.isInteger(place) && place > 0 && place <= 8 && (marks[i] = place)
        }
        return Number(data.best) || 0
      } catch {
        return 0
      }
    },
    begin: function begin(game, inProgress) {
      if (!started) {
        started = !0
        partial = !!inProgress
      }
    },
    finish: function finish(game, best) {
      if (!started || partial) {
        return best
      }
      const player = game.me,
        score = 100 * (9 - player.rank)
      marks[player.id] = Math.min(marks[player.id] || 9, player.rank)
      best = Math.max(best, score)
      close()
      try {
        localStorage.setItem(
          'storybook-rumble/solo/v1',
          JSON.stringify({
            best,
            places: marks,
          }),
        )
      } catch {}
      return best
    },
    close,
    marks,
    get started() {
      return started
    },
  }
}
