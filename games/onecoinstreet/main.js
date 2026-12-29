import { line, bind, friendLabel, listen as listenLanguage } from './language.js'

import { arcade } from './arcade.js'

import { pointKey } from './pulse.js'

import { songs, hints } from './levels.js'

import { angle, newRun, opened, available, aim, launch, gate, tap, step, awards } from './physics.js'

import { fit, point, draw } from './scene.js'

import * as host from './session.js'

const $ = (id) => document.getElementById(id),
  panel = $('panel'),
  save = host.archive

const ui = {
  time: 0,
  fx: null,
  fxTime: 0,
  drag: null,
  demo: !1,
  ghost: null,
  aimAngle: null,
}

let s,
  index = 0,
  safe = {},
  last = 0,
  started = !1,
  entry = 'fresh'

let resumeSlot = save.checkpoint

let overlay = '',
  elapsed = 0,
  hold = 0,
  notice = '',
  noticeTime = 0,
  pending = !1,
  kb = -1

const reasons = {
  miss: '飞出街道了',
  collision: '撞到了黑黄路障',
  blocked: '星星还没亮齐',
  short: '还差一拍',
  wrong: '叫醒的顺序不对',
}

const ended = () => ['won', 'lost'].includes(s.status)

const bestAt = (i) => save.stubs[i]?.score || 0

const canOpen = (i) => (i < 8 ? i <= save.max : !!bestAt(songs[i].level))

const pulse = () => !!s?.level.arcade

const play = arcade({
  ui,
  put,
  label,
  button,
  row,
  show,
  close,
  state: function state(type = 'state') {},
  get: () => ({
    started,
    entry,
    overlay,
  }),
  start: () => {
    started = !0
  },
  finish: () => {},
  classic: () => {
    reset(save.max)
    menu()
  },
  changed: (next, source) => {
    started && ended()
    cancel()
    s = next
    started = pending = !1
    entry = source
    elapsed = 0
    last = 0
    close(!1)
    layout()
  },
})

function cancel() {
  ui.drag = null
  ui.aim = null
  ui.aimAngle = null
  kb = -1
}

function layout() {
  cancel()
  fit(s.level, safe)
  paint()
}

function noticeFor(t, sec = 1.45) {
  notice = t
  noticeTime = sec
}

function put(id, t) {
  'friend' !== id && (t = line(t))
  $(id).textContent !== t && ($(id).textContent = t)
}

function guide() {
  return ended()
    ? 'won' === s.status
      ? '一币到站！'
      : '再来一次'
    : gate(s)
      ? gate(s).tap
        ? '接住了！'
        : '现在点！或让它穿过'
      : noticeTime > 0
        ? notice
        : s.flight
          ? s.flight.gates.some((g) => s.lamps.includes(g.key))
            ? '白圈合拢时点屏幕'
            : '飞行中…'
          : ui.drag
            ? ui.drag.length
              ? '松手发射 · 收回取消'
              : '往反方向拉'
            : 0 === index
              ? 'S' === s.at
                ? '点红拳，或向下拉开'
                : '再点上方飞碟'
              : 1 === index
                ? '先向上发，进白圈再点'
                : 2 === index && 'D' === s.at
                  ? '向左投，只点最远那台'
                  : s.level.goal
                    ? s.level.goal
                    : 7 === index && opened(s)
                      ? '向下发射，末发至少拐三次'
                      : opened(s)
                        ? '送进飞碟 · 点亮机可拐弯'
                        : '先投带星的机台'
}

function paint() {
  if (pulse()) {
    play.hud()
    syncFriend()
    draw(s, ui)
  } else {
    put('sign', String(index + 1).padStart(2, '0') + '  ' + s.level.title)
    put('tickets', '票 × ' + s.left)
    put('tip', guide())
    syncFriend()
    draw(s, ui)
  }
}

function syncFriend() {
  $('friend').hidden = !0
  put('friend', '')
}

