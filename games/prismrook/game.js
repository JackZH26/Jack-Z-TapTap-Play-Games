import { i18n, tr } from './locale.js'

import { puzzle, rotate, mask, explore, award } from './locks.js'

import { makeView } from './jewels.js'

import { sky, scale, plate, glints, arrows } from './dial.js'

const $ = (id) => document.getElementById(id)

const main = document.querySelector('main'),
  box = document.querySelector('section'),
  end = document.querySelector('aside')

const view = makeView($('jewels'))

let best = 0,
  clears = 0

const key = 'prismrook.1'

try {
  const saved = JSON.parse(localStorage.getItem(key) || '{}')
  Number.isSafeInteger(saved.best) && (best = saved.best)
  Number.isSafeInteger(saved.clears) && (clears = saved.clears)
} catch {}

function save() {
  const value = JSON.stringify({
    best,
    clears,
  })
  try {
    localStorage.setItem(key, value)
  } catch {}
}

let audio

function unlock() {
  try {
    audio || (audio = new AudioContext())
    'suspended' === audio.state && audio.resume().catch(() => {})
  } catch {}
}

function play(...tones) {
  running &&
    'running' === audio?.state &&
    tones.forEach((freq, i) => {
      const t = audio.currentTime + 0.075 * i,
        g = audio.createGain(),
        o = audio.createOscillator()
      o.type = freq < 220 ? 'triangle' : 'sine'
      o.frequency.value = freq
      g.gain.setValueAtTime(0.001, t)
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38)
      o.connect(g)
      g.connect(audio.destination)
      o.start(t)
      o.stop(t + 0.4)
    })
}

let attempt,
  running = !0,
  markers = []

let index, score, personal, lock, points, steps, path, hinted, chain, variant, partial, assisted

let peek = 0,
  held = 0,
  inspecting = !1

let anim,
  burst,
  over,
  elapsed,
  idle,
  started,
  pointer,
  last = 0,
  pushed = 0

function state(type = 'state') {
  pushed = performance.now()
}

function level(action, info = {}) {
  'start' !== action && 'hint' !== action && (attempt = null)
}

function invalidate() {
  markers = []
}

function begin() {
  started || (started = !0)
}

function setup() {
  lock = puzzle(index, variant)
  points = lock.points
  steps = idle = burst = 0
  anim = null
  hinted = assisted = !1
  refresh()
}

function reset() {
  index = score = personal = chain = elapsed = 0
  started = partial = !1
  over = ''
  variant = Math.floor(8 * Math.random())
  end.hidden = !0
  peek = held = 0
  inspecting = !1
  pointer = void 0
  invalidate()
  setup()
}

function refresh() {
  path = explore(points).get(lock.target)
  view.load(points)
  view.draw(null, 0)
  hud()
}

function hud() {
  const left = lock.budget - steps,
    bits = mask(points)
  const count = (n) => n.toString(2).replace(/0/g, '').length
  $('stage').textContent = tr('lock') + String(index + 1).padStart(2, '0') + ' / 12'
  $('score').textContent = score + ' ✦'
  const friend = markers.find((m) => m.value > score)
  $('record').textContent = friend ? tr('friend') + friend.value : tr('best') + best
  $('holes').textContent =
    tr('match') +
    count(bits & lock.target) +
    ' / ' +
    count(lock.target) +
    (bits & ~lock.target ? tr('extra') + count(bits & ~lock.target) : '')
  $('moves').textContent = tr('left') + left + tr('par') + lock.par
  $('moves').style.color = left <= 2 ? '#ff937d' : ''
  $('status').textContent = burst
    ? '✦ ' + (steps !== lock.par || hinted ? tr(hinted ? 'assist' : 'win') : tr('perfect'))
    : left < path.length
      ? tr('limit')
      : hinted
        ? tr('hinted')
        : 0 === index
          ? tr('start')
          : 1 === index
            ? tr('peek')
            : count(bits & ~lock.target)
              ? tr('remove')
              : tr('stack')
  $('help').hidden = !!over
  over && !end.hidden && ($('status').textContent = tr('done' === over ? 'success' : 'again'))
  $('help').textContent = left < path.length ? tr('reset') : tr(hinted ? 'guide' : 'hint')
  plate(lock.target, bits, left, lock.budget, (!hinted && 0 !== index) || burst ? null : path[0])
}

function finish(win) {
  over = win ? 'done' : steps < lock.budget ? 'short' : 'fail'
  idle = 0
  win ||
    level('fail', {
      reason: 'short',
    })
  invalidate()
  win && !partial && clears++
  save()
  win || showResult(!1)
}

function showResult(win) {
  idle = 0
  end.querySelector('b').textContent = tr(over)
  end.querySelector('span').textContent = tr('unlocked') + (win ? 12 : index) + tr('score') + score + tr('points')
  end.dataset.win = String(win)
  end.hidden = !1
  hud()
  win ? play(523, 659, 784, 1047, 1319, 1568) : play(294, 196, 147, 98)
  state()
}

function land() {
  points = rotate(points, anim.dir)
  anim = null
  steps++
  idle = 0
  if (mask(points) === lock.target) {
    const clean = steps === lock.par && !hinted
    const gain = hinted ? 75 : clean ? 200 : 100
    score += gain
    burst = 0.001
    level('win', {
      stars: clean ? 3 : hinted ? 1 : 2,
    })
    chain = award(null, clean && !assisted, chain, index, !partial)
    personal += gain
    best = Math.max(best, personal)
    11 === index ? finish(!0) : save()
    play(523, 659, 784, clean ? 1319 : 1047)
  } else {
    steps !== lock.budget ? play(330 + 19 * steps) : finish(!1)
  }
  refresh()
  state()
}

