import { nearTent, expandSave, district } from './map.js'
import { gifts, conversations } from './sim.js'
import { encode, decode } from './checkpoint.js'
import { icon, token, badge, dress } from './interface.js'
import { forecast } from './weather.js'
import { repair, mission, chapters, chapterText } from './trail.js'
import { logbook } from './journal.js'
import { engine, start, recipes, offerings, seasons, events, need, pals, dist, fire, bell } from './sim.js'
import { species, stock } from '../slice/bestiary.js'
import { stage } from './view.js'
import { sound } from './audio.js'
const $ = (id) => document.getElementById(id),
  txt = (id) => stock[id - 1][1]
const previous = new Map()
const html = (id, v) => {
  if (previous.get(id) !== v) {
    $(id).innerHTML = v
    previous.set(id, v)
  }
}
dress()
const key = 'nini-forest-v1-'
function hash(text) {
  let n = 17
  for (const c of text) n = (Math.imul(n, 31) + c.charCodeAt(0)) | 0
  return n
}
let rev = 0,
  s,
  storage = true
try {
  for (let i of [0, 1]) {
    try {
      const data = JSON.parse(localStorage.getItem(key + i))
      if (data && data.ver > rev && hash(data.json) === data.hash) {
        const state = JSON.parse(data.json)
        if (expandSave(state, start())) {
          s = state
          rev = data.ver
        }
      }
    } catch {}
  }
} catch {
  storage = false
}
const resume = !!s
s ??= start()
function save() {
  if (mode === 'title') return
  const json = JSON.stringify(s)
  try {
    localStorage.setItem(key + (++rev % 2), JSON.stringify({ ver: rev, hash: hash(json), json }))
  } catch {
    storage = false
  }
}
const mx = sound(masters),
  q = engine(s, notify),
  game = stage($('scene'), s, q)
let mode = 'title',
  last = performance.now(),
  lastSave = 0,
  mess = 0,
  way,
  lastUpdate = -1,
  pausedAt = 0
let keys = new Set(),
  stick = [0, 0],
  pointer = null
const names = ['体力', '餐数', '营火', '灯油'],
  max = [100, 6, 160, 96]
function notice(t, seconds = 2.45) {
  $('msg').textContent = t
  $('msg').hidden = false
  mess = s.time + seconds
}
function notify(e) {
  if (e.sound === 'guard') {
    mx.play('guard', e.target, s, false)
    return
  }
  if (e.sound === 'talk' || e.sound === 'sleep') {
    panel(e.sound)
    return
  }
  if (e.target?.kind === 'node') lastUpdate = -1
  if (e.sound === 'bell' || e.sound === 'final') echoUntil = s.time + 2.65
  mx.play(e.sound, e.target, s, mode !== 'run')
  game.effect(e)
  notice(e.text + (e.id ? '  ' + txt(e.id) : ''), ['bell', 'final', 'alarm'].includes(e.sound) ? 4 : 2.33)
  if (e.id || e.target?.kind === 'mob') $('msg').insertAdjacentHTML('afterbegin', token(e.id || 49 + e.target.id))
  if (e.sound === 'letter' || e.sound === 'home') panel(e.sound)
  if (e.sound === 'seal' || e.sound === 'relay') save()
  if (e.sound === 'down') panel('down')
  if (e.sound === 'final' && s.years === 1) panel('final')
  if (['bell', 'final', 'gift', 'craft', 'fall', 'fire', 'down'].includes(e.sound)) save()
}
const fmt = (t) => Math.floor(t / 60) + '分' + String(Math.floor(t % 60)).padStart(2, '0') + '秒'
if (matchMedia('(prefers-reduced-motion: reduce)').matches) s.dim = true
if (resume) {
  $('start').textContent = '继续第 ' + s.night + ' 夜'
  html('story', '巡灯 ' + s.trail.seals + ' / 600　·　松子在等你')
}
$('start').insertAdjacentHTML('afterbegin', icon('paw'))
function resetKeys() {
  keys.clear()
  stick = [0, 0]
  pointer = null
  $('thumb').style.transform = 'none'
}
let intent = null,
  combatUntil = 0,
  echoUntil = 0,
  pressed = ''
