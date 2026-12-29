import { tr, localize } from './language.js'

import { renderer } from './draw.js'

import { effects } from './effects.js'

import { step, race, demo, dt, takeRelay, useNitro, nitroCapacity, nitroSeconds } from './race.js'

import { sync, sound, unlock, audioStatus, releaseAudio } from './engine.js'

import { length, bends, clamp, configure, segments, gates, islands } from './course.js'

import { stages, paints, shuffle, stars, total, podium, goldGap } from './stages.js'

import { licenceKey, restore, stamp, record, routeKey, licencePanel, nextGoal } from './licence.js'

const $ = (id) => document.getElementById(id),
  canvas = $('scene')

let personal = !1,
  entry = 0

let g,
  fx,
  draw,
  ai = !0,
  paused = !1,
  muted = !0,
  rate = 1,
  lost = 0,
  last = 0,
  lag = 0,
  clean = !1

let finger,
  pulse = 0,
  tap = 0,
  message = null,
  until = 0,
  scale = 1

const offline = !1

const key = 'gentle-max.best.2976'

let running = !0,
  round = 0,
  store = {},
  bestRun = 0,
  ready = !1,
  waiting = !offline

let goals = [],
  order = [],
  relay = -1,
  gain = 0,
  initialStars = 0,
  flashUntil = 0,
  fromSheet = !1,
  soloBest = !1

try {
  for (const k of [key, licenceKey]) {
    store[k] = localStorage.getItem(k)
  }
  bestRun = Number(store.distance) || 0
} catch {}

const profile = restore(store[licenceKey])

let routeRecord = !1,
  renderError = !1

function labels() {
  for (const t of [...stages, ...segments]) {
    t.name = tr('stage.' + t.key + '.name')
    t.goal = tr('stage.' + t.key + '.goal')
  }
  for (const p of paints) {
    p.name = tr(p.key)
  }
  goals = podium(order.length - relay - 1)
  for (const [i, el] of [...$('tour').children].entries()) {
    el.title = stages[order[i]].name
  }
  $('hint').textContent = tr(ai ? 'takeover' : 'intro')
  $('start').textContent = tr(ai ? 'shuffle' : 'rally')
  $('mute').textContent = tr(muted ? 'mute' : 'sound')
  Number(store[key]) > 0 &&
    ($('legacy').textContent = tr('legacy', {
      t: Number(store[key]).toFixed(2),
    }))
  delete $('nitro').dataset.count
  if (g) {
    hud()
    renderError && ($('notice').textContent = tr('gl'))
    ;(!$('sheet').hidden || (!$('licence').hidden && fromSheet)) && (g.over ? resultSheet() : pauseSheet())
    $('licence').hidden || showPanel()
  }
}

function persist() {
  store[licenceKey] = JSON.stringify(profile)
  try {
    localStorage.setItem(licenceKey, store[licenceKey])
  } catch {}
}

function snapshot() {
  return {
    score: Math.floor(Math.min(g.s, length)),
    personalScore: ai ? 0 : Math.floor(Math.min(length, g.s) - entry),
    best: bestRun,
    round,
    over: g.over,
    inPlay: !ai && !paused && !g.over && !waiting,
    resultVisible: g.over && !ai,
    label: segments[g.stage].name + ' · ' + Math.round(3.6 * g.v) + ' km/h',
    audio: audioStatus(),
  }
}

function save() {
  if (!ai && g && !waiting) {
    bestRun = Math.max(bestRun, snapshot().personalScore)
    store.distance = String(bestRun)
    persist()
  }
}

const fingers = new Map(),
  keys = new Set(),
  layout = {
    cx: 0,
    area: 0,
    width: 0,
    height: 0,
  }

function resize() {
  if (innerWidth !== layout.width || innerHeight !== layout.height) {
    layout.width = innerWidth
    layout.height = innerHeight
    finger = null
    fingers.clear()
    pulse = 0
    last = 0
  }
  const bounds = $('ui').getBoundingClientRect()
  layout.area = bounds.width || innerWidth
  layout.cx = bounds.left + layout.area / 2
  const dpr = Math.min(devicePixelRatio, 1.9, Math.sqrt(1820000 / (innerWidth * innerHeight))) * scale
  canvas.width = Math.round(innerWidth * dpr)
  canvas.height = Math.round(innerHeight * dpr)
  draw && draw(g, fx, scale)
}

