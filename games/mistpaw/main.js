import { i18n, tr } from './locale.js'

import { makeBridge } from './scene.js'

import { landscape } from './valley.js'

import { panel } from './hud.js'

import { route, award } from './path.js'

const main = document.querySelector('main')

const view = makeBridge(document.querySelector('#bridge')),
  hud = panel(document.querySelector('#hud'))

let best = 0,
  clears = 0,
  passed = 0

const key = 'mistpaw.v1'

try {
  const data = JSON.parse(localStorage.getItem(key) || '{}')
  Number.isSafeInteger(data.best) && (best = data.best)
  Number.isSafeInteger(data.clears) && (clears = data.clears)
  Number.isInteger(data.passed) && data.passed >= 0 && data.passed <= 255
    ? (passed = data.passed)
    : clears > 0 && (passed = 255)
} catch {}

function save() {
  if (ai) {
    return
  }
  const data = JSON.stringify({
    best,
    clears,
    passed,
  })
  try {
    localStorage.setItem(key, data)
  } catch {}
}

let sound

function unlock() {
  try {
    sound || (sound = new AudioContext())
    'suspended' === sound.state && sound.resume().catch(() => {})
  } catch {}
}

function play(...notes) {
  active &&
    !document.hidden &&
    'running' === sound?.state &&
    notes.forEach((v, i) => {
      for (const m of [1, 2.01, 3.94]) {
        const o = sound.createOscillator(),
          g = sound.createGain(),
          t = sound.currentTime + 0.072 * i
        o.frequency.value = v * m
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.073 / m, t + 0.006)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45 / m)
        o.connect(g)
        g.connect(sound.destination)
        o.start(t)
        o.stop(t + 0.48)
      }
    })
}

let ai = !1,
  active = !0,
  safe = {},
  time = 0,
  last = 0

let s,
  attempt,
  ach,
  seq = 0,
  friends = []

function invalidate() {
  friends = []
}

function level(action, data = {}) {
  ;['exit', 'win', 'fail'].includes(action) && (attempt = null)
}

let refresh

function bridge(stage) {
  refresh && stage !== s.stage && refresh(stage)
  Object.assign(s, {
    stage,
    path: route(stage),
    row: 0,
    col: 1,
    show: !0,
    used: !1,
    wait: 0,
    idle: 0,
    fly: null,
    queued: null,
    pulse: 1,
    burst: 0,
    bz: 0,
  })
}

function reset() {
  invalidate()
  s = {
    score: 0,
    steps: 0,
    base: 0,
    bells: 2,
    lost: !1,
    won: !1,
    started: !1,
  }
  bridge(0)
}

function begin() {
  s.started = !0
  try {
    ach = void 0
  } catch {}
}

function finish() {
  invalidate()
  s.won && !s.base && clears++
  save()
}

function jump(to) {
  if (!ai) {
    s.started || begin()
    if ((s.row, 0) && !attempt) {
      attempt = {
        visit: void 0,
        attempt: ++seq,
      }
      level('start', {
        level: s.stage + 1,
        mode: 1,
        replay: !!(passed & (1 << s.stage)),
      })
    }
  }
  s.fly = {
    to,
    t: 0,
  }
  s.idle = 0
  ai || (s.show = !1)
  play(330 + 55 * to)
}

function land() {
  const { to } = s.fly
  s.fly = null
  s.col = to
  s.idle = 0
  s.pulse = 0
  s.burst = 2.05 * (to - 1)
  s.bz = 0.75 * (s.path.length - 2 * s.row - 2) + 0.36
  if (to !== s.path[s.row]) {
    s.lost = !0
    s.queued = null
    play(220, 147, 98, 65)
    level('fail', {
      reason: 'miss',
    })
    finish()
    return
  }
  s.row++
  const end = s.row === s.path.length
  s.won = end && 7 === s.stage
  s.steps++
  const clean = !s.used && (!s.base || s.stage > 0)
  s.score += award(s.steps, end, clean, s.won && !s.base, ach)
  if (!ai) {
    end && (!s.base || s.stage > 0) && (passed |= 1 << s.stage)
    best = Math.max(best, s.score - s.base)
    save()
  }
  if (end) {
    level('win', {
      stars: s.used ? 2 : 3,
    })
    play(523, 659, 784, 1047)
    s.won && finish()
  } else {
    play([523, 659, 784, 880, 1047, 1175][s.row - 1])
  }
  if (null !== s.queued && !end) {
    let next = s.queued
    s.queued = null
    choose(next)
  }
}

