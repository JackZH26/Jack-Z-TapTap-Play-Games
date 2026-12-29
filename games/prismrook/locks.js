export const directions = ['L', 'R', 'U', 'D']
export function rotate(points, dir) {
  return points.map(
    ([x, y, z]) =>
      ({
        R: [z, y, -x],
        L: [-z, y, x],
        U: [x, z, -y],
        D: [x, -z, y],
      })[dir],
  )
}
export function mask(points) {
  return points.reduce((bits, [x, y]) => bits | (1 << (4 + x + 3 * y)), 0)
}
export function explore(start) {
  const queue = [
      {
        points: start,
        path: '',
      },
    ],
    seen = new Set(),
    shadows = new Map()
  for (const item of queue) {
    const key = item.points.join('/')
    if (seen.has(key)) {
      continue
    }
    seen.add(key)
    const bits = mask(item.points)
    shadows.has(bits) || shadows.set(bits, item.path)
    for (const d of directions) {
      queue.push({
        points: rotate(item.points, d),
        path: item.path + d,
      })
    }
  }
  return shadows
}
const branches = [
  'R U RF',
  'L F FD',
  'R RU B',
  'U F FL D',
  'R U B BL',
  'L LU F FD',
  'R RF U UB',
  'U L B BD LD',
  'F FL U UR D',
  'D DR L LF B BU',
  'U UR F FD L LB',
  'R RB U UF L LD B',
]
export function puzzle(index, variant = 0) {
  const offsets = {
    R: [1, 0, 0],
    L: [-1, 0, 0],
    F: [0, 0, 1],
    B: [0, 0, -1],
    U: [0, 1, 0],
    D: [0, -1, 0],
  }
  const points = [[0, 0, 0]]
  for (const branch of branches[index].split(' ')) {
    points.push([...branch].reduce((p, d) => p.map((v, i) => v + offsets[d][i]), [0, 0, 0]))
  }
  if (index > 1) {
    for (const p of points) {
      1 & variant && (p[0] *= -1)
      2 & variant && (p[1] *= -1)
      4 & variant && (p[2] *= -1)
    }
  }
  const choices = [...explore(points)].filter(
    ([bits, path]) => path && bits.toString(2).replace(/0/g, '').length >= 3,
  )
  const depth = Math.min(
    index < 2 ? 1 : index < 5 ? 2 : index < 9 ? 3 : 4,
    Math.max(...choices.map((c) => c[1].length)),
  )
  const options = choices.filter((c) => c[1].length === depth)
  const [target, path] = options[(index < 2 ? 1 : index + variant) % options.length]
  return {
    points,
    target,
    par: path.length,
    budget: path.length + (index < 4 ? 5 : index < 9 ? 3 : 2),
  }
}
export function award(medals, clean, chain, index, whole) {
  const next = clean ? chain + 1 : 0
  next && void 0
  clean && index >= 9 && void 0
  11 === index && whole && void 0
  return next
}

