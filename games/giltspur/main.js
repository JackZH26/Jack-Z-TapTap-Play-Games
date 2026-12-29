import { survey, maps, options, status, result, hint } from './line.js'

import { draw, size, cell, point, motion } from './valley.js'

const $ = (id) => document.getElementById(id),
  key = 'giltspur.stars.v1'

let running = !0,
  safe = {},
  frozen = !1

let store,
  audio,
  friend,
  started = !1

let progress = [],
  best = 0,
  clock = 0,
  elapsed = 0,
  beat = 0,
  last = performance.now(),
  aiStep = 1

let pointer,
  pending,
  advice,
  lastHaptic = -1,
  warning = '',
  until = 0

try {
  store = localStorage
  const record = JSON.parse(store?.getItem(key) || '{}')
  Array.isArray(record.stars) &&
    (progress = record.stars.slice(0, maps.length).map((n) => ([1, 2, 3].includes(n) ? n : 0)))
  best = Number(record.best) || 0
} catch {}

const unlocked = () => {
  const i = maps.findIndex((_, j) => !progress[j])
  return i < 0 ? maps.length - 1 : i
}

let s = survey(unlocked())

const live = () => running && !document.hidden && !frozen

const won = () => 'win' === status(s)

function soundInit() {
  try {
    audio || (audio = new AudioContext())
    ;(live() ? audio.resume() : audio.suspend()).catch(() => {})
  } catch {}
}

function chime(bad) {
  if (!audio || !live()) {
    return
  }
  const notes = bad
    ? [260, 170]
    : won()
      ? [523, 659, 784, 1046]
      : [293 * 2 ** ([0, 2, 4, 7, 9, 12][s.path.length % 6] / 12)]
  notes.forEach((f, i) => {
    const o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime + 0.09 * i
    o.type = bad ? 'triangle' : 'sine'
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.145, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32)
    o.connect(g)
    g.connect(audio.destination)
    o.start(t)
    o.stop(t + 0.34)
  })
}

function state(type = 'state') {
  won() ? result(s).score : Math.max(0, 100 * (s.path.length - 1) - 50 * s.tips - 12 * s.undo)
  beat = 0
}

function begin() {
  if (!started) {
    started = !0
    ;(s.index, progress[s.index])
    s.auth
  }
}

function finish() {
  const { score, stars } = result(s, null)
  best = Math.max(best, score)
  progress[s.index] = Math.max(stars, progress[s.index] || 0)
  try {
    store?.setItem(
      key,
      JSON.stringify({
        stars: progress,
        best,
      }),
    )
  } catch {}
  started = !1
  friend = null
  state()
  s.auth
}

function reset(index, action = 'restart') {
  s = survey(index)
  started = !1
  elapsed = until = 0
  aiStep = 1
  resize()
  update()
  state()
}

function update() {
  const phase = status(s),
    win = 'win' === phase,
    stop = 'move' !== phase,
    n = s.path.length - 1
  $('num').textContent = '矿站 ' + (s.index + 1) + ' / ' + maps.length
  $('prev').disabled = !s.index
  $('next').disabled = s.index >= unlocked()
  $('ore').textContent = win
    ? '★'.repeat(result(s).stars)
    : '◆ ' + Math.min(n, s.cells.length - 2) + '/' + (s.cells.length - 2)
  $('back').disabled = !n || win
  $('tip').disabled = stop
  $('action').textContent = win ? (s.index === maps.length - 1 ? '首站' : '下一站') : '重铺'
  $('rank').hidden = !0
  $('friend').textContent = friend
    ? '好友 ' + String(friend.label).slice(0, 6) + ' · ' + friend.value
    : progress[s.index]
      ? '本站最佳  ' + '★'.repeat(progress[s.index])
      : ''
  $('msg').className = win ? 'good' : stop || clock < until ? 'bad' : ''
  $('msg').textContent = win
    ? (s.index === maps.length - 1 ? '全线通车！' : '到站！') + result(s).score + ' 分'
    : 'early' === phase
      ? '旗门进早了 · 撤销'
      : 'stuck' === phase
        ? '断路了 · 撤销或重铺'
        : clock < until
          ? warning
          : null != advice
            ? '沿大箭头铺轨'
            : n === s.cells.length - 2
              ? '驶入方格旗！'
              : n
                ? '采完金矿再进旗门'
                : '滑动铺轨 · 采完再进旗门'
  $('dot').hidden = !0
}

function warn(str) {
  warning = str
  until = clock + 1.15
  update()
  chime(!0)
}

function go(c) {
  if ('move' !== status(s) || !options(s).includes(c)) {
    return !1
  }
  begin()
  const from = s.path.at(-1)
  s.path.push(c)
  advice = null
  until = 0
  motion(s, from, clock)
  {
    const stop = 'move' !== status(s)
    won() && finish()
    stop && (pointer = null)
    chime(stop && !won())
    clock - lastHaptic > 0.13 && (lastHaptic = clock)
  }
  update()
  state()
  return !0
}

