'use strict'

const dirs = [
  [-1, 0, '左', 'Left'],
  [1, 0, '右', 'Right'],
  [0, -1, '上', 'Up'],
  [0, 1, '下', 'Down'],
]

let wind = null,
  windGroup = 0,
  windDown = null

const WWORDS = [
  '山水',
  '小船',
  '水里有鱼',
  '水上有船',
  '船上有水',
  '山上有雪',
  '春天',
  '小鸟',
  '白天',
  '山林',
  '白云',
  '一行白鹭',
  '上山',
  '下山',
  '天空',
  '云海',
  '飞流直下',
  '三千尺',
  '小鱼',
  '荷花',
  '水鸟',
  '小雨',
  '小荷才露',
  '尖尖角',
  '田里',
  '大米',
  '稻田',
  '米饭真香',
  '盘中餐',
  'poem4b',
  '月光',
  '明月',
  '回家',
  'poem5a',
  'poem5b',
  '有朋自远方来',
]

function crossing(stage, pos, k, fish, d) {
  const n = stage.n,
    [dx, dy] = dirs[d]
  let i = pos,
    l = 0
  do {
    const x = (i % n) + dx,
      y = Math.floor(i / n) + dy
    if (x < 0 || x >= n || y < 0 || y >= n || stage.rocks.includes(y * n + x)) {
      break
    }
    i = y * n + x
    l++
    stage.fish === i && (fish = !0)
    if (stage.lamps[k] === i) {
      k++
      break
    }
  } while (l < n)
  return {
    pos: i,
    k,
    fish,
    d,
    l,
  }
}

function windPlan(stage, state, needCarp) {
  const key = ({ pos, k, fish }) => pos + ':' + k + ':' + fish
  const queue = [
      {
        ...state,
        route: [],
      },
    ],
    seen = new Set([key(state)])
  for (let r = 0; r < queue.length; r++) {
    let cur = queue[r]
    if (cur.k !== stage.lamps.length) {
      for (let d = 0; d < 4; d++) {
        let dst = crossing(stage, cur.pos, cur.k, cur.fish, d)
        if (dst.l && !seen.has(key(dst))) {
          seen.add(key(dst))
          queue.push({
            ...dst,
            route: cur.route.concat(d),
          })
        }
      }
    } else if (!needCarp || cur.fish) {
      return cur.route
    }
  }
  return []
}

function dayIndex() {
  const now = new Date()
  return (
    (Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) + 114) % WIND_MAPS.length
  )
}

function windPoint(i) {
  const g = wind.view,
    n = wind.stage.n
  return {
    x: (g.x + ((i % n) + 0.5) * g.c) / geom.w,
    y: (g.y + (Math.floor(i / n) + 0.5) * g.c) / geom.h,
  }
}

function windSetup(id, restore = !1) {
  const stage = WIND_MAPS[id],
    s = restore && profile.sail?.id === id ? profile.sail : null
  profile.routes = profile.routes || {}
  wind = {
    id,
    stage,
    pos: stage.port,
    k: 0,
    fish: !1,
    history: [],
    helper: -1,
    fin: 0,
    unlock: 0,
    view: {},
    goal: !1,
    guide: !1,
  }
  s && s.k < stage.name.length && Object.assign(wind, s)
  windGroup = Math.floor(id / 6)
  chapter = windGroup
  task = {
    kind: 'wind',
    voice: WWORDS[id],
    ans: [...stage.name],
  }
  step = id
  total = WIND_MAPS.length
  nodes = []
  path = []
  carp.awake = !1
  traces.length = 0
  vessel.queue.length = 0
  locked = !1
  finished = !1
  started = !1
  releasePointer()
  $('lamps').innerHTML = ''
  $('message').textContent = ''
  $('hint').disabled = !1
  scene(chapter)
  $('windKeys').innerHTML = dirs
    .map(
      ([dx, dy, c, en], i) =>
        '<button data-act="windDir-' +
        i +
        '" aria-label="' +
        T(c, en) +
        '"><svg aria-hidden="true" viewBox="0 0 24 24" style="transform:rotate(' +
        [180, 0, 270, 90][i] +
        'deg)"><path d="M3 12h17M12 4l8 8-8 8" stroke-width="2.25"/></svg>' +
        c +
        '</button>',
    )
    .join('')
  windHud()
  windLayout(!0)
  windSave()
  AUDIO_MAP[task.voice] && sounds.speak(task.voice)
}

