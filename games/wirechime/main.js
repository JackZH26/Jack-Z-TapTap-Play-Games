import { i18n, tr } from './locale.js'

function moveCount(n, suffix) {
  return n + (1 === n ? suffix.replace(/^ moves\b/, ' move') : suffix)
}

import { levels, patrols, solve, drop, won, move } from './wire.js'

import { flock } from './birds.js'

import { alley } from './alley.js'

const $ = (id) => document.getElementById(id),
  c = $('wire').getContext('2d'),
  birds = flock($('bird'))

let storage,
  audio,
  safe = {},
  started = !1

let pending,
  stars = [],
  best = 0,
  resume = 0

let badges = [],
  night = -1,
  restoreNight = -1,
  order = [],
  collected = 0,
  goalSteps = 0,
  nightBook = !1,
  unlocked = !1

const total = () => stars.reduce((s, n) => s + (n || 0), 0)

const ratingList = (x, n) =>
  Array.from(
    {
      length: n,
    },
    (_, i) => ([1, 2, 3].includes(x?.[i]) ? x[i] : 0),
  )

try {
  storage = localStorage
  let save = JSON.parse(storage.getItem('wire1') || '{}')
  Array.isArray(save.stars) && (stars = ratingList(save.stars, 12))
  36 === total() && Array.isArray(save.badges) && (badges = ratingList(save.badges, patrols.length))
  best = Number(save.best) || 0
  Number.isInteger(save.lane) && save.lane > 0 && save.lane < 12 && stars[save.lane - 1] && (resume = save.lane)
  if (save.lane === resume) {
    36 === total() &&
      Number.isInteger(save.night) &&
      patrols[save.night]?.lane === resume &&
      (restoreNight = save.night)
    ;(null != save.night && save.night !== restoreNight) || (pending = save.pending)
  }
} catch {}

let layoutKey,
  partial = !1

const results = document.querySelector('aside'),
  book = $('book')

let bookPage = 0,
  takeoverBird = null,
  history = [],
  queuedDrag = null,
  firstTarget = -1

let index,
  l,
  a,
  par,
  moves,
  budget,
  end,
  selected,
  cursor,
  drag,
  tip,
  used,
  elapsed,
  flight,
  points,
  t = 0,
  last = performance.now()

let w,
  h,
  u,
  top,
  mid,
  base,
  factor,
  low = !1,
  slow = 0

const live = () => !document.hidden

function resize() {
  w = innerWidth
  h = innerHeight
  const { top: y = 0, right: r = 0, bottom: b = 0, left: x = 0 } = safe
  const available = h - y - b
  const width = w - r - x,
    side = width >= 480 && (width > available || available < 510)
  document.querySelector('main').classList.toggle('side', side)
  top = y
  mid = x + width / 2
  u = Math.min(width / 300, available / 280, 2.15)
  base = y + 0.43 * available - 50 * u
  if (side) {
    u = Math.min((width - 240) / 298, available / 286, 2.15)
    base = y + available / 2 - 79 * u
  } else if (night >= 0 && available < 610) {
    u = Math.min(u, Math.max(0.72, (available - 125) / 270))
    base = y + 52 + 57 * u
  }
  factor = Math.min(
    6,
    78 /
      (8 *
        Math.max(
          1,
          a.reduce((s, n) => s + n, 0),
        )),
  )
  document.querySelector('main').style.inset = y + 'px ' + r + 'px ' + b + 'px ' + x + 'px'
  const d = Math.min(devicePixelRatio, low ? 1 : 1.65)
  if (layoutKey !== [w, h, d].join()) {
    layoutKey = [w, h, d].join()
    alley($('sky'), w, h, d)
    $('wire').width = Math.round(w * d)
    $('wire').height = Math.round(h * d)
    c.setTransform(d, 0, 0, d, 0, 0)
    birds.resize(w, h, d)
  }
}

function begin() {
  if (!started) {
    started = !0
    night < 0 ? stars[index] : badges[night]
  }
}

try {
  audio = new AudioContext()
  'running' === audio.state && audio.suspend().catch(() => {})
} catch {}

