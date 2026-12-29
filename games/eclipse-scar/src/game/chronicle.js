import { recordMilestone } from './progress.js'
import { relics } from './relics.js'

export const feats = [
  ['第一次三影', 'First triple echo'],
  ['无伤彩窗', 'Unscathed in the chapel'],
  ['三件遗珍', 'Three lost treasures'],
  ['黑日终熄', 'The sun returns'],
]
export function commemorate(s, e, embedded, notify) {
  const save = s.save
  const mark = ([cn, en]) => recordMilestone(save.ach, cn, embedded, () => notify(cn, en))
  if (e.type === 'vault' || (e.type === 'release' && e.n === 3)) mark(feats[0])
  if (e.type !== 'victory') return
  if (e.id === 4 && !s.hits) mark(feats[1])
  if (save.found.filter((id) => relics[id]?.q >= 3).length >= 3) mark(feats[2])
  if (e.id === 16) mark(feats[3])
}
