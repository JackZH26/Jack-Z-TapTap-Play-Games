import { cutDuration } from './pursuit.js'

import { panScale, pinchStart, pinchView, smoothView } from './camera.js'

import { weather } from './weather.js'

import { reticle } from './optics.js'

import { arsenal, impact } from './arsenal.js'

import { weapon, hitZone, resolveHit, spend, refill, upgrade, tiers } from './combat.js'

import { playShot } from './sound.js'

import { Valley } from './resort.js'

import {
  mission,
  arrange,
  populate,
  ready,
  required,
  rightSeason,
  weeklyRoute,
  levelOptions,
  week,
  settle,
  migrate,
  starCount,
  clamp,
  costs,
  gates,
  purchase,
  slot,
} from './logic.js'

import { dot, textAt, portrait, ink, sun, cream } from './art.js'

const $ = (s) => document.querySelector(s),
  id = (s) => $('#' + s),
  i18n = window.localText,
  tr = (k) => i18n.t('ui.' + k)

const { min, max, abs, hypot, sin, cos, ceil, floor } = Math

const seasons = ['winter', 'spring', 'summer', 'fall']

const scene = id('scene'),
  world = new Valley(scene),
  glass = id('glass'),
  ctx = glass.getContext('2d'),
  fc = id('face').getContext('2d'),
  range = $('input')

const key = 'season-trace.v1'

let ac,
  gain,
  store,
  fallback = {},
  ai = !1,
  loaded = !1

try {
  store = localStorage
} catch {}

let save = migrate()

try {
  const raw = JSON.parse(store?.getItem(key) || fallback[key] || 'null')
  save = migrate(raw)
  if (raw?.date) {
    save.date = raw.date
    save.count = raw.count || 0
  }
} catch {}

function persist() {
  try {
    const val = JSON.stringify(save)
    store ? store.setItem(key, val) : toast(tr('noSave'))
  } catch {
    toast(tr('noSave'))
  }
}

function soundOn() {
  if (!save.prefs.sound) {
    return !1
  }
  if (!ac) {
    ac = new AudioContext()
    gain = ac.createGain()
    gain.connect(ac.destination)
  }
  'running' !== ac.state && ac.resume().catch(() => {})
  return !0
}

let preview

function shotSound(gun, compare = !1) {
  try {
    if (!soundOn() || (!compare && gun.quiet && save.prefs.silent)) {
      return
    }
    if (preview) {
      preview.stop()
      preview = null
    }
    const voice = playShot(ac, gain, gun, compare ? 1 : q.fired)
    compare && (preview = voice)
  } catch {}
}

function sound(hz = 550, len = 0.14, stagger = 0) {
  try {
    if (!soundOn()) {
      return
    }
    let o = ac.createOscillator(),
      g = ac.createGain(),
      a = ac.currentTime + stagger
    o.type = 'sine'
    o.frequency.setValueAtTime(hz, a)
    o.frequency.exponentialRampToValueAtTime(0.84 * hz, a + len)
    g.gain.setValueAtTime(0.0001, a)
    g.gain.linearRampToValueAtTime(0.115, a + 0.011)
    g.gain.exponentialRampToValueAtTime(0.0001, a + len)
    o.connect(g).connect(gain)
    o.start(a)
    o.stop(a + len + 0.01)
  } catch {}
}

function syncAudio() {
  gain && (gain.gain.value = save.prefs.sound ? 1 : 0)
}

let A,
  W,
  H,
  X,
  Y,
  cam,
  aim,
  q,
  level,
  watcher,
  friend,
  ranked,
  challenge,
  tally = 0,
  receipt = ''

let toastTimer,
  tool,
  mode = 'play',
  end = null,
  drag = null,
  last = 0

let gesture = 0,
  strike = null,
  flight = null,
  entry = !1,
  best = 0

const active = () => !flight && loaded && 'play' === mode && !document.hidden

const kit = () => (challenge ? [0, -1, -1, -1, -1] : save.kit)

const sceneName = () => tr('s' + (q.site - 1))

const stars = (v) => (1 & v ? '★' : '☆') + (2 & v ? '★' : '☆') + (4 & v ? '★' : '☆')

const pad = (n) => String(n).padStart(3, '0')

function toast(msg, ms = 1350) {
  id('notice').textContent = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (id('notice').textContent = ''), ms)
}

function layout() {
  W = innerWidth || 360
  H = innerHeight || 640
  const hud = getComputedStyle(id('hud'))
  const inset = (k) => parseFloat(hud[k]) || 0
  const top = inset('top'),
    bot = inset('bottom'),
    right = inset('right'),
    left = inset('left')
  const areaW = max(165, W - left - right),
    areaH = max(195, H - top - bot)
  A = {
    x: left,
    y: top,
    w: areaW,
    h: areaH,
  }
  X = A.x + A.w / 2
  Y = A.y + 0.5 * A.h
  document.body.classList.toggle('short', areaH < 490)
  const d = min(2, devicePixelRatio || 1)
  glass.width = W * d
  glass.height = H * d
  ctx.setTransform(d, 0, 0, d, 0, 0)
  world.resize(W, H, A)
  resetView()
  drag = null
}

let focal = 2.35

function displayZoom() {
  const scoped = aim.z > 1.09
  range.value = String(aim.z)
  id('power').textContent = aim.z.toFixed(1) + '×'
  id('scope').classList.toggle('open', scoped)
  id('scope').setAttribute('aria-pressed', String(scoped))
  const text = tr(scoped ? 'closeLens' : 'openLens')
  id('scope').ariaLabel = text
  $('#scope span').textContent = text
}

function resetView() {
  aim = {
    x: X,
    y: Y,
    z: 1,
  }
  cam = {
    ...aim,
  }
  displayZoom()
}

function zoom(z, x = aim.x, y = aim.y) {
  aim = {
    x: clamp(x, A.x - 30, A.x + A.w + 30),
    y: clamp(y, A.y + 0.18 * A.h, A.y + 0.9 * A.h),
    z: clamp(z, 1, 4),
  }
  displayZoom()
}