function control(id) {
  if (live()) {
    soundInit()
    pointer = null
    'prev' === id && s.index && reset(s.index - 1, 'exit')
    'next' === id && s.index < unlocked() && reset(s.index + 1, 'exit')
    if ('action' === id) {
      !won() && started && 'move' !== status(s) && (started = !1)
      reset(won() ? (s.index + 1) % maps.length : s.index)
    }
    if ('back' === id && !won() && s.path.length > 1) {
      begin()
      s.undo++
      s.carry = Math.min(s.carry, s.path.length - 2)
      motion(s, s.path.pop(), clock)
      advice = null
      until = 0
      update()
      state()
    }
    if ('tip' === id && 'move' === status(s)) {
      begin()
      const next = hint(s)
      null == advice && s.tips++
      if (!1 === next) {
        warn('前方无解 · 请撤销')
      } else {
        advice = next
        until = 0
        update()
      }
    }
  }
}

for (const button of document.querySelectorAll('button')) {
  button.onclick = () => control(button.id)
}

function press(x, y, id) {
  if (!live()) {
    return
  }
  soundInit()
  if (won()) {
    return
  }
  const c = cell(s, x, y),
    head = s.path.at(-1)
  pointer = {
    x,
    y,
    id,
    board: c === head || options(s).includes(c),
  }
  c !== head && !go(c) && s.cells.includes(c) && warn('每次走相邻的新矿柱')
}

addEventListener('pointerdown', (e) => {
  e.isPrimary && !e.target.closest('button') && press(e.clientX, e.clientY, e.pointerId)
})

addEventListener('pointermove', (e) => {
  if (!live() || e.pointerId !== pointer?.id) {
    return
  }
  const x = e.clientX,
    y = e.clientY
  if (pointer.board) {
    const c = cell(s, x, y)
    if (c < 0) {
      return
    }
    const a = s.path.at(-1),
      [u, v] = s.pos(a),
      [i, j] = s.pos(c)
    if (u === i || v === j) {
      const step = Math.sign(i - u) + s.w * Math.sign(j - v)
      while (step && s.path.at(-1) !== c && go(s.path.at(-1) + step)) {}
    } else {
      go(c)
    }
  } else {
    const dx = x - pointer.x,
      dy = y - pointer.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) {
      return
    }
    go(s.path.at(-1) + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * s.w))
    if (pointer) {
      pointer.x = x
      pointer.y = y
    }
  }
})

for (const type of ['pointerup', 'pointercancel']) {
  addEventListener(type, (e) => {
    pointer?.id === e.pointerId && (pointer = null)
  })
}

addEventListener('keydown', (e) => {
  if (!live() || e.repeat || e.ctrlKey || e.metaKey) {
    return
  }
  const step = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowDown: s.w,
    ArrowUp: -s.w,
    a: -1,
    d: 1,
    s: s.w,
    w: -s.w,
  }[e.key]
  const cmd = {
    Enter: 'action',
    Backspace: 'back',
    z: 'back',
    h: 'tip',
    r: 'action',
  }[e.key]
  if (step) {
    soundInit()
    go(s.path.at(-1) + step)
  } else {
    if (!cmd) {
      return
    }
    control(cmd)
  }
  e.preventDefault()
})

function pause() {
  last = performance.now()
  pointer = null
  audio && soundInit()
  state()
}

document.addEventListener('visibilitychange', pause)

document.addEventListener('freeze', () => {
  frozen = !0
  pause()
})

document.addEventListener('resume', () => {
  frozen = !1
  pause()
})

addEventListener('blur', () => {
  running = !1
  pause()
})

addEventListener('focus', () => {
  running = !0
  pause()
})

addEventListener('pagehide', () => {})

addEventListener('contextmenu', (e) => e.preventDefault())

function resize() {
  size(s, safe)
  paint()
}

addEventListener('resize', resize)

function paint() {
  draw(s, clock, 'move' === status(s) ? options(s) : [], advice)
}

resize()

update()

state('ready')

requestAnimationFrame(function loop(now) {
  const dt = Math.max(0, (now - last) / 1000)
  last = now
  if (live()) {
    clock += Math.min(dt, 0.085)
    beat += dt
    if (pending) {
      const { x, y, expires } = pending
      pending = null
      const button = document.elementFromPoint(x, y)?.closest('button')
      now < expires && (button ? control(button.id) : press(x, y, -1))
    }
    if (until && clock >= until) {
      until = 0
      update()
    }
    paint()
    beat > 0.42 && state()
  }
  requestAnimationFrame(loop)
})