function checkpoint() {
  if (pulse()) {
    play.store()
  } else if (!(ui.demo || !started || ended() || ('takeover' === entry && resumeSlot))) {
    save.checkpoint = {
      index,
      at: s.at,
      caught: s.caught,
      left: s.left + (s.flight ? 1 : 0),
      misses: s.misses,
      peak: s.peak,
    }
    host.persist()
  }
}

function reset(n, restore = null) {
  started && ended()
  cancel()
  ui.replay = null
  index = n
  s = newRun(songs[n])
  entry = 'fresh'
  started = !1
  pending = !1
  ui.fx = ui.ghost = null
  elapsed = hold = noticeTime = 0
  last = 0
  if (
    restore &&
    Object.hasOwn(s.level.ports, restore.at) &&
    'string' === typeof restore.caught &&
    restore.left >= 1 &&
    restore.left <= s.left &&
    Number.isInteger(restore.left)
  ) {
    s.at = restore.at
    s.caught = restore.caught
    s.lamps += s.caught
    s.left = restore.left
    s.spent = s.level.tickets - s.left
    s.misses = restore.misses
    s.peak = restore.peak
    entry = 'restore'
    noticeFor('已续玩 · 本局不计榜', 2.2)
  }
  if (!ui.demo && !restore && !resumeSlot) {
    save.checkpoint = null
    host.persist()
  }
  restore && (resumeSlot = null)
  close(!1)
  layout()
}

function begin() {
  started || ui.demo || (started = !0)
}

function throwAt(a) {
  if (!overlay && 'ready' === s.status) {
    begin()
    cancel()
    ui.fx = null
    noticeTime = 0
    hold = 0
    launch(s, a)
    checkpoint()
    host.sound(245)
    paint()
  }
}

function recordWin() {
  const prior = save.stubs[index] || {},
    beats = s.beats.map(([k, t]) => [k, t - s.beats[0][1]])
  const stub = {
    score: Math.max(s.score, prior.score || 0),
    peak: Math.max(prior.peak || 0, s.peak),
    min: Math.min(prior.min || 99, s.spent),
    full: prior.full || s.caught.includes('D'),
    beats: beats.length >= (prior.beats?.length || 0) ? beats : prior.beats || [],
    track: beats.length >= (prior.beats?.length || 0) ? s.track : prior.track,
  }
  save.stubs[index] = stub
  index < 8 && (save.max = Math.max(save.max, Math.min(index + 1, 7)))
  'fresh' === entry && (save.best = Math.max(s.score, save.best))
}

function settle(reason) {
  if (ui.demo) {
    return
  }
  if (!started) {
    reset(index)
    return
  }
  resumeSlot?.index === index && 'won' === s.status && (resumeSlot = null)
  const won = 'won' === s.status
  if (won) {
    recordWin()
    awards(s, null)
    for (const [i, n] of [523, 659, 784, 1047].entries()) {
      host.sound(n, 0.085 * i)
    }
    if (s.caught.includes('D')) {
      for (let i = 0; i < 3; i++) {
        host.sound('D', 0.15 * i)
      }
    }
  } else {
    host.sound(92)
  }
  save.checkpoint = resumeSlot
  host.persist()
  pending = !0
  hold = 0
}

function effect(e) {
  if ('pass' !== e.type) {
    ui.fx = e
    ui.fxTime = hold = 0
    if ('turn' === e.type || 'catch' === e.type) {
      host.sound(e.key)
      ui.demo
    }
    if ('miss' === e.type) {
      host.sound(105)
      noticeFor(reasons[e.reason] + ' · 重瞄')
    }
    ended() ? settle(e.reason) : 'ready' === s.status && checkpoint()
  }
}

function update(dt) {
  ui.time += dt
  elapsed += dt
  hold += dt
  ui.fxTime += dt
  noticeTime -= dt
  if (pulse()) {
    play.update(dt)
  } else {
    if (ui.demo) {
      if (elapsed >= 5.8 || (ended() && hold > 0.63)) {
        reset(0)
        return
      }
      const [x, y] = s.level.ports[s.at]
      ui.ghost =
        s.flight || ended()
          ? null
          : {
              x: x + 8,
              y: y + Math.min(45, 34 * hold),
            }
      'ready' === s.status && hold > 1.1 && throwAt(-Math.PI / 2)
    }
    if (s.flight) {
      const e = step(s, dt)
      e && effect(e)
    }
    if (pending && hold > ('won' === s.status ? 0.65 : 0.28)) {
      pending = !1
      result()
    }
  }
}

