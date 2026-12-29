import { i18n, tr } from './locale.js'

import { maps } from './maps.js'

import { same, step, solve, honors } from './logic.js'

import { paint, layout, hit, locate } from './view.js'

const key = 'frostpair.v1'

let saved = {},
  safe = {},
  heart = 0

try {
  saved = JSON.parse(localStorage.getItem(key) || '{}') || {}
} catch {}

const stars = maps.map((_, i) => ([1, 2, 3].includes(saved.stars?.[i]) ? saved.stars[i] : 0))

const sum = () => stars.reduce((a, b) => a + b, 0)

let ctx, mix

function volume() {
  mix && (mix.gain.value = document.hidden ? 0 : 0.86)
}

function unlock() {
  try {
    if (!ctx) {
      ctx = new AudioContext()
      mix = ctx.createGain()
      mix.connect(ctx.destination)
      volume()
    }
    ctx.resume().catch(() => {})
  } catch {}
}

function bells(...notes) {
  mix?.gain.value &&
    'running' === ctx.state &&
    notes.forEach((hz, i) => {
      for (const harmonic of [1, 2.01]) {
        const o = ctx.createOscillator(),
          g = ctx.createGain(),
          t = ctx.currentTime + 0.087 * i
        o.frequency.value = hz * harmonic
        o.type = hz < 200 ? 'triangle' : 'sine'
        g.gain.setValueAtTime(0.0001, t)
        g.gain.linearRampToValueAtTime(0.115 / harmonic, t + 0.009)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.43 / harmonic)
        o.connect(g)
        g.connect(mix)
        o.start(t)
        o.stop(t + 0.48)
      }
    })
}

let s,
  attempt,
  drag,
  raf,
  last = 0

function state(type = 'state') {
  heart = performance.now()
}

function save() {
  if (s.showcase) {
    return
  }
  saved = {
    stars,
    i: s.i,
    route: s.end ? [] : s.route,
    assist: s.assist || s.partial,
  }
  const val = JSON.stringify(saved)
  try {
    localStorage.setItem(key, val)
  } catch {}
}

function finish(action, data = {}) {
  attempt = null
}

function clearMarkers() {
  s.friend = null
}

function invalidate() {
  clearMarkers()
}

function start() {
  s.started || (s.started = !0)
}

function reset(i) {
  if (s) {
    finish(s.i)
    invalidate()
  }
  const m = maps[i],
    redraw = !s || Math.floor(s.i / 12) !== Math.floor(i / 12)
  s = {
    i,
    m,
    stars,
    total: sum(),
    pos: m.start,
    from: m.start,
    age: 1,
    time: 0,
    history: [],
    route: [],
    hint: null,
  }
  drag = null
  redraw && layout(safe, i)
}

function settle(win) {
  s.end = win ? 'win' : 'loss'
  if (win) {
    s.earned = s.assist ? 1 : s.history.length === s.m.par ? 3 : 2
    stars[s.i] = Math.max(stars[s.i], s.earned)
    s.total = sum()
    finish(0, {
      stars: s.earned,
    })
    honors(null, s)
    bells(523, 659, 784, 1047)
  } else {
    finish(0, {
      reason: 'collision',
    })
    bells(185, 138, 88)
  }
  invalidate()
}

function move(d) {
  const q = step(s.m, s.pos, d)
  s.from = s.pos
  s.age = 0
  s.hint = null
  s.msg = ''
  if (same(q, s.pos)) {
    s.msg = tr('blocked')
    bells(135)
  } else {
    start()
    s.history.push(s.pos)
    s.route.push(d)
    s.pos = q
    q.some((a) => s.m.ice.includes(a))
      ? settle(!1)
      : same(q, s.m.goal)
        ? settle(!0)
        : q.some((n, i) => n === s.m.goal[i])
          ? bells(660, 880)
          : bells([330, 392, 440, 494][s.history.length % 4])
  }
}