function clearInput() {
  finger = null
  fingers.clear()
  keys.clear()
  pulse = 0
}

function audio() {
  if (g) {
    !running || muted || document.hidden || 'none' !== audioStatus() || unlock()
    sync(g, running && !muted && !document.hidden && !paused && !g.over && !waiting, !0)
  }
}

function reset(isAI, ids = shuffle(order)) {
  order = ids.slice()
  routeRecord = !1
  configure(order)
  round++
  g = race()
  fx = effects()
  ai = isAI
  g.paint = paints[profile.paint].color
  document.documentElement.classList.toggle('autoplay', ai)
  $('touch').hidden = !0
  personal = !isAI
  entry = 0
  relay = -1
  paused = !1
  last = lag = lost = until = flashUntil = gain = 0
  initialStars = total(profile.book)
  soloBest = !1
  clearInput()
  $('ui').classList.remove('modal')
  $('licence').hidden = $('sheet').hidden = !0
  $('demo').hidden = !ai && !waiting
  $('control').hidden = ai || waiting
  $('pause').hidden = waiting
  $('tour').hidden = 1 === order.length || waiting || isAI
  $('tour').replaceChildren(...order.map(() => document.createElement('i')))
  labels()
  if (!isAI) {
    rate = 1
    $('slow').textContent = '1×'
  }
  if (draw) {
    draw(g, fx, scale)
    hud()
  }
}

function take() {
  waiting = !1
  $('pause').hidden = !1
  document.documentElement.classList.remove('autoplay')
  $('tour').hidden = 1 === order.length
  $('touch').hidden = !0
  $('demo').hidden = !0
  $('control').hidden = !1
  if (ai) {
    entry = g.s
    takeRelay(g)
    relay = entry > 0 ? g.stage : -1
    goals = podium(order.length - relay - 1)
    personal = 0 === entry
    ai = !1
    rate = 1
    $('slow').textContent = '1×'
    until = flashUntil = 0
  }
  muted || unlock()
}

function start(ids) {
  if (draw) {
    save()
    waiting = !1
    reset(!1, ids)
    take()
    audio()
  }
}

function sheet(on) {
  $('sheet').hidden = !on
  $('ui').classList.toggle('modal', on)
  $('sheet').scrollTop = 0
}

const showPanel = licencePanel(
  profile,
  start,
  () => {
    $('licence').hidden = !0
    sheet(fromSheet)
    paused = fromSheet && !g.over
    last = 0
    audio()
  },
  () => {
    g.paint = paints[profile.paint].color
    draw(g, fx, scale)
    persist()
  },
)

function openBook(index = segments[g.stage].id) {
  if (draw && $('licence').hidden) {
    fromSheet = !$('sheet').hidden
    paused = !0
    clearInput()
    sheet(!1)
    $('ui').classList.add('modal')
    showPanel(index)
    $('licence').scrollTop = 0
    audio()
  }
}

function pause() {
  if (!g.over && !waiting && draw && $('licence').hidden) {
    paused = !paused
    last = 0
    clearInput()
    sheet(paused)
    paused && pauseSheet()
    audio()
  }
}

function pauseSheet() {
  const t = segments[g.stage]
  $('title').textContent = t.name
  $('kicker').textContent =
    1 === order.length
      ? tr('trial')
      : tr('series', {
          n: g.stage + 1,
        })
  const lines = [
    tr('trialGoal', {
      goal: t.goal,
    }),
    tr('perfect', {
      t: t.gold.toFixed(2),
    }),
    tr('penalty'),
    tr('stock'),
  ]
  6 === order.length &&
    lines.push(tr(personal ? 'full' : 'relay') + ' · ' + goals.map(([name, n]) => n + ' ★ ' + name).join(' · '))
  $('report').textContent = lines.join('\n')
  $('medals').replaceChildren()
  for (const [i, leg] of segments.entries()) {
    medal(leg, i)
  }
  $('retry').className = ''
  $('retry').textContent = tr(1 === order.length ? 'retry' : 'same')
  $('go').hidden = !1
  $('go').className = 'accent'
  $('go').textContent = tr('continue')
}

