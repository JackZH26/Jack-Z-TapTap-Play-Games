'use strict'

const state = {},
  keys = new Set()

const radio = $('#radio'),
  weather = $('#weather'),
  notice = $('#notice'),
  panel = $('#panel')

let hold = null,
  dy = 0,
  last = 0

const pick = (a, b) => a + (b - a) * Math.random()

function message(text, seconds = 1.7) {
  state.message = text
  state.until = state.time + seconds
}

function reset() {
  Object.assign(state, {
    z: 0,
    meters: 0,
    x: 0,
    lat: 0,
    lane: 0,
    ownPass: !1,
    v: 70,
    time: 0,
    steer: 0,
    roll: 0,
    bob: 0,
    look: 0,
    gear: 11,
    rpm: 1260,
    flash: 0,
    phase: 'ready',
    firstTip: void 0,
    braking: !1,
    hits: 0,
    traffic: [],
    passes: 0,
    streak: 0,
    best: +readSetting('best', 0),
    station: clamp(Math.trunc(+readSetting('fm', 0)) || 0, 0, 3),
    volume: clamp(Number(readSetting('volume', 0.56)) || 0, 0, 1),
    weather: 0,
    cloud: 0,
    wet: 0,
    rain: 0,
    cycle: 0,
    change: pick(28, 45),
    wiper: 0,
    swing: 0,
    signal: 0,
    nextTick: 0,
    until: 0,
    danger: !1,
    lock: 0,
  })
  tripReset(state)
  state.traffic.push(vehicle(34, 0, !0), vehicle(79, 3, !1), vehicle(226, 2, !1), vehicle(539, 1, !0))
  fill()
  release()
  controls()
  radio.classList.toggle('off', 3 === state.station)
}

function vehicle(z, type, oncoming) {
  let speed = oncoming ? -pick(15, 22) : 3 === type ? pick(12.8, 15) : pick(15, 18.4)
  return {
    ...trimLevel(type),
    z,
    x: oncoming ? -1.79 : 1.78,
    type,
    speed,
    cruise: speed,
    length: 3 === type ? 11 : 4.6,
  }
}

function fill() {
  let s = state
  for (let incoming of [!0, !1]) {
    let far = s.z
    for (let v of s.traffic) {
      v.speed < 0 === incoming && (far = max(far, v.z))
    }
    while (far - s.z < 660) {
      let spacing = incoming ? (Math.random() < 0.16 ? pick(54, 90) : pick(320, 535)) : pick(131, 246)
      far += spacing
      s.traffic.push(
        vehicle(far, incoming ? Number(Math.random() < 0.38) : 2 + Number(Math.random() < 0.42), incoming),
      )
    }
  }
}

function controls() {
  let s = state,
    playing = 'go' === s.phase
  pause.hidden = !playing
  panel.hidden = 'paused' !== s.phase
  tip.hidden = 'ready' !== s.phase
  $('#bar').hidden = 'go' !== s.phase
  if ('paused' === s.phase) {
    $('#stats').textContent = gameText.text('stats', {
      km: (s.meters / 1000).toFixed(2),
      count: s.passes,
      hits: s.hits,
    })
    logbook(s)
    $('#volume').value = s.volume
    $('#longest').textContent = gameText.text('best', {
      count: s.best,
    })
  }
  updateDisplay()
}

function updateDisplay() {
  let s = state
  function set(el, txt) {
    el.textContent !== txt && (el.textContent = txt)
  }
  set($('#freq'), stations[s.station][0])
  set($('#genre'), gameText.text('station' + s.station))
  set($('#climate'), gameText.text(showNames[s.dial]))
  weather.dataset.wet = String(s.rain > 0.2)
  set($('#velocity'), Math.round(s.v) + ' km/h')
  set($('#trip'), (s.meters / 1000).toFixed(2) + ' km')
  set(
    $('#passed'),
    gameText.text('passed', {
      count: s.passes,
    }),
  )
  let msg = s.danger
    ? gameText.text('danger')
    : s.until > s.time
      ? gameText.text(s.message)
      : s.quip > s.time
        ? gameText.text('robot')
        : s.postTime > s.time
          ? gameText.text('stamp', {
              name: gameText.text(s.postNote),
              count: countBits(s.postcards),
            })
          : ''
  const guiding = !s.danger && s.until > s.time && 'go' === s.phase
  notice.classList.toggle('lend', guiding && 'guide' === s.message)
  notice.classList.toggle('merge', guiding && 'returnRight' === s.message)
  set(notice, msg)
  notice.hidden = !msg || 'go' !== s.phase
  notice.classList.toggle('danger', !!s.danger)
}