function stopWatch() {
  watcher?.stop?.()
  watcher = null
  friend = null
  id('friend').textContent = ''
}

function markers() {
  stopWatch()
  save.prefs.friends
}

function begin() {
  active() && !entry && (entry = !0)
}

function exitLevel() {
  level?.exit()
  level = null
}

function start(n, slow = !1) {
  level && (q?.n === n ? level.restart() : level.exit())
  stopWatch()
  level = void 0
  entry = !1
  end = null
  q = mission(n, slow, challenge ? challenge.week : 0)
  tally = challenge?.total || 0
  mode = 'play'
  drag = strike = flight = null
  document.body.classList.remove('flight')
  gesture = 0
  tool = {}
  q.ammo = weapon(save, !!challenge || ai).capacity
  receipt = ''
  id('panel').hidden = !0
  document.body.classList.remove('obscure')
  toast('', 1)
  resetView()
  if (!challenge) {
    save.level = n
    persist()
  }
  challenge && begin()
  update()
  last = performance.now()
}

function update() {
  document.body.classList.toggle('watch', ai)
  const k = kit()
  document.body.classList.toggle('left', !!save.prefs.left)
  scene.style.filter = 6 === k[1] || save.prefs.contrast ? 'contrast(1.24) saturate(1.08)' : ''
  id('badge').textContent =
    (challenge ? '★ ' + (challenge.i + 1) + '/5' : pad(q.n)) + '  /  ' + tr(seasons[q.season])
  id('place').textContent = sceneName() + '   /   ' + tr('n' + q.n)
  const type = q.type,
    sign = 'sign' === type ? ['◆', '✦', '☾', '▲'][q.n % 4] + ' ' : ''
  id('alias').textContent = tr('crew') + '  /  ' + tr('alias' + q.kind)
  id('name').textContent = sign + tr('a' + q.kind)
  id('details').textContent = tr(type) + ('link' === type || 'season' === type ? ' ◆' : '')
  id('seq').textContent = [
    q.cast.length > 1 ? tr(seasons[required(q)]) + ' ' + (q.step + 1) + '/' + q.cast.length : '',
    q.maxHp > 100 ? tr('armor') + ' ' + q.hp : '',
  ]
    .filter(Boolean)
    .join('\n')
  id('season').hidden = q.n < 89
  id('season').textContent = tr(seasons[q.season]) + '  ⇄  ' + tr(seasons[nextSeason()])
  id('bell').hidden = !q.ring
  id('bell').textContent = 'intel' === q.type ? tr('intelLabel') : '♬  ' + tr('bellLabel')
  id('ammo').disabled = !!challenge
  id('ammo').ariaLabel = tr('shop')
  arsenalHUD()
  for (const [k, v] of [
    ['fire', 'fire'],
    ['tune', 'sensitivity'],
    ['minus', 'zoomOut'],
    ['plus', 'zoomIn'],
    ['pause', 'menu'],
    ['task', 'guide'],
  ]) {
    id(k).ariaLabel = tr(v)
  }
  range.ariaLabel = tr('zoom')
  $('#fire span').textContent = tr('fire')
  displayZoom()
}

function finish(win, reason = 'wrong') {
  if (end || !active()) {
    return
  }
  let reward = 0,
    mask = 0
  if (win) {
    if (challenge) {
      mask = 1 | (q.miss ? 0 : 2) | (q.time <= q.par ? 4 : 0)
      challenge.total += 10000000 + (q.miss ? 0 : 1000000)
      save.weeklyClears[q.n] = challenge.week
      challenge.ms += Math.floor(1000 * q.time)
      tally = challenge.total + max(0, 600000 - challenge.ms)
      if (4 === challenge.i) {
        save.weekly[challenge.week] = max(tally, save.weekly[challenge.week] || 0)
        receipt = tr('unranked')
      }
    } else {
      reward = settle(save, q)
      mask = q.stars
      tally = 100 * starCount(mask) + max(0, 100 - Math.floor(q.time))
    }
    persist()
    level?.win(starCount(mask))
  } else {
    level?.fail(reason)
  }
  level = null
  best = max(best, tally)
  end = {
    win,
    reason,
    reward,
    mask,
    at: performance.now(),
  }
  mode = 'resolve'
  win || sound(155, 0.22, 0.22)
}

function selectAt(x, y) {
  const hits = q.actors.filter((a) => {
    const seated = 'cafe' === a.activity
    const center = a.y + (seated ? 0.123 : 0) * a.size
    return (
      Math.hypot(
        (a.x - x) / max(12 / cam.z, 0.261 * a.size),
        (center - y) / max(14 / cam.z, a.size * (seated ? 0.43 : 0.55)),
      ) <= 1.04
    )
  })
  return 1 === hits.length ? hits[0] : null
}

function fire() {
  if (!active() || q.falling) {
    return
  }
  begin()
  if (!rightSeason(q)) {
    toast(tr('wrongSeason'))
    return
  }
  if (!ready(q)) {
    toast(tr(q.ring && q.bell < 0 ? ('intel' === q.type ? 'intel' : 'ring') : 'wait'), 650)
    return
  }
  const gun = weapon(save, !!challenge)
  if (q.t < q.nextShot) {
    return
  }
  const hits = q.actors.filter((a) => hitZone(a, cam.x, cam.y, cam.z))
  const a = 1 === hits.length ? hits[0] : null
  if (a?.mirror) {
    toast(tr('safeMirror'))
    return
  }
  if (!spend(q, gun)) {
    return
  }
  const zone = a && hitZone(a, cam.x, cam.y, cam.z)
  const kind = resolveHit(q, a, zone, gun)
  shotSound(gun)
  const down = 'kill' === kind || 'headshot' === kind
  strike = {
    at: performance.now(),
    quiet: gun.quiet,
    label: tr(kind).toUpperCase(),
    head: 'headshot' === kind,
    miss: !a,
    bad: !down && 'hurt' !== kind,
  }
  drag = null
  tool.focus = null
  if (down) {
    a.down = 0
    q.falling = {
      actor: a,
      at: q.t,
    }
    q.step === q.cast.length - 1 && finish(!0)
  } else {
    'empty' === kind
      ? toast(1 === q.n ? tr('a0') : tr('lastChance') + '  ' + (gun.misses - q.miss), 960)
      : 'hurt' !== kind && finish(!1, kind)
  }
  const duration = cutDuration(kind, !!end, save.prefs.reduce)
  if (duration) {
    flight = {
      actor: a,
      head: 'headshot' === kind,
      elapsed: 0,
      duration,
      kind,
    }
    last = performance.now()
    document.body.classList.add('flight')
    toast('', 1)
  } else {
    hitFeedback(kind)
  }
  update()
}

