import { Duel, dt, cfg, fmt, names } from './sim.js'
import { stage } from './stage.js'
import { ink } from './ink.js'
import { ui, controls, $ } from './interface.js'
import { scroll } from './scroll.js'
import { sound } from './sound.js'
const ns = 'snow.lubu.siege.v2.',
  session = Math.random().toString(36).slice(2)
function read(k, fallback) {
  try {
    return JSON.parse(localStorage.getItem(ns + k)) ?? fallback
  } catch {
    return fallback
  }
}
let volatile = false
function write(k, x) {
  try {
    localStorage.setItem(ns + k, JSON.stringify(x))
  } catch {
    volatile = true
  }
}
const profile = read('profile', { mute: false, mode: 0, ranks: [[], []], medals: [], tries: 0 })
const events = read('log', [])
let backup = read('saved', null),
  g,
  mode = 'home',
  dialog = '',
  t = 0,
  last = 0,
  debt = 0,
  rank = 0,
  checkpoint = 0,
  ending = 0
function openArena() {
  try {
    return stage($('arena'))
  } catch (e) {
    $('boot').textContent = '请用支持 WebGL 2 的浏览器打开'
    throw e
  }
}
const app = openArena(),
  fx = ink(app),
  hud = ui(app),
  music = sound(),
  director = scroll(app, profile)
