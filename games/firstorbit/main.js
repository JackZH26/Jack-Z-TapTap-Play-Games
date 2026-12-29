import { consoleAudio, accent } from './feedback.js'

import { display } from './panel.js'

import { initHUD, assemblyHUD, startFlight, archiveStrip } from './instruments.js'

import { store } from './session.js'

import { localize } from './language.js'

import { ascentLabel } from './missionTime.js'

import { cueAt } from './ascent.js'

import { brand } from './port42.js'

import { init } from './view.js'

import { missions } from './missions.js'

import { create, predict, parts, slots, step, separate, dt, contract } from './physics.js'

const ASSETS = [
  'steel.webp',
  'arm.webp',
  'nor_gl.webp',
  'earth.webp',
  'cloud.png',
  'light.hdr',
  'starmap.webp',
].map((name) => './assets/' + name)

const $ = (id) => document.getElementById(id),
  panel = $('panel'),
  dialog = $('dialog'),
  KEY = 'firstOrbit.v1',
  id = () => Math.random().toString(36).slice(2, 12),
  session = id(),
  num = (n) => String(n).padStart(3, '0'),
  fmt = (v, d = 2) => v.toFixed(d)

let telemetry,
  mask = 31,
  autoDemo = !1

let data = {
    fitted: {},
    v: 1,
    open: 0,
    last: 0,
    builds: {},
    best: {},
    audio: !0,
    events: [],
  },
  volatile = !1

try {
  let tmp = JSON.parse(store.getItem(KEY))
  1 === tmp?.v &&
    Number.isInteger(tmp.open) &&
    tmp.open >= 0 &&
    tmp.open < 100 &&
    (data = {
      ...data,
      ...tmp,
    })
} catch {}

let score = 0,
  inherited = !1

let m,
  choice,
  view,
  index = Math.min(data.open, data.last) || 0,
  slot = 1,
  kind = 'rocket',
  game = null,
  run = '',
  paused = !1,
  museum = !1,
  last = 0,
  accum = 0,
  fast = 1,
  prev = '',
  count = 0

function save() {
  try {
    store.setItem(KEY, JSON.stringify(data))
  } catch {
    volatile = !0
  }
}

function event(type, info = {}) {
  data.events.push({
    type,
    session,
    id: id(),
    run,
    n: index + 1,
    at: Date.now(),
    ...info,
  })
  data.events.length > 500 && data.events.shift()
  save()
}

const mixer = consoleAudio(null, !1, () => data.audio && !0)

const sound = mixer.play

function roar(on) {
  mixer.roar(on, game?.stage)
}

function syncAudio() {
  data.audio && !document.hidden
    ? roar(game && !paused && !game.done && !game.wait && !game.film.lead)
    : mixer.quiet()
}

const date = (m) => [m[0].slice(0, 4), m[0].slice(4, 6), m[0].slice(6)].join('.')

function camera(type) {
  kind = type
  $('stage').dataset.camera = type
  $('transit').hidden = !0
  $('stage').classList.remove('observing', 'passing')
  $('cut').hidden = 'rocket' !== kind
  $('cut').classList.remove('on')
  $('cut').textContent = '剖视'
  $('benchHUD').hidden = 'bay' !== type
  $('timeline').hidden = !0
  $('deck').querySelector('[data-view=bay]').hidden = museum
  for (let el of $('deck').children) {
    el.classList.toggle('on', el.dataset.view === kind)
  }
  if ('bay' === kind) {
    view.show('bay')
    view.workshop.focusOn(slot, choice, mask)
    benchInfo()
  } else {
    'part' === kind
      ? view.show(kind, slot, choice[slot])
      : 'payload' === kind
        ? view.show(kind, m[4], index + 1)
        : view.show('rocket')
  }
  $('inspect').textContent =
    'part' === kind
      ? slots[slot] + ' / ' + parts[slot][choice[slot]][0] + '　拖动旋转'
      : 'payload' === kind
        ? m[1] + '　/　载荷示意'
        : ''
  $('tag').textContent =
    'bay' === kind
      ? ''
      : 'rocket' === kind
        ? 'PAD 42   /   ' + m[12]
        : 'part' === kind
          ? 'COMPONENT  /  0' + (slot + 1)
          : 'ORBITAL VIEW'
  $('label').hidden = 'part' === kind || 'bay' === kind
  $('title').textContent = m[1]
  $('desc').textContent = m[2]
  $('date').textContent = date(m) + ' UTC'
  view.draw(game, 0, performance.now(), !0)
}