function medal(t, i) {
  const node = document.createElement('button')
  const r = g.results[i]
  const value = document.createElement('em')
  value.textContent = i <= relay ? tr('relay') : r ? stars(r.stars) : i === g.stage ? tr('here') : '···'
  node.append(t.name, value)
  node.onclick = () => openBook(t.id)
  $('medals').append(node)
}

function on(id, f) {
  $(id).addEventListener('click', f)
}

function boost() {
  if (!(!running || !draw || ai || waiting || paused || g.over || document.hidden || clean)) {
    if (useNitro(g)) {
      muted || unlock()
      emit('nitro')
      nitroHud()
    } else if (g.time >= flashUntil) {
      message = () => tr('refill')
      until = g.time + 0.78
    }
  }
}

$('nitro').addEventListener('pointerdown', (e) => {
  if (0 === e.button) {
    e.preventDefault()
    boost()
  }
})

$('nitro').addEventListener('click', (e) => {
  0 === e.detail && boost()
})

on('pause', pause)

on('go', () => (g.over ? start([Number($('go').dataset.next)]) : pause()))

on('start', () => start(waiting ? order : void 0))

on('retry', () => start(order))

on('another', () => start())

for (const id of ['badge', 'book', 'open']) {
  on(id, () => openBook())
}

function jumpTo(dest) {
  if (offline && ai && !paused && draw) {
    while (!g.over && g.s < dest) {
      step(g, demo(g))
      g.s > dest - 80 && fx.update(g)
    }
    lag = last = until = 0
    draw(g, fx, scale)
    hud()
  }
}

on('storm', () => {
  if (offline && draw) {
    reset(!0, [0, 1, 2, 3, 4, 5])
    jumpTo(gates.at(-1) + 2)
  }
})

on('skip', () => {
  ai && !paused && draw && (g.stage !== gates.length ? jumpTo(gates[g.stage] + 18) : reset(!0))
})

on('slow', () => {
  rate = 1 === rate ? 0.5 : 1
  $('slow').textContent = rate + '×'
})

on('mute', () => {
  muted = !muted
  muted || unlock()
  $('mute').textContent = tr(muted ? 'mute' : 'sound')
  audio()
})

function toggleClean() {
  clean = !clean
  $('ui').hidden = clean
  $('veil').hidden = clean
}

on('clean', toggleClean)

const steeringRange = () => clamp(0.144 * layout.area, 39, 79)

function tapAt(x) {
  take()
  const dx = x - layout.cx
  tap = Math.abs(dx) > 0.06 * layout.area ? Math.sign(dx) : 0
  pulse = g.time + 0.15
}

addEventListener('pointerdown', (e) => {
  if (running) {
    if (clean) {
      toggleClean()
    } else if (draw && !paused && !g.over && 0 === e.button && !e.target.closest('button')) {
      tapAt(e.clientX)
      finger = {
        id: e.pointerId,
        start: e.clientX,
        drag: !1,
        steer: tap,
      }
      fingers.set(finger.id, finger)
      canvas.setPointerCapture?.(e.pointerId)
    }
  }
})

addEventListener('pointermove', (e) => {
  if (e.pointerId !== finger?.id) {
    return
  }
  const r = steeringRange(),
    delta = clamp(e.clientX - finger.start, -r, r)
  if (finger.drag || !(Math.abs(delta) < (finger.steer ? 9 : 4))) {
    finger.drag = !0
    finger.start = e.clientX - delta
    pulse = 0
    finger.steer = Math.sign(delta) * Math.pow(Math.abs(delta / r), 1.12)
  }
})

function release(e) {
  if (fingers.delete(e.pointerId) && e.pointerId === finger.id) {
    finger = [...fingers.values()].at(-1)
    ;(finger || 'pointerup' !== e.type) && (pulse = 0)
  }
}

for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  addEventListener(event, release)
}

const leftKeys = ['ArrowLeft', 'KeyA'],
  rightKeys = ['ArrowRight', 'KeyD']

function steering() {
  const key = Number(rightKeys.some((k) => keys.has(k))) - Number(leftKeys.some((k) => keys.has(k)))
  return key || (finger ? finger.steer : g.time < pulse ? tap : 0)
}

