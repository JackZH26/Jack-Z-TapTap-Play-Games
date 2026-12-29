import { i18n, tr } from './locale.js'

const nameOf = (i) => tr('name' + i)

import { createMatch, personalScore, step, input, held, teamOf, CINDY, NAMES, STEP, clamp } from './match.js'

import { Court } from './court.js'

import { FlatCourt } from './flat.js'

import { BrowserSession } from './session.js'

import { Controls } from './controls.js'

import { Sound } from './sound.js'

const el = (id) => document.getElementById(id)

const browserSession = new BrowserSession(),
  sound = new Sound()

const PREF = 'tideline.prefs.v1'

function read(key, otherwise) {
  try {
    return JSON.parse(browserSession.read(key)) ?? otherwise
  } catch {
    return otherwise
  }
}

const prefs = read(PREF, {
  left: !1,
  mute: !1,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
})

const history = read('tideline.match.v1', {
  played: 0,
  won: 0,
  best: 0,
})

function newMatch() {
  return createMatch(Math.floor(0x7fffffff * Math.random()), 0)
}

let s = newMatch(),
  seen = s.serial,
  settingsOpen = !1,
  msg = '',
  msgUntil = -1

let helpCount = 0,
  fullSound = !1,
  lastPanel = '',
  lastHud = '',
  lastFrame = performance.now(),
  carry = 0,
  series = 1,
  lastActivity = 0

let view,
  canvas = el('court'),
  disposed = !1,
  animation = 0,
  lastFoot = -1,
  viewReady = !1

let engaged = !1,
  settled = !1,
  lastScore = 0

const marks = NAMES.map(() => {
  const n = document.createElement('span')
  n.className = 'mark'
  el('markers').append(n)
  return n
})

for (let t = 0; t < 2; t++) {
  for (let i = 0; i < 3; i++) {
    const n = document.createElement('i')
    n.className = 'life'
    el('lives' + t).append(n)
  }
}

const player = () => s.players[CINDY]

function canInput() {
  return viewReady && !document.hidden && !settingsOpen && 'play' === s.phase && !0
}

function hasBall() {
  return held(s, CINDY)
}

function canPass() {
  return (
    (hasBall() || ('inbound' === s.ball.kind && s.ball.owner === CINDY)) &&
    s.players.some((p) => 0 === teamOf(p.id) && p.id !== CINDY && p.up && p.returnAt <= s.t)
  )
}

function activity(gesture) {
  'play' === s.phase && (engaged = !0)
  performance.now() - lastActivity > 350 && (lastActivity = performance.now())
  gesture && sound.connect(!0)
}

function stopContinuousInput() {
  const p = player()
  0 !== p.move &&
    input(s, CINDY, {
      k: 'move',
      v: 0,
    })
  p.chargeAt >= 0 &&
    input(s, CINDY, {
      k: 'cancel',
    })
}

const controls = new Controls(el('surface'), el('pass'), {
  canInput,
  actor: player,
  hasBall,
  activity,
  command: function command(k, v = 0) {
    if (!canInput()) {
      return !1
    }
    const yes = input(
      s,
      CINDY,
      {
        k,
        v,
      },
      !0,
    )
    if (yes && ['dash', 'throw', 'pass', 'catch'].includes(k)) {
      helpCount++
      activity(!1)
    }
    return yes
  },
  release: () => {
    stopContinuousInput()
  },
})

function resize() {
  const w = Math.max(1, innerWidth),
    h = Math.max(1, innerHeight)
  const surface = el('surface').getBoundingClientRect(),
    score = el('scoreboard').getBoundingClientRect()
  view?.resize(w, h, {
    left: surface.left,
    right: w - surface.right,
    top: Math.max(surface.top, score.top + 75),
    bottom: Math.max(56, h - surface.bottom + 39),
  })
}

function setView(useFlat = !1) {
  viewReady && controls.reset()
  viewReady = !1
  if (view) {
    view.dispose()
    const replacement = document.createElement('canvas')
    replacement.id = 'court'
    replacement.setAttribute('aria-label', tr('court'))
    canvas.replaceWith(replacement)
    canvas = replacement
  }
  if (!useFlat) {
    try {
      view = new Court(canvas)
      canvas.addEventListener('webglcontextlost', lost, {
        once: !0,
      })
    } catch {
      const replacement = canvas.cloneNode(!1)
      canvas.replaceWith(replacement)
      canvas = replacement
      useFlat = !0
    }
  }
  useFlat && (view = new FlatCourt(canvas))
  resize()
  const current = view
  current.ready.then(
    () => {
      if (!disposed && view === current) {
        viewReady = !0
        lastFrame = performance.now()
        carry = 0
        display(current.render(s, CINDY, STEP, prefs.reduced))
        phasePanel()
        browserSession.loaded || browserSession.ready()
      }
    },
    () => {
      disposed || view !== current || setView(!0)
    },
  )
}

