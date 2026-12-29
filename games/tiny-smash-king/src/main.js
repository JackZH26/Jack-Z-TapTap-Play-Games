import { tr, source } from './i18n.js'
import {
  atlas,
  vehicleLeft,
  starLink,
  pathLegs,
  week,
  outing,
  collected,
  visitStops,
  marks,
  weekBest,
  todo,
  markSpecial,
  missions,
  routeSeconds,
} from './atlas.js'
import * as T from 'three'
import { makeTown } from './town.js'
import { Debris } from './physics.js'
import { character, swings } from './hero.js'
import { dashRange, probe, forecastDash, blow } from './launch.js'
import { surroundings, preloadSky, looks, launchGuide } from './view.js'
import { Sound } from './sound.js'
import { load, saveData } from './journal.js'
import { clamp, dist, weight } from './structure.js'
import { spawn, approachCars } from './streets.js'
import { Combo, chainWindow, landing, sat } from './skills.js'
import { skillArt, firelight } from './skill-art.js'
import {
  recordStage,
  stages,
  timer,
  hundredths,
  percent,
  raceKey,
  fromKey,
  resultLine,
  compareRuns,
} from './racing.js'

const $ = (s) => document.getElementById(s)
const key = 'dachui:island:2'
let limit = 220
const slotKey = (kind, budget) => (kind === 'challenge' && budget === 130 ? 'precision' : kind)
const usePrecisionResume = () => mode !== 'challenge' && !save.slots.challenge && !!save.slots.precision
function normalizeSlots() {
  save.slots ??= {}
  const prior = save.slots.challenge
  if (prior?.limit === 130 && !save.slots.precision) {
    save.slots.precision = prior
    delete save.slots.challenge
  }
}
let save = load(key)
normalizeSlots()
save.badges ??= {}
const milestones = [
  ['first', '第一阵糖雨', '拆倒第一座建筑'],
  ['chain', '一锤连倒', '让一锤带倒两座建筑'],
  ['protect', '护车小队', '车身无损拆掉十座建筑'],
  ['swift', '海风飞锤', '60 秒冲到 15,000 分'],
  ['expert', '精准落锤', '130 锤内拆掉 49 座建筑'],
  ['tidy', '颗粒不剩', '破坏度到达 100%'],
]
let targetScore = 0,
  linkHint = null,
  plan = null,
  redirected = false
let relay = 0,
  liveGuide = null,
  learn = null,
  watch = null,
  followUp = false
const remainingStops = () => 3 - collected(save).length
const nextVisit = () =>
  town.buildings.find((s) => outing[1].includes(s.name) && !collected(save).includes(s.name))
