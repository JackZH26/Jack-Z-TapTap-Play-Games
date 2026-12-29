import { clamp, base, firstDrop, load } from './rules.js'

export function ease(x, start = 0, end = 1) {
  const f = clamp((x - start) / (end - start), 0, 1)
  return f * f * (3 - 2 * f)
}

export function transfer(a) {
  return {
    settle: ease(a, 0, 0.12),
    center: ease(a, 0, 0.33),
    capture: ease(a, 0.035, 0.2),
    lift: ease(a, 0.22, 0.33),
    slide: ease(a, 0.33, 0.485),
    lower: ease(a, 0.49, 0.55),
    release: ease(a, 0.56, 0.71),
    wide: ease(a, 0.5, 0.95),
    sweep: ease(a, 0.49, 1),
  }
}

export function relay(s, preview) {
  const t = s.stop || 0
  const part = preview ? firstDrop(s) : t > 0 && t < 3 ? s.dropped || firstDrop(s) : null
  if (!part) {
    return null
  }
  const [x, z] = base(part)
  const high = ease(t, 0.45, 1.12),
    out = ease(t, 1.08, 1.84)
  return {
    id: part.id,
    x: 3 * x,
    z: 3 * z,
    up: preview ? 1.05 : 3.5 * high + 28 * out,
    grip: 1 - ease(t, 0, 0.45),
    out,
    remaining: load(s.list.filter((p) => p.id !== part.id)),
  }
}