function button(t, fn, cls = '', locked = !1) {
  const b = document.createElement('button')
  bind(b, t)
  b.className = cls
  b.disabled = locked
  b.onclick = () => {
    if (!ui.demo) {
      activity()
      fn()
    }
  }
  return b
}

function row(...els) {
  const r = document.createElement('div')
  r.className = 'strip'
  r.append(...els)
  panel.append(r)
}

function label(t, el = 'p', cls = '') {
  const a = document.createElement(el)
  a.className = cls
  bind(a, t)
  panel.append(a)
}

function show(kind, name) {
  overlay || ended()
  overlay = kind
  $('shade').dataset.kind = kind
  syncFriend()
  cancel()
  $('shade').hidden = !1
  for (const id of ['menu', 'help', 'retry']) {
    $(id).disabled = !0
  }
  panel.replaceChildren()
  label(
    pulse()
      ? 'HEART BEAT   /   ' + String(s.stage).padStart(2, '0')
      : 'ONE COIN  /  STREET   •   ' + String(index + 1).padStart(2, '0'),
    'div',
    'label',
  )
  label(name, 'h2')
  panel.scrollTop = 0
  queueMicrotask(() => {
    if (overlay !== kind) {
      return
    }
    const split =
      'result' === kind
        ? panel.querySelector(':scope > .strip')
        : 'hub' === kind || 'menu' === kind
          ? panel.querySelector(':scope > h4')
          : null
    if (split) {
      const info = document.createElement('div'),
        actions = document.createElement('div')
      info.className = 'summary'
      actions.className = 'options'
      while (panel.firstChild !== split) {
        info.append(panel.firstChild)
      }
      while (panel.firstChild) {
        actions.append(panel.firstChild)
      }
      ;('hub' !== kind && 'menu' !== kind) || !host.hasBoard() || info.append(actions.lastElementChild)
      panel.append(info, actions)
    }
    panel.querySelector('button:not(:disabled)')?.focus({
      preventScroll: !0,
    })
  })
}

function close(resume = !0) {
  resume && overlay && ended()
  document.activeElement instanceof HTMLElement && document.activeElement.blur()
  overlay = ''
  $('shade').hidden = !0
  last = 0
  for (const id of ['menu', 'help', 'retry']) {
    $(id).disabled = !1
  }
  resume && paint()
}

function listen(i) {
  const stub = save.stubs[i],
    notes = stub?.beats || []
  if (save.mute) {
    save.mute = !1
    host.persist()
    host.volume()
  }
  if (!notes.length) {
    host.sound(440)
    host.sound(660, 0.19)
  }
  for (const [k, t] of notes) {
    host.sound(k, t)
  }
  if (stub?.full) {
    for (let i = 0; i < 3; i++) {
      host.sound('D', 0.26 * i)
    }
  }
  host.sound('T', (notes.at(-1)?.[1] || 0.4) + 0.36)
}

function result() {
  const won = 'won' === s.status
  show('result', won ? (7 === index ? '全街，起立！' : index > 7 ? '返场成功！' : '接力到站！') : '再投一枚')
  if (won) {
    drawStub(index)
    label(s.score + ' 分', 'div', 'points')
    label(s.spent + ' 发  /  单发最多 ' + s.peak + ' 拐  /  最佳 ' + bestAt(index))
    'restore' === entry && label('读档续玩 · 不计榜与成就')
    'takeover' === entry && label('演示接手 · 不计成就')
    3 === index && label(s.caught.includes('D') ? '鼓手也赶上了，乐队到齐！' : '少一段鼓声？试试让币穿过篮筐。')
    7 === index && label('八关落幕！唱片柜还有四张返场谱。')
    row(
      button(index < 7 ? '下一街' : '唱片柜', () => (index < 7 ? reset(index + 1) : menu()), 'main'),
      button('再打一次', () => reset(index)),
    )
    row(
      button('听票根', () => listen(index)),
      button('选关', menu),
    )
  } else {
    const e = ui.fx
    label('catch' === e?.type ? '票用完了，币停在了机台里。' : reasons[e?.reason] || '票用完了')
    label(hints[index])
    row(
      button('再来一次', () => reset(index), 'main'),
      button('选关', menu),
    )
  }
}

