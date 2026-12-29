'use strict'

let mode = 'story',
  chapter = 0,
  step = 0,
  task = null,
  stats = blankStats(),
  path = [],
  nodes = [],
  activePointer = null,
  dragPath = [],
  hover = -1

let total = 7,
  finished = !1,
  locked = !1,
  modal = '',
  previousModal = '',
  qIndex = -1,
  keysOn = !1,
  answerTime = 0,
  msgUntil = 0,
  rankEntry = null,
  rankNumber = null,
  friendAim = 0,
  trialLeft = 90,
  trialHearts = 3,
  started = !1,
  won = !1,
  reason = '',
  practiceList = []

let modalPage = 0,
  demoT = 0,
  demoAim = 0,
  demoNext = 0,
  demoIndex = -1,
  demoEnd = 0,
  raf = 0,
  lastT = 0

let inStep = 0,
  hitAt = 0,
  cursorX = 0.45,
  cursorY = 0.72,
  showAll = !1

let lang = 'zh',
  focusBefore = null,
  previewPage = !1

const en = () => 'en' === lang,
  T = (zh, eng) => (en() ? eng : zh)

const PATHS = {
  museum: '<path d="m3 8 9-5 9 5H3zM5 11v7m5-7v7m4-7v7m5-7v7M3 21h18"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14"/>',
  silent: '<path d="M3 9h4l5-4v14l-5-4H3z M16 9l6 6m-6 0 6-6"/>',
  book: '<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1zm0 0v14M5 9l4 .5M5 13l4 .5M15 9l4-.5M15 13l4-.5"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.18"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  redo: '<path d="M4 11a8 8 0 1 1 2 7 M4 5v6h6"/>',
  undo: '<path d="m9 5-6 6 6 6M3 11h10c5 0 7 3 7 8"/>',
  hint: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4M10 9l2 2 2-2m-2 2v6"/>',
  fish: '<path d="M3 6c8 1 6 13 17 9a12 12 0 0 0 3-3c-3-6-10-7-14-2l-6 7 1-6z M11 8l-1-3q5 0 7 2"/><circle cx="18" cy="11" r=".75" fill="currentColor"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  sail: '<path d="M2 13l10 3 10-3-5 6H7z M6 11l5-8 6 8z"/>',
  time: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 1 M10 2h4 M12 2v3"/>',
  trail: '<path d="M4 17Q3 6 14 10t6 10M4 17c4 0 4-3 1-4s-4 4-1 4zM12 6h8m0 0-3-3m3 3-3 3"/>',
  list: '<path d="M4 5h16M4 12h16M4 19h16"/>',
  cup: '<path d="M7 4h10v6a5 5 0 1 1-10 0zM7 6H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5M12 15v5m-5 1h10"/>',
  mic: '<path d="M7 10v1a5 5 0 0 0 10 0v-1M12 16v4M9 20h6"/><rect x="10" y="3" width="4" height="10" rx="2"/>',
}

const svg = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24">' + PATHS[k] + '</svg>'

function buttons() {
  const make = (id, s, label, txt = !1) => {
    const b = $(id)
    b.innerHTML = svg(s) + (txt ? '<span>' + label + '</span>' : '')
    b.setAttribute('aria-label', label)
    b.title = label
  }
  make(
    'audio',
    sounds.muted ? 'silent' : 'sound',
    sounds.muted ? T('打开声音', 'Sound on') : T('关闭声音', 'Sound off'),
  )
  make('atlas', 'book', T('游历与画册', 'Voyages & album'))
  make('pause', 'pause', T('暂停', 'Pause'))
  make('hint', 'hint', T('提示', 'Hint'), !0)
  make('back', 'undo', T('退一步', 'Undo'), !0)
  $('speaker').innerHTML = svg(sounds.muted ? 'silent' : 'sound')
  $('lesson').title = T('点夫子重听', 'Tap to listen')
  document.documentElement.lang = en() ? 'en' : 'zh-CN'
  document.title = T('孺子可教', 'River of Words')
}

function statusLine() {
  return 'wind' === mode
    ? T('借风行舟', 'Sail by Wind') + ' ' + (wind.id + 1) + ' / ' + total + ' · ' + windMoves()
    : 'trial' === mode
      ? T('一笔千里', 'Swift Passage') + ' ' + stats.score + ' · ' + Math.ceil(trialLeft) + 's'
      : 'practice' === mode
        ? T('温故知新', 'Review') + ' ' + (step + 1) + ' / ' + total
        : T(BOOK[chapter].name, BOOK[chapter].en) + ' ' + (step + 1) + ' / ' + total
}

function drawHUD() {
  const due = isDemo() ? 0 : dueList().length
  $('atlas').classList.toggle('due', due > 0)
  $('atlas').setAttribute(
    'aria-label',
    due
      ? T('游历与画册，有 ' + due + ' 个字可温习', 'Voyages, ' + due + ' words to review')
      : T('游历与画册', 'Voyages & album'),
  )
  if ('wind' === mode) {
    windHud()
    return
  }
  if (!task) {
    return
  }
  let q = BOOK[chapter],
    label =
      'story' === mode
        ? T(q.name, q.en)
        : 'trial' === mode
          ? T('一笔千里', 'Swift Passage')
          : T('温故知新', 'Review')
  $('level').innerHTML = label + '<span>' + (step + 1) + ' / ' + total + '</span>'
  $('route').innerHTML = Array.from(
    {
      length: total,
    },
    (_, i) => '<i class="' + (i < step || (finished && won) ? 'done' : i === step ? 'here' : '') + '"></i>',
  ).join('')
  $('meter').innerHTML =
    'trial' === mode
      ? svg('time') +
        '<div><span id="clock">' +
        Math.ceil(trialLeft) +
        's</span> · ' +
        stats.score +
        '<small>' +
        T('机会 ', 'Lives ') +
        trialHearts +
        (friendAim ? ' · ' + T('目标 ', 'Aim ') + friendAim : '') +
        '</small></div>'
      : svg('fish') + '<span>' + stats.carp + '</span>'
  $('hint').style.visibility = 'trial' === mode ? 'hidden' : 'visible'
  $('back').disabled = !path.length || locked || 'trial' === mode
  $('back').style.visibility = 'trial' === mode ? 'hidden' : 'visible'
  $('tip').innerHTML = tip()
}

function tip() {
  return 'practice' === mode
    ? T('点夫子可以重听', 'Tap the teacher to replay')
    : 'trial' === mode
      ? started
        ? T('答错三次，挑战结束', 'Three mistakes end the run')
        : T('第一次点灯开始计时', 'Time starts at your first tap')
      : 'chain' === task.kind
        ? T(
            '接到「' + task.to + '」 · 长路 ' + path.length + ' / ' + task.long,
            'End at ' + task.to + ' · Long route ' + path.length + '/' + task.long,
          )
        : carp.awake && !carp.caught && 0 === stats.carp
          ? T('顺手碰一碰金鲤', 'Touch the golden carp')
          : 'line' === task.kind
            ? T('按顺序点灯，也可以连划', 'Tap in order or swipe')
            : 'mix' === task.kind
              ? T('选出拼好的字', 'Find the combined character')
              : 'fill' === task.kind
                ? T('补上空缺的字', 'Fill in the missing word')
                : 0 === step && 0 === chapter
                  ? T('点亮「水」字灯', 'Tap the 水 lantern')
                  : T('点夫子，再听一次', 'Tap the teacher to listen')
}

function currentChar() {
  return path.length ? nodes[path[path.length - 1]].v.slice(-1) : task.from
}

function isValid(i) {
  return (
    !(i < 0 || !nodes[i] || path.includes(i)) &&
    ('chain' === task.kind ? nodes[i].v[0] === currentChar() : nodes[i].v === task.ans[path.length])
  )
}

function solutions() {
  let list = nodes.map((n, i) => i).filter(isValid)
  if ('chain' === task.kind) {
    function cost(head, used) {
      if (head === task.to) {
        return 0
      }
      let next = nodes.map((n, i) => i).filter((i) => !used.includes(i) && nodes[i].v[0] === head)
      return next.length ? 1 + Math.min(...next.map((i) => cost(nodes[i].v.slice(-1), [...used, i]))) : 999
    }
    list.sort((a, b) => cost(nodes[a].v.slice(-1), [...path, a]) - cost(nodes[b].v.slice(-1), [...path, b]))
  }
  return list
}