function hitFeedback(kind) {
  const down = 'kill' === kind || 'headshot' === kind
  if ('hurt' === kind) {
    sound(188, 0.12, 0.095)
    toast(tr('armor') + '  ' + q.hp + ' / ' + q.maxHp, 670)
  } else if (down && end) {
    sound(740, 0.1, 0.25)
    sound(985, 0.15, 0.35)
  }
}

function showFlight() {
  world.frame(q.t, q.actors, flight)
  ctx.clearRect(0, 0, W, H)
  const t = min(1, flight.elapsed / flight.duration)
  const crop = H * (W > H ? 0.075 : 0.049)
  ctx.fillStyle = '#040608'
  ctx.fillRect(0, 0, W, crop)
  ctx.fillRect(0, H - crop, W, crop)
  const f = world.chase.pass.material.uniforms.focus.value
  const len = min(W, H)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, crop, W, H - 2 * crop)
  ctx.clip()
  ctx.translate(f.x * W, (1 - f.y) * H)
  for (let i = 0; i < 58; i++) {
    const r = (0.618 * i + t * (1.4 + (i % 4) * 0.29)) % 1
    const spread = 0.083 + r * r * 1.5
    const x = Math.cos(7.64 * i),
      y = Math.sin(7.64 * i)
    const e = spread + 0.001 + r * r * (0.026 + 0.064 * t)
    ctx.lineWidth = i % 5 === 0 ? 1.5 : 0.7
    ctx.strokeStyle = 3 === q.season ? '#ffd996' : '#fff6d7'
    ctx.globalAlpha = Math.sin(r * Math.PI) * (0.094 + (i % 5) * 0.047)
    ctx.beginPath()
    ctx.moveTo(x * len * spread, y * len * spread)
    ctx.lineTo(x * len * e, y * len * e)
    ctx.stroke()
  }
  ctx.restore()
}

function nextTarget() {
  const a = q.falling.actor
  q.falling = null
  q.step++
  populate(q)
  resetView()
  update()
  q.from = {
    x: a.x,
    y: a.y,
  }
  toast(tr('follow') + ' · ' + tr('alias' + q.kind), 800)
}

function nextSeason() {
  return 'shift' === q.type ? Number(q.seasons[q.season === Number(q.seasons[0]) ? 1 : 0]) : (q.season + 1) % 4
}

function shift() {
  if (!(!active() || q.n < 89 || q.falling)) {
    begin()
    q.season = nextSeason()
    toast('', 1)
    sound(660)
    update()
  }
}

function intel() {
  if (active() && q.ring && !q.falling) {
    begin()
    q.bell = q.t
    sound(1000, 0.5)
    sound(1350, 0.5, 0.13)
    'intel' === q.type && (tool.intel = q.t + 3)
  }
}

function arsenalHUD() {
  const gun = weapon(save, !!challenge || ai)
  const pending = !!q.falling || q.nextShot > q.t
  const disabled = pending || !ready(q)
  const fireKey = id('fire')
  fireKey.classList.toggle('wait', disabled)
  const caption = tr(q.nextShot > q.t && !q.ammo ? 'reload' : disabled ? 'waiting' : 'fire')
  $('#fire span').textContent !== caption && ($('#fire span').textContent = caption)
  const hit = !disabled && 1 === q.actors.filter((a) => hitZone(a, cam.x, cam.y, cam.z)).length
  fireKey.classList.toggle('framed', hit)
  const fill = gun.capacity ? q.ammo / gun.capacity : 0
  const line =
    tr('g' + gun.k) +
    '  /  ' +
    (gun.quiet ? tr(save.prefs.silent ? 'silent' : 'quiet') + '  ' : '') +
    String(q.ammo).padStart(2, '0') +
    '  |  ' +
    String(gun.capacity).padStart(2, '0')
  id('ammo').textContent !== line && (id('ammo').textContent = line)
  id('ammo').style.setProperty(
    '--fill',
    (100 * (q.ammo ? fill : clamp(1 - (q.nextShot - q.t) / gun.reload, 0, 1))).toFixed(1) + '%',
  )
}

const sheet = id('sheet')

function el(parent, tag, txt = '', cls = '') {
  const a = document.createElement(tag)
  a.textContent = txt
  a.className = cls
  parent.append(a)
  return a
}

const row = () => el(sheet, 'div', '', 'row'),
  label = (s, c) => el(sheet, 'p', s, c)

function btn(p, s, action, c = '') {
  let b = el(p, 'button', s, c)
  b.onclick = action
  return b
}

function menu(page, title) {
  if (preview) {
    preview.stop()
    preview = null
  }
  'play' === mode && level?.pause()
  drag = null
  mode = page
  document.body.classList.add('obscure')
  id('panel').hidden = !1
  toast('', 1)
  sheet.dataset.page = page
  sheet.classList.toggle('receipt', 'result' === page)
  sheet.replaceChildren()
  sheet.scrollTop = 0
  const header = el(sheet, 'small', tr('unit') + '   /   ' + pad(q.n), 'kicker')
  header.dataset.season = tr(seasons[q.season])
  el(sheet, 'h2', title)
}

function resume() {
  if (preview) {
    preview.stop()
    preview = null
  }
  if (end) {
    result()
  } else {
    mode = 'play'
    id('panel').hidden = !0
    document.body.classList.remove('obscure')
    level?.resume()
    last = performance.now()
    update()
  }
}

function leaveTour() {
  if (challenge) {
    exitLevel()
    stopWatch()
    ranked = null
    challenge = null
    start(save.level)
  }
}