function sound() {
  if (live()) {
    try {
      audio || (audio = new AudioContext())
      audio.resume().catch(() => {})
      const notes = 1 === end ? [523, 659, 784, 1046] : -1 === end ? [311, 196] : [392 + 44 * (selected + 1)]
      notes.forEach((f, i) => {
        const o = audio.createOscillator(),
          g = audio.createGain(),
          start = audio.currentTime + 0.098 * i
        o.frequency.value = f
        g.gain.setValueAtTime(0.001, start)
        g.gain.exponentialRampToValueAtTime(0.11, start + 0.012)
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.48)
        o.connect(g)
        g.connect(audio.destination)
        o.start(start)
        o.stop(start + 0.5)
      })
    } catch {}
  }
}

function saveProgress() {
  const pending =
    end || (!moves && !used)
      ? void 0
      : {
          path: history,
          used,
        }
  try {
    storage?.setItem(
      'wire1',
      JSON.stringify({
        stars,
        best,
        badges,
        lane: index,
        night,
        pending,
      }),
    )
  } catch {}
}

const pageOf = (id) => (id < 8 ? 0 : 1 + Math.floor((id - 8) / 4))

const first = (p) => (p ? 8 + 4 * (p - 1) : 0)

const week = () => 1 + (((Math.floor((Date.now() - Date.UTC(2026, 11, 13, 16)) / 604800000) % 4) + 4) % 4)

const gold = (p) => badges.slice(first(p), first(p + 1)).filter((n) => 3 === n).length

function closeBook(resume = !0) {
  if (book.open) {
    book.close()
    $('stars').blur()
  }
}

book.oncancel = (e) => {
  e.preventDefault()
  closeBook()
}

function openBook(showNight = night >= 0, page = pageOf(night)) {
  bookPage = page
  nightBook = showNight && 36 === total()
  const featured = week()
  $('weeks').hidden = !nightBook
  $('weeks').replaceChildren(
    ...[0, 1, 2, 3, 4].map((p) => {
      const b = document.createElement('button')
      b.textContent = 0 === p ? tr('patrol') : p === featured ? tr('current') + p : tr('week') + p
      b.setAttribute('aria-current', String(page === p))
      b.onclick = () => openBook(!0, p)
      return b
    }),
  )
  $('total').textContent = nightBook
    ? (page ? tr('week') + page + ' · ' : tr('watch')) + gold(page) + ' / ' + (page ? 4 : 8) + tr('gold')
    : tr('album') + total() + ' / 36 ★'
  $('switch').disabled = 36 !== total()
  $('switch').textContent = nightBook ? tr('back') : 36 === total() ? tr('night') : tr('unlock')
  $('lanes').replaceChildren(
    ...(nightBook ? patrols.slice(first(page), first(page + 1)) : levels).map((_, slot) => {
      const i = nightBook ? slot + first(page) : slot
      const b = document.createElement('button'),
        s = document.createElement('small')
      const n = (nightBook ? badges : stars)[i] || 0
      b.disabled = !nightBook && i > 0 && !stars[i - 1]
      b.textContent = (nightBook ? '☾ ' : '') + (i + 1)
      b.setAttribute('aria-current', String(nightBook ? i === night : night < 0 && i === index))
      s.textContent = nightBook
        ? [tr('none'), tr('assist'), tr('silver'), tr('award')][n]
        : b.disabled
          ? '·'
          : '★'.repeat(n) + '☆'.repeat(3 - n)
      b.append(s)
      b.onclick = () => {
        !end && (nightBook ? night === i : night < 0 && index === i)
          ? closeBook()
          : nightBook
            ? startPatrol(i)
            : reset(i, 'exit')
      }
      return b
    }),
  )
  if (!book.open) {
    queuedDrag = drag = null
    book.showModal()
  }
}

function startPatrol(id) {
  reset(patrols[id].lane, 'exit', id)
}

