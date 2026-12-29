import { Journey } from './dispatch.mjs'

import { LiteRailway } from './lite.js'

import { SPAN, CROSSING, entryLane, section, pathLane, gate, nextSeed } from './route.mjs'

const $ = (id) => document.getElementById(id)

let world,
  gl,
  RailAudio,
  canvas = document.querySelector('canvas')

const randomRouteSeed = () => Math.floor(0x100000000 * Math.random())

let safe = {},
  seed = randomRouteSeed()

let s,
  idx,
  lane,
  pick,
  changedAt,
  crash,
  history,
  status,
  ctx,
  out,
  scoreAudio,
  forecast = -1,
  clock = 0,
  personal = 0,
  bonus = 0,
  aiWait = 0,
  demoTime = 0,
  grace = 0,
  hint = '',
  hintUntil = 0,
  store = {},
  best = 0,
  audioFailed = !1,
  shared = !1,
  tickets = 0,
  assists = 1,
  slow = 0,
  bells = 1,
  checkpoint = null

let trip,
  round = 0,
  practice = !1

let lessonMs = 0,
  storedMs = 0,
  switched = !1

function saveLesson() {
  if (Math.floor(lessonMs) !== storedMs) {
    storedMs = Math.floor(lessonMs)
    try {
      const value = String(storedMs)
      localStorage.capeLessonMs = value
    } catch {}
  }
}

function beginHumanRun() {
  'play' !== status || document.hidden || trip.begin(idx, s === idx * SPAN, practice)
}

try {
  store = {}
  best = Number(localStorage.capeBest) || 0
  tickets = Number(localStorage.capeTickets) || 0
  const cp = JSON.parse(localStorage.capeStop || 'null')
  cp &&
    Number.isSafeInteger(cp.seed) &&
    Number.isSafeInteger(cp.idx) &&
    cp.idx > 0 &&
    cp.idx % 3 === 0 &&
    Number.isSafeInteger(cp.idx * SPAN) &&
    Number.isFinite(cp.personal) &&
    cp.personal >= 0 &&
    Number.isSafeInteger(cp.bonus) &&
    cp.bonus >= 0 &&
    [cp.assists, cp.bells].every((n) => Number.isInteger(n) && n >= 0 && n <= 2) &&
    (checkpoint = cp)
  const elapsed = localStorage.capeLessonMs
  null == elapsed && checkpoint
    ? (lessonMs = 12e4)
    : Number.isFinite(Number(elapsed)) && (lessonMs = Math.min(12e4, Math.max(0, Number(elapsed))))
  storedMs = Math.floor(lessonMs)
} catch {}

function save() {
  best = Math.max(best, Math.floor(personal))
  try {
    localStorage.capeBest = best
    localStorage.capeTickets = tickets
    localStorage.capeLessonMs = Math.floor(lessonMs)
    storedMs = Math.floor(lessonMs)
  } catch {}
}

function ensureAudio() {
  if (!audioFailed && !document.hidden) {
    try {
      if (!ctx) {
        out = !1
        shared = !!out
        ctx = out?.context || new AudioContext()
        out = out || ctx.destination
      }
      RailAudio && !scoreAudio && (scoreAudio = new RailAudio(ctx, out))
    } catch {
      audioFailed = !0
    }
  }
}

function sound(kind) {
  ensureAudio()
  !document.hidden && scoreAudio && 'running' === ctx.state && scoreAudio.effect(kind)
}

function unlockAudio() {
  ensureAudio()
  !shared && ctx && ctx.resume().catch(() => {})
}

function gateAudio() {
  const audible = !document.hidden
  scoreAudio?.gate(
    audible && ('play' === status || (riding && !held)),
    audible && ('play' === status || 'crash' === status || 'over' === status || (riding && !held)),
  )
}

addEventListener('pointerdown', unlockAudio, {
  passive: !0,
})

addEventListener('keydown', unlockAudio)

addEventListener('pagehide', saveLesson)

document.addEventListener('visibilitychange', () => {
  document.hidden && saveLesson()
  last = performance.now()
  gateAudio()
  syncFrameLoop()
})

