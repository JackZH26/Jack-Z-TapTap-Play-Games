import { pipeline, materials } from './render.js'

import { city } from './city.js'

import { cockpit } from './bike.js'

import {
  Ride,
  obstacles,
  airGoal,
  flightDuration,
  high,
  clamp,
  center,
  grade,
  height,
  L,
  stairs,
  world,
  sector,
} from './course.js'

const $ = (s) => document.querySelector(s)

import { tr, translate } from './words.js'

import { localState, read, save, resumable } from './session.js'

const zoneName = () => tr('z' + Math.min(11, Math.floor(s.d / 144)))

const ruleName = (i) => tr('r' + i)

let away = !1

const active = () => !document.hidden && !away

const volume = () => {
  master && (master.gain.value = !active() || 'pause' === mode || quiet || localState.muted ? 0 : 0.8)
}

const exact = (t) => {
  const ms = Math.round(1000 * t)
  return (
    String(Math.floor(ms / 60000)).padStart(2, '0') +
    ':' +
    String(Math.floor(ms / 1000) % 60).padStart(2, '0') +
    '.' +
    String(ms % 1000).padStart(3, '0')
  )
}

const clock = (t) =>
  [Math.floor(t / 60), Math.floor(t % 60), Math.floor(100 * t) % 100]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
    .replace(/:(\d\d)$/, '.$1')

const input = {
  turn: 0,
  jump: !1,
  brake: !1,
}

const week = Math.floor(Date.now() / 604800000) % 4

let ac,
  wind,
  master,
  s = new Ride(),
  mode = 'idle',
  tipUntil = 0,
  elapsed = 0,
  quiet = read().quiet || !1

function record(type, detail = '') {
  const journal = read().journal || []
  const id = s.runId + ':' + (s.seq = (s.seq || 0) + 1)
  const entry = {
    id,
    type,
    rule: s.rule,
    build: 9,
    at: Math.floor(s.d),
    time: +s.t.toFixed(2),
    detail,
  }
  save({
    journal: [...journal.filter((e) => e.id !== id), entry].slice(-200),
  })
}

function sound() {
  if (window.AudioContext) {
    if (!ac) {
      ac = new AudioContext()
      master = ac.createGain()
      master.connect(ac.destination)
      const buff = ac.createBuffer(1, 2 * ac.sampleRate, ac.sampleRate),
        data = buff.getChannelData(0)
      for (let i = 0; i < data.length; i++) {
        data[i] = 2 * Math.random() - 1
      }
      const node = ac.createBufferSource(),
        cut = ac.createBiquadFilter()
      wind = ac.createGain()
      wind.gain.value = 0
      cut.frequency.value = 760
      node.buffer = buff
      node.loop = !0
      node.connect(cut).connect(wind).connect(master)
      node.start()
    }
    volume()
    'suspended' !== ac.state || ac.resume().catch(() => {})
  }
}

function note(freq, dur, vol = 0.12, to = freq) {
  if (!ac || quiet) {
    return
  }
  const osc = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(g).connect(master)
  osc.start()
  osc.stop(t + dur)
}

function message(txt, time = 1.25) {
  $('#info').textContent = txt
  tipUntil = elapsed + time
}

function event(type) {
  ;['hit', 'clear', 'pass', 'jump'].includes(type) && record(type, 'hit' === type ? s.cause : '')
  if ('hit' === type) {
    const side = obstacles[s.index]?.[1] > 0 ? 'left' : 'right'
    const advice = 2 === s.rule && 'rail' !== s.cause ? side : s.cause
    message(tr('hit') + '  ·  ' + tr(advice))
    note(150, 0.45, 0.62, 32)
  }
  'land' === type && note(116, 0.25, 0.45, 49)
  'jump' === type && note(222, 0.133, 0.09, 465)
  if ('clear' === type) {
    message(tr('fly', s.chain))
    note(671, 0.32, 0.14, 987)
  }
  if ('pass' === type) {
    message(tr('pass'), 0.68)
    note(525, 0.13, 0.06)
  }
}

const keys = new Set(),
  pointers = new Map()

let brakeUntil = 0