addEventListener('keydown', (e) => {
  if ('Space' !== e.code || !running || ai || paused || waiting || g.over) {
    if (!e.repeat && draw && running) {
      if ($('licence').hidden) {
        if ('KeyL' !== e.code) {
          ;('KeyP' !== e.code && 'Escape' !== e.code) || (clean ? toggleClean() : pause())
          if ('KeyR' === e.code) {
            clean && toggleClean()
            start(order)
          }
          offline && 'KeyH' === e.code && ai && !paused && toggleClean()
          if (!paused && !g.over && [...leftKeys, ...rightKeys].includes(e.code)) {
            e.preventDefault()
            clean && toggleClean()
            take()
            keys.add(e.code)
          }
        } else {
          clean && toggleClean()
          openBook()
        }
      } else {
        ;('Escape' !== e.code && 'KeyP' !== e.code) || $('back').click()
      }
    }
  } else {
    e.preventDefault()
    e.repeat || boost()
  }
})

addEventListener('keyup', (e) => {
  keys.delete(e.code)
  'Space' !== e.code || ai || paused || waiting || g.over || e.preventDefault()
})

addEventListener('blur', clearInput)

addEventListener('resize', resize)

document.addEventListener('visibilitychange', () => {
  !document.hidden || paused || ai || g.over || pause()
  last = 0
  clearInput()
  audio()
})

function emit(event) {
  muted || 'full' === event || sound(event)
  if ('splash' === event) {
    return
  }
  if ('gate' === event || 'finish' === event) {
    const r = g.results.at(-1),
      i = g.results.length - 1
    const rescued = r.rescued
    if (!ai && i > relay) {
      const change = stamp(profile, r, 1 === order.length)
      gain += change.gain
      soloBest = change.best
      save()
    }
    const current = segments[g.stage]
    message = () =>
      (ai
        ? tr('gate')
        : i <= relay
          ? tr(rescued ? 'bonus' : 'handOff')
          : stars(r.stars) + '  ' + r.seconds.toFixed(2) + ' s') +
      ('gate' === event ? '  ›  ' + current.name : '')
    flashUntil = until = g.time + 1.65
    return
  }
  if (g.time < flashUntil && 'hit' !== event) {
    return
  }
  const n = g.nitro
  message = () =>
    tr('full' === event ? 'tankFull' : event, {
      n,
      max: nitroCapacity,
    })
  until = g.time + 0.73
  flashUntil = 'hit' === event ? until : 0
}

function nitroHud() {
  const button = $('nitro'),
    firing = g.nitroTime > 0
  if (button.dataset.count !== String(g.nitro)) {
    button.dataset.count = g.nitro
    button.setAttribute('aria-disabled', String(!g.nitro))
    button.setAttribute(
      'aria-label',
      tr('supply', {
        n: g.nitro,
      }),
    )
    $('tankCount').textContent = g.nitro
    for (const [i, cell] of [...$('cells').children].entries()) {
      cell.classList.toggle('lit', i < g.nitro)
    }
  }
  if (firing || button.classList.contains('firing')) {
    button.classList.toggle('firing', firing)
    $('nitroTime').style.transform =
      'scaleX(' + (firing ? (g.nitroTime % nitroSeconds || nitroSeconds) / nitroSeconds : 0) + ')'
  }
}