let scenic,
  classic,
  rideFailed = !1,
  loadingRide = !1,
  riding = !1,
  held = !1,
  rideTime = 0

const main = document.querySelector('main')

function leaveRide() {
  riding = !1
  held = !1
  main.classList.remove('touring')
  $('travel').hidden = !0
  gateAudio()
}

$('trip').onclick = async () => {
  if (!rideFailed && !loadingRide && gl && ['pause', 'title'].includes(status)) {
    loadingRide = !0
    $('tripText').textContent = '准备发车…'
    try {
      world.wire && $('wire').click()
      rideTime = 0
      riding = !0
      held = !1
      main.classList.add('touring')
      $('travel').hidden = !1
      $('holdText').textContent = '暂停'
      $('leave').focus()
      gateAudio()
    } catch (error) {
      console.warn('海岸环游运行失败', error)
      $('reason').textContent = '环游暂时无法加载，仍可继续行车。'
    } finally {
      loadingRide = !1
      $('tripText').textContent = '海岸环游'
    }
  }
}

$('hold').onclick = () => {
  held = !held
  $('holdText').textContent = held ? '继续' : '暂停'
  gateAudio()
}

$('cut').onclick = () => {
  rideTime = [3.6, 6.8, 10.2, 15.2, 20, 36, 50, 68].find((t) => t > rideTime + 0.001) ?? 0
}

$('leave').onclick = () => {
  leaveRide()
  $('trip').focus()
}

$('style').onclick = async () => {
  if (!gl || riding || loadingRide) {
    return
  }
  const origin = world
  origin.wire && $('wire').click()
  $('style').disabled = !0
  try {
    if (!classic) {
      const { Railway } = await import('./scene.js')
      if (!gl || !['title', 'pause'].includes(status) || riding) {
        return
      }
      classic = new Railway(canvas, gl, scenic.r)
      classic.loadDusk()
    }
    world = origin === scenic ? classic : scenic
    world === scenic && (clock = 'title' === status ? 0 : clock)
    world.resize(safe)
    $('styleText').textContent = world === scenic ? '水彩线路' : '海岸线路'
    dirty = !0
    syncFrameLoop()
  } catch (error) {
    console.warn('线路加载失败', error)
    $('reason').textContent = '切换线路失败，可继续当前线路。'
  } finally {
    $('style').disabled = !1
  }
}

function panel(title, msg, btn) {
  $('style').hidden = !gl || !['title', 'pause'].includes(status)
  $('trip').hidden = rideFailed || !gl || !['title', 'pause'].includes(status)
  $('panel').dataset.state = status
  $('panel').hidden = !1
  $('panel').scrollTop = 0
  $('metres').textContent = Math.floor(s)
  $('weekly').textContent = trip.goalText()
  $('title').textContent = title
  $('reason').textContent = msg
  $('goText').textContent = btn
  $('alternate').hidden = 'over' !== status
  $('wire').hidden = 'pause' !== status || !world?.setWire
  $('resume').hidden = !checkpoint || !['title', 'pause', 'over'].includes(status)
}

$('wire').onclick = () => {
  world.setWire(!world.wire)
  $('wireText').textContent = world.wire ? '查看成片' : '查看线框'
}

function reset() {
  trip?.finish()
  trip = new Journey(++round)
  practice = !1
  switched = !1
  world?.wire && $('wire').click()
  scoreAudio && (scoreAudio.pass = -1)
  assists = 1
  bells = 1
  slow = 0
  s = 0
  idx = 0
  lane = 1
  pick = 1
  changedAt = null
  crash = null
  forecast = -1
  finger = null
  history = [
    {
      s: -100,
      from: 1,
      to: 1,
    },
  ]
  status = 'play'
  bonus = 0
  personal = 0
  hintUntil = 0
  aiWait = demoTime = 0
  grace = 0
  $('panel').hidden = !0
  world?.clear?.()
}

function note(t, duration = 1.4) {
  hint = t
  hintUntil = clock + duration
}

