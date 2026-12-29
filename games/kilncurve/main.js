import { i18n, tr } from './locale.js'

import { wheel } from './wheel.js'

import { room } from './studio.js'

import { paint } from './paint.js'

import { fresh, trim, award, forms, clamp, N, earned, focusWeek } from './clay.js'

const $ = (id) => document.getElementById(id),
  main = document.querySelector('main')

const view = wheel($('pot'))

let best = 0,
  clearedMask = 0

const key = 'kilncurve.1'

const stamps = forms.map(() => 0)

try {
  const saved = JSON.parse(localStorage.getItem(key) || '{}')
  Number.isSafeInteger(saved.best) && (best = saved.best)
  Array.isArray(saved.stamps) &&
    stamps.forEach((_, i) => {
      const value = saved.stamps[i]
      Number.isInteger(value) && value >= 0 && value <= 15 && (stamps[i] = value)
    })
  if (Number.isInteger(saved.clearedMask) && saved.clearedMask >= 0 && saved.clearedMask < 1 << forms.length) {
    clearedMask = saved.clearedMask
  } else if (Number.isInteger(saved.clears) && saved.clears > 0 && saved.clears <= forms.length) {
    clearedMask = (1 << saved.clears) - 2
    ;(1 === saved.clears || stamps[0]) && (clearedMask |= 1)
  }
} catch {}

function save() {
  const value = JSON.stringify({
    best,
    clears: 32 - Math.clz32(clearedMask),
    clearedMask,
    stamps,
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

let running = !0,
  s = fresh(0),
  score = 0,
  time = 0,
  age = 0,
  last = 0

let attempt,
  end = '',
  started = !1,
  partial = !1,
  delay = 0,
  safe = {}

let kilnOwner,
  markers = [],
  side = 1,
  x = 76,
  y = 32,
  keyboard = !1,
  contact = !1

let focus = focusWeek(Date.now()),
  newSeals = 0

let chips = [],
  rasp = 0,
  grain = 0,
  alerted = !1,
  pointer = null

const keys = new Set()

function level(action, more = {}) {
  'start' !== action && (attempt = null)
}

function invalidate() {
  markers = []
}

function release() {
  const id = pointer
  contact = !1
  pointer = null
  keys.clear()
  s.warning = 0
  alerted = !1
  null !== id && main.hasPointerCapture?.(id) && main.releasePointerCapture(id)
}

function reset(index = 0) {
  release()
  s = fresh(index)
  focus = focusWeek(Date.now())
  newSeals = 0
  age = delay = 0
  chips = []
  end = ''
  started = keyboard = !1
  side = 1
  x = s.goal[12]
  y = 24
  if (!index) {
    score = 0
    invalidate()
    partial = !1
  }
}

function begin() {
  started = !0
  try {
    const session = void 0
    ;(s.index, 0) && !partial && (kilnOwner = session)
  } catch {}
  s.index
}

function finish(value) {
  end = value
  delay = 0
  release()
  const win = 'fired' === end,
    final = !win || 7 === s.index
  if (win) {
    const points = award(s)
    score += points
    level('win', {
      stars: 0 === s.damage ? 3 : points >= 755 ? 2 : 1,
    })
    if (!partial || s.index) {
      newSeals = earned(s) & ~stamps[s.index]
      stamps[s.index] |= newSeals
      clearedMask |= 1 << s.index
      s.damage
      s.index
      final && kilnOwner?.read?.()
    }
    best = Math.max(best, score)
    save()
    play(392, 587, 784, 987, 1175)
  } else {
    level('fail', {
      reason: 'short',
    })
    play(196, 147, 98, 65)
  }
  final && invalidate()
}

function draw() {
  view.draw(s, time, 'fired' === end ? Math.min(1, 1.45 * delay) : 0)
  paint($('hud'), s, {
    time,
    x,
    y,
    side,
    contact,
    demo: !1,
    started,
    delay,
    end,
    score,
    best,
    keyboard,
    chips,
    focus,
    stamps,
    newSeals,
    friend: markers.find((m) => m.value > score),
  })
}

let layoutKey

function layout(next = safe) {
  safe = next
  const { top = 0, bottom = 0, right = 0, left = 0 } = safe,
    w = innerWidth,
    h = innerHeight
  const cx = (w - right + left) / 2,
    cy = (h + top - bottom) / 2
  const wide = w - right - left > 1.55 * (h - top - bottom)
  const W = wide ? 820 : 400,
    H = wide ? 382 : 560
  const k = Math.max(0.05, Math.min((w - right - left) / W, (h - top - bottom) / H, 1.72))
  const pixels = Math.min(840, Math.ceil(400 * k * Math.min(2, devicePixelRatio)))
  const key = [w, h, cx, cy, k, pixels].join('/')
  if (key === layoutKey) {
    return
  }
  release()
  layoutKey = key
  Object.assign(main.style, {
    left: cx - (W * k) / 2 + 'px',
    top: cy - (H * k) / 2 + 'px',
    width: W * k + 'px',
    height: H * k + 'px',
  })
  Object.assign($('pot').style, {
    left: 0,
    top: ((H - 560) * k) / 2 + 'px',
    width: 400 * k + 'px',
    height: 560 * k + 'px',
  })
  const density = Math.max(600, pixels) / 400
  $('hud').width = Math.round(W * density)
  $('hud').height = Math.round(H * density)
  view.resize(pixels)
  room($('room'), w, h, cx - (W / 2 - 200) * k, cy, k)
  draw()
}

function cut(dt) {
  const result = trim(s, y, x, dt)
  if ('string' !== typeof result) {
    if (s.warning > 0.025 && !alerted) {
      alerted = !0
      play(138, 97)
    }
    s.warning || (alerted = !1)
    if (result) {
      if (time > rasp) {
        rasp = time + 0.105
        play(178 + Math.floor(y / 8))
      }
      if (time > grain) {
        grain = time + 0.024
        chips.push({
          x: side * s.radius[Math.round(y / 2)],
          y: y - 138,
          t: 0,
          vx: side * (62 + 134 * Math.random()),
          vy: -126 * Math.random(),
          w: 6 + 10 * Math.random(),
          col: Math.random() < 0.55 ? '#e78345' : '#ffbd74',
        })
      }
    }
  } else {
    finish(result)
  }
}

function update(dt) {
  time += dt
  age += dt
  for (const a of chips) {
    a.t += dt
    a.x += a.vx * dt
    a.vy += 470 * dt
    a.y += a.vy * dt
  }
  chips = chips.filter((a) => a.t < 0.39)
  if (end) {
    delay += dt
  } else {
    if (keyboard) {
      const held = (k) => Number(keys.has(k))
      x = clamp(x + 68 * (held('KeyD') - held('KeyA')) * dt, 16, 128)
      y = clamp(y + 78 * (held('KeyS') - held('KeyW')) * dt, 0, 2 * N)
    }
    started && (s.elapsed += dt)
    contact && cut(dt)
  }
}

function startInput() {
  if (!running || document.hidden) {
    return !1
  }
  unlock()
  if (end) {
    delay > ('lost' === end ? 0.45 : 0.8) && reset('fired' === end && s.index < 7 ? s.index + 1 : 0)
    return !1
  }
  return !0
}

function move(px, py) {
  const r = $('pot').getBoundingClientRect(),
    u = (400 * (px - r.left)) / r.width - 200
  side = u < 0 ? -1 : 1
  x = clamp(Math.abs(u), 16, 128)
  y = clamp((560 * (py - r.top)) / r.height - 142, 0, 2 * N)
}

function beginStroke() {
  started || begin()
  s.strokes || (s.fromFoot = y >= 2 * N - 16 && x <= 116)
  s.strokes++
  contact = !0
  cut(0.05)
}

function press(px, py, id) {
  if (!startInput()) {
    return
  }
  const r = $('pot').getBoundingClientRect()
  const u = (400 * (px - r.left)) / r.width - 200,
    v = (560 * (py - r.top)) / r.height - 142
  if (!(Math.abs(u) > 128 || v < -16 || v > 2 * N + 18)) {
    release()
    keyboard = !1
    move(px, py)
    pointer = id
    beginStroke()
    null === id && release()
    draw()
  }
}

addEventListener('pointerdown', (e) => {
  if (e.isPrimary && 0 === e.button && null === pointer) {
    press(e.clientX, e.clientY, e.pointerId)
    if (pointer === e.pointerId) {
      try {
        main.setPointerCapture?.(pointer)
      } catch {}
    }
  }
})

addEventListener('pointermove', (e) => {
  if (pointer !== e.pointerId) {
    return
  }
  const { clientX: px, clientY: py } = e
  px < 0 || py < 0 || px >= innerWidth || py >= innerHeight || !('mouse' !== e.pointerType || 1 & e.buttons)
    ? release()
    : move(px, py)
})

function endStroke(e) {
  e.pointerId === pointer && release()
}

for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  addEventListener(evt, endStroke)
}

document.documentElement.addEventListener('pointerleave', endStroke)

addEventListener('keydown', (e) => {
  if (!e.repeat) {
    if (['Escape', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)) {
      e.key
    } else if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'Enter'].includes(e.code) && startInput()) {
      e.preventDefault()
      null !== pointer && release()
      keyboard = !0
      side = 1
      keys.add(e.code)
      'Space' !== e.code || contact || beginStroke()
    }
  }
})