function restart() {
  challenge ? startTour() : start(q.n, q.slow)
}

function back() {
  end ? result() : pause()
}

function pause() {
  menu('pause', tr('menu') + ' · ' + pad(q.n))
  label(sceneName() + ' / ' + tr('n' + q.n) + '   ' + tr('time') + ' ' + q.par + 's')
  label(tr('aid'))
  label(tr('headRule'))
  btn(row(), tr('resume'), resume, 'main')
  let p = row()
  btn(p, tr('restart'), restart)
  btn(p, tr('options'), options)
  if (challenge) {
    btn(row(), tr('return'), leaveTour)
  } else {
    p = row()
    btn(p, tr('map'), () => map())
    btn(p, tr('shop') + ' / ' + save.coins, () => shop())
    p = row()
    btn(p, tr('weekly'), weekly)
    btn(p, tr('poster'), () => posters())
  }
}

function posters(english = 'Four Seasons Sniper' === i18n.t('_meta.title')) {
  menu('poster', tr('poster'))
  const p = row()
  btn(p, tr('switchPoster'), () => posters(!english))
  btn(p, tr('close'), back)
  const image = el(sheet, 'img', '', 'poster')
  image.alt = english ? 'Four Seasons Sniper' : '四季狙击'
  image.src = english ? './cover-en.webp' : './cover.webp'
}

function tuning() {
  const panel = el(sheet, 'div', '', 'tuning')
  for (const key of ['pan', 'closePan']) {
    const line = el(panel, 'label')
    el(line, 'span', tr(key))
    const value = el(line, 'output', save.prefs[key] + '%')
    const input = el(line, 'input')
    input.type = 'range'
    input.min = 25
    input.max = 200
    input.step = 5
    input.value = save.prefs[key]
    input.ariaLabel = tr(key)
    input.id = key
    input.oninput = () => {
      save.prefs[key] = Number(input.value)
      value.textContent = input.value + '%'
    }
    input.onchange = persist
  }
  const p = el(panel, 'div', '', 'row')
  const direction = btn(p, tr(save.prefs.reverse ? 'mapDrag' : 'viewDrag'), () => {
    save.prefs.reverse = !save.prefs.reverse
    direction.textContent = tr(save.prefs.reverse ? 'mapDrag' : 'viewDrag')
    persist()
  })
  btn(p, tr('defaults'), () => {
    Object.assign(save.prefs, {
      pan: 100,
      closePan: 85,
      reverse: !1,
    })
    direction.textContent = tr('viewDrag')
    for (const key of ['pan', 'closePan']) {
      id(key).value = save.prefs[key]
      id(key).oninput()
    }
    persist()
  })
}

function settings() {
  menu('tune', tr('sensitivity'))
  tuning()
  label(tr('touchHelp'))
  btn(row(), tr('resume'), resume, 'go')
}

function options() {
  menu('options', tr('options'))
  tuning()
  for (const a of ['left', 'sound', 'contrast', 'reduce', 'friends']) {
    btn(
      row(),
      tr(a) + ' · ' + tr(save.prefs[a] ? 'on' : 'off'),
      () => {
        save.prefs[a] = !save.prefs[a]
        persist()
        syncAudio()
        update()
        'friends' === a && markers()
        options()
      },
      save.prefs[a] ? 'active' : '',
    )
  }
  btn(row(), tr('close'), back)
}

function startTour() {
  challenge || exitLevel()
  ranked = null
  challenge = {
    ...weeklyRoute(),
    i: 0,
    total: 0,
    ms: 0,
  }
  start(challenge.list[0])
}

function weekly() {
  const route = weeklyRoute()
  menu('tour', tr('weekly'))
  label(tr('weekRule'))
  label(route.list.map((n) => pad(n)).join('   /   '))
  label(tr('local') + '  ' + (save.weekly[route.week] || 0))
  btn(row(), tr('start'), startTour, 'main')
  btn(row(), tr('close'), back)
}

function result() {
  const { win, reason, mask, reward } = end
  const final = challenge && 4 === challenge.i && win
  const swapped = !win && 'wrong' === reason && q.pick?.kind === q.kind && ['give', 'take'].includes(q.type)
  menu(
    'result',
    swapped
      ? tr('wrong') + ' · ' + tr(q.type)
      : tr(win ? (final ? 'weekEnd' : 100 === q.n ? 'done' : 'clear') : 'miss' === reason ? 'miss' : reason),
  )
  label(pad(q.n) + ' · ' + tr('n' + q.n) + '     ' + q.time.toFixed(1) + 's / ' + q.par + 's')
  if (win) {
    const stats = el(sheet, 'div', '', 'stats')
    for (const [name, count] of [
      ['kills', q.kills],
      ['headshot', q.headshots],
      ['shots', q.fired],
    ]) {
      el(el(stats, 'span', tr(name)), 'b', String(count).padStart(2, '0'))
    }
    label(stars(mask), 'stars')
    label(tr('stars'))
    challenge ||
      q.slow ||
      (q.headPay
        ? label(tr('headBonus') + '   +' + q.headPay, 'bonus')
        : (save.bestHeads[q.n] || 0) < q.cast.length && label(tr('headRule')))
    if (challenge) {
      label('★ ' + tally, 'price')
      final && (label(receipt).id = 'rankStatus')
    } else {
      label(tr('balance') + '  +' + reward + '    /    ' + tr('wallet') + ' ' + save.coins, 'price')
    }
  } else {
    if (q.pick && (q.pick.kind !== q.kind || q.pick.decoy)) {
      const c = el(sheet, 'canvas')
      c.width = 480
      c.height = 128
      const g = c.getContext('2d')
      portrait(g, q.pick.kind, 120, 59, 50, 0, q.pick.decoy, q.pick.crew)
      portrait(g, q.kind, 360, 59, 50)
      textAt(g, 240, 61, '≠', ink, 38)
      label(tr('picked') + '   /   ' + tr('guide'))
    }
    q.pick?.kind !== q.kind ||
      q.pick.decoy ||
      ('give' === q.type || 'take' === q.type
        ? label(
            tr('picked') +
              ' · ' +
              tr('give' === q.type ? 'recipient' : 'sender') +
              '    /    ' +
              tr('guide') +
              ' · ' +
              tr('give' === q.type ? 'sender' : 'recipient'),
          )
        : label(tr('actionDiff')))
    label(tr(q.type) + ' · ' + tr('a' + q.kind))
  }
  if (win && !challenge) {
    const rail = el(sheet, 'div', '', 'progress')
    rail.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < 20; i++) {
      el(rail, 'i', '', save.stars[20 * floor((q.n - 1) / 20) + i + 1] ? 'completed' : '')
    }
  }
  const summary = document.createElement('section')
  summary.append(...sheet.children)
  sheet.append(summary)
  win &&
    !final &&
    (challenge || q.n < 100) &&
    btn(
      row(),
      tr('next'),
      () => {
        start(challenge ? challenge.list[++challenge.i] : q.n + 1)
      },
      'go',
    )
  let p = row()
  ;(challenge && win && !final) ||
    btn(p, tr(win ? (7 === mask ? 'again' : 'goal') : 'restart'), restart, win ? '' : 'go')
  if (challenge) {
    btn(p, tr('return'), leaveTour)
  } else {
    if (!win) {
      btn(p, tr('practice'), () => start(q.n, !0))
      label(tr('practiceNote'))
    }
    p = row()
    btn(p, tr('map'), () => map())
    btn(p, tr('shop'), () => shop())
    btn(p, tr('weekly'), weekly)
  }
  const actions = document.createElement('nav')
  actions.append(...Array.from(sheet.children).slice(1))
  sheet.append(actions)
}