function paintPrompt() {
  if ('wind' === mode) {
    windHud()
    return
  }
  const t = task,
    listen = studyPrompt()
  let q = 'practice' !== mode || listen ? T(t.zh, t.en) : T('看拼音和意思选字', 'Match the pinyin and meaning.'),
    main = ''
  if ('find' === t.kind) {
    const word = t.ans[0]
    const see = ('story' === mode && (0 === chapter || 0 === step)) || inStep > 0 || t.reveal
    main =
      '<b class="sample">' +
      (see ? word : '？') +
      '</b> <small>' +
      LEX[word][0] +
      ' · ' +
      gloss(word) +
      '</small>'
  } else if ('fill' === t.kind || 'mix' === t.kind) {
    main = t.txt.replace('□', '<b class="rc">' + (path.length ? t.ans[0] : '＿') + '</b>')
  } else if ('chain' === t.kind) {
    const from = currentChar()
    main = '<b class="rc">' + from + '</b><em>' + T('接到', 'to') + '</em>' + t.to
    if (path.length) {
      const v = nodes[path[path.length - 1]].v
      main += '<em>· ' + v + (en() ? ' ' + gloss(v) : '') + '</em>'
    }
    q = T('找以「' + from + '」开头的词', 'Find a word starting with ' + from + '.')
    if (from === t.to && path.length) {
      main = '<b class="rc">' + t.from + '</b><em>' + T('接到', 'to') + '</em>' + t.to
      q = path.map((i) => nodes[i].v).join(' · ')
    }
  } else {
    const trip =
      'trial' !== mode &&
      (t.reveal ||
        (0 === chapter && 3 === step) ||
        (1 === chapter && 5 === step) ||
        (5 === chapter && 6 === step))
    main = t.ans
      .map((v, i) => {
        const cl = i < path.length ? 'taken' : i === path.length ? 'next' : 'fog'
        const show = i < path.length || trip || (i === path.length && inStep >= 2)
        return '<b class="slot ' + cl + '">' + (show ? v : '　') + '</b>'
      })
      .join('')
  }
  $('words').innerHTML = listen || '<span class="main">' + main + '</span><span class="q">' + q + '</span>'
  $('lesson').setAttribute('aria-label', T('夫子读给你听', 'Listen') + ' · ' + $('words').textContent)
  fitPrompt()
}

function fitPrompt() {
  const box = $('safe'),
    W = geom.w,
    H = geom.h,
    compact = H < 515
  const limit = Math.min(0.953 * W, Math.max(350, 0.66 * W), 660)
  $('lesson').style.maxWidth = limit + 'px'
  let size = clamp(Math.min(0.069 * W, 0.056 * H), 18, 33)
  let len = 'line' === task?.kind ? task.ans.join('').length : 0
  len >= 6 && (size = Math.min(size, Math.max(15, (limit - (compact ? 92 : 130)) / (len + 1))))
  box.style.setProperty('--item', size + 'px')
}

function lightBoard() {
  $('lamps').innerHTML = nodes
    .map((n, i) => {
      let py = LEX[n.v]?.[0],
        size = 1 === n.v.length ? '' : 2 === n.v.length ? '.715em' : '.56em'
      const s =
        '<span class="shell"><i class="paper"></i><span class="glyph" ' +
        (size ? 'style="font-size:calc(var(--fs)*' + parseFloat(size) + ')"' : '') +
        '>' +
        n.v +
        '</span>' +
        (py ? '<span class="py">' + py + '</span>' : '') +
        '<i class="tassel"></i></span><i class="pool"></i>'
      return (
        '<button class="lantern" data-idx="' +
        i +
        '" style="--phase:' +
        0.69 * -i +
        's" aria-label="' +
        n.v +
        (py ? ' ' + py : '') +
        '">' +
        s +
        '</button>'
      )
    })
    .join('')
  for (const [i, n] of nodes.entries()) {
    n.el = $('lamps').children[i]
  }
  'story' !== mode ||
    0 !== chapter ||
    0 !== step ||
    (!isDemo() && profile.marks[0]) ||
    nodes.find((n) => '水' === n.v).el.classList.add('guide')
  keysOn && choose(0)
}

function layout() {
  paintSize()
  const { w: W, h: H } = geom
  if (W <= 0 || H <= 0 || !task) {
    return
  }
  $('overlay').style.setProperty('--inside', H + 'px')
  if ('wind' === mode) {
    windLayout()
    return
  }
  const saf = $('safe'),
    s = saf.style,
    wide = W / H > 1.2,
    compact = H < 515,
    n = nodes.length,
    chain = 'chain' === task.kind,
    len = Math.max(...nodes.map((n) => n.v.length))
  saf.classList.toggle('compact', compact)
  saf.classList.toggle('micro', H < 356 && W < 654)
  saf.classList.toggle('narrow', W < 333)
  let rows = (n > 4 && W < 100 * n + 54) || (4 === n && W < 357 && H > 405) ? 2 : 1
  6 === n && W > 666 && H > 525 && !wide && (rows = 2)
  const cols = Math.ceil(n / rows),
    bandW = Math.min(0.937 * W, Math.max(3 === n ? 420 : 490, H * (wide ? 1.51 : 1.04)), 3 === n ? 780 : 1010)
  const cell = bandW / cols
  let py = H * (1 === rows ? 0.413 : 0.36)
  compact && (py = H * (wide ? 0.322 : 0.344))
  compact && W < 590 && H < 410 && (py = 0.355 * H)
  py = Math.max(compact ? (W < 610 ? 106 : 91) : 148, py)
  let h1 = compact ? clamp(0.12 * H, 34, 50) : clamp(0.161 * W, 48, 76)
  s.setProperty('--portrait', h1 + 'px')
  s.setProperty('--note', clamp(Math.min(0.041 * W, 0.04 * H), compact ? 12 : 13, 18) + 'px')
  s.setProperty('--callY', py + 'px')
  fitPrompt()
  const ph = $('lesson').offsetHeight,
    foot = compact ? 43 : 52
  let from = py + ph / 2 + (compact ? 7 : 17),
    to = H - foot - clamp(0.087 * H, 20, 93)
  let empty = to - from
  if (empty < 60 * rows && H > 255) {
    let shift = Math.min(65 * rows - empty, Math.max(0, py - (compact && W < 570 ? 83 : 61)))
    py -= Math.max(0, shift)
    from = py + ph / 2 + 6
    s.setProperty('--callY', py + 'px')
  }
  let hh = clamp(
    Math.min(0.157 * H, (to - from) / (1 === rows ? 1.14 : 2.34), cell * (len > 1 ? 0.91 : 1.02)),
    46,
    len > 1 ? 112 : 127,
  )
  let ww = clamp(Math.min(0.81 * cell, hh * (len > 1 ? 1.13 : 0.824)), 45, len > 1 ? 129 : 108)
  chain && (ww = Math.min(0.85 * cell, 1.11 * ww))
  let fs = clamp(Math.min(ww * (len > 1 ? 0.52 : 0.585), 0.487 * hh), 24, 61)
  let base = clamp((H - foot - 0.019 * H) / H, 0.745, 0.875)
  H < 450 && (base = 1 - 53 / H)
  geom.base = base
  s.setProperty('--lampH', hh + 'px')
  s.setProperty('--lampW', ww + 'px')
  s.setProperty('--fs', fs + 'px')
  const gap = Math.max(hh + 10, Math.min(1.37 * hh, to - from - hh))
  const center =
    1 === rows ? from + Math.max(0.54 * hh, 0.49 * (to - from)) : Math.max(from + (gap + hh) / 2, (from + to) / 2)
  for (let i = 0; i < n; i++) {
    let r = Math.floor(i / cols),
      j = i % cols,
      c = Math.min(n - r * cols, cols),
      x = W / 2 + (j - 0.5 * (c - 1)) * cell
    let y = center + (r - 0.5 * (rows - 1)) * gap
    1 === rows && (y += Math.min(0.155 * hh, Math.max(0, 0.28 * (to - from - hh))) * (j % 2 ? -1 : 0.52))
    const a = nodes[i]
    a.x = x / W
    a.y = y / H
    a.w = ww
    a.h = hh
    a.el.style.left = 100 * a.x + '%'
    a.el.style.top = 100 * a.y + '%'
  }
  const msgY = H < 460 ? Math.max(28, py - ph / 2 - 20) : Math.max(111, py - ph / 2 - 33)
  s.setProperty('--msgY', msgY + 'px')
  if (path.length) {
    const latest = nodes[path.at(-1)]
    if (latest && Number.isFinite(latest.x)) {
      const dest = vessel.queue.at(-1)
      if (dest) {
        dest.x = latest.x
        dest.y = latest.y
      } else {
        vessel.bx = latest.x
        vessel.by = latest.y
      }
    }
  }
  0.5 === vessel.bx && vessel.by > 0.72 && !path.length && (vessel.ay = vessel.by = vessel.y = geom.base)
  null !== activePointer && releasePointer()
  renderWorld(0)
}

function message(txt, time = 1.25) {
  $('message').textContent = txt
  msgUntil = animTime + time
}

