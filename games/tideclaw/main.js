import { i18n, tr } from './locale.js'

import { fresh, clamp, resolve } from './tide.js'

import { resize, point, draw } from './lagoon.js'

const key = 'tideclaw.best.v1'

let on = !0,
  safe = {},
  frozen = !1

let storage,
  rank,
  targets = [],
  open = !1

let q = fresh(),
  elapsed = 0,
  clock = 0,
  last = performance.now(),
  best = 0,
  won = !1

let audio,
  pointer,
  pending,
  axis = 0

const active = () => on && !document.hidden && !frozen

try {
  storage = localStorage
  const save = JSON.parse(storage.getItem(key) || '{}')
  best = Number(save.best) || 0
  won = !!save.won
} catch {}

function save() {
  try {
    storage?.setItem(
      key,
      JSON.stringify({
        best,
        won,
      }),
    )
  } catch {}
}

function unlock() {
  try {
    audio || (audio = new AudioContext())
    ;(active() ? audio.resume() : audio.suspend()).catch(() => {})
  } catch {}
}

function sound(ok) {
  if (!audio || !active()) {
    return
  }
  const base = ok ? 392 * 2 ** (Math.min(9, q.combo) / 12) : 186
  for (const [i, m] of (ok ? [1, 1.5, 2] : [1, 0.68]).entries()) {
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + 0.063 * i
    osc.type = ok ? 'sine' : 'triangle'
    osc.frequency.setValueAtTime(base * m, t)
    osc.frequency.exponentialRampToValueAtTime(base * m * (ok ? 1.09 : 0.45), t + 0.17)
    gain.gain.setValueAtTime(0.084, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28)
    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(t)
    osc.stop(t + 0.29)
  }
}

function level(action, fields = {}) {
  open && (open = 'start' === action)
}

function clear() {
  rank = null
  targets = []
}

function reset() {
  level('exit')
  clear()
  axis = elapsed = 0
  q = fresh()
}

function begin() {
  q.playing = !0
}

function finish() {
  q.hp && (won = !0)
  level(
    q.hp ? 'win' : 'fail',
    q.hp
      ? {
          stars: q.hp,
        }
      : {
          reason: 'sting' === q.hit.reason ? 'collision' : 'miss',
        },
  )
}

function input(x, y) {
  if (active()) {
    unlock()
    if (q.over) {
      if (q.flash) {
        return
      }
      reset()
    } else {
      q.playing || begin()
      q.aim = clamp(x)
    }
  }
}

addEventListener('pointerdown', (e) => {
  if (e.isPrimary && active()) {
    q.over || (pointer = e.pointerId)
    input(...point(e.clientX, e.clientY))
  }
})

addEventListener('pointermove', (e) => {
  pointer !== e.pointerId || q.over || input(...point(e.clientX, e.clientY))
})

for (const name of ['pointercancel', 'pointerup']) {
  addEventListener(name, (e) => {
    pointer === e.pointerId && (pointer = null)
  })
}

function direction(k) {
  return 'ArrowLeft' === k || 'a' === k ? -1 : 'ArrowRight' === k || 'd' === k ? 1 : 0
}

addEventListener('keydown', (e) => {
  if (active() && !e.repeat) {
    if (direction(e.key)) {
      if (q.over) {
        return
      }
      axis = direction(e.key)
      input(q.x + 0.22 * axis)
    } else {
      if (![' ', 'Enter'].includes(e.key)) {
        return
      }
      input(q.x)
    }
    e.preventDefault()
  }
})

addEventListener('keyup', (e) => {
  direction(e.key) === axis && (axis = 0)
})

function pause() {
  pointer = null
  axis = 0
  last = performance.now()
  audio && unlock()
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
  on = !1
  pause()
})

addEventListener('focus', () => {
  on = !0
  pause()
})

addEventListener('pagehide', () => {
  save()
  level('exit')
})

addEventListener('contextmenu', (e) => e.preventDefault())

function paint() {
  const next = targets.find((m) => m.value > q.score)
  draw(q, clock, !0, best, next ? String(next.label).slice(0, 6) + '  ' + next.value : '', rank)
}

let viewport = ''

function size() {
  const next = [innerWidth, innerHeight, devicePixelRatio, safe.top || 0, safe.bottom || 0, safe.right || 0].join(
    '/',
  )
  if (viewport !== next) {
    viewport = next
    resize(safe)
    paint()
  }
}

addEventListener('resize', size)

function tick(dt, wall) {
  if (pending) {
    performance.now() < pending.until && input(...pending.at)
    pending = null
  }
  clock += dt
  const revealing = q.over && q.flash > 0
  q.flash = Math.max(0, q.flash - dt)
  revealing && q.flash
  if (q.over || !q.playing) {
    return
  }
  axis && (q.aim = clamp(q.aim + 6 * axis * dt))
  const step = 12 * dt
  q.x += Math.max(-step, Math.min(step, q.aim - q.x))
  q.age += dt
  if (q.age >= q.duration) {
    resolve(q, !0, null)
    best = Math.max(q.personal, best)
    q.over && finish()
    save()
    sound(q.hit.ok)
  }
}

function frame() {
  const now = performance.now(),
    wall = (now - last) / 1000
  last = now
  try {
    tick(Math.min(0.066, wall))
    paint()
  } catch (error) {
    clearInterval(void 0)
    throw error
  }
}

size()

requestAnimationFrame(function loop() {
  active() && frame()
  requestAnimationFrame(loop)
})

function localize() {
  document.title = i18n.t('_meta.title')
  document.querySelector('canvas').setAttribute('aria-label', tr('controls'))
  paint()
}

i18n.onLocaleChange(localize)

localize()

