// Compatibility with saves from the original 20-room campaign. The new map
// has its own key. Never copy an old room ID or HP into a new encounter.
// Keep only the main-run fields restored by the pause menu. Inventory stays live.
export function checkpoint(save, pending) {
  const hunting = save.branch != null
  const lv = hunting ? save.prev : save.lv
  if (!Number.isInteger(lv) || lv <= 0 || lv >= 20) return pending
  if (pending && (pending.lv > lv || (hunting && pending.lv === lv))) return pending
  const { spell, shape, trig } = save
  // Legacy hunt saves have the old room number, but only the hunter's current HP.
  return { lv, spell, shape, trig, hp: hunting ? null : save.hp }
}

export function startHunt(save, chapter, pending) {
  const main = checkpoint(save, pending)
  if (save.branch == null) save.prev = save.lv
  save.hp = null
  save.branch = chapter
  save.lv = chapter * 4
  return main
}

export function recordMilestone(records, label, embedded, tip) {
  if (records.includes(label)) return
  records.push(label)
  if (!embedded) tip(label)
}
