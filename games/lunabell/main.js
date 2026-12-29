import { i18n, tr } from './locale.js'

import { flight, move, position, award, merit } from './flight.js'

import { dock } from './scene.js'

import { scenery } from './sky.js'

import { panel } from './hud.js'

const el = (id) => document.getElementById(id),
  main = document.querySelector('main')

const view = dock(el('world')),
  ctx = el('hud').getContext('2d')

const key = 'lunabell.v1'

let best = 0,
  passed = 0

try {
  const v = JSON.parse(localStorage.getItem(key) || '{}')
  Number.isInteger(v.best) && v.best <= 2080 && v.best >= 0 && (best = v.best)
  Number.isInteger(v.passed) && v.passed >= 0 && v.passed <= 255 && (passed = v.passed)
} catch {}

function save() {
  if (!ai) {
    try {
      const val = JSON.stringify({
        best,
        passed,
      })
      localStorage.setItem(key, val)
    } catch {}
  }
}

let audio, mix

function volume() {
  mix && (mix.gain.value = active && !document.hidden ? 1 : 0)
}

function unlock() {
  try {
    if (!audio) {
      audio = new AudioContext()
      mix = audio.createGain()
      mix.connect(audio.destination)
      volume()
    }
    audio.resume().catch(() => {})
  } catch {}
}

function tone(...notes) {
  'running' === audio?.state &&
    mix?.gain.value &&
    notes.forEach((hz, j) => {
      const osc = audio.createOscillator(),
        env = audio.createGain(),
        t = audio.currentTime + 0.092 * j
      osc.type = hz < 150 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(hz, t)
      osc.frequency.exponentialRampToValueAtTime(hz < 150 ? 36 : 1.02 * hz, t + 0.2)
      env.gain.setValueAtTime(0, t)
      env.gain.linearRampToValueAtTime(0.15, t + 0.008)
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.38)
      osc.connect(env)
      env.connect(mix)
      osc.start(t)
      osc.stop(t + 0.4)
    })
}

let attempt,
  active = !0,
  ai = !1,
  safe = {},
  s = flight(0),
  score = 0,
  complete = 0

let friends = [],
  started = !1,
  held = !1,
  pulse = 0

let last = 0,
  clock = 0,
  raf = 0,
  heart = 0

function invalidate() {
  friends = []
}

function over() {
  return ['hard', 'miss'].includes(s.status) || ('land' === s.status && 7 === s.i)
}

function state(type = 'state') {
  heart = performance.now()
}

function level(action, fields = {}) {
  'start' !== action && (attempt = null)
}

let brakePointer = null

function release() {
  brakePointer = null
  held = !1
  pulse = 0
}

function reset() {
  release()
  started = !1
  score = complete = 0
  invalidate()
  s = flight(0)
  layout()
}

function start() {
  started || (started = !0)
  s.partial
  s.status = 'fly'
}

function settle() {
  release()
  const ok = 'land' === s.status
  s.gain = ok ? award(s) : 10
  score += s.gain
  if (ok) {
    const soft = s.v < 0.7
    level('win', {
      stars: soft ? 3 : 2,
    })
    if (!s.partial) {
      passed |= 1 << s.i
      merit(null, ++complete, soft)
    }
    tone(440, 554, 659, 880)
  } else {
    level('fail', {
      reason: 'miss' === s.status ? 'miss' : 'collision',
    })
    tone(140, 92, 65)
  }
  best = Math.max(best, score)
  save()
  over() && invalidate()
  state()
}

function press(replay = !1) {
  if (active && !ai && !document.hidden) {
    unlock()
    if ('fly' !== s.status && 'ready' !== s.status) {
      if (s.wait < 0.38 && !s.demoCrash) {
        return
      }
      if (over()) {
        reset()
      } else {
        s = flight(s.i + 1)
        layout()
      }
    }
    ;('ready' !== s.status && started) || start()
    held = !replay
    pulse = 0.09
    if (s.fuel > 0) {
      tone(116)
      s.fire = !0
    }
    paint()
    state()
    return !0
  }
}