const fitted = () => !!(mask & (1 << slot))

function benchInfo() {
  $('seat').style.setProperty('--fitted', 20 * (mask.toString(2).split('1').length - 1) + '%')
  display(
    $('partTitle'),
    '<small>' + num(index + 1) + ' / ' + m[2] + '</small>' + parts[slot][choice[slot]][0] + ' · ' + slots[slot],
  )
  display(
    $('seat'),
    '<small>LOCKS　' +
      (mask.toString(2).split('1').length - 1) +
      '/5</small>' +
      (fitted() ? '已锁紧' : view.workshop.active ? '接合中' : '待安装'),
  )
}

function saveBuild() {
  data.builds[index] = choice.slice()
  data.fitted[index] = mask
  save()
}

function snapshot() {
  historyStack.push({
    selection: choice.slice(),
    mask,
    slot,
  })
  historyStack.length > 50 && historyStack.shift()
}

function load(i, archive = !1) {
  if (!(i < 0 || i > 99 || (!archive && i > data.open))) {
    score = 0
    inherited = !1
    roar(!1)
    museum = archive
    index = i
    m = missions[i]
    archive || (data.last = i)
    game = null
    autoDemo = !1
    paused = !1
    count = 0
    run = ''
    slot = index ? [0, 3, 1, 4, 2][(index - 1) % 5] : 1
    telemetry = null
    choice = [...(data.builds[i] || (0 === index ? [0, 2, 0, 0, 0] : [1, 1, 0, 1, 1]))]
    mask = museum ? 31 : (data.fitted[i] ?? (data.builds[i] || data.best[i] ? 31 : 31 ^ (1 << slot)))
    31 !== mask && (slot = slots.findIndex((_, k) => !(mask & (1 << k))))
    panel.scrollTop = 0
    $('history').textContent = '任务档案　' + num(i + 1) + ' / 100'
    $('history').disabled = !1
    $('deck').hidden = !1
    view.select(m, index + 1)
    view.workshop.sync(choice, mask)
    camera(museum || 31 === mask ? 'rocket' : 'bay')
    render()
    event(archive ? 'inspect' : 'enter')
  }
}

function stat(label, value, sub = '', bad = !1) {
  return (
    '<div class="stat"><small>' +
    label +
    '</small><b class="' +
    (bad ? 'bad' : '') +
    '">' +
    value +
    '</b><span>' +
    sub +
    '</span></div>'
  )
}

const button = (act, text, style = '') =>
  '<button data-act="' + act + '" class="' + style + '">' + text + '</button>'

function goal(c) {
  return (
    '<div class="goal"><small>MISSION ' +
    num(index + 1) +
    '　 /　' +
    m[8] +
    '</small><div class="spread"><h2>' +
    c.name +
    '</h2><em>载荷 ' +
    fmt(c.cargo) +
    '　' +
    parts[4][c.shield][0] +
    '起　≤ ' +
    fmt(c.limit, 1) +
    ' G</em></div><p>' +
    m[7] +
    '</p></div>'
  )
}

function peakText(value, cap) {
  return value > cap + 0.001 && fmt(value) === fmt(cap) ? fmt(value, 3) : fmt(value)
}

function repair(g) {
  if ('过载超限' === g.reason) {
    for (let i of [3, 2, 0, 4, 1]) {
      for (let j = 0; j < parts[i].length; j++) {
        if (j === choice[i]) {
          continue
        }
        const alt = choice.slice()
        alt[i] = j
        if (predict(m, alt).ok) {
          return peakText(g.peak, g.c.limit) + ' > ' + fmt(g.c.limit) + ' G，可改用' + parts[i][j][0] + slots[i]
        }
      }
    }
    return '峰值 ' + peakText(g.peak, g.c.limit) + ' G，需同时调整动力和负载'
  }
  return g.tip
}