const heard = () => s.marks.includes(s.season)
function replaySteps() {
  if (s.time < echoUntil) return
  echoUntil = s.time + 2.65
  mx.play('echo', bell, s, false)
  game.effect({ sound: 'echo', target: bell })
  notice('钟声里，又传来了脚步声。')
}
const landmark = (v) => v?.kind === 'bell' || v?.kind === 'post'
function stopTravel() {
  intent = way = null
  q.cancel()
}
function approach(v) {
  stopTravel()
  intent = v
  if (dist(s.p, v) > 0.84) {
    way = v
    q.approach(v)
  } else s.p.yaw = Math.atan2(v.x - s.p.x, v.z - s.p.z)
}
function confirmLandmark(v) {
  if (dist(s.p, v) > 1.17) {
    approach(v)
    return
  }
  if (s.cool > 0) return
  stopTravel()
  q.interact(v)
}
function waiting(w) {
  if (w.type === 2) return '退潮还要 ' + Math.ceil(50 - q.span()) + ' 秒'
  if (w.type === 8 && q.span() < 40) return '再守 ' + Math.ceil(40 - q.span()) + ' 秒'
  return w.hint
}
function canKindle(w) {
  return (w.relay && !w.leg) || w.ready || w.paid
}
function atPost() {
  const v = q.station()
  return v && dist(v, s.p) <= 1.17 ? v : null
}
function dogJob() {
  const w = mission(s)
  if (s.dog.mode === 'follow' && w.active && !w.paid && !w.ready && dist(s.p, w.point) < 1.5 && q.scent(w.item))
    return w.item
  return 0
}
function command() {
  q.whistle(dogJob())
}
function rescueGoal() {
  if (!s.dark || q.safe()) return
  if (s.lit && s.dog.mode !== 'follow') return ['松子带着灯', 'recall']
  if (s.fire > 0) return ['黑潮 · 回营火边', { ...fire, kind: 'refuge' }]
  if (s.bag[18] || s.bag[17]) return ['营火已灭，快生火', fire]
  if (s.oil <= 0 && where(13)) return ['灯灭了，快取松脂', where(13)]
  if (s.oil > 0) return ['走到松子的灯下', { ...s.dog, kind: 'refuge' }]
  return ['捡柴重新生火', where(18) || where(45)]
}
function aid() {
  const g = rescueGoal()
  if (!g) return false
  const v = g[1]
  if (v === 'recall') q.whistle()
  else if (v?.kind === 'refuge') approach(v)
  else travel(v)
  return true
}
function travel(v) {
  if (v?.kind === 'tent') {
    if (!nearTent(s.p)) {
      notice('先走到帐篷旁，再点帐篷休息')
      return
    }
    q.interact(v)
    return
  }
  if (!v) {
    notice('还在生长，换个地方试试')
    return
  }
  if (v.kind === 'refuge') {
    approach(v)
    return
  }
  if (landmark(v)) {
    const w = mission(s)
    if (dist(s.p, v) <= 1.17 && (v.kind === 'bell' || w.ready || (w.relay && !w.leg))) confirmLandmark(v)
    else approach(v)
    return
  }
  if (v.kind === 'mob') {
    if (dist(v, s.p) < 2.56) {
      stopTravel()
      q.act()
    } else notice('靠近后点攻击，可可会收伞挥击')
    return
  }
  if (v.kind && dist(v, s.p) <= 1.17) {
    stopTravel()
    if (s.cool <= 0) q.interact(v)
    else q.buffer(v)
    return
  }
  way = v
  q.go(v, !!v.kind)
}
function action(from = '') {
  if (mode !== 'run') return
  const v = selected()
  if (s.cool > 0) {
    // Queue at most one more chop on the same tree. Never carry a button
    // press across a target change into combat, spending or a conversation.
    if (
      !s.attack &&
      v.id === 45 &&
      v.kind === 'node' &&
      v.hits &&
      dist(v, s.p) <= 1.17 &&
      (!from || from === label(v)) &&
      !rescueGoal()
    )
      travel(v)
    return
  }
  // A late tap or a long press across a label change must never spend an item.
  if (v.kind !== 'mob') {
    if (from && from !== $('act').textContent) return
    if ((landmark(v) || v.kind === 'fire') && (s.time < combatUntil || $('act').classList.contains('combat')))
      return
    if (aid()) return
    if ((landmark(v) || v.kind === 'fire') && $('act').textContent !== label(v)) {
      hud(v)
      return
    }
    if (v.kind === 'bell' && heard()) {
      replaySteps()
      return
    }
  }
  if (landmark(v)) {
    if (v.kind === 'post' && dist(s.p, v) <= 1.17 && !canKindle(mission(s))) {
      panel('log')
      return
    }
    confirmLandmark(v)
    return
  }
  if (label(v) === '劈柴') {
    panel('craft')
    return
  }
  if (v.kind !== 'mob' || !s.attack) stopTravel()
  q.act()
}
function where(id, fruit = false) {
  return q.nearest(s.nodes.filter((n) => n.id === id && q.enabled(n) && (!fruit || !n.hits)))
}
function basics() {
  const [id, n] = offerings[s.season]
  const done = s.marks.includes(s.season)
  if (s.lesson < 2) {
    const v = where(45)
    return [
      v?.hits === 2
        ? '最后一斧，收下原木'
        : v?.hits
          ? '再砍两斧，收下原木'
          : s.season === 0
            ? '先砍果树，震落苹果'
            : '先砍果树，震落果子',
      v,
    ]
  }
  if (s.lesson === 2 && s.bag[17]) return ['劈柴，准备添火', 'craft']
  if (s.lesson < 4)
    return s.bag[18] || s.bag[17] ? ['给营火添一束柴', fire] : ['找一束干柴', where(18) || where(45)]
  if (s.fire < 22)
    return s.bag[18] || s.bag[17] ? ['快给营火添柴', fire] : ['火快灭了，收集干柴', where(18) || where(45)]
  if (!done) {
    if (s.bag[39]) return ['用钟舌修钟，恢复体力', bell]
    if (need(s, { [id]: n })) return ['用' + n + '份' + txt(id) + '敲响' + seasons[s.season] + '钟', bell]
    if (id === 26 && s.bag[11] >= 2) return ['编绳，修复钟摆', 'craft']
    if ((id === 26 || id === 18) && !s.reward) return ['去找' + species[pals[s.season]][1] + '领礼物', s.friend]
    if (id === 18 && s.bag[17]) return ['劈柴，融化钟座', 'craft']
    return [
      '寻找' + txt(id) + ' × ' + n + '，敲响季节钟',
      id === 1 ? where(45, true) : where(id === 26 ? 11 : id),
    ]
  }
  if (!s.reward) return ['和' + species[pals[s.season]][1] + '说话', s.friend]
  if (s.oil < 22) return s.bag[13] || s.bag[40] ? ['为松子补充灯油', 'bag'] : ['寻找松脂，给松子添油', where(13)]
  if (s.food <= 2 && [1, 2, 3, 4, 7, 31, 32].some((i) => s.bag[i])) return ['吃点东西，备好口粮', 'bag']
  if (s.food <= 2) return ['采集蓝莓，备好口粮', where(3) || where(7)]
  if (s.fire < 108)
    return s.bag[18] || s.bag[17] ? ['补足炉料，准备过夜', fire] : ['寻找干柴', where(18) || where(45)]
  return ['探索矿脉，准备下一季', where(46)]
}
function goal() {
  const emergency = rescueGoal()
  if (emergency) return emergency
  const w = mission(s)
  if (intent?.kind === 'bell' && !s.marks.includes(s.season)) return ['守林钟 · ' + seasons[s.season], bell]
  if (atPost() && (!w.relay || w.leg) && !w.ready) {
    if (w.paid) return [w.type === 2 ? waiting(w) : w.name + ' · 可交料', w.point]
    if (w.type === 2) return [waiting(w), 'log']
    return [w.task + ' · 查看条件', 'log']
  }
  if (w.leg) return ['接力 · ' + w.name + ' ' + w.seconds + ' 秒', w.point]
  if (w.active && s.marks.includes(s.season) && s.reward && s.fire >= 22) {
    if (w.ready) return [w.name + (w.relay ? ' · 引火接力' : ' · 试炼点灯'), w.point]
    if (w.paid) return [w.name + ' · 交' + txt(w.item) + ' × ' + w.quantity, w.point]
    return [w.task + ' · 查看巡灯簿', 'log']
  }
  return basics()
}
function selected() {
  const m = q.foe()
  if (m) return m
  if (intent?.kind === 'bell' && !s.marks.includes(s.season) && dist(s.p, bell) <= 1.17) return bell
  const post = atPost()
  if (post && (intent?.kind === 'post' || mission(s).ready || mission(s).paid)) return post
  const near = q.nearest()
  // The fire and bell have overlapping reach. Reserve the bell side for the story.
  if (
    near.kind === 'fire' &&
    s.lesson >= 4 &&
    s.fire >= 22 &&
    dist(s.p, bell) <= 1.17 &&
    (heard() || basics()[1] === bell)
  )
    return bell
  return near
}
function label(v) {
  if (v.kind === 'post') {
    const w = mission(s)
    return w.relay && !v.leg
      ? '引火'
      : w.ready
        ? '点灯'
        : w.paid
          ? '交' + txt(w.item) + '×' + w.quantity
          : '看条件'
  }
  if (v.kind === 'fire') return s.lesson === 2 && s.bag[17] ? '劈柴' : s.fire ? '添柴' : '生火'
  if (v.kind === 'bell') return heard() ? '听回声' : '敲钟'
  if (v.kind === 'friend') return '交谈'
  if (v.kind === 'mob') return '攻击'
  return v.id === 45 ? ['砍果树', '再砍一斧', '放倒果树'][v.hits] : v.id === 46 ? '采矿' : '采' + txt(v.id)
}
$('homePath').onclick = () => {
  if (mode === 'run') travel({ x: 0, z: 1.13 })
}
function hud(v) {
  $('homePath').hidden = Math.hypot(s.p.x, s.p.z) < 5.85
  if (!$('homePath').hidden) html('homePath', district(s.p) + ' · 回营')
  const span = q.span(),
    tide = span >= 24 && span < 50
  const date = seasons[s.season] + '　' + s.night + ' 夜　<b>' + Math.ceil(60 - span) + 's</b>'
  $('date').classList.toggle('danger', tide)
  const wx = forecast(s),
    sky = tide
      ? 'moon'
      : wx.storm
        ? 'storm'
        : wx.snow
          ? 'snow'
          : wx.rain
            ? 'rain'
            : wx.leaves > 0.7
              ? 'leaf'
              : wx.wind > 0.46
                ? 'wind'
                : 'moon'
  html(
    'date',
    icon(sky) +
      '<strong>' +
      date +
      '</strong><span>' +
      (tide
        ? s.dark
          ? q.safe()
            ? '黑潮 · 安全'
            : s.oil
              ? '黑潮 · 靠近光'
              : '黑潮 · 灯灭'
          : '黑潮 ' + Math.ceil(32 - span) + 's'
        : wx.name) +
      ' · 钟声 ' +
      s.marks.length +
      '/4</span>',
  )
  const marks = [icon('hp'), token(1), icon('flame'), icon('oil')]
  html(
    'vitals',
    [s.hp, s.food, Math.ceil(s.fire), Math.ceil(s.oil)]
      .map(
        (x, i) =>
          '<div class="' +
          (x < max[i] * 0.2 ? 'low' : '') +
          '">' +
          marks[i] +
          '<span>' +
          names[i] +
          ' ' +
          x +
          '</span><i><b style="width:' +
          Math.round((100 * x) / max[i]) +
          '%"></b></i></div>',
      )
      .join(''),
  )
  const [text, to] = goal()
  const offer = to?.kind === 'post' && label(to).startsWith('交')
  const symbol = offer
    ? token(mission(s).item)
    : to?.kind === 'refuge'
      ? icon('flame')
      : to?.kind
        ? badge({ ...to, face: pals[s.season] })
        : icon('book')
  const near = landmark(to) && dist(to, s.p) <= 1.17
  const verb = to === 'recall' ? '召回' : typeof to === 'string' ? '查看' : near ? label(to) : '前往'
  const prompt = near && verb !== '看条件' ? verb : ''
  html('quest', symbol + text + '<em>' + verb + '</em>')
  $('quest').dataset.action = prompt
  const w = mission(s)
  $('log').hidden = s.lesson < 5
  if (!$('log').hidden)
    html(
      'log',
      icon('book') +
        (w.leg
          ? '接力 ' + w.seconds + ' 秒'
          : s.trail.last === s.night
            ? '已点 ' + s.trail.seals
            : '巡灯 ' + s.trail.seals),
    )
  const urgent = v.kind !== 'mob' && rescueGoal()
  const name = urgent
    ? to === 'recall'
      ? '召回松子'
      : to?.kind === 'fire'
        ? '生火'
        : to?.kind === 'refuge'
          ? '回到光里'
          : to?.id === 13
            ? '取松脂'
            : '找柴火'
    : label(v)
  if (v.kind === 'mob' || s.attack) combatUntil = s.time + 1.05
  $('act').classList.toggle('combat', v.kind === 'mob' || !!s.attack)
  html(
    'act',
    s.attack
      ? icon('closed') + '挥击中'
      : (urgent
          ? icon('oil')
          : v.kind === 'post' && name.startsWith('交')
            ? token(w.item)
            : name === '劈柴'
              ? token(18)
              : badge({ ...v, face: pals[s.season] })) + name,
  )
  html('fold', icon(s.open ? 'closed' : 'open') + (s.open ? '收伞' : '撑伞'))
  const item = dogJob()
  const eta = s.dog.trip ? Math.ceil(s.dog.trip.home - s.time) : 0
  const paw = eta > 0 ? '<span class="eta">' + eta + 's</span>' : icon('paw')
  html('dog', paw + (s.dog.mode !== 'follow' ? '召回' : item ? '找' + txt(item) : '寻物'))
  $('msg').hidden = s.time > mess || !mess
  $('fear').hidden = s.fear < 2
  if (!$('fear').hidden)
    $('fear').textContent =
      '惊惧 ' +
      Math.round(s.fear) +
      (s.dark
        ? q.safe()
          ? '　已在光里'
          : s.oil <= 0
            ? '　灯灭了'
            : '　回到光里'
        : s.season === 3 && !s.open
          ? '　撑伞避热'
          : '　平静中')
}
function run() {
  pausedAt = 0
  mode = 'run'
  $('hud').hidden = false
  $('title').hidden = true
  $('shade').hidden = true
  last = performance.now()
  lastUpdate = -1
  hud(selected())
  mx.start()
  save()
  if (s.down) panel('down')
  else if (s.talk) panel('talk')
  else if (s.page) panel(s.page)
}
let pendingCamp
function panel(type, scroll = 0, msg = '') {
  const changed = type !== mode
  $('shade').dataset.scene = type
  mode = type
  s.page = ['letter', 'home', 'final', 'sleep'].includes(type) ? type : null
  resetKeys()
  stopTravel()
  save()
  $('hud').hidden = true
  $('shade').hidden = false
  const btn = (id, name, cls = '') => '<button id="' + id + '" class="' + cls + '">' + name + '</button>'
  const head = (t) =>
    '<header class="row"><h2>' +
    icon(type === 'pause' ? 'moon' : 'book') +
    t +
    '</h2>' +
    btn('resume', '继续', 'gold') +
    '</header>'
  const line = (a, b, op, n) =>
    '<div class="row line">' +
    (n ? '<div class="tile">' + token(n) + '</div>' : '') +
    '<div>' +
    a +
    '<span>' +
    b +
    '</span></div>' +
    op +
    '</div>'
  const desc =
    '<p class="stats"><span>守夜 ' +
    fmt(s.run) +
    '</span><span>最佳 ' +
    fmt(s.best) +
    '</span><span>钟声 ' +
    s.marks.length +
    ' / 4</span><span>巡灯 ' +
    s.trail.seals +
    ' / 600</span><span>礼物 ' +
    s.gifts +
    ' 件</span><span>驱赶 ' +
    s.repel +
    ' 次</span></p>'
  let body = ''
  const hub = ''
  if (type === 'sleep') {
    body =
      '<h2>' +
      icon('moon') +
      '帐篷小憩</h2><p>可可和松子睡着了。营火、灯油和夜晚都停在这里。</p>' +
      btn('resume', '起床出发', 'wide gold') +
      btn('campCode', '备份营地码', 'wide')
  }
  if (type === 'talk') {
    const i = s.talk.line,
      lines = conversations[s.season],
      last = i === lines.length - 1
    body =
      '<div class="row"><strong>' +
      (i % 2 ? '可可' : species[pals[s.season]][1]) +
      '</strong><small>' +
      (i + 1) +
      ' / ' +
      lines.length +
      '</small></div><p>' +
      lines[i] +
      '</p><div class="row">' +
      btn('leave', '稍后再聊') +
      btn('nextLine', last ? '收下' + txt(gifts[s.season]) : '下一句', 'gold') +
      '</div>'
  }
  if (type === 'pause')
    body =
      head('松林小憩') +
      hub +
      desc +
      ['配乐', '音效']
        .map(
          (n, i) =>
            '<label>' +
            n +
            '<input type="range" min="0" max="100" value="' +
            Math.round(mx.volume[i] * 100) +
            '" data-mix="' +
            i +
            '"></label>',
        )
        .join('') +
      '<p class="muted">' +
      (storage ? '进度已保存在这台设备的当前浏览器。' : '浏览器存储不可用，关闭后可能丢失进度。') +
      '</p>' +
      btn('campCode', '营地码 · 备份与续玩', 'wide') +
      btn('dim', s.dim ? '雷光已关' : '雷光已开', 'wide') +
      btn('help', '守林笔记', 'wide') +
      btn('restart', '重新出发', 'wide')
  if (type === 'campCode')
    body =
      head('营地码') +
      '<p>保存下方文字，换设备或进度丢失时可粘贴续玩。</p><textarea id="campOut" aria-label="当前营地码" readonly>' +
      encode(s) +
      '</textarea>' +
      btn('selectCode', '选中营地码', 'wide') +
      '<p>粘贴以前的营地码</p><textarea id="campIn" aria-label="输入营地码" maxlength="900" placeholder="COCO1-"></textarea><p id="campNote" aria-live="polite"></p>' +
      btn('previewCode', '查看要恢复的营地', 'wide gold') +
      btn('backPause', '返回暂停页', 'wide')
  if (type === 'confirmCamp')
    body =
      head('确认续玩') +
      '<p>恢复第 ' +
      pendingCamp.night +
      ' 夜的营地，点灯 ' +
      pendingCamp.trail.seals +
      ' 盏，钟声 ' +
      pendingCamp.marks.length +
      ' / 4。</p><p>将替换当前旅程，保留背包与建设，从该夜起点回营。营地码续玩不提交成绩和成就。重新出发可恢复计榜。</p>' +
      btn('loadCode', '确认替换并续玩', 'wide gold') +
      btn('backPause', '取消', 'wide')
  if (type === 'restart')
    body =
      '<h2>重新出发？</h2><p>将清空巡灯、背包、建筑和钟声，从第一夜开始。保留最佳时间。</p>' +
      btn('resume', '继续原旅程', 'gold wide') +
      btn('confirm', '确认重开', 'wide')
  if (type === 'down')
    body =
      '<h2>松子找到了可可</h2><p>沿着爪印，回到帐篷。保留物资、建筑与钟声，这一段连续守夜时间重新计算。</p>' +
      desc +
      btn('rescue', '跟松子回营', 'gold wide')
  if (type === 'final')
    body =
      '<small>FOUR BELLS</small><h2>林外的回答</h2><p>四声钟穿过林海。远处的灯，一盏一盏亮了。</p><p>“爸爸，听得到吗？”</p><p>“听到了！我们还在路上！”</p><p>松子把鼻子贴在信箱上。沿着灯走，爸爸还在林子那头。</p>' +
      desc +
      btn('resume', '继续守林', 'wide gold')
  if (type === 'letter' || type === 'home') {
    const i = s.trail.seals / 12 - 1
    body =
      '<div class="ledger"><small>林中来信　' +
      (i + 1) +
      ' / 50</small><h2>' +
      (type === 'home' ? '三双脚印' : chapters[Math.floor(i / 5)][0]) +
      '</h2><p>' +
      chapterText(i) +
      '</p><p class="muted">炉料增加 35，灯油增加 22。' +
      (i === 0
        ? '巡灯簿解锁三件随身装备。'
        : i % 5 === 4 && type !== 'home'
          ? '下一章 · ' + chapters[mission(s).c][0] + '。' + chapters[mission(s).c][1]
          : '') +
      '</p></div>' +
      btn('resume', type === 'home' ? '继续守林' : '收好纸条', 'wide gold')
  }
  if (['bag', 'craft', 'help', 'log'].includes(type)) {
    body =
      head('守林笔记') +
      '<div class="tabs">' +
      ['bag', 'craft', 'help', 'log']
        .map((v, i) => btn('tab-' + v, ['物资', '制作', '归途', '巡灯'][i], type === v ? 'gold' : ''))
        .join('') +
      '</div><div class="muted" id="hint">' +
      (msg || '四季钟声 ' + s.marks.length + ' / 4　收集物资，守住营火') +
      '</div>'
    if (type === 'log') body += logbook(s, txt)
    if (type === 'bag') {
      body +=
        '<p class="muted">新鲜食材、草药和清水各存 5 份，储物箱提升至 10 份。多出的分给旅人。干粮与加工品另存。</p>'
      const usable = [1, 2, 3, 4, 6, 7, 8, 9, 13, 15, 16, 31, 32, 33, 34, 36, 40]
      body += Object.keys(s.bag)
        .map(Number)
        .filter((i) => s.bag[i])
        .map((i) =>
          line(
            txt(i) + ' × ' + s.bag[i],
            stock[i - 1][6],
            usable.includes(i)
              ? btn('use' + i, '使用')
              : i === 18
                ? btn('burn', '添柴')
                : i === 37 || i === 38
                  ? '自动装备'
                  : '材料',
            i,
          ),
        )
        .join('')
      if (s.built.length) body += '<p>营地已有　' + s.built.map(txt).join('、') + '</p>'
    }
    if (type === 'craft')
      body += recipes
        .map(([id, n, c, b], j) => {
          const needs =
            Object.entries(c)
              .map(([k, v]) => txt(k) + ' ' + (s.bag[k] || 0) + '/' + v)
              .join('　') + (b ? '　需' + txt(b) : '')
          return line(
            txt(id) + ' × ' + n,
            needs,
            s.built.includes(id)
              ? '已放置'
              : btn('make' + j, '制作', need(s, c) && (!b || s.built.includes(b)) ? 'gold' : ''),
            id,
          )
        })
        .join('')
    if (type === 'help')
      body +=
        '<p>爸爸进了没有白天的森林。敲响四季的守林钟，给迷路的人一条回家的路。</p>' +
        offerings
          .map(([i, n], j) =>
            line(
              seasons[j] + '　' + txt(i) + ' × ' + n,
              species[pals[j]][1] + ' · 每季送一份礼物',
              s.marks.includes(j) ? '已响' : s.season === j ? '当季' : '待响',
              49 + pals[j],
            ),
          )
          .join('') +
        '<p>走到帐篷附近，点帐篷就能睡觉。点绿色叹号，与朋友聊完后收下礼物。点目标或场景里的物件，可可会自己走近。到钟前再敲钟，灯前选点灯或交料。灯边缺少的采集物，可叫松子去找。左手摇杆移动，右手按动作。西边找草药，北边挖矿，东岸汲水，南林拾柴。</p><p>一夜 60 秒，4 夜换季。夜末吃一餐，没备餐会自动吃背包里的食物。冬季多添柴，春雨中搭桥，夏天撑伞避热。每年四声齐了还可以继续。</p><p>黑潮时靠近火堆、松子的灯或发光脚印。松子会带灯跑远，寻物往返约 15 秒。再按召回可让它立刻折返。松脂能加油。敌人扑来时走出红圈，或按攻击自动收伞挥击。提前收伞，出手更快。注意头顶血条，大块头需要连续挥击。</p><p class="muted">键盘用 WASD 或方向键移动，空格动作，Q 指挥松子，E 切换伞，B 背包，L 巡灯簿，Esc 暂停。</p>'
  }
  if (['down', 'restart', 'final', 'letter', 'home'].includes(type))
    body =
      '<div class="sigil">' +
      token({ down: 40, restart: 45, final: 48, letter: 65, home: 48 }[type]) +
      '</div>' +
      body
  if (['down', 'final', 'letter', 'home'].includes(type)) body += hub
  $('card').dataset.page = type
  $('card').innerHTML = body
  $('card').scrollTop = scroll
  if (changed && type !== 'final' && !['down', 'letter', 'home'].includes(type)) mx.pause()
  if (['final', 'down', 'letter', 'home'].includes(type)) pausedAt = performance.now() + 2750
}
$('card').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const id = b.id,
    pos = $('card').scrollTop
  if (id === 'nextLine' && mode === 'talk') {
    q.finishLine()
    if (s.talk) {
      panel('talk')
      return
    }
    run()
    return
  }
  if (id === 'leave' && mode === 'talk') {
    delete s.talk
    run()
    return
  }
  if (id === 'backPause' || id === 'campCode') {
    pendingCamp = null
    panel(id === 'campCode' ? id : 'pause')
    return
  }
  if (id === 'selectCode') {
    $('campOut').focus()
    $('campOut').select()
    $('campOut').setSelectionRange(0, $('campOut').value.length)
    $('campNote').textContent = '已选中，请用系统复制功能保存。'
    return
  }
  if (id === 'previewCode') {
    pendingCamp = decode($('campIn').value)
    if (!pendingCamp) {
      $('campNote').textContent = '营地码不完整，请检查后重试。'
      $('campNote').scrollIntoView({ block: 'center' })
      return
    }
    panel('confirmCamp')
    return
  }
  if (id === 'loadCode' && pendingCamp) {
    const { dim, best, forageBest } = s
    Object.keys(s).forEach((k) => delete s[k])
    Object.assign(s, pendingCamp, { dim, best, forageBest })
    pendingCamp = null
    combatUntil = echoUntil = mess = 0
    pressed = ''
    run()
    return
  }
  if (id.startsWith('tab-')) {
    panel(id.slice(4))
    return
  }
  if (id === 'dim') {
    s.dim = !s.dim
    panel('pause', pos)
    return
  }
  if (id === 'route') {
    const v = q.station()
    run()
    if (v) approach(v)
    return
  }
  if (id.startsWith('fix')) {
    const ok = repair(s, +id.slice(3))
    panel('log', pos, ok ? '林道已修复' : '材料不足')
    return
  }
  if (id.startsWith('kit')) {
    s.trail.kit = +id.slice(3)
    panel('log', pos)
    return
  }
  if (id === 'confirm') {
    combatUntil = echoUntil = 0
    pressed = ''
    const best = s.best,
      dim = s.dim,
      forageBest = s.forageBest
    Object.keys(s).forEach((k) => delete s[k])
    Object.assign(s, start(), { best, dim, forageBest })
    mess = 0
    run()
    save()
    return
  }
  if (id === 'rescue') {
    q.rescue()
    run()
    return
  }
  if (id === 'resume') {
    s.page = null
    run()
    return
  }
  if (id === 'burn') {
    run()
    travel(fire)
    return
  }
  if (id.startsWith('make')) {
    const j = Number(id.slice(4)),
      done = q.craft(j)
    panel('craft', pos, done ? '已制作 ' + txt(recipes[j][0]) : '还缺材料或设施')
    $('hint').textContent = done ? '制作完成' : '还缺材料或设施'
    if (!done) {
      $('make' + j).textContent = '材料不足'
    } else if ($('make' + j)) $('make' + j).textContent = '已制作'
    if (done && j === 0 && s.lesson === 3) run()
    return
  }
  if (id.startsWith('use')) {
    const i = Number(id.slice(3)),
      ok = q.eat(i)
    panel('bag', pos, ok ? '使用了' + txt(i) : '现在不需要')
    if ($('use' + i)) $('use' + i).textContent = ok ? '已用' : '暂不需要'
    return
  }
  if (['bag', 'craft', 'help', 'restart'].includes(id)) panel(id)
}
$('card').oninput = (e) => {
  if (e.target.dataset.mix) mx.levels(+e.target.dataset.mix, e.target.value / 100)
}
$('start').onclick = () => {
  run()
  mx.play('dawn')
}
$('pause').onclick = () => panel('pause')
$('log').onclick = () => panel('log')
$('pack').onclick = () => panel('bag')
$('quest').onclick = () => {
  if (aid()) return
  const [, v] = goal()
  if (typeof v === 'string') panel(v)
  else if (landmark(v)) {
    if ($('quest').dataset.action === label(v)) confirmLandmark(v)
    else approach(v)
  } else travel(v)
}
$('act').onpointerdown = () => {
  pressed = $('act').textContent
}
$('act').onpointercancel = () => {
  pressed = ''
}
$('act').onclick = (e) => {
  action(e.detail ? pressed : '')
  pressed = ''
}
$('dog').onclick = command
$('fold').onclick = q.toggle
const pad = $('stick')
function drag(e) {
  if (e.pointerId !== pointer) return
  const r = pad.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2
  const d = Math.hypot(x, y),
    a = Math.min(d, r.width * 0.27)
  stick = d < 5 ? [0, 0] : [x / d, y / d]
  $('thumb').style.transform = 'translate(' + a * stick[0] + 'px,' + a * stick[1] + 'px)'
}
pad.onpointerdown = (e) => {
  pointer = e.pointerId
  pad.setPointerCapture(pointer)
  stopTravel()
  drag(e)
}
pad.onpointermove = drag
pad.onpointerup =
  pad.onpointercancel =
  pad.onlostpointercapture =
    (e) => {
      if (e.pointerId === pointer) resetKeys()
    }
