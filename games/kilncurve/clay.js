export const N = 138,
  R = 116

export const forms = [
  ['春水', 0x147875, [73, 62, 66, 83, 98, 101, 94, 78, 63]],
  ['柿红', 0xb33822, [93, 83, 70, 64, 65, 77, 90, 86, 57]],
  ['月白', 0x87b4bd, [56, 47, 53, 81, 98, 93, 81, 61, 47]],
  ['松烟', 0x233a54, [95, 77, 60, 47, 49, 64, 82, 71, 53]],
  ['梅子', 0x589368, [44, 39, 78, 96, 84, 63, 49, 46, 60]],
  ['胭脂', 0x933353, [71, 50, 69, 81, 63, 83, 98, 79, 48]],
  ['孔雀', 0x0b6266, [84, 59, 42, 60, 49, 70, 92, 82, 44]],
  ['鎏夜', 0x282449, [54, 38, 59, 72, 47, 69, 94, 70, 51]],
]

export const clamp = (x, a, b) => Math.max(a, Math.min(x, b))

export const seals = ['无损', '足起', '一刀', '疾速']

export function focusWeek(ms) {
  return ((Math.floor((ms + 2592e5) / 604800000) % 4) + 4) % 4
}

export function earned(s) {
  return s.damage > 0 ? 0 : 1 | (s.fromFoot ? 2 : 0) | (1 === s.strokes ? 4 : 0) | (s.elapsed <= 12 ? 8 : 0)
}

export function fresh(index) {
  const p = forms[index][2],
    goal = [],
    radius = []
  let volume = 0
  for (let i = 0; i <= N; i++) {
    const u = (8 * i) / N,
      j = Math.min(7, Math.floor(u)),
      f = u - j
    const a = p[j],
      b = p[j + 1],
      m = (b - p[Math.max(0, j - 1)]) / 2,
      n = (p[Math.min(8, j + 2)] - a) / 2
    goal.push(a + (b - a) * f * f * (3 - 2 * f) + f * (1 - f) * (m * (1 - f) - n * f))
    radius.push(R)
    volume += R - goal[i]
  }
  return {
    index,
    goal,
    radius,
    volume,
    elapsed: 0,
    strokes: 0,
    fromFoot: !1,
    progress: 0,
    damage: 0,
    limit: 16 - index,
    warning: 0,
  }
}

export function trim(s, y, x, dt) {
  const mid = clamp(Math.round(y / 2), 0, N),
    deep = x < s.goal[mid] - 7
  s.warning = deep ? Math.min(0.55, s.warning + dt) : 0
  let removed = 0
  for (let i = Math.max(0, mid - 10); i <= Math.min(N, mid + 10); i++) {
    const d = Math.abs(mid - i),
      before = s.radius[i],
      target = s.goal[i]
    const inside = deep && s.warning > 0.36
    const stop = inside ? Math.max(22, x + d * d * 0.32) : Math.max(target, x - 6 + d * d * 0.21)
    const next = Math.min(
      before,
      Math.max(
        stop,
        before - (before > target ? 196 : 34) * dt * (1 - (d * d) / 121),
        before > target ? target : 0,
      ),
    )
    s.damage = Math.max(s.damage, target - next)
    removed += before - next
    s.radius[i] = next
  }
  s.progress = 1 - s.radius.reduce((sum, r, i) => sum + Math.max(0, r - s.goal[i]), 0) / s.volume
  return s.damage >= s.limit
    ? 'lost'
    : s.progress >= 0.96 && s.radius.every((r, i) => r - s.goal[i] < 13)
      ? 'fired'
      : removed
}

export function award(s) {
  return (
    1000 +
    Math.max(0, 300 - Math.floor(20 * s.elapsed)) -
    Math.round((s.damage / s.limit) * 400) -
    Math.round(1000 * (1 - s.progress))
  )
}