function menu() {
  if (pulse()) {
    play.hub()
    return
  }
  show('menu', '经典街 · 唱片柜')
  row(button('回心跳巡游', () => play.reset(), 'push'))
  row(
    button(ended() ? '看票根' : '继续', () => (ended() ? result() : close()), 'main'),
    button(save.mute ? '开声音' : '静音', () => {
      save.mute = !save.mute
      host.persist()
      host.volume()
      menu()
    }),
    button('玩法', help),
  )
  const cp = resumeSlot
  cp &&
    canOpen(cp.index) &&
    songs[cp.index] &&
    row(button('续玩第 ' + (cp.index + 1) + ' 街', () => reset(cp.index, cp), 'push'))
  label('开街  /  ' + Object.keys(save.stubs).filter((i) => +i < 8).length + '  ·  8', 'h4')
  const grid = document.createElement('div')
  grid.className = 'grid'
  for (let i = 0; i < 8; i++) {
    const b = button(
      canOpen(i) ? String(i + 1) : '—',
      () => card(i),
      bestAt(i) ? 'done cleared' : '',
      !canOpen(i),
    )
    grid.append(b)
  }
  panel.append(grid)
  label('返场谱  /  每周轮播 · 旧谱可补', 'h4')
  const week = Math.floor((Date.now() - Date.UTC(2026, 11, 14)) / 604800000)
  for (let i = 8; i < 12; i += 2) {
    row(
      ...[i, i + 1].map((j) =>
        button(
          songs[j].title,
          () => card(j),
          bestAt(j) ? 'done cleared' : ((week % 4) + 4) % 4 === j - 8 ? 'weekly' : '',
          !canOpen(j),
        ),
      ),
    )
  }
  label('通关 4、7、8 街解锁对应返场谱')
}

function drawStub(i, previous) {
  const b = save.stubs[i]
  if (!b?.track?.length) {
    return
  }
  const ribbon = previous || document.createElement('canvas')
  ribbon.dataset.stage = i
  ribbon.width = 540
  ribbon.height = 122
  ribbon.style.cssText = 'position:static;width:100%;height:auto;pointer-events:none;display:block'
  const ctx = ribbon.getContext('2d')
  ctx.fillStyle = '#f6be54'
  ctx.fillRect(0, 0, 540, 122)
  ctx.fillStyle = '#fff3d8'
  for (let x = 0; x <= 540; x += 18) {
    for (const y of [0, 122]) {
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, 2 * Math.PI)
      ctx.fill()
    }
  }
  ctx.strokeStyle = '#211a21'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (const [x, y] of b.track) {
    ctx.lineTo(10 + 0.31 * x, 7 + 0.17 * y)
  }
  ctx.stroke()
  for (const [x, y] of b.track) {
    ctx.beginPath()
    ctx.arc(10 + 0.31 * x, 7 + 0.17 * y, 6, 0, 2 * Math.PI)
    ctx.fill()
    ctx.stroke()
  }
  ctx.fillStyle = '#211a21'
  ctx.font = '900 20px sans-serif'
  ctx.fillText('ONE COIN    /    TAKE ' + String(i + 1).padStart(2, '0'), 157, 36)
  const seq = b.beats?.length ? b.beats : [['S', 0]]
  for (let n = 0; n < seq.length; n++) {
    const [key, t] = seq[n],
      x = 179 + (240 * (t + 0.2 * n)) / Math.max(1, seq.at(-1)[1] + 0.2 * (seq.length - 1))
    ctx.beginPath()
    ctx.arc(x, 78, 20, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = '#fff3d8'
    ctx.fillText(
      line(
        {
          F: '拳',
          A: '音',
          B: '篮',
          G: '弹',
          C: '碟',
          E: '鼓',
          D: '鼓',
          S: '直',
        }[key],
      ),
      x - 12,
      85,
      25,
    )
    ctx.fillStyle = '#211a21'
  }
  for (let n = 0; n < 12; n++) {
    ctx.fillRect(455 + 5 * n, 52, 1 + (n % 4), 51)
  }
  previous || panel.append(ribbon)
}