function controls() {
  const has = (k, l) => keys.has(k) || keys.has(l)
  let drag = 0
  input.brake = has('KeyS', 'ArrowDown') || s.t < brakeUntil
  for (const p of pointers.values()) {
    ;('turn' !== p.action && drag) || (drag = p.turn)
    'brake' === p.action && (input.brake = !0)
  }
  input.turn = drag || Number(has('ArrowRight', 'KeyD')) - Number(has('ArrowLeft', 'KeyA'))
  $('#stick i').style.transform = 'translateX(' + 24 * input.turn + 'px)'
  $('#speed').classList.toggle('braking', input.brake)
}

function jump() {
  2 !== s.rule ? s.j || (input.jump = !0) : message(tr('noJump'))
}

function move(e) {
  const p = pointers.get(e.pointerId)
  if (!p) {
    return
  }
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y
  if (!p.action) {
    if (Math.abs(dy) >= 26 && Math.abs(dy) > 1.2 * Math.abs(dx)) {
      p.action = dy < 0 ? 'jump' : 'brake'
      p.x = e.clientX
      dy < 0 ? jump() : (brakeUntil = s.t + 0.38 + Math.max(0, s.j ? flightDuration - s.flight : 0))
    } else {
      Math.abs(dx) >= 8 && Math.abs(dx) >= Math.abs(dy) && (p.action = 'turn')
    }
  }
  'turn' === p.action && (p.turn = clamp(dx / 47, -1, 1))
  'brake' === p.action && (p.turn = Math.abs(e.clientX - p.x) > 10 ? clamp((e.clientX - p.x) / 47, -1, 1) : 0)
  controls()
}

function release() {
  keys.clear()
  pointers.clear()
  brakeUntil = 0
  input.jump = !1
  controls()
}

let watch = null,
  previousMode = 'idle'

let syncMedia = () => {}

function setMode(next) {
  mode = next
  syncMedia()
}

function viewStation() {
  if (active()) {
    'ride' === mode && pause()
    null === watch && (previousMode = mode)
    release()
    watch = 0
    setMode('tour')
    $('#hud').hidden = $('#visit').hidden = $('#modal').hidden = !0
    $('#tour').hidden = !1
  }
}

function returnToRide() {
  watch = null
  setMode(previousMode)
  $('#tour').hidden = !0
  $('#hud').hidden = !1
  $('#visit').hidden = 'idle' !== mode
  $('#modal').hidden = 'idle' === mode
}

let detail = null,
  bestRun = [],
  showUntil = 0

function splits(before) {
  if (s.d <= before) {
    return
  }
  const segment = Math.min(3, Math.floor(s.d / sector))
  for (let k = 1; k <= segment; k++) {
    const at = k * sector
    if (before < at && s.d >= at) {
      const current = s.t + s.penalty
      s.splits[k - 1] = current
      const delta = current - bestRun[k - 1]
      $('#split').textContent =
        at + ' m  ' + (Number.isFinite(delta) ? (delta > 0 ? '+' : '') + delta.toFixed(2) + ' s' : clock(current))
      $('#split').style.borderColor = delta > 0 ? '#ff8b6e' : '#83ebda'
      showUntil = elapsed + 2.8
      record('split', at)
    }
  }
  elapsed > showUntil && ($('#split').textContent = '')
}

