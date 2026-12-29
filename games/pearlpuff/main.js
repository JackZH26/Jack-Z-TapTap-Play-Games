import { i18n, tr } from './locale.js'
import { draw, resize, point } from './sea.js'
import { fresh, pearl, pump, step } from './tide.js'
let queued,
  play = !0,
  frozen = !1,
  safe = {}
let storage,
  audio,
  tracked = !1,
  record = {}
let rank,
  s = fresh(),
  targets = []
let beat = 0,
  t = 0,
  last = performance.now()
const active = () => play && !document.hidden && !frozen
const key = 'pearlpuff.v1' + location.pathname
try {
  storage = localStorage
  const old = JSON.parse(storage.getItem(key) || '{}')
  record = {
    best: Number(old.best) || 0,
    won: !!old.won,
  }
} catch {}
function save() {
  if (s.started) {
    record.best = Math.max(record.best || 0, s.own)
    12 === s.hits && (record.won = !0)
    try {
      storage?.setItem(key, JSON.stringify(record))
    } catch {}
  }
}
function connect() {
  try {
    audio || (audio = new AudioContext())
    active() ? audio.resume().catch(() => {}) : audio.suspend().catch(() => {})
  } catch {}
}
function sound(kind) {
  if (!audio) {
    return
  }
  const notes = 'thorn' === kind ? [183, 118] : 'catch' === kind ? [523, 659, 784, 1046] : [260 + 30 * s.lane]
  notes.forEach((hz, i) => {
    const o = audio.createOscillator(),
      v = audio.createGain(),
      at = audio.currentTime + 0.047 * i
    o.frequency.setValueAtTime(hz, at)
    o.frequency.exponentialRampToValueAtTime(
      hz * ('thorn' === kind ? 0.38 : 'catch' === kind ? 1.01 : 2.2),
      at + 0.14,
    )
    v.gain.setValueAtTime(0.064, at)
    v.gain.exponentialRampToValueAtTime(0.0001, at + 0.21)
    o.connect(v)
    v.connect(audio.destination)
    o.start(at)
    o.stop(at + 0.23)
  })
}
function state(type = 'state') {
  beat = 0
}
function level(action, extra = {}) {
  tracked && 'start' !== action && (tracked = !1)
}
function invalidate() {
  targets = []
  rank = null
}
function reset() {
  invalidate()
  s = fresh()
  state()
}
function begin() {
  s.started = !0
}
function finish() {
  level(
    s.hp ? 'win' : 'fail',
    s.hp
      ? {
          stars: s.hp,
        }
      : {
          reason: 'reef',
        },
  )
}
function press(lane, y) {
  if (active()) {
    connect()
    if (s.over) {
      if (s.delay) {
        return
      }
      reset()
    } else {
      s.started || begin()
      pump(s, lane)
      sound('pump')
      state()
    }
  }
}
function tap(x, y) {
  const [u, v] = point(x, y)
  press(Math.max(-1, Math.min(1, Math.round(u / 102))), v)
}
addEventListener('pointerdown', (e) => {
  e.isPrimary && 0 === e.button && tap(e.clientX, e.clientY)
})
addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) {
    return
  }
  const lane = {
    KeyA: -1,
    ArrowLeft: -1,
    KeyS: 0,
    Space: 0,
    Enter: 0,
    KeyD: 1,
    ArrowRight: 1,
  }[e.code]
  if (void 0 !== lane) {
    e.preventDefault()
    press(lane)
  } else {
    ;['ArrowUp', 'ArrowDown', 'Escape', 'PageUp', 'PageDown'].includes(e.key) && e.key
  }
})
function pause() {
  last = performance.now()
  if (!active()) {
    save()
    queued = null
  }
  audio && connect()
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
  play = !1
  pause()
})
addEventListener('focus', () => {
  play = !0
  pause()
})
addEventListener('pagehide', () => {
  frozen = !0
  pause()
})
addEventListener('pageshow', () => {
  frozen = !1
  pause()
})
addEventListener('resize', () => {
  resize(safe)
  paint()
})
function paint() {
  const f = targets.find((m) => m.value > s.score)
  draw(s, t, record.best || 0, f ? String(f.label).slice(0, 5) + ' ' + f.value : '', rank, !s.started, !1)
}
function tick(dt) {
  if (!s.started) {
    return
  }
  const pendingResult = s.over && s.delay > 0
  const event = step(s, dt, !0, null)
  pendingResult && !s.delay && state()
  if (event) {
    sound(event)
    save()
    s.over && finish()
    state()
  }
}
resize()
paint()
state('ready')
requestAnimationFrame(function frame(now) {
  requestAnimationFrame(frame)
  let dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
  last = now
  if (active()) {
    t += dt
    beat += dt
    while (dt > 0) {
      const slice = Math.min(dt, 1 / 120)
      tick(slice)
      dt -= slice
    }
    paint()
    beat > 0.45 && state()
  }
})
function localize() {
  document.title = i18n.t('_meta.title')
  document.querySelector('canvas').setAttribute('aria-label', tr('controls'))
  paint()
}
i18n.onLocaleChange(localize)
localize()