function card(i) {
  show('card', songs[i].title)
  const b = save.stubs[i]
  label(songs[i].goal || '点亮星标机台，最后投进飞碟。')
  if (b) {
    drawStub(i)
    label('最高 ' + b.score + ' 分 · 最少 ' + b.min + ' 发 · 最多 ' + b.peak + ' 拐')
    3 === i && label(b.full ? '鼓手已归队' : '尚未录到鼓手')
    row(button('听录音', () => listen(i)))
  }
  row(
    button('开打', () => reset(i), 'main'),
    button('返回', menu),
  )
}

function help() {
  if (pulse()) {
    play.help()
  } else {
    started || (s.hinted = !0)
    show('help', '心动时刻 · 经典街')
    label('点机台直投，或在空处向反方向拖动，松手发射。每次发射撕一张票。')
    label('先投带星的黑缝。亮机不点就穿过，币进白圈时点屏幕，按箭头打走。避开黑黄挡板。')
    label('电脑用左右键选目标，空格发射或拐弯。R 重开，P 暂停。')
    label(s.level.title, 'h4')
    label(hints[index])
    row(
      button(ended() ? '返回' : '继续', () => (ended() ? result() : close()), 'main'),
      button('重新开始', () => reset(index)),
    )
  }
}

function activity() {
  host.wake()
}

function direct(x, y) {
  const [a, b] = s.level.ports[s.at]
  let to = null,
    dist = 59
  for (const k of available(s)) {
    const p = s.level.ports[k],
      d = Math.hypot(p[0] - x, p[1] - y)
    if (d < dist) {
      to = p
      dist = d
    }
  }
  !to && Math.hypot(x - a, y - b) < 52 && (to = [a, b - 90])
  to || 0 !== index || (to = [a, b - 90])
  to ? throwAt(angle([a, b], to)) : noticeFor('点机台，或反方向拖动')
}

function clickAir() {
  tap(s) ? begin() : gate(s) || noticeFor('等白圈合拢再点', 0.38)
}

function allowed() {
  return !ui.demo && !overlay && !ended()
}

const canvas = $('game')

canvas.addEventListener('pointerdown', (e) => {
  if (!allowed() || !e.isPrimary || 0 !== e.button) {
    return
  }
  activity()
  if (pulse() && ('ready' !== s.status || ui.replay)) {
    play.input(...point(e.clientX, e.clientY))
    return
  }
  if (s.flight) {
    clickAir()
    return
  }
  canvas.setPointerCapture(e.pointerId)
  const [x, y] = point(e.clientX, e.clientY)
  cancel()
  ui.drag = {
    id: e.pointerId,
    x,
    y,
    length: 0,
  }
  paint()
})

function drag(e) {
  const d = ui.drag
  if (!d || e.pointerId !== d.id) {
    return
  }
  const [x, y] = point(e.clientX, e.clientY),
    dx = d.x - x,
    dy = d.y - y
  const distance = Math.hypot(dx, dy)
  d.length = distance >= 12 ? Math.min(26, 0.4 * distance) : 0
  if (pulse()) {
    ui.aim = d.length
      ? Object.keys(s.ports).reduce((best, key) => {
          const dot = (k) => {
            const [a, b] = s.ports[k],
              x = a - s.x,
              y = b - s.y
            return (dx * x + dy * y) / Math.hypot(x, y)
          }
          return dot(key) > dot(best) ? key : best
        })
      : pointKey(s, d.x, d.y)
    d.key = ui.aim
    d.length && (d.moved = !0)
    paint()
  } else {
    if (d.length) {
      const next = aim(s, Math.atan2(dy, dx), d.key)
      ui.aimAngle = next.a
      d.key = next.key
      d.moved = !0
    } else {
      ui.aimAngle = null
    }
    paint()
  }
}