function sayCurrent() {
  let k = task?.voice
  k || 'chain' !== task.kind || (k = currentChar())
  k && AUDIO_MAP[exampleAudio(k)]
    ? sounds.speak(exampleAudio(k))
    : 'chain' === task.kind
      ? message(T('从这一个字开始找词', 'Find a word that starts with this character.'))
      : sounds.play('paper', 0.25)
}

function removeHint() {
  for (const n of nodes) {
    n.el.classList.remove('guide', 'selected')
  }
}

function hint() {
  if ('wind' === mode) {
    windHint()
    return
  }
  if ('trial' === mode || locked) {
    return
  }
  const opt = solutions()
  if (opt.length) {
    stats.hinted = !0
    studyAssist = !0
    task.reveal = !0
    nodes[opt[0]].el.classList.add('guide')
    paintPrompt()
    layout()
    sayCurrent()
    'chain' === task.kind
      ? message(
          T(
            '用「' + currentChar() + '」开头，接到「' + task.to + '」',
            'Begin with ' + currentChar() + ', finish at ' + task.to + '.',
          ),
          1.75,
        )
      : message(T('看金色边框，再试一试', 'Try the lantern edged in gold.'))
    saveCourse()
  } else {
    undo()
  }
}

function undo() {
  if ('wind' === mode) {
    windUndo()
    return
  }
  if (locked || !path.length || 'trial' === mode) {
    return
  }
  const i = path.pop(),
    a = nodes[path[path.length - 1]]
  stats.score = Math.max(0, stats.score - nodes[i].award)
  nodes[i].el.classList.remove('used')
  nodes[i].el.disabled = !1
  removeHint()
  vessel.queue.length = 0
  sail(a ? a.x : 0.5, a ? a.y : geom.base, 0.24)
  sounds.play('paper')
  stats.combo = 0
  message('', 0)
  paintPrompt()
  drawHUD()
  layout()
  qIndex = -1
  saveCourse()
}

function takeFish(x, y) {
  if (!carp.awake || carp.caught || locked || !task || isDemo()) {
    return !1
  }
  if (Math.hypot((carp.x - x) * geom.w, (carp.y - y) * geom.h) > Math.max(28, 0.38 * geom.boat)) {
    return !1
  }
  carp.caught = !0
  carp.until = animTime
  stats.carp++
  stats.score += 50
  ripple(carp.x, carp.y, 1.1)
  sparkle(carp.x, carp.y, 26)
  sounds.play('carp', 0.32)
  pulse('medium')
  drawHUD()
  message(T('金鲤入画  +50', 'Golden carp  +50'), 1.05)
  path.length || sail(carp.x, carp.y, 0.24)
  saveCourse()
  return !0
}

function tryNode(i) {
  if (!task || locked || modal || !nodes[i] || path.includes(i) || finished) {
    return
  }
  const n = nodes[i],
    v = n.v
  started = !0
  if (!isValid(i)) {
    stats.wrong++
    stats.combo = 0
    inStep++
    pulse()
    ripple(n.x, n.y, 0.76, !1)
    sparkle(n.x, n.y, 6, !1)
    n.el.classList.remove('bad')
    n.el.offsetWidth
    n.el.classList.add('bad')
    if (!isDemo() && 'trial' !== mode && 'chain' !== task.kind) {
      for (let k of task.ans[path.length] || '') {
        LEX[k] && !profile.mistakes.includes(k) && profile.mistakes.push(k)
      }
    }
    if ('trial' === mode) {
      trialHearts--
      drawHUD()
      if (trialHearts <= 0) {
        endCourse(!1, 'wrong')
        return
      }
      message(T('还剩 ' + trialHearts + ' 次机会', 'Lives left · ' + trialHearts), 0.8)
    } else {
      'chain' === task.kind
        ? message(T('要从「' + currentChar() + '」开头', 'Start with ' + currentChar() + '.'), 1.2)
        : message(v + (gloss(v) ? ' · ' + gloss(v) : '') + '  ' + T('再想想', 'Try again'), 1.3)
      AUDIO_MAP[exampleAudio(v)] ? sounds.speak(exampleAudio(v)) : sounds.play('paper', 0.27)
      if (inStep >= 2) {
        let j = solutions()[0]
        null != j && nodes[j].el.classList.add('guide')
      }
      paintPrompt()
      saveCourse()
    }
    return
  }
  qIndex = -1
  removeHint()
  n.el.classList.add('used')
  n.el.disabled = !0
  pulse()
  ripple(n.x, n.y)
  sparkle(n.x, n.y, 14)
  sail(n.x, n.y, 0.27)
  sounds.play('drop', 0.33)
  const fast = path.length > 0 && animTime - hitAt < 1.1
  hitAt = animTime
  stats.combo = fast ? stats.combo + 1 : 1
  stats.high = Math.max(stats.high, stats.combo)
  n.award = 100 + 15 * (stats.combo - 1)
  stats.score += n.award
  path.push(i)
  if (!isDemo()) {
    if ('trial' !== mode) {
      for (const c of v) {
        remember(c)
      }
    }
    'practice' === mode && assess(v)
  }
  let done = 'chain' === task.kind ? currentChar() === task.to : path.length === task.ans.length
  if ('chain' === task.kind) {
    if (path.length >= task.long && done) {
      stats.long = !0
      stats.score += 180
    } else {
      done || solutions().length
        ? done || message(v + ' · ' + gloss(v), 0.86)
        : message(T('这里走不通，退一步再试', 'No link here. Undo one step.'), 2)
    }
  }
  done ||
    'chain' === task.kind ||
    (fast ? message(T(stats.combo + ' 字连舟', stats.combo + ' in a row'), 0.64) : message('', 0))
  paintPrompt()
  drawHUD()
  if (done) {
    locked = !0
    demoIndex = -1
    hover = -1
    let feedback = v
    feedback =
      'chain' === task.kind
        ? stats.long
          ? T('长路贯通  +180', 'Long route  +180')
          : T('接龙过桥', 'Across the bridge')
        : 'line' === task.kind
          ? task.ans.join('')
          : 'mix' === task.kind
            ? task.txt + '   ' + v
            : v + (LEX[v] ? '  ' + LEX[v][0] + ' · ' + gloss(v) : '')
    message(feedback, 'trial' === mode ? 0.54 : 1.52)
    if ('chain' === task.kind) {
      $('tip').textContent = T('已接到终点', 'Chain complete')
      sounds.play('carp', 0.41)
    } else {
      'trial' !== mode && sounds.voice?.key !== task.voice && sayCurrent()
    }
    paintEvent(task.fx)
    let linger = 'leak' === task.fx || 'fish' === task.fx || 'birds' === task.fx ? 1.85 : 1.48
    if (
      'story' === mode &&
      !isDemo() &&
      !sounds.muted &&
      'running' === sounds.ctx?.state &&
      AUDIO_MAP[task.voice]
    ) {
      const remaining =
        sounds.voice?.key === task.voice ? sounds.voice.end - sounds.ctx.currentTime : AUDIO_MAP[task.voice][2]
      linger = Math.max(linger, remaining + 0.18)
      linger > 1.83 && ($('tip').textContent = T('轻点水面继续', 'Tap the water to continue'))
    }
    'trial' === mode && (linger = 0.53)
    isDemo() && (linger = 0 === step ? 0.54 : 0.96)
    answerTime = animTime + linger
    $('back').disabled = !0
    $('hint').disabled = !0
  }
  keysOn && !locked && choose(0)
  locked || 'story' !== mode || saveCourse()
}

function saveCourse() {
  if (!isDemo() && !Journey.preserve) {
    if ('story' === mode) {
      profile.chapter = chapter
      profile.step = step
      profile.foundFish = carp.caught ? 10 * chapter + step : -1
      profile.link =
        path.length && !locked
          ? {
              c: chapter,
              k: step,
              tiles: nodes.map((n) => n.v),
              steps: path.map((i) => [i, nodes[i].award]),
              shown: !!task.reveal,
              miss: inStep,
            }
          : null
      profile.stats = {
        ...stats,
        score: Math.max(0, stats.score - path.reduce((acc, i) => acc + (nodes[i]?.award || 0), 0)),
        combo: 0,
      }
    }
    storeProgress()
  }
}