function signal() {
  const q = section(seed, idx)
  const local = s - idx * SPAN
  return {
    q,
    local,
    from: lane,
    to: pick,
    changedAt,
    crash,
    phase: null == changedAt ? gate(q, local) : 'turned',
    warning: 'play' === status && null == changedAt,
  }
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function pulse(dir) {
  const guide = $('guide')
  for (const a of guide.getAnimations?.() || []) {
    a.cancel()
  }
  const flick = $('flick')
  for (const a of flick.getAnimations?.() || []) {
    a.cancel()
  }
  if (!reduced.matches) {
    const move = (x) => 'translateX(' + dir * x + 'px) scaleX(' + dir + ')'
    flick.animate?.(
      [
        {
          transform: move(32),
          opacity: 0.95,
        },
        {
          transform: move(62),
          opacity: 1,
          offset: 0.36,
        },
        {
          transform: move(90),
          opacity: 0,
        },
      ],
      {
        duration: 300,
        easing: 'ease-out',
      },
    )
  }
  const dx = reduced.matches ? 0 : 12 * dir
  guide.animate?.(
    [
      {
        transform: 'translateX(0)',
        borderColor: '#fff',
      },
      {
        transform: 'translateX(' + dx + 'px)',
        offset: 0.28,
      },
      {
        transform: 'translateX(0)',
      },
    ],
    {
      duration: reduced.matches ? 100 : 230,
      easing: 'ease-out',
    },
  )
}

function impact(q, reason, dir) {
  status = 'crash'
  finger = null
  crash = {
    reason,
    dir,
    elapsed: 0,
  }
  const event = 'early' === reason ? 'short' : 'wrong' === reason ? 'wrong' : q.train ? 'collision' : 'blocked'
  trip.finish(event, Math.floor(s / 10) + bonus)
  sound('collision')
}

function steer(dir) {
  if ('play' !== status || document.hidden) {
    return
  }
  const { q, local, phase } = signal()
  if ('missed' === phase) {
    return
  }
  if ('turned' === phase) {
    if (local >= Math.max(q.close, changedAt + CROSSING)) {
      beginHumanRun()
      impact(q, 'early', dir)
    }
    return
  }
  beginHumanRun()
  if ('approach' === phase) {
    return impact(q, 'early', dir)
  }
  if (dir !== q.dir) {
    return impact(q, 'wrong', dir)
  }
  pick = q.exit
  changedAt = local
  history.push({
    s,
    span: CROSSING,
    from: lane,
    to: pick,
  })
  history.length > 5 && history.shift()
  const firstHalf = local < (q.open + q.close) / 2
  switched = !0
  trip.marks?.choose(idx, firstHalf, !0)
  hintUntil = 0
  updateSignal(signal())
  pulse(dir)
  sound('select')
  sound('points')
}

function action(rehearse = !1) {
  world?.wire && $('wire').click()
  if ('crash' !== status) {
    if ('over' === status) {
      rehearse || (seed = nextSeed(seed, randomRouteSeed()))
      reset()
      practice = rehearse
      grace = 0.8
    } else if ('title' === status || 'pause' === status) {
      status = 'play'
      $('panel').hidden = !0
      grace = 0.8
    }
    beginHumanRun()
    sound('start')
  }
}

$('bell').onclick = () => {
  if (!bells || 'play' !== status || forecast === idx + 1 || 'missed' === signal().phase) {
    return
  }
  beginHumanRun()
  bells--
  forecast = idx + 1
  const next = section(seed, forecast)
  note('下一岔 · ' + (next.dir < 0 ? '左滑' : '右滑') + (next.open < 20 ? ' · 紧接' : ' · 等绿区'), 1.65)
  sound('bell')
}

$('resume').onclick = () => {
  if (!checkpoint) {
    return
  }
  const cp = checkpoint
  seed = cp.seed
  reset()
  practice = !0
  idx = cp.idx
  s = idx * SPAN
  lane = pick = entryLane(seed, idx)
  history = [
    {
      s: s - 100,
      from: lane,
      to: lane,
    },
  ]
  personal = cp.personal
  bonus = cp.bonus
  assists = cp.assists
  bells = cp.bells
  grace = 1
  beginHumanRun()
  note('里程站续行 · 本局不计入排行榜', 2.25)
}

$('alternate').onclick = () => action(!0)

$('assist').onclick = () => {
  if ('play' === status && assists && 'missed' !== signal().phase) {
    beginHumanRun()
    assists--
    slow = 2
    sound('slow')
    note('慢行两秒')
  }
}

$('go').onclick = () => action()

const pauseButton = $('pause')

pauseButton.addEventListener('pointerup', (e) => {
  'touch' === e.pointerType &&
    e.isPrimary &&
    document.elementFromPoint(e.clientX, e.clientY) === pauseButton &&
    pauseButton.click()
})

pauseButton.onclick = () => {
  if ('play' === status) {
    saveLesson()
    status = 'pause'
    finger = null
    panel('暂停行车', '车头进入绿区再滑。抢滑会翻车，错过会撞车。预告铃提示下一岔，慢行令减速两秒。', '继续行车')
  }
}

let finger = null

addEventListener('pointerdown', (e) => {
  if (e.target === canvas && 'play' === status && e.isPrimary && 0 === e.button) {
    finger = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      t: e.timeStamp,
    }
    'mouse' === e.pointerType && e.isTrusted && e.target.setPointerCapture(e.pointerId)
  }
})