function windSave() {
  if (!wind || finished || 'wind' !== mode) {
    return
  }
  const { id, pos, k, fish, history, goal, guide } = wind
  profile.sail = {
    id,
    pos,
    k,
    fish,
    history: history.slice(-160),
    goal,
    guide,
    before: history.length - Math.min(history.length, 160) + (wind.before || 0),
  }
  storeProgress()
}

function windMoves() {
  return wind.history.length + (wind.before || 0)
}

function windHud() {
  if (!wind) {
    return
  }
  const { id, k, stage, history, helper, fish, goal } = wind
  const n = stage.name.length,
    stepCount = windMoves()
  $('level').innerHTML = T('借风行舟', 'Sail by Wind') + ' <span>' + (id + 1) + ' / ' + total + '</span>'
  $('route').innerHTML = Array.from(
    {
      length: n,
    },
    (_, j) => '<i class="' + (j < k ? 'done' : j === k ? 'here' : '') + '"></i>',
  ).join('')
  $('meter').innerHTML =
    (fish ? svg('fish') : '') + '<span>' + stepCount + T(' 步', geom.w < 360 ? '' : ' moves') + '</span>'
  $('hint').style.visibility = 'visible'
  $('back').style.visibility = 'visible'
  $('back').disabled = !history.length
  $('tip').innerHTML = T('滑动行舟，遇岸石或目标字停', 'Swipe to the next lit character or bank')
  const part = [...stage.name]
    .map((v, j) => '<b class="slot ' + (j === k ? 'next' : j < k ? 'taken' : 'fog') + '">' + v + '</b>')
    .join('')
  $('words').innerHTML =
    '<span class="main">' +
    part +
    '</span><span class="q">' +
    (en() ? stage.en : k === n ? '收齐了' : '下一盏「' + stage.name[k] + '」') +
    '</span>'
  $('windGoal').innerHTML =
    (goal ? svg('fish') : '') +
    T(goal ? '带鲤 ' : '直达 ', goal ? 'Carp ' : 'Direct ') +
    (goal ? stage.detour : stage.par) +
    T(' 步', ' moves') +
    ' <small>' +
    T('切换', 'Switch') +
    '</small>'
  $('windList').innerHTML = svg('list') + T('选关', 'Stages')
  for (let j = 0; j < 4; j++) {
    const b = $('windKeys').children[j]
    b.classList.toggle('shine', j === helper)
    b.classList.toggle('wall', !crossing(stage, wind.pos, k, fish, j).l)
  }
}

function windLayout(snap = !1) {
  const { w: W, h: H } = geom,
    land = W / H > 1.19,
    n = wind.stage.n,
    small = H < 560
  let s = $('safe'),
    st = s.style
  s.classList.toggle('compact', small || (!land && H < 716))
  s.classList.toggle('lowwind', !land && H < 716)
  s.classList.toggle('miniweather', !land && H < 527)
  s.classList.toggle('micro', land && H < 310)
  s.classList.toggle('narrow', W < 333)
  s.classList.toggle('sidewind', land)
  let size, x, y
  if (land) {
    size = Math.floor(Math.min(0.49 * W, H - (H > 480 ? 113 : 87), 526))
    x = 0.73 * W - size / 2
    y = Math.max((H - size) / 2 + 24, 76)
    y + size > H - 7 && (y = H - size - 7)
  } else {
    size = Math.floor(Math.min(0.906 * W, 0.52 * H, 620, H - (H < 527 ? 230 : H < 716 ? 296 : 366)))
    size = Math.max(130, size)
    x = (W - size) / 2
    y = Math.floor(0.51 * H - 0.5 * size)
    H < 716 &&
      (y =
        H < 527 ? Math.max(112, Math.floor(0.535 * (H - size))) : Math.max(131, Math.floor(0.465 * (H - size))))
  }
  size = Math.max(120, size)
  const callY = land ? Math.max(120, 0.36 * H) : Math.max(74, y - (H < 527 ? 30 : H < 716 ? 39 : 49))
  st.setProperty('--callY', callY + 'px')
  st.setProperty('--portrait', (land ? clamp(0.109 * H, 35, 65) : clamp(0.067 * H, 31, 59)) + 'px')
  st.setProperty('--note', (small ? 12 : 14) + 'px')
  st.setProperty('--windBase', land ? 0.58 * H + 'px' : y + size + (H < 716 ? 9 : 15) + 'px')
  $('lesson').style.maxWidth = (land ? 0.417 * W : 0.96 * W) + 'px'
  st.setProperty('--item', clamp(Math.min((land ? 0.44 * W : 0.88 * W) / (n + 3.5), 0.045 * H), 16, 30) + 'px')
  st.setProperty('--msgY', land ? 0.48 * H + 'px' : y + 0.55 * size + 'px')
  wind.view = {
    x,
    y,
    size,
    c: size / n,
  }
  geom.boat = (size / n) * 0.86
  const p = windPoint(wind.pos)
  if (snap || !locked || vessel.start + vessel.d < animTime) {
    Object.assign(vessel, {
      x: p.x,
      y: p.y,
      bx: p.x,
      by: p.y,
      ax: p.x,
      ay: p.y,
      v: 0,
      start: -3,
    })
  } else {
    const prev = wind.history.at(-1)
    if (prev) {
      const a = windPoint(prev.pos)
      Object.assign(vessel, {
        bx: p.x,
        by: p.y,
        ax: a.x,
        ay: a.y,
      })
    }
  }
  null !== activePointer && releasePointer()
  windDown = null
  renderWorld(0)
}