function setupStep(first = !1, restore = !1) {
  locked = !1
  inStep = 0
  studyAssist = !1
  hover = -1
  qIndex = -1
  demoIndex = -1
  started = started || 'trial' !== mode
  msgUntil = 0
  answerTime = 0
  $('message').textContent = ''
  $('hint').disabled = !1
  releasePointer()
  if ('trial' === mode) {
    const pair = TRIAL[step]
    chapter = pair[0]
    task = {
      ...BOOK[chapter].steps[pair[1]],
    }
  } else {
    task =
      'practice' === mode
        ? practiceTask(practiceList[step])
        : {
            ...BOOK[chapter].steps[step],
          }
  }
  path = []
  nodes = task.opts.map((v) => ({
    v,
    x: 0.5,
    y: 0.62,
    award: 0,
  }))
  scene(chapter)
  let keep = 'story' === mode && restore && !isDemo() ? profile.link : null
  !keep ||
    (keep.c === chapter &&
      keep.k === step &&
      Array.isArray(keep.tiles) &&
      Array.isArray(keep.steps) &&
      keep.tiles.slice().sort().join('|') === task.opts.slice().sort().join('|')) ||
    (keep = null)
  keep
    ? nodes.sort((a, b) => keep.tiles.indexOf(a.v) - keep.tiles.indexOf(b.v))
    : !isDemo() && 'story' === mode && profile.marks[chapter] && shuffle(nodes)
  lightBoard()
  if (keep) {
    for (const pair of keep.steps) {
      if (!Array.isArray(pair)) {
        break
      }
      const [i, award] = pair
      if (!Number.isInteger(i) || !isValid(i) || !Number.isFinite(award) || award > 400 || award < 0) {
        break
      }
      if ('chain' === task.kind ? nodes[i].v.slice(-1) === task.to : path.length + 1 >= task.ans.length) {
        break
      }
      const n = nodes[i]
      n.award = award
      n.el.classList.add('used')
      n.el.disabled = !0
      stats.score += award
      path.push(i)
    }
    inStep = keep.miss || 0
    task.reveal = !!keep.shown
    hitAt = -4
    if (keysOn) {
      qIndex = -1
      choose(0)
    }
  }
  drawHUD()
  paintPrompt()
  layout()
  resetBoat(first || 'trial' === mode)
  if (keep && path.length) {
    const end = nodes[path.at(-1)]
    vessel.x = vessel.ax = vessel.bx = end.x
    vessel.y = vessel.ay = vessel.by = end.y
    renderWorld(0)
  }
  'story' === mode &&
    !isDemo() &&
    step > 0 &&
    ('line' === task.kind || 'chain' === task.kind || 1 === step) &&
    (first && profile.foundFish === 10 * chapter + step && stats.carp ? (carp.caught = !0) : wakeCarp())
  drawHUD()
  ;(first && !sounds.ctx && 'practice' !== mode) ||
    ('trial' === mode
      ? sounds.play('paper', 0.28)
      : 'find' === task.kind || 'line' === task.kind || 'fill' === task.kind || 'mix' === task.kind
        ? sayCurrent()
        : sounds.play('paper', 0.3))
  if (isDemo()) {
    demoAim = animTime
    demoNext = animTime + (first ? 0.34 : 0.75)
  }
  isDemo() || 'story' !== mode || saveCourse()
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
}

function nextStep() {
  locked = !1
  answerTime = 0
  if (isDemo() || 'story' !== mode || !Journey.riverWin()) {
    if (isDemo() && step >= 4) {
      finished = !0
      demoEnd = animTime + 1.1
    } else if (step + 1 >= total) {
      endCourse(!0)
    } else {
      step++
      setupStep()
    }
  }
}

function start(kind, c = 0, k = 0, resume = !1) {
  sounds.stop()
  modal = ''
  previousModal = ''
  $('overlay').hidden = !0
  $('safe').inert = !1
  chapter = c
  mode = kind
  step = k
  windDown = null
  $('safe').classList.remove('aural')
  $('safe').classList.toggle('wind', 'wind' === mode)
  $('safe').classList.remove('sidewind')
  total = 'trial' === kind ? TRIAL.length : 'practice' === kind ? practiceList.length : BOOK[chapter].steps.length
  stats = resume
    ? {
        ...blankStats(),
        ...profile.stats,
      }
    : blankStats()
  won = !1
  finished = !1
  locked = !1
  trialLeft = 90
  trialHearts = 3
  started = !1
  rankEntry = null
  rankNumber = null
  friendAim = 0
  boundsCheck()
  buttons()
  if ('wind' === mode) {
    stats = blankStats()
    windSetup(k, resume)
  } else {
    wind = null
    setupStep(!0, resume)
  }
  if (isDemo()) {
    $('ghost').className = 'ghost'
    demoT = animTime
    cursorX = 0.35
    cursorY = geom.base
    vessel.x = vessel.ax = vessel.bx = 0.35
    sail(0.5, geom.base - 0.015, 0.41)
    ripple(0.35, geom.base, 0.9)
  } else {
    $('ghost').className = 'ghost'
    sounds.sync()
  }
  document.body.classList.toggle('paused', !1)
}

function boundsCheck() {
  'story' === mode && (step < 0 || step >= total || !Number.isInteger(step)) && (step = 0)
  Number.isFinite(stats.score) || (stats.score = 0)
}

function resetScene() {
  Journey.leave()
  if (isDemo()) {
    start('story')
  } else {
    const c = BOOK[profile.chapter] ? profile.chapter : 0
    start('story', c, profile.step || 0, !0)
    Journey.first()
  }
}

function endCourse(ok, why = '') {
  if (finished) {
    return
  }
  locked = !0
  answerTime = 0
  finished = !0
  won = ok
  reason = why
  releasePointer()
  if (isDemo()) {
    demoEnd = animTime + 1
    return
  }
  let stars = 1
  if ('story' === mode) {
    let flags = 1 | (stats.wrong || stats.hinted ? 0 : 2) | (stats.carp >= 2 && stats.long ? 4 : 0)
    stats.flags = flags
    stars = bits(flags)
    profile.marks[chapter] = (profile.marks[chapter] || 0) | flags
    profile.scores = profile.scores || []
    profile.scores[chapter] = Math.max(stats.score, profile.scores[chapter] || 0)
    profile.link = null
    profile.chapter = Math.min(BOOK.length - 1, chapter + 1)
    profile.step = 0
    profile.stats = blankStats()
    chapter === BOOK.length - 1 &&
      (profile.chapter = profile.marks.findIndex((m) => !m) >= 0 ? profile.marks.findIndex((m) => !m) : 0)
  } else if ('trial' === mode) {
    if (ok) {
      stats.score += Math.ceil(10 * trialLeft) + 160 * trialHearts
      profile.sprintCleared = !0
    }
    stars = trialHearts
    profile.best = Math.max(profile.best, stats.score)
  } else {
    'practice' === mode && ok && (profile.reviewCleared = !0)
  }
  storeProgress()
  sounds.play(ok ? 'seal' : 'paper', 0.39)
  if ('story' === mode && Journey.river) {
    Journey.award()
  } else if ('story' === mode) {
    modalPage = chapter
    previewPage = !1
    openModal('page')
  } else {
    openModal('result')
  }
}

function bits(n) {
  return (1 & n) + ((n >> 1) & 1) + ((n >> 2) & 1)
}

function demo() {
  const ghost = $('ghost')
  if (finished) {
    ghost.className = 'ghost'
    animTime >= demoEnd && resetScene()
    return
  }
  if (animTime - demoT > 22) {
    resetScene()
    return
  }
  if (locked) {
    ghost.className = 'ghost'
    return
  }
  demoIndex < 0 && (demoIndex = solutions()[0])
  const n = nodes[demoIndex]
  if (!n) {
    return
  }
  let p = clamp((animTime - demoAim) / Math.max(0.015, demoNext - demoAim - 0.15), 0, 1)
  p = p * p * (3 - 2 * p)
  ghost.style.left = 100 * (cursorX + (n.x - cursorX) * p) + '%'
  ghost.style.top = 100 * (cursorY + (n.y - cursorY) * p) + '%'
  ghost.className = 'ghost on' + (p >= 0.99 ? ' press' : '')
  if (animTime >= demoNext) {
    cursorX = n.x
    cursorY = n.y
    tryNode(demoIndex)
    demoIndex = -1
    demoAim = animTime
    demoNext = animTime + 0.74
  }
}

const act = (action, title, icon = '', cl = 'soft') =>
  '<button class="' + cl + '" data-act="' + action + '">' + (icon ? svg(icon) : '') + title + '</button>'

const btn = (action, title, icon = '') => act(action, title, icon, 'primary')

const alt = (action, title, icon = '') => act(action, title, icon, 'secondary')

const bar = (title, close = 'close') =>
  '<div class="bar"><h2>' +
  title +
  '</h2><button class="icon" data-act="' +
  close +
  '" aria-label="' +
  T('返回', 'Back') +
  '">' +
  svg('close') +
  '</button></div>'

const note = (title, sub = '') =>
  '<div class="note"><img src="art/master.webp" alt="孔子"><div><p>' +
  title +
  '</p>' +
  (sub ? '<p class="sub">' + sub + '</p>' : '') +
  '</div></div>'

