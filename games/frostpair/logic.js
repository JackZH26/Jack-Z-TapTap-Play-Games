export const x = (n) => n % 5
export const z = (n) => Math.floor(n / 5)
export const directions = [
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, 0],
]
export function step(map, pair, d) {
  const [dx, dz] = directions[d]
  const q = pair.map((a, i) => {
    const b = a + dx * (i ? -1 : 1) + 5 * dz
    return b < 0 || b >= 25 || Math.abs(x(a) - x(b)) > 1 || map.pines.includes(b) ? a : b
  })
  return q[0] === q[1] || (q[0] === pair[1] && q[1] === pair[0]) ? pair : q
}
export const same = (a, b) => a[0] === b[0] && a[1] === b[1]
export function honors(medals, s) {
  if (s.partial || s.assist || !same(s.pos, s.m.goal)) {
    return
  }
  const path = [...s.history, s.pos]
  const waits = s.history.filter((pair, t) => pair.some((n, j) => n === path[t + 1][j])).length
  waits >= 4 && void 0
  s.i >= 12 && 3 === s.earned && void 0
  35 === s.i && void 0
}
export function solve(map, start) {
  const queue = [[start, []]],
    seen = new Set([String(start)])
  for (const [p, path] of queue) {
    if (same(p, map.goal)) {
      return path
    }
    for (let d = 0; d < 4; d++) {
      const q = step(map, p, d)
      if (!seen.has(String(q)) && !q.some((a) => map.ice.includes(a))) {
        seen.add(String(q))
        queue.push([q, [...path, d]])
      }
    }
  }
  return null
}