function lost(e) {
  e.preventDefault()
  disposed || setView(!0)
}

setView(new URLSearchParams(location.search).has('fallback2d'))

function showNotice(text, seconds = 1.55) {
  msg = text
  msgUntil = s.t + seconds
}

function haptic(ms) {
  engaged && navigator.vibrate?.(ms)
}

function restart(announce = !0) {
  controls.reset()
  s = newMatch()
  seen = s.serial
  engaged = !1
  settled = !1
  lastScore = 0
  lastPanel = ''
  series++
  carry = 0
  lastFoot = -1
  msgUntil = -1
  fullSound = !1
  view && (view.framing.seat = -1)
  announce &&
    showNotice(
      tr('serve', {
        who: nameOf(s.ball.owner),
      }),
    )
}

function processEvents() {
  recordMatch()
  for (const e of s.events) {
    if (e.n <= seen) {
      continue
    }
    seen = e.n
    const who = e.actor >= 0 ? nameOf(e.actor) : '',
      mine = e.actor === CINDY
    const pan = e.actor >= 0 ? clamp((s.players[e.actor]?.x ?? 0) / 7, -0.75, 0.75) : 0
    sound.play(e.type, pan)
    mine &&
      engaged &&
      ['hit', 'pass', 'catch', 'throw', 'rescue', 'dash'].includes(e.type) &&
      haptic('rescue' === e.type ? [20, 35, 28] : 'throw' === e.type ? 12 : 20)
    switch (e.type) {
      case 'hit':
        showNotice(
          tr('hit', {
            who,
            other: nameOf(e.other),
          }),
        )
        break

      case 'catch':
        showNotice(
          tr('caught', {
            who,
          }),
        )
        break

      case 'rescue':
        showNotice(
          tr('saved', {
            who,
            other: nameOf(e.other),
          }),
          2,
        )
        break

      case 'turnover':
        showNotice(tr('turnover'))
        break

      case 'gold':
        showNotice(tr('gold'), 2)
        break

      case 'serve':
        showNotice(
          tr('serve', {
            who,
          }),
        )
        break

      case 'skim':
        mine && showNotice(tr('skim'))
    }
  }
}

function recordMatch() {
  if (!engaged || settled) {
    return
  }
  const total = personalScore(s)
  const final = 'over' === s.phase
  if (final || total !== lastScore) {
    lastScore = total
    if (final) {
      settled = !0
      history.played++
      2 === s.wins[0] && history.won++
    }
    if (final || total > history.best) {
      history.best = Math.max(total, history.best)
      browserSession.write('tideline.match.v1', JSON.stringify(history))
    }
    final && snapshot(!1)
  }
}

function phasePanel() {
  const signature = s.phase + '/' + s.round + '/' + series + '/human'
  if (lastPanel === signature) {
    return
  }
  lastPanel && controls.reset(!1)
  lastPanel = signature
  const result = el('result')
  result.hidden = 'play' === s.phase
  if (result.hidden) {
    return
  }
  const won = s.events.filter((e) => 'set' === e.type || 'match' === e.type).at(-1)?.actor ?? 0
  el('result-round').textContent =
    'over' === s.phase
      ? tr('final')
      : tr('endRound', {
          n: s.round,
        })
  el('result-title').textContent = tr('over' === s.phase ? 'victory' : 'roundWin', {
    team: tr(0 === won ? 'sea' : 'sun'),
  })
  el('result-score').textContent = s.wins.join('  –  ')
  const stats = s.personal
  el('contribution').textContent = tr('stats', stats)
  el('again').hidden = 'over' !== s.phase || !1
}

