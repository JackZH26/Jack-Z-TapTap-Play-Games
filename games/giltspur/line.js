export const maps = [
  [3, [6, 7, 8, 5, 4, 3, 0, 1, 2]],
  [3, [9, 10, 7, 6, 3, 0, 1, 4, 5, 2]],
  [4, [12, 8, 9, 13, 14, 15, 11, 10, 6, 5, 1, 2]],
  [4, [12, 13, 14, 15, 11, 7, 6, 10, 9, 8, 4, 5, 1, 2]],
  [4, [16, 17, 18, 19, 15, 14, 10, 9, 8, 4, 0, 1, 5, 6, 7, 3]],
  [5, [20, 21, 22, 17, 16, 15, 10, 5, 6, 7, 12, 13, 8, 9, 4, 3, 2, 1]],
  [5, [20, 21, 16, 17, 22, 23, 24, 19, 14, 9, 8, 13, 12, 7, 6, 5, 0, 1, 2]],
  [5, [20, 21, 22, 23, 24, 19, 18, 13, 14, 9, 8, 7, 6, 11, 10, 5, 0, 1, 2, 3]],
  [5, [25, 26, 21, 22, 17, 16, 15, 10, 5, 0, 1, 6, 7, 2, 3, 8, 13, 18, 19, 14, 9, 4]],
  [5, [25, 20, 21, 26, 27, 22, 23, 28, 29, 24, 19, 14, 9, 4, 3, 8, 7, 6, 11, 10, 5, 0, 1]],
  [6, [30, 24, 25, 19, 18, 12, 6, 0, 1, 2, 3, 9, 15, 21, 27, 26, 32, 33, 34, 28, 22, 16, 17, 11, 10, 4]],
  [
    6,
    [30, 31, 32, 33, 34, 35, 29, 28, 22, 21, 27, 26, 25, 19, 18, 12, 6, 0, 1, 7, 8, 2, 3, 4, 10, 16, 17, 11, 5],
  ],
]
export function survey(index) {
  const [w, cells] = maps[index],
    h = 1 + Math.floor(cells[0] / w)
  return {
    index,
    w,
    h,
    pos: (id) => [(id % w) - (w - 1) / 2, Math.floor(id / w) - (h - 1) / 2],
    cells,
    adjacent: (a, b) => Math.abs((a % w) - (b % w)) + Math.abs(Math.floor(a / w) - Math.floor(b / w)) === 1,
    end: cells.at(-1),
    path: [cells[0]],
    undo: 0,
    tips: 0,
    carry: 0,
  }
}
export function options(s) {
  return s.cells.filter((c) => !s.path.includes(c) && s.adjacent(s.path.at(-1), c))
}
export function status(s) {
  return s.path.at(-1) === s.end
    ? s.path.length === s.cells.length
      ? 'win'
      : 'early'
    : options(s).length
      ? 'move'
      : 'stuck'
}
export function hint(s, path = s.path) {
  if (path.at(-1) === s.end) {
    return path.length === s.cells.length
  }
  for (const c of options({
    ...s,
    path,
  })) {
    if (!1 !== hint(s, [...path, c])) {
      return c
    }
  }
  return !1
}
export function result(s, medals) {
  const clean = !s.tips && !s.undo && !s.carry
  if (!s.carry) {
    clean && s.index >= 6 && void 0
    clean && s.index === maps.length - 1 && void 0
  }
  return {
    stars: clean ? 3 : s.tips || s.carry ? 1 : 2,
    score: Math.max(1, 100 * (s.cells.length - 1 - s.carry) - 12 * s.undo - 50 * s.tips),
  }
}