function precisionLine() {
  const best = weekBest(save)
  return '本局三站 ' + (3 - todo(town)) + '/3 · ' + (best ? '历史最少 ' + best + ' 锤' : '挑战最少锤数')
}
function weekLine() {
  const next = nextVisit()
  return save.week === week
    ? precisionLine()
    : '本周累计 ' + outing[0] + ' ' + collected(save).length + '/3' + (next ? ' · 再拆 ' + next.name : '')
}
function stageLine() {
  const n = town.cleared,
    next = stages.find((k) => k > n) || 49
  const best = save.splits?.[next]
  return '本局拆楼 ' + n + '/' + next + ' · ' + (best ? '历史最少 ' + best + ' 锤' : '挑战最少锤数')
}
function interceptLine() {
  return save.intercept ? '截车最远 ' + save.intercept.toFixed(1) + ' 米' : '冲刺截车 · 飞越 6 米撞行驶车辆'
}
function nextRushGoal() {
  const best = save.relay || 0
  return best >= 35000
    ? '金岛大师 · 最佳 ' + fmt(best) + ' 分'
    : best
      ? '双连倒最佳 ' + fmt(best) + ' 分 · 距金岛差 ' + fmt(35000 - best) + ' 分'
      : '最佳加赛 ' + (save.relayCount || 0) + '/2 · 满 15,000 分连倒两次'
}
function relayLine() {
  return relay < 2
    ? '加赛 · 单招倒两栋 ' + relay + '/2'
    : score < 35000
      ? '双连倒 · 距金岛差 ' + fmt(35000 - score) + ' 分'
      : '双连倒 · 金岛大师'
}
function award(id) {
  if (false || save.badges[id]) return
  save.badges[id] = Date.now()
  const name = milestones.find((b) => b[0] === id)[1]
  $('ribbon').textContent = '获得徽章 · ' + name
  $('ribbon')
    .getAnimations()
    .forEach((a) => a.cancel())
  $('ribbon').animate(
    [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
    { duration: 2240, fill: 'both' },
  )
}
function drawTheme(last = -1) {
  const next = Math.floor(Math.random() * (looks.length - (last >= 0 ? 1 : 0)))
  return last >= 0 && next >= last ? next + 1 : next
}
const audioPrefs = (p) => ({ music: p?.music ?? true, fx: p?.fx ?? true })
const prefs = { ...audioPrefs(save.prefs), theme: drawTheme() }
if (!false && save.game && Number.isInteger(save.game.palette) && looks[save.game.palette])
  prefs.theme = save.game.palette
const persist = () => saveData(key, save)
let lastCrossing = null,
  waitForGap = -Infinity,
  pursuitAt = 0,
  reveal = null,
  route = [],
  blockedFor = 0,
  replanAt = 0,
  trafficAt = 0,
  approaching = false,
  braking = null
preloadSky(prefs.theme)
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(62, 1, 0.043, 145)
let renderer
try {
  renderer = new T.WebGLRenderer({
    canvas: $('world'),
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
} catch {
  $('load').textContent = '请在支持 WebGL 2 的浏览器中打开'
  throw new Error('WebGL 2 unavailable')
}
const town = makeTown(),
  physics = new Debris(town),
  view = surroundings(scene, town, physics),
  hero = character(scene, view.skyLight)
const guideLine = launchGuide(scene)
const sun = new T.DirectionalLight(0xfff1de, 2.1),
  rim = new T.DirectionalLight(0xe1f8ff, 1.31)
sun.position.set(-5, 9, 6)
rim.position.set(4, 4, -8)
scene.add(new T.HemisphereLight(0xe8f6ff, 0xffdfdc, 1.64), sun, rim)
const maxScore = town.maximum
let tourLog = []
let score = 0,
  charge = 0,
  boost = false,
  clock = -1,
  roundEnded = false
const fmt = (n) => n.toLocaleString('en-US')
const progress = () => hundredths(score, maxScore)
const pct = () => percent(progress())
let reached = 0
const racing = () => ({ progress: progress(), ms: Math.round(reached * 1000) })
const ranking = () => (score ? raceKey(progress(), racing().ms) : 0)
function showClock() {
  const t = timer(active * 1000)
  if ($('timer').textContent !== t) $('timer').textContent = t
}
const sound = new Sound(prefs),
  touch = navigator.maxTouchPoints > 0
const combo = new Combo(),
  flames = firelight(scene)
let powerSound = 0
let birth = spawn(town, null, Math.random, !save.badges.protect)
let demoTime = 0,
  demoStep = 0,
  dotUntil = 0
let pos = { ...birth },
  tilt = 0,
  elapsed = 0,
  active = 0,
  count = 0,
  action = null,
  bag = [],
  lastKind = -1,
  shake = 0,
  hitStop = 0,
  mode = 'free',
  modal = '',
  won = false,
  finishDelay = 0,
  guide = null,
  toast = 0,
  tipTime = 0,
  runId = '',
  started = false,
  waitingForPlayer = false,
  w,
  h,
  portrait,
  shadowTurn = 0,
  shakeSeed = 0
let pad = { x: 0, y: 0 },
  swipe = null,
  keys = new Set(),
  basis = null,
  heat = 0,
  hold = 0,
  neutral = 0,
  cooldown = 0
const cooldownTime = 10,
  chargeSeconds = 1
let dashInput = null,
  queuedDash = null,
  chargeStart = 0,
  guarding = false,
  dashDrag = null,
  warning = null
let cameraYaw = pos.yaw,
  quietSwings = 0,
  interrupted = false
const tip = touch ? '滑动移动 · 停下自动砸 · 按住冲刺键蓄力' : '拖动或方向键 · 停下自动砸 · 长按冲刺或 Shift'
$('tips').textContent = tip
const cars = town.sites.filter((s) => s.kind === 'car'),
  props = town.sites.filter((s) => s.kind === 'prop')
const damaged = () => cars.filter((s) => !s.down && s.parts.some((p) => p.gone)).length
const nDown = (sites) => sites.reduce((n, s) => n + Number(s.down), 0)
function event(type, extra = {}) {
  if (false || (!started && type !== 'start')) return
  const history = (save.events ??= [])
  history.push({
    id: runId + '-' + (save.seq = (save.seq || 0) + 1),
    mode,
    runId,
    type,
    count,
    score,
    position: [+pos.x.toFixed(1), +pos.z.toFixed(1)],
    seconds: +active.toFixed(2),
    ...extra,
  })
  if (history.length > 1200) history.shift()
}
function checkpoint() {
  if (false) return
  save.prefs = audioPrefs(prefs)
  // A paused zero-second timed run already owns its spawn and palette.
  // Do not turn restoring that choice into a first swing or a timer tick.
  if (started || mode !== 'free' || modal === 'pause' || guide)
    save.game = {
      unstarted: !started,
      paused: modal === 'pause',
      runId,
      pos: { ...pos },
      mode,
      limit,
      count,
      active,
      reached,
      cooldown,
      won,
      tilt,
      charge,
      relay,
      interrupted,
      waitingForPlayer,
      roundEnded,
      tourLog: tourLog.slice(),
      runRoute,
      goal: saveGoal(),
      gone: town.progress,
      palette: prefs.theme,
      skill: combo.save(),
      fleet: town.traffic?.save(),
    }
  if (save.game?.mode === mode) delete save.slots[slotKey(mode, limit)]
  persist()
}
function notify(text, d = 1.7) {
  liveGuide = null
  $('message').classList.toggle('cascade', text.includes('\n'))
  $('message').classList.remove('totals')
  $('message').textContent = text
  $('message').hidden = false
  toast = d
}
function showDrops(names, points, split, qualified) {
  const count = names.length
  const bonus =
    mode === 'rush' && qualified && relay > 0 && relay <= 2
      ? relay === 2
        ? ' · 加赛达成 2/2'
        : ' · 加赛 1/2'
      : ''
  const row = names.slice(0, 3).join(' · ') + (count > 3 ? ' +' + (count - 3) : '')
  let parts = ''
  if (split) {
    const extra = points - split.homes - split.cars
    parts =
      '\n楼分 ' +
      fmt(split.homes) +
      (split.cars ? ' · 车分 ' + fmt(split.cars) : '') +
      (extra ? ' · 其他 ' + fmt(extra) : '')
  }
  notify(count + ' 栋连倒 · +' + fmt(points) + bonus + '\n' + row + parts, 2.66)
  $('message').classList.add('totals')
}
function chase() {
  const best = save.rush || 0
  if (mode === 'challenge' && started && !won && count < 130 && limit !== 130 && !save.badges.expert) {
    $('chase').hidden = false
    $('chase').textContent = '额外徽章 · 130 锤内拆完'
    return
  }
  $('chase').hidden = !(mode === 'rush' && started)
  if ($('chase').hidden) return
  const visit = nextVisit()
  const badge =
    score < 15000
      ? (save.badges.swift ? '加赛差 ' : '飞锤差 ') + fmt(15000 - score)
      : relay < 2
        ? '加赛 · 单招倒两栋 ' + relay + '/2'
        : score < 35000
          ? '金岛差 ' + fmt(35000 - score)
          : visit
            ? '金岛 · 去' + visit.name
            : '金岛大师'
  const record =
    best > score
      ? '纪录差 ' + fmt(best - score)
      : score === best && best
        ? '追平纪录'
        : score > best
          ? '新高 +' + fmt(score - best)
          : ''
  $('chase').textContent =
    relay >= 2 && score >= 15000
      ? '加赛 2/2 · ' +
        badge +
        '\n' +
        (save.intercept ? '截车最远 ' + save.intercept.toFixed(1) + ' 米' : '挑战 6 米截车')
      : best && record
        ? [badge, record].join(' · ')
        : badge
}
function tally() {
  showClock()
  chase()
  $('points').textContent = fmt(score) + ' 分'
  $('percent').textContent = '破坏 ' + (score ? pct() : '0%')
  $('meter').style.width = (score / maxScore) * 100 + '%'

  if (!false && score) {
    if (mode !== 'rush') save.high = Math.max(save.high || 0, score)
    else if (roundEnded) save.rush = Math.max(save.rush || 0, score)
  }
  $('houses').textContent = town.cleared + '/' + town.buildings.length
  $('cars').textContent = nDown(cars) + '/' + cars.length
  const dent = damaged()
  guarding = !false && !save.badges.protect && !dent && !nDown(cars) && town.cleared < 10
  $('dent').hidden = !dent
  $('dent').textContent = dent ? '伤 ' + dent : ''
  clock = Math.max(0, Math.ceil(60 - active))
  const fixed =
    mode === 'rush' ? clock + ' 秒' : mode === 'challenge' && !won ? '余 ' + (limit - count) + ' 锤' : ''
  const energy = charge > 0 ? '星锤 ' + charge + '/3' : ''
  $('limit').hidden = !fixed && !energy
  $('limit').textContent = [fixed, energy].filter(Boolean).join(' · ')
  $('progress').innerHTML = [
    '建筑 ' + $('houses').textContent,
    '车 ' + $('cars').textContent + (dent ? ' · 擦伤 ' + dent : ''),
    '物件 ' + nDown(props) + '/' + props.length,
    '路砖 ' + nDownRoads() + '/' + town.roads.length,
  ]
    .map((s) => '<span>' + s + '</span>')
    .join('')
  $('best').textContent = '破坏 ' + pct() + ' · ' + timer(Math.round(active * 1000), true) + ' · ' + count + ' 锤'
}
function nDownRoads() {
  return town.roads.reduce((n, p) => n + p.gone, 0)
}
function resume() {
  $('ranks').hidden = true
  $('book').hidden = true
  modal = ''
  $('modal').hidden = true
  $('atlas').hidden = true
  $('hud').hidden = false
  if (!false) {
    if (false) volume()
    else sound.start()
  }
  if (started) event('resume')
  if (targetScore > ranking()) notify('追赶目标 ' + resultLine(fromKey(targetScore)))
}
function applyTheme() {
  const [name, colors] = looks[prefs.theme]
  view.theme(prefs.theme)
  $('game').setAttribute('aria-label', '小小破坏王，' + name + ' 糖果镇')
  document.querySelector('meta[name="theme-color"]').content = '#' + colors.split(' ')[2]
  controls()
}
function controls() {
  $('music').textContent = '音乐' + (prefs.music ? ' 开' : ' 关')
  $('fx').textContent = '音效' + (prefs.fx ? ' 开' : ' 关')
  $('music').classList.toggle('active', prefs.music)
  $('fx').classList.toggle('active', prefs.fx)
  Array.from($('palette').children).forEach((b, i) => {
    b.classList.toggle('active', i === prefs.theme)
    b.setAttribute('aria-pressed', String(i === prefs.theme))
  })
  $('eyebrow').textContent =
    looks[prefs.theme][0] +
    '  /  ' +
    (mode === 'free' ? '自由拆镇' : mode === 'rush' ? '60 秒冲分' : limit === 130 ? '精准挑战' : '限锤挑战')
}
let retryStop = null,
  runRoute = null
function tripButton(site, title, tag, again) {
  const block = $('itinerary'),
    button = document.createElement('button')
  button.id = 'planTrip'
  const line = document.createElement('strong')
  line.textContent = title
  button.append(line, tag)
  button.onclick = () => {
    if (modal !== (again ? 'time' : 'pause')) return
    if (again) {
      reset('rush')
      runRoute = site.name
    }
    routeFromBook(site.name, again || !started)
  }
  block.hidden = false
  block.replaceChildren(button)
}
function open(kind) {
  if (modal === kind) return
  clearInput()
  modal = kind
  sound.sync(true)
  tally()
  controls()
  $('modal').hidden = false
  $('hud').hidden = true
  const pause = kind === 'pause',
    lost = kind === 'lost',
    all = kind === 'all'
  $('headline').textContent = pause
    ? '小小破坏王'
    : lost
      ? '再试一条路线'
      : all
        ? '最后一颗也砸掉了'
        : '全岛建筑都倒了'
  $('modal').classList.toggle('settled', !pause)
  $('detail').textContent = pause
    ? mode === 'free'
      ? '追车冲锋，拆相邻柱连倒。星锤满格自动释放。'
      : mode === 'rush'
        ? '60 秒冲到 15,000 分，赢海风飞锤。'
        : '用 ' + limit + ' 锤拆完 49 座建筑。'
    : lost
      ? '差 ' + (town.buildings.length - town.cleared) + ' 座。先打相邻柱脚更省锤。'
      : all
        ? '糖果镇全清，花了 ' + count + ' 锤。'
        : '用了 ' + count + ' 锤。车、灯和脚下的路也都能砸。'
  $('go').textContent = lost ? '再挑战一次' : pause ? '继续拆镇' : all ? '重建小镇' : '继续清场'
  $('restart').textContent = mode === 'free' ? '重建小镇' : save.slots.free ? '续玩自由镇' : '自由拆镇'
  $('challenge').textContent =
    mode === 'challenge' && limit === 220
      ? '重开 220 锤'
      : save.slots.challenge
        ? '续玩 220 锤'
        : usePrecisionResume()
          ? '续玩 130 锤'
          : '220 锤挑战'
  $('rush').textContent = mode === 'rush' ? '重开冲分' : save.slots.rush ? '续玩冲分' : '60 秒冲分'
  $('album').textContent = '徽章 ' + Object.keys(save.badges).length + '/6'
  $('keys').textContent = '停下自动砸 · 连砸 3～7 锤出招 · 冲刺蓄力 1 秒，松手释放，冷却 10 秒'
  $('restart').hidden = all && mode === 'free'
  $('undo').hidden = mode !== 'free' || !save.undo || !pause
  if (!$('undo').hidden) $('undo').textContent = '撤销重建 · 找回 ' + fmt(save.undo.points) + ' 分'
  $('challenge').hidden = lost && limit !== 130
  $('itinerary').hidden = !(save.week === week || remainingStops() < 3 || (mode === 'rush' && score >= 15000))
  $('itinerary').textContent = weekLine()
  if (!won && mode !== 'rush' && town.cleared >= 5) {
    $('itinerary').hidden = false
    $('itinerary').textContent += '\n' + stageLine()
  }
  if (mode === 'rush' && pause && (save.badges.swift || score >= 15000))
    $('detail').textContent = score < 15000 ? nextRushGoal() : '60 秒 · ' + relayLine()
  if (pause && !$('itinerary').hidden && nextVisit() && !nextVisit().down) {
    const s = nextVisit()
    tripButton(s, '定位下一站 · ' + s.name, '本周累计 ' + outing[0] + ' ' + collected(save).length + '/3', false)
  }
  if (kind === 'time') {
    $('headline').textContent = score >= 15000 ? '冲分达标' : '时间到'
    $('detail').textContent =
      '本局 ' +
      fmt(score) +
      ' 分 · 最佳 ' +
      fmt(save.rush || 0) +
      ' 分\n' +
      (score < 15000
        ? (save.badges.swift ? '飞锤已得 · 本局差 ' : '距飞锤差 ') + fmt(15000 - score) + ' 分'
        : relayLine())
    // Keep a named suggestion for the ordinary retry. Only an explicit
    // tap on the route card starts a guided run from the new spawn.
    const aim = town.buildings
      .filter((s) => !s.down)
      .map((s) => ({ s, plan: town.plans(s).find((p) => p.collapse) }))
      .filter((a) => a.plan)
      .sort((a, b) => dist(pos.x - a.s.x, pos.z - a.s.z) - dist(pos.x - b.s.x, pos.z - b.s.z))[0]
    const next = score >= 15000 && nextVisit()
    if (next) tripButton(next, next.name, '重试定位 · 本周累计 ' + collected(save).length + '/3', true)
    else if (aim)
      tripButton(
        aim.s,
        aim.s.name + ' / ' + aim.plan.other.name,
        (score < 15000 ? '错过的连倒' : '加赛路线') + ' · 重试定位',
        true,
      )
    retryStop = next || aim?.s || null
    $('go').textContent = '再冲一次'
  }
  if (!pause && score) {
    $('best').textContent = '达成用时  ' + resultLine(racing())
    $('keys').textContent =
      '同破坏度先到者胜 · 总时长 ' + timer(Math.round(active * 1000), true) + ' · ' + count + ' 锤'
  }
  $('rush').hidden = kind === 'time'
  if (!pause && !false && save.lastReceipt !== runId + kind) {
    save.lastReceipt = runId + kind
    endScore(kind)
  }
  event(pause ? 'pause' : kind, { reason: lost ? 'hit-limit' : undefined, buildings: town.cleared })
  checkpoint()
}
function endScore(kind) {
  if (
    !started ||
    false ||
    !count ||
    !score ||
    (mode === 'rush' && kind !== 'time') ||
    (kind === 'reset' && save.races?.some((r) => r.runId === runId && r.score === score))
  )
    return
  const record = {
    runId,
    mode,
    limit,
    score,
    count,
    kind,
    via: runRoute,
    stamp: new Date().toTimeString().slice(0, 5),
    ...racing(),
  }
  const other = (save.races || []).filter((r) => r.runId !== runId)
  save.races = ['free', 'rush', 'challenge'].flatMap((m) =>
    [...other, record]
      .filter((r) => r.mode === m)
      .sort(compareRuns)
      .slice(0, 6),
  )
}
function change(next, budget = 220) {
  const from = slotKey(mode, limit),
    to = slotKey(next, budget)
  if (to === from) {
    reset(next, false, false, budget)
    return
  }
  checkpoint()
  if (
    (started || save.game?.goal) &&
    save.game &&
    !roundEnded &&
    town.remaining > 0 &&
    (mode !== 'challenge' || count < limit || won)
  )
    save.slots[from] = save.game

  const loaded = save.slots[to]
  delete save.slots[to]
  save.game = null
  reset(next, true, false, budget)
  if (restore(loaded, true)) {
    save.game = loaded
    view.rebuild()
    tally()
    $('tips').hidden = !waitingForPlayer
    notify('回到上次的位置 · ' + fmt(score) + ' 分')
  }
  checkpoint()
}
function reset(next, keepSave = false, keepBirth = false, budget = 220) {
  if (modal !== 'time' || next !== 'rush') retryStop = null
  if (!false && !keepSave) {
    endScore('reset')
  }
  plan = null
  $('linkNav').hidden = true
  targetScore = 0
  linkHint = null
  $('ribbon')
    .getAnimations()
    .forEach((a) => a.cancel())
  relay = 0
  liveGuide = learn = watch = null
  followUp = false
  runRoute = null
  tourLog = []
  score = charge = 0
  boost = roundEnded = false
  route = []
  speed = 0
  shadowTurn = 0
  bag = []
  $('gain').hidden = true
  $('chase').hidden = true
  wave = null
  const previous = runId
  if (started) {
    event('exit', { next })
    event('restart', { from: mode })
  }
  count = 0
  active = reached = cooldown = quietSwings = 0
  tilt = 0
  action = null
  guide = null
  shake = 0
  hitStop = 0
  finishDelay = 0
  reveal = null
  won = false
  started = false
  waitingForPlayer = false
  tipTime = 0
  combo.reset()
  powerSound = 0
  mode = next
  limit = mode === 'challenge' && budget === 130 ? 130 : 220
  runId = Date.now().toString(36)
  if (!false && !keepSave) {
    save.game = null
    save.lastRun = previous
    persist()
  }
  town.restore([])
  town.traffic?.reset()
  if (!keepBirth)
    birth = spawn(town, birth, Math.random, mode === 'rush' || !save.badges.protect, mode === 'rush')
  pos = { ...birth }
  cameraYaw = pos.yaw
  physics.reset()
  view.rebuild()
  $('message').hidden = true
  $('tips').hidden = false
  $('tips').textContent = tip
  clearInput()
  interrupted = false
  effects.clear()
  tally()
  resume()
}
function stopMoving() {
  swipe = null
  pad.x = pad.y = 0
  basis = null
}
// An operating-system cancellation is not the player's decision to stop
// and swing. Keep the world clock running but preserve every unspent hit.
function waitForGesture() {
  if (!false && started && !finishDelay && !roundEnded) {
    interrupted = true
    neutral = 0
    if (!modal) notify('操作已取消 · 滑动继续或轻点落锤', 2.4)
  }
}
function clearInput() {
  if (swipe?.moved || dashInput !== null || queuedDash !== null || keys.size) waitForGesture()
  stopMoving()
  keys.clear()
  dashDrag = warning = dashInput = queuedDash = null
  hold = heat = neutral = 0
  $('force').hidden = true
  $('hud').classList.remove('aiming')
}
// Observe HUD changes instead of forcing a layout read on every frame.
let scoreBox = { right: 210, bottom: 148 }
if (window.ResizeObserver)
  new ResizeObserver(() => {
    const rect = $('score').getBoundingClientRect()
    if (rect.width) scoreBox = rect
  }).observe($('score'))
const gl = renderer.getContext()
// Start conservatively on serial graphics drivers, then raise the
// resolution on devices that have the spare frame time.
const serialShaders = !renderer.extensions.has('KHR_parallel_shader_compile')
let compact = serialShaders,
  low = compact,
  late = 0,
  fast = 0,
  lostContext = false
view.quality(low, compact)
let field
function resize() {
  const width = $('world').clientWidth,
    height = $('world').clientHeight
  const bounds = $('game').getBoundingClientRect()
  if (!width || !height || !bounds.width || !bounds.height) return
  const resized = w !== width || h !== height
  if (
    !resized &&
    field?.x === bounds.x &&
    field.y === bounds.y &&
    field.width === bounds.width &&
    field.height === bounds.height
  )
    return
  if (resized && w && !false) {
    const wasCharging = dashInput !== null && !modal
    clearInput()
    if (wasCharging) notify('转屏已取消蓄力 · 滑动或轻点继续', 2.5)
  }
  field = bounds
  w = width
  h = height
  portrait = w < h
  if (resized) {
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio || 1,
        low ? 1.2 : 2,
        Math.sqrt((compact ? 128000 : low ? 820000 : 2300000) / (w * h)),
      ),
    )
    renderer.setSize(w, h, false)
    camera.fov = portrait ? 65 : 56
  }
  // Centre the hammer and its aiming line in the usable rectangle. Expand
  // the frustum beyond that rectangle so the island still fills the view.
  camera.zoom = Math.max(0.72, Math.min(field.width / w, field.height / h))
  camera.setViewOffset(w, h, (w - field.width) / 2 - field.x, (h - field.height) / 2 - field.y, w, h)
  const score = $('score').getBoundingClientRect()
  if (score.width) scoreBox = score
  if (modal) render(0)
}
function input() {
  if (false || !true || finishDelay) return
  followUp = false
  if (interrupted) {
    interrupted = false
    neutral = 0
    if (/操作已取消|转屏已取消|岸边未起步|换柱|护车停锤/.test(source($('message')))) {
      toast = 0
      $('message').hidden = true
    }
  }
  if (!sound.ctx || sound.ctx.state === 'suspended') sound.start()
  if (waitingForPlayer) {
    if (!started && guide) {
      toast = 0
      $('message').hidden = true
    }
    waitingForPlayer = false
    last = performance.now()
    if (started) {
      event('resume')
      chase()
    }
  }
  if (!started) {
    started = true
    last = performance.now()
    runId ||= Date.now().toString(36)
    event('start', { previous: save.lastRun })
    chase()
    sound.start()
    checkpoint()
  }
}
// Movement owns one finger. A second pointer can charge while steering.
// Follow long swipes, so reversing doesn't require retracing the whole screen.
function pointer(e) {
  if (e.target !== e.currentTarget) return
  if (modal || e.button > 0 || false || !true || swipe || finishDelay) return
  e.currentTarget.setPointerCapture(e.pointerId)
  if (!sound.ctx || sound.ctx.state === 'suspended') sound.start()
  swipe = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    r: clamp(Math.min(w, h) * 0.132, 42, 68),
    moved: false,
  }
}
function drag(e) {
  if (e.pointerId === dashDrag?.id && e.pointerId === dashInput && !swipe) {
    const dx = e.clientX - dashDrag.x,
      dy = e.clientY - dashDrag.y
    // Relative to the heading at initial contact, never to the turning camera.
    const r = dist(dx, dy)
    if (r > 9 || dashDrag.aimed) {
      dashDrag.aimed = true
      pos.yaw = dashDrag.yaw + Math.atan2(dx, -dy) * sat((r - 9) / 28)
      guide = null
      reveal = null
    }
    return
  }
  if (e.pointerId !== swipe?.id) return
  const dx = e.clientX - swipe.x,
    dy = e.clientY - swipe.y,
    d = dist(dx, dy),
    r = swipe.r
  const dead = swipe.moved ? 6 : 11
  if (d < dead) {
    pad.x = pad.y = 0
    return
  }
  if (!swipe.moved && (!started || waitingForPlayer || interrupted)) input()
  swipe.moved = true
  if (d > r) {
    swipe.x = e.clientX - (dx * r) / d
    swipe.y = e.clientY - (dy * r) / d
  }
  // Resist small sideways jitter without limiting a deliberate sideways turn.
  const lateral = dx * (1 - (0.26 * Math.abs(dy)) / d)
  const scale = clamp((d - 6) / (r - 6), 0.16, 1) / dist(lateral, dy)
  pad.x = lateral * scale
  pad.y = -dy * scale
}
function release(e) {
  if (
    e.type !== 'pointerup' &&
    (e.pointerId === swipe?.id || e.pointerId === dashInput || e.pointerId === queuedDash)
  )
    waitForGesture()
  if (e.pointerId === swipe?.id) {
    // A steady fingertip may rest on the canvas while the player looks around.
    // Only an actual release can start a stationary swing. Never let the
    // second finger of a charge, a cancel or a rotation count as one.
    if (
      !swipe.moved &&
      dashInput === null &&
      queuedDash === null &&
      e.type === 'pointerup' &&
      !action &&
      !combo.active &&
      !combo.pending
    ) {
      input()
      quietSwings = 0
      if (!town.target(pos.x, pos.z, pos.yaw) && !groundAhead()) {
        if (!guide) findTarget()
        notify(guide ? '够不到 · 上滑靠近' : '此处已清 · 滑动继续', 2)
      }
    }
    stopMoving()
  }
  if (e.pointerId === dashDrag?.id) dashDrag = null
  if (e.pointerId === queuedDash) queuedDash = null
  if (e.pointerId === dashInput) endDash(e.pointerId, e.type === 'pointerup')
}
function beginDash(id) {
  if (
    false !== (id === 'demo') ||
    !true ||
    modal ||
    roundEnded ||
    finishDelay ||
    dashInput !== null ||
    queuedDash !== null
  )
    return false
  // A held press can wait for the dial. There is no stored power or automatic launch.
  if (cooldown > 0) {
    if (false) return false
    if (waitingForPlayer || interrupted) input()
    queuedDash = id
    return true
  }
  if (combo.active || combo.pending) return false
  if (dashDrag?.id === id) dashDrag.yaw = pos.yaw
  warning = null
  if (!false) input()
  if (action) {
    if (!action.hit && boost) {
      charge = 3
      tally()
    }
    action = null
    boost = false
  }
  dashInput = id
  heat = hold = neutral = hitStop = 0
  chargeStart = performance.now()
  if (!false) sound.kindle()
  showCombo()
  return true
}
function windUp() {
  const capped = heat === 1
  hold = Math.min(chargeSeconds, (performance.now() - chargeStart) / 1000)
  heat = sat(hold / chargeSeconds)
  if (!capped && heat === 1 && !false) sound.chime([660, 880, 1320], 0.042)
}
function endDash(id, launch) {
  if (dashInput !== id) return
  windUp()
  const power = heat
  dashInput = null
  hold = heat = neutral = 0
  // Refuse an empty launch off the island. A bumper or post at the
  // exact same distance is a real six-hit attack and still costs one use.
  if (launch && !modal && true && !finishDelay && !roundEnded) {
    const si = Math.sin(pos.yaw),
      co = Math.cos(pos.yaw)
    if (probe(town, pos.x + si * 0.12, pos.z - co * 0.12, si, co) === 'shore') {
      interrupted = !false && !swipe?.moved && !keys.size
      notify('岸边未起步 · 冲刺仍可用', 1.75)
      showCombo()
      return
    }
    if (!combo.ignite(power)) {
      showCombo()
      return
    }
    cooldown = cooldownTime
    count++
    startPower()
  }
  showCombo()
}
$('dash').addEventListener('pointerdown', (e) => {
  if (e.button > 0) return
  e.preventDefault()
  if (beginDash(e.pointerId)) {
    dashDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: pos.yaw }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
})
$('game').addEventListener('pointerdown', pointer)
window.addEventListener('pointermove', drag)
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(type, release)
window.addEventListener('contextmenu', (e) => e.preventDefault())
window.addEventListener('keydown', (e) => {
  if (e.repeat || !true || false) return
  if (!$('book').hidden) {
    if (e.code === 'Escape') $('closeBook').click()
    return
  }
  if (!$('ranks').hidden) {
    if (e.code === 'Escape') $('closeRanks').click()
    return
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (modal === 'pause' || modal === 'map') resume()
    else if (!modal) open('pause')
    return
  }
  if (modal) return
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    e.preventDefault()
    beginDash(e.code)
    return
  }
  if (!/^(Key[WASDFQE]|Arrow(Up|Down|Right|Left)|Space)$/.test(e.code)) return
  input()
  e.preventDefault()
  keys.add(e.code)
  if (e.code === 'KeyF') findTarget()
})
window.addEventListener('keyup', (e) => {
  keys.delete(e.code)
  if (e.code === queuedDash) queuedDash = null
  if (e.code === dashInput) endDash(e.code, true)
})
window.addEventListener('resize', resize)
new ResizeObserver(resize).observe($('game'))
$('world').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  lostContext = true
  away()
})
$('world').addEventListener('webglcontextrestored', () => {
  lostContext = false
  view.rebuild()
  w = 0
  resize()
  render(0)
})
function away() {
  clearInput()
  if (false) return
  if (!modal && started && !finishDelay) open('pause')
  sound.sync(true)
  checkpoint()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) away()
})
window.addEventListener('pagehide', away)
window.addEventListener('blur', () => clearInput())
$('pause').onclick = () => open('pause')
// Scaled embedded WebViews don't always synthesize a click on touch release.
// Handle a stationary primary fingertip directly. A real scroll cancels it.
// Suppress the compatibility mouse event, which would otherwise hit the game.
const goButton = $('go')
function proceed() {
  if (!modal || $('modal').hidden || !$('book').hidden || !$('ranks').hidden) return
  if (modal === 'pause' || modal === 'won') resume()
  else reset(modal === 'time' ? 'rush' : modal === 'lost' ? 'challenge' : 'free', false, false, limit)
}
let contact = null
goButton.addEventListener(
  'touchstart',
  (e) => {
    const t = e.changedTouches[0]
    contact = e.touches.length === 1 ? { id: t.identifier, x: t.clientX, y: t.clientY, kind: modal } : null
  },
  { passive: true },
)
goButton.addEventListener('touchcancel', () => {
  contact = null
})
goButton.addEventListener(
  'touchend',
  (e) => {
    const c = contact,
      t = e.changedTouches[0]
    contact = null
    if (e.cancelable) e.preventDefault()
    if (c && c.kind === modal && c.id === t.identifier && dist(t.clientX - c.x, t.clientY - c.y) < 14) proceed()
  },
  { passive: false },
)
goButton.onclick = proceed
$('restart').onclick = () => {
  const canUndo = mode === 'free' && score > 0 && modal === 'pause'
  if (canUndo) save.undo = { ...save.game, points: score }
  change('free')
  if (canUndo) notify('暂停页可撤销重建', 2.1)
}
$('undo').onclick = () => {
  if (!save.undo || mode !== 'free') return
  const previous = save.undo
  delete save.undo

  reset('free', true)
  restore(previous, true)
  view.rebuild()
  tally()
  checkpoint()
  notify('已找回 ' + fmt(score) + ' 分')
}
$('challenge').onclick = () => change('challenge', usePrecisionResume() ? 130 : 220)
$('rush').onclick = () => change('rush')
$('precision').onclick = () => {
  if ($('precision').hidden) return
  const resume = !!save.slots.precision
  change('challenge', 130)
  if (!resume) notify('精准挑战 · 130 锤拆完 49 座', 2.8)
}
function weekMap(names) {
  const ctx = $('weekMap').getContext('2d'),
    choices = $('weekChoices')
  choices.replaceChildren()
  const xy = (o) => [180 + o.x * 3.76, 169 + o.z * 3.76]
  ctx.fillStyle = '#94def0'
  ctx.fillRect(0, 0, 360, 338)
  for (const t of town.plan.cells) {
    const [x, y] = xy(t)
    ctx.fillStyle = t.bridge ? '#c2885c' : t.shore < 3 ? '#ffe7a3' : '#cdf1c7'
    ctx.fillRect(x - 2, y - 2, 4, 4)
  }
  const mark = (o, r, color) => {
    ctx.beginPath()
    ctx.arc(...xy(o), r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    if (r >= 7) {
      ctx.lineWidth = 3
      ctx.strokeStyle = 'white'
      ctx.stroke()
    }
  }
  for (const s of town.buildings) mark(s, 3, s.down ? '#a6b5ae' : '#51856f')
  mark(pos, 10, '#f23f32')
  for (const [i, name] of names.entries()) {
    const s = town.buildings.find((s) => s.name === name)
    if (!s) continue
    mark(s, 15, s.down ? '#217f78' : '#8035b2')
    ctx.font = 'bold 21px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'white'
    ctx.fillText(i + 1, ...xy(s))
    const b = document.createElement('button')
    b.disabled = s.down || modal !== 'pause'
    b.textContent = i + 1 + '  ' + name + (s.down ? ' · 本局已拆' : modal === 'pause' ? ' · 导航' : '')
    // Only records from complete, measured tours have a visit order.
    // A single hammer blow can topple two stops with the same hit number.
    const best = weekBest(save) && save.precision.stops
    const rank = best ? best.findIndex((a) => a.name === name) : -1
    if (rank >= 0) {
      const split = document.createElement('small')
      split.textContent = '纪录第 ' + (rank + 1) + ' 站 · 第 ' + best[rank].hit + ' 锤'
      b.append(split)
    }
    b.onclick = () => {
      if (!b.disabled) {
        resume()
        routeFromBook(name)
      }
    }
    choices.append(b)
  }
}
$('album').onclick = () => {
  $('book').hidden = false
  // The two hammer budgets own independent, resumable slots.
  $('precision').hidden = mode === 'challenge' && limit === 130
  $('precision').textContent = save.slots.precision ? '续玩 130 锤' : '130 锤挑战'
  const page = $('badges')
  page.replaceChildren()
  page.hidden = false
  $('weekView').hidden = true
  for (const [key, name, task] of milestones) {
    const row = document.createElement('div')
    row.className = save.badges[key] ? 'won' : ''
    const title = document.createElement('strong')
    title.textContent = name
    const next =
      key === 'protect'
        ? nDown(cars) + damaged() > 0
          ? '本局车已受损，重开再试'
          : '车辆无损 · 已拆 ' + town.cleared + '/10 座'
        : task
    const past = save.relay ? 2 : save.relayCount || 0
    const extra =
      key === 'swift' && save.badges.swift
        ? (mode === 'rush' && score >= 15000 ? '加赛连倒 ' + Math.min(2, relay) + '/2 · ' : '') +
          '最佳加赛 ' +
          past +
          '/2'
        : ''
    row.append(title, extra || (save.badges[key] ? '已获得' : next))
    page.append(row)
  }
  $('week').style.minHeight = ''
  $('week').textContent =
    '本周 ' +
    outing[0] +
    ' ' +
    (save.week === week ? 3 : 3 - remainingStops()) +
    '/3\n四期已集齐 ' +
    Object.keys(save.routes || {}).length +
    '/4'
  if (save.week === week) $('week').textContent += '\n' + precisionLine()
  if (save.badges.swift) $('week').textContent += '\n' + nextRushGoal()
  $('week').textContent +=
    '\n' +
    stageLine() +
    '\n' +
    interceptLine() +
    '\n点周路线 · 特别章 ' +
    Object.keys(save.stamps || {}).length +
    '/4'
  const overview = $('week').textContent
  $('cycle').replaceChildren()
  for (let j = 0; j < 4; j++) {
    const [label, names] = marks[(week + j) % 4]
    const cell = document.createElement('button')
    cell.setAttribute('aria-pressed', 'false')
    cell.onclick = () => {
      const show = cell.getAttribute('aria-pressed') !== 'true'
      for (const el of $('cycle').children) el.setAttribute('aria-pressed', String(el === cell && show))
      if (!$('week').style.minHeight)
        $('week').style.minHeight = Math.ceil($('week').getBoundingClientRect().height) + 'px'
      $('weekView').hidden = !show
      page.hidden = show
      if (show) weekMap(names)
      const status = save.stamps?.[label] ? '已获得' : '特别章'
      const how = [
        '地图选连倒，按站号拆柱',
        '对准船坞侧柱，蓄力后松手',
        '砸灯塔前避开车道和落区车辆',
        '普通锤砸倒楼攒一格，满三格下锤释放',
      ]
      $('week').textContent = show
        ? label +
          ' · 本局已拆站点 ' +
          names.filter((name) => town.buildings.some((s) => s.name === name && s.down)).length +
          '/3\n当周累计拆三站收集本期\n同局拆三站记录最少锤数\n' +
          status +
          ' · ' +
          missions[(week + j) % 4] +
          '\n' +
          how[(week + j) % 4]
        : overview
    }
    cell.textContent =
      (save.routes?.[label] ? '已收集 · ' : j === 0 ? '本周 · ' : j === 1 ? '下周一 · ' : '') + label
    if (save.routes?.[label]) cell.className = 'earned'
    $('cycle').append(cell)
  }
}
$('closeBook').onclick = () => {
  $('book').hidden = true
  $('album').focus()
}
$('boards').onclick = () => {
  checkpoint()
  $('ranks').hidden = false
  const scores = $('scores'),
    rush = mode === 'rush'
  $('rankTitle').textContent = rush ? '冲分成绩榜' : '破坏竞速'
  $('rules').textContent = '先比破坏度，同进度用时短的赢\n记录达到该进度的时间'
  scores.classList.toggle('rushScores', rush)
  scores.replaceChildren()
  const add = (label, value, points, tag) => {
    const row = document.createElement('div'),
      v = document.createElement('strong')
    if (rush && points != null) {
      const sub = document.createElement('small')
      sub.textContent = value
      v.append(fmt(points) + ' 分', sub)
    } else v.textContent = value
    if (tag) {
      const title = document.createElement('span'),
        note = document.createElement('small')
      note.textContent = tag
      title.append(label, note)
      row.append(title, v)
    } else row.append(label, v)
    scores.append(row)
  }
  const records = (save.races || [])
    .filter((r) => (mode === 'rush' ? r.mode === 'rush' : r.mode !== 'rush'))
    .sort(compareRuns)
  if (score && started && !records.slice(0, 5).some((r) => r.runId === runId && r.score === score))
    add('本局已达', resultLine(racing()), score)
  if (records.length === 0) add('最佳纪录', '等待第一次结算')
  for (const [i, r] of records.slice(0, 5).entries())
    add(
      i +
        1 +
        '   ' +
        (r.mode === 'rush' ? '冲分' : r.mode === 'free' ? '自由' : r.limit === 130 ? '精准' : '限锤'),
      resultLine(r),
      r.score,
      r.mode === 'rush' && r.stamp ? (r.via ? '定位局 ' : '自选局 ') + r.stamp : '',
    )
  const net = $('network')
  net.textContent = '本机纪录'
}
$('closeRanks').onclick = () => {
  $('ranks').hidden = true
  $('boards').focus()
}
for (const what of ['music', 'fx'])
  $(what).onclick = () => {
    prefs[what] = !prefs[what]
    controls()
    checkpoint()
  }
looks.forEach(([name, cols], i) => {
  const b = document.createElement('button')
  b.innerHTML =
    '<i style="background:linear-gradient(110deg,' +
    [1, 3, 4, 5].map((k) => '#' + cols.split(' ')[k]).join(',') +
    ')"></i>' +
    name
  b.onclick = () => {
    prefs.theme = i
    applyTheme()
    checkpoint()
    render(0)
  }
  $('palette').append(b)
})
// The centre label names the destination. The top cue gives only the
// next turn; holding forward follows the bend automatically.
function routeLeft(b) {
  let x = pos.x,
    z = pos.z,
    d = 0
  for (const turn of route) {
    d += dist(turn.x - x, turn.z - z)
    x = turn.x
    z = turn.z
  }
  return d + dist(b.x - x, b.z - z)
}
function steer(b) {
  const d = dist(b.x - pos.x, b.z - pos.z),
    a = route[0]
  const hit = town.target(pos.x, pos.z, pos.yaw)
  if (hit && b.p?.s.kind === 'car' && hit.p.s === b.p.s) return '已贴车 · 松手砸'
  if (hit && d < 2.85 && hit.p === b.p) return '已到跟前 · 松手落锤'
  if (hit && hit.p.s.kind === 'car' && b.p?.s !== hit.p.s) return '松手砸' + hit.p.s.name
  if (route.clearWay) return !a && !hit && d < 3 ? '按住冲刺键瞄准' : '抄近道 · 遇阻松手砸'
  if (route.retry && !a) return hit ? '前路受阻 · 松手砸开' : '按住冲刺键瞄准'
  if (!a && d < 6.2) return '再靠近 · 等准星亮起'
  const follow = plan ? '向前跟线 · 到柱松手' : touch ? '向上滑动' : '按住 W'
  if (!a) return follow + ' · 直行'
  if (dist(a.x - pos.x, a.z - pos.z) < 0.34) return follow
  const next = route[1] || b
  const before = Math.atan2(a.x - pos.x, pos.z - a.z),
    after = Math.atan2(next.x - a.x, a.z - next.z)
  const delta = Math.atan2(Math.sin(after - before), Math.cos(after - before))
  const way = Math.abs(delta) < 0.22 ? '继续直行' : delta > 0 ? '右转' : '左转'
  return (
    follow +
    ' · ' +
    (Math.abs(delta) < 0.22 ? way : dist(a.x - pos.x, a.z - pos.z).toFixed(1) + ' 米后自动' + way)
  )
}
function guidePath(b, guided = true) {
  return guided || b.p?.s.kind === 'car' ? town.pursuit(pos, b) : town.route(pos, b)
}
// Count the same stops and reach allowance as the map. A traffic change
// only commits to a longer route when the original lane is actually blocked.
function detourNotice(cause) {
  const stops = plan?.footings.includes(guide) ? plan : null
  const { first, length } = pathLegs(town, pos, guide, stops, route)
  const leg = stops ? '第 ' + (stops.total - stops.footings.length + 1) + ' 站 · 下柱约 ' : '路程约 '
  const total = stops?.footings.length > 1 ? ' · 全程约 ' + Math.ceil(length) + ' 米' : ''
  const eta = routeSeconds(length, stops?.footings.length || 1)
  notify(cause + ' · 约 ' + eta + ' 秒\n' + leg + Math.ceil(first) + ' 米' + total, 2.35)
}
function lead(b, guided = false) {
  learn = braking = null
  blockedFor = trafficAt = replanAt = 0
  approaching = false
  lastCrossing = null
  waitForGap = -Infinity
  pursuitAt = elapsed + 0.29
  route = guidePath(b, guided)
  const dest = route[0] || b
  pos.yaw = Math.atan2(dest.x - pos.x, pos.z - dest.z)
  tilt = 0
  reveal = null
  guide = b
  basis = pos.yaw
  $('tips').hidden = true
  notify(steer(b), 3.6)
  liveGuide = b
  if (plan?.next === b && plan.expected != null) {
    const extra = Math.round(route.metres - 1.9 - plan.expected)
    if (extra > 5) {
      route.checkAgain = elapsed + 0.84
      route.checks = 3
      detourNotice('正在绕行 · 多走约 ' + extra + ' 米')
    }
  }
}
const routeFromBook = atlas(
  town,
  () => pos,
  () => {
    // A strike inside its wind-up reserves the next charge. Restore the
    // charge before the map calculates the actual, selectable fall lines.
    if (action && !action.hit) {
      if (boost) charge = 3
      boost = false
      action = null
      tally()
    }
    clearInput()
    modal = 'map'
    reveal = null
    $('atlas').hidden = false
    $('hud').hidden = true
    sound.sync(true)
    event('map')
    checkpoint()
  },
  (closest, tip, selected, prepare = false) => {
    retryStop = null
    plan = selected
    redirected = false
    linkHint = null
    trackPlan()
    resume()
    // Retry can set up a route, but picking a start never spends a second.
    if (prepare || !started) {
      waitingForPlayer = true
      lead(closest, true)
      cameraYaw = pos.yaw
      const name = closest.p?.s.name || '糖砖'
      const detail = closest.p?.s.kind === 'car' ? ' · ' + vehicleLeft(closest.p.s, true) + '\n' : ' · '
      notify(name + detail + (touch ? '滑动或轻点开始' : '移动或点击开始'), 2.7)
      checkpoint()
      return
    }
    input()
    event('target', { name: closest.p?.s.name || '糖砖' })
    lead(closest, true)
    if (tip) notify((closest.p?.s.name || '') + ' · ' + tip, 2.43)
  },
  resume,
  () => collected(save),
  precisionLine,
  () => charge === 3,
  () => (mode === 'rush' ? Math.max(0, 60 - active) : null),
  () => retryStop,
)
const postCue = () => (touch ? '上滑换柱 · 轻点原地砸' : '按 W 换柱 · 点击原地砸')
function trackPlan(revise = false) {
  if (plan && revise) {
    const old = plan,
      possible =
        charge === 3
          ? [starLink(town, plan.s, pos)].filter(Boolean)
          : town.plans(plan.s).filter((a) => a.collapse)
    plan = possible.find((a) => a.other === old.other) || possible[0]
    redirected = !!plan && old.other !== plan.other
    if (plan && !redirected) {
      plan.total = Math.max(old.total, plan.footings.length)
      plan.legs = old.legs
    }
    if (!plan && !old.s.down)
      notify(old.other.down ? '邻楼已倒 · 地图可另选' : '承重改向 · 难再带倒' + old.other.name, 2.2)
    if (!plan && old.s.down && !old.other.down) {
      const fall = old.s.fall,
        desired = Math.atan2(old.other.x - old.s.x, old.s.z - old.other.z)
      const diff = Math.atan2(fall.x, -fall.z) - desired
      const degrees = Math.round((Math.atan2(Math.sin(diff), Math.cos(diff)) * 180) / Math.PI)
      const msg =
        Math.abs(degrees) > 130
          ? '倒向相反 · 下次先拆对面柱'
          : Math.abs(degrees) < 9
            ? old.other.name + '仍有 ' + old.other.feet.filter((p) => !p.gone).length + ' 根柱'
            : '比计划偏' +
              (degrees > 0 ? '右' : '左') +
              Math.abs(degrees) +
              '° · 下次先拆' +
              (degrees > 0 ? '左' : '右') +
              '侧柱'
      notify(msg, 2.85)
    }
  }
  $('linkNav').hidden = !plan
  if (!plan) {
    if (learn?.until === Infinity) learn = null
    return
  }
  plan.next = plan.footings
    .slice()
    .sort((a, b) => dist(a.x - pos.x, a.z - pos.z) - dist(b.x - pos.x, b.z - pos.z))[0]
  plan.total ??= plan.footings.length
  plan.expected = plan.legs?.get(plan.next)
  const risk = (plan.risk ||= town.forecast(plan.footings))
  const warn = risk.cars.length
  $('linkNav').classList.toggle('danger', !!warn)
  $('clue').innerHTML =
    '<b>' +
    (plan.star ? '星锤带倒' : redirected ? '改向' : '带倒') +
    plan.other.name +
    '</b><br>' +
    (warn ? '落区 ' + warn + ' 车 · ' : '点我 · ') +
    '路线差 ' +
    plan.footings.length +
    ' 柱'
  $('linkNav').classList.toggle('change', redirected)
}
$('linkNav').onclick = () => {
  if (plan && !modal && !false) {
    input()
    lead(plan.next, true)
  }
}
function findTarget() {
  input()
  plan = null
  linkHint = null
  trackPlan()
  reveal = null
  const options = town.blockers.filter((k) => !k.p.gone && (!won ? k.p.kind === 'pier' : true))
  const remaining = options.length ? options : town.roads.filter((p) => !p.gone)
  const d = (b) => dist(b.x - pos.x, b.z - pos.z)
  if (!remaining.length) return
  const b = remaining.sort((a, b) => d(a) - d(b))[0]
  lead(b, true)
}
$('nav').onclick = findTarget

// A short continuous trail follows the actual head rather than a screen flare.
function sparkFX() {
  const sparks = [],
    trail = []
  const spark = new T.OctahedronGeometry(0.1, 0)
  const flash = new T.Sprite(
    new T.SpriteMaterial({
      map: view.glowTex,
      color: 0xffac47,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  )
  scene.add(flash)
  const mat = new T.MeshBasicMaterial({
    color: 0xffed8c,
    transparent: true,
    opacity: 0.74,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  })
  const geom = new T.BufferGeometry()
  const a = new T.BufferAttribute(new Float32Array(16 * 3 * 2), 3)
  geom.setAttribute('position', a)
  const ids = []
  for (let i = 0; i < 30; i += 2) ids.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
  geom.setIndex(ids)
  const sweep = new T.Mesh(geom, mat)
  sweep.frustumCulled = false
  scene.add(sweep)
  for (let i = 0; i < 30; i++) {
    const mesh = new T.Mesh(spark, new T.MeshBasicMaterial({ color: [0xffed65, 0xffffed, 0xffba42][i % 3] }))
    scene.add(mesh)
    sparks.push({ mesh, v: new T.Vector3(), age: 1 })
  }
  let life = 0
  return {
    start(x, y, z) {
      flash.position.set(x, y, z)
      life = 0.22
      for (const s of sparks) {
        s.age = Math.random() * 0.14
        s.mesh.position.set(x, y, z)
        s.v.set((Math.random() - 0.5) * 10, Math.random() * 7 - 1, (Math.random() - 0.5) * 10)
      }
    },
    clear() {
      life = 0
      trail.length = 0
      for (const s of sparks) s.age = 1
    },
    update(dt, pt) {
      life -= dt
      flash.visible = life > 0
      flash.scale.setScalar(3.41)
      flash.material.opacity = Math.max(0, life * 4.1)
      for (const s of sparks) {
        s.age += dt
        if (!(s.mesh.visible = s.age < 0.45)) continue
        s.v.y -= 12 * dt
        s.mesh.position.addScaledVector(s.v, dt)
        s.mesh.scale.set(0.8, 2, 0.75).multiplyScalar((0.45 - s.age) * 2)
        s.mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), s.v.clone().normalize())
      }
      const f = action ? action.t / action.duration : 0
      const lifeSpan = combo.active ? 0.236 : 0.145
      if ((combo.active || (f > 0.31 && f < 0.72)) && dt > 0) trail.unshift({ pt, at: elapsed })
      while (trail.length > 15 || (trail.length && elapsed - trail.at(-1).at > lifeSpan)) trail.pop()
      sweep.visible = trail.length >= 2
      for (let i = 0; i < trail.length; i++) {
        const q = trail[i].pt,
          r = (1 - (elapsed - trail[i].at) / lifeSpan) * (combo.active ? 0.35 : 0.23)
        a.setXYZ(2 * i, q.x, q.y + r, q.z)
        a.setXYZ(2 * i + 1, q.x, q.y - r, q.z)
      }
      a.needsUpdate = true
      geom.setDrawRange(0, Math.max(0, (trail.length - 1) * 6))
    },
  }
}
const effects = sparkFX()
const skillFx = skillArt(scene)
const blastRing = new T.Mesh(
  new T.RingGeometry(3.36, 3.49, 80),
  new T.MeshBasicMaterial({
    color: 0xffcc25,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    side: T.DoubleSide,
  }),
)
blastRing.rotation.x = -Math.PI / 2
blastRing.visible = false
scene.add(blastRing)
let wave = null
function groundAhead() {
  const gx = pos.x + Math.sin(pos.yaw) * 1.51,
    gz = pos.z - Math.cos(pos.yaw) * 1.51
  return town.roads.some((p) => !p.gone && (p.x - gx) ** 2 + (p.z - gz) ** 2 < 14.82)
}
function attack() {
  const target = town.target(pos.x, pos.z, pos.yaw)
  // An intentional stop still attacks. An unattended follow-up should
  // not spend an intact-car challenge on a car that entered afterwards.
  if (
    followUp &&
    guarding &&
    !false &&
    town.forecast([target], charge === 3, {
      x: pos.x + Math.sin(pos.yaw) * 1.51,
      z: pos.z - Math.cos(pos.yaw) * 1.51,
    }).cars.length
  ) {
    interrupted = true
    neutral = 0
    notify('护车停锤 · 轻点砸或滑动绕开', Infinity)
    checkpoint()
    return
  }
  if (!bag.length) {
    bag = [0, 1, 2, 3, 4]
    for (let j = 4; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1))
      ;[bag[j], bag[k]] = [bag[k], bag[j]]
    }
    if (bag[4] === lastKind) [bag[4], bag[0]] = [bag[0], bag[4]]
  }
  boost = charge >= 3
  const kind = (lastKind = boost ? 4 : bag.pop())
  if (boost) {
    charge = 0
    tally()
    if (source($('message')).startsWith('星锤充满')) {
      $('message').hidden = true
      toast = 0
    }
  }
  const aim = combo.next && combo.combo === combo.goal - 1 ? 0.18 : 0
  action = {
    kind,
    t: 0,
    duration: [0.599, 0.51, 0.546, 0.574, 0.67][kind] + aim,
    ground: !target,
    hit: false,
    target,
    yaw: target ? Math.atan2(target.x - pos.x, pos.z - target.z) : pos.yaw,
  }
  if (liveGuide) {
    liveGuide = null
    $('message').hidden = true
  }
  if (!guide || guide.p === target?.p || dist(guide.x - pos.x, guide.z - pos.z) < 2.85) guide = learn = null
  sound.swing(kind)
}
function impact() {
  count++
  action.hit = true
  followUp = true
  let h = action.target
  if (h?.p.s.motion && (h.p.gone || dist(pos.x - h.x, pos.z - h.z) > 2.48 + h.r))
    h = town.target(pos.x, pos.z, pos.yaw)
  const x = h ? h.x : pos.x + Math.sin(pos.yaw) * 1.51,
    z = h ? h.z : pos.z - Math.cos(pos.yaw) * 1.51
  resolveHit(h, x, z)
}
function resolveHit(h, x, z, from = null) {
  const special = !!from
  const intact = !nDown(cars) && !damaged()
  const gainsStar = !special && !boost && charge < 3
  const beforeWeek = remainingStops(),
    beforeScore = score
  const hit = special ? town.sweep(from, { x, z }) : town.strike(h, x, z, !h || won, boost)
  if (special && !hit.removed.length) return
  // An ability can break several groups of buildings across frames.
  // Accumulate each newly detached piece once, including later paving hits.
  const split = special ? combo.split : { homes: 0, cars: 0 }
  let added = 0
  for (const { p } of hit.removed) {
    const n = weight(p)
    added += n
    if (split && p.s?.main) split.homes += n
    else if (split && p.s?.kind === 'car') split.cars += n
  }
  if (!special && added > 0) combo.hit()
  score += added
  if (added) {
    if (!beforeScore || hundredths(beforeScore, maxScore) !== progress()) reached = active
    quietSwings = 0
  } else if (!special) quietSwings++
  const paving = hit.removed.every(({ p }) => p.kind === 'road')
  if (special) {
    if (
      !false &&
      combo.crash?.car &&
      !combo.crash.intercepted &&
      hit.removed.some((r) => r.p.s?.name === combo.crash.car)
    ) {
      const q = combo.crash
      q.intercepted = true
      const record = q.metres > (save.intercept || 0)
      if (record) save.intercept = q.metres
      const el = $('ribbon')
      el.textContent = (record ? '截车新纪录 ' : '空中截车 ') + q.metres.toFixed(1) + ' 米'
      el.getAnimations().forEach((a) => a.cancel())
      el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], {
        duration: 2850,
        fill: 'both',
      })
      sound.chime([659, 880, 1175, 1568], 0.088, 0.25)
    }
    combo.total += added
    h = hit.removed.find(({ p }) => p.hulls.length)?.p.hulls[0]
  }
  // Include late road tiles in the same counter as the combo recap.
  if (added > 0 && special && paving && !$('gain').hidden) $('gain').textContent = '+' + fmt(combo.total)
  if (added > 0 && (!special || !paving)) {
    const gain = $('gain')
    gain.hidden = false
    gain.textContent = '+' + fmt(special ? combo.total : added)
    gain.getAnimations().forEach((a) => a.cancel())
    gain.animate(
      [
        { transform: 'scale(.68)', opacity: 0 },
        { transform: 'scale(1.18)', opacity: 1, offset: 0.17 },
        { transform: 'translateY(-18px)', opacity: 1, offset: 0.67 },
        { transform: 'translateY(-53px)', opacity: 0 },
      ],
      { duration: 730, fill: 'both' },
    )
    if (hit.failures.length) navigator.vibrate?.(15)
  }
  const fall = hit.failures.length
  if (special && fall) {
    combo.fallen += fall
    combo.drops.push(...hit.failures.map((s) => s.name))
  }
  if (fall >= 3 || (special && combo.fallen >= 3 && combo.fallen - fall < 3)) sound.triple()
  const double = fall > 0 && (special ? combo.fallen >= 2 && !combo.bonus : fall >= 2)
  if (fall && !false)
    for (const s of hit.failures) {
      if (outing[1].includes(s.name) && !tourLog.some((a) => a.name === s.name))
        tourLog.push({ name: s.name, hit: count })
    }
  const record = fall && !false && visitStops(town, save, count)
  if (record && tourLog.length === 3) save.precision.stops = tourLog.slice()
  const stage = fall && !false && recordStage(save, town.cleared - fall, town.cleared, count)
  if (fall) {
    const falling = special ? combo.drops : hit.failures.map((s) => s.name)
    if (
      !false &&
      markSpecial(
        save,
        week % 4,
        falling,
        special ? combo.id : boost ? 'starHammer' : 'swing',
        !nDown(cars) && !damaged(),
      )
    ) {
      const el = $('ribbon')
      el.textContent = '特别章 · ' + missions[week % 4]
      el.getAnimations().forEach((a) => a.cancel())
      el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.83 }, { opacity: 0 }], {
        duration: 3100,
        fill: 'both',
      })
    }
    award('first')
    if (!false && save.week !== week && !remainingStops()) {
      save.week = week
      save.routes ??= {}
      save.routes[outing[0]] = week
      sound.chime([523, 659, 784, 932, 1046, 1318], 0.113, 0.2)
      $('ribbon').textContent = outing[0] + ' · 集齐三站'
      $('ribbon').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 3960, fill: 'both' })
    }
    if (double) award('chain')
    if (town.cleared >= 10 && cars.every((s) => s.parts.every((p) => !p.gone))) award('protect')
    if (town.cleared === 49 && count <= 130) award('expert')
  }
  if (!town.remaining) award('tidy')
  if (mode === 'rush' && score >= 15000) award('swift')
  if (targetScore && ranking() >= targetScore) {
    targetScore = 0
  }
  if (!special && !boost && added > 0) {
    const old = charge
    charge = Math.min(3, charge + (fall ? 1 : won ? 0.5 : 0))
    if (charge > old) {
      const el = $('limit')
      el.classList.remove('earned')
      requestAnimationFrame(() => el.classList.add('earned'))
    }
    if (old < 3 && charge === 3) sound.chime([784, 988, 1175, 1568], 0.057, 0.132)
  }
  if (!special && boost) wave = { x, z, t: 0 }
  if (!special || !paving) {
    effects.start(h?.x ?? x, h?.p.kind === 'car' ? 0.62 : h ? 1.08 : 0.08, h?.z ?? z)
    if (!special || powerSound <= 0 || fall) {
      sound.impact(
        !!h,
        fall,
        hit.removed.some((q) => q.p.s?.kind === 'car'),
      )
      powerSound = 0.19
    }
  }
  if (hit.removed.length) {
    physics.burst(hit)
    view.rebuild(paving)
    if (!special) {
      shake = fall ? 0.125 : h ? 0.074 : 0.034
      hitStop = fall ? 0.063 : 0.027
    } else if (!paving) shake = fall ? 0.059 : 0.025
    if (fall) {
      const site = hit.failures[0]
      if (!special)
        reveal = {
          site,
          age: 0,
          power: site.kind === 'tower' ? 1 : site.kind === 'stand' || site.kind === 'fountain' ? 0.26 : 0.59,
        }
      if (fall > 1) {
        notify(fall + ' 栋连倒 · ' + fmt(added) + ' 颗' + (gainsStar ? ' · 星锤 +1' : ''), 1.82)
        if (fall === 2) sound.chime([392, 494, 587], 0.09, 0.46)
      } else notify(site.name + '坍塌   ' + fmt(added) + ' 颗', 1.58)
    } else if (h?.p.s.down && h.p.s.kind === 'car') notify(h.p.s.name + '拆完了', 1.1)
    else if (!fall && h?.p.s.kind === 'car' && !h.p.s.down) {
      notify(h.p.s.name + ' · ' + vehicleLeft(h.p.s, true), 1.95)
    } else if (!special && h?.p.kind === 'pier') {
      const s = h.p.s,
        remain = s.feet.filter((p) => !p.gone).length
      notify(s.name + ' · 楼下余 ' + remain + ' 柱', 0.94)
      if (count === 1 && s.name === '马卡龙摊' && !false && !plan) {
        const d = (h) => dist(h.x - pos.x, h.z - pos.z) + Math.abs(h.x - pos.x)
        learn = s.feet
          .filter((p) => !p.gone)
          .map((p) => p.hulls[0])
          .sort((a, b) => d(a) - d(b))[0]
        if (learn) learn.until = elapsed + 5
      }
    } else if (!special && h?.p.kind === 'wall' && count < 7) notify('再砸金箍柱，拆掉整栋楼', 1.3)
  }
  if (!special || !paving)
    event(special ? 'skill-hit' : 'smash', {
      part: h ? h.p.id : -1,
      swing: special ? combo.id : action.kind,
      fall: hit.failures.map((s) => s.name),
    })
  if (mode !== 'rush' && !won && town.cleared === town.buildings.length) {
    won = true
    save.best = Math.min(count, save.best || Infinity)
    if (mode === 'challenge') save.challenge = true
    finishDelay = 2.24
    sound.chime([523, 659, 784, 1046, 1318, 1568], 0.12, 0.62)
  } else if (!town.remaining || (!won && mode === 'challenge' && count >= limit && !combo.pending && !special))
    finishDelay = 1.43
  tally()
  if (!special && !fall && h?.p.s.kind === 'wharf') notify(h.p.s.name + ' · 避开斜撑拆侧柱', 1.08)
  if (!special && !fall && h?.p.s.kind === 'ice')
    notify(
      h.p.s.cross
        ? h.p.s.parts.find((p) => p.kind === 'pin').gone
          ? '对角已断 · 补一根红白柱'
          : '找蓝扣，再补打红白柱'
        : '找红色糖扣 · 一锤拆双柱',
    )
  const guardLost = intact && !!(nDown(cars) || damaged())
  if (
    !special &&
    !false &&
    intact &&
    !guardLost &&
    !save.badges.protect &&
    combo.next &&
    !combo.pending &&
    combo.combo === combo.goal - 1 &&
    cars.some((c) => !c.down && dist(c.x - pos.x, c.z - pos.z) < 12)
  ) {
    notify(combo.next.name + '可能波及车辆 · 移动改向', 1.55)
  }
  if (!false && !save.badges.protect && guardLost) {
    if (source($('message')).includes('可能波及车辆')) {
      toast = 0
      $('message').hidden = true
    }
    const el = $('ribbon')
    el.textContent = '擦碰车辆 · 护车中断'
    el.getAnimations().forEach((a) => a.cancel())
    el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
      duration: 2380,
      fill: 'both',
    })
  }
  if (!false && !special && !combo.pending && charge === 3 && count < 28 && fall === 1)
    notify('星锤充满 · 下一锤自动释放', 1.82)
  // A special may topple the neighbour on a later pulse. Evaluate its
  // overall direction once, after the final pulse, against the original pin.
  if (plan && !special && !paving) {
    const onPath = plan.footings.some((b) => b.p === h?.p)
    trackPlan(true)
    // A selected post is clear. Protect the next swing from hitting the
    // opposite side of this building or a passing car in the new gap.
    if (onPath && plan && !combo.pending && !false) {
      const next = town.target(pos.x, pos.z, pos.yaw)
      if (!plan.footings.some((b) => b.p === next?.p)) {
        learn = plan.next
        learn.until = Infinity
        interrupted = true
        neutral = 0
        notify(postCue(), 2.2)
      }
    }
  }
  if (!special || !paving || !town.remaining) checkpoint()
  if (!false && mode === 'rush' && score >= 15000) {
    if (beforeScore < 15000) {
      notify('加赛 · 单招倒两栋才算一次', 2.65)
      sound.chime([660, 880, 1046, 1318], 0.086, 0.26)
    }
    // The swing that crosses 15,000 counts, including a multi-pulse
    // skill reaching the score on a later pulse. Never award it twice.
    if (double || (special && combo.fallen >= 2 && !combo.bonus)) {
      if (special) combo.bonus = true
      relay++
      save.relayCount = Math.max(save.relayCount || 0, Math.min(relay, 2))
      notify(
        relay === 1
          ? beforeScore < 15000
            ? '达标连倒 · 加赛 1/2'
            : '加赛 1/2 · 再来一次连倒'
          : relay === 2
            ? '双连倒达成 · 挑战 35,000 分'
            : relay + ' 次连倒 · ' + fmt(added) + ' 颗',
        2.2,
      )
    }
    if (relay >= 2) save.relay = Math.max(score, save.relay || 0)
    chase()
    if (beforeScore >= 15000 && fall === 1 && !double && relay < 2 && !special && !plan)
      notify('仅倒一栋 · 单招倒两栋才算连倒', 1.9)
    if (double || (relay && beforeScore < 15000)) checkpoint()
  }
  if (special && fall && combo.drops.length > 1) showDrops(combo.drops, combo.total, combo.split, combo.bonus)
  if (!special && fall > 1)
    showDrops(
      hit.failures.map((s) => s.name),
      added,
      split,
      score >= 15000,
    )
  if (stage && !record && beforeWeek === remainingStops() && !guardLost) {
    const el = $('ribbon')
    el.textContent = '拆完 ' + stage + ' 座 · 最少 ' + count + ' 锤'
    el.getAnimations().forEach((a) => a.cancel())
    el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], {
      duration: 2600,
      fill: 'both',
    })
    sound.chime([523, 659, 880], 0.085, 0.18)
  }
  if (record || (!false && fall && beforeWeek > remainingStops())) {
    const el = $('ribbon')
    el.textContent = record ? '单局三站 · 最少 ' + count + ' 锤' : weekLine()
    el.getAnimations().forEach((a) => a.cancel())
    el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.09 }, { opacity: 1, offset: 0.91 }, { opacity: 0 }], {
      duration: 4800,
      fill: 'both',
    })
  }
}
// Give the player time to steer before the deciding swing. The
// normal combo timer keeps running during this telegraph.
const liningUp = () =>
  combo.next &&
  !combo.pending &&
  !combo.active &&
  combo.combo === combo.goal - 1 &&
  combo.gap > chainWindow - 0.98