function tick(dt) {
  clock += dt
  if (ai) {
    s.demoTime = (s.demoTime || 0) + dt
    s.demoTime >= 7.9 && (s = flight(0))
  }
  ai && 'ready' === s.status && active && (s.status = 'fly')
  if ('fly' === s.status) {
    if (ai || started) {
      s.h < 3.15 && (dt *= 0.62)
      while (dt > 0) {
        const d = Math.min(dt, 1 / 120)
        dt -= d
        const auto = (s.h < 1.05 && s.v > 1.12) || (s.t > 0.52 && s.t < 0.74)
        move(s, d, ai ? auto : held || pulse > 0)
        pulse -= d
        if (ai && 'fly' !== s.status) {
          s.demoCrash = !0
          state()
          break
        }
        if ('fly' !== s.status) {
          settle()
          break
        }
      }
    }
  } else {
    s.wait += dt
    if (ai && s.demoCrash && s.wait >= 1.1) {
      s = flight(0)
      state()
    }
  }
}

function paint() {
  view.draw(s, position(s), clock)
  const next = friends.find((f) => f.value > score)
  panel(ctx, s, score, next ? tr('friend') + next.value : tr('best') + best, clock, ai)
}

function layout(next = safe) {
  safe = next
  const { left = 0, right = 0, top = 0, bottom = 0 } = safe,
    w = innerWidth,
    h = innerHeight
  const k = Math.max(1, Math.min((w - left - right) / 8, (h - top - bottom) / 12)),
    x = (w + left - right) / 2,
    y = (h + top - bottom) / 2
  Object.assign(main.style, {
    width: 8 * k + 'px',
    height: 12 * k + 'px',
    left: x - 4 * k + 'px',
    top: y - 6 * k + 'px',
  })
  scenery(el('sky'), x, y, k, s.i)
  view.resize(Math.min(820, Math.ceil(8 * k * Math.min(devicePixelRatio, 2))))
  const wide = w - left - right > 1.55 * (h - top - bottom)
  const width = wide ? Math.min(2940, Math.floor((100 * (w - left - right)) / k)) : 800
  ctx.canvas.width = width
  ctx.canvas.height = 1200
  Object.assign(ctx.canvas.style, {
    width: (width * k) / 100 + 'px',
    left: ((800 - width) * k) / 200 + 'px',
  })
  paint()
}

function wake() {
  last = 0
  release()
  volume()
  started && state()
  !active || document.hidden || raf || (raf = requestAnimationFrame(frame))
}

function frame(t) {
  raf = 0
  if (active && !document.hidden) {
    if (!last || t - last >= ('fly' === s.status || s.wait < 1 ? 12 : 31)) {
      const showResult = over() && s.wait < 0.38
      tick(last ? Math.min(0.08, (t - last) / 1000) : 0)
      last = t
      paint()
      ;(t - heart > 500 || (showResult && s.wait >= 0.38)) && state()
    }
    raf = requestAnimationFrame(frame)
  }
}

addEventListener('pointerdown', (e) => {
  if (e.isPrimary && 0 === e.button && press()) {
    brakePointer = e.pointerId
    try {
      e.target.setPointerCapture(e.pointerId)
    } catch {
      brakePointer = null
      held = !1
    }
  }
})

for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  addEventListener(name, (e) => {
    if (e.pointerId === brakePointer) {
      brakePointer = null
      held = !1
    }
  })
}

addEventListener('keydown', (e) => {
  if (!e.repeat) {
    if ('Space' === e.code || 'Enter' === e.code) {
      e.preventDefault()
      press()
    } else {
      ;['Escape', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown'].includes(e.key) && e.key
    }
  }
})

addEventListener('keyup', (e) => {
  ;['Space', 'Enter'].includes(e.code) && (held = !1)
})

addEventListener('blur', release)

document.addEventListener('visibilitychange', wake)

addEventListener('resize', () => layout())

for (const name of ['contextmenu', 'selectstart', 'dragstart']) {
  addEventListener(name, (e) => e.preventDefault())
}

layout()

state('ready')

wake()

function localize() {
  document.title = i18n.t('_meta.title')
  document.querySelector('#hud').setAttribute('aria-label', tr('controls'))
  paint()
}

i18n.onLocaleChange(localize)

localize()