function badges(flags) {
  return (
    '<div class="badges">' +
    [
      [1, '渡', T('通关', 'Cross')],
      [2, '清', T('无误无提示', 'Unassisted')],
      [4, '锦', T('长路与两鲤', 'Long path + 2 carp')],
    ]
      .map(([f, c, x]) => '<span class="' + (flags & f ? 'on' : '') + '"><i>' + c + '</i>' + x + '</span>')
      .join('') +
    '</div>'
  )
}

function scores() {
  return ''
}

function scrollTitle(i) {
  return T(BOOK[i].name, BOOK[i].en)
}

function openModal(name) {
  modal || (focusBefore = document.activeElement)
  modal !== name && (previousModal = modal)
  releasePointer()
  modal = name
  'pause' !== name && 'windResult' !== name && sounds.stop()
  $('safe').inert = !0
  $('overlay').hidden = !1
  document.body.classList.add('paused')
  showSheet()
  sounds.sync()
  'page' !== name || previewPage || sounds.speak('poem' + modalPage)
}

function closeModal() {
  if (!Journey.close() && modal) {
    if ('readPanels' !== modal) {
      if ('readArt' !== modal) {
        if ('readGame' !== modal) {
          if ('readVol' !== modal && 'readStories' !== modal) {
            if ('readHome' !== modal) {
              if ('talePage' !== modal) {
                if ('diary' !== modal) {
                  if ('detail' !== modal) {
                    if ('museum' !== modal) {
                      if ('exhibit' !== modal && 'sayings' !== modal) {
                        if ('brush' !== modal) {
                          if (finished) {
                            if ('page' === modal && previewPage) {
                              previewPage = !1
                              openModal('map')
                              return
                            }
                            if ('wind' === mode) {
                              openModal('windResult')
                              return
                            }
                            if ('result' !== modal && 'story' !== mode) {
                              openModal('result')
                              return
                            }
                            if ('story' === mode && ('page' !== modal || previewPage)) {
                              previewPage = !1
                              modalPage = chapter
                              openModal('page')
                              return
                            }
                          } else {
                            'pause' !== modal && sounds.stop()
                            modal = ''
                            $('safe').inert = !1
                            $('overlay').hidden = !0
                            document.body.classList.toggle('paused', !1)
                            sounds.sync()
                            focusBefore &&
                              keysOn &&
                              focusBefore.focus({
                                preventScroll: !0,
                              })
                            lastT = performance.now()
                            renderWorld(0)
                          }
                        } else {
                          openModal(brushBack)
                        }
                      } else {
                        openModal('museum')
                      }
                    } else {
                      openModal('map')
                    }
                  } else {
                    artAct('artBack')
                  }
                } else {
                  storyAct('diaryBack')
                }
              } else {
                openModal('diary')
              }
            } else {
              leafMove('map')
            }
          } else {
            leafMove('readHome')
          }
        } else {
          leafMove(leafOrigin)
        }
      } else {
        openModal(gazeFrom)
      }
    } else {
      panels.back()
    }
  }
}

function library() {
  const group = [
    ...new Set(
      BOOK.map((s) => s.steps.map((o) => o.opts.join('')).join('') + s.poem.join('')).join('') +
        WIND_MAPS.map((s) => s.name).join('') +
        CABINET.map((s) => s.char).join('') +
        JOURNAL.map((s) => s.char).join(''),
    ),
  ]
  return group.filter((k) => LEX[k])
}