function render() {
  if (museum) {
    display(
      panel,
      '<small>ARCHIVE　/　只读展厅</small><h2>' +
        m[1] +
        '</h2><p>' +
        m[7] +
        '</p><p>' +
        date(m) +
        ' UTC　 ·　' +
        m[2] +
        '<br>' +
        m[8] +
        '　/　' +
        m[9] +
        '</p><p>按历史顺序通关后解锁发射。模型为家族外观研究稿。</p><div class="actions">' +
        button('history', '档案') +
        button('back', '返回任务') +
        button('demo', '飞行演示', 'go') +
        '</div>',
    )
    return
  }
  const g = create(m, choice),
    p = predict(m, choice),
    c = g.c
  let advice = p.ok ? '按燃尽提示分离，可完成本次发射' : p.reason + ' · ' + repair(p)
  index || p.ok || '02000' !== choice.join('') || (advice = '推重比不足 1，换用中箱再锁紧')
  let tips = [
    '推力更大，主机也更重。过载上限由载荷决定。',
    '主燃料越多，主级工作越久，但离架更难。',
    '增加推力与结构重量。双联与四联也带少量燃料。',
    '上面级负责横向加速。远航与深空级需要更高的分离高度。',
    '隔振壳最重，能保护精密仪器。裸装会增大空气阻力。',
  ]
  const free = slots.filter((_, j) => !(mask & (1 << j))).length
  if ('bay' === kind) {
    free &&
      p.ok &&
      (advice = fitted() ? '还有 ' + free + ' 处未连接，请选择橙色标记。' : '拖动旋转 · 长按零件或拖手柄安装')
    benchInfo()
    tips[slot] = fitted()
      ? '拖动查看安装部位。切换型号会拆下当前零件。'
      : '拖动旋转，长按拿起。把实物或橙色手柄拖至右侧接口，也可点「安装锁紧」。'
  }
  let tab = parts[slot]
    .map((v, i) =>
      button(
        'pick' + i,
        v[0] +
          '<small>' +
          ['推力 ' + v[3], '燃料 ' + v[3], '推力 +' + v[3], '燃料 ' + v[3], '质量 ' + v[2]][slot] +
          '</small>',
        i === choice[slot]
          ? 'on'
          : index || 1 !== slot || 1 !== i || '02000' !== choice.join('')
            ? ''
            : 'suggest',
      ),
    )
    .join('')
  display(
    panel,
    goal(c) +
      '<div class="spread notMobile"><h3>装配车间</h3><small>ASSEMBLY　/　0' +
      (slot + 1) +
      '</small></div><div class="steps">' +
      slots
        .map((name, j) =>
          button(
            'slot' + j,
            '<span>' + name + '</span><b>' + parts[j][choice[j]][0] + '</b>',
            (slot === j ? 'on ' : '') + (mask & (1 << j) ? '' : 'loose'),
          ),
        )
        .join('') +
      '</div><div class="choices">' +
      tab +
      '</div><div id="partInfo">' +
      tips[slot] +
      '</div><div class="stats">' +
      stat('推重比', fmt(g.twr, Math.abs(g.twr - 1) < 0.005 ? 3 : 2), '', g.twr <= 1) +
      stat(
        '质量 / 承重',
        fmt(g.mass, Math.abs(g.mass - c.capacity) < 0.1 ? 2 : 1),
        '/' + c.capacity,
        g.mass > c.capacity,
      ) +
      stat('预计过载', p.peak ? peakText(p.peak, c.limit) : '—', ' G', p.peak > c.limit + 0.001) +
      stat('成本', g.price, ' CR') +
      '</div><div class="signal ' +
      (p.ok ? 'good' : 'bad') +
      '"><i></i><span>' +
      advice +
      '</span></div><div class="actions">' +
      button('record', '任务单') +
      button('undo', '撤销') +
      ('bay' === kind && fitted() ? button('remove', '拆下') : '') +
      (free
        ? button(
            'mount',
            fitted() ? '下个接口 · ' + free : 'bay' !== kind ? '返回安装' : '安装锁紧',
            'go install',
          )
        : button('launch', '点火发射', 'go')) +
      '</div>',
  )
  panel.querySelector('[data-act=undo]').disabled = !historyStack.length
  assemblyHUD(panel, g, p, m, slot)
}

let historyStack = []

function mount() {
  if ('bay' === kind) {
    if (fitted()) {
      slot = slots.findIndex((_, j) => !(mask & (1 << j)))
      camera('bay')
      render()
    } else {
      view.workshop.start()
      benchInfo()
    }
  } else {
    camera('bay')
    render()
  }
}

