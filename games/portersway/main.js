import { i18n, tr } from './locale.js'

import { makeStation } from './model.js'

import { hall } from './hall.js'

import { sign } from './sign.js'

import { tick, fresh, change, prize } from './balance.js'

const $ = (id) => document.getElementById(id),
  main = document.querySelector('main')

const view = makeStation($('scene')),
  draw = sign($('sign'))

let best = 0,
  clears = 0

const key = 'portersway.1'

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
      g.gain.exponentialRampToValueAtTime(0.095, t + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36)
      o.connect(g)
      g.connect(audio.destination)
      o.start(t)
      o.stop(t + 0.4)
    })
}

let s,
  started,
  partial,
  running = !0,
  now = 0,
  over = '',
  delay = 0,
  base = 0

let attempt,
  markers = [],
  held = 0,
  safe = {},
  last = 0,
  pushed = 0

function state(type = 'state') {
  pushed = performance.now()
}

function level(action, detail = {}) {
  'start' !== action && (attempt = null)
}

function invalidate() {
  markers = []
}

function reset() {
  s = fresh(Math.random() < 0.5)
  started = partial = !1
  base = delay = held = 0
  over = ''
  invalidate()
}

function begin() {
  started = !0
  state()
}

function finish(win) {
  over = win ? 'win' : 'lost'
  delay = held = 0
  level(
    win ? 'win' : 'fail',
    win
      ? {
          stars: s.score >= 2800 ? 3 : s.score >= 2000 ? 2 : 1,
        }
      : {
          reason: 'miss',
        },
  )
  invalidate()
  if (win) {
    partial || clears++
    play(392, 494, 587, 784, 988, 1175)
  } else {
    play(175, 123, 87, 62)
  }
  save()
  state()
}

function layout(next = safe) {
  movingPointer = null
  held = 0
  safe = next
  const { top = 0, bottom = 0, right = 0, left = 0 } = safe,
    w = innerWidth,
    h = innerHeight
  const cx = (w - right + left) / 2,
    cy = (h + top - bottom) / 2,
    k = Math.max(1, Math.min((w - right - left) / 10, (h - top - bottom) / 11, 90))
  Object.assign(main.style, {
    width: 10 * k + 'px',
    height: 11 * k + 'px',
    left: cx - 5 * k + 'px',
    top: cy - 5.5 * k + 'px',
  })
  const pixels = Math.ceil(10 * k * Math.min(devicePixelRatio, 2))
  $('sign').width = Math.max(640, pixels)
  $('sign').height = 1.1 * $('sign').width
  hall($('station'), w, h, cx, cy, k)
  view.resize(Math.min(1024, pixels))
  paint()
}

function paint() {
  const fade = 'lost' === over ? Math.min(1, 1.95 * Math.max(0, delay - 0.08)) : 0
  view.draw(s, fade)
  draw(s, {
    best,
    now,
    over,
    demo: !1,
    delay,
    started,
    friend: markers.find((m) => m.value > s.score),
  })
}

function update(dt) {
  now += dt
  if (over) {
    const show = delay <= 0.42
    delay += dt
    show && delay > 0.42 && state()
    'lost' === over && (s.angle += (0.218 * Math.sign(s.angle || 1) - s.angle) * dt * 8)
    return
  }
  if (!started) {
    return
  }
  held && (s.goal = clamp(s.goal + dt * held * 3.8))
  const time = s.duration - s.t,
    heat = s.heat
  const result = tick(s, dt)
  heat < 0.1 && s.heat >= 0.1 && play(166, 123)
  time > 0.49 && time - dt <= 0.49 && play(880)
  if (result) {
    if ('change' === result) {
      s.gain = prize(s, null)
      s.score += s.gain
      change(s)
      best = Math.max(best, s.score - base)
      save()
      s.chain ? play(116, 523, 659, 784 + 66 * Math.min(4, s.chain)) : play(103, 294)
      state()
    } else {
      finish('won' === result)
    }
  }
}

function clamp(v) {
  return Math.max(-2.88, Math.min(2.88, v))
}

function act(x, dir = 0, moving = !1) {
  if (!running) {
    return
  }
  moving || unlock()
  if (over) {
    if (delay > 0.42) {
      reset()
      paint()
      state()
    }
    return
  }
  started || begin()
  const r = main.getBoundingClientRect()
  held = dir
  s.goal = clamp(dir ? s.goal + 0.11 * dir : (10 * (x - r.left - r.width / 2)) / r.width)
}

let movingPointer = null

addEventListener('pointerdown', (e) => {
  if (e.isPrimary && 0 === e.button) {
    movingPointer = e.pointerId
    act(e.clientX)
  }
})

for (const type of ['pointercancel', 'pointerup']) {
  addEventListener(type, (e) => {
    e.pointerId === movingPointer && (movingPointer = null)
  })
}

addEventListener('pointermove', (e) => {
  e.pointerId === movingPointer && e.isPrimary && 1 & e.buttons && !over && started && act(e.clientX, 0, !0)
})

addEventListener('keydown', (e) => {
  if (e.repeat) {
    return
  }
  const dir = {
    ArrowLeft: -1,
    ArrowRight: 1,
    KeyA: -1,
    KeyD: 1,
  }[e.code]
  if (dir) {
    e.preventDefault()
    act(0, dir)
  } else {
    ;['Space', 'Enter'].includes(e.code)
      ? act(main.getBoundingClientRect().left + main.offsetWidth / 2)
      : ['Escape', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key) && e.key
  }
})

addEventListener('keyup', () => {
  held = 0
})

for (const event of ['blur', 'visibilitychange']) {
  addEventListener(event, () => {
    last = held = 0
  })
}

addEventListener('resize', () => layout())

for (const name of ['contextmenu', 'selectstart', 'dragstart']) {
  addEventListener(name, (e) => e.preventDefault())
}

reset()

layout()

state('ready')

requestAnimationFrame(function frame(t) {
  if (running && !document.hidden) {
    let remaining = last ? Math.min(0.1, 0.001 * (t - last)) : 0
    last = t
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120)
      update(dt)
      remaining -= dt
    }
    paint()
    t - pushed > 650 && state()
  }
  requestAnimationFrame(frame)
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
  paint()
  state()
}

i18n.onLocaleChange(localize)

localize()