function swipe(e) {
  if (!finger || finger.id !== e.pointerId) {
    return
  }
  const dx = e.clientX - finger.x,
    x = Math.abs(dx),
    y = Math.abs(e.clientY - finger.y)
  const threshold = e.timeStamp - finger.t <= 150 ? 9 : 13
  if (y >= 14 && y > 1.25 * x) {
    finger = null
  } else if (!(x < threshold || x < 1.2 * y)) {
    finger = null
    steer(Math.sign(dx))
  }
}

let lastWhistle = -1

function checkSignal() {
  if (document.hidden || 'play' !== status || clock - lastWhistle < 0.64) {
    return
  }
  lastWhistle = clock
  const { q, to, phase } = signal()
  if ('missed' !== phase) {
    beginHumanRun()
    sound('whistle')
    note(to + 1 + ' 号线 · ' + (q.blocked === to ? (q.train ? '来车' : '断轨') : '畅通'), 0.76)
  }
}

addEventListener('pointermove', swipe)

addEventListener('pointerup', (e) => {
  swipe(e)
  finger?.id !== e.pointerId || e.timeStamp - finger.t >= 340 || checkSignal()
})

for (const ev of ['pointercancel', 'pointerup', 'lostpointercapture']) {
  addEventListener(ev, (e) => {
    finger?.id === e.pointerId && (finger = null)
  })
}

addEventListener('blur', () => (finger = null))

document.addEventListener('visibilitychange', () => (finger = null))

addEventListener('keydown', (e) => {
  if (riding) {
    if (e.repeat) {
      return
    }
    'Escape' === e.key && $('leave').click()
    if (' ' === e.key) {
      e.preventDefault()
      $('hold').click()
    }
    'ArrowRight' === e.key && $('cut').click()
  } else if (!e.repeat) {
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key)) {
      e.preventDefault()
      steer(['ArrowLeft', 'a'].includes(e.key) ? -1 : 1)
    } else if (' ' === e.key) {
      e.preventDefault()
      'play' === status ? $('pause').click() : action()
    }
  }
})

