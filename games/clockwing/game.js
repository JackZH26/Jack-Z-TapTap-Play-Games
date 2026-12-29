import { limit, sector as windowAt, reward } from './timing.js'

import { tower } from './tower.js'

import { i18n } from './locale.js'

const tr = (key, vars) => i18n.t('ui.' + key, vars)

const $ = (id) => document.getElementById(id)

const pi = Math.PI

const route = []

for (let j = 0; j <= limit; j++) {
  const x = [-0.42, 0.42, -0.22, -0.47, 0.46, 0.23, -0.46, 0.31, 0.47, -0.4, 0.15, -0.42][j % 12]
  const prev = route[j - 1],
    dx = prev ? x - prev.x : 0
  const y = prev ? prev.y + Math.sqrt(4 - dx * dx) : 0
  prev && (prev.angle = Math.atan2(y - prev.y, dx))
  route.push({
    x,
    y,
    angle: pi / 2,
    dir: j % 2 ? -1 : 1,
    phase: prev ? 2 * prev.angle - prev.phase + pi / 24 : 0,
  })
}

const key = 'clockwing.v1'

let best = 0,
  cleared = !1

try {
  const data = JSON.parse(localStorage.getItem(key) || '{}')
  best = Number.isSafeInteger(data.best) ? data.best : 0
  cleared = !!data.cleared
} catch {}

function save() {
  const data = JSON.stringify({
    best,
    cleared,
  })
  try {
    localStorage.setItem(key, data)
  } catch {}
}

let ctx, out

function unlock() {
  try {
    if (!ctx) {
      ctx = new AudioContext()
      out = ctx.destination
    }
    running && 'suspended' === ctx.state && ctx.resume().catch(() => {})
  } catch {}
}

function chime(f, delay = 0, len = 0.32) {
  if (!ctx || 'running' !== ctx.state || !running) {
    return
  }
  const at = ctx.currentTime + delay,
    osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.type = f < 180 ? 'triangle' : 'sine'
  osc.frequency.value = f
  gain.gain.setValueAtTime(0.001, at)
  gain.gain.exponentialRampToValueAtTime(0.095, at + 0.007)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + len)
  osc.connect(gain)
  gain.connect(out)
  osc.start(at)
  osc.stop(at + len + 0.01)
}

let run,
  running = !0,
  markers = []

let i,
  t,
  theta,
  spin,
  fly,
  from,
  flash,
  score,
  personal,
  lives,
  streak,
  perfect,
  lock,
  over,
  started,
  midway,
  point,
  notice,
  shown,
  aiTap

function clearMarkers() {
  markers = []
  $('best').textContent = tr('best', {
    n: best,
  })
}

function closeRun() {
  clearMarkers()
  run = null
}

function reset() {
  closeRun()
  i = t = spin = fly = flash = score = personal = streak = perfect = lock = shown = aiTap = 0
  theta = route[0].angle - 2.55
  lives = 3
  over = started = midway = !1
  notice = ''
  $('panel').hidden = !0
}

function begin() {
  started = !0
}

function showResult(win) {
  $('result').textContent = tr(win ? 'win' : 'lose')
  $('record').textContent = tr('record', {
    score,
    hits: perfect,
    n: i,
  })
}

function finish(win) {
  over = !0
  lock = 0.42
  closeRun()
  win && !midway && (cleared = !0)
  save()
  showResult(win)
  $('panel').hidden = !1
  win && [784, 988, 1175, 1568].forEach((n, j) => chime(n, 0.1 * j, 0.6))
}

function sector() {
  return windowAt(i, theta - route[i].angle)
}

function say(text) {
  notice = text
  shown = 0.78
}