// The short touch pulse is a compositor animation independent of path length,
// item cooldown or 3D draw time. Reuse one element even on rapid taps.
const pulse = document.createElement('i')
pulse.id = 'touchPulse'
$('hud').append(pulse)
let ping
$('scene').onpointerdown = (e) => {
  if (mode !== 'run' || e.button !== 0) return
  const x = e.clientX,
    y = e.clientY,
    v = game.tap(x, y)
  pulse.style.left = x + 'px'
  pulse.style.top = y + 'px'
  pulse.classList.toggle('target', !!v?.kind)
  ping?.cancel()
  if (pulse.animate)
    ping = pulse.animate(
      [
        { opacity: 1, transform: 'scale(.62)' },
        { opacity: 0, transform: s.dim ? 'scale(.83)' : 'scale(1.28)' },
      ],
      { duration: s.dim ? 140 : 260, easing: 'ease-out' },
    )
  travel(v)
}
addEventListener('keydown', (e) => {
  const c = e.code
  if (e.repeat) return
  if (mode !== 'run') {
    if (mode === 'talk' && (c === 'Enter' || c === 'Space')) {
      e.preventDefault()
      if (!e.repeat) $('nextLine').click()
      return
    }
    if (c === 'Escape' && mode === 'talk') {
      delete s.talk
      run()
      return
    }
    if (c === 'Escape' && mode !== 'title' && mode !== 'down') {
      s.page = null
      run()
    }
    return
  }
  if (c === 'Space') {
    e.preventDefault()
    action()
  }
  if (c === 'Escape') panel('pause')
  if (c === 'KeyL') panel('log')
  if (c === 'KeyB') panel('bag')
  if (c === 'KeyQ') command()
  if (c === 'KeyE') q.toggle()
  if (/^(Arrow|Key[WASD])/.test(c)) {
    e.preventDefault()
    keys.add(c)
    stopTravel()
  }
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', resetKeys)
addEventListener('resize', () => {
  lastUpdate = -1
  resetKeys()
})
addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'run') panel('pause')
})
const dir = (a, b) => Number(keys.has('Key' + a) || keys.has('Arrow' + b))
function frame(now) {
  const dt = Math.min(0.28, Math.max(0, (now - last) / 1000))
  last = now
  if (pausedAt && now >= pausedAt) {
    if (mode !== 'run') mx.pause()
    pausedAt = 0
  }
  if (mode === 'talk' || mode === 'sleep') {
    game.render(dt, false, null, null)
    return
  }
  if (!['run', 'title'].includes(mode)) {
    if (lastUpdate < 0) {
      game.render(0, false, selected(), way)
      lastUpdate = 0
    }
    return
  }
  if (mode === 'run') {
    const x = stick[0] + dir('D', 'Right') - dir('A', 'Left'),
      z = stick[1] + dir('S', 'Down') - dir('W', 'Up')
    for (let d = dt; d > 0 && mode === 'run'; d -= 1 / 40) q.step(Math.min(0.025, d), x, z)
    if (way && ((way.kind === 'node' && !q.enabled(way)) || dist(s.p, way) < (way.kind ? 0.85 : 0.061)))
      way = null
    mx.update(s)
    if (now - lastSave >= 3500) {
      save()
      lastSave = now
    }
  }
  const target = selected()
  if (mode === 'run' && (lastUpdate < 0 || s.time - lastUpdate > 0.064 || s.time < lastUpdate)) {
    hud(target)
    lastUpdate = s.time
  }
  game.render(dt, mode === 'title', target, way)
}
frame(last)
$('loading').remove()
game.renderer.setAnimationLoop(frame)