function run() {
  state.phase
  state.phase = 'go'
  controls()
  sync()
}

function stop() {
  if ('go' === state.phase) {
    state.phase = 'paused'
    cancelRoad()
    release()
    keys.clear()
    controls()
    sound.pause()
    syncLoop()
  }
}

function release() {
  hold = null
  dy = 0
}

function shift(lane) {
  let s = state
  if (!('go' !== s.phase || s.lane === lane || s.lock > 0)) {
    lane < 0 && s.x >= -0.16 ? (s.ownPass = human) : 0 !== lane || alongside() || (s.ownPass = !1)
    ;('guide' !== s.message && 'returnRight' !== s.message && 'stay' !== s.message) || (s.until = 0)
    s.lane = lane
    s.signal = s.time + 1.15
    s.nextTick = s.time
    0 === lane && alongside() && message('stay')
  }
}

function tune() {
  let s = state
  s.station = (s.station + 1) % stations.length
  save('fm', s.station)
  sound.tune(s)
  message('tuned' + s.station, 2.2)
  updateDisplay()
}

function climate() {
  selectScene(state, (state.dial + 1) % showNames.length)
  updateDisplay()
}

function button(b, fn) {
  b.onpointerdown = (e) => {
    e.stopPropagation()
    e.preventDefault()
    human && active() && fn()
  }
  b.onclick = (e) => {
    !e.detail && human && active() && fn()
  }
}

button(pause, stop)

button(radio, tune)

button(weather, climate)

button($('#resume'), run)

$('#volume').oninput = (e) => {
  state.volume = +e.target.value
  save('volume', state.volume)
}

main.onpointerdown = (e) => {
  if (
    human &&
    active() &&
    !hold &&
    0 === e.button &&
    state.phase &&
    !e.target.closest('button,#panel,#bar') &&
    'paused' !== state.phase
  ) {
    'ready' === state.phase && run()
    hold = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      axis: '',
    }
    main.setPointerCapture(e.pointerId)
  }
}

main.onpointermove = (e) => {
  if (!hold || hold.id !== e.pointerId) {
    return
  }
  let x = e.clientX - hold.x,
    y = e.clientY - hold.y
  !hold.axis && max(abs(x), abs(y)) > 11 && (hold.axis = abs(x) > abs(y) ? 'x' : 'y')
  if ('x' === hold.axis && abs(x) > 0.063 * min(main.clientWidth, main.clientHeight)) {
    shift(x < 0 ? -1 : 0)
    hold.x = e.clientX
  }
  'y' === hold.axis && (dy = clamp(y / (0.29 * min(main.clientWidth, main.clientHeight)), -1, 1))
}

main.onpointerup =
  main.onpointercancel =
  main.onlostpointercapture =
    (e) => {
      e.pointerId === hold?.id && release()
    }

onkeydown = (e) => {
  if (human && active() && state.phase && !e.repeat && 'range' !== e.target.type) {
    if (framed && ['Escape', 'PageUp', 'PageDown'].includes(e.code)) {
    } else if ('Space' !== e.code && 'Escape' !== e.code) {
      if (e.code.startsWith('Arrow')) {
        'ready' === state.phase && run()
        if ('go' !== state.phase) {
          return
        }
        keys.add(e.code)
        'ArrowLeft' === e.code && shift(-1)
        'ArrowRight' === e.code && shift(0)
        e.preventDefault()
      }
      if ('go' === state.phase) {
        'KeyR' === e.code && tune()
        'KeyW' === e.code && climate()
      }
    } else {
      'go' === state.phase ? stop() : run()
      e.preventDefault()
    }
  }
}

onkeyup = (e) => keys.delete(e.code)

framed ||
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : syncLoop()
  })

onblur = () => {
  release()
  keys.clear()
}