function snapshot(resultVisible = 'over' === s.phase && !el('result').hidden) {
  const phase = s.phase
  return {
    score: s.plays + s.round - 1,
    personalScore: personalScore(s),
    over: 'over' === phase,
    round: String(series),
    inPlay: 'play' === phase && !settingsOpen,
    resultVisible,
    label:
      'over' === phase
        ? tr('ended')
        : s.golden
          ? tr('sudden')
          : 'shot' === s.ball.kind
            ? tr('air')
            : 'pass' === s.ball.kind
              ? tr('assist')
              : tr('play'),
    audio: sound.ctx ? (sound.shared ? 'bus:' : '') + sound.ctx.state : 'none',
  }
}

function display(o) {
  const b = s.ball,
    p = player()
  const seconds = Math.ceil(s.clock),
    sign = [s.wins.join('-'), s.round, seconds, s.golden, s.out.map((a) => a.join('')).join('/')].join('|')
  if (sign !== lastHud) {
    lastHud = sign
    el('score0').textContent = s.wins[0]
    el('score1').textContent = s.wins[1]
    el('time').textContent = s.golden ? tr('ot') : '0:' + String(seconds).padStart(2, '0')
    el('set-name').textContent = tr('round', {
      n: s.round,
    })
    for (let t = 0; t < 2; t++) {
      ;[...el('lives' + t).children].forEach((v, i) => v.classList.toggle('out', !s.players[3 * t + i].up))
    }
  }
  const pass = el('pass')
  pass.hidden = !canPass() || 'play' !== s.phase || settingsOpen
  const holder = 'play' === s.phase && ('held' === b.kind || 'inbound' === b.kind)
  const possession = holder
    ? b.owner === CINDY
      ? tr('inbound' === b.kind ? 'youPass' : 'yourBall')
      : tr('holder', {
          who: nameOf(b.owner),
        })
    : ''
  el('notice').textContent = msgUntil > s.t ? msg : p.up || canPass() ? possession : tr('out')
  el('shot-time').textContent =
    s.shot < 2.05 && ['held', 'pass'].includes(b.kind)
      ? tr('clock', {
          time: s.shot.toFixed(1),
        })
      : ''
  const maxX = innerWidth - 11
  o.players.forEach((pt, i) => {
    const n = marks[i],
      ally = teamOf(i) === teamOf(CINDY),
      self = i === CINDY
    n.hidden =
      !pt.visible || (self ? view.framing.wide < 0.22 : !s.players[i].up) || pt.y < 4 || pt.y > innerHeight - 15
    if (n.hidden) {
      return
    }
    const edge = pt.x < 8 || pt.x > innerWidth - 8
    const labelY = pt.y + Math.min(18, Math.round(0.13 * pt.scale))
    n.className =
      'mark' +
      (self ? ' self' : '') +
      (ally ? '' : ' foe') +
      (edge ? ' edge' : '') +
      (o.pass === i && canPass() ? ' open' : '')
    n.textContent = self ? tr('you') : edge ? (pt.x < 8 ? '‹' : '›') : ''
    n.style.transform =
      'translate(' +
      Math.round(clamp(pt.x, self ? 24 : 9, self ? innerWidth - 25 : maxX) - 8) +
      'px,' +
      Math.round(labelY - 12) +
      'px)'
  })
  el('result').classList.toggle('below', o.players[CINDY].y < 0.48 * innerHeight)
  const ret = el('reticle'),
    ring = el('charge-ring')
  ret.hidden = !hasBall() || 'play' !== s.phase
  ring.hidden = ret.hidden || p.chargeAt < 0
  ret.hidden ||
    (ret.style.transform = 'translate(' + Math.round(o.aim.x - 15) + 'px,' + Math.round(o.aim.y - 15) + 'px)')
  if (!ring.hidden) {
    ring.style.transform = 'translate(' + Math.round(o.ball.x - 32) + 'px,' + Math.round(o.ball.y - 32) + 'px)'
    ring.style.setProperty('--fill', 2 + 288 * o.charge + 'deg')
  }
  if (o.charge > 0.99 && !fullSound) {
    sound.play('full')
    fullSound = !0
  }
  o.charge < 0.12 && (fullSound = !1)
  const threat = el('threat')
  threat.hidden = !o.danger || 'play' !== s.phase || !p.up
  threat.hidden || (threat.textContent = tr('incoming') + ' ' + (b.x < p.x ? '‹' : '›'))
  const finger = el('demo-touch')
  ;(s.t, p.poseAt, s.t, p.dashAt)
  let dx = 0,
    show = !1,
    scale = 1
  finger.hidden = !show
  show && (finger.style.transform = 'translateX(' + dx + 'px) scale(' + scale + ')')
  const coach = el('coach')
  coach.hidden = 'play' !== s.phase || settingsOpen || (!p.up && !canPass()) || helpCount > 4 || s.t % 16 > 7
  coach.hidden ||
    (coach.textContent = hasBall()
      ? p.chargeAt >= 0
        ? tr('aim')
        : tr('release')
      : p.up
        ? o.danger
          ? tr('dodge')
          : tr('move')
        : tr('inbound'))
}