function ui() {
  $('rank').hidden = !0
  if (!end || !flight) {
    $('stars').textContent =
      night < 0 ? '★ ' + total() : tr('firefly') + gold(pageOf(night)) + '/' + (night < 8 ? 8 : 4)
    $('stars').classList.toggle('unlocked', 36 === total())
  }
  $('stage').textContent = tr('lane') + (index + 1) + tr('count')
  $('left').textContent = tr('leftLabel') + (budget - moves)
  $('left').style.color = budget - moves <= 1 ? '#ff9d80' : ''
  $('tip').textContent = tr(
    tip
      ? 'target'
      : firstTarget >= 0
        ? 'bird'
        : selected >= 0
          ? 'land'
          : index < 2
            ? 'start'
            : index < 5
              ? 'heavy'
              : 'hintText',
  )
  $('hint').disabled = !!end
  $('prev').disabled = !index
  $('next').disabled = 11 === index || !stars[index]
  $('route').hidden = night < 0 || !!end
  if (night >= 0) {
    $('stage').textContent =
      night < 8 ? tr('patrolNo') + (night + 1) : tr('week') + pageOf(night) + ' · ' + (night + 1)
    $('prev').disabled = night === first(pageOf(night))
    $('next').disabled = night + 1 === first(pageOf(night) + 1)
    const goal = used ? tr('borrowed') : moveCount(goalSteps, tr('goal'))
    const route = []
    order.forEach((slot, i) => {
      i && route.push('→')
      if (i < collected) {
        const check = document.createElement('i')
        check.textContent = '✓'
        route.push(check)
      } else {
        route.push(String(slot + 1))
      }
    })
    $('route').replaceChildren(...route, ' · ', goal)
    !tip &&
      selected < 0 &&
      ($('tip').textContent =
        collected === order.length ? tr('align') : a[order[collected]] ? tr('clear') : tr('under'))
  }
  results.hidden = !end || !!flight
  if (end) {
    $('result').textContent =
      end > 0
        ? tr(11 === index ? 'stopped' : 'lit') + '★'.repeat(points === 100 * par ? 3 : used ? 1 : 2)
        : tr('lost')
    $('score').textContent = end > 0 ? points + tr('par') + moveCount(par, tr('stepName')) : tr('arrows')
    $('go').hidden = end < 0
    $('go').textContent = 11 === index ? tr('stars') + total() + '/36' : tr('next')
    if (end > 0 && night >= 0) {
      $('result').textContent = tr(used ? 'guided' : moves === goalSteps ? 'top' : 'second')
      $('score').textContent = moveCount(moves, tr('moves')) + moveCount(goalSteps, tr('noHint'))
      $('go').textContent = night + 1 === first(pageOf(night) + 1) ? tr('patrolMenu') : tr('nextPatrol')
    } else {
      end > 0 && 36 === total() && (11 === index || unlocked)
        ? ($('go').textContent = tr('enter'))
        : end < 0 &&
          night >= 0 &&
          ($('score').textContent = collected < order.length ? tr('sequence') : tr('finish'))
    }
  }
}

function reset(i, why = 'restart', patrol = -1) {
  closeBook(!1)
  partial = !1
  started = !1
  night = patrol
  order = patrols[night]?.order || []
  collected = 0
  index = i
  l = levels[i]
  a = l.a.slice()
  par = solve(l, a).length
  goalSteps = night < 0 ? par : solve(l, a, order).length
  budget = goalSteps + (night < 0 && i < 8 ? 2 : 1)
  points = moves = end = elapsed = 0
  tip = drag = flight = takeoverBird = null
  used = !1
  cursor = selected = -1
  history = []
  unlocked = !1
  queuedDrag = null
  firstTarget = -1
  if ('restore' === why && Array.isArray(pending?.path) && pending.path.length < budget) {
    let board = a,
      count = 0
    for (const pair of pending.path) {
      if (
        !Array.isArray(pair) ||
        2 !== pair.length ||
        !pair.every((n) => Number.isInteger(n) && n >= 0 && n < 5)
      ) {
        break
      }
      const next = move(board, ...pair)
      if (next === board) {
        break
      }
      pair[1] === order[count] && count++
      if (won(l, next) && count === order.length) {
        break
      }
      board = next
      history.push(pair)
    }
    if (history.length === pending.path.length) {
      a = board
      moves = history.length
      used = !!pending.used
      collected = count
    } else {
      history = []
    }
  }
  'restore' !== why && saveProgress()
  resize()
  ui()
}