function hop() {
  if (!running || document.hidden) {
    return
  }
  unlock()
  if (lock > 0) {
    return
  }
  if (over) {
    reset()
    return
  }
  started || begin()
  const { points, delta } = sector()
  if (points) {
    const exact = 200 === points
    const now = route[i]
    from = {
      x: now.x + 0.82 * Math.cos(theta),
      y: now.y + 0.82 * Math.sin(theta),
    }
    i++
    fly = 1
    flash = exact ? 0.55 : 0.25
    lock = 0.26
    theta = now.angle + pi
    streak = exact ? streak + 1 : 0
    const heal = reward(null, i, midway, streak, lives)
    heal && lives++
    score += points
    exact && perfect++
    personal += points
    if (personal > best) {
      best = personal
      save()
    }
    say(heal ? 'heal' : exact ? 'combo' : 'jump')
    const note = [392, 440, 494, 587, 659, 784][(i - 1) % 6]
    chime(note)
    exact && chime(1.5 * note, 0.056, 0.42)
    heal && chime(2 * note, 0.14)
    i === limit && finish(!0)
  } else {
    streak = 0
    lock = 0.31
    lives--
    say(delta * route[i].dir < 0 ? 'early' : 'late')
    chime(135, 0, 0.18)
    chime(91, 0.08, 0.22)
    lives || finish(!1)
  }
}

function input() {
  running && hop()
}

const view = tower($('scene'), route)

let safe = {}

function resize(s = safe) {
  safe = s
  document.querySelector('main').style.inset = [s.top || 0, s.right || 0, s.bottom || 0, 0]
    .map((x) => x + 'px')
    .join(' ')
  view.size(s)
}

function draw() {
  const { range, center, delta } = sector()
  point = view.paint({
    i,
    t,
    theta,
    spin,
    range,
    center,
    delta,
    fly,
    from,
    flash,
  })
  const marker = markers.find((m) => m.value > score)
  $('zone').textContent = tr(['garden', 'gallery', 'bell'][Math.min(2, Math.floor(i / 6))])
  $('score').textContent = score
  $('step').textContent = i + ' / 18'
  $('best').textContent = marker
    ? tr('friend', {
        n: marker.value,
      })
    : tr('best', {
        n: best,
      })
  $('lives').textContent = '♥'.repeat(lives) + '♡'.repeat(3 - lives)
  $('call').style.color = lock > 0 && !fly ? '#ff9475' : '#ffe296'
  $('call').textContent =
    shown > 0 && !over
      ? tr(notice, {
          n: streak,
        })
      : ''
  $('guide').hidden = over
  $('guide').textContent = tr(
    Math.abs(delta) <= center
      ? 'gold'
      : Math.abs(delta) <= range
        ? 'now'
        : i < 2
          ? 'start'
          : i < 6
            ? 'tip'
            : i < 12
              ? 'speed'
              : 'aim',
  )
  const finger = $('finger')
  finger.hidden = !0
  if (!finger.hidden) {
    finger.style.left = point[0] + 12 + 'px'
    finger.style.top = point[1] + 15 + 'px'
    finger.style.opacity = Math.min(1, 6 * aiTap)
  }
}

let stamp = 0

addEventListener('resize', () => {
  resize()
  draw()
})

addEventListener('pointerdown', (e) => {
  e.isPrimary && 0 === e.button && input()
})

addEventListener('keydown', (e) => {
  if ('Space' === e.code || 'Enter' === e.code) {
    e.preventDefault()
    e.repeat || input()
  }
})

for (const name of ['contextmenu', 'dragstart', 'selectstart']) {
  addEventListener(name, (e) => e.preventDefault())
}

function localize() {
  document.title = $('title').textContent = i18n.t('_meta.title')
  $('score-label').textContent = tr('score')
  $('again').textContent = tr('retry')
  over && showResult(lives > 0)
  draw()
}

i18n.onLocaleChange(localize)

reset()

resize()

localize()

requestAnimationFrame(function frame(ms) {
  requestAnimationFrame(frame)
  if (!running || document.hidden) {
    stamp = 0
    return
  }
  const dt = stamp ? Math.max(0, Math.min(0.08, (ms - stamp) / 1000)) : 0
  stamp = ms
  lock -= dt
  shown -= dt
  aiTap -= dt
  flash -= dt
  fly = Math.max(0, fly - dt / 0.32)
  if (!over) {
    t += dt
    const speed =
      i < 6 ? 1.48 + 0.095 * i : i < 12 ? 2.02 + 0.48 * Math.sin(3 * t) : 2.45 + 0.55 * Math.sin(4 * t)
    spin += dt * speed
    theta += dt * speed * route[i].dir
  }
  draw()
})