function alongside() {
  return state.traffic.some((v) => v.speed > 0 && v.z - state.z < 6 && v.z - state.z > -v.length - 4 && !v.hit)
}

function advance(dt) {
  const s = state
  s.time += dt
  s.lock = max(0, s.lock - dt)
  let acc = -dy + Number(keys.has('ArrowUp')) - Number(keys.has('ArrowDown'))
  let queue = s.traffic.filter((v) => v.speed > 0).sort((a, b) => b.z - a.z)
  for (let i = 0; i < queue.length; i++) {
    let v = queue[i],
      front = queue[i - 1],
      cruise = v.cruise
    front && (cruise = min(cruise, front.speed + 0.52 * (front.z - v.z - v.length - 28)))
    v.speed += clamp(cruise - v.speed, 4 * -dt, 1.65 * dt)
  }
  const opposite = s.traffic.filter((v) => v.speed < 0).sort((a, b) => a.z - b.z)
  for (let i = 0; i < opposite.length; i++) {
    let v = opposite[i],
      ahead = opposite[i - 1]
    const desired = ahead ? max(v.cruise, ahead.speed - 0.5 * (v.z - ahead.z - 26)) : v.cruise
    v.speed += clamp(desired - v.speed, 2 * -dt, 5 * dt)
  }
  let passing = s.lane < 0 || (s.x < -1.9 && alongside())
  let target = (passing ? 91 : 77) - 6 * s.rain + 11 * max(0, acc)
  let nearest = 1 / 0,
    approach = 1 / 0
  for (let v of s.traffic) {
    let gap = v.z - s.z
    if (!(gap < 0 || v.hit)) {
      v.speed > 0 ? (nearest = min(nearest, gap)) : (approach = min(approach, gap / (s.v / 3.6 - v.speed)))
      v.speed > 0 && !passing && (target = min(target, 3.6 * v.speed + 1.75 * (gap - 20)))
    }
  }
  if (void 0 === s.firstTip && nearest < 48 && approach > 5 && !passing) {
    message('guide', 3)
    s.firstTip = !0
  }
  let warn = passing && approach < 3.7
  warn && !s.danger && sound.warn()
  s.danger = warn
  let old = s.x,
    oldSpeed = s.v
  s.v = clamp(s.v + dt * (acc < -0.12 ? 31 * acc : clamp(1.9 * (target - s.v), -22, 12)), 0, 102)
  s.braking = acc < -0.12 || oldSpeed - s.v > 7 * dt
  let desired = passing ? -3.56 : 0
  let vel = clamp(5.6 * (desired - s.x), -4.66, 4.66) * min(1, s.v / 10)
  s.lat += (vel - s.lat) * (1 - exp(12 * -dt))
  s.x = clamp(s.x + s.lat * dt, -3.56, 0)
  let travel = (s.v * dt) / 3.6
  s.meters += travel
  s.z += travel * cos(yaw(s.z))
  if (s.z >= LOOP) {
    s.lap++
    s.z -= LOOP
    for (let v of s.traffic) {
      v.z -= LOOP
    }
  }
  let lateral = (s.x - old) / dt,
    curve = yaw(s.z + 14) - yaw(s.z)
  s.look += (0.017 * lateral - s.look) * min(1, 6 * dt)
  s.roll += (0.19 * curve + 0.006 * lateral - s.roll) * min(1, 4 * dt)
  s.steer += (clamp(1.18 * curve + 0.044 * lateral, -0.182, 0.182) - s.steer) * (1 - exp(10 * -dt))
  s.bob =
    0.59 * sin(1.36 * s.meters) +
    1.05 * sin(0.53 * s.meters) +
    0.2 * sin(7 * s.meters) +
    5 * s.flash * sin(34 * s.time)
  s.flash = max(0, s.flash - 1.48 * dt)
  for (let v of s.traffic) {
    v.z += dt * v.speed * cos(yaw(v.z))
    let d = v.z - s.z
    if (d < 17 && !v.audible) {
      v.audible = !0
      sound.pass(v, s)
    }
    if (d > (v.speed < 0 ? -2 : -v.length) && d < 3 && abs(v.x - 1.78 - s.x) < 2.02 && !v.hit && s.lock <= 0) {
      v.hit = !0
      s.hits++
      s.streak = 0
      s.flash = 1
      s.ownPass = !1
      s.waitMerge = null
      s.v *= 0.37
      s.lane = 0
      s.lock = 1.25
      s.signal = 0
      release()
      sound.bump()
      message('collision', 1.8)
    }
    if (v.speed > 0 && !v.passed && !v.hit && d <= -v.length - 4) {
      v.passed = !0
      s.passes++
      if (human && s.ownPass && !v.assisted) {
        const trip = (s.waitMerge ??= {
          load: -1,
          cargo: 0,
        })
        if (3 === v.type) {
          trip.load = v.load
          trip.cargo |= 1 << v.load
        }
        s.streak++
        personal++
      }
      if (human && s.streak > s.best) {
        s.best = s.streak
        save('best', s.best)
      }
      message(s.lane < 0 ? 'returnRight' : 'pass', 2.1)
    }
  }
  s.traffic = s.traffic.filter((v) => v.z > s.z - 44)
  fill()
  let gear = clamp(floor(1 + 3.08 * Math.sqrt(s.v / 6)), 1, 12)
  if (gear !== s.gear) {
    s.gear = gear
    sound.gear()
  }
  s.rpm +=
    (clamp(
      690 + (s.v / 70) * 440 + ((s.v % 12) * 215) / 12 + 145 * max(0, acc) + (s.v > oldSpeed ? 105 : 0),
      680,
      2200,
    ) -
      s.rpm) *
    (1 - exp(6 * -dt))
  if (s.signal > s.time && s.nextTick <= s.time) {
    sound.tick()
    s.nextTick += 0.41
  }
  weatherStep(s, dt)
  detourStep(s, dt)
}