function fail(q) {
  status = 'over'
  const score = Math.floor(s / 10) + bonus
  const direction = q.dir < 0 ? '左' : '右'
  const nextStop = 3 * (Math.floor(idx / 3) + 1) * SPAN
  const lap = 8 * (Math.floor(idx / 8) + 1) * SPAN
  const target = lap <= nextStop ? '完成第 ' + lap / (8 * SPAN) + ' 圈' : '到达下一里程站'
  const left = Math.min(lap, nextStop) - Math.floor(s)
  const previous = Math.max(lap - 8 * SPAN, nextStop - 3 * SPAN)
  const fraction = (s - previous) / (Math.min(lap, nextStop) - previous)
  $('progress').style.width = Math.min(100, Math.max(0, 100 * fraction)) + '%'
  $('target').textContent = '再行驶 ' + left + ' 米' + target
  $('credit').textContent = practice ? '练习 · 免榜' : '全程'
  $('score').textContent = score + ' 分'
  $('mine').textContent = Math.floor(personal) + ' 分'
  $('best').textContent = Math.max(best, Math.floor(personal)) + ' 分'
  $('tickets').textContent = tickets + ' 张'
  $('explain').querySelector('svg').style.transform = 'rotate(' + (q.dir < 0 ? 0 : 180) + 'deg)'
  const early = 'early' === crash.reason
  const missed = 'miss' === crash.reason
  panel(
    missed ? '错过变轨点' : early ? '抢滑脱轨' : '反向脱轨',
    missed
      ? (q.train ? '与来车相撞' : '撞上路障') + '，绿区内要向' + direction + '滑。'
      : early
        ? '滑早了，等车头进入绿区再滑。'
        : '方向滑反了，这里应向' + direction + '滑。',
    '再次发车',
  )
  save()
  aiWait = 0
}

function tick(dt) {
  clock += dt
  if ('crash' === status) {
    crash.elapsed += dt
    crash.elapsed >= 0.8 && fail(section(seed, idx))
    return
  }
  if ('play' !== status) {
    return
  }
  const q = section(seed, idx),
    p = s - idx * SPAN
  const speed = Math.min(54, 33 + 1.15 * idx)
  const collisionAt = idx * SPAN + q.barrier - 5
  const missed = null == changedAt && p >= q.close
  const tutorial = 0 === idx && null == changedAt
  const cruise = tutorial ? 10 : null != changedAt && p > changedAt + CROSSING ? 1.32 * speed : speed
  const ds = Math.min(
    missed ? collisionAt - s : 1 / 0,
    dt * (missed ? speed : cruise * (slow > 0 ? 0.55 : grace > 0 && !tutorial ? 0.45 : 1)),
  )
  slow > 0 && trip.marks?.slow(idx)
  grace -= dt
  slow -= dt
  world === scenic && idx % 8 === 0 && p < 89 && p + ds >= 89 && sound('crossing')
  s += ds
  personal += ds / 10
  const local = s - idx * SPAN
  if (null == changedAt) {
    if (p < q.open && local >= q.open) {
      hintUntil = 0
      sound('green')
    }
    if (p < q.close && local >= q.close) {
      hintUntil = 0
      finger = null
      sound('cancel')
    }
    if (s >= collisionAt) {
      impact(q, 'miss', -q.dir)
      return
    }
  }
  if (local >= SPAN) {
    bonus += 50
    personal += 50
    trip.pass(idx, q.train)
    lane = pick
    changedAt = null
    idx++
    world === scenic && idx % 8 === 0 && note('驶回海岸 · 第 ' + (idx / 8 + 1) + ' 圈')
    if (idx % 3 === 0) {
      idx % 6 === 0 ? (bells = Math.min(2, bells + 1)) : (assists = Math.min(2, assists + 1))
      tickets++
      checkpoint = {
        seed,
        idx,
        lane,
        pick,
        personal,
        bonus,
        assists,
        bells,
      }
      try {
        const serialized = JSON.stringify(checkpoint)
        localStorage.capeStop = serialized
      } catch {}
      save()
      note('里程站 · 车票 +1')
      sound('station')
    }
    trip.goalReached && note(trip.goalText(), 2.25)
  }
}

function applySafe(v) {
  finger = null
  safe = v || {}
  for (const [k, key] of [
    ['l', 'left'],
    ['t', 'top'],
    ['r', 'right'],
    ['b', 'bottom'],
  ]) {
    document.documentElement.style.setProperty('--' + k, (safe[key] || 0) + 'px')
  }
  world?.resize(safe)
  dirty = !0
  syncFrameLoop()
}