function change(j) {
  if (j !== choice[slot]) {
    snapshot()
    choice[slot] = j
    mask &= ~(1 << slot)
    saveBuild()
    event('part', {
      choice: choice.slice(),
    })
    sound('pick')
    camera('bay')
    render()
    accent(panel.querySelector('.choices .on'))
    accent($('partTitle'), 'open')
  } else {
    sound('step')
    camera('part' === kind ? 'bay' : 'part')
    render()
  }
}

function panelFlight() {
  const g = game,
    c = g.c
  display(
    panel,
    '<div class="flight"><div><small>FLIGHT　/　' +
      num(index + 1) +
      '</small><h2 id="phase"></h2><p>' +
      c.name +
      ' · 缩比遥测 · u 为游戏距离单位</p></div><div id="readout" class="stats"></div><div><div class="spread"><span id="fuelName"></span><b id="amount"></b></div><div class="bar"><div id="fuel"></div></div></div><div><div class="spread"><span>目标切向速度</span><b id="speed"></b></div><div class="bar"><div id="progress"></div></div></div></div><div class="signal" id="guide"></div><div class="actions">' +
      button('pause', '暂停') +
      button('speed', '×1') +
      button('split', '提前分离', 'go') +
      '</div>',
  )
  telemetry = startFlight(panel, m, g, view.atlas)
  update()
}

function update() {
  telemetry?.update()
  let g = game,
    low = 1 === g.stage,
    c = g.c
  const digit = Math.ceil(g.film.lead / 0.72),
    plan = g.film.plan,
    cue = digit
      ? {
          key: 'count' + digit,
          title: 'T − 0' + digit,
        }
      : cueAt(plan, g.film.time),
    next = plan.rows.find((x) => x.time > g.film.time)
  if (g.film.key !== cue.key) {
    g.film.key = cue.key
    $('timeline').classList.toggle('countdown', !!digit)
    $('timeline').classList.toggle('launchCue', 'depart' === cue.key || 'ignite' === cue.key)
    if (digit) {
      sound('count')
    } else if ('ignite' === cue.key) {
      sound('ignite')
      roar(!0)
    } else {
      ;['depart', 'end'].includes(cue.key) || sound('event')
    }
    display($('timeline'), '<small>' + (autoDemo ? 'ARCHIVE · 演示' : 'FLIGHT · 缩时') + '</small>' + cue.title)
    accent($('timeline'), digit ? 'count' : 'open')
  }
  $('timeline').hidden = !1
  'depart' === cue.key && ($('timeline').lastChild.textContent = ascentLabel(g.film.elapsed))
  $('phase').textContent = paused
    ? '已暂停'
    : g.wait
      ? '分离窗口'
      : digit
        ? '发射倒计时'
        : g.film.time < 0
          ? '点火！'
          : low
            ? '主级上升'
            : g.ok
              ? '交付跟拍'
              : '持续飞行'
  display(
    $('readout'),
    stat('T+ · ' + 10 * fast + '×', fmt(g.film.elapsed, 1), ' s') +
      stat('高度', fmt(g.h, 1), ' u') +
      stat('速度', fmt(g.v, 1), ' u/s') +
      stat('峰值过载', peakText(g.peak, c.limit), ' G'),
  )
  $('fuelName').textContent = low ? '主级燃料' : '上面级燃料'
  $('amount').textContent = fmt(low ? g.fuel : g.left, 1)
  $('fuel').style.width = 100 * (low ? g.fuel / g.start : g.left / g.u[3]) + '%'
  const pct = Math.floor((g.ratio / c.k) * 100)
  $('speed').textContent = pct + '%'
  $('progress').style.width = Math.min(100, pct) + '%'
  $('guide').textContent = paused
    ? '模拟已冻结，继续或返回装配'
    : g.wait
      ? '等待操作 · ' + (next?.title || '分离')
      : autoDemo
        ? '仅演示历史外观，不计成绩'
        : low
          ? '等分离窗口亮起，再抛离下级'
          : next
            ? '下一步 · ' + next.title
            : '交付中'
  $('guide').className = 'signal ' + (g.wait ? 'good' : '')
  const split = panel.querySelector('[data-act=split]')
  split.disabled = autoDemo || paused || !low || (!g.wait && g.t < 0.62)
  split.textContent = autoDemo
    ? '档案演示'
    : g.wait
      ? '立即分离'
      : low
        ? '提前分离'
        : g.ok
          ? '交付中'
          : '自动制导中'
  panel.querySelector('[data-act=pause]').textContent = paused ? '继续' : '暂停'
  panel.querySelector('[data-act=speed]').textContent = paused ? '撤回' : '×' + fast
}