function take(i, j) {
  const b = move(a, i, j)
  if (b !== a && !flight && !end) {
    begin()
    moves++
    flight = {
      from: a,
      i,
      j,
      time: t,
    }
    a = b
    tip = drag = null
    selected = firstTarget = -1
    history.push([i, j])
    j === order[collected] && collected++
    won(l, a) && collected === order.length ? (end = 1) : moves >= budget && (end = -1)
    1 !== end && saveProgress()
    if (end) {
      if (1 === end) {
        const rating = used ? 1 : moves === goalSteps ? 3 : 2
        points = Math.max(10, 100 * par - 30 * (moves - par) - (used ? 50 : 0))
        unlocked = total() < 36 && night < 0 && 3 === rating && total() - (stars[index] || 0) === 33
        night < 0
          ? (stars[index] = Math.max(stars[index] || 0, rating))
          : (badges[night] = Math.max(badges[night] || 0, rating))
        best = Math.max(best, points)
        saveProgress()
        if (night < 0) {
          try {
            !used && moves === par && l.pins.length
          } catch {}
        }
      }
      started = !1
    }
    sound()
    ui()
  }
}

function command(id) {
  if (live()) {
    ;('retry' !== id && 'again' !== id) || reset(index, 'restart', night)
    'close' === id && closeBook()
    'switch' === id && openBook(!nightBook)
    'stars' === id && openBook()
    'go' === id &&
      end > 0 &&
      (night >= 0
        ? night + 1 < first(pageOf(night) + 1)
          ? startPatrol(night + 1)
          : openBook(!0)
        : 36 !== total() || (11 !== index && !unlocked)
          ? 11 === index
            ? openBook(!1)
            : reset(index + 1)
          : openBook(!0))
    'prev' === id && night > 0 && startPatrol(night - 1)
    'next' === id && night >= 0 && night + 1 < patrols.length && startPatrol(night + 1)
    'prev' === id && night < 0 && index && reset(index - 1, 'exit')
    'next' === id && night < 0 && stars[index] && index < 11 && reset(index + 1, 'exit')
    if ('hint' === id && !end && !flight) {
      begin()
      used = !0
      firstTarget = -1
      tip = solve(l, a, order, collected)[0]
      selected = tip[0]
      ui()
      sound()
      saveProgress()
    }
  }
}

document.querySelectorAll('button').forEach((b) => {
  let release = 0
  ;('go' !== b.id && 'again' !== b.id && 'retry' !== b.id) ||
    (b.onpointerup = (e) => {
      if (
        'touch' === e.pointerType &&
        e.isPrimary &&
        !b.disabled &&
        document.elementFromPoint(e.clientX, e.clientY) === b
      ) {
        release = performance.now()
        command(b.id)
        b.blur()
      }
    })
  b.onclick = (e) => {
    if (e.detail && release && performance.now() - release < 500) {
      b.blur()
    } else {
      command(b.id)
      b.blur()
    }
  }
})

const X = (i) => mid + 49 * (i - 2) * u,
  Y = (i, b = a) => base + u * (drop(b, i + 1) * factor + (5 * (i + 1) * (5 - i)) / 3)

function slot(x, y) {
  const i = Math.round((x - mid) / (49 * u) + 2)
  return 0 === index && !moves && 2 === i && y >= Y(2) && y <= Y(2, l.goal) + 90 * u
    ? 2
    : i >= 0 && i < 5 && Math.abs(y - Y(i) + 12 * u) < 48 * u
      ? i
      : -1
}

function select(i) {
  if (!(end || flight || i < 0 || i > 4) && live()) {
    if (index || moves || !(selected < 0) || a[i]) {
      if (firstTarget >= 0 && a[i]) {
        take(i, firstTarget)
      } else if (a[i]) {
        begin()
        tip = null
        selected = i
        sound()
        ui()
      } else {
        selected >= 0 && take(selected, i)
      }
    } else {
      firstTarget = firstTarget === i ? -1 : i
      ui()
    }
  }
}

$('wire').onpointerdown = (e) => {
  if (!live() || end || !e.isPrimary || queuedDrag) {
    return
  }
  const i = slot(e.clientX, e.clientY)
  if (flight) {
    if (!a[i] || i === flight.j) {
      return
    }
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      i,
    }
    $('wire').setPointerCapture(e.pointerId)
  } else {
    select(i)
    if (i >= 0 && a[i] && !flight) {
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        i,
      }
      $('wire').setPointerCapture(e.pointerId)
    }
  }
}

$('wire').onpointermove = (e) => {
  if (drag?.id === e.pointerId) {
    drag.x = e.clientX
    drag.y = e.clientY
  }
}

$('wire').onpointerup = (e) => {
  if (drag?.id !== e.pointerId) {
    return
  }
  const j = Math.round((e.clientX - mid) / (49 * u) + 2)
  Math.abs(e.clientY - base) < 150 * u &&
    (flight && move(a, drag.i, j) !== a ? (queuedDrag = [drag.i, j]) : flight || take(drag.i, j))
  drag = null
}