function hud() {
  ai || nitroHud()
  const leg = segments[g.stage],
    m = g.marks,
    elapsed = g.time - g.legTime
  const solo = 1 === order.length,
    part = g.stage <= relay
  const met = leg.test(m)
  $('rank').textContent = ai ? tr('demo') : part ? tr('relay') : solo ? tr('solo') : g.stage + 1 + '/6'
  const active = leg.targets || 0 === leg.id || 3 === leg.id || 8 === leg.id
  const done = active && met && 7 !== leg.id
  $('target').textContent = part
    ? tr(leg.end === length ? 'finish' : g.relayHits === g.crashes ? 'safeGate' : 'later')
    : done
      ? '✓ ' + leg.goal
      : 7 !== leg.id || m.hot || m.hits
        ? leg.live(m)
        : tr('avoid')
  $('pace').textContent = part
    ? ''
    : m.hits || goldGap(leg, elapsed) > 0
      ? tr(met ? 'two' : 'hurry')
      : tr('countdown', {
          t: Math.max(0, leg.gold - elapsed).toFixed(1),
        })
  const bank = g.results.slice(relay + 1).reduce((sum, r) => sum + r.stars, 0)
  const [place, need] = goals.find(([, n]) => n > bank) || goals[2]
  $('score').textContent =
    solo || waiting || ai || !need
      ? ''
      : (personal ? '' : tr('relay') + ' ') + bank + ' ★ / ' + need + ' ' + place
  const bits = $('tour').children
  for (let i = 0; i < bits.length; i++) {
    const mark = i <= relay ? '-' : g.results[i]?.stars
    const state = i === g.stage ? 'active' : mark ? 'past' : ''
    bits[i].className !== state && (bits[i].className = state)
    const text = mark || ''
    bits[i].textContent !== String(text) && (bits[i].textContent = text)
  }
  $('badge').textContent = tr('badge', {
    n: total(profile.book),
  })
  $('clock').style.color = g.clock - g.time < 3 ? '#ff7451' : ''
  $('stage').textContent = leg.name
  $('bar').style.transform = 'scaleX(' + clamp((g.s - leg.start) / leg.size) + ')'
  $('clock').textContent = Math.max(0, g.clock - g.time).toFixed(2)
  $('km').textContent = Math.round(3.6 * g.v)
  $('remain').textContent = Math.max(0, Math.ceil(length - g.s))
  const b = bends.find(([a, z]) => z > g.s + 7 && a < g.s + 1.55 * g.v)
  $('turn').textContent = b ? (b[2] < 0 ? '↰' : '↱') : '↑'
  $('skip').textContent = tr(g.stage === gates.length ? 'first' : 'next')
  const choose = islands.some((s) => s - g.s > 8 && s - g.s < 95)
  $('road').textContent = tr(
    choose
      ? leg.side
        ? 'forkLeft'
        : 'split'
      : b
        ? b[2] < -2
          ? 'hairpin'
          : b[2] < 0
            ? 'left'
            : 'right'
        : g.s > length - 48
          ? 'line'
          : 0 === leg.id && g.s - leg.start > 380 && g.s - leg.start < 440
            ? 'jump'
            : 'straight',
  )
  $('notice').classList.toggle('flash', g.time < flashUntil)
  $('notice').textContent =
    g.time < until
      ? message()
      : g.chain > 3
        ? tr('drift', {
            n: Math.floor(g.chain),
          })
        : ''
  $('left').className = g.steer < -0.12 ? 'on' : ''
  $('right').className = g.steer > 0.12 ? 'on' : ''
  ai ||
    ($('instruction').textContent =
      g.nitro && g.s - entry < 180
        ? tr('use')
        : g.s - entry < 125
          ? tr('hold')
          : g.chain > 17
            ? tr('correct')
            : '')
}

function finish() {
  const win = g.s >= length
  if (1 !== order.length) {
    profile.recent = routeKey(order)
    win && personal && (routeRecord = record(profile, order, g.time))
  }
  resultSheet()
  sheet(!0)
  save()
  audio()
  clearInput()
}