function showSettings(open) {
  controls.reset()
  settingsOpen = open
  el('sheet').hidden = !open
}

el('settings').onclick = () => {
  showSettings(!0)
}

el('close-sheet').onclick = () => showSettings(!1)

el('again').onclick = () => {
  if ('over' === s.phase) {
    activity(!0)
    restart()
  }
}

function preferences() {
  document.documentElement.classList.toggle('lefty', prefs.left)
  el('left-opt').checked = prefs.left
  el('audio-opt').checked = !prefs.mute
  el('motion-opt').checked = prefs.reduced
  sound.userMute = prefs.mute
  sound.update()
}

el('left-opt').onchange = () => {
  prefs.left = el('left-opt').checked
  savePrefs()
}

el('motion-opt').onchange = () => {
  prefs.reduced = el('motion-opt').checked
  savePrefs()
}

el('audio-opt').onchange = () => {
  prefs.mute = !el('audio-opt').checked
  savePrefs()
  prefs.mute || sound.connect(!0)
}

function savePrefs() {
  preferences()
  browserSession.write(PREF, JSON.stringify(prefs))
}

preferences()

view?.ready?.then?.(() => view?.upgradeAthletes?.()).catch?.(() => {})

animation = requestAnimationFrame(function tick(now) {
  if (disposed) {
    return
  }
  const dt = Math.min(0.12, (now - lastFrame) / 1000)
  lastFrame = now
  if (viewReady && !document.hidden) {
    if (!settingsOpen) {
      controls.tick(dt)
      carry += dt
      while (carry >= STEP) {
        step(s, STEP, !0)
        carry -= STEP
      }
      processEvents()
      sound.pressure(s)
      const runner = player(),
        foot = Math.floor(runner.walk / 0.7)
      foot > lastFoot &&
        lastFoot >= 0 &&
        runner.up &&
        Math.abs(runner.vx) > 0.8 &&
        s.t - runner.dashAt > 0.27 &&
        sound.play('step', foot % 2 ? 0.16 : -0.16)
      lastFoot = foot
    }
    display(view.render(s, CINDY, dt, prefs.reduced))
    phasePanel()
  }
  animation = requestAnimationFrame(tick)
})

addEventListener('resize', () => {
  controls.down && controls.reset()
  resize()
})

if ('function' === typeof ResizeObserver) {
  const bounds = new ResizeObserver(() => resize())
  bounds.observe(el('surface'))
  addEventListener('pagehide', (e) => {
    e.persisted || bounds.disconnect()
  })
}

document.addEventListener('visibilitychange', () => {
  controls.reset()
  sound.update(!document.hidden)
  lastFrame = performance.now()
  carry = 0
  !document.hidden && view?.upgradeAthletes?.()
})

addEventListener('pagehide', (e) => {
  controls.reset()
  sound.active = !1
  sound.update()
  if (!e.persisted) {
    disposed = !0
    cancelAnimationFrame(animation)
    sound.dispose()
    view.dispose()
  }
})

addEventListener('pageshow', (e) => {
  if (e.persisted) {
    sound.active = !0
    sound.update(!0)
    lastFrame = performance.now()
    carry = 0
    view?.upgradeAthletes?.()
  }
})

function localize() {
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = i18n.t(node.dataset.i18n)
  }
  for (const node of document.querySelectorAll('[data-i18n-aria]')) {
    node.setAttribute('aria-label', i18n.t(node.dataset.i18nAria))
  }
  document.title = i18n.t('_meta.title')
  el('court').setAttribute('aria-label', tr('court'))
  msgUntil = -1
  lastHud = ''
  lastPanel = ''
  for (const id of ['notice', 'coach', 'threat', 'shot-time']) {
    el(id).textContent = ''
  }
  for (const mark of marks) {
    mark.hidden = !0
  }
  el('set-name').textContent = tr('round', {
    n: s.round,
  })
  resize()
  document.documentElement.classList.add('localized')
  viewReady && phasePanel()
}

i18n.onLocaleChange(localize)

localize()
