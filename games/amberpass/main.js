import { draw, point, resize, isRanking } from './art.js'

import { fresh, issue, decide } from './shift.js'

import fallback from './fallback-en.js'

const i18n = window.localText

let run = !0,
  safe = {},
  reporting = !1

let ctx,
  store,
  progress = {},
  best = 0

const key = 'amberpass.v1:' + location.pathname

try {
  store = localStorage
  progress = JSON.parse(store.getItem(key) || '{}') || {}
  best = Number(progress.best) || 0
} catch {}

function save() {
  try {
    store?.setItem(
      key,
      JSON.stringify({
        best,
        won: !!progress.won,
      }),
    )
  } catch {}
}

function audio() {
  try {
    ctx || (ctx = new AudioContext())
    active() ? ctx.resume().catch(() => {}) : ctx.suspend().catch(() => {})
  } catch {}
}

function chord(ok) {
  if (!ctx) {
    return
  }
  const base = ok ? 440 * Math.pow(2, Math.min(q.streak, 8) / 12) : 145
  for (const [i, m] of (ok ? [1, 1.5, 2] : [1, 0.7]).entries()) {
    let o = ctx.createOscillator(),
      v = ctx.createGain(),
      t = ctx.currentTime + 0.056 * i
    o.frequency.value = base * m
    o.type = ok ? 'sine' : 'triangle'
    v.gain.setValueAtTime(0.085, t)
    v.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
    o.connect(v)
    v.connect(ctx.destination)
    o.start(t)
    o.stop(t + 0.26)
  }
}

let tap,
  queued,
  q = fresh(),
  markers = [],
  drag = 0

let elapsed = 0,
  beat = 0,
  t = 0,
  last = performance.now()

let frozen = !1,
  localized = !1

const active = () => localized && run && !document.hidden && !frozen

function state(type = 'state') {
  localized && (beat = 0)
}

function level(action, extra = {}) {
  reporting && 'start' !== action && (reporting = !1)
}

function clearTargets() {
  markers = []
}

function reset() {
  clearTargets()
  q = fresh()
  elapsed = drag = 0
  state()
}

function practiceWeek() {
  return Math.floor((Date.now() + 288e5 + 2592e5) / 604800000)
}

function start() {
  q.started = !0
  q.practiceWeek = practiceWeek()
  q.index
}

function finish(dir) {
  q.lives && (progress.won = !0)
  level(
    q.lives ? 'win' : 'fail',
    q.lives
      ? {
          stars: q.lives,
        }
      : {
          reason: dir ? 'wrong' : 'timeout',
        },
  )
  save()
}

function act(dir) {
  if (!q.over && !q.fx) {
    q.started || start()
    decide(q, dir, !0, null)
    tap = null
    drag = 0
    best = Math.max(best, q.personal)
    q.over ? finish(dir) : save()
    chord(q.fx.ok)
    state()
  }
}

function input(dir, x, y) {
  if (active()) {
    audio()
    if (q.over) {
      if (q.fx) {
        return
      }
      reset()
    } else {
      q.fx || act(dir)
    }
  }
}

addEventListener('pointerdown', (e) => {
  if (active() && e.isPrimary) {
    audio()
    tap = point(e.clientX, e.clientY)
  }
})

addEventListener('pointermove', (e) => {
  tap && e.isPrimary && (drag = Math.max(-0.33, Math.min(0.33, (point(e.clientX, e.clientY)[0] - tap[0]) / 260)))
})

function release() {
  tap = null
  drag = 0
}

addEventListener('pointercancel', release)

addEventListener('pointerup', (e) => {
  if (!tap || !e.isPrimary) {
    return
  }
  let [x, y] = point(e.clientX, e.clientY),
    dx = x - tap[0]
  release()
  input((Math.abs(dx) > 24 ? dx : x) < 0 ? -1 : 1)
})

addEventListener('keydown', (e) => {
  !e.repeat &&
    ['ArrowLeft', 'ArrowRight', ' ', 'a', 'd', 'Enter'].includes(e.key) &&
    input(['a', 'ArrowLeft'].includes(e.key) ? -1 : 1)
})

function pause() {
  last = performance.now()
  release()
  active() || (queued = null)
  active() || clearTargets()
  ctx && audio()
  paint()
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
  run = !1
  pause()
})

addEventListener('focus', () => {
  run = !0
  pause()
})

addEventListener('pagehide', () => {
  save()
  level('exit')
})

addEventListener('resize', () => {
  release()
  resize(safe)
  paint()
})

addEventListener('contextmenu', (e) => e.preventDefault())

function paint() {
  if (!localized) {
    return
  }
  let target = markers.find((m) => m.value > q.score)
  draw(
    q,
    t,
    !0,
    drag,
    best,
    target ? String(target.label).slice(0, 5) + ' ' + target.value : '',
    void 0,
    !active(),
  )
}

function renderLocalized() {
  const first = !localized
  localized = !0
  document.title = i18n.t('_meta.title')
  paint()
  state(first ? 'ready' : 'state')
}

resize()

i18n.onLocaleChange(renderLocalized)

i18n
  .init({
    fallback,
  })
  .then(
    () => {
      localized || renderLocalized()
    },
    () => {},
  )

addEventListener('online', () =>
  i18n
    .init({
      fallback,
    })
    .then(renderLocalized, () => {}),
)

requestAnimationFrame(function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.12, Math.max(0, (now - last) / 1000))
  last = now
  if (active()) {
    t += dt
    beat += dt
    elapsed += dt
    q.enter = Math.max(0, q.enter - 5 * dt)
    if (q.fx) {
      q.fx.left -= dt
      if (q.fx.left <= 0) {
        q.fx = null
        if (!q.over) {
          q.index++
          issue(q)
        }
        state()
      }
    } else if (!q.over) {
      if (queued) {
        let a = queued
        queued = null
        a.until >= now && input(a.dir)
      } else {
        q.started && q.index && 0 === q.enter && (q.time -= dt) <= 0 && act(0)
      }
    }
    paint()
    beat >= 0.45 && state()
  }
})