function start() {
  if (active()) {
    $('#visit').hidden = !0
    $('#damage').hidden = !1
    sound()
    if (s.runId) {
      record('resume')
    } else {
      s.runId = Date.now().toString(36)
      record('start', s.previous || '')
    }
    s.splits ??= []
    bestRun = read()['splits' + s.rule] || []
    $('#split').textContent = ''
    setMode('ride')
    $('#modal').hidden = !0
    $('#hint').hidden = !0
    s.d > 0
      ? message(tr('continue'), 0.7)
      : message(2 === s.rule ? tr('noJump') : tr(matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys'), 2.6)
  }
}

function retry(rule = s.rule) {
  if (!active()) {
    return
  }
  const previous = s.runId
  previous &&
    record('retry', {
      rule,
      from: previous,
    })
  s = new Ride(rule)
  showUntil = tipUntil = 0
  s.previous = previous
  release()
  save({
    run: null,
  })
  start()
  rule && message(ruleName(rule) + ' · ' + tr('rule' + rule), 2.6)
}

function times() {
  const data = read()
  $('#times').textContent = [0, 1, 2, 3]
    .map((i) => ruleName(i) + '   ' + (data['best' + i] ? exact(data['best' + i]) : tr('noTime')))
    .join('\n')
}

function options() {
  const next = (s.rule + 1) % 4
  $('#times').hidden = !0
  $('#restart').hidden = 'finish' === mode && 0 === s.rule
  $('#restart').textContent = tr(s.rule ? 'standard' : 'restart')
  $('#modes').textContent = tr('switch') + '  ·  ' + tr('weekly') + '  ' + ruleName(week)
  $('#choices').replaceChildren()
  for (let k = 0; k < 3; k++) {
    const rule = (next + k) % 4
    if (0 === rule && s.rule) {
      continue
    }
    const btn = document.createElement('button')
    btn.textContent = ruleName(rule)
    btn.onclick = () => retry(rule)
    k || (btn.id = 'challenge')
    $('#choices').append(btn)
  }
  $('#awards').hidden = !0
  $('#boards').textContent = tr('solo')
  $('#boards').onclick = () => {
    times()
    $('#times').hidden = !$('#times').hidden
  }
}

function panel() {
  if (!['pause', 'finish', 'crash'].includes(mode)) {
    return
  }
  $('#modal').hidden = !1
  options()
  let title,
    go,
    report,
    dist = Math.floor(s.d) + ' m'
  if ('pause' === mode) {
    title = tr('paused')
    go = tr('continue')
    report =
      zoneName() +
      '  ·  ' +
      dist +
      '  ·  ' +
      clock(s.t + s.penalty) +
      '\n' +
      tr('guide') +
      '\n' +
      tr(2 === s.rule ? 'noJump' : 'jumpGuide')
  } else if ('crash' === mode) {
    title = tr(3 === s.rule ? 'stop' : 'crash')
    go = tr(0 === s.rule ? 'recover' : 'retry')
    const cause = ['short', 'rail', 'tall', 'late', 'early', 'low'].includes(s.cause) ? s.cause : 'low'
    report =
      ruleName(s.rule) + '  ·  ' + dist + '  ·  ' + tr('hits', s.hits) + '\n' + tr(2 === s.rule ? 'slow' : cause)
  } else {
    const { old, t } = detail
    title = exact(t)
    go = tr('again')
    report =
      ruleName(s.rule) +
      (s.practice ? '' : '  ·  ' + (t < old ? tr('pb') : tr('diff', (t - old).toFixed(2)))) +
      '\n' +
      [tr('clears', s.clears), tr('hits', s.hits), tr('penalty', s.penalty.toFixed(1))].join('   ') +
      '\n' +
      tr(2 === s.rule ? 'goal1' : s.hits ? 'goal2' : s.clears < airGoal ? 'goal3' : 'goal4')
  }
  $('h1').textContent = title
  $('#go').textContent = go
  $('#report').textContent = report + (s.practice ? '\n' + tr('practice') : '')
}

function crash() {
  setMode('crash')
  record('crash', s.cause)
  release()
  save({
    run: s,
  })
  s.rule
  panel()
}

function resume() {
  if ('finish' === mode || ('crash' === mode && 0 !== s.rule)) {
    return retry()
  }
  if ('crash' === mode) {
    Object.assign(s, {
      crash: !1,
      damage: 0,
      v: 0,
      x: 0,
      vx: 0,
      j: 0,
      flight: 0,
      steer: 0,
      tilt: 0,
      hit: 0,
    })
    save({
      run: s,
    })
  }
  start()
}

function pause() {
  if ('ride' === mode) {
    setMode('pause')
    record('pause')
    $('#hint').hidden = !0
    release()
    save({
      run: s,
    })
    panel()
  }
}

function finish() {
  setMode('finish')
  release()
  const field = 'best' + s.rule,
    old = read()[field] || 1 / 0,
    t = s.t + s.penalty
  detail = {
    old,
    t,
  }
  record('finish', +t.toFixed(3))
  save(
    s.practice
      ? {
          run: null,
        }
      : {
          run: null,
          [field]: Math.min(t, old),
          ...(t < old
            ? {
                ['splits' + s.rule]: s.splits,
              }
            : {}),
        },
  )
  panel()
  note(440, 0.6, 0.22, 880)
}

;(async function init() {
  let ready = !1,
    boost = 1
  function syncActivity() {
    active() || 'ride' !== mode ? syncMedia() : pause()
  }
  await translate(() => {
    if (ready) {
      muteUI()
      panel()
      message('', 0)
    }
  })
  const pipe = pipeline($('#ride')),
    cam = pipe.camera,
    mat = await materials()
  const update = city(pipe.scene, mat),
    bike = cockpit()
  const playing = () => active() && ('ride' === mode || 'tour' === mode)
  let stopDisplay = null,
    batch = null,
    interval = 0,
    nextDraw = 0,
    followRefresh = !1
  function drawDue(now) {
    if (followRefresh && playing()) {
      return !0
    }
    if (now + 1 < nextDraw) {
      return !1
    }
    nextDraw = Math.max(now - interval / 2, nextDraw) + interval
    return !0
  }
  let rafId = 0,
    inFrame = !1,
    loopReady = !1
  const shouldRun = () => loopReady && active() && !document.hidden
  function syncLoop() {
    if (!inFrame) {
      if (shouldRun()) {
        if (!rafId) {
          prevTime = performance.now()
          rafId = requestAnimationFrame(frame)
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }
  }
  syncMedia = () => {
    const live = playing()
    volume()
    if (wind && (!live || 'ride' !== mode)) {
      wind.gain.cancelScheduledValues(ac.currentTime)
      wind.gain.setValueAtTime(0, ac.currentTime)
    }
    if (!live && stopDisplay) {
      stopDisplay()
      stopDisplay = null
    }
    if (live) {
      if (!batch) {
        batch = new AbortController()
        mat.upgrade(batch.signal)
      }
    } else {
      batch?.abort()
      batch = null
    }
    syncLoop()
  }
  !(function displayChanged(state) {
    const scale =
      {
        full: 1,
        balanced: 0.78,
        reduced: 0.54,
        minimal: 0.35,
      }[state?.quality] ?? 1
    followRefresh = 'full' === state?.quality && !state.maxHz
    interval = state?.targetFps > 0 ? 1000 / state.targetFps : 0
    nextDraw = 0
    if (scale !== boost) {
      boost = scale
      pipe.resize(innerWidth, innerHeight, boost)
    }
  })(void 0)
  function resize() {
    const w = innerWidth,
      h = innerHeight
    pipe.resize(w, h, boost)
    release()
  }
  resize()
  addEventListener('resize', resize)
  $('#visit').onclick = $('#visitPaused').onclick = $('#replay').onclick = viewStation
  $('#back').onclick = returnToRide
  $('#go').onclick = resume
  $('#restart').onclick = () => retry(0)
  $('#pause').onclick = () => ('idle' === mode ? start() : pause())
  const muteUI = () => {
    $('#waves').setAttribute('d', quiet ? 'M16 9l6 6M22 9l-6 6' : 'M16 8q4 4 0 8M19 5q7 7 0 14')
    $('#sound').ariaLabel = tr(quiet ? 'sound' : 'mute')
  }
  muteUI()
  $('#sound').onclick = () => {
    quiet = !quiet
    save({
      quiet,
    })
    sound()
    muteUI()
  }
  addEventListener('keydown', (e) => {
    if (active() && !e.repeat && !e.metaKey && !e.ctrlKey) {
      if ('tour' !== mode) {
        if ('KeyV' !== e.code) {
          if (
            [
              'KeyW',
              'KeyA',
              'KeyD',
              'KeyS',
              'KeyP',
              'KeyR',
              'ArrowLeft',
              'ArrowRight',
              'ArrowDown',
              'ArrowUp',
              'Space',
              'Escape',
              'Enter',
            ].includes(e.code)
          ) {
            e.preventDefault()
            if ('KeyR' === e.code) {
              return retry()
            }
            if ('Escape' === e.code || 'KeyP' === e.code) {
              return 'pause' === mode ? start() : pause()
            }
            'idle' === mode && start()
            if ('finish' !== mode && 'pause' !== mode && 'crash' !== mode) {
              ;('Space' !== e.code && 'ArrowUp' !== e.code) || jump()
              keys.add(e.code)
              controls()
            } else {
              'Enter' === e.code && $('#go').click()
            }
          }
        } else {
          viewStation()
        }
      } else {
        'Escape' === e.code && returnToRide()
      }
    }
  })
  addEventListener('keyup', (e) => {
    keys.delete(e.code)
    controls()
  })
  addEventListener('pointerdown', (e) => {
    if (!active() || !['idle', 'ride'].includes(mode) || !['ride', 'stick'].includes(e.target.id)) {
      return
    }
    e.preventDefault()
    'idle' === mode && start()
    const stick = 'stick' === e.target.id
    const r = e.target.getBoundingClientRect()
    pointers.set(e.pointerId, {
      x: stick ? r.left + r.width / 2 : e.clientX,
      y: e.clientY,
      turn: 0,
      action: stick ? 'turn' : '',
    })
    e.target.setPointerCapture(e.pointerId)
    move(e)
  })
  addEventListener('pointermove', move)
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    addEventListener(name, (e) => {
      'pointerup' === name && move(e)
      pointers.delete(e.pointerId) && controls()
    })
  }
  addEventListener('blur', pause)
  document.addEventListener('visibilitychange', syncActivity)
  addEventListener('pagehide', (e) => {
    away = !0
    syncActivity()
    e.persisted || (s.runId && 'pause' === mode && record('exit'))
  })
  addEventListener('pageshow', () => {
    away = !1
    syncActivity()
  })
  for (const ev of ['pointerdown', 'keydown']) {
    addEventListener(
      ev,
      () => {
        active()
      },
      {
        passive: !0,
      },
    )
  }
  addEventListener('contextmenu', (e) => e.preventDefault())
  const prev = read().run
  if (resumable(prev)) {
    Object.assign(s, prev, {
      practice: !0,
    })
    setMode(s.crash ? 'crash' : 'pause')
    release()
    $('#hint').hidden = !0
    $('#damage').hidden = !1
    panel()
  }
  'idle' !== mode && ($('#visit').hidden = !0)
  const route = Array.from(
    {
      length: L / 6 + 1,
    },
    (_, i) => world(center(6 * i), 6 * i).join(','),
  )
  for (const path of document.querySelectorAll('#lap path')) {
    path.setAttribute('d', 'M' + route.join('L') + 'Z')
  }
  const rider = $('#rider'),
    ridden = $('#ridden')
  const timing = $('#timer'),
    speed = $('#speed b'),
    track = $('.track i'),
    zone = $('#zone'),
    dist = $('#distance')
  const swipe = $('#swipe'),
    firstWall = obstacles.findIndex((o) => high(o[0]))
  let prevTime = performance.now(),
    accum = 0,
    stamp = 0
  function frame(now) {
    rafId = 0
    inFrame = !0
    try {
      const dt = clamp((now - prevTime) / 1000, 0, 0.1)
      prevTime = now
      if (ready && !active()) {
        return
      }
      if ('tour' === mode) {
        document.hidden || (watch += dt)
        if (drawDue(now)) {
          update(s.d, elapsed, cam, watch)
          pipe.draw(null, null, 0)
        }
        return
      }
      ;('idle' !== mode && 'ride' !== mode) || (elapsed += dt)
      if ('ride' === mode) {
        accum += dt
        const before = s.d
        while (accum >= 1 / 120 && !s.done && !s.crash) {
          if (brakeUntil && s.t >= brakeUntil) {
            brakeUntil = 0
            controls()
          }
          s.step(1 / 120, input, event)
          input.jump = !1
          accum -= 1 / 120
        }
        splits(before)
        stairs(s.d) &&
          !s.j &&
          Math.floor(2 * before) !== Math.floor(2 * s.d) &&
          note(91 + 16 * Math.sin(5 * s.d), 0.067, 0.13, 50)
        if (s.crash) {
          accum = 0
          crash()
        } else if (s.done) {
          accum = 0
          finish()
        } else if (now - stamp > 2500) {
          stamp = now
          save({
            run: s,
          })
        }
      }
      const d = s.d,
        aspect = cam.aspect
      wind && 'ride' === mode && wind.gain.setTargetAtTime(0.014 * s.v, ac.currentTime, 0.075)
      const obstacle = obstacles[s.index],
        gap = (obstacle?.[0] ?? 1 / 0) - d
      const needsTurn = high(obstacle?.[0]) || 2 === s.rule
      const eta = gap / Math.max(4, s.v)
      const takeoff = !needsTurn && !s.j && eta > 0.16 && eta < 1.18
      const teachJump = 0 === s.index && takeoff
      const brakeZone = s.index === (2 === s.rule ? 0 : firstWall) && eta < 2.15 && eta > 0.72
      brakeZone && input.brake && (s.learnedBrake = !0)
      const teachBrake = brakeZone && !s.learnedBrake
      const cue = 'ride' !== mode ? '' : teachJump ? 'up' : teachBrake ? 'down' : ''
      if (cue !== swipe.dataset.direction) {
        swipe.hidden = !cue
        swipe.dataset.direction = cue || ''
        swipe.lastElementChild.textContent = cue ? tr('up' === cue ? 'swipeUp' : 'swipeDown') : ''
      }
      $('#info').dataset.ready = takeoff ? '1' : '0'
      if (elapsed > tipUntil || (gap < 16 && 0 === s.hit)) {
        const turn = obstacle?.[1] > 0 ? 'left' : 'right'
        $('#info').textContent =
          needsTurn && eta < 2.2
            ? tr(turn)
            : s.j > 0 || needsTurn
              ? ''
              : takeoff
                ? tr('now')
                : eta >= 1.18 && eta < 2
                  ? tr('stripes')
                  : ''
      }
      const life = 1 === s.rule ? 1 : 3
      Array.from($('#damage').children).forEach((node, i) => {
        node.hidden = i >= life
        node.classList.toggle('used', i >= life - s.damage)
      })
      timing.textContent = clock(s.t + s.penalty)
      speed.textContent = Math.round(3.6 * s.v)
      track.style.width = Math.min(100, (d / L) * 100) + '%'
      zone.textContent =
        3 === s.rule ? tr('count', Math.min(airGoal, s.clears)) : s.rule ? ruleName(s.rule) : zoneName()
      dist.textContent = Math.min(L, Math.floor(d)) + ' / ' + L + ' M'
      const drop = (height(d + 5.4) - height(d - 1.6)) / 7,
        bump = stairs(d) && !s.j ? 0.012 * Math.sin(4 * d * Math.PI) * Math.min(s.v / 10, 1) : 0
      const [cx, cz] = world(center(d) + s.x, d),
        [fx, fz] = world(center(d + 7), d + 7)
      rider.setAttribute('cx', cx)
      rider.setAttribute('cy', cz)
      ridden.setAttribute('stroke-dasharray', d + ' ' + L)
      cam.position.set(cx, height(d) + 1.56 + s.j + bump - 0.135 * s.kick, cz)
      const yaw = Math.atan2(fx - cx, cz - fz) + 0.031 * s.vx
      const sight = clamp(Math.min((d - 218) / 17, (291 - d) / 17), 0, 1)
      cam.rotation.set(
        Math.atan(drop) * (0.62 - 0.19 * sight) - 0.119 + 0.071 * sight - 0.028 * s.j - 0.047 * s.kick,
        -yaw - 0.078 * sight,
        s.tilt + 0.035 * s.hit * Math.sin(40 * elapsed),
        'YXZ',
      )
      cam.fov = (aspect < 1 ? 91 : Math.max(60, 83 - 11 * aspect)) + 0.5 * s.v
      cam.updateProjectionMatrix()
      update(d, elapsed, cam)
      bike.pose(s, aspect, 'ride' === mode ? dt : 0)
      drawDue(now) && pipe.draw(bike.rig, bike.view, s.hit)
    } finally {
      inFrame = !1
      !rafId && shouldRun() && (rafId = requestAnimationFrame(frame))
    }
  }
  frame(prevTime)
  $('#loading').hidden = !0
  ready = !0
  loopReady = !0
  syncLoop()
})().catch((e) => {
  $('#loading').textContent = tr('error')
  console.error(e)
})