function map(page = floor((q.n - 1) / 20)) {
  menu('map', tr('map') + '  ' + Object.keys(save.stars).length + '/100')
  const tabs = el(sheet, 'div', '', 'tabs')
  for (let i = 0; i < 5; i++) {
    btn(tabs, 20 * i + 1 + '–' + (20 * i + 20), () => map(i), i === page ? 'active' : '')
  }
  const grid = el(sheet, 'div', '', 'grid')
  for (let i = 1; i <= 20; i++) {
    let n = 20 * page + i
    const b = btn(
      grid,
      tr(seasons[(n - 1) % 4]),
      () => start(n),
      n === q.n ? 'active' : save.stars[n] ? 'cleared' : '',
    )
    b.disabled = n > save.open
    b.title = tr('n' + n)
    el(b, 'span', ' ' + n + (save.bestHeads[n] ? ' •' : ''), 'mission-number')
    save.stars[n] || b.disabled
      ? el(b, 'span', save.stars[n] ? stars(save.stars[n]) : '·', 'mission-status')
      : b.classList.add('available')
  }
  const p = row()
  label(tr('records') + '   ' + Object.values(save.bestHeads).reduce((v, x) => v + x, 0) + ' / 120')
  btn(p, tr('close'), back)
}

function shop(tab = 0, k = save.kit[tab] < 0 ? 6 + 4 * (tab - 1) : save.kit[tab], confirm = '') {
  menu('shop', tr('shop') + '     /     ' + save.coins)
  const t = el(sheet, 'div', '', 'tabs')
  ;['body', 'lens', 'control', 'memo', 'reward'].forEach((name, i) =>
    btn(t, tr(name), () => shop(i), tab === i ? 'active' : ''),
  )
  const c = el(sheet, 'canvas')
  c.width = 720
  c.height = 200
  const idGun = 0 === tab ? k : save.kit[0]
  const gun = weapon(save, !1, idGun)
  const suppressed = 3 === tab ? 14 === k : gun.quiet
  arsenal(c.getContext('2d'), idGun, suppressed)
  const list = el(sheet, 'div', '', 'tabs items')
  costs.forEach((_, i) => {
    slot(i) === tab &&
      (btn(
        list,
        (save.kit[tab] === i ? '✓ ' : '') + tr('g' + i),
        () => shop(tab, i),
        i === k ? 'active' : '',
      ).dataset.item = i)
  })
  const details = el(sheet, 'aside')
  label(tr('g' + k), 'item-name')
  label(tr('d' + k))
  const has = save.owned.includes(k),
    locked = save.open <= gates[k] && !has,
    worn = save.kit[tab] === k
  const price = tiers[gun.rank]
  if (0 === tab) {
    const stats = el(sheet, 'div', '', 'stats')
    for (const [name, value] of [
      ['tier', gun.rank + 1 + '/4'],
      ['power', gun.power],
      ['capacity', gun.capacity],
      ['loadTime', gun.reload.toFixed(2) + 's'],
    ]) {
      const stat = el(stats, 'span', tr(name))
      el(stat, 'b', value)
    }
  }
  const cost = 'upgrade' === confirm ? price : costs[k]
  label(
    ('upgrade' === confirm ? tr('upgrade') + '  ' + (gun.rank + 1) + ' → ' + (gun.rank + 2) + '   ' : '') +
      (has && 'upgrade' !== confirm
        ? tr(worn ? 'equipped' : 'owned')
        : tr('balance') +
          '  ' +
          cost +
          (locked
            ? '   ·   ' + tr('unlock') + ' ' + gates[k] + tr('level')
            : save.coins < cost
              ? '   ·   ' + tr('short') + ' ' + (cost - save.coins)
              : '')),
    'price',
  )
  if (0 === tab || 14 === k) {
    const r = row()
    for (const quiet of [!1, !0]) {
      btn(
        r,
        tr(quiet ? 'listenQuiet' : 'listen'),
        () => {
          save.prefs.sound
            ? shotSound(
                {
                  ...gun,
                  quiet,
                },
                !0,
              )
            : toast(tr('muteHint'))
        },
        quiet === suppressed ? 'testSound' : '',
      ).dataset.sound = String(+quiet)
    }
  }
  14 === k &&
    worn &&
    btn(
      row(),
      tr(save.prefs.silent ? 'soundOff' : 'soundLow'),
      () => {
        save.prefs.silent = !save.prefs.silent
        persist()
        shop(tab, k)
        update()
      },
      'suppress',
    )
  if (!tab && has && price && !confirm) {
    const r = row()
    const b = btn(r, tr('upgrade') + '  +20  /  ' + price, () => shop(tab, k, 'upgrade'), 'upgrade')
    b.disabled = save.coins < price
  }
  const p = row()
  btn(p, tr(confirm ? 'cancel' : 'close'), () => (confirm ? shop(tab, k) : back()))
  const button = btn(
    p,
    tr(confirm ? 'spend' : worn ? (tab ? 'remove' : 'equipped') : has ? 'equip' : 'buy'),
    () => {
      if ('upgrade' === confirm) {
        if (!upgrade(save, k)) {
          return
        }
      } else {
        if (!has && !confirm) {
          shop(tab, k, 'buy')
          return
        }
        if (worn && tab) {
          save.kit[tab] = -1
        } else if (!purchase(save, k)) {
          return
        }
      }
      q.ammo = Math.min(q.ammo, weapon(save).capacity)
      ;(!entry || q.t >= q.nextShot) && (q.ammo = weapon(save).capacity)
      persist()
      sound(685)
      update()
      shop(tab, k)
    },
    'main',
  )
  details.append(...Array.from(sheet.children).slice(6))
  button.disabled =
    'upgrade' === confirm ? save.coins < price : (worn && !tab) || locked || (!has && save.coins < costs[k])
}