function launch(demo = !1) {
  if (31 !== mask) {
    return mount()
  }
  autoDemo = demo
  if (demo) {
    let seed
    function search(path) {
      if (5 !== path.length) {
        for (let i = 0; i < parts[path.length].length && !seed; i++) {
          search(path.concat(i))
        }
      } else {
        predict(m, path).ok && (seed = path)
      }
    }
    search([])
    choice = seed
    view.workshop.sync(choice, 31)
  }
  !demo && saveBuild()
  game = create(m, choice)
  game.film = {
    time: -1.17,
    elapsed: 0,
    lead: 2.16,
    plan: view.plan,
    finished: !1,
    key: '',
    wait: 0,
  }
  if (game.twr <= 1 || game.mass > game.c.capacity) {
    game.film.time = 0
    game.film.lead = 0
  }
  accum = 0
  fast = 1
  last = performance.now()
  paused = !1
  run = id()
  autoDemo ||
    event('launch', {
      choice,
      prev,
    })
  camera('rocket')
  $('deck').hidden = !0
  $('history').disabled = !0
  panelFlight()
}

function split() {
  if (!(paused || 1 !== game.stage || (!game.wait && game.t < 0.62))) {
    if (inherited && !autoDemo) {
      inherited = !1
      saveBuild()
    }
    game.film.elapsed = game.film.plan.clock.gate
    game.film.time = 6
    separate(game)
    sound('split')
    accent($('phase'), 'open')
    autoDemo ||
      event('separate', {
        t: game.t,
      })
    roar(!game.done)
    game.done ? finish() : update()
  }
}

function orbitView() {
  camera('payload')
  const visits = data.deliveries || 0
  autoDemo || (data.deliveries = visits + 1)
  $('transit').hidden = !1
  view.orbit(autoDemo ? 59 === index : 0 === visits || Math.random() < 0.25)
}

function finish() {
  const g = game
  roar(!1)
  g.film.finished = !0
  $('timeline').hidden = !0
  if (autoDemo) {
    $('history').disabled = !1
    orbitView()
    display(
      panel,
      '<div class="ticket"><small>ARCHIVE　·　飞行演示</small><h2>' +
        m[1] +
        '</h2><p>' +
        m[7] +
        '</p></div><p>演示未写入任务进度。各段为缩时拟真示意。</p><div class="actions">' +
        button('back', '返回任务') +
        button('history', '档案') +
        button('again', '重看', 'go') +
        '</div>',
    )
    return
  }
  score = g.ok ? 100 * (index + 1) + Math.max(0, 60 - g.price) + Math.min(39, Math.floor(2 * g.left)) : 0
  data.high = Math.max(data.high || 0, score)
  const old = data.best[index]
  if (g.ok) {
    data.open = Math.max(data.open, Math.min(index + 1, 99))
    ;(!old || g.price < old.price || (g.price === old.price && g.left > old.left)) &&
      (data.best[index] = {
        choice: [...choice],
        price: g.price,
        left: g.left,
      })
    sound('win')
    orbitView()
  } else {
    sound('fail')
  }
  event(g.ok ? 'win' : 'fail', {
    cause: g.reason,
    price: g.price,
    t: g.t,
  })
  prev = run
  const msg = g.ok
    ? 99 === index
      ? '试飞弧线达标，已为助推器预留回收燃料。塔臂捕获尚未模拟。'
      : m[7]
    : repair(g)
  display(
    panel,
    '<div class="ticket"><small>42　/　' +
      num(index + 1) +
      '　 ·　' +
      (g.ok ? 'DELIVERED · ' + score + ' PT' : 'ABORT') +
      '</small><h2>' +
      g.reason +
      '</h2><div>' +
      msg +
      '</div><hr><div class="spread"><span>任务用时 ' +
      fmt(g.film.elapsed, 1) +
      ' s</span><span>峰值 ' +
      peakText(g.peak, g.c.limit) +
      ' G</span></div><div class="spread"><span>上面级余量 ' +
      fmt(g.left) +
      '</span><b>' +
      g.price +
      ' CR</b></div></div><p>' +
      (g.ok
        ? (old ? '上次最低 ' + old.price + ' CR，余 ' + fmt(old.left) : '首次达成') +
          ' · ' +
          (99 === index ? '全部任务已解锁' : '下次试试降低成本或增加余量')
        : '装配已保留。可以只换一个部件再试。') +
      '</p><div class="actions">' +
      button('retry', '返回装配', g.ok ? '' : 'go') +
      (g.ok ? button(99 === index ? 'history' : 'next', 99 === index ? '查看档案' : '下一次发射', 'go') : '') +
      '</div>',
  )
  telemetry?.finish()
  accent(panel.querySelector('.ticket'), 'open')
  $('history').disabled = !1
}