function showCombo() {
  const ring = $('dash')
  const charging = dashInput !== null,
    flying = combo.active && combo.id === 'fire'
  const fraction = charging ? heat : 1 - cooldown / cooldownTime
  const state = flying
    ? 'flying'
    : charging
      ? 'charging'
      : cooldown > 0
        ? 'cooling'
        : combo.active || combo.pending || finishDelay
          ? 'busy'
          : 'ready'
  $('hud').classList.toggle('aiming', charging)
  $('force').hidden = !charging
  if (charging) {
    const percent = Math.floor(heat * 100) + '%',
      hint = heat === 1 ? '满力 · 松手' : '松手冲刺'
    if ($('forcePercent').textContent !== percent) $('forcePercent').textContent = percent
    if (source($('forceHint')) !== hint) $('forceHint').textContent = hint
    $('forceFill').style.transform = 'scaleX(' + heat + ')'
    $('force').classList.toggle('full', heat === 1)
  }
  ring.classList.toggle('queued', queuedDash !== null)
  const blocked = state === 'busy'
  if (ring.ariaDisabled !== String(blocked)) ring.ariaDisabled = String(blocked)
  if (ring.dataset.charge !== state) ring.dataset.charge = state
  const dial = Math.round(fraction * 360) + 'deg'
  if (ring.style.getPropertyValue('--dial') !== dial) ring.style.setProperty('--dial', dial)
  const labelText = cooldown > 0 ? (Math.ceil(cooldown * 10) / 10).toFixed(1) + 's' : ''
  if ($('cd').textContent !== labelText) $('cd').textContent = labelText
  const el = $('combo'),
    live = combo.active,
    show = !charging && (live || combo.combo > 0)
  if (el.hidden === show) el.hidden = !show
  $('hud').classList.toggle('powering', live)
  el.classList.toggle('primed', !!liningUp() && !charging)
  if (!show) return
  const label = live
    ? (combo.crash ? '暴风连砸' : combo.kind.name) +
      '  ' +
      (Math.ceil((combo.duration - combo.time) * 10) / 10).toFixed(1) +
      's'
    : combo.pending
      ? combo.kind.name
      : combo.next.name + ' ' + combo.combo + '/' + combo.goal
  if (source($('comboName')) !== label) $('comboName').textContent = label
  el.style.setProperty('--glaze', combo.kind?.color || combo.next?.color || '#ffca49')
  $('comboFill').style.transform =
    'scaleX(' + sat(live ? 1 - combo.time / combo.duration : combo.gap / chainWindow) + ')'
}
let speed = 0,
  rain = 0,
  footfall = 0,
  leftStep = false
