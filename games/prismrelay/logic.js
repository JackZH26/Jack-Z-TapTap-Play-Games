const designs = [
  [3, 3, 3],
  [3, 3, 7],
  [3, 4, 6],
  [4, 3, 12],
  [4, 3, 13],
  [4, 4, 23],
  [4, 4, 30],
  [4, 5, 61],
  [4, 5, 31],
  [4, 5, 63],
  [5, 4, 93],
  [5, 4, 253],
  [5, 5, 815],
  [5, 5, 247],
  [5, 6, 767],
  [5, 6, 1023],
]

export const count = designs.length

export function trace(s, mask = s.mask) {
  const out = Array.from(
      {
        length: s.n,
      },
      (_, i) => i,
    ),
    rows = [out.slice()]
  for (let r = 0; r < s.depth; r++) {
    for (const [i, g] of s.gates.entries()) {
      if (g.r === r && mask & (1 << i)) {
        const j = g.j
        ;[out[j], out[j + 1]] = [out[j + 1], out[j]]
      }
    }
    rows.push(out.slice())
  }
  return rows
}

export function nearest(s) {
  let best = 99,
    bits = 0
  for (let m of s.solutions) {
    const x = m ^ s.mask,
      k = x.toString(2).split('1').length - 1
    if (k < best) {
      best = k
      bits = x
    }
  }
  return {
    steps: best,
    id: Math.log2(bits & -bits),
  }
}

export function board(index) {
  const [n, depth, pattern] = designs[index],
    gates = []
  for (let r = 0; r < depth; r++) {
    for (let j = r % 2; j < n - 1; j += 2) {
      gates.push({
        r,
        j,
      })
    }
  }
  const s = {
    index,
    n,
    depth,
    gates,
    mask: 0,
    moves: 0,
    tips: 0,
    solutions: [],
    auth: {},
  }
  s.target = trace(s, pattern).at(-1)
  for (let i = 0; i < 1 << gates.length; i++) {
    trace(s, i).at(-1).join() === s.target.join() && s.solutions.push(i)
  }
  s.par = nearest(s).steps
  s.limit = s.par + (index < 6 ? 2 : 1)
  return s
}