function pause() {
  if (!game.film.finished) {
    paused = !paused
    paused && mixer.quiet()
    sound(paused ? 'pause' : 'open')
    roar(!paused && !game.wait && !game.film.lead)
    autoDemo || event(paused ? 'pause' : 'resume')
    update()
  }
}

function frame(now) {
  let elapsed = Math.max(0, Math.min(0.12, (now - last) / 1000))
  last = now
  if (game && !game.film.finished && !paused) {
    let g = game,
      f = g.film,
      tick = elapsed * fast
    if (f.lead > 0) {
      f.lead = Math.max(0, f.lead - tick)
      update()
    } else if (f.time < 0) {
      f.time = Math.min(0, f.time + tick)
    } else if (g.wait) {
      f.wait += tick
      autoDemo && f.wait > 0.46 && split()
    } else {
      const low = 1 === g.stage
      const timeline = f.plan.clock
      f.elapsed = Math.min(low ? timeline.gate : timeline.end, f.elapsed + 10 * tick)
      f.time = low ? Math.min(5.995, timeline.moment(f.elapsed)) : timeline.moment(f.elapsed)
      if (!g.done) {
        let duration = ((g.start - g.c.reserve) * g.speed) / g.thrust
        accum += tick * (low ? (10 * duration) / timeline.gate : 0.58)
        while (accum >= dt && !g.done && !g.wait) {
          step(g)
          accum -= dt
        }
        low && g.wait && (f.elapsed = timeline.gate)
        if (g.wait) {
          sound('gate')
          roar(!1)
          accent(panel.querySelector('[data-act=split]'))
          accent($('phase'), 'open')
        }
        g.done && roar(!1)
      }
      g.done && (!g.ok || f.elapsed >= timeline.end) && finish()
    }
    f.finished || (count++ % 2 !== 0 && !g.wait && !g.done) || update()
  }
  dialog.open || view.draw(game, paused ? 0 : elapsed, now, !1, paused)
  requestAnimationFrame(frame)
}

function popup(title, body) {
  display(dialog, '<div class="spread"><h3>' + title + '</h3>' + button('close', '关闭') + '</div>' + body)
  dialog.open || dialog.showModal()
  dialog.scrollTop = 0
  accent(dialog, 'open')
}

function historyMenu(page = Math.floor(index / 10)) {
  popup(
    '发射档案　' + Object.keys(data.best).length + ' / 100',
    '<div class="track">' +
      Array.from(
        {
          length: 10,
        },
        (_, i) => button('page' + i, num(10 * i + 1) + '–' + num(10 * i + 10), page === i ? 'on' : ''),
      ).join('') +
      '</div>' +
      missions
        .slice(10 * page, 10 * page + 10)
        .map((v, i) => {
          let j = 10 * page + i
          return (
            '<div class="row"><strong>' +
            num(j + 1) +
            '</strong><div><small>' +
            date(v) +
            ' UTC</small>' +
            v[1] +
            '<br><span>' +
            v[2] +
            (data.best[j] ? ' · ' + data.best[j].price + ' CR' : '') +
            '</span></div>' +
            button('open' + j, j <= data.open ? '装配' : '看模型', j === data.open ? 'on' : '') +
            '</div>'
          )
        })
        .join('') +
      '<p class="pad">按时间解锁发射，未解锁的历史模型可先参观。' +
      (volatile ? '本次环境无法保存进度。' : '进度保存在此浏览器。') +
      '</p>',
  )
  archiveStrip(dialog, data.best, page)
}

