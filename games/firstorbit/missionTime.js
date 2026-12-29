const archive = {
  1: {
    pods: 116,
    fair: 295.4,
    release: 300,
  },
  26: {
    core: 162.3,
    tower: 197.9,
    upper: 549.4,
    release: 701,
  },
  60: {
    tower: 120,
    pods: 137,
    core: 159,
    fair: 200,
    release: 587,
  },
  100: {
    flare: 161,
    core: 165,
  },
}

export function filmClock(v, rows) {
  const first = v.r7
    ? 116
    : 'cz2f' === v.id
      ? 159
      : v.shuttle
        ? 125
        : v.star
          ? 161
          : 'saturn' === v.id
            ? 162
            : 148
  const map = archive[v.number] || {}
  let marks = [[0, 0]]
  for (const { key, time } of rows) {
    if (!time) {
      continue
    }
    let last = marks.at(-1)[0],
      sec = map[key]
    sec ||
      (sec =
        time <= 6
          ? (time * first) / 6
          : 'end' === key || 'array' === key
            ? last + 16
            : 'release' === key
              ? last + 68
              : last + ('upper' === key || 'tank' === key ? 94 : 25))
    marks.push([Math.max(last + 0.1, sec), time])
  }
  const gate = marks.find((p) => 6 === p[1])?.[0] || first
  return {
    gate,
    moment: (seconds) => {
      for (let i = 1; i < marks.length; i++) {
        const [r0, t0] = marks[i - 1],
          [r1, t1] = marks[i]
        if (seconds <= r1) {
          return t0 + ((t1 - t0) * (seconds - r0)) / (r1 - r0)
        }
      }
      return marks.at(-1)[1]
    },
    end: marks.at(-1)[0],
  }
}

export function ascentLabel(seconds) {
  return seconds < 15
    ? '垂直离架'
    : seconds < 39
      ? '垂直上升'
      : seconds < 65
        ? '穿越云层'
        : seconds < 100
          ? '高空爬升'
          : '大气渐薄'
}