function choose(col) {
  if (!ai && active && !document.hidden) {
    unlock()
    if (s.lost || s.won) {
      if (s.wait > 0.47) {
        reset()
        paint()
      }
    } else if (s.row !== s.path.length) {
      if (s.fly) {
        null === s.queued && (s.queued = col)
      } else {
        if (3 === col) {
          if (!s.show && s.bells) {
            s.bells--
            level('hint')
            s.show = !0
            s.used = !0
            play(784, 1175, 1568)
          }
        } else {
          jump(col)
        }
        paint()
      }
    }
  }
}

function tap(x, y) {
  const b = main.getBoundingClientRect()
  let u = (x - b.left) / b.width,
    v = (y - b.top) / b.height
  choose(u > 0.69 && v < 0.107 ? 3 : u < 0.372 ? 0 : u > 0.628 ? 2 : 1)
}

function tick(dt) {
  time += dt
  s.pulse += dt
  if (s.lost || s.row === s.path.length) {
    s.wait += dt
    !s.lost && !s.won && s.wait > 0.9 && bridge(s.stage + 1)
  } else if (s.fly) {
    s.fly.t += dt
    s.fly.t >= 0.34 && land()
  } else {
    s.idle += dt
    ai && s.idle > 1.38 && (2 === s.row ? reset() : jump(s.path[s.row]))
  }
}

function paint() {
  view.draw(s, time)
  hud(
    s,
    time,
    best,
    friends.find((x) => x.value > s.score),
    ai,
  )
}

function layout(next = safe) {
  safe = next
  let { right = 0, top = 0, bottom = 0, left = 0 } = safe
  const w = innerWidth,
    h = innerHeight,
    cx = (w + left - right) / 2,
    cy = (h + top - bottom) / 2
  const k = Math.max(1, Math.min((w - left - right) / 8, (h - top - bottom) / 12))
  Object.assign(main.style, {
    left: cx - 4 * k + 'px',
    top: cy - 6 * k + 'px',
    width: 8 * k + 'px',
    height: 12 * k + 'px',
  })
  refresh = (stage) => landscape(document.querySelector('#valley'), w, h, cx, cy, k, stage)
  refresh(s.stage)
  view.resize(Math.min(830, Math.ceil(8 * k * Math.min(devicePixelRatio, 2))))
  paint()
}

let raf = 0

function wake() {
  last = 0
  !active || document.hidden || raf || (raf = requestAnimationFrame(frame))
}

function frame(t) {
  raf = 0
  if (active && !document.hidden) {
    if (
      last &&
      t - last <
        (s.fly || s.pulse < 0.58 || (s.row === s.path.length && s.wait < 1) || (s.lost && s.wait < 1) ? 13 : 29)
    ) {
      raf = requestAnimationFrame(frame)
    } else {
      tick(last ? Math.min(0.09, 0.001 * (t - last)) : 0)
      last = t
      paint()
      raf = requestAnimationFrame(frame)
    }
  }
}

addEventListener('pointerdown', (e) => {
  e.isPrimary && 0 === e.button && tap(e.clientX, e.clientY)
})

addEventListener('keydown', (e) => {
  if (e.repeat) {
    return
  }
  const col = {
    ArrowLeft: 0,
    ArrowRight: 2,
    KeyA: 0,
    KeyS: 1,
    KeyD: 2,
    Space: 1,
    Enter: 1,
    KeyB: 3,
  }[e.code]
  if (void 0 !== col) {
    e.preventDefault()
    choose(col)
  } else {
    ;['Escape', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown'].includes(e.key) && e.key
  }
})

addEventListener('visibilitychange', wake)

addEventListener('resize', () => layout())

for (const name of ['contextmenu', 'selectstart', 'dragstart']) {
  addEventListener(name, (e) => e.preventDefault())
}

reset()

layout()

wake()

function localize() {
  document.title = i18n.t('_meta.title')
  document.querySelector('canvas').setAttribute('aria-label', tr('controls'))
  paint()
}

i18n.onLocaleChange(localize)

localize()