function drawLens(t) {
  const c = ctx,
    k = kit(),
    z = cam.z
  c.clearRect(0, 0, W, H)
  const px = (x) => X + (x - cam.x) * z,
    py = (y) => Y + (y - cam.y) * z
  weather(c, A, q.season, save.prefs.reduce ? 0 : t, 7 === k[1] || save.prefs.reduce, z)
  for (const a of q.actors) {
    const x = px(a.x),
      y = py(a.y),
      r = a.size * z
    if (a.foot) {
      for (let j = 0; j < 4; j++) {
        dot(c, x - r * (0.15 + 0.145 * j), y + r * (0.48 + (j % 2) * 0.072), 0.049 * r, cream)
      }
    }
    if (a.mirror) {
      c.save()
      c.translate(x, y)
      c.scale(1, -1)
      c.globalAlpha = 0.87
      portrait(c, a.kind, 0, 0, 0.4 * r)
      c.restore()
      for (let j = 0; j < 3; j++) {
        c.fillStyle = '#8ceeff'
        c.fillRect(x - 0.42 * r, y + r * (0.24 + 0.08 * j), 0.84 * r, 1.7)
      }
    }
    if (null == a.down) {
      if (a.mark) {
        dot(c, x, y - 0.72 * r, max(10, 0.16 * r), ink)
        textAt(c, x, y - 0.72 * r, a.mark, sun, max(13, 0.24 * r))
      }
      a.ripple > 0.1 && dot(c, x, y, r * (0.42 + 0.26 * a.ripple), cream, 3)
      if (a.token && !(2 === a.token && q.from && t - q.phaseAt < 0.85)) {
        const u = x + 0.31 * r,
          v = y - 0.24 * r
        dot(c, u, v, Math.max(9, 0.168 * r), ink)
        textAt(c, u, v, 2 === a.token ? '◆' : '○', 2 === a.token ? sun : cream, Math.max(13, 0.245 * r))
      }
      0 === a.id && tool.help > t && dot(c, x, y, 0.59 * r, sun, 3)
    }
  }
  if ([6, 8, 10, 14, 18, 22].includes(q.site) && z < 1.4) {
    const u = (0.18 * t) % 1
    const xx = A.x - 70 + u * (A.w + 140),
      yy = A.y + 0.345 * A.h
    c.save()
    c.globalAlpha = 0.81
    for (let j = 0; j < 4; j++) {
      const d = xx + 16 * j
      c.fillStyle = [ink, '#f05b35', cream, '#fcbd49'][j]
      c.beginPath()
      c.moveTo(d, yy - 16)
      c.lineTo(d + 15, yy - 16)
      c.lineTo(d + 8, yy + 1)
      c.fill()
    }
    c.restore()
  }
  if (q.pass) {
    const { x, y, r } = q.pass
    c.save()
    c.translate(px(x), py(y))
    c.rotate(0.785)
    c.fillStyle = sun
    c.strokeStyle = ink
    c.lineWidth = 2
    c.fillRect(-r * z, -r * z, 2 * r * z, 2 * r * z)
    c.strokeRect(-r * z, -r * z, 2 * r * z, 2 * r * z)
    c.restore()
  }
  if (9 === k[1] && z > 1.09) {
    c.strokeStyle = '#ffb853c9'
    c.lineWidth = 1.5
    c.beginPath()
    c.arc(X, Y, 29, 0, 2 * Math.PI)
    c.stroke()
  }
  if (8 === k[1]) {
    for (let j of [-1, 0, 1]) {
      c.fillStyle = '#ffffffa8'
      c.fillRect(0, Y + j * A.h * 0.119, W, 1.5)
    }
  }
  if (q.from && q.t - q.phaseAt < 0.85) {
    const f = (q.t - q.phaseAt) / 0.85,
      b = q.actors.find((a) => !a.id)
    const x = q.from.x * (1 - f) + (b.x + 0.31 * b.size) * f,
      y = q.from.y * (1 - f) + (b.y - 0.24 * b.size) * f - 42 * sin(Math.PI * f)
    dot(c, px(x), py(y), 14, ink)
    textAt(c, px(x), py(y), '◆', sun, 20)
  }
  reticle(c, X, Y, 0.373 * min(A.w, A.h), z, ready(q) && q.t >= q.nextShot && !q.falling)
  tool.intel > t && portrait(c, q.kind, X, Y - 0.148 * A.h, 45, t)
  if (strike) {
    impact(c, strike, X, Y, min(1, A.h / 400), save.prefs.reduce)
    performance.now() - strike.at > 650 && (strike = null)
  }
}

