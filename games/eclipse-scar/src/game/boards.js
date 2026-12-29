// Combat rules differ by vow, so every ranking and personal target follows that vow.
export const boards = [
  { id: 'valor', version: 4, key: 'scarBestValorV4' },
  { id: 'retaliation', version: 2, key: 'scarRetaliationV2' },
  { id: 'exodus', version: 2, key: 'scarExodusV2' },
  { id: 'feather', version: 2, key: 'scarFeatherV2' },
  { id: 'nightfall', version: 2, key: 'scarNightfallV2' },
]
export const boardFor = (contract) => boards[contract] || boards[0]
export function points(s, win = false) {
  if (!s?.p || s.revisit) return 0
  // Endless waves cannot be farmed for a high score.
  return (
    Math.min(10, s.kills) * 10 +
    Math.min(3, s.triples) * 30 +
    Math.min(3, s.counters) * 60 +
    (win ? 100 + (s.boss ? 350 : 0) + (s.hits === 0 ? 100 : 0) : 0)
  )
}