function record() {
  const c = contract(m),
    rec = data.best[index]
  popup(
    '任务单　/　' + num(index + 1),
    '<div class="pad"><h2>' +
      m[1] +
      '</h2><small>' +
      date(m) +
      ' UTC　 ·　GCAT ' +
      m[8] +
      '</small><div>' +
      m[7] +
      '。</div><div>运载火箭　' +
      m[2] +
      '<br>目录型号　' +
      m[9] +
      '<br>发射场代码　' +
      m[12] +
      '</div><hr><h3>' +
      c.name +
      '</h3><div>起飞推重比大于 1，质量不超过 ' +
      c.capacity +
      '，过载不超过 ' +
      c.limit +
      ' G。防护至少为' +
      parts[4][c.shield][0] +
      '。<br>目标切向速度为当地圆轨道速度的 ' +
      fmt(100 * c.k, 1) +
      '%。' +
      (c.k < 1 ? '试飞须保持亚轨道。' : '近地点高度至少为 2 u。') +
      (c.extra ? '上面级须保留 ' + c.extra + ' 单位燃料。' : '') +
      (c.reserve ? '主级须保留 ' + c.reserve + ' 单位燃料，系统会自动锁定。' : '') +
      '</div><p>选择型号，拖动旋转检查。长按抓取实物拖向右侧插槽。将橙色手柄拖向右侧接口，或按安装锁紧。五处锁紧后点火。发射后可主动提前分离，燃尽时自动暂停等你操作。空格点火或分离，P 暂停。' +
      (rec ? '个人最低成本 ' + rec.price + ' CR。' : '') +
      '</p><p>历史展品采用近似外形。五种内件是虚构的改装件，历史箭体外观固定。游戏使用缩比单位和等效两级，后续探月、对接或回收为历史背景。各档重放均为模拟结果。</p>' +
      button('strip', '全部拆下 · 从空架组装') +
      button('watch', '观看本关飞行演示') +
      button('close', '回到发射场', 'on') +
      '</div>',
  )
}

function action(a) {
  if (!view.workshop.active) {
    'close' === a || 'undo' === a || 'retry' === a || 'back' === a || 'strip' === a || 'remove' === a
      ? sound('back')
      : 'next' === a || 'history' === a || 'record' === a || a.startsWith('open')
        ? sound('open')
        : (a.startsWith('slot') || a.startsWith('page') || 'speed' === a) && sound('step')
    if ('close' === a) {
      return dialog.close()
    }
    if (a.startsWith('page')) {
      return historyMenu(+a.slice(4))
    }
    if (a.startsWith('open')) {
      dialog.close()
      let j = +a.slice(4)
      if (j <= data.open && j !== data.last) {
        historyStack = []
        prev = ''
      }
      return load(j, j > data.open)
    }
    if ('history' === a) {
      return historyMenu()
    }
    if ('strip' !== a) {
      if ('watch' === a) {
        dialog.close()
        load(index, !0)
        return launch(!0)
      }
      if ('demo' === a) {
        return launch(!0)
      }
      if ('again' === a) {
        load(index, !0)
        return launch(!0)
      }
      if ('back' === a) {
        return load(data.last)
      }
      if ('retry' === a || ('speed' === a && paused)) {
        if (autoDemo) {
          return load(index, !0)
        }
        event(paused ? 'exit' : 'retry')
        let j = slot
        load(index)
        slot = j
        camera('bay')
        render()
        return
      }
      if ('next' === a) {
        historyStack = []
        prev = ''
        return load(index + 1)
      }
      if (game) {
        'pause' === a && pause()
        if ('speed' === a) {
          fast = 1 === fast ? 2 : 2 === fast ? 5 : 1
          update()
        }
        'split' === a && split()
      } else {
        if ('mount' === a) {
          return mount()
        }
        if ('remove' !== a) {
          if ('record' === a) {
            return record()
          }
          if ('launch' === a) {
            return launch()
          }
          if ('undo' === a && historyStack.length) {
            let v = historyStack.pop()
            choice = v.selection
            slot = v.slot
            mask = v.mask
            saveBuild()
            camera('bay')
            render()
          }
          if (a.startsWith('slot')) {
            slot = +a.slice(4)
            camera('bay')
            render()
          }
          a.startsWith('pick') && change(+a.slice(4))
        } else {
          snapshot()
          mask &= ~(1 << slot)
          saveBuild()
          camera('bay')
          render()
        }
      }
    } else {
      dialog.close()
      snapshot()
      slot = 0
      mask = 0
      saveBuild()
      camera('bay')
      render()
      event('strip')
    }
  }
}