function tap(x, y) {
  if (!active() || q.falling) {
    return
  }
  begin()
  const wx = cam.x + (x - X) / cam.z,
    wy = cam.y + (y - Y) / cam.z
  const a = selectAt(wx, wy)
  tool.focus = a
    ? {
        actor: a,
        until: q.t + (q.n <= 4 ? 2.5 : 0.64),
      }
    : null
  if (12 === kit()[2] && performance.now() - gesture < 290) {
    resetView()
    gesture = 0
  } else {
    gesture = performance.now()
    if (a && 'head' === hitZone(a, wx, wy, cam.z) && tool.focus) {
      tool.focus.head = !0
      zoom(max(focal, aim.z), a.hx ?? wx, a.hy ?? wy)
    } else {
      zoom(max(focal, aim.z), a ? a.x : wx, a ? a.y : wy)
    }
    sound(395, 0.06)
  }
}

function toggleLens() {
  if (active() && !q.falling) {
    begin()
    drag = null
    tool.focus = null
    if (aim.z > 1.09) {
      focal = max(1.5, aim.z)
      zoom(1, X, Y)
    } else {
      zoom(focal)
    }
    sound(aim.z > 1 ? 488 : 322, 0.055)
  }
}

id('scope').onclick = toggleLens

id('tune').onclick = () => {
  active() && settings()
}

function point(e) {
  return {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
  }
}

scene.onpointerdown = (e) => {
  if (!flight || ('play' !== mode && 'resolve' !== mode)) {
    if (active() && !drag?.other && ('mouse' !== e.pointerType || 0 === e.button)) {
      scene.setPointerCapture(e.pointerId)
      if (drag) {
        drag.other = point(e)
        drag.pinch = pinchStart(drag, drag.other, aim, X, Y)
        drag.moved = !0
        tool.focus = null
        begin()
      } else {
        drag = {
          ...point(e),
          distance: 0,
          moved: !1,
        }
      }
    }
  } else {
    flight.elapsed = flight.duration
  }
}

scene.onpointermove = (e) => {
  if (!active() || !drag) {
    return
  }
  const p = drag.id === e.pointerId ? drag : drag.other?.id === e.pointerId ? drag.other : null
  if (!p) {
    return
  }
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y,
    d = hypot(dx, dy)
  if (!drag.moved && d < ('mouse' === e.pointerType ? 2 : 4)) {
    return
  }
  if (!drag.moved) {
    begin()
    tool.focus = null
  }
  drag.moved = !0
  p.x = e.clientX
  p.y = e.clientY
  if (drag.other) {
    const next = pinchView(drag.pinch, drag, drag.other, X, Y)
    zoom(next.z, next.x, next.y)
    return
  }
  drag.distance += d
  const scale = panScale(save.prefs, aim.z, kit()[2], drag.distance)
  const nx = aim.x + dx * scale,
    ny = aim.y + dy * scale
  aim.x = clamp(nx, A.x - 30, A.x + A.w + 30)
  aim.y = clamp(ny, A.y + 0.18 * A.h, A.y + 0.9 * A.h)
}

function release(e, allowTap) {
  if (!drag || (drag.id !== e.pointerId && drag.other?.id !== e.pointerId)) {
    return
  }
  if (drag.other) {
    const keep = drag.id === e.pointerId ? drag.other : drag
    drag = {
      id: keep.id,
      x: keep.x,
      y: keep.y,
      moved: !0,
      distance: 0,
    }
    return
  }
  const click = allowTap && !drag.moved
  drag = null
  click && tap(e.clientX, e.clientY)
}

scene.onpointerup = (e) => release(e, !0)

scene.onpointercancel = scene.onlostpointercapture = (e) => release(e, !1)

scene.oncontextmenu = (e) => e.preventDefault()

scene.onwheel = (e) => {
  if (active()) {
    e.preventDefault()
    begin()
    zoom(aim.z - 0.003 * e.deltaY)
  }
}

id('pause').onclick = () => {
  active() && pause()
}

id('task').onclick = function hint() {
  if (!active()) {
    return
  }
  menu('hint', tr('guide') + ' · ' + pad(q.n))
  const c = el(sheet, 'canvas')
  c.width = 410
  c.height = 132
  const g = c.getContext('2d')
  q.cast.forEach((k, i) => {
    let x = (410 * (i + 0.5)) / q.cast.length
    portrait(g, k, x, 59, 45)
    textAt(g, x, 116, tr(seasons[Number(q.seasons[i])]), ink, 19)
  })
  label(tr('a' + q.kind) + ' · ' + tr(q.type))
  label(tr('aid'))
  label(tr('headRule'))
  q.ring && label(tr('intel' === q.type ? 'intel' : 'ring'))
  if (!challenge) {
    label(tr('hinted'))
    btn(row(), tr('help'), () => {
      resume()
      begin()
      q.hint = !0
      level?.hint()
      tool.help = q.t + 2.5
      resetView()
    })
  }
  btn(row(), tr('resume'), resume, 'main')
}

id('fire').onclick = (e) => {
  if (e.detail) {
    const r = e.currentTarget.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      return
    }
  }
  fire()
}

id('bell').onclick = intel

id('ammo').onclick = () => {
  !active() || challenge || q.falling || shop()
}

id('season').onclick = shift

range.oninput = () => {
  if (!active()) {
    return
  }
  begin()
  let z = +range.value
  zoom(13 === kit()[2] && abs(z - 2.5) < 0.19 ? 2.5 : z)
}

id('minus').onclick = () => {
  if (active()) {
    begin()
    aim.z <= 1.65 ? resetView() : zoom(aim.z - 0.65)
  }
}

id('plus').onclick = () => {
  if (active()) {
    begin()
    zoom(aim.z + 0.65)
  }
}

for (const type of ['pointerdown', 'keydown']) {
  document.addEventListener(
    type,
    () => {
      ac && 'suspended' === ac.state && ac.resume().catch(() => {})
    },
    !0,
  )
}