function showSheet() {
  if (Journey.draw()) {
    return
  }
  let box = $('sheet'),
    body = '',
    wide = !1,
    top = ''
  const count = profile.marks.filter(Boolean).length,
    marks = profile.marks.reduce((s, f) => s + bits(f || 0), 0)
  if (modal.startsWith('read')) {
    body = leafDraw()
    wide = !0
  } else if ('diary' === modal) {
    body = diaryMenu()
  } else if ('talePage' === modal) {
    body = journalPage()
    wide = !0
  } else if ('museum' === modal) {
    body = galleryMenu()
  } else if ('exhibit' === modal) {
    body = galleryPage()
    wide = !0
  } else if ('sayings' === modal) {
    body = sayingPage()
  } else if ('detail' === modal) {
    body = detailPage()
    wide = !0
  } else if ('brush' === modal) {
    body = brushPage()
  } else if ('windList' === modal) {
    body = windMenu()
  } else if ('windResult' === modal) {
    body = windResult()
  } else if ('pause' === modal) {
    body =
      bar(T('泊舟小憩', 'Paused')) +
      '<p>' +
      statusLine() +
      '</p>' +
      note(
        T(
          '顺着字灯连划，船会跟着你的手走。试试从金鲤身上划过。',
          'Trace through the lanterns. Run your finger over a golden carp to catch it.',
        ),
      ) +
      btn('close', T('继续行舟', 'Resume'), 'sail') +
      '<div class="toolgrid">' +
      alt('map', T('游历与画册', 'Voyages'), 'book') +
      alt('reset', T('本局重来', 'Restart'), 'redo') +
      act('lang', T('English 引导', '中文引导')) +
      act('music', profile.music ? T('配乐已开', 'Music on') : T('配乐已关', 'Music off')) +
      act(
        'mute',
        profile.sound ? T('声音已开', 'Sound on') : T('声音已关', 'Sound off'),
        profile.sound ? 'sound' : 'silent',
      ) +
      act('help', T('怎么玩', 'How to play'), 'hint') +
      '</div><div class="credits">' +
      T(
        '孺子可教 · 首册　|　方向键选灯，空格确认，P 暂停。',
        'River of Words · Book I  |  Arrows to choose, Space to select, P to pause.',
      ) +
      '</div>'
  } else if ('map' === modal) {
    wide = !0
    body =
      bar(T('山河画册', 'Voyages')) +
      '<div class="bar sub"><span>' +
      T('诗画 ', 'Poems ') +
      count +
      ' / 6　' +
      T('印记 ', 'Seals ') +
      marks +
      ' / 18</span><span>' +
      T('拾字 ', 'Characters ') +
      profile.seen.length +
      '</span></div><div class="mapgrid">' +
      BOOK.map((q, i) => {
        const locked = i > 0 && !profile.marks[i - 1] && !profile.marks[i],
          flags = profile.marks[i] || 0
        return (
          '<button data-act="chapter-' +
          i +
          '" class="' +
          ('story' !== mode || chapter !== i || finished ? '' : 'active') +
          '" style="--pic:url(' +
          artPath(i) +
          ')" ' +
          (locked ? 'disabled' : '') +
          '>' +
          (locked ? svg('lock') : '') +
          '<strong>' +
          scrollTitle(i) +
          '</strong><small>' +
          q.title +
          '</small><div class="seals">' +
          [1, 2, 4].map((f) => '<i class="' + (flags & f ? 'got' : '') + '"></i>').join('') +
          '</div></button>'
        )
      }).join('') +
      '</div><div class="actionrow">' +
      alt(
        'words',
        dueList().length
          ? T('温习 ' + dueList().length + ' 字', 'Review · ' + dueList().length)
          : T('我的字帖', 'My words'),
        'book',
      ) +
      btn('trialInfo', T('一笔千里', 'Swift Passage'), 'time') +
      '</div><div class="actionrow places">' +
      btn('windList', T('借风行舟 · 36 盘', 'Sail by Wind · 36'), 'sail') +
      alt('museum', T('博物小馆', 'Museum'), 'museum') +
      '</div><div class="leafPair mapRead">' +
      alt('diary', walkLabel(), 'book') +
      alt('reader', T('听读长卷', 'Read along'), 'sound') +
      '</div><div class="actionrow">' +
      act('lang', T('English 引导', '中文引导')) +
      act('help', T('玩法', 'Guide'), 'hint') +
      (6 === count ? act('tale', T('孺子可教', 'Behind the title')) : '') +
      '</div>' +
      scores() +
      '<p class="sub">' +
      T(
        '点已获诗画可重听或重游。通关后，下一卷会展开。',
        'Open collected poems to listen again or replay. Finish a scene to unlock the next one.',
      ) +
      '</p>'
  } else if ('help' === modal) {
    body =
      bar(T('夫子的小提示', 'A few river tips'), 'map') +
      note(
        T(
          '点我听普通话。想试着读一遍，就等我读完，自己跟着读。',
          'Tap my portrait for Mandarin. Try saying the line after I finish.',
        ),
      ) +
      '<p>' +
      T(
        '点同一个字，再看它怎样进到句子里。多个空格时，可以逐一点，也可以一次划过。金色边框是提示。',
        'Match a character, then use it in a sentence. Tap or trace in order. Gold outlines show a hint.',
      ) +
      '</p><p>' +
      T(
        '接龙时，把前一个词的最后一个字当作下一个词的开头。试试「山水、水田、田里」。绕得远，有机会拿锦印。',
        'Chain the last character to the next first one. Try 山水, 水田, 田里. Look for a longer route to earn a seal.',
      ) +
      '</p>' +
      badges(7) +
      '<p class="sub">' +
      T(
        '锦印要求在接龙中达到指定长度，再在同一章碰到两尾金鲤。印记可以分次收集。',
        'Take the long word path and touch two carp in the same chapter for the third seal. Each seal stays earned.',
      ) +
      '</p>' +
      btn('map', T('回到画册', 'Back to voyages')) +
      '<p class="credits">' +
      T(
        '孔子是本作的故事引路人。导读为现代创作。古诗选句和《论语·学而》引文另列。画面与声音为本作生成与制作。',
        'Confucius is our fictional guide. Commentary is new. Literary excerpts are identified separately. Art and audio were generated for this game.',
      ) +
      '</p>'
  } else if ('trialInfo' === modal) {
    body =
      bar(T('一笔千里', 'Swift Passage'), 'map') +
      '<p>' +
      T(
        '十道连灯，九十秒。第一盏灯被点亮时开始计时。失误三次即靠岸。',
        'Ten lines in 90 seconds. The clock starts with your first choice. Three mistakes end the run.',
      ) +
      '</p>' +
      note(
        T(
          '请按意思把字词连成句。连得快有加分，通关再按余时和剩余机会加分。',
          'Build the lines in order. Link quickly for a bonus, then earn extra points for time and chances left.',
        ),
      ) +
      '<p class="sub">' +
      T(
        '每盏 100 分。同一句内，间隔不足 1.1 秒，依次得 100、115、130 分，之后每盏再加 15 分。通关每余一秒加 10 分，每余一次机会加 160 分。',
        'Link within 1.1 s in one line for 100, 115, 130 points and so on. After a gap, start at 100 again. Finish for 10 per second left and 160 per life.',
      ) +
      '</p><p>' +
      T('个人最好 ', 'Personal best ') +
      profile.best +
      '</p>' +
      scores() +
      btn('trial', T('开始挑战', 'Start challenge'), 'time') +
      act('map', T('回到画册', 'Back to voyages'))
  } else if ('words' === modal) {
    const pending = dueList(),
      list = showAll
        ? library()
        : [...new Set([...profile.mistakes, ...profile.seen, '水', '山', '月'])].filter((k) => LEX[k])
    body =
      bar(T('我的字帖', 'My words'), 'map') +
      '<p class="sub">' +
      T(
        '待温习 ' + pending.length + ' 字，以朱色标出。点字听读音、例词或原诗。',
        'Due today · ' + pending.length + ' in red. Tap for a reading, word or verse.',
      ) +
      '</p>' +
      act(
        'wordSet',
        showAll
          ? T('只看遇见的字', 'Show my words')
          : T('看全册 ' + library().length + ' 字', 'See all ' + library().length + ' characters'),
        'book',
      ) +
      '<div class="collection">' +
      list
        .map(
          (k) =>
            '<button data-act="read-' +
            k +
            '" class="' +
            (pending.includes(k) ? 'em' : '') +
            '"><b>' +
            k +
            '</b><small>' +
            LEX[k][0] +
            '</small></button>',
        )
        .join('') +
      '</div><p id="meaning" class="center" role="status">' +
      T('选一个字', 'Choose a character') +
      '</p>' +
      btn(
        'review',
        sounds.muted ? T('温故知新 · 看义辨字', 'Review by meaning') : T('温故知新 · 听音辨字', 'Review by ear'),
        sounds.muted ? 'book' : 'sound',
      ) +
      act('brush', T('描一描「山」 · 自选', 'Optional · Trace 山'))
  } else if ('page' === modal) {
    let p = BOOK[modalPage],
      i = modalPage,
      final = i === BOOK.length - 1
    top =
      '<button class="banner" data-act="artFind" style="--pic:url(packs/' +
      LEAF_ART[i] +
      '.webp)"><span class="zoomText">' +
      T('画里寻字', 'Look closer') +
      '</span><div><h2>' +
      p.title +
      '</h2><span class="author">' +
      T(p.author + ' · 节选', p.by + ' · Excerpt') +
      '</span></div><i class="chop">' +
      (profile.details?.[i] ? '赏' : '藏') +
      '</i></button>'
    body =
      '<div class="poem">' +
      p.poem
        .map((v, k) => '<div><b>' + v + (k ? '。' : '，') + '</b><small>' + p.py[k] + '</small></div>')
        .join('') +
      '</div>' +
      (en() ? '<p class="sub center">' + p.translation + '</p>' : '') +
      '<div class="actionrow">' +
      alt('poem', T('听诗跟读', 'Listen & repeat'), 'sound') +
      alt('talk', T('夫子讲画', 'Hear the guide'), 'book') +
      '</div><div class="actionrow">' +
      (previewPage
        ? btn('revisit', T('重游此景', 'Play again'), 'redo')
        : btn(
            final ? 'tale' : 'next',
            final
              ? T('听名字的来历', 'The title story')
              : T('前往' + BOOK[i + 1].name, 'Next · ' + BOOK[i + 1].en),
            'sail',
          )) +
      act('map', T('画册', 'Album'), 'book') +
      '</div>' +
      (i >= 2 ? walkLink(i - 2) : '') +
      badges(profile.marks[i] || 0) +
      act('windList', T('借风行舟 · 试试走最短路', 'Sail by Wind · Find a shorter path'), 'sail') +
      note(T(p.talk, p.english), p.artNote[en() ? 1 : 0]) +
      (previewPage
        ? ''
        : '<p class="sub center">' +
          T('本次得分 ', 'Score ') +
          stats.score +
          ' · ' +
          T('最长连击 ', 'Best chain ') +
          stats.high +
          ' · ' +
          T('金鲤 ', 'Carp ') +
          stats.carp +
          '</p>') +
      (0 === i ? act('brush', T('自选 · 三笔写个山', 'Optional · Write 山')) : '') +
      (5 === i
        ? '<p class="sub">' +
          T(
            '送别句取自《论语·学而》。“有朋自远方来，不亦乐乎？”',
            'The farewell comes from the Analects 1.1. How joyful when friends come from afar!',
          ) +
          '</p>'
        : '') +
      (previewPage ? '' : act('revisit', T('重游此景', 'Play again'), 'redo'))
  } else if ('tale' === modal) {
    top =
      '<div class="banner" style="--pic:url(packs/bridge.webp)"><div><h2>' +
      T('孺子可教', 'A pupil worth teaching') +
      '</h2><span class="author">' +
      T('据《史记·留侯世家》改写', 'Adapted from Records of the Grand Historian, ch. 55') +
      '</span></div></div>'
    body =
      note(
        T(
          '年轻的张良在桥上遇见一位老人。老人把鞋掉到桥下，让张良去捡。',
          'Young Zhang Liang met an old man on a bridge. The man dropped his shoe and asked him to fetch it.',
        ),
      ) +
      '<p>' +
      T(
        '张良起初很惊讶，还是下桥捡回鞋，又帮老人穿上。后来老人折回来，说出了这句话。',
        'Zhang Liang was surprised. He brought the shoe back and helped the man put it on. The man walked back to say these words.',
      ) +
      '</p><div class="poem"><b>孺子可教矣。</b><small>rú zǐ kě jiào yǐ</small></div><p class="sub">' +
      T(
        '意思是这个年轻人值得教导。说这话的是桥上的老人。孔夫子为你讲的是后世的故事。',
        '“This young person is worth teaching.” The old man said it. Our guide tells a story from long after his lifetime.',
      ) +
      '</p><div class="actionrow">' +
      alt('readTale', T('听故事', 'Listen'), 'sound') +
      alt('askTale', T('想一想', 'Reflect'), 'hint') +
      '</div><p id="promptTale" hidden></p>' +
      btn('map', T('收好画卷', 'See the album'), 'book') +
      act('trialInfo', T('挑战一笔千里', 'Try Swift Passage'), 'time')
  } else if ('result' === modal) {
    let trial = 'trial' === mode
    body =
      '<h2 class="center">' +
      (trial
        ? won
          ? T('一笔千里', 'Across the river')
          : 'timeout' === reason
            ? T('夜色已深', 'Time is up')
            : T('暂泊岸边', 'Time to dock')
        : T('温故知新', 'Words revisited')) +
      '</h2><div class="bigscore">' +
      stats.score +
      '</div><p class="center">' +
      (trial ? T('个人最好 ', 'Personal best ') + profile.best + ' · ' : '') +
      T('最长连击 ', 'Best chain ') +
      stats.high +
      '</p>' +
      note(
        trial && !won
          ? T(
              '刚才这句是「' + task.ans.join('') + '」。先听一遍，再上船。',
              'The last line was ' + task.ans.join('') + '. Listen, then try again.',
            )
          : T(
              trial ? '十道都过了，真好。' : '独立认出 ' + correctAlone + ' / ' + total + '。明天再来看一眼吧。',
              trial
                ? 'All ten lines, well done!'
                : 'Without hints · ' + correctAlone + ' / ' + total + '. Visit your words again tomorrow.',
            ),
      ) +
      (trial && !won ? act('listen', T('听上一句', 'Hear the line'), 'sound') : '') +
      scores() +
      '<div class="actionrow">' +
      alt('map', T('画册', 'Voyages'), 'book') +
      btn('reset', T('再来一次', 'Play again'), 'redo') +
      '</div>'
  }
  box.className = top ? 'page' : wide ? 'wide' : ''
  box.dataset.page = modal
  $('overlay').style.setProperty('--inside', geom.h + 'px')
  box.innerHTML = top + '<div class="block">' + body + '</div>'
  box.scrollTop = 0
  Journey.after()
  'brush' === modal && brushBind()
  keysOn && focusModal(0)
}