function resize() {
  const w = max(1, innerWidth),
    h = max(1, innerHeight)
  const visible = (648 * h) / w
  cabCrop = clamp(402 - 0.68 * visible, 0, 158)
  hud.style.top = view.style.top = (-cabCrop * w) / 648 + 'px'
  main.style.width = w + 'px'
  main.style.height = h + 'px'
  H = Math.round(max(1152, (648 * h) / w))
  extra = H - 1152
  res = opening ? 0.78 : clamp((w * devicePixelRatio) / 648, 0.78, 1.6)
  hud.width = Math.round(648 * res)
  hud.height = Math.round(H * res)
  hud.style.height = (H * w) / 648 + 'px'
  view.style.height = ((452 + extra) * w) / 648 + 'px'
  roadResolution(min(res, framed && !human ? 0.8 : 1.6))
}

let pendingFrame,
  roadScale = 1,
  slowFrames = 0,
  fastFrames = 0

function roadResolution(scale) {
  roadScale = scale
  view.width = Math.round(648 * scale)
  view.height = Math.round((452 + extra) * scale)
}

function paint() {
  opening || render(state)
  cockpit(state)
  updateDisplay()
  if (!opening) {
    pendingFrame && gl.deleteSync(pendingFrame)
    pendingFrame = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    gl.flush()
  }
}

let building

function* warmRoad() {
  bindSurface()
  yield
  yield* initRenderer()
}

function drawWhenReady(elapsed) {
  if (opening) {
    if (state.time > 2 && (building || state.time >= warmAfter)) {
      try {
        const start = performance.now()
        building ??= warmRoad()
        if (building.next().done) {
          opening = !1
          building = null
          decals = null
          view.hidden = !1
          const initialScale = roadScale
          resize()
          roadResolution(initialScale)
          cabin()
          paint()
          sharpenRoad()
          return
        }
        performance.now() - start > 70 && roadScale > 0.55 && roadResolution(0.55)
      } catch (error) {
        console.warn(error)
        loseRoad()
        return
      }
    }
    paint()
  } else if (!pendingFrame || gl.clientWaitSync(pendingFrame, 0, 0) !== gl.TIMEOUT_EXPIRED) {
    slowFrames = elapsed > 85 ? slowFrames + 1 : 0
    fastFrames = elapsed < 25 ? fastFrames + 1 : 0
    if (fastFrames >= 45 && roadScale < res) {
      roadResolution(min(res, 1.3 * roadScale))
      fastFrames = 0
    }
    if (slowFrames >= 3 && roadScale > 0.56) {
      roadResolution(max(0.56, 0.78 * roadScale))
      slowFrames = 0
    }
    paint()
  }
}