addEventListener('keyup', (e) => {
  keys.delete(e.code)
  if (keyboard && 'Space' === e.code) {
    contact = !1
    s.warning = 0
    alerted = !1
  }
})

function suspend() {
  last = 0
  release()
}

for (const event of ['blur', 'pagehide']) {
  addEventListener(event, suspend)
}

for (const event of ['visibilitychange', 'freeze', 'resume']) {
  document.addEventListener(event, suspend)
}

document.addEventListener('visibilitychange', function syncHeartbeat() {
  clearInterval(void 0)
})

addEventListener('resize', () => {
  null !== pointer && release()
  layout()
})

for (const name of ['contextmenu', 'selectstart', 'dragstart']) {
  addEventListener(name, (e) => e.preventDefault())
}

layout()

requestAnimationFrame(function frame(t) {
  if (running && !document.hidden) {
    if (last && t - last > 420) {
      release()
      last = 0
    }
    let dt = last ? Math.min(0.001 * (t - last), 0.08) : 0
    last = t
    while (dt > 0) {
      const step = Math.min(dt, 1 / 90)
      update(step)
      dt -= step
    }
    draw()
  }
  requestAnimationFrame(frame)
})

function localize() {
  document.title = i18n.t('_meta.title')
  document.querySelector('#hud').setAttribute('aria-label', tr('controls'))
  draw()
}

i18n.onLocaleChange(localize)

localize()
