export function route(stage, random = Math.random) {
  const path = []
  for (let i = 0; i < 3 + Math.floor(stage / 2); i++) {
    let c = Math.floor(3 * random())
    i >= 2 && path[i - 1] === c && path[i - 2] === c && (c = (c + 1) % 3)
    path.push(c)
  }
  0 === stage && path[0] === path[1] && (path[1] = (path[0] + 1) % 3)
  return path
}
export function award(steps, end, clean, final, medals) {
  end && clean && void 0
  final && void 0
  return 100 + (end && clean ? 150 : 0)
}