var rafId = 0,
  inFrame = !1,
  loopReady = !1

function shouldRunLoop() {
  return loopReady && active() && 'go' === state.phase
}

function syncLoop() {
  if (!inFrame) {
    if (shouldRunLoop()) {
      if (!rafId && 'function' === typeof requestAnimationFrame) {
        last = performance.now()
        rafId = requestAnimationFrame(frame)
      }
    } else if (rafId && 'function' === typeof cancelAnimationFrame) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }
}

function frame(now) {
  rafId = 0
  inFrame = !0
  try {
    const elapsed = now - last
    let dt = clamp(elapsed / 1000, 0.001, 0.1)
    last = now
    !roadLost && gl?.isContextLost() && loseRoad()
    if (active() && 'go' === state.phase) {
      human || demo(dt)
      while (dt > 0.02) {
        advance(0.02)
        dt -= 0.02
      }
      dt > 0 && 'go' === state.phase && advance(dt)
      sound.update(state)
      drawWhenReady(elapsed)
    }
  } finally {
    inFrame = !1
    !rafId && shouldRunLoop() && (rafId = requestAnimationFrame(frame))
  }
}

function roadMessage() {
  return gameText.text(gl ? (loaded ? 'lost' : 'loadFailed') : 'unavailable')
}

function loseRoad(event) {
  event?.preventDefault()
  if (!roadLost || !event) {
    roadLost || state.phase
    roadLost = !0
    decals = null
    opening = !1
    building = null
    program = null
    pendingFrame = null
    pendingTap = null
    $('#retry span').textContent = roadMessage()
    view.style.visibility = 'hidden'
    $('#area').classList.add('recovering')
    $('#retry').hidden = !1
    sync()
  }
}

function restoreRoad() {
  try {
    const rebuild = initRenderer()
    while (!rebuild.next().done) {}
    resize()
    cabin()
    paint()
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) {
      throw Error('Road rendering failed')
    }
  } catch (error) {
    gl?.isContextLost() || console.warn(error)
    loseRoad()
    resize()
    return
  }
  const interrupted = roadLost
  roadLost = !1
  slowFrames = fastFrames = 0
  view.hidden = !1
  view.style.visibility = ''
  $('#area').classList.remove('recovering')
  $('#retry').hidden = !0
  if (loaded) {
    interrupted && state.phase
    sync()
  } else {
    startSession()
    loopReady = !0
    syncLoop()
  }
}

function bindSurface() {
  view.addEventListener('webglcontextlost', loseRoad)
  view.addEventListener('webglcontextrestored', restoreRoad)
  gl = roadContext()
  if (!gl) {
    throw Error(gameText.text('unavailable'))
  }
}

function bindRoad() {
  try {
    bindSurface()
  } catch {
    loseRoad()
    return
  }
  restoreRoad()
}

async function loadPicture(k) {
  if (pics[k]?.naturalWidth) {
    return
  }
  const p = new Image()
  p.fetchPriority = 'high'
  p.src = assets[k] || k + '.webp'
  await p.decode()
  pics[k] = p
}

async function start() {
  gameText.listen(() => {
    state.phase && controls()
    roadLost && ($('#retry span').textContent = roadMessage())
  })
  await loadPicture('early')
  unpackDaybreak()
  reset()
  onresize = () => {
    release()
    resize()
    if (!roadLost) {
      cabin()
      paint()
    }
  }
  $('#retry').onclick = () => {
    if (!roadLost) {
      return
    }
    view.removeEventListener('webglcontextlost', loseRoad)
    view.removeEventListener('webglcontextrestored', restoreRoad)
    const next = view.cloneNode(!1)
    view.replaceWith(next)
    view = next
    bindRoad()
  }
  if (framed) {
    opening = !0
    view.hidden = !0
    resize()
    cabin()
    paint()
    startSession()
    loopReady = !0
    syncLoop()
  } else {
    bindRoad()
  }
}

start().catch((e) => {
  tip.innerText = gameText.text('loadFailed')
  console.error(e)
})