function action(id) {
  if (!document.hidden) {
    unlock()
    if (s.map) {
      if ('map' === id) {
        s.map = !1
      } else {
        if (!String(id).startsWith('go')) {
          return
        }
        reset(Number(id.slice(2)))
      }
    } else if ('map' === id) {
      s.map = !0
    } else if ('retry' === id) {
      reset(s.i)
    } else if ('next' === id && 'win' === s.end) {
      s.showcase ? reset(0) : 35 === s.i ? (s.map = !0) : reset(s.i + 1)
    } else if ('undo' === id && s.history.length && 'win' !== s.end) {
      if (s.end) {
        s.started = !1
        s.partial = !0
        s.end = null
      }
      s.from = s.pos
      s.pos = s.history.pop()
      s.route.pop()
      s.age = 0
      s.assist = !0
      s.hint = null
      s.msg = tr('undone')
      bells(392, 262)
    } else if ('hint' !== id || s.end) {
      if ('number' !== typeof id || s.end) {
        if (s.end && 'enter' === id) {
          return action('win' === s.end ? 'next' : 'retry')
        }
      } else {
        move(id)
      }
    } else {
      s.hinted = !0
      const path = solve(s.m, s.pos)
      s.hint = path?.[0]
      s.assist = !0
      s.msg = tr(path ? 'follow' : 'dead')
    }
    save()
    paint(s)
    state()
  }
}

function tap(x, y) {
  const id = hit(x, y)
  action(id ?? (s.end ? 'enter' : locate(x, y)))
}

function frame(t) {
  raf = 0
  if (!document.hidden) {
    if (!last || t - last >= (s.age < 0.42 ? 10 : 30)) {
      const dt = last ? Math.min(0.2, (t - last) / 1000) : 0
      last = t
      s.age += dt
      s.time += dt
      paint(s)
      t - heart > 550 && state()
    }
    raf = requestAnimationFrame(frame)
  }
}

function wake() {
  last = 0
  drag = null
  volume()
  document.hidden || raf || (raf = requestAnimationFrame(frame))
}

addEventListener('pointerdown', (e) => {
  if (e.isPrimary && 0 === e.button) {
    drag = [e.clientX, e.clientY]
    unlock()
  }
})

addEventListener('pointerup', (e) => {
  if (!drag || !e.isPrimary) {
    return
  }
  const [a, b] = drag
  drag = null
  const dx = e.clientX - a,
    dy = e.clientY - b
  Math.max(Math.abs(dx), Math.abs(dy)) < 14
    ? tap(a, b)
    : action(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 3) : dy < 0 ? 1 : 2)
})

addEventListener('pointercancel', () => (drag = null))

addEventListener('blur', () => (drag = null))

addEventListener('keydown', (e) => {
  if (e.repeat) {
    return
  }
  const id = {
    ArrowLeft: 0,
    ArrowUp: 1,
    ArrowDown: 2,
    ArrowRight: 3,
    a: 0,
    w: 1,
    s: 2,
    d: 3,
    r: 'retry',
    z: 'undo',
    h: 'hint',
    m: 'map',
    Enter: 'enter',
    ' ': 'enter',
  }[e.key]
  if (null != id) {
    e.preventDefault()
    action(id)
  } else {
    ;['Escape', 'PageUp', 'PageDown'].includes(e.key) && e.key
  }
})

document.addEventListener('visibilitychange', wake)

addEventListener('resize', () => {
  drag = null
  layout(safe, s.i)
  paint(s)
})

for (const n of ['contextmenu', 'selectstart', 'dragstart']) {
  addEventListener(n, (e) => e.preventDefault())
}

!(function restore() {
  const i = Number.isInteger(saved.i) && maps[saved.i] && (0 === saved.i || stars[saved.i - 1]) ? saved.i : 0
  reset(i)
  if (Array.isArray(saved.route)) {
    for (const d of saved.route.slice(0, 500)) {
      if (![0, 1, 2, 3].includes(d)) {
        break
      }
      const q = step(s.m, s.pos, d)
      if (same(q, s.pos) || same(q, s.m.goal) || q.some((a) => s.m.ice.includes(a))) {
        break
      }
      s.history.push(s.pos)
      s.route.push(d)
      s.pos = q
    }
    s.from = s.pos
    s.partial = !!s.route.length
    s.assist = !!s.route.length && !!saved.assist
  }
})()

paint(s)

state('ready')

wake()

function localize() {
  document.title = i18n.t('_meta.title')
  document.querySelector('#ui').setAttribute('aria-label', tr('controls'))
  s.msg = ''
  paint(s)
}

i18n.onLocaleChange(localize)

localize()