function windHint() {
  if (locked || finished) {
    return
  }
  wind.guide = !0
  const plan = windPlan(wind.stage, wind, wind.goal)
  if (!plan.length) {
    message(T('金鲤已错过，退一步再试', 'Missed the carp. Try Undo.'), 2)
    return
  }
  wind.helper = plan[0]
  windHud()
  const c = dirs[plan[0]]
  message(T('向' + c[2] + '，还需 ' + plan.length + ' 步', c[3] + ' · ' + plan.length + ' moves left'))
  AUDIO_MAP[c[2]] && sounds.speak(c[2])
  windSave()
}

function windUndo() {
  if (finished || locked || !wind.history.length) {
    return
  }
  const prev = wind.history.pop()
  Object.assign(wind, prev, {
    helper: -1,
    fin: 0,
  })
  stats.score = 100 * wind.k + (wind.fish ? 50 : 0)
  const p = windPoint(wind.pos)
  launch(p.x, p.y, 0.17)
  locked = !0
  wind.unlock = animTime + 0.19
  sounds.play('paper', 0.28)
  message('', 0)
  windHud()
  windSave()
}

function windPush(d) {
  if ('wind' !== mode || locked || modal || finished || d < 0 || d > 3) {
    return
  }
  const w = wind,
    s = w.stage,
    r = crossing(s, w.pos, w.k, w.fish, d)
  if (!r.l) {
    message(T('这边靠岸了，换个方向', 'That way is blocked.'), 0.82)
    ripple(vessel.x, vessel.y, 0.46, !1)
    return
  }
  started = !0
  w.helper = -1
  message('', 0)
  const { pos, k, fish } = w
  w.history.push({
    pos,
    k,
    fish,
  })
  const p = windPoint(r.pos)
  const duration = reduced ? 0.125 : 0.155 + 0.053 * r.l
  launch(p.x, p.y, duration)
  locked = !0
  w.unlock = animTime + duration + 0.048
  sounds.play('drop', 0.28)
  pulse()
  if (r.fish && !fish) {
    let f = windPoint(s.fish)
    sparkle(f.x, f.y, 22)
    sounds.play('carp', 0.43)
  }
  Object.assign(w, {
    pos: r.pos,
    k: r.k,
    fish: r.fish,
  })
  stats.score = 100 * r.k + (r.fish ? 50 : 0)
  if (r.k !== k) {
    const v = s.name[k]
    remember(v)
    sparkle(p.x, p.y, 13)
    ripple(p.x, p.y, 0.57)
    if (r.k === s.name.length) {
      w.fin = animTime + duration + 0.66
      AUDIO_MAP[task.voice] ? sounds.speak(task.voice) : AUDIO_MAP[v] && sounds.speak(v)
    } else {
      AUDIO_MAP[v] && sounds.speak(v)
    }
  }
  windHud()
  w.fin || windSave()
}