addEventListener('resize', () => applySafe(safe))

let last = performance.now(),
  heart = 0,
  dirty = !0,
  started = !1,
  rafId = 0

function syncFrameLoop() {
  const active = started && (!document.hidden || dirty)
  if (active && !rafId) {
    last = performance.now()
    rafId = requestAnimationFrame(frame)
  } else if (!active && rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function updateItemControls() {
  $('bellCount').textContent !== '预告 ' + bells && ($('bellCount').textContent = '预告 ' + bells)
  $('assistCount').textContent !== '慢行 ' + assists && ($('assistCount').textContent = '慢行 ' + assists)
  const unavailable = 'missed' === signal().phase
  $('bell').disabled = unavailable || !bells || forecast === idx + 1
  $('assist').disabled = unavailable || !assists
}

function updateSignal({ q, local, phase }) {
  const guide = $('guide')
  const open = 'open' === phase
  const waiting = 'approach' === phase
  const side = q.dir < 0 ? '左' : '右'
  const label = waiting
    ? '等绿区 · ' + Math.ceil(q.open - local) + ' m'
    : open
      ? '现在' + side + '滑'
      : 'missed' === phase
        ? '错过道岔 · 已失控'
        : local - changedAt < CROSSING
          ? '正在向' + side + '换轨'
          : '已换轨 · 等下一段'
  guide.dataset.state !== phase && (guide.dataset.state = phase)
  if ($('order').textContent !== label) {
    $('order').textContent = label
    $('direction').style.transform = 'rotate(' + 90 * q.dir + 'deg)'
    $('direction').style.display = open ? '' : 'none'
  }
  const teach = !switched && lessonMs < 12e4 && (waiting || open)
  $('lesson').hidden === teach && ($('lesson').hidden = !teach)
  if (teach) {
    const tip = waiting ? '车头进绿区再滑 · 抢滑会脱轨' : '向' + side + '滑动屏幕换轨'
    $('lesson').textContent !== tip && ($('lesson').textContent = tip)
  }
  main.classList.toggle('teaching', teach && open)
  main.classList.toggle('green', open)
  main.classList.toggle('right', open && q.dir > 0)
  const fraction = waiting
    ? local / q.open
    : open
      ? (q.close - local) / (q.close - q.open)
      : 'turned' === phase
        ? 1
        : 0
  $('remaining').style.transform = 'scaleX(' + fraction + ')'
  $('notice').hidden = clock >= hintUntil
  clock < hintUntil && $('notice').textContent !== hint && ($('notice').textContent = hint)
}

function draw() {
  const title = 'title' === status && !rideFailed && !!scenic && world === scenic
  main.classList.toggle('depart', title)
  main.classList.toggle('menu', 'play' !== status && 'crash' !== status)
  'play' !== status && main.classList.remove('green', 'teaching', 'right')
  main.classList.toggle('demo', !1)
  if (riding || title) {
    try {
      scenic.ride(riding ? rideTime : reduced.matches ? 1.73 : clock % 78, reduced.matches)
      return
    } catch (error) {
      leaveRide()
      rideFailed = !0
      main.classList.remove('depart')
      $('trip').hidden = !0
      console.warn('海岸环游运行失败', error)
      $('reason').textContent = '当前设备无法显示环游，仍可继续行车。'
    }
  }
  const q = section(seed, idx)
  updateItemControls()
  const region =
    world === scenic
      ? ['海岸道口', '临海站', '离岸大桥', '蓝湾', '椰林环礁', '水上村', '西岬', '归岸'][idx % 8]
      : ['水晶浅湾', '蜜桃灯港', '月光之城'][q.theme]
  $('area').textContent !== region && ($('area').textContent = region)
  const distance = Math.floor(s) + ' m'
  $('km').textContent !== distance && ($('km').textContent = distance)
  const order = signal()
  $('guide').hidden = 'play' !== status
  'play' === status ? updateSignal(order) : ($('notice').hidden = !0)
  const laneAt = (d) => pathLane(history, d)
  try {
    world.render(
      seed,
      s,
      laneAt,
      order,
      clock,
      'title' === status || 'pause' === status ? 'side' : 'drive',
      !reduced.matches && 'play' === status,
    )
  } catch (error) {
    if (!gl) {
      throw error
    }
    console.warn('海上列车 · 3D 绘制失败', error)
    useLite()
    world.render(seed, s, laneAt, order, clock)
  }
}

function frame(now) {
  rafId = 0
  const elapsed = Math.max(0, (now - last) / 1000)
  const dt = Math.min(0.12, elapsed)
  last = now
  if (document.hidden) {
    if (dirty) {
      draw()
      dirty = !1
    }
  } else {
    if ('play' === status && !riding && lessonMs < 12e4) {
      lessonMs = Math.min(12e4, lessonMs + 1000 * elapsed)
      ;(12e4 === lessonMs || lessonMs - storedMs >= 15000) && saveLesson()
    }
    if (riding && !held) {
      const next = (rideTime + dt) % 78
      ensureAudio()
      'running' === ctx?.state && scoreAudio?.excursion(rideTime, next)
      rideTime = next
    }
    ;('play' === status || riding || 'title' === status) && world.adapt?.(elapsed)
    for (let left = dt; left > 0.00001; left -= 1 / 60) {
      tick(Math.min(left, 1 / 60))
    }
    'play' === status && ensureAudio()
    gateAudio()
    if ('play' === status && scoreAudio) {
      const sec = section(seed, idx),
        local = s - idx * SPAN
      scoreAudio.update(s, sec, sec.station && local >= 68 && local < 140)
    }
    draw()
    now - heart > 740 && (heart = now)
    rafId = requestAnimationFrame(frame)
  }
}

async function createWorld() {
  const deadline = performance.now() + 4200
  if (performance.now() >= deadline) {
    return
  }
  let timer
  try {
    gl = canvas.getContext('webgl2', {
      antialias: !0,
      powerPreference: 'high-performance',
    })
    if (!gl) {
      return
    }
    const scene = await Promise.race([
      import('./loop.js'),
      new Promise((resolve) => {
        timer = setTimeout(resolve, deadline - performance.now())
      }),
    ])
    if (!scene || performance.now() >= deadline || gl.isContextLost()) {
      return
    }
    const railway = new scene.Ring(canvas, gl)
    await railway.warm()
    if (gl.isContextLost()) {
      return
    }
    scenic = railway
    railway.resize(safe)
    world = railway
    canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        if (event.target === canvas) {
          useLite()
          draw()
        }
      },
      {
        once: !0,
      },
    )
  } catch (error) {
    console.warn('海上列车 · 3D 场景加载失败', error)
  } finally {
    clearTimeout(timer)
  }
}