function turn(dir) {
  begin()
  anim = {
    dir,
    t: 0,
  }
  idle = 0
  play(174)
  glints(points, lock.target, -1, 0)
}

function input(dir) {
  if (running && !document.hidden) {
    unlock()
    if (over) {
      if (!end.hidden && idle > 0.28) {
        reset()
        state()
      }
    } else if (!(anim || burst || inspecting)) {
      if (peek) {
        peek = 0
        view.draw(null, 0)
      }
      if ('hint' === dir) {
        begin()
        if (path.length > lock.budget - steps) {
          finish(!1)
          return
        }
        if (!hinted) {
          hinted = !0
          level('hint')
          play(880)
          hud()
        }
      } else {
        dir && turn(dir)
      }
    }
  }
}

function layout(s) {
  s && (main.style.inset = [s.top || 0, s.right || 0, s.bottom || 0, s.left || 0].map((x) => x + 'px').join(' '))
  cancelPress()
  const wide = main.clientWidth > 1.45 * main.clientHeight
  box.classList.toggle('wide', wide)
  const size = Math.floor(
    wide
      ? Math.min(main.clientWidth / 2.12, 0.98 * main.clientHeight, 545)
      : Math.min(0.98 * main.clientWidth, main.clientHeight / 1.43, 610),
  )
  box.style.transform = wide ? 'translateX(-52%)' : ''
  $('crest').hidden = wide || main.clientHeight < 1.75 * size
  box.style.width = size + 'px'
  box.style.height = Math.floor(size * (wide ? 1 : 1.41)) + 'px'
  const n = Math.ceil(size * Math.min(devicePixelRatio, 2))
  sky()
  scale(n)
  view.resize(n)
  if (lock) {
    anim || view.draw('P', 0.46 * peek)
    hud()
    paint()
  }
}

function paint() {
  if (anim) {
    const t = anim.t
    view.draw(anim.dir, t * t * (3 - 2 * t))
  }
  if (!anim && (inspecting || peek) && (!inspecting || 1 !== peek)) {
    peek = inspecting ? Math.min(1, peek + 0.09) : Math.max(0, peek - 0.12)
    view.draw('P', 0.46 * peek * peek * (3 - 2 * peek))
  }
  glints(points, lock.target, anim || peek ? -1 : elapsed, burst)
  $('finger').hidden = !0
}

function direction(x, y) {
  return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'R' : 'L') : y > 0 ? 'D' : 'U'
}

function tap(x, y) {
  const r = $('dial').getBoundingClientRect(),
    h = $('help').getBoundingClientRect()
  const dx = x - r.left - r.width / 2,
    dy = y - r.top - r.height / 2
  input(
    x >= h.left && x <= h.right && y >= h.top && y <= h.bottom
      ? 'hint'
      : Math.hypot(dx, dy) < 0.13 * r.width
        ? 0 === index
          ? path[0]
          : 'R'
        : direction(dx, dy),
  )
}

addEventListener('pointerdown', (e) => {
  if (running && e.isPrimary && 0 === e.button) {
    pointer = e
    held = 0
    unlock()
    e.target.setPointerCapture?.(e.pointerId)
  }
})

function cancelPress() {
  pointer = null
  held = 0
  inspecting = !1
}

addEventListener('pointercancel', cancelPress)

addEventListener('pointerup', (e) => {
  if (!pointer || pointer.pointerId !== e.pointerId) {
    return
  }
  const dx = e.clientX - pointer.clientX,
    dy = e.clientY - pointer.clientY
  const preview = inspecting
  cancelPress()
  preview || (Math.hypot(dx, dy) > 18 ? input(direction(dx, dy)) : tap(e.clientX, e.clientY))
})

addEventListener('keydown', (e) => {
  if (e.repeat) {
    return
  }
  const dir = {
    ArrowLeft: 'L',
    ArrowRight: 'R',
    ArrowUp: 'U',
    ArrowDown: 'D',
    KeyH: 'hint',
    Enter: over ? 'R' : 'hint',
  }[e.code]
  if (dir) {
    e.preventDefault()
    input(dir)
  }
})

addEventListener('visibilitychange', () => {
  last = 0
  cancelPress()
})

addEventListener('resize', () => layout())

for (const name of ['contextmenu', 'selectstart', 'dragstart']) {
  addEventListener(name, (e) => e.preventDefault())
}

layout()

reset()

paint()

state('ready')

requestAnimationFrame(function frame(now) {
  requestAnimationFrame(frame)
  if (!running || document.hidden) {
    last = 0
    return
  }
  const dt = last ? Math.min(0.08, (now - last) / 1000) : 0
  last = now
  elapsed += dt
  idle += dt
  pointer && pointer.target !== $('help') && !anim && !burst && !over && (held += dt) > 0.32 && (inspecting = !0)
  if (anim) {
    anim.t = Math.min(1, anim.t + dt / 0.32)
    anim.t >= 1 && land()
  } else if (burst) {
    burst += dt / 0.82
    if (burst >= 1) {
      if (over) {
        burst = 0
        showResult(!0)
      } else {
        index++
        setup()
        state()
      }
    }
  }
  now - pushed > 650 && state()
  paint()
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
  hud()
  if (over && !end.hidden) {
    end.querySelector('b').textContent = tr(over)
    end.querySelector('span').textContent =
      tr('unlocked') + ('done' === over ? 12 : index) + tr('score') + score + tr('points')
  }
  state()
}

i18n.onLocaleChange(localize)

localize()