function completeWind() {
  const { id, stage: s, fish } = wind,
    sc = windMoves()
  const rec = profile.routes[id] || {
    marks: 0,
  }
  ;(!rec.best || sc < rec.best) && (rec.best = sc)
  fish && (!rec.carp || sc < rec.carp) && (rec.carp = sc)
  const marks = 1 | (rec.best <= s.par ? 2 : 0) | (rec.carp <= s.detour ? 4 : 0)
  rec.marks = marks
  profile.routes[id] = rec
  delete profile.sail
  wind.fin = 0
  won = !0
  finished = !0
  locked = !0
  storeProgress()
  sounds.play('seal', 0.36)
  openModal('windResult')
}

function windTap(p) {
  const g = wind.view,
    dx = p.x * geom.w - g.x,
    dy = p.y * geom.h - g.y
  if (dx < 0 || dy < 0 || dx > g.size || dy > g.size) {
    return
  }
  const x = Math.floor(dx / g.c),
    y = Math.floor(dy / g.c),
    cx = wind.pos % wind.stage.n,
    cy = Math.floor(wind.pos / wind.stage.n)
  cx === x || cy === y
    ? (cx === x && cy === y) || windPush(cx > x ? 0 : cx < x ? 1 : cy > y ? 2 : 3)
    : message(T('先沿横线或竖线走', 'Sail along a row or column.'), 1)
}

function windFrame() {
  wind.fin && animTime >= wind.fin
    ? completeWind()
    : locked && !wind.fin && animTime >= wind.unlock && (locked = !1)
}

function reef(b, x, y, L, a) {
  b.save()
  b.translate(x, y)
  b.scale(L, L)
  b.beginPath()
  b.fillStyle = '#0b333ecc'
  b.ellipse(0, 0.17, 0.46, 0.145, 0, 0, TAU)
  b.fill()
  for (let j = 0; j < 2; j++) {
    b.save()
    b.translate(0 === j ? 0.05 : -0.189, 0 === j ? -0.05 : 0.092)
    b.scale(0 === j ? 0.83 : 0.53, 0 === j ? 1 : 0.61)
    b.fillStyle = '#42575a'
    b.strokeStyle = '#89a8a1'
    b.lineWidth = 0.016
    const poly = (c, v) => {
      b.beginPath()
      b.moveTo(...v[0])
      for (let i of v.slice(1)) {
        b.lineTo(...i)
      }
      b.closePath()
      b.fillStyle = c
      b.fill()
    }
    poly('#414e4e', [
      [-0.34, 0.2],
      [-0.26, -0.15],
      [-0.04, -0.32],
      [0.18, -0.26],
      [0.37, 0.16],
      [0.11, 0.28],
    ])
    b.stroke()
    poly('#9eaba0', [
      [-0.34, 0.2],
      [-0.26, -0.15],
      [-0.04, -0.32],
      [0.04, -0.15],
      [-0.07, 0.15],
    ])
    poly('#718581', [
      [-0.04, -0.32],
      [0.18, -0.26],
      [0.15, -0.12],
      [0.04, -0.15],
    ])
    poly('#576765', [
      [0.04, -0.15],
      [0.15, -0.12],
      [0.11, 0.28],
      [-0.07, 0.15],
    ])
    for (let z = 0; z < 7; z++) {
      b.fillStyle = z % 2 ? '#c2bb78' : '#687946'
      b.beginPath()
      b.ellipse(0.15 * Math.sin(2.6 * z), 0.033 * Math.cos(1.2 * z) - 0.252, 0.055, 0.03, 0, 0, TAU)
      b.fill()
    }
    b.restore()
  }
  b.strokeStyle = '#b5d8c9'
  b.lineWidth = 0.014
  b.beginPath()
  b.ellipse(0.014, 0.143, 0.384, 0.129, 0, 0.3, 2.8)
  b.stroke()
  b.restore()
}