document.addEventListener('keydown', (e) => {
  if (loaded) {
    ;['PageUp', 'PageDown'].includes(e.key) && e.key
    if (!e.repeat) {
      if ('Escape' !== e.key) {
        if (!flight || ('play' !== mode && 'resolve' !== mode) || 'Space' !== e.code) {
          if (active()) {
            if ('Space' === e.code) {
              e.preventDefault()
              fire()
            }
            'KeyZ' === e.code && toggleLens()
            'KeyE' === e.code && intel()
            'KeyQ' === e.code && shift()
            ;('+' !== e.key && '=' !== e.key) || id('plus').click()
            '-' === e.key && id('minus').click()
          }
        } else {
          e.preventDefault()
          flight.elapsed = flight.duration
        }
      } else {
        'play' === mode
          ? pause()
          : 'pause' === mode || 'tune' === mode
            ? resume()
            : 'result' === mode || end || back()
      }
    }
  }
})

addEventListener('blur', () => {
  drag = null
})

addEventListener('resize', function reframe() {
  if (!loaded) {
    return
  }
  const previous = A,
    ox = X,
    oy = Y
  function anchor(p) {
    const actor = p.z > 1.05 ? selectAt(p.x, p.y) : null
    if (actor) {
      const dx = (p.x - actor.x) / actor.size,
        dy = (p.y - actor.y) / actor.size
      return () => ({
        x: actor.x + dx * actor.size,
        y: actor.y + dy * actor.size,
        z: p.z,
      })
    }
    return () => ({
      x: X + ((p.x - ox) * A.w) / previous.w,
      y: Y + ((p.y - oy) * A.h) / previous.h,
      z: p.z,
    })
  }
  const current = anchor(cam),
    destination = anchor(aim)
  layout()
  if (q.from) {
    q.from.x = X + ((q.from.x - ox) * A.w) / previous.w
    q.from.y = Y + ((q.from.y - oy) * A.h) / previous.h
  }
  arrange(q, A)
  cam = current()
  const d = destination()
  zoom(d.z, d.x, d.y)
  if ('play' !== mode) {
    world.set(q.season, q.site, q.pop)
    world.view(cam.x, cam.y, cam.z)
    if (flight) {
      showFlight()
    } else {
      world.frame(q.t, q.actors)
      drawLens(q.t)
    }
  }
})

document.addEventListener('visibilitychange', () => {
  last = performance.now()
  drag = null
  document.hidden && loaded && 'play' === mode && pause()
  document.hidden || !loaded || world.loadPacks()
  ac && document.hidden && ac.suspend().catch(() => {})
})

i18n.onLocaleChange(() => {
  if (loaded) {
    document.title = i18n.t('_meta.title')
    update()
    end && 'resolve' !== mode ? result() : ['play', 'resolve'].includes(mode) || pause()
  }
})

await (async function waitForLocale() {
  const retry = id('localeRetry')
  let delay = 1000
  for (;;) {
    try {
      await i18n.ready
      break
    } catch {
      retry.lang = 'zh-CN' === i18n.lang ? 'zh-CN' : 'en'
      retry.hidden = !1
    }
    await new Promise((resolve) => {
      function wake() {
        clearTimeout(timer)
        removeEventListener('online', wake)
        unsubscribe()
        resolve()
      }
      const timer = setTimeout(wake, delay)
      const unsubscribe = i18n.onLocaleChange(wake)
      addEventListener('online', wake)
    })
    delay = Math.min(2 * delay, 10000)
  }
  retry.hidden = !0
  id('hud').removeAttribute('inert')
})()

document.title = i18n.t('_meta.title')

layout()

start(save.level)

loaded = !0

!(function frame(now) {
  requestAnimationFrame(frame)
  if (!loaded || document.hidden || !['play', 'resolve'].includes(mode)) {
    return
  }
  let dt = max(0, (now - last) / 1000)
  last = now
  if (flight) {
    flight.elapsed += 0 === flight.elapsed ? min(dt, 0.045) : dt
    if (!save.prefs.reduce && flight.elapsed < flight.duration) {
      world.set(q.season, q.site, q.pop)
      world.view(cam.x, cam.y, cam.z)
      showFlight()
      return
    }
    const kind = flight.kind
    flight = null
    document.body.classList.remove('flight')
    end && (end.at = now)
    strike.at = performance.now()
    hitFeedback(kind)
    dt = 0
  }
  if ('resolve' === mode && now - end.at > (save.prefs.reduce ? 180 : 740)) {
    result()
  } else {
    if ('play' === mode) {
      const speed = q.slow ? 0.8 : 1
      q.t += dt * speed
      entry ? (q.time += dt * speed) : q.seconds && (q.time = max(0, q.t - 1.5))
      if (!q.falling && q.seconds && q.time >= q.seconds) {
        if (entry) {
          finish(!1, 'timeout')
        } else {
          q.time = 0
          q.t = 0
          resetView()
          pause()
        }
      }
    }
    if (q.falling) {
      const elapsed = 'resolve' === mode ? (now - end.at) / 1000 : q.t - q.falling.at
      q.falling.actor.down = save.prefs.reduce ? 1 : clamp(elapsed / 0.5, 0, 1) ** 1.6
      'play' === mode && elapsed > 0.56 && nextTarget()
    }
    q.falling || arrange(q, A)
    refill(q, weapon(save, !!challenge || ai))
    if (tool.focus && aim.z > 1 && q.t < tool.focus.until && !drag && 'play' === mode) {
      const { actor, head } = tool.focus
      aim.x = head ? (actor.hx ?? actor.x) : actor.x
      aim.y = head ? (actor.hy ?? actor.y) : actor.y
    }
    smoothView(cam, aim, dt, drag?.moved, save.prefs.reduce)
    world.set(q.season, q.site, q.pop)
    world.view(cam.x, cam.y, cam.z)
    world.frame(q.t, q.actors)
    drawLens(q.t)
    fc.clearRect(0, 0, 160, 160)
    portrait(fc, q.kind, 80, 80, 79, q.t)
    id('clock').textContent =
      (q.seconds ? ceil(max(0, q.seconds - q.time)) + 's' : '∞') + (q.slow ? ' · 0.8×' : '')
    arsenalHUD()
  }
})(performance.now())

world.loadScenery(!save.prefs.reduce)

world.loadPacks()