function startPower() {
  if (!combo.begin(town, pos)) return
  followUp = false
  powerSound = 0
  reveal = learn = guide = liveGuide = null
  boost = false
  heat = hold = 0
  $('message').hidden = true
  toast = 0
  hitStop = 0
  wave = null
  // A stopped bus or a blast reaching a parked car doesn't count. Capture
  // motion at release so braking for the hero doesn't erase a fair hit.
  combo.moving =
    combo.id === 'fire' ? new Set(town.traffic.fleet.filter((s) => !s.down && s.motion.speed > 0.7)) : null
  sound.ability(combo.id)
  event('skill', { skill: combo.id })
  tally()
  checkpoint()
}
function abilityHit(from, b) {
  resolveHit(null, b.x, b.z, from)
}
function rocket(dt) {
  const state = combo,
    origin = state.origin,
    si = Math.sin(origin.yaw),
    co = Math.cos(origin.yaw)
  const t = state.time + dt
  if (!state.crash && t > 0.071) {
    // Small substeps prevent tunnelling through thin columns at low FPS.
    const ease = (u) => 1 - (1 - sat((u - 0.071) / 0.37)) ** 1.36
    let remaining = dashRange(state.power) * (ease(t) - ease(state.time))
    while (remaining > 0.0001) {
      const d = Math.min(remaining, 0.12)
      const x = pos.x + si * d,
        z = pos.z - co * d
      const stop = probe(town, x, z, si, co)
      if (stop === 'shore') break
      if (stop) {
        const obstacle = stop.p ? stop : null
        if (t >= 0.139) {
          state.crash = { x: obstacle?.x ?? x + si * 1.42, z: obstacle?.z ?? z - co * 1.42, time: t, k: 0 }
          const car = obstacle?.p.s
          const range = Math.floor(dist(pos.x - origin.x, pos.z - origin.z) * 10) / 10
          if (range >= 6 && state.moving?.has(car)) {
            state.crash.car = car.name
            state.crash.metres = range
          }
          sound.voice('air', 1200, 84, 0.25, 0.21)
          shake = 0.116
        }
        break
      }
      pos.x = x
      pos.z = z
      remaining -= d
    }
  }
  const q = state.crash
  if (!q) return
  // One charged input, six individually timed contacts. Advance the blows
  // through the obstacle instead of deleting everything on the launch path.
  while (q.k < 6 && t >= q.time + 0.088 + 0.16 * q.k) {
    const k = q.k++,
      end = k === 5,
      b = blow(q, si, co, k, state.power)
    abilityHit(b, b)
    effects.start(b.x, end ? 0.12 : 1, b.z)
    sound.voice('triangle', 250 + k * 33, 66, 0.132, 0.125)
    sound.voice('air', 2700, 360, 0.116, 0.069)
    shake = end ? 0.13 : 0.047
    if (end) {
      wave = { ...b, t: 0 }
      sound.chime([494, 659, 988], 0.047)
    }
  }
}
function advancePower(dt) {
  const id = combo.id
  powerSound -= dt
  if (id === 'fire') rocket(dt)
  if (id === 'dash') {
    const curve = (t) => {
      const u = sat((t - 0.15) / 0.9)
      return u * u * (3 - 2 * u)
    }
    let travel = 13 * (curve(combo.time + dt) - curve(combo.time))
    // Sweep only over contiguous island cells, even at low frame rates.
    let x = pos.x,
      z = pos.z
    const yaw = combo.origin.yaw
    while (travel > 0.00001) {
      const d = Math.min(0.14, travel),
        u = x + Math.sin(yaw) * d,
        v = z - Math.cos(yaw) * d
      if (!town.plan.get(u, v)) break
      x = u
      z = v
      travel -= d
    }
    if (x !== pos.x || z !== pos.z) {
      abilityHit({ x: pos.x, z: pos.z, effect: id, radius: 2.1 }, { x, z })
      town.move(pos, x - pos.x, z - pos.z)
    }
  }
  const end = combo.step(dt, pos, abilityHit, (i) => {
    if (id === 'spin') sound.turn(i)
    else sound.accent(id, i)
    if (id === 'slam' || id === 'hole') shake = 0.16
  })
  if (id === 'hole' && combo.time > 1.32 && combo.time < 2.09)
    physics.attract(landing(combo.origin, id), dt, 2.35)
  if (end) {
    if (plan && combo.total) trackPlan(true)
    if (combo.drops.length > 1) showDrops(combo.drops, combo.total, combo.split, combo.bonus)
    else if (combo.total && !combo.bonus)
      notify((combo.crash ? '暴风六连砸' : combo.kind.name) + '  +' + fmt(combo.total) + ' 分', 1.12)
    combo.reset()
    quietSwings = id === 'fire' ? 0 : 1
    if (id === 'fire') neutral = 0
    watch = linkHint = null
    if (!won && mode === 'challenge' && count >= limit) finishDelay = 1.43
    tally()
    checkpoint()
  }
}
function simulate(dt, real = dt) {
  elapsed += dt
  combo.tick(dt)
  if (started && !finishDelay) {
    active += real
    if (mode === 'rush') active = Math.min(60, active)
  }
  if (!finishDelay) town.traffic.step(dt, pos, guide?.p?.s.main && speed > 0.005 ? guide : null)
  if (mode === 'rush' && started) {
    const mark = Math.max(0, Math.ceil(60 - active))
    if (mark > 0 && mark <= 5 && clock !== mark) sound.chime([523 + (5 - mark) * 80], 0.08)
    if (clock !== Math.max(0, Math.ceil(60 - active))) tally()
    if (active >= 60 && !roundEnded) {
      roundEnded = true
      action = null
      combo.reset()
      clearInput()
      sound.coda(score > 0 && score > (save.rush || 0))
      finishDelay = 0.7
    }
  }
  $('nav').classList.toggle(
    'invite',
    started && !guide && !action && !combo.active && neutral > 2.15 && quietSwings > 0,
  )
  if (started && (tipTime += dt) > (h < 700 ? 1.45 : 3.15)) $('tips').hidden = true
  if (toast > 0 && (toast -= dt) <= 0) $('message').hidden = true
  if (guide && (guide.p?.gone || guide.gone)) guide = null
  if (!guide) {
    braking = null
    blockedFor = 0
    approaching = false
  } else if (elapsed >= trafficAt) {
    trafficAt = elapsed + 0.18
    approaching = approachCars(cars, pos, route, guide, 7)[0] || null
  }
  if (guide && route.checkAgain && elapsed >= route.checkAgain && route.length && guide.p?.s.main && !action) {
    // Re-check long deviations a few times as the traffic clears. Stay on
    // the same side unless the shortcut saves a meaningful distance.
    const old = routeLeft(guide),
      alt = guidePath(guide)
    // A short gap between two cars is not a new route. Before sending
    // the player back across a lane, check for a second vehicle near it.
    const shorter = !alt.retry && old - alt.metres > 5
    const risky =
      shorter && approachCars(cars, pos, alt, guide, 6).some((s) => s.motion?.speed > 0.5 && !s.motion.line.rail)
    if (shorter && !risky) {
      route = alt
      detourNotice('道路畅通 · 少走 ' + Math.floor(old - alt.metres) + ' 米')
    } else route.checkAgain = --route.checks > 0 ? elapsed + 1.18 : 0
  }
  if (guide?.p?.s?.motion && elapsed >= pursuitAt) {
    // Compare with the last known target, not the penultimate turn.
    // Replan on vehicle travel even on a previously straight stretch.
    pursuitAt = elapsed + 0.3
    if (dist(guide.x - route.aimX, guide.z - route.aimZ) > 1.55) route = town.pursuit(pos, guide)
  }
  if (liveGuide) {
    if (liveGuide !== guide || toast <= 0) {
      liveGuide = null
      $('message').hidden = true
    } else {
      const text = steer(guide)
      if (source($('message')) !== text) $('message').textContent = text
    }
  }
  const key = (...ks) => (ks.some((k) => keys.has(k)) ? 1 : 0)
  const turn = key('KeyE') - key('KeyQ')
  if (turn) {
    guide = learn = null
    pos.yaw += turn * dt * 1.85
  }
  let x = pad.x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
    f = pad.y + key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown')
  const mag = Math.min(1, dist(x, f)),
    steering = mag > 0.12 && !roundEnded && !finishDelay
  const canMove = !combo.active || combo.id === 'spin'
  if (!cooldown && !combo.active && !combo.pending && queuedDash !== null) {
    const id = queuedDash
    queuedDash = null
    beginDash(id)
  }
  if (dashInput !== null) windUp()
  speed = 0
  if (steering) {
    followUp = false
    neutral = 0
    quietSwings = 0
    if (!combo.active && action && !action.hit) {
      if (boost) {
        charge = 3
        tally()
      }
      action = null
      boost = false
    }
    if (basis == null) basis = guide ? pos.yaw : cameraYaw
    const aligning = plan && guide?.p?.s === plan.s && dist(guide.x - pos.x, guide.z - pos.z) < 3.9
    if (aligning && swipe && Math.abs(x) > 0.3 && f > -0.45 && swipe.tracking) {
      // A short sideways slide at a post is a sidestep, not an instruction
      // to spin the camera toward the sea. Pull down or swipe anew to exit.
      const across = x * 0.61
      const angle = Math.atan2(plan.s.x - pos.x, pos.z - plan.s.z)
      const step = dt * 3.18 * across
      if (canMove) town.move(pos, Math.cos(angle) * step, Math.sin(angle) * step)
      const target = guide
      pos.yaw = Math.atan2(target.x - pos.x, pos.z - target.z)
      basis = pos.yaw
      if (elapsed >= replanAt) {
        route = guidePath(guide)
        replanAt = elapsed + 0.24
      }
      x = 0
      f = 0
    } else if (Math.abs(x) > 0.3 || f < -0.1) {
      guide = null
      learn = null
    }
    if (learn && f > 0.12 && !guide && !learn.p.gone && elapsed < learn.until) lead(learn, !!plan)
    let heading = basis + Math.atan2(x, f),
      arrived = !!(aligning && x === 0 && f === 0)
    if (guide && f > 0.1 && Math.abs(x) <= 0.3) {
      if (swipe && plan) swipe.tracking = true
      const near = dist(guide.x - pos.x, guide.z - pos.z) < 2.85
      const lined = near && town.target(pos.x, pos.z, Math.atan2(guide.x - pos.x, pos.z - guide.z))?.p === guide.p
      if (near && (lined || (!guide.p?.s.main && !plan))) {
        route.length = 0
        route.retry = false
        route.clearWay = false
      }
      const hadTurn = route.length > 0
      while (route.length && dist(route[0].x - pos.x, route[0].z - pos.z) < 0.34) route.shift()
      if (route.retry && !route.length && (hadTurn || elapsed >= replanAt)) {
        const left = routeLeft(guide)
        route = guidePath(guide)
        const extra = Math.round(routeLeft(guide) - left)
        if (guide.p?.s.main && extra > 5 && !route.retry) {
          route.checkAgain = elapsed + 0.62
          route.checks = 4
          detourNotice((approaching ? '绕开' + approaching.name : '正在绕行') + ' · 多走约 ' + extra + ' 米')
        }
        replanAt = elapsed + 0.52
      }
      const dest = route[0] || guide
      heading = Math.atan2(dest.x - pos.x, pos.z - dest.z)
      const left = dist(guide.x - pos.x, guide.z - pos.z)
      arrived = !route.length && (left < 1.68 || (guide.p?.s.main && left < 2.12 && lined))
      if (arrived && lined && braking !== guide) {
        braking = guide
        if (guide.p?.s.kind !== 'car') notify('已到跟前 · 松手落锤', 1.29)
      }
      basis = heading
    }
    if (canMove) {
      const d = heading - pos.yaw
      pos.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 14))
      // Walk the turns on a selected chain route without spending the dash.
      const following = !!(guide && f > 0.1 && Math.abs(x) <= 0.3 && !arrived && (!route.retry || route.length))
      const stride = (combo.active ? 7.84 : guide ? 7.54 : 6.32) * dt * mag * (1 - 0.79 * heat)
      const ox = pos.x,
        oz = pos.z
      if (!arrived) town.move(pos, Math.sin(heading) * stride, -Math.cos(heading) * stride)
      const meters = dist(pos.x - ox, pos.z - oz)
      speed = Math.min(mag, meters / Math.max(0.001, dt * 4.8))
      // A bus can enter the route after the map closes. Keep the selected
      // footing and re-route around the current vehicle instead of forcing
      // the player to stop and accidentally hit it.
      if (following && elapsed >= replanAt) {
        const advance = (pos.x - ox) * Math.sin(heading) - (pos.z - oz) * Math.cos(heading)
        blockedFor = advance < stride * 0.3 ? blockedFor + dt : 0
        if (blockedFor > 0.19) {
          blockedFor = 0
          replanAt = elapsed + 0.68
          const ahead = town.target(pos.x, pos.z, heading)
          const car = ahead?.p?.s?.kind === 'car' && guide.p?.s !== ahead.p.s
          const old = routeLeft(guide)
          const vehicle = car ? ahead.p.s : approachCars(cars, pos, route, guide, 3.4)[0]
          const nextPath = guidePath(guide)
          // A moving car can leave the lane in less than a second. Keep
          // walking the short route during one gap before crossing the island.
          if (
            guide.p?.s.main &&
            vehicle?.motion?.speed > 0.45 &&
            !vehicle.motion.line.rail &&
            nextPath.metres > old + 10 &&
            (vehicle !== lastCrossing || elapsed - waitForGap > 3)
          ) {
            waitForGap = elapsed
            lastCrossing = vehicle
            replanAt = elapsed + clamp((vehicle.motion.L + 0.35) / vehicle.motion.speed, 0.82, 1.45)
            route.checkAgain = 0
            notify('途中有车 · ' + vehicle.name + ' · 保持上滑', 1.04)
          } else {
            route = nextPath
            const detour = routeLeft(guide) - dist(guide.x - pos.x, guide.z - pos.z)
            const cue =
              detour > 4 && route.length
                ? '正在绕行 · 多走约 ' + Math.ceil(detour) + ' 米'
                : car
                  ? '横滑绕车 · 松手砸车'
                  : route.clearWay || route.retry
                    ? ahead
                      ? '前路受阻 · 可松手砸开'
                      : '按住冲刺键瞄准'
                    : approaching
                      ? '前方有车 · 正在绕行'
                      : '转到另一侧 · 保持上滑'
            if (guide.p?.s.main && route.length && !route.retry && detour > 4) {
              const by = Math.round(routeLeft(guide) - old)
              if (vehicle || by > 3) {
                route.checkAgain = elapsed + (by > 12 ? 0.58 : 1.02)
                route.checks = by > 12 ? 5 : 3
              }
              const name = vehicle ? '绕开' + vehicle.name : '正在绕行'
              detourNotice(name + (by > 3 ? ' · 多走约 ' + by + ' 米' : ''))
            } else notify(cue, 1.48)
          }
        }
      } else blockedFor = 0
      if (!combo.active && meters > 0.0005 && (footfall -= meters) <= 0) {
        footfall = 1.215
        leftStep = !leftStep
        sound.footstep(leftStep, pos.y < -0.09)
      }
    }
  } else {
    basis = null
    neutral = dashInput === null ? neutral + dt : 0
  }
  pos.y += (physics.surface(pos.x, pos.z) - pos.y) * Math.min(1, dt * 16)
  if (combo.active) advancePower(dt)
  else if (
    !interrupted &&
    dashInput === null &&
    queuedDash === null &&
    !action &&
    !finishDelay &&
    !steering &&
    !liningUp() &&
    neutral > 0.096 &&
    (started || false)
  ) {
    // Stop after clearing this spot. Keep a short window to run to
    // the next real contact while the preview shows the pending skill.
    const target = town.target(pos.x, pos.z, pos.yaw)
    if (target || (!quietSwings && groundAhead())) attack()
    else quietSwings = 1
  }
  if (action) {
    action.t += dt
    if (!action.hit && action.t >= action.duration * 0.55) impact()
    if (action.t >= action.duration) {
      action = null
      if (combo.pending) startPower()
    }
  }
  if (reveal && (reveal.age += dt) > 1.76) reveal = null
  const hits = physics.update(dt)
  if ((rain -= dt) <= 0 && hits > 0) {
    rain = 0.094
    sound.sprinkle(hits)
    if (hits > 70) shake = Math.max(shake, 0.039)
  }
  if (finishDelay > 0 && !combo.active && !combo.pending && (finishDelay -= dt) <= 0) {
    finishDelay = 0
    open(roundEnded ? 'time' : !town.remaining ? 'all' : won ? 'won' : 'lost')
  }
}
function render(dt) {
  showClock()
  const diff = pos.yaw - cameraYaw
  cameraYaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 5.4))
  const p = pos,
    si = Math.sin(cameraYaw),
    co = Math.cos(cameraYaw)
  let intensity = 0,
    aim = 0,
    lift = 0
  if (reveal) {
    const { age, site, power } = reveal
    const ramp = clamp(age / 0.249, 0, 1),
      fade = clamp((1.76 - age) / 0.93, 0, 1)
    intensity = ramp * ramp * (3 - 2 * ramp) * (fade * fade * (3 - 2 * fade)) * power
    const a = Math.atan2(site.x - p.x, p.z - site.z) - p.yaw
    aim = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -0.69, 0.69) * intensity * 0.282
    lift = intensity * clamp((1.13 - age) * 1.43, 0, 1)
  }
  const activeSkill = combo.active
  const skillPulse = activeSkill ? sat(Math.min(combo.time / 0.21, (combo.duration - combo.time) / 0.24)) : 0
  const tight = portrait && h < 700 && false
  const baseFov = portrait ? (tight ? 70 : 65) : 56
  const fov =
    baseFov +
    intensity * 13.5 +
    skillPulse * (portrait ? 11 : 8) +
    (activeSkill && combo.id === 'fire' && !combo.crash ? 8 : 0)
  if (camera.fov !== fov) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  const back = (portrait ? clamp(2.86 / camera.aspect, 5.18, 6.97) : 4.93) + intensity * 2.42 + skillPulse * 1.17,
    side = portrait ? 0.347 : 0.817
  shakeSeed += dt * 100
  shake *= Math.exp(-12 * dt)
  // Keep the character's framing while lifting the actual camera by 25%.
  const height = portrait ? 5.17 : 4.66,
    raised = height * 1.25
  const pitchDown = Math.atan2(raised - 1.17, back) - Math.atan2(height - 1.17, back)
  const y = p.y + raised,
    pitch = (portrait ? (tight ? -0.51 : false ? -0.462 : -0.425) : -0.45) + tilt
  const delta = -Math.sin(tilt) * 2.32 + intensity * 0.89 + skillPulse * 1.19
  camera.position.set(
    p.x - si * back + co * side + shake * Math.sin(shakeSeed),
    y + delta + shake * Math.cos(shakeSeed * 1.5),
    p.z + co * back + si * side,
  )
  camera.rotation.order = 'YXZ'
  camera.rotation.set(
    pitch * 0.96 - pitchDown + lift * 0.211 - intensity * 0.036 - skillPulse * 0.075,
    -cameraYaw - aim,
    shake * 0.059 * Math.sin(shakeSeed),
  )
  camera.updateMatrixWorld()
  const ang = action?.yaw ?? p.yaw
  const goal = activeSkill
    ? 0
    : action
      ? Math.atan2(Math.sin(p.yaw - ang), Math.cos(p.yaw - ang)) *
        Math.sin((Math.PI * action.t) / action.duration)
      : 0
  shadowTurn += (goal - shadowTurn) * Math.min(1, dt * 13)
  const point = hero.pose(p, speed, dt, elapsed, action, shadowTurn, combo, heat)
  flames(
    p,
    elapsed,
    combo.active && combo.id === 'fire' ? (combo.crash ? 0.37 : sat((combo.duration - combo.time) * 6)) : heat,
  )
  skillFx(combo, p, point, camera)
  showCombo()
  const mark = dashInput !== null ? forecastDash(town, p, heat) : null
  $('landing').hidden = !mark && queuedDash === null
  if (mark) {
    const obj = mark.stop?.p?.s || mark.stop?.s
    const edge = mark.stop === 'shore'
    // Forecast the six real sweeps, including roofs that fall onto a parked car.
    if (
      mark.hits &&
      (!warning ||
        warning.obj !== obj ||
        elapsed - warning.t > 0.115 ||
        warning.max !== (heat === 1) ||
        Math.abs(warning.yaw - p.yaw) > 0.065)
    ) {
      const { cars, falls } = town.forecast(mark.hits)
      const neighbour = [...falls.keys()].find((s) => s.main && s !== obj)
      warning = { t: elapsed, obj, yaw: p.yaw, max: heat === 1, cars: cars.length, neighbour }
    }
    const risk = mark.hits ? warning.cars : 0
    mark.danger = !!risk
    const next = mark.hits && warning.neighbour
    const longShot = mark.distance >= 6 && obj?.motion?.speed > 0.7
    const selected = guide?.p?.s?.kind === 'car' ? guide.p.s : null
    const pursuit = selected && selected !== obj ? '追车目标 · ' + selected.name + '\n先碰到 · ' : ''
    const title =
      edge && !mark.distance
        ? '岸边止步 · 0.0 米\n转向再冲 · 不扣冷却'
        : pursuit +
          (longShot ? '空中截车 · ' : '') +
          (edge ? '岸边止步' : obj ? obj.name : '落点') +
          ' · ' +
          mark.distance.toFixed(1) +
          ' 米' +
          (next ? '\n预计带倒' + next.name : '') +
          (risk ? '\n预计波及 ' + risk + ' 辆车' : dashDrag && !next ? '\n滑动冲刺键瞄准' : '')
    $('landing').classList.toggle('warn', edge || !!risk)
    if (source($('landing')) !== title) $('landing').textContent = title
    $('aim').style.transform = 'rotate(' + (p.yaw - cameraYaw) + 'rad)'
    $('aim').classList.toggle('warn', edge || !!risk)
  } else if (queuedDash !== null) {
    $('landing').classList.remove('warn')
    if (source($('landing')) !== '按住等待 · 冷却后蓄力') $('landing').textContent = '按住等待 · 冷却后蓄力'
  }
  guideLine(p, mark, heat, elapsed)
  effects.update(dt, point)
  view.update(elapsed, p, camera)
  if (activeSkill) {
    $('gain').style.left = '53%'
    $('guard').hidden = true
    blastRing.visible = false
    $('target').hidden = true
    renderer.render(scene, camera)
    return
  }
  const contact = town.target(p.x, p.z, p.yaw)
  // Release always describes the next actual hit. In particular, a pin
  // or a pier can enter reach in the middle of a vehicle detour.
  const moving = !!swipe?.moved || (keys.size > 0 && neutral === 0)
  const isCar = contact?.p?.s.kind === 'car'
  const atCar = isCar && (!guide || guide.p?.s === contact.p.s)
  const intended = !!contact && (!guide || guide.p === contact.p || plan?.footings.some((h) => h.p === contact.p))
  const atPost = intended && contact.p.kind === 'pier'
  const atPin = intended && contact.p.kind === 'pin'
  const reaching = moving && (atPost || atPin)
  const oldTip = toast > 0 ? source($('message')) : ''
  const oldCar = /松手砸车|途中有车|横滑绕车|已贴车|松手砸.+车|松手砸.+巴士/.test(oldTip)
  if (
    oldTip &&
    (((atCar || reaching) &&
      (liveGuide || oldCar || /再靠近|抄近道|前路受阻|正在绕行|保持上滑|已到跟前|绕开|道路畅通/.test(oldTip))) ||
      (/下柱约|路程约/.test(oldTip) && (!guide || toast < 0.54)) ||
      (oldCar && !isCar) ||
      (!moving && /已到跟前|松手落锤|松手砸车/.test(oldTip)))
  ) {
    liveGuide = null
    toast = 0
    $('message').hidden = true
  }
  const focus =
    ((atCar || reaching) && contact) ||
    (guide && (route[0] || guide)) ||
    learn ||
    (plan && dist(plan.next.x - p.x, plan.next.z - p.z) < 2.85 && !contact ? plan.next : contact)
  const onRoad = guide && !atCar && !reaching && route.length > 0
  const roadblock = guide && !route.length && route.retry && dist(guide.x - p.x, guide.z - p.z) > 2.85
  const ready = !!liningUp() && heat === 0
  const teaching = !!learn && focus === learn && !action
  const ax = contact?.x ?? p.x + si * 1.51,
    az = contact?.z ?? p.z - co * 1.51
  if (
    !watch ||
    (contact && elapsed - watch.at > 0.21) ||
    watch.plan !== plan ||
    watch.contact !== contact ||
    watch.count !== count ||
    watch.full !== (charge === 3) ||
    (charge === 3 && (ax !== watch.x || az !== watch.z))
  ) {
    const key = contact?.p?.s?.kind
    const forecast =
      charge === 3 ? town.forecast([contact], true, { x: ax, z: az }) : contact ? town.forecast([contact]) : null
    watch = {
      at: elapsed,
      vehicle: forecast?.cars[0],
      danger: key === 'car' || !!forecast?.cars.length,
      contact,
      count,
      x: ax,
      z: az,
      full: charge === 3,
      plan,
      fall: forecast?.falls.get(plan?.s),
      linked: forecast?.falls.has(plan?.other),
    }
  }
  $('guard').hidden = !(
    guarding &&
    !atCar &&
    !mark &&
    queuedDash === null &&
    (!action || !action.hit) &&
    (!started || watch.danger)
  )
  if (!$('guard').hidden) {
    const risk = watch.danger
    const label = risk ? '护车徽章 · 将波及车辆' : '护车徽章 · 不伤车拆 10 座'
    $('guard').hidden = false
    $('guard').classList.toggle('warn', risk)
    if (source($('guard')) !== label) $('guard').textContent = label
  }
  blastRing.visible = !mark && (charge === 3 || !!wave)
  if (wave) {
    wave.t += dt
    blastRing.position.set(wave.x, 0.36, wave.z)
    blastRing.scale.setScalar(0.3 + wave.t * 4.3)
    blastRing.material.opacity = Math.max(0, 1 - wave.t * 2.15)
    if (wave.t > 0.47) wave = null
  } else if (charge === 3) {
    blastRing.position.set(ax, 0.24, az)
    blastRing.material.color.set(watch.danger ? 0xff263f : 0xffcc25)
    blastRing.scale.setScalar(1)
    blastRing.material.opacity = 0.59 + 0.23 * Math.sin(elapsed * 4)
  }
  if (linkHint?.focus !== focus || linkHint?.count !== count || linkHint?.teaching !== teaching) {
    const s = focus?.p?.s
    const prediction = focus?.p?.kind === 'pier' ? town.topple(s, focus.p, focus.x, focus.z) : null
    const other = prediction?.sweep.find((h) => h.p.s.main && h.p.kind === 'pier')
    linkHint = { focus, count, prediction, teaching }
    const marked = !!plan && plan.footings.some((b) => b.p === focus?.p)
    $('target').classList.toggle('next', marked)
    $('chain').classList.toggle('route', marked)
    const risk = (prediction || focus?.p?.kind === 'pin') && town.forecast([focus]).cars[0]
    $('chain').classList.toggle('danger', !!risk)
    const hint =
      teaching && plan
        ? postCue()
        : teaching
          ? touch
            ? '滑向下一柱'
            : '按 W 靠近下一柱'
          : risk
            ? '会砸到' + risk.name
            : other
              ? '可撞击 · ' + other.p.s.name
              : marked
                ? '路线还差 ' + plan.footings.length + ' 柱'
                : s?.fork
                  ? '金红两柱 · 金蓝侧三柱'
                  : s?.spire && !plan
                    ? '红白柱带倒风车'
                    : s?.kind === 'pavilion'
                      ? '六脚亭 · 拆相邻三柱'
                      : s?.kind === 'shell'
                        ? '圆顶 · 拆相邻两柱'
                        : s?.cross
                          ? s.parts.find((p) => p.kind === 'pin').gone
                            ? '补打红白柱'
                            : '蓝扣断对角'
                          : s?.kind === 'ice'
                            ? '红扣断双柱'
                            : s?.kind === 'wharf'
                              ? '绕开斜撑'
                              : s?.kind === 'blue'
                                ? '红白柱承重'
                                : s?.kind === 'mac'
                                  ? '相邻三柱'
                                  : ''
    $('chain').hidden = !hint || !!s?.down
    linkHint.label = s?.down ? '' : hint
  }
  if (plan) {
    const b = plan.next
    $('bearing').style.transform = 'rotate(' + (Math.atan2(b.x - p.x, p.z - b.z) - p.yaw) + 'rad)'
  }
  const marked = !!plan && plan.footings.some((b) => b.p === focus?.p)
  const showPin =
    focus && (!action || marked || ready || (focus.p?.kind === 'pier' && action.hit)) && !finishDelay
  $('target').hidden = !showPin
  if (showPin) {
    if (focus.p && dist(focus.x - p.x, focus.z - p.z) < 6.8)
      view.sight.set(focus.x, focus.p.s.kind === 'car' ? 0.75 : 1.32, focus.z, focus.p.s.kind === 'car' ? 2 : 1)
    const pt = new T.Vector3(
      focus.x,
      focus.p?.kind === 'car' ? 0.78 : focus.p?.kind === 'pier' ? 2.04 : focus.p ? 1.32 : 0.1,
      focus.z,
    ).project(camera)
    const top = new T.Vector3(p.x, p.y + 2.17, p.z).project(camera)
    const lateral = Math.abs(pt.x - top.x) * camera.aspect
    const distant = !!guide && !atCar && !reaching && dist(guide.x - p.x, guide.z - p.z) > 2.85
    const masked = !!distant || !!onRoad || (lateral < 0.32 && pt.y < top.y)
    if (masked) pt.y = Math.max(pt.y, top.y + (atCar ? Math.min(0.19, 72 / h) : 0.047))
    if (distant || onRoad) pt.y = Math.min(0.28, pt.y)
    const pin = focus.p?.kind === 'pin'
    $('target').classList.toggle('pin', pin)
    const planned = plan && contact?.p?.s === plan.s && (!onRoad || dist(contact.x - p.x, contact.z - p.z) < 2.2)
    let correction = ''
    if (planned && watch.fall && !watch.linked) {
      const f = watch.fall
      const angle = Math.atan2(f.x, -f.z) - Math.atan2(plan.other.x - plan.s.x, plan.s.z - plan.other.z)
      correction = Math.sin(angle) > 0 ? '左滑半步 · 对准后松手' : '右滑半步 · 对准后松手'
    }
    const obstruction = guide?.p?.s.kind === 'car' && contact && contact.p.s !== guide.p.s
    const detouring = guide && route.length && routeLeft(guide) > dist(guide.x - p.x, guide.z - p.z) + 5.9
    let cue = ''
    const resting =
      swipe && !swipe.moved && dashInput === null && !action && (!started || interrupted || waitingForPlayer)
    if (resting) cue = watch.danger ? '松手会砸车 · 滑动改向' : '松手落锤 · 滑动移动'
    else if (teaching && plan && interrupted) cue = postCue()
    else if ((!started || interrupted || waitingForPlayer) && !false && contact)
      cue = watch.danger ? '轻点会砸车 · 滑动避开' : '轻点落锤'
    else if (correction) cue = correction
    else if (obstruction) cue = '挡路 · ' + contact.p.s.name
    else if (atCar) cue = moving ? (guarding ? '松手砸车 · 护车中断' : '已贴车 · 松手砸') : ''
    else if (reaching) {
      cue = atPin ? (focus.p.s.cross ? '松手拆蓝扣' : '松手拆红扣') : '松手拆柱'
      if (watch.vehicle) cue += ' · 波及' + watch.vehicle.name
    } else if (roadblock) cue = contact ? '前路受阻 · 松手砸开' : '按住冲刺键瞄准'
    else if (guide && moving && isCar) cue = '横滑绕车 · 松手砸车'
    else if (guide && route.clearWay && contact) cue = '挡路 · ' + contact.p.s.name
    else if (guide && (route.retry || route.clearWay) && !onRoad) cue = '按住冲刺键瞄准'
    else if (detouring) cue = '正在绕行'
    else if (guide && plan && !onRoad) cue = '再靠近 · 等准星亮起'
    else if (pin) cue = focus.p.s.cross ? '蓝扣 · 断对角柱' : '拆红扣 · 两柱齐断'
    else if (ready) cue = '移动改向 · 停下出招'
    else if (approaching && guide && !atPost) cue = approaching.name + '接近'
    const callout = cue || (distant || onRoad || atCar ? '' : linkHint?.label)
    $('target').classList.toggle('primed', !!resting || ready || reaching || atCar)
    const topCue = toast > 0 && !$('message').hidden ? source($('message')) : ''
    const sameTraffic = guide && /横滑绕车|途中有车/.test(topCue) && /横滑绕车|途中有车/.test(callout)
    const sameRoute =
      guide && /正在绕行|前路受阻|抄近道|绕开|道路畅通/.test(topCue) && /正在绕行|前路受阻|再靠近/.test(callout)
    $('chain').hidden =
      !callout || topCue === callout || !!((atPost && topCue.includes('松手落锤')) || sameTraffic || sameRoute)
    if (callout && source($('chain')) !== callout) $('chain').textContent = callout
    // Replace a reticle over distant scenery with a contact label when the
    // target is hidden by the hero. Keep the dot on visible high targets.
    $('reticle').hidden = masked
    $('locked').hidden = !masked
    if (masked) {
      const metres = guide ? Math.max(0, routeLeft(guide) - (guide.p?.s.main ? 1.9 : 0)) : 0
      const title =
        distant || onRoad
          ? (guide.p?.s.name || '糖砖') +
            (topCue.includes('下柱约') || topCue.includes('路程约') ? '' : ' ' + metres.toFixed(1) + ' 米')
          : focus.p?.s.name || '糖砖'
      if (source($('locked')) !== title) $('locked').textContent = title
      pt.x = clamp(pt.x, (2 * (field.left + 63)) / w - 1, (2 * (field.right - 63)) / w - 1)
    }
    const aimX = ((pt.x + 1) * w) / 2 - field.left,
      aimY = ((1 - pt.y) * h) / 2 - field.top
    $('target').hidden =
      pt.z > 1 || pt.z < 0 || aimX < 19 || aimX > field.width - 19 || aimY < 19 || aimY > field.height - 19
    $('gain').style.left = pt.x < 0.04 ? (w < 480 ? '63%' : '70%') : '15%'
    $('target').style.setProperty('--aim-x', aimX + 'px')
    const nearScore =
      !portrait && aimX < scoreBox.right - field.left + 118 && aimY < scoreBox.bottom - field.top + 82
    $('target').style.setProperty(
      '--side-room',
      nearScore ? Math.ceil(scoreBox.right - field.left + 9) + 'px' : 'var(--left)',
    )
    $('target').classList.toggle('below', aimY < (portrait ? 156 : 98) || (nearScore && aimY < 86))
    $('target').style.left = aimX + 'px'
    $('target').style.top = aimY + 'px'
  }
  renderer.render(scene, camera)
}
let last = performance.now()
function snapshot() {
  return {
    score,
    best: mode === 'rush' ? save.rush || 0 : save.high || 0,
    personalScore: false ? 0 : score,
    round: 1,
    over: ['time', 'lost', 'all', 'won'].includes(modal),
    label: tr('破坏 ' + pct()),
    audio: sound.ctx?.state || 'none',
  }
}
function newDemo() {
  prefs.theme = drawTheme(prefs.theme)
  applyTheme()
  demo()
}
function demo() {
  demoTime = 0
  demoStep = 0
  dotUntil = 0
  $('finger').hidden = true
  reset('free')
  bag = [3, 1, 2, 4, 0]
  lastKind = -1
}
function demoInput(dt) {
  demoTime += dt
  if (demoTime >= 11.7) {
    demo()
    return
  }
  if (demoTime > dotUntil) $('finger').hidden = true
  const dot = (id, time) => {
    const r = $(id === 'nav' ? 'target' : id).getBoundingClientRect(),
      d = $('finger')
    d.hidden = false
    d.style.left = r.x + r.width * 0.54 + 'px'
    d.style.top = r.y + r.height * 0.43 + 'px'
    dotUntil = demoTime + time
  }
  if (combo.active) {
    pad.y = combo.id === 'spin' ? 0.91 : 0
    return
  }
  if (dashInput === 'demo') {
    if (heat >= 1) {
      endDash('demo', true)
      $('finger').hidden = true
    }
    return
  }
  if (demoStep === 1 && demoTime > 2.37 && demoTime < 3.9 && !cooldown && beginDash('demo')) {
    pad.y = 0
    dot('dash', 1.15)
    return
  }
  if (demoTime > 1.72 + demoStep * 3.48 && !action) {
    findTarget()
    pad.y = 0.91
    demoStep++
  } else if (demoTime > 2.53 + (demoStep - 1) * 3.48) pad.y = 0
}
function volume() {
  sound.blocked = false || !true
  if (sound.blocked || modal) {
    sound.sync(true)
    sound.ctx?.suspend().catch(() => {})
  } else if (false || started) sound.start()
}
// Store identities, never scene coordinates or transient vehicle waypoints.
// Re-evaluate the route with the restored joints and the current traffic.
function saveGoal() {
  if (roundEnded || combo.active) return
  const h = guide && !guide.p?.gone ? guide : null
  if (!h && !plan && !retryStop) return
  return {
    part: h?.p?.id ?? h?.id,
    disc: h?.p?.hulls.indexOf(h),
    home: plan?.s.name,
    other: plan?.other.name,
    star: plan?.star || false,
    planned: plan?.total,
    again: retryStop?.name,
  }
}
function restoreGoal(saved) {
  if (!saved || roundEnded || combo.active) return
  const building = (name) => name && town.buildings.find((s) => s.name === name && !s.down)
  const home = building(saved.home)
  retryStop = building(saved.again) || null
  if (home && building(saved.other)) {
    const aims =
      saved.star && charge === 3 ? [starLink(town, home, pos)] : town.plans(home).filter((p) => p.collapse)
    plan = aims.find((p) => p?.other.name === saved.other) || null
    if (plan) {
      plan.total = saved.planned
      trackPlan()
    }
  }
  const part = town.parts[saved.part]
  const hit = part && !part.gone && (part.kind === 'road' ? part : part.hulls[saved.disc] || part.hulls[0])
  if (hit) {
    const yaw = pos.yaw
    lead(hit, true)
    pos.yaw = yaw
  } else if (plan && interrupted) {
    learn = plan.next
    learn.until = Infinity
  }
}
function restore(g, fromSlot = false) {
  if (!g || !Array.isArray(g.gone) || !g.pos || !Number.isFinite(g.pos.x + g.pos.z + g.pos.yaw)) return false
  ;({ pos, mode, runId, count, active, won, tilt } = g)
  limit = mode === 'challenge' && g.limit === 130 ? 130 : 220
  cooldown = Math.max(0, g.cooldown || 0)
  tourLog = Array.isArray(g.tourLog) ? g.tourLog.filter((a) => a && outing[1].includes(a.name) && a.hit > 0) : []
  roundEnded = !!g.roundEnded
  charge = g.charge || 0
  relay = g.relay || 0
  town.restore(g.gone)
  score = town.points
  pos = { ...pos }
  cameraYaw = pos.yaw
  reached = g.reached ?? active
  tilt = 0
  town.traffic?.reset(g.fleet)
  town.move(pos, 0, 0)
  combo.restore(g.skill, town, pos)
  physics.reset()
  started = !g.unstarted
  // Switching modes or restoring a canceled input must not consume a
  // swing or a timed second just because a save was selected.
  interrupted = !!g.interrupted
  runRoute = g.runRoute || null
  restoreGoal(g.goal)
  waitingForPlayer = !false && (false || fromSlot || interrupted || !!g.waitingForPlayer)
  tipTime = waitingForPlayer ? 0 : 10
  if (waitingForPlayer) $('tips').hidden = false
  return true
}
// Don't queue multiple expensive island frames on a serial GPU. Input,
// audio and host messages remain responsive while the GPU is busy.
let submitted
function pendingDraw() {
  if (!submitted || lostContext) {
    submitted = null
    return false
  }
  if (gl.clientWaitSync(submitted, 0, 0) === gl.TIMEOUT_EXPIRED) return true
  gl.deleteSync(submitted)
  submitted = null
  return false
}
function markFrame() {
  if (!compact || lostContext) return
  submitted = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  gl.flush()
}
function frame(now) {
  if (pendingDraw()) {
    requestAnimationFrame(frame)
    return
  }
  const real = Math.max(0, (now - last) * 0.001),
    dt = Math.min(0.082, real)
  last = now
  if (modal && (w !== innerWidth || h !== innerHeight)) resize()
  if (true && !modal && !document.hidden && !lostContext) {
    late = Math.max(0, late + (dt > 0.021 ? 1 : -0.38))
    if (compact) {
      fast = dt < 0.039 ? fast + 1 : 0
      if (fast > 15) {
        compact = low = false
        view.quality(false)
        late = 0
        w = 0
        resize()
      }
    }
    if (!low && late > 19) {
      low = true
      view.quality(true)
      w = 0
      resize()
    }
    if (false) demoInput(dt)
    if (waitingForPlayer) {
      render(0)
      markFrame()
      requestAnimationFrame(frame)
      return
    }
    cooldown = Math.max(0, cooldown - real)
    if (hitStop > 0) {
      if (started && !finishDelay) active = mode === 'rush' ? Math.min(60, active + real) : active + real
      hitStop -= dt
    } else simulate(dt, real)
    render(dt)
    markFrame()
  }
  requestAnimationFrame(frame)
}
resize()
if (!false) restore(save.game)
else {
  document.body.classList.add('demo')
  bag = [3, 1, 2, 4, 0]
}
applyTheme()
tally()
if (started || (!false && save.game?.unstarted && save.game.paused))
  open(
    roundEnded
      ? 'time'
      : !town.remaining
        ? 'all'
        : !won && !combo.active && mode === 'challenge' && count >= limit
          ? 'lost'
          : 'pause',
  )
// Link the material variants, including the flying candy used on the first
// blow, in parallel with the sky request. Resolve locations before draw
// calls so first use won't flush an entire pending frame on a slow GPU.
const programs = renderer.compileAsync(scene, camera).then(() => {
  for (const program of renderer.info.programs) {
    program.getUniforms()
    program.getAttributes()
  }
})
const startup = Promise.allSettled([view.skyReady, programs]).then(async () => {
  render(0)
  markFrame()
  // On a serial driver linking may only finish during the first draw.
  // Don't announce ready until the actual first frame has made it through.
  while (pendingDraw()) await new Promise((resolve) => setTimeout(resolve, 8))
  $('load').hidden = true
  last = performance.now()
})
startup.then(() => requestAnimationFrame(frame))
