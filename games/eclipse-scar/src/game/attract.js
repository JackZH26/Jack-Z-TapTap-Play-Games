import { fresh, swapWeapon } from './arsenal.js'

// Both previews run the same combat simulation as a human. The active
// save, rewards and networked sessions belong exclusively to the player.
export const armoryDemo = 'vespers-arsenal'
export const isArmoryDemo = (m) => m.type === 'init' && m.mode === 'ai' && m.updateDemo === armoryDemo
export function exhibitProfile(real, arsenal) {
  const preview = fresh()
  for (const k of ['lang', 'motion', 'sound', 'music', 'muted', 'quality', 'quietHud']) preview[k] = real[k]
  if (arsenal) swapWeapon(preview, 3)
  return preview
}
// Count active wall time even when combat drops steps or freezes on impact.
// Reserve the end hold and one slow frame inside the 9 s limit.
export function demoClock(s, t, on = true) {
  const ms = (s.demoMs = (s.demoMs || 0) + Math.max(0, t - (s.demoAt ?? t)))
  s.demoAt = on ? t : null
  if (ms >= 7800 || s.won || s.failed) s.demoRestart ??= Math.min(ms, 7800) + 670
  return s.demoRestart != null && ms >= s.demoRestart
}
export function autopilot(s, arsenal) {
  const t = s.time
  if (arsenal) {
    // Gather with the staff, bring down the hammer, then pierce the next
    // wave with the spear. Finish with the sword or release any remaining shadows.
    const w = t < 2.35 ? 3 : t < 3.8 ? 2 : t < 5.43 ? 1 : 0
    if (s.save.weapon !== w) s.command('weapon', w)
    if ((w === 3 ? t > 0.45 : w === 2 ? t > 3.1 : w === 1 ? t > 4.2 : t > 5.7) && !s.cd[w]) s.command('skill')
    if (s.marks.length === 3 && t > 6.38) s.command('release')
    if (t < 0.48) return { x: -0.42, z: -0.42 }
    if (t < 1.23) return { x: -0.11, z: 0.22 }
    if (t < 2.24) return { x: -0.71, z: -0.7 }
    if (t < 3.6) return { x: 0.68, z: -0.16 }
    return { x: Math.sin(t * 2.02) * 0.72, z: Math.cos(t * 1.73) * 0.64 }
  }
  if (t < 0.83) return { x: -Math.SQRT1_2, z: -Math.SQRT1_2 }
  if (s.marks.length === 3) s.command('release')
  if (t > 1.75 && !s.stat.skills) s.command('skill')
  if (t > 3.9 && !s.stat.dash) s.command('dash', 1.25)
  return { x: Math.cos(t * 1.45), z: 0.57 * Math.sin(t * 1.7) }
}