function paintWind() {
  if (!wind?.view.c) {
    return
  }
  const { view: g, stage: s, pos, k, fish } = wind,
    b = ctx,
    n = s.n,
    c = g.c,
    t = animTime
  const xy = (i) => [g.x + ((i % n) + 0.5) * c, g.y + (Math.floor(i / n) + 0.5) * c]
  b.save()
  b.beginPath()
  b.roundRect(g.x - 4, g.y - 4, g.size + 8, g.size + 8, 15)
  const bg = b.createLinearGradient(g.x, g.y, g.x, g.y + g.size)
  bg.addColorStop(0, '#103a45d9')
  bg.addColorStop(0.67, '#0f4650d9')
  bg.addColorStop(1, '#082838db')
  b.fillStyle = bg
  b.fill()
  b.strokeStyle = '#efcf8fb5'
  b.lineWidth = 1.5
  b.stroke()
  b.strokeStyle = '#a2cfbf45'
  b.lineWidth = 0.85
  for (let i = 1; i < n; i++) {
    let r = c * i
    b.beginPath()
    b.moveTo(g.x + r, g.y + 2)
    b.lineTo(g.x + r, g.y + g.size - 2)
    b.moveTo(g.x + 2, g.y + r)
    b.lineTo(g.x + g.size - 2, g.y + r)
    b.stroke()
  }
  for (let i = 0; i < n * n; i++) {
    let [x, y] = xy(i)
    if (!s.rocks.includes(i)) {
      const dx = Math.sin(13 * i + 0.61 * t) * c * 0.05
      b.strokeStyle = '#b2ddca47'
      b.lineWidth = 0.9
      b.beginPath()
      b.moveTo(x - 0.12 * c + dx, y)
      b.quadraticCurveTo(x, y - 2, x + 0.09 * c + dx, y)
      b.stroke()
    }
  }
  if (!locked) {
    for (let d = 0; d < 4; d++) {
      const r = crossing(s, pos, k, fish, d)
      if (!r.l) {
        continue
      }
      const [ax, ay] = xy(pos),
        [x, y] = xy(r.pos),
        hint = wind.helper === d
      b.strokeStyle = hint ? '#ffde7a' : '#bcf7e379'
      b.lineWidth = hint ? 2.6 : 1.3
      b.setLineDash([3, 4])
      b.beginPath()
      b.moveTo(ax, ay)
      b.lineTo(x, y)
      b.stroke()
      b.setLineDash([])
      b.beginPath()
      b.arc(x, y, 0.105 * c, 0, TAU)
      b.stroke()
    }
  }
  for (let i of s.rocks) {
    const [x, y] = xy(i)
    reef(b, x, y, c, i)
  }
  if (!fish) {
    let [x, y] = xy(s.fish)
    b.strokeStyle = '#edbc639f'
    b.lineWidth = 0.95
    b.beginPath()
    b.ellipse(x, y + 2, 0.408 * c, 0.179 * c, -0.3, 0, TAU)
    b.stroke()
    b.save()
    b.translate(x, y)
    b.rotate(-0.29)
    drawFish(0, 0, 0.74 * c, t, 1)
    b.restore()
  }
  for (let j = 0; j < s.lamps.length; j++) {
    if (j < k) {
      continue
    }
    const i = s.lamps[j],
      [x, y] = xy(i),
      focus = k === j,
      r = c * (focus ? 0.31 : 0.257)
    if (focus) {
      let grad = b.createRadialGradient(x, y, 0.6 * r, x, y, 1.8 * r)
      grad.addColorStop(0, '#ffd481ac')
      grad.addColorStop(1, '#ffbe4c00')
      b.fillStyle = grad
      b.fillRect(x - 2 * r, y - 2 * r, 4 * r, 4 * r)
      b.beginPath()
      b.arc(x, y, r * (1.17 + 0.065 * Math.sin(3.7 * t)), 0, TAU)
      b.lineWidth = 1.6
      b.strokeStyle = '#ffdd92'
      b.stroke()
    }
    b.beginPath()
    b.arc(x, y, r, 0, TAU)
    b.fillStyle = focus ? '#ffebb1' : '#d6e9df'
    b.fill()
    b.strokeStyle = focus ? '#e39a33' : '#779e98'
    b.lineWidth = 1.5
    b.stroke()
    b.fillStyle = focus ? '#8c2f19' : '#27474a'
    b.textAlign = 'center'
    b.textBaseline = 'middle'
    b.font = '600 ' + Math.floor(1.31 * r) + 'px Song,serif'
    b.fillText(s.name[j], x, y + 0.008 * r)
  }
  b.restore()
}