function resultSheet() {
  const solo = 1 === order.length,
    leg = segments[g.stage],
    win = g.s >= length
  const scored = g.results.slice(relay + 1),
    n = scored.reduce((sum, r) => sum + r.stars, 0)
  const full = win && personal && !solo
  const target = scored.find((r) => r.stars < 3)
  const unlocked = paints.filter((p) => p.at > initialStars && p.at <= total(profile.book)).map((p) => p.name)
  $('go').hidden = !0
  $('retry').className = 'accent'
  $('retry').textContent = tr(solo ? 'retry' : 'same')
  $('kicker').textContent =
    (solo ? leg.name : tr(personal ? 'rallyTitle' : 'relayTitle')) +
    ' / ' +
    tr('badge', {
      n: total(profile.book),
    }) +
    ' ★'
  const trophy = goals.filter(([, need]) => n >= need).at(-1)?.[0] || tr('noCup')
  let title
  title = win
    ? solo
      ? stars(n) + ' ' + tr(['', 'passed', 'great', 'excellent'][n])
      : scored.length
        ? (personal ? '' : tr('relay') + ' ') + trophy + ' · ' + n + '/' + 3 * scored.length + ' ★'
        : tr('relayEnd')
    : tr('expired', {
        n: Math.ceil(leg.end - g.s),
      })
  $('title').textContent = title
  const lines = []
  win
    ? solo
      ? lines.push(
          g.time.toFixed(3) +
            ' s · ' +
            (soloBest
              ? tr('newBest')
              : tr('best', {
                  t: profile.book[leg.key].solo.toFixed(3),
                })),
        )
      : full
        ? lines.push(
            g.time.toFixed(2) +
              ' s · ' +
              (routeRecord
                ? tr('routeRecord')
                : tr('routeBest', {
                    t: profile.records[routeKey(order)].toFixed(2),
                  })),
          )
        : lines.push(
            tr('distance', {
              n: Math.round(g.s - entry),
            }),
          )
    : lines.push(
        leg.name +
          ' · ' +
          tr('crashes', {
            n: g.marks.hits,
          }) +
          ' · ' +
          Math.floor(g.s - entry) +
          ' m',
      )
  if (win && !solo && scored.length) {
    const next = goals.find(([, need]) => need > n)
    next &&
      lines.push(
        tr('need', {
          n: next[1] - n,
          cup: next[0],
        }),
      )
  }
  solo || !win
    ? lines.push(nextGoal(leg, win ? scored[0] : null))
    : target
      ? lines.push(stages[target.id].name + ' · ' + nextGoal(stages[target.id], target))
      : lines.push(tr(personal ? 'nextRoute' : 'retryRoute'))
  gain && 30 === total(profile.book) && lines.push(tr('master'))
  unlocked.length
    ? lines.push(
        tr('newPaint', {
          paint: unlocked.join(' / '),
        }),
      )
    : gain &&
      lines.push(
        tr('gain', {
          n: gain,
        }),
      )
  $('report').textContent = lines.join('\n')
  $('medals').replaceChildren()
  if (solo) {
    if (win) {
      const next = stages.findIndex((t, i) => i !== leg.id && (profile.book[t.key]?.stars || 0) < 3)
      if (-1 !== next) {
        $('go').hidden = !1
        $('go').textContent = tr('nextStage', {
          stage: stages[next].name,
        })
        $('go').className = ''
        $('go').dataset.next = next
      }
    }
  } else {
    segments.forEach(medal)
  }
}

let avg = 0,
  frames = 0,
  slowFrames = 0

function frame(now) {
  requestAnimationFrame(frame)
  if (document.hidden || paused || !running || waiting) {
    return
  }
  const elapsed = last ? 0.001 * (now - last) : 0
  last = now
  if (g.over) {
    if (ai) {
      lost += elapsed
      lost > 0.74 && reset(!0)
    }
  } else {
    lag += Math.min(0.12, elapsed) * rate
    while (lag >= dt && !g.over) {
      step(g, ai ? demo(g) : steering(), emit)
      fx.update(g)
      lag -= dt
    }
    draw(g, fx, scale)
    clean || hud()
    audio()
    g.over && !ai && finish()
    if (elapsed > 0 && scale > 0.54) {
      avg += Math.min(0.1, elapsed)
      slowFrames = elapsed > 0.087 ? slowFrames + 1 : 0
      if (++frames >= 24 || slowFrames >= 3) {
        if (avg / frames > 0.032 || slowFrames >= 3) {
          scale = Math.max(0.54, scale * (slowFrames >= 3 || avg / frames > 0.065 ? 0.72 : 0.84))
          resize()
        }
        frames = avg = slowFrames = 0
      }
    }
  }
}

addEventListener('pagehide', () => {
  save()
  clearInput()
  releaseAudio()
})

$('extras').hidden = !offline

reset(!1)

localize(labels)

resize()

renderer(canvas)
  .then((r) => {
    draw = r
    draw(g, fx, scale)
    hud()
    ready = !0
    requestAnimationFrame(frame)
  })
  .catch(() => {
    renderError = !0
    $('notice').textContent = tr('gl')
  })