canvas.addEventListener('pointermove', drag)

canvas.addEventListener('pointerup', (e) => {
  if (!allowed() || e.pointerId !== ui.drag?.id) {
    return
  }
  drag(e)
  const d = ui.drag,
    a = ui.aimAngle
  cancel()
  pulse()
    ? (d.moved && !d.length) || play.input(d.x, d.y, d.key)
    : null !== a
      ? throwAt(a)
      : d.moved || direct(d.x, d.y)
})

for (const name of ['pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(name, (e) => {
    ui.drag?.id === e.pointerId && cancel()
  })
}

function control(fn) {
  return () => {
    if (allowed()) {
      activity()
      fn()
    }
  }
}

$('menu').onclick = control(menu)

$('help').onclick = control(help)

function restart() {
  pulse() ? play.retry() : reset(index)
}

$('retry').onclick = control(restart)

addEventListener('keydown', (e) => {
  if (!(e.repeat || e.altKey || e.ctrlKey || e.metaKey) && !ui.demo) {
    if (overlay) {
      'choice' === overlay || ('Escape' !== e.key && 'KeyP' !== e.code) || ended() || close()
      'KeyR' === e.code && restart()
    } else if (!ended()) {
      if ('KeyR' !== e.code) {
        if ('KeyP' !== e.code && 'Escape' !== e.key) {
          if ('BUTTON' !== e.target.tagName || !['Space', 'Enter'].includes(e.code)) {
            if (pulse()) {
              if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                const keys = Object.keys(s.ports).sort((a, b) => s.ports[a][0] - s.ports[b][0])
                kb = (kb + ('ArrowRight' === e.key ? 1 : -1 === kb ? 0 : -1) + keys.length) % keys.length
                ui.aim = keys[kb]
                activity()
                e.preventDefault()
                paint()
              } else if (['Space', 'Enter'].includes(e.code)) {
                e.preventDefault()
                activity()
                play.input(-1, -1, ui.aim)
                cancel()
              }
            } else if (['ArrowLeft', 'ArrowRight'].includes(e.key) && !s.flight) {
              'BUTTON' === e.target.tagName && e.target.blur()
              e.preventDefault()
              activity()
              const keys = available(s)
              kb = (kb + ('ArrowRight' === e.key ? 1 : -1 === kb ? 0 : -1) + keys.length) % keys.length
              ui.aimAngle = angle(s.level.ports[s.at], s.level.ports[keys[kb]])
              paint()
            } else if (['Space', 'Enter'].includes(e.code)) {
              e.preventDefault()
              activity()
              s.flight ? clickAir() : throwAt(ui.aimAngle ?? -Math.PI / 2)
            }
          }
        } else {
          activity()
          menu()
        }
      } else {
        activity()
        restart()
      }
    }
  }
})

addEventListener('resize', layout)

window.visualViewport?.addEventListener('resize', layout)

addEventListener('blur', () => {
  cancel()
  last = 0
})

document.addEventListener('visibilitychange', () => {
  checkpoint()
  host.volume()
  last = 0
  cancel()
})

addEventListener('pagehide', checkpoint)

for (const name of ['contextmenu', 'selectstart', 'dragstart']) {
  addEventListener(name, (e) => e.preventDefault())
}

play.reset()

listenLanguage(() => {
  const ticket = panel.querySelector('canvas[data-stage]')
  ticket && drawStub(Number(ticket.dataset.stage), ticket)
  paint()
})

requestAnimationFrame(function frame(t) {
  if (!document.hidden) {
    let dt = last ? Math.min(0.12, 0.001 * (t - last)) : 0
    if (!overlay) {
      while (dt > 0) {
        const d = Math.min(dt, 1 / 120)
        update(d)
        dt -= d
      }
      paint()
    }
  }
  last = t
  requestAnimationFrame(frame)
})