function windMenu() {
  let id = windGroup,
    arr = WIND_MAPS.slice(6 * id, 6 * id + 6),
    daily = dayIndex(),
    rec = profile.routes || {},
    num = Object.keys(rec).length
  return (
    bar(T('借风行舟', 'Sail by Wind')) +
    '<p class="sub">' +
    T(
      '上下左右滑动，船会在岩石前、岸边或发亮的字上停下。收齐一组字就过关。',
      'Swipe or use the arrows. The boat slides to a bank, a rock or the glowing character. Collect the phrase to finish.',
    ) +
    '</p><div class="windTabs">' +
    BOOK.map(
      (q, i) =>
        '<button class="' +
        (i === id ? 'on' : '') +
        '" data-act="region-' +
        i +
        '">' +
        T(q.name.slice(0, 2), i + 1) +
        '</button>',
    ).join('') +
    '</div><div class="toolgrid windLevels">' +
    arr
      .map((s, k) => {
        const i = 6 * id + k,
          b = rec[i]
        return (
          '<button data-act="wind-' +
          i +
          '"><span>' +
          (i + 1) +
          '　<b>' +
          s.name +
          '</b></span><small>' +
          T('直达 ', 'Direct ') +
          s.par +
          ' · ' +
          T('带鲤 ', 'Carp ') +
          s.detour +
          '</small><div class="seals">' +
          [1, 2, 4].map((f) => '<i class="' + (b?.marks & f ? 'got' : '') + '"></i>').join('') +
          '</div></button>'
        )
      })
      .join('') +
    '</div><p class="sub">' +
    T('航过 ', 'Cleared ') +
    num +
    ' / 36　' +
    T(
      '用最少的步数先后完成直达和带鲤，收齐三印。',
      'Earn seals for finishing, the shortest path and the shortest carp route.',
    ) +
    '</p><div class="actionrow">' +
    (profile.sail ? btn('sailResume', T('续上回', 'Resume') + ' ' + (profile.sail.id + 1), 'sail') : '') +
    alt('wind-' + daily, T('今日一局', 'Today') + ' · ' + WIND_MAPS[daily].name) +
    '</div>' +
    act('map', T('回到画册', 'Voyages'), 'book')
  )
}

function windResult() {
  let { id, stage: s, fish } = wind,
    b = profile.routes[id],
    sc = windMoves(),
    missed = fish ? s.detour : s.par
  const line = T(
    '最短 ' + s.par + ' 步，带鲤 ' + s.detour + ' 步。',
    'Direct in ' + s.par + ', or ' + s.detour + ' with the carp.',
  )
  let effect =
    sc === missed
      ? T('分毫不差，正好靠岸。', 'A perfect landing.')
      : T('再省 ' + (sc - missed) + ' 步就到最短路。', 'Can you save ' + (sc - missed) + ' moves?')
  return (
    '<h2 class="center">' +
    s.name +
    '</h2><p class="sub center">' +
    s.en +
    '</p><div class="bigscore">' +
    sc +
    T(' 步', ' moves') +
    '</div><div class="badges">' +
    [
      [1, '渡', T('通关', 'Clear')],
      [2, '风', T('最短', 'Direct')],
      [4, '鲤', T('带鲤最短', 'With carp')],
    ]
      .map(([f, c, t]) => '<span class="' + (b.marks & f ? 'on' : '') + '"><i>' + c + '</i>' + t + '</span>')
      .join('') +
    '</div>' +
    note(effect, line) +
    act('windListen', T('再听一遍', 'Listen again'), 'sound') +
    '<p class="sub center">' +
    T('个人记录　直达 ', 'Best · direct ') +
    (b.best || '–') +
    T('　带鲤 ', ' · carp ') +
    (b.carp || '–') +
    '</p><div class="actionrow">' +
    alt('wind-' + id, T('再试一次', 'Replay'), 'redo') +
    (id < 35
      ? btn('wind-' + (id + 1), T('下一关', 'Next'), 'sail')
      : btn('map', T('山河画册', 'Album'), 'book')) +
    '</div><div class="actionrow">' +
    act('windList', T('选关', 'Stages'), 'list') +
    act('map', T('回到画册', 'Voyages'), 'book') +
    '</div>'
  )
}