document.addEventListener('click', (e) => {
  engage()
  let el = e.target.closest('button')
  if (el && view) {
    if ('audio' !== el.id) {
      if (!view.workshop.active) {
        if (el.dataset.act) {
          return action(el.dataset.act)
        }
        if (el.dataset.view) {
          sound('step')
          camera(el.dataset.view)
          render()
        } else if ('transit' !== el.id) {
          if ('cut' === el.id) {
            let on = view.section()
            el.classList.toggle('on', on)
            el.textContent = on ? '外壳' : '剖视'
            sound('step')
            view.draw(game, 0, performance.now(), !0)
          }
          'history' === el.id && action('history')
          el.classList.contains('swapPlot') && sound('chart')
          ;['plus', 'minus', 'home'].includes(el.id) && sound('step')
          'plus' === el.id && view.magnify(1.3)
          'minus' === el.id && view.magnify(1 / 1.3)
          'home' === el.id && view.reset()
        } else {
          view.track()
          sound('open')
        }
      }
    } else {
      data.audio = !data.audio
      el.textContent = data.audio ? '声开' : '静音'
      syncAudio()
      data.audio && sound('open')
      save()
    }
  }
})

document.addEventListener('keydown', (e) => {
  engage()
  if (
    !(!view || view.workshop.active || e.repeat || dialog.open || (museum && !autoDemo)) &&
    (!e.target.closest?.('.swapPlot') || !['Space', 'Enter'].includes(e.code))
  ) {
    if ('Enter' !== e.code || game || 31 === mask) {
      if ('Space' === e.code) {
        e.preventDefault()
        game ? autoDemo || game.done || split() : launch()
      }
      'KeyP' === e.code && game && !game.film.finished && pause()
      !game && /^Digit[1-5]$/.test(e.code) && action('slot' + (Number(e.code.at(-1)) - 1))
      game || 'ArrowRight' !== e.code || change((choice[slot] + 1) % parts[slot].length)
      game || 'ArrowLeft' !== e.code || change((choice[slot] + parts[slot].length - 1) % parts[slot].length)
    } else {
      e.preventDefault()
      mount()
    }
  }
})

document.addEventListener('visibilitychange', () => {
  !document.hidden || !game || game.film.finished || paused || pause()
  document.hidden || upgradeStarmapHD()
  syncAudio()
})

addEventListener('pageshow', (e) => {
  e.persisted && upgradeStarmapHD()
})

function engage() {}

document.addEventListener(
  'pointerdown',
  (e) => {
    engage()
  },
  !0,
)

let hdStarJob,
  hdStarLoaded = !1

async function upgradeStarmapHD() {
  await hdStarJob
  if (hdStarLoaded || hdStarJob || !view || document.hidden) {
    return
  }
  const load = new Promise((resolve, reject) => {
    const img = new Image()
    img.src = './packs/starmap-hd.webp'
    img.decode().then(() => resolve(img), reject)
  })
  hdStarJob = load
    .then((img) => {
      view.upgradeStarmap(img)
      hdStarLoaded = !0
    })
    .catch(() => {})
    .finally(() => {
      hdStarJob = null
    })
}

brand()

initHUD()

localize()

init(
  $('display'),
  ASSETS,
  function onInstalled(i) {
    if (!game && !museum && i === slot) {
      snapshot()
      mask |= 1 << i
      saveBuild()
      sound('lock')
      event('fit', {
        i,
        option: choice[i],
      })
      benchInfo()
      render()
      accent($('seat'))
      accent(panel.querySelector('.go'))
    }
  },
  function joining(cue) {
    sound(cue)
    accent($('snap' === cue ? 'socket' : 'seat'))
  },
)
  .then((v) => {
    view = v
    $('audio').textContent = data.audio ? '声开' : '静音'
    load(Math.min(data.open, data.last) || 0)
    $('loading').hidden = !0
    upgradeStarmapHD()
    requestAnimationFrame(frame)
  })
  .catch((e) => {
    $('loading').textContent = '无法创建三维视图，请使用开启 WebGL 2 的浏览器。' + e.message
    console.error(e)
  })
