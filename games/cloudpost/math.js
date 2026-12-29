export const EPS = 1e-7,
  clamp = (x, a, b) => Math.max(a, Math.min(b, x))

export const add = (a, b) => ({
  x: a.x + b.x,
  y: a.y + b.y,
  z: a.z + b.z,
})

export const sub = (a, b) => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
})

export const mul = (a, k) => ({
  x: a.x * k,
  y: a.y * k,
  z: a.z * k,
})

export const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z

export const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
})

export const length = (a) => Math.hypot(a.x, a.y, a.z),
  distance = (a, b) => length(sub(a, b))

export const norm = (a) => mul(a, 1 / (length(a) || 1))

export const lerp = (a, b, t) => add(a, mul(sub(b, a), t))

export const approach = (a, b, step) => a + clamp(b - a, -step, step)

export function random(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function triangleHit(p, q, a, b, c) {
  const motion = sub(q, p),
    e1 = sub(b, a),
    e2 = sub(c, a),
    h = cross(motion, e2),
    det = dot(e1, h)
  if (Math.abs(det) < EPS) {
    return null
  }
  const inv = 1 / det,
    s = sub(p, a),
    u = inv * dot(s, h)
  if (u < -EPS || u > 1 + EPS) {
    return null
  }
  const k = cross(s, e1),
    v = inv * dot(motion, k)
  if (v < -EPS || u + v > 1 + EPS) {
    return null
  }
  const t = inv * dot(e2, k)
  return t < -EPS || t > 1 + EPS
    ? null
    : {
        t: clamp(t, 0, 1),
        u,
        v,
        point: lerp(p, q, clamp(t, 0, 1)),
      }
}