$('wire').onpointercancel = () => (drag = null)

addEventListener('keydown', (e) => {
  if (book.open) {
    if ('Escape' === e.key) {
      e.preventDefault()
      closeBook()
    }
  } else if (live() && !e.altKey && !e.metaKey && !e.ctrlKey) {
    if ('ArrowRight' === e.key || 'ArrowLeft' === e.key) {
      cursor = cursor < 0 ? 0 : (cursor + ('ArrowRight' === e.key ? 1 : 4)) % 5
    } else if ('Space' === e.code || 'Enter' === e.key) {
      if ('BUTTON' === e.target.tagName) {
        return
      }
      end ? command(end > 0 ? 'go' : 'again') : select(Math.max(0, cursor))
    } else if ('KeyR' === e.code) {
      command('retry')
    } else {
      if ('KeyH' !== e.code) {
        return
      }
      command('hint')
    }
    e.preventDefault()
  }
})

addEventListener('resize', () => {
  drag = queuedDrag = takeoverBird = null
  resize()
  ui()
  draw()
})

addEventListener('pagehide', () => {})

document.addEventListener('visibilitychange', () => {
  queuedDrag = drag = null
  last = performance.now()
})

function draw() {
  c.clearRect(0, 0, w, h)
  function line(color, width, ...p) {
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) {
      c.lineTo(p[i], p[i + 1])
    }
    c.strokeStyle = color
    c.lineWidth = width * u
    c.stroke()
  }
  function circle(x, y, r, col, stroke, b = 1.6) {
    c.beginPath()
    c.arc(x, y, r * u, 0, 2 * Math.PI)
    if (col) {
      c.fillStyle = col
      c.fill()
    }
    if (stroke) {
      c.lineWidth = b * u
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  function label(x, y, text, color, size) {
    c.font = 'bold ' + size * u + 'px system-ui'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(text, x, y)
  }
  let phase = t % 20
  if (phase > 8 && phase < 12) {
    c.save()
    c.translate((w * (phase - 8)) / 4, 0.21 * h)
    c.rotate(-0.17)
    c.scale(u, u)
    const p = new Path2D(
      'M-21 0 L-23 -6 L-18 -6 L-13 -2 L-4 -2 L-10 -15 L-5 -15 L6 -2 Q26 -2 22 1 L6 3 L-5 16 L-10 16 L-4 3 L-14 2 L-20 6 Z',
    )
    c.fillStyle = '#fff3d3'
    c.fill(p)
    c.restore()
  }
  for (let k = 0; k < (low ? 22 : 55); k++) {
    let x = (177.53 * k + 17 * t) % w,
      y = (297.4 * k + t * (85 + k)) % h
    line('#fff7de55', 0.8, x, y, x - 2, y + 9 * u)
  }
  const f = flight ? Math.min(1, (t - flight.time) / 0.36) : 1
  const jump = Math.sin(f * Math.PI)
  if (f >= 1 && flight) {
    flight = null
    ui()
  }
  const py = (i) =>
    flight ? Y(i, flight.from) + (Y(i) - Y(i, flight.from)) * (1 - (1 - f) ** 2 * Math.cos(6 * f)) : Y(i)
  const aim = drag ? Math.round((drag.x - mid) / (49 * u) + 2) : tip?.[1]
  const test = selected >= 0 && Number.isInteger(aim) ? move(a, selected, aim) : a
  let trail = [-w, base - 85 * u]
  for (let i = -1; i < 6; i++) {
    trail.push(X(i), py(i))
  }
  trail.push(2 * w, base - 85 * u)
  for (const x of [X(-1), X(5)]) {
    line('#1d203a', 6, x, base - 32 * u, x, 0.8 * h)
    line('#29304a', 5, x - 18 * u, base + 2 * u, x + 18 * u, base + 2 * u)
    for (let j = 0; j < 3; j++) {
      line('#797285', 2, x - 6 * u, base - u * (6 + 4 * j), x + 6 * u, base - u * (6 + 4 * j))
    }
  }
  line('#1b1a34', 4, ...trail)
  line('#795873', 1.3, ...trail)
  const list = []
  for (let i = 0; i < 5; i++) {
    const x = X(i),
      y = py(i),
      n = a[i],
      focus = selected === i || (firstTarget >= 0 && n),
      lit = tip?.[1] === i || (aim === i && !n) || firstTarget === i
    if (l.pins.includes(i + 1)) {
      const target = Y(i, l.goal) + 68 * u,
        cy = y + 68 * u,
        diff = drop(l.goal, i + 1) - drop(a, i + 1)
      const ok = !diff && !flight
      line('#452942', 2.3, x, y, x, cy)
      line('#fff2a5', 0.7, x + u, y, x + u, cy)
      circle(x, target, 20, ok ? '#235852' : '#282341bd', '#fff3c1', 2)
      c.setLineDash([3 * u, 3 * u])
      circle(x, target, 16, null, '#ffb455')
      c.setLineDash([])
      test !== a && circle(x, Y(i, test) + 68 * u, 12, null, '#80fff0', 3)
      c.shadowBlur = ok ? 24 : 9
      c.shadowColor = '#ffba45'
      circle(x, cy, 11, ok ? '#ffce4f' : '#f6873f', '#60284a', 1.7)
      c.shadowBlur = 0
      label(x, cy, '★', '#fffbd1', 15)
      const y2 = Math.max(target, cy) + 33 * u
      const gap = test === a ? diff : drop(l.goal, i + 1) - drop(test, i + 1)
      const aligned = test === a ? ok : 0 === gap
      c.beginPath()
      c.roundRect(x - 19 * u, y2 - 11 * u, 38 * u, 22 * u, 10 * u)
      c.fillStyle = aligned ? '#096854' : '#261f39'
      c.fill()
      c.strokeStyle = test !== a ? '#80fff0' : aligned ? '#abffbf' : '#ffad5e'
      c.lineWidth = 1.6 * u
      c.stroke()
      label(
        x,
        y2,
        aligned ? '✓' : 0 === gap ? '…' : (gap > 0 ? '↓' : '↑') + Math.abs(gap),
        aligned ? '#d5ffdb' : '#ffe2a4',
        aligned ? 17 : 13,
      )
    }
    ;(cursor === i || focus || lit) && circle(x, y - 17 * u, 24, '#ffce5b40', '#ffdd7a', 2.5)
    if (n) {
      const fly = flight?.j === i,
        carry = drag?.i === i
      const bx = fly ? X(flight.i) + (x - X(flight.i)) * f : carry ? Math.min(w - 20, Math.max(20, drag.x)) : x
      const by = fly
        ? Y(flight.i, flight.from) * (1 - f) + y * f - 66 * u * jump
        : carry
          ? Math.max(top + 48 * u, drag.y - 16 * u)
          : y
      list.push({
        x: bx,
        y: by,
        n,
        scale: 1.01 * u,
        lift: fly ? jump : carry ? 1 : 0,
      })
      if (!fly && !carry) {
        for (let p = 0; p < n; p++) {
          circle(x + 7 * u * (p - (n - 1) / 2), y + 8 * u, 2.7, '#fff4af', '#422039', 1)
        }
      }
    } else if (index || moves || 2 === i || lit) {
      if (index || moves) {
        circle(x, y, 10, lit ? '#ef8944' : '#25203e', '#fff4cd', 1.8)
        label(x, y, '+', lit ? 'white' : '#ffdc87', 14)
      } else {
        circle(x, y, 13, lit ? '#ae6522' : '#163541', '#adffea', 2)
        line('#e1fff6', 2.6, x - 7 * u, y - 3 * u, x, y + 4 * u, x + 7 * u, y - 3 * u)
      }
    } else {
      circle(x, y, 6, '#25203e', '#f9dca1', 1.5)
    }
  }
  birds.paint(list, h, t)
  if (night >= 0 && !end && !flight) {
    const y = Math.min(...a.map((_, i) => Y(i))) - 55 * u
    for (let i = 0; i < 5; i++) {
      const x = X(i),
        active = i === order[collected]
      circle(x, y, active ? 12 : 8, active ? '#ffe796' : '#1c2343d9', active ? '#fff6cb' : '#adb6ce', 1)
      label(x, y, String(i + 1), active ? '#402035' : '#f5efef', active ? 14 : 11)
      if (!active) {
        continue
      }
      const k = y - 19 * u + 2 * u * Math.sin(5 * t)
      c.save()
      c.shadowColor = '#ffd456'
      c.shadowBlur = 14
      circle(x - 4 * u, k - 2 * u, 3, '#fffed2')
      circle(x + 4 * u, k - 2 * u, 3, '#fffed2')
      circle(x, k + u, 4, '#ffbd37', '#643a38', 1)
      c.restore()
      a[i] || circle(x, Y(i), 14 + 2 * Math.sin(6 * t), null, '#ffdf74', 2)
    }
  }
  if (0 === index && a[0] && !moves && !flight && !drag) {
    const v = Math.min(1, Math.max(0, ((t % 2.7) - 0.85) / 1.1))
    const dest = 2
    const hand = (q) => Y(0) * (1 - q) + Y(dest) * q - u * (20 * (1 - q) + 37 * Math.sin(Math.PI * q))
    let x = X(0) + (X(dest) - X(0)) * v,
      y = hand(v)
    {
      c.save()
      if (firstTarget < 0) {
        c.setLineDash([3 * u, 5 * u])
        c.beginPath()
        for (let n = 4; n <= 18; n++) {
          c.lineTo(X(0) + ((X(dest) - X(0)) * n) / 20, hand(n / 20))
        }
        c.strokeStyle = '#fff9d8'
        c.lineWidth = 2 * u
        c.stroke()
        c.setLineDash([])
        line(
          '#fff9d8',
          2.5,
          X(2) - 22 * u,
          hand(0.87),
          X(2) - 10 * u,
          hand(0.9),
          X(2) - 9 * u,
          hand(0.9) - 12 * u,
        )
      }
      const origin = firstTarget >= 0 || (selected < 0 && 0 === v)
      if (origin || selected >= 0) {
        const i = origin ? 0 : dest
        circle(
          X(i),
          Y(i) - (origin ? 18 : 0) * u,
          (origin ? 26 : 16) + 3 * Math.sin(7 * t),
          null,
          origin ? '#ffe7a2' : '#aaffe9',
          2,
        )
      }
      if (firstTarget >= 0) {
        x = X(0)
        y = hand(0)
      } else if (selected >= 0) {
        x = X(dest)
        y = hand(1)
      }
      c.translate(x + 6 * u, y + 4 * u)
      c.scale(u, u)
      c.rotate(-0.4)
      c.translate(0, 2 * Math.sin(7 * t))
      c.lineJoin = 'round'
      const finger = new Path2D(
        'M0 12V1Q2 -3 5 1V9Q7 5 10 9Q13 7 15 11Q20 9 20 15L19 22L15 28H5L-6 16Q-7 11 -3 13L0 16Z',
      )
      c.fillStyle = '#fff6db'
      c.strokeStyle = '#402945'
      c.lineWidth = 1.6
      c.fill(finger)
      c.stroke(finger)
      c.restore()
    }
  }
  if (1 === end) {
    for (let i = 0; i < 22; i++) {
      const q = 1.6 * t + 2.4 * i,
        x = mid + u * (64 + 61 * Math.sin(57 * i)) * Math.cos(q),
        y = base + 60 * u + u * (62 + 70 * Math.cos(18 * i)) * Math.sin(q)
      label(x, y, '✦', '#fff4a4', 8 + 5 * Math.sin(i))
    }
  }
}

reset(resume, 'restore', restoreNight)

draw()

requestAnimationFrame(function loop(now) {
  const dt = Math.max(0, 0.001 * (now - last))
  last = now
  if (live() && !book.open) {
    t += Math.min(0.1, dt)
    elapsed += dt
    if (dt > 0.05 && !low && 12 === ++slow) {
      low = !0
      resize()
    }
    draw()
    if (queuedDrag && !flight) {
      const pair = queuedDrag
      queuedDrag = null
      end || take(...pair)
    }
  }
  requestAnimationFrame(loop)
})

function localize() {
  document.title = i18n.t('_meta.title')
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = i18n.t(el.dataset.i18n)
  }
  for (const el of document.querySelectorAll('[data-i18n-aria]')) {
    el.setAttribute('aria-label', i18n.t(el.dataset.i18nAria))
  }
  document.querySelector('main').setAttribute('aria-label', tr('controls'))
  ui()
  book.open && openBook(nightBook, bookPage)
  draw()
}

i18n.onLocaleChange(localize)

localize()