function useLite() {
  riding && leaveRide()
  scenic = classic = null
  $('style').hidden = !0
  $('trip').hidden = !0
  if (gl) {
    world && (grace = Math.max(grace, 1.4))
    const replacement = canvas.cloneNode(!1)
    canvas.replaceWith(replacement)
    canvas = replacement
    gl.isContextLost() || gl.getExtension('WEBGL_lose_context')?.loseContext()
    gl = null
  }
  world = new LiteRailway(canvas)
  world.resize(safe)
  $('viewMode').textContent = '轻 量 模 式'
  $('wire').hidden = !0
}

!(async function start() {
  reset()
  applySafe({})
  import('./audio.js')
    .then((audio) => {
      RailAudio = audio.RailAudio
    })
    .catch(() => {
      audioFailed = !0
      console.warn('海上列车 · 音频模块暂不可用')
    })
  await createWorld()
  world || useLite()
  status = 'title'
  panel(
    '海上列车',
    lessonMs < 12e4 ? '车头进入绿区时按箭头滑动，抢滑会脱轨。' : '沿海岸环线出发，挑战个人最佳。',
    '发车',
  )
  draw()
  dirty = !1
  started = !0
  last = performance.now()
  setTimeout(() => world.loadDusk?.(), 0)
  syncFrameLoop()
})()