function doAct(action, point) {
  if (!riverSession.ready || isDemo()) {
    return
  }
  sounds.ensure()
  let [key, arg] = action.split('-')
  if (!Journey.handle(key, arg)) {
    if (key.startsWith('art')) {
      artAct(key, point)
    } else if ('reader' === key || key.startsWith('rd')) {
      leafActs(key, arg)
    } else {
      switch (key) {
        case 'listen':
          if (sounds.muted) {
            message(T('点右上角声音图标开启听读', 'Turn sound on at the top to listen.'), 1.9)
            return
          }
          sayCurrent()
          break

        case 'mute':
          profile.sound = !profile.sound
          profile.sound || sounds.stop()
          sounds.sync()
          sounds.muted || sounds.play('drop')
          storeProgress()
          buttons()
          syncAural()
          modal && showSheet()
          break

        case 'music':
          profile.music = !profile.music
          profile.music ? sounds.tune() : sounds.stopMusic()
          storeProgress()
          showSheet()
          break

        case 'lang':
          lang = en() ? 'zh' : 'en'
          profile.locale = lang
          storeProgress()
          buttons()
          drawHUD()
          paintPrompt()
          layout()
          showSheet()
          break

        case 'pause':
          openModal('pause')
          break

        case 'close':
          closeModal()
          break

        case 'reset':
          'practice' === mode
            ? startReview()
            : 'wind' === mode
              ? start('wind', chapter, wind.id)
              : start(mode, 'story' === mode ? chapter : 0)
          break

        case 'hint':
          hint()
          break

        case 'undo':
          undo()
          break

        case 'windList':
          windGroup = 'wind' === mode ? Math.floor(wind.id / 6) : 'page' === modal ? modalPage : chapter
          openModal('windList')
          break

        case 'region':
          windGroup = Number(arg)
          showSheet()
          break

        case 'wind':
          start('wind', Math.floor(Number(arg) / 6), Number(arg))
          break

        case 'sailResume':
          profile.sail && start('wind', Math.floor(profile.sail.id / 6), profile.sail.id, !0)
          break

        case 'windListen':
          sounds.speak(WWORDS[wind.id])
          break

        case 'windGoal':
          wind.goal = !wind.goal
          wind.helper = -1
          windHud()
          windSave()
          message(
            wind.goal
              ? T('先经过金鲤，再集齐字', 'Catch the carp before the last lamp.')
              : T('用最少的步数收齐字', 'Use as few moves as possible.'),
            1.5,
          )
          break

        case 'windDir':
          windPush(Number(arg))
          break

        case 'map':
          openModal('map')
          sounds.play('paper')
          break

        case 'wordSet':
          showAll = !showAll
          showSheet()
          break

        case 'words':
          showAll = !1
          openModal(key)
          break

        case 'trialInfo':
        case 'help':
          openModal(key)
          break

        case 'chapter': {
          let j = Number(arg)
          if (profile.marks[j]) {
            modalPage = j
            previewPage = !0
            openModal('page')
          } else {
            'story' !== mode || chapter !== j || finished
              ? j === profile.chapter
                ? start('story', j, profile.step, !0)
                : (0 === j || profile.marks[j - 1]) && start('story', j)
              : closeModal()
          }
          break
        }

        case 'next':
          start('story', modalPage + 1)
          sounds.play('paper')
          break

        case 'revisit':
          start('story', modalPage)
          break

        case 'trial':
          start('trial')
          break

        case 'review':
          startReview()
          break

        case 'brush':
          brushBack = modal
          openModal('brush')
          break

        case 'brushClose':
          openModal(brushBack)
          break

        case 'brushAgain':
          brushing = null
          brushStep = 0
          brushDraw()
          break

        case 'brushHear':
          sounds.speak('山')
          break

        case 'poem':
          sounds.speak('poem' + modalPage)
          break

        case 'talk':
          sounds.speak('talk' + modalPage)
          break

        case 'tale':
          openModal('tale')
          sounds.speak('tale')
          break

        case 'readTale':
          sounds.speak('tale')
          break

        case 'askTale':
          sounds.speak('taleQ')
          $('promptTale').hidden = !1
          $('promptTale').textContent = T(
            '下次遇到需要帮助的人，你会怎么做呢？',
            'What could you do next time someone needs help?',
          )
          $('promptTale').scrollIntoView({
            block: 'nearest',
          })
          break

        case 'read': {
          const sample = exampleAudio(arg),
            tip = EXAMPLES[sample] || sample
          $('meaning').textContent =
            arg + ' · ' + LEX[arg][0] + ' · ' + gloss(arg) + (tip !== arg ? '  /  ' + tip : '')
          $('meaning').scrollIntoView({
            block: 'nearest',
          })
          AUDIO_MAP[sample] && sounds.speak(sample)
          break
        }

        default:
          storyAct(key, arg, point)
      }
    }
  }
}

function pointerPoint(e) {
  return {
    x: (e.clientX - geom.x) / geom.w,
    y: (e.clientY - geom.y) / geom.h,
  }
}

function nearNode(x, y, extra = 6) {
  let best = 1 / 0,
    b = -1
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]
    let dx = ((x - n.x) * geom.w) / (0.52 * n.w + extra),
      dy = ((y - n.y) * geom.h) / (0.51 * n.h + extra)
    const d = dx * dx + dy * dy
    if (d < best && d <= 1.1) {
      b = i
      best = d
    }
  }
  return b
}

function releasePointer() {
  let prev = activePointer
  activePointer = null
  dragPath = []
  hover = -1
  if (null != prev) {
    try {
      $('safe').releasePointerCapture(prev)
    } catch {}
  }
}

function touch(pos, first) {
  if (locked || modal || finished) {
    return
  }
  const { x, y } = pos
  const i = nearNode(x, y, first ? 8 : 0)
  if (i >= 0) {
    if (i !== hover && !path.includes(i)) {
      hover = i
      tryNode(i)
    }
  } else if (!takeFish(x, y) && first && y > geom.shore - 0.02) {
    ripple(x, y, 0.73, !1)
    sounds.play('drop', 0.2)
    path.length || sail(clamp(x, 0.09, 0.91), clamp(y, geom.shore + 0.08, 0.88), 0.39)
  }
}

let continueTap = null

const contactStarts = new Map(),
  releasedTouches = []

document.addEventListener(
  'pointerdown',
  (e) => {
    const control = e.target.closest('button[data-act],textarea')
    contactStarts.set(e.pointerId, {
      control,
      surface: !control,
      modal,
    })
    for (let i = releasedTouches.length - 1; i >= 0; i--) {
      const r = releasedTouches[i]
      ;(r.id === e.pointerId ||
        performance.now() - r.time > 650 ||
        Math.hypot(e.clientX - r.x, e.clientY - r.y) < 22) &&
        releasedTouches.splice(i, 1)
    }
  },
  !0,
)

document.addEventListener(
  'pointercancel',
  (e) => {
    contactStarts.delete(e.pointerId)
    continueTap?.id === e.pointerId && (continueTap = null)
  },
  !0,
)

document.addEventListener(
  'pointerup',
  (e) => {
    const start = contactStarts.get(e.pointerId)
    contactStarts.delete(e.pointerId)
    if (start && (start.surface || start.modal !== modal || !start.control?.isConnected)) {
      releasedTouches.push({
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        time: performance.now(),
      })
      releasedTouches.length > 8 && releasedTouches.shift()
    }
    const job = continueTap
    if (job && job.id === e.pointerId) {
      continueTap = null
      if (!modal && locked && answerTime > 0 && job.at === hitAt && 'story' === mode) {
        nextStep()
        e.preventDefault()
      }
    }
  },
  !0,
)

