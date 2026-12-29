export function drop(a, x) {
  return a.reduce((sum, m, i) => sum + m * (6 * Math.min(x, i + 1) - x * (i + 1)), 0)
}

export function move(a, i, j) {
  if (!a[i] || a[j] || j < 0 || j >= 5) {
    return a
  }
  const b = a.slice()
  b[j] = b[i]
  b[i] = 0
  return b
}

export const levels = [
  ['10000', '00100', [3]],
  ['20000', '00020', [4]],
  ['10001', '01010', [2, 4]],
  ['20001', '01020', [1, 4]],
  ['01020', '20100', [2, 3]],
  ['12000', '21000', [1, 3]],
  ['10201', '01120', [2, 4]],
  ['20101', '01012', [1, 4]],
  ['20120', '02012', [2, 3, 5]],
  ['10230', '30102', [1, 3, 4]],
  ['31200', '20310', [1, 3, 5]],
  ['31220', '22301', [1, 2, 4]],
].map(([s, t, pins]) => ({
  a: [...s].map(Number),
  goal: [...t].map(Number),
  pins,
}))

export const won = (l, a) => l.pins.every((x) => drop(a, x) === drop(l.goal, x))

export const patrols = [
  [7, '424'],
  [7, '342'],
  [10, '153'],
  [10, '235'],
  [11, '425'],
  [11, '545'],
  [12, '135'],
  [12, '315'],
  [7, '2531'],
  [10, '5314'],
  [11, '1423'],
  [12, '2431'],
  [7, '31423'],
  [10, '14253'],
  [11, '25314'],
  [12, '31425'],
  [7, '425315'],
  [10, '253234'],
  [11, '314253'],
  [12, '425315'],
  [7, '5314253'],
  [10, '3142131'],
  [11, '4253142'],
  [12, '5314253'],
].map(([lane, order]) => ({
  lane: lane - 1,
  order: [...order].map((n) => Number(n) - 1),
}))

export function solve(l, a, order = [], collected = 0) {
  const q = [[a, [], collected]],
    seen = new Set([a.join('') + ':' + collected])
  for (const [b, path, n] of q) {
    if (n === order.length && won(l, b)) {
      return path
    }
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        const c = move(b, i, j)
        if (c === b) {
          continue
        }
        const progress = n + Number(j === order[n]),
          k = c.join('') + ':' + progress
        if (!seen.has(k)) {
          q.push([c, [...path, [i, j]], progress])
          seen.add(k)
        }
      }
    }
  }
  throw Error('invalid board')
}