$('arena').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  pause()
  save()
})
$('arena').addEventListener('webglcontextrestored', () => location.reload())
function log(event, detail = '') {
  const n = ++g.eventNumber
  events.push({
    build: 3,
    session,
    run: g.run,
    id: g.run + '.' + n,
    mode: g.mode,
    stage: '雪阵',
    elapsed: +g.time.toFixed(3),
    remaining: g.enemies.length,
    event,
    detail,
  })
  if (events.length > 300) events.splice(0, events.length - 300)
  write('log', events)
}
function commit() {
  write('profile', profile)
}
function save() {
  if (!g || !g.run || g.end) return
  checkpoint = g.time
  backup = { state: g.snapshot(), h: app.rig.h }
  write('saved', backup)
}
function forget() {
  backup = null
  write('saved', null)
}
function finish() {
  mode = 'end'
  ending = 0
  input.reset()
  forget()
  rank = 0
  const win = g.end === 'win'
  if (win) {
    let list = profile.ranks[g.mode]
    if (!list.some((r) => r.id === g.run)) {
      const entry = { id: g.run, time: g.time, parries: g.parries, damage: g.damage, hp: g.p.hp }
      list.push(entry)
      list.sort((a, b) => a.time - b.time || a.damage - b.damage)
      rank = list.indexOf(entry) + 1
      list.length = Math.min(10, list.length)
    }
    for (const [yes, key] of [
      [true, '破三英'],
      [g.mode, '修罗'],
      [g.time < 450, '破阵如风'],
      [g.parries >= 30, '以守为攻'],
      [!g.damage, '雪上无痕'],
    ]) {
      if (yes && !profile.medals.includes(key)) profile.medals.push(key)
    }
    commit()
  }
  log(win ? 'win' : 'loss', win ? rank : g.lastHit)
  log('result', { parry: g.parries, dodge: g.dodges, hp: g.p.hp, damage: g.damage })
}
function emit(type, a, s) {
  fx.event(type, a, s)
  hud.event(type, a, s, g.target)
  music.event(type, a, s, g.p, app.rig.h)
  director.event(type, a, s, g)
  if (
    type === 'down' ||
    type === 'counter' ||
    type === 'break' ||
    type === 'block' ||
    type === 'skill' ||
    type === 'dodge'
  )
    log(type, s?.name ?? a.id)
  if (type === 'win' || type === 'loss') finish()
}
const input = controls(
  hud,
  app,
  () => mode === 'play',
  (slot) => g.request(slot),
  togglePause,
  () => {
    g.cycle()
    app.rig.ttl = 0
    hud.hint(g.lock ? '锁定 ' + names[g.lock] : '自动择敌', 1)
  },
)
function show() {
  const home = mode === 'home'
  $('home').hidden = !home
  $('battle').hidden = home || mode === 'gallery'
  $('gallery').hidden = mode !== 'gallery'
  $('audio').hidden = !!dialog || mode === 'gallery'
  $('audio').classList.toggle('silent', profile.mute)
  $('load').hidden = !backup
  document.body.classList.toggle('saved', !!backup && home)
  document.body.classList.toggle('active', !home)
  $('begin').textContent = backup ? '放弃进度，重新出战' : '出战'
  $('hard').classList.toggle('sel', !!profile.mode)
  $('standard').classList.toggle('sel', !profile.mode)
  for (const i of [0, 1]) $(i ? 'hard' : 'standard').setAttribute('aria-pressed', String(profile.mode === i))
}
function close() {
  dialog = ''
  $('modal').hidden = true
  show()
}
function panel(type, title, body, buttons) {
  dialog = type
  $('modal').hidden = false
  $('panel').dataset.type = type
  $('scroll').innerHTML = '<h2>' + title + '</h2>' + body + '<div class="actions"></div>'
  for (const [label, action, big] of buttons) {
    const node = document.createElement('button')
    node.textContent = label
    node.onclick = action
    if (big) node.className = 'big'
    $('scroll').lastChild.append(node)
  }
  $('panel').scrollTop = 0
  show()
}
function home() {
  director.clear()
  if (g && !g.end && g.run) save()
  mode = 'home'
  g = new Duel(profile.mode, emit)
  app.reset()
  fx.clear()
  hud.clear()
  input.reset()
  music.play(false, profile.mute)
  close()
}
function start(resume = false, retry = false) {
  const prior = g?.run || backup?.state.run || ''
  if (!resume && prior && !g?.end) {
    const before = g
    if (backup && !g.run) g = Duel.load(backup.state, emit)
    if (g.run) log('quit', 'restart')
    g = before
  }
  director.clear()
  mode = 'play'
  debt = 0
  last = performance.now()
  hud.clear()
  fx.clear()
  input.reset()
  if (resume && backup) {
    g = Duel.load(backup.state, emit)
    profile.mode = g.mode
    commit()
    app.reset(backup.h)
    log('resume')
  } else {
    g = new Duel(profile.mode, emit)
    g.run = session + '-' + ++profile.tries
    g.eventNumber = 0
    app.reset()
    commit()
    log('start')
    if (retry) log('retry', prior)
  }
  $('modal').hidden = true
  close()
  music.play(true, profile.mute)
  music.event('start')
  save()
  hud.hint(
    resume
      ? '战局已续'
      : matchMedia('(pointer:coarse)').matches
        ? '按住出戟追敌　金闪时点格挡'
        : '按住 J 追敌　金闪时按空格弹反',
    2.3,
  )
}
function pause() {
  if (mode !== 'play') return
  mode = 'pause'
  input.reset()
  music.play(false, profile.mute)
  log('pause')
  save()
  pausedMenu()
}
function pausedMenu() {
  panel(
    'pause',
    '暂歇',
    '<p>' + difficulty(g.mode) + '　' + fmt(g.time) + '　已击破 ' + (3 - g.enemies.length) + ' 将</p>',
    [
      ['继续', resume, true],
      [
        profile.subtle ? '开启特写' : '关闭特写',
        () => {
          profile.subtle = !profile.subtle
          commit()
          director.clear()
          pausedMenu()
        },
      ],
      ['战法', help],
      ['重开', () => start(false, true)],
      ['归营', home],
    ],
  )
}
function resume() {
  mode = 'play'
  input.reset()
  last = performance.now()
  close()
  music.play(true, profile.mute)
  log('resume')
  save()
}
function togglePause() {
  if (mode === 'gallery') {
    home()
    return
  }
  if (mode === 'play') pause()
  else if (dialog === 'pause') resume()
  else if (dialog === 'help' || dialog === 'top') back()
}
function back() {
  if (mode === 'pause') pausedMenu()
  else if (mode === 'end') result()
  else close()
}
const difficulty = (m) => (m ? '修罗' : '常规')
function top() {
  const m = mode === 'home' ? profile.mode : g.mode
  const list = profile.ranks[m]
  const body =
    '<p>本机最快十场 · 用时越短越靠前</p>' +
    (list.length
      ? '<table><tr><th>名次</th><th>用时</th><th>弹反</th><th>受伤</th></tr>' +
        list
          .map(
            (r, i) =>
              '<tr><td>' +
              (i + 1) +
              '</td><td>' +
              fmt(r.time) +
              '</td><td>' +
              r.parries +
              '</td><td>' +
              r.damage +
              '</td></tr>',
          )
          .join('') +
        '</table>'
      : '<p>尚无胜绩，击破三将后上榜。</p>') +
    '<p>战绩印记　' +
    profile.medals.length +
    ' / 5</p><small>' +
    [
      ['破三英', '首胜'],
      ['修罗', '修罗获胜'],
      ['破阵如风', '七分半内'],
      ['以守为攻', '弹反三十次'],
      ['雪上无痕', '无伤取胜'],
    ]
      .map(([key, n]) => (profile.medals.includes(key) ? '【' + key + '】' : n))
      .join('　') +
    '</small><br>' +
    (volatile ? '<p>无法写入本机存档，本次成绩仅在此页有效。</p>' : '')
  panel('top', difficulty(m) + '计时榜', body, [['返回', back, true]])
}
function help() {
  const coarse = matchMedia('(pointer:coarse)').matches
  panel(
    'help',
    '战法',
    '<div class="rules">' +
      '<p><b>破三英</b>同时迎战刘备、关羽和张飞。击破一将回 88 点血，三将尽破才计入本机榜。修罗攻势更密，伤害更高。</p>' +
      '<p><b>御马</b>' +
      (coarse ? '左摇杆移动，滑动空白处环视，点换敌锁定。' : 'WASD 移动，中键拖动环视，Tab 换敌，P 暂停。') +
      '按住出戟自动追击，第三击重斩。敌人连吃三记普攻会架招，用技能破开或换敌。</p>' +
      '<p><b>鏖战</b>敌军合计两万七千气血。每削去一成回气血，七成、三成时变阵。弹反和破势也可回血。</p>' +
      '<p><b>攻势</b>破阵纵劈，穿透直线上所有敌人并打断起手。回澜往返横扫前方两翼，收戟勾回敌人。无双旋戟八圈，可自由控马，按住出戟追敌，末圈震退。冲锋沿马头突进，能避开攻击，也能提前结束无双。</p>' +
      '<p><b>弹反</b>按住格挡防正面，松开回架势，耗尽会失衡。墨圈金闪、攻击命中前约 0.23 秒按下，震退来敌并刷新冲锋，1.5 秒内出戟反击。张飞怒喝不可挡，冲锋避开。</p>' +
      '<p><b>键鼠</b>J 或左键出戟，空格或右键格挡。Q 破阵，E 回澜，R 无双，Shift 冲锋。</p></div>',
    [['返回', back, true]],
  )
}
function result() {
  const win = g.end === 'win',
    k = cfg[g.lastHit],
    report = win
      ? rank === 1
        ? '本机最佳'
        : rank > 0 && rank <= 10
          ? '本机第 ' + rank + ' 名'
          : '三英尽破'
      : '击破 ' + (3 - g.enemies.length) + ' 将'
  const tip = win
    ? g.damage
      ? '下次试试无伤取胜'
      : '雪上无痕　无伤取胜'
    : k?.index === 13
      ? '张飞怒喝不可格挡，冲锋穿出墨圈。'
      : '倒在' + (k ? names[k.id] + '的' + k.name : '围攻') + '下。金闪时迎击，弹反后接出戟。'
  panel(
    'result',
    win ? '一骑无双' : '败北',
    '<p>' +
      difficulty(g.mode) +
      '　' +
      report +
      '</p><strong>' +
      fmt(g.time) +
      '</strong><p>弹反 ' +
      g.parries +
      '　格挡 ' +
      g.blockCount +
      '　最高连击 ' +
      g.best +
      '</p><p>' +
      tip +
      '</p>' +
      (volatile ? '<p>存档不可用，成绩仅保留在当前页。</p>' : ''),
    [
      ['再战', () => start(false, true), true],
      ['计时榜', top],
      ['归营', home],
    ],
  )
}
const gallery = app.gallery
function inspect(id) {
  mode = 'gallery'
  gallery.id = id
  gallery.theta = -0.72
  gallery.hold = 1
  gallery.clip = -1
  $('heroName').textContent = names[id]
  $('styleName').textContent = ['温侯　奉先', '皇叔　玄德', '美髯公　云长', '燕人　翼德'][id]
  $('weaponName').textContent = ['方天画戟　赤兔马', '雌雄双股剑', '青龙偃月刀', '丈八蛇矛'][id]
  $('motions').replaceChildren()
  for (const k of [
    [0, 5, 2, 3, 4],
    [6, 7, 8],
    [9, 10, 11],
    [12, 13, 14],
  ][id]) {
    const b = document.createElement('button')
    b.textContent = cfg[k].name
    b.onclick = () => {
      gallery.clip = k
      gallery.start = t
      gallery.hold = 3.3
    }
    $('motions').append(b)
  }
  ;[...$('selectHero').children].forEach((e, j) => e.classList.toggle('sel', j === id))
  show()
}
names.forEach((x, i) => {
  const b = document.createElement('button')
  b.textContent = x
  b.onclick = () => inspect(i)
  $('selectHero').append(b)
})
$('inspect').onclick = () => inspect(0)
$('closeGallery').onclick = home
$('zoom').onclick = () => {
  gallery.zoom = +!gallery.zoom
  $('zoom').textContent = gallery.zoom ? '全身' : '近观'
}
let pointer = null
$('arena').addEventListener('pointerdown', (e) => {
  if (mode !== 'gallery') return
  pointer = { x: e.clientX, id: e.pointerId }
  $('arena').setPointerCapture(e.pointerId)
})
$('arena').addEventListener('pointermove', (e) => {
  if (mode !== 'gallery' || pointer?.id !== e.pointerId) return
  gallery.theta += ((e.clientX - pointer.x) * 5) / innerWidth
  pointer.x = e.clientX
  gallery.hold = 5
})
$('arena').addEventListener('lostpointercapture', () => (pointer = null))
$('begin').onclick = () => start()
$('load').onclick = () => start(true)
$('pause').onclick = pause
$('top').onclick = top
$('help').onclick = help
$('aim').onclick = () => {
  g.cycle()
  app.rig.ttl = 0
  hud.hint(g.lock ? '锁定 ' + names[g.lock] : '自动择敌', 1)
}
$('audio').onclick = () => {
  profile.mute = !profile.mute
  commit()
  music.play(true, profile.mute)
  show()
}
$('audio').oncontextmenu = (e) => e.preventDefault()
for (const i of [0, 1])
  $(i ? 'hard' : 'standard').onclick = () => {
    profile.mode = i
    commit()
    show()
  }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause()
    music.play(false, profile.mute)
  }
  last = performance.now()
})
window.addEventListener('blur', () => {
  input.reset()
  pause()
})
window.addEventListener('pagehide', () => {
  pause()
  save()
})
let reflow = false
window.addEventListener('resize', () => {
  reflow = true
  app.size()
  // Only positions from the old touch surface need releasing.
  input.reset(mode === 'play')
  paint(0, 0)
})
function paint(d, visual = d) {
  app.render(g, t, d, mode, () => fx.tick(g, t, visual))
  if (mode !== 'home' && mode !== 'gallery') {
    hud.draw(g, visual)
    director.frame(g, visual, mode === 'play')
  }
}
function frame(now) {
  const elapsed = Math.max(0, (now - last) / 1000)
  last = now
  let d = Math.min(0.07, elapsed)
  const resized = reflow
  reflow = false
  if (mode === 'play') {
    // A foreground swap-chain rebuild (including a rotation while a key
    // is held) may miss many frames. Only losing focus should open pause.
    if (document.hidden) {
      pause()
      return requestAnimationFrame(frame)
    }
    debt += elapsed > 1.2 ? (resized ? 0 : 0.1) : elapsed
    while (debt >= dt && !g.end) {
      g.tick(input.input())
      debt -= dt
    }
    if (g.time - checkpoint >= 2) save()
    music.hoof(g.p)
    if (g.freeze > 0) d = 0
  } else if (mode === 'end' && !dialog) {
    ending += d
    for (const a of g.units) if (!a.hp) a.fallen += d
    if (ending > 0.95) result()
  } else if (mode === 'pause' || dialog) {
    requestAnimationFrame(frame)
    return
  }
  t += d
  paint(d, Math.min(0.46, elapsed) * (g.freeze > 0 ? 0.71 : 1))
  requestAnimationFrame(frame)
}
home()
paint(0)
$('boot').hidden = true
last = performance.now()
requestAnimationFrame(frame)