document.addEventListener(
  'click',
  (e) => {
    if (!e.detail) {
      return
    }
    const n = releasedTouches.findIndex(
      (r) =>
        performance.now() - r.time < 650 &&
        (e.pointerId === r.id || Math.hypot(e.clientX - r.x, e.clientY - r.y) < 22),
    )
    if (!(n < 0)) {
      releasedTouches.splice(n, 1)
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  },
  !0,
)

$('safe').addEventListener('pointerdown', (e) => {
  if (!riverSession.ready || isDemo() || modal || null !== activePointer || 0 !== e.button) {
    return
  }
  if (e.target.closest('[data-act]')) {
    return
  }
  if (locked && answerTime > 0 && 'story' === mode && animTime - hitAt > 0.5) {
    continueTap = {
      id: e.pointerId,
      at: hitAt,
    }
    e.preventDefault()
    return
  }
  sounds.ensure()
  keysOn = !1
  activePointer = e.pointerId
  dragPath = []
  hover = -1
  try {
    $('safe').setPointerCapture(activePointer)
  } catch {}
  const p = pointerPoint(e)
  if ('wind' !== mode) {
    dragPath.push(p)
    touch(p, !0)
    e.preventDefault()
  } else {
    windDown = p
    e.preventDefault()
  }
})

$('safe').addEventListener('pointermove', (e) => {
  if (e.pointerId !== activePointer || modal || isDemo() || locked || 'wind' === mode) {
    return
  }
  const from = dragPath[dragPath.length - 1] || pointerPoint(e),
    p = pointerPoint(e)
  let n = clamp(Math.ceil(Math.hypot((p.x - from.x) * geom.w, (p.y - from.y) * geom.h) / 12), 1, 70)
  for (let j = 1; j <= n; j++) {
    touch(
      {
        x: from.x + ((p.x - from.x) * j) / n,
        y: from.y + ((p.y - from.y) * j) / n,
      },
      !1,
    )
  }
  dragPath.push(p)
  dragPath.length > 46 && dragPath.shift()
})

for (let type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  $('safe').addEventListener(type, (e) => {
    if (e.pointerId === activePointer) {
      if ('pointerup' === type && windDown && 'wind' === mode && !modal && !locked) {
        const p = pointerPoint(e),
          dx = (p.x - windDown.x) * geom.w,
          dy = (p.y - windDown.y) * geom.h
        Math.max(Math.abs(dx), Math.abs(dy)) > 17
          ? windPush(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 0) : dy > 0 ? 3 : 2)
          : windTap(p)
      }
      windDown = null
      releasePointer()
    }
  })
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (b && !b.disabled) {
    if (b.dataset.act) {
      e.detail > 0 && (keysOn = !1)
      doAct(b.dataset.act, e)
    } else if (b.hasAttribute('data-idx') && !e.detail && !isDemo() && !modal) {
      sounds.ensure()
      tryNode(Number(b.dataset.idx))
    }
  }
})

function choose(d) {
  let ns = nodes.map((n, i) => i).filter((i) => !path.includes(i))
  if (!ns.length) {
    return
  }
  let j = ns.indexOf(qIndex)
  j = j < 0 ? (d < 0 ? ns.length - 1 : 0) : (j + d + ns.length) % ns.length
  qIndex = ns[j]
  for (let [i, n] of nodes.entries()) {
    n.el.classList.toggle('selected', i === qIndex)
  }
}

function focusModal(dir) {
  const buttons = [...$('sheet').querySelectorAll('button:not([disabled])')]
  if (!buttons.length) {
    return
  }
  let a = buttons.indexOf(document.activeElement)
  a =
    a < 0
      ? buttons.findIndex((b) => b.classList.contains('primary') || b.classList.contains('current'))
      : (a + dir + buttons.length) % buttons.length
  buttons[Math.max(0, a)].focus()
}

addEventListener('keydown', (e) => {
  if ('TEXTAREA' === e.target?.tagName && 'Escape' !== e.key) {
    return
  }
  if (!riverSession.ready || isDemo() || e.ctrlKey || e.altKey || e.metaKey || e.repeat) {
    return
  }
  let d = 'ArrowLeft' === e.key || 'ArrowUp' === e.key ? -1 : 1
  keysOn = !0
  sounds.ensure()
  if (
    !modal &&
    'story' === mode &&
    locked &&
    answerTime > 0 &&
    animTime - hitAt > 0.5 &&
    ('Enter' === e.key || 'Space' === e.code)
  ) {
    nextStep()
    e.preventDefault()
  } else {
    if ('Escape' === e.key || 'KeyP' === e.code) {
      doAct(modal ? 'close' : 'pause')
    } else if (modal) {
      if (KEYBOARD.includes(e.key) || 'Tab' === e.key) {
        focusModal(e.shiftKey ? -1 : d)
      } else {
        if ('Enter' !== e.key && 'Space' !== e.code) {
          return
        }
        $('sheet').contains(document.activeElement) || focusModal(0)
        document.activeElement?.click()
      }
    } else if ('wind' === mode && KEYBOARD.includes(e.key)) {
      windPush(KEYBOARD.indexOf(e.key))
    } else if ('wind' !== mode || ('Enter' !== e.key && 'Space' !== e.code)) {
      if (KEYBOARD.includes(e.key)) {
        choose(d)
      } else if ('Space' === e.code || 'Enter' === e.key) {
        if (document.activeElement?.hasAttribute('data-act') && qIndex < 0) {
          document.activeElement.click()
          document.activeElement.blur()
        } else {
          choose(0)
          tryNode(qIndex)
        }
      } else if ('KeyH' === e.code) {
        doAct('hint')
      } else if ('KeyR' === e.code) {
        doAct('listen')
      } else if ('Backspace' === e.key) {
        undo()
      } else if ('KeyM' === e.code) {
        doAct('map')
      } else {
        if ('KeyF' !== e.code) {
          return
        }
        takeFish(carp.x, carp.y)
      }
    } else {
      doAct('hint')
    }
    e.preventDefault()
  }
})

function frame(now) {
  raf = 0
  if (document.hidden || !riverSession.ready) {
    return
  }
  const delta = Math.max(0, 0.001 * (now - lastT)),
    dt = Math.min(0.06, delta)
  lastT = now
  if (!modal) {
    if (!finished && 'trial' === mode && started && !locked) {
      trialLeft = Math.max(0, trialLeft - delta)
      const clock = $('clock'),
        stamp = Math.ceil(trialLeft) + 's'
      clock && clock.textContent !== stamp && (clock.textContent = stamp)
      trialLeft <= 0 && endCourse(!1, 'timeout')
    }
    'wind' === mode ? windFrame() : isDemo() && demo()
    answerTime > 0 && animTime >= answerTime && !finished && nextStep()
    if (msgUntil && animTime >= msgUntil) {
      msgUntil = 0
      $('message').textContent = ''
    }
    if (!modal) {
      adaptMotion(delta)
      renderWorld(dt)
    }
  }
  raf = requestAnimationFrame(frame)
}

function syncRun() {
  const on = !document.hidden
  leafRun && leafTrack(on ? 'resume' : 'pause')
  document.body.classList.toggle('paused', !on || !!modal)
  if (on) {
    if (!raf) {
      lastT = performance.now()
      raf = requestAnimationFrame(frame)
    }
  } else {
    releasePointer()
    raf && cancelAnimationFrame(raf)
    raf = 0
  }
  sounds.sync()
}

function language() {
  let tag = profile.locale || locale?.lang || navigator.language || 'zh'
  lang = tag.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

function bootstrap() {
  if (!riverSession.ready) {
    language()
    riverSession.ready = !0
    resetScene()
    syncRun()
    requestAnimationFrame(() => {
      !modal && 'running' === sounds.ctx?.state && sayCurrent()
    })
    document.fonts?.ready.then(() => layout())
  }
}

locale?.onLocaleChange(() => {
  if (riverSession.ready && !profile.locale) {
    language()
    buttons()
    paintPrompt()
    drawHUD()
    layout()
    modal && showSheet()
  }
})

addEventListener('resize', () => {
  riverSession.ready && layout()
})

window.ResizeObserver &&
  new ResizeObserver(() => {
    riverSession.ready && layout()
  }).observe($('safe'))

const art0 = loadArt(0)

const bootFiles = [
  locale?.ready,
  art0.decode?.().catch(() => {}),
  document.fonts?.load('600 32px Front', '水山月'),
  document.fonts?.load('32px Brush', '孺子可教'),
]

Promise.race([Promise.allSettled(bootFiles), new Promise((resolve) => setTimeout(resolve, 1050))]).then(bootstrap)
