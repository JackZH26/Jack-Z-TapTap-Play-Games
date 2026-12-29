import { tr } from './locale.js'

import { N, clamp } from './clay.js'

export function paint(
  canvas,
  s,
  {
    time,
    x,
    y,
    side,
    contact,
    demo,
    started,
    delay,
    end,
    score,
    best,
    friend,
    keyboard,
    chips,
    focus,
    stamps,
    newSeals,
  },
) {
  const seals = ['fine', 'seal1', 'seal2', 'seal3'].map((k) => tr(k))
  const c = canvas.getContext('2d'),
    wide = canvas.width > canvas.height
  const W = wide ? 820 : 400,
    H = wide ? 382 : 560,
    k = canvas.width / W
  c.resetTransform()
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.setTransform(k, 0, 0, k, 200 * k, (H * k) / 2)
  const cream = '#fff1ce',
    gold = '#ffd272',
    dark = '#301917',
    red = '#ff483d'
  function line(x, y, X, Y, w, col) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    c.lineWidth = w
    c.strokeStyle = col
    c.stroke()
  }
  function bar(x, y, w, h, r, col) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = col
    c.fill()
  }
  function dot(x, y, r, col) {
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fillStyle = col
    c.fill()
  }
  function text(str, x, y, size, col = cream, serif = !1) {
    c.font = 'bold ' + size + 'px ' + (serif ? '"Songti SC",SimSun,serif' : 'system-ui,sans-serif')
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = col
    c.fillText(str, x, y, -172 === y ? 68 : -238 === y ? 130 : -239 === y ? 102 : 347)
  }
  const broken = 'lost' === end,
    good = 'fired' === end,
    hot = s.warning > 0.025
  const pct = good ? 100 : Math.min(99, Math.floor((100 * s.progress) / 0.96))
  c.save()
  wide && c.translate(408, 141)
  bar(-182, -267, 364, 74, 16, '#2d1717ed')
  text('◈  ' + (s.index + 1) + ' / 8', -128, -239, 19, gold)
  text(tr('form' + s.index), 0, -238, 23, cream, !0)
  text(score + tr('pts'), 125, -239, 20)
  bar(-160, -213, 320, 7, 4, '#875b40')
  pct && bar(-160, -213, 3.2 * pct, 7, 4, hot ? red : gold)
  if (!demo) {
    bar(-152, -187, 304, 30, 14, '#291518ed')
    for (let j = 0; j < 4; j++) {
      const X = 74 * j - 111,
        got = stamps[s.index] & (1 << j)
      j === focus && bar(X - 35, -185, 70, 26, 12, '#105f56')
      if (good && newSeals & (1 << j)) {
        const t = clamp(5 * (delay - 0.1 * j), 0, 1),
          pad = 5 * Math.sin(Math.PI * t)
        if (t > 0) {
          bar(X - 34 - pad, -184 - pad, 68 + 2 * pad, 24 + 2 * pad, 8, gold)
          bar(X - 33 - pad, -183 - pad, 66 + 2 * pad, 22 + 2 * pad, 7, '#942e19')
        }
      }
      text((got ? '◆ ' : '◇ ') + seals[j], X, -172, 15, got ? gold : cream)
    }
  }
  c.restore()
  if (end) {
    if (broken) {
      const j = s.radius.findIndex((r, i) => s.goal[i] - r >= s.limit)
      let a = side * s.radius[j],
        b = 2 * j - 138
      for (let i = 0; i < 9; i++) {
        const X = a - side * (i % 2 ? 15 : 5),
          Y = b + (b > 0 ? -1 : 1) * (i % 3 ? 10 : -3)
        line(a, b, X, Y, 4, dark)
        line(a, b + 2, X, Y + 2, 1, '#ffad66')
        a = X
        b = Y
      }
    } else {
      for (let i = 0; i < 16; i++) {
        const X = 117 * Math.sin(2.4 * i),
          Y = 120 * Math.cos(2.4 * i) - 26 * delay
        const r = Math.max(0, 6 * Math.sin(4 * delay + i))
        line(X - r, Y, X + r, Y, 1.4, gold)
        line(X, Y - 1.4 * r, X, Y + 1.4 * r, 1.6, cream)
      }
    }
  } else {
    let ridge = -1,
      extra = 0
    if (pct >= 90 && !hot && !demo) {
      for (let i = 0; i <= N; i++) {
        const gap = s.radius[i] - s.goal[i]
        if (gap > extra) {
          ridge = i
          extra = gap
        }
      }
    }
    for (const dir of [-1, 1]) {
      for (const pass of [0, 1]) {
        for (let i = 1; i <= N; i++) {
          const gap = s.radius[i] - s.goal[i]
          const col = gap < -1 || (hot && Math.abs(2 * i - y) < 22) ? red : gap < 2 ? gold : '#7affdb'
          line(
            dir * s.goal[i - 1],
            2 * i - 140,
            dir * s.goal[i],
            2 * i - 138,
            pass ? 3.4 : 6.2,
            pass ? col : '#391921ac',
          )
        }
      }
      for (let i = 5; i < N; i += 11) {
        if (s.radius[i] - s.goal[i] > 12) {
          const a = dir * (s.goal[i] + 8),
            b = 2 * i - 138
          line(a, b, a + 5 * dir, b - 4, 1.8, cream)
          line(a, b, a + 5 * dir, b + 4, 1.8, cream)
        }
      }
      if (ridge >= 0) {
        const a = dir * (s.radius[ridge] + 9 + 3 * Math.sin(5 * time)),
          b = 2 * ridge - 138
        c.beginPath()
        c.moveTo(a, b)
        c.lineTo(a + 17 * dir, b - 8)
        c.lineTo(a + 13 * dir, b)
        c.lineTo(a + 17 * dir, b + 8)
        c.closePath()
        c.lineWidth = 3
        c.strokeStyle = dark
        c.stroke()
        c.fillStyle = '#7affdb'
        c.fill()
      }
    }
    const j = clamp(Math.round(y / 2), 0, N),
      tip = s.radius[j],
      Y = y - 138
    c.save()
    c.translate(side * tip, Y)
    c.scale(0.87 * side, 1)
    c.rotate(0.29)
    const metal = c.createLinearGradient(0, -8, 0, 9)
    ;[dark, '#e69241', '#fff6c8', '#dc9f54', '#95471d', dark].forEach((v, i) => metal.addColorStop(i / 5, v))
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(32, -8)
    c.lineTo(55, -8)
    c.lineTo(55, 8)
    c.lineTo(32, 8)
    c.closePath()
    c.fillStyle = metal
    c.fill()
    c.strokeStyle = dark
    c.lineWidth = 1.5
    c.stroke()
    bar(41, -11, 49, 22, 9, '#401e17')
    bar(44, -9, 43, 6, 3, '#a04e2a')
    for (let i = 38; i < 52; i += 5) {
      bar(i, -10, 3, 20, 1, metal)
    }
    c.restore()
    if (contact || !started || keyboard) {
      const X = side * x
      line(side * tip, Y, X, Y, 2, '#fff3c997')
      dot(X, Y, 12, hot ? '#f22a27ad' : '#ffffff5a')
      dot(X, Y, 6, hot ? red : '#fff')
      if (hot) {
        c.beginPath()
        c.arc(X, Y, 17, -1.57, 6.28 * Math.min(1, s.warning / 0.36) - 1.57)
        c.lineWidth = 5
        c.strokeStyle = red
        c.stroke()
      }
    }
  }
  for (const chip of chips) {
    c.save()
    c.translate(chip.x, chip.y)
    c.rotate(12 * chip.t)
    bar(-5, -2, chip.w, 4, 2, chip.col)
    c.restore()
  }
  wide && c.translate(408, -164)
  bar(-171, 190, 342, 79, 18, '#281619ed')
  const done = good && 7 === s.index
  text(
    end
      ? tr(broken ? 'lost' : done ? 'done' : 'fired')
      : hot
        ? tr('stop')
        : started || demo
          ? tr('cut') + pct + '%  ·  ' + tr(pct >= 90 && !demo ? 'arrow' : 'gold')
          : tr('start'),
    0,
    214,
    22,
    hot || broken ? '#ff9b82' : cream,
  )
  let sub = tr('best') + best + '   ·   ' + (s.damage > 0 ? tr('damage') : tr(started ? 'fine' : 'quick'))
  demo ||
    end ||
    started ||
    (sub = tr('best') + best + tr('week') + [tr('clean'), tr('foot'), tr('one'), tr('speed')][focus])
  !started ||
    end ||
    demo ||
    0 !== s.damage ||
    (sub =
      tr('safe') +
      s.strokes +
      tr(1 === s.strokes ? 'singleCut' : 'strokes') +
      s.elapsed.toFixed(1) +
      tr('seconds'))
  friend && !end && (sub = tr('friend') + friend.value + tr('pts'))
  broken && !demo && (sub = tr('again'))
  if (good) {
    const count = stamps.reduce((n, bits) => n + seals.filter((_, j) => bits & (1 << j)).length, 0)
    sub =
      (newSeals ? tr('newSeal') + seals.filter((_, j) => newSeals & (1 << j)).join(' ') : tr('high') + best) +
      '  ·  ' +
      count +
      '/32'
  }
  text(sub, 0, 247, 17, gold)
}
