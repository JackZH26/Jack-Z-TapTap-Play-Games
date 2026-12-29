import { catalog, products } from './catalog.js'

import { speaker } from './sound.js'

import { jets } from './sparks.js'

import { translate, messagesReady, refreshNames, localizedTitle } from './locale.js'

const $ = (id) => document.getElementById(id),
  main = document.querySelector('main'),
  cv = $('fx'),
  ctx = cv.getContext('2d'),
  sound = speaker(() => human && active() && 'play' === state),
  sparks = jets(),
  pi = Math.PI,
  clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n))

const preview = new Image(),
  sheet = new Image(),
  opened = new Image()

preview.src = 'preview.webp'

const rushHeights = [0.46, 0.36, 0.44]

let webgl,
  w,
  h,
  dpr,
  unit,
  state = 'home',
  human = !0,
  run = !0,
  muted = !1,
  quality = 1.65,
  room = 0,
  clock = 0,
  round = 0,
  score = 0,
  personal = 0,
  lives = 3,
  streak = 0,
  record = 0,
  total = 0,
  wave = 0,
  rush = null,
  next = 0,
  bag = [],
  items = [],
  notes = [],
  trail = [],
  pointer = null,
  ai = null,
  exhibit = 0,
  viewerFrom = 'home',
  reason = '',
  endTime = 0,
  boom = null,
  lastAction = 0,
  bestCut = 0,
  stars = 0,
  pausedByPage = !1

const key = 'gadget-slice.v1'

let save = {
  best: 0,
  marks: {},
  quiet: !1,
  calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
}

try {
  const s = JSON.parse(localStorage.getItem(key) || '{}')
  save.best = Number(s.best) || 0
  save.marks = s.marks || {}
  save.quiet = !!s.quiet
  save.calm = s.calm ?? save.calm
} catch {}

muted = save.quiet

function persist() {
  if (human) {
    try {
      const data = JSON.stringify(save)
      localStorage.setItem(key, data)
    } catch {}
  }
}

function active() {
  return run && !document.hidden
}

function audio() {
  sound.update(active() && 'pause' !== state && 'cabinet' !== state, muted || !1, 'play' === state, round)
}

let ready = !1

function resize() {
  const oldW = w,
    oldH = h
  w = Math.max(1, main.clientWidth)
  h = Math.max(1, main.clientHeight)
  unit = Math.min(w, 0.822 * h, 760)
  dpr = Math.min(2, devicePixelRatio || 1, 1600 / Math.max(w, h))
  cv.width = Math.round(w * dpr)
  cv.height = Math.round(h * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  webgl?.size(w, h, Math.min(dpr, quality))
  if (w !== oldW || h !== oldH) {
    pointer && (pointer.reanchor = !0)
    ai = null
    trail = []
    sparks.clear()
    for (const note of notes) {
      note.x *= w / (oldW || w)
      note.y *= h / (oldH || h)
    }
  }
  layout()
  render(0)
}

let roomBag = []

function nextRoom() {
  if (!roomBag.length) {
    roomBag = Math.random() < 0.5 ? [1, 2, 0] : [2, 1, 0]
    roomBag[0] === room && roomBag.reverse()
  }
  return roomBag.shift()
}

function roomSet(val) {
  room = val
  $('room').style.backgroundImage = 'url(room' + room + '.webp)'
}

function item(id, extra = {}) {
  return {
    id,
    cut: !1,
    age: 0,
    roll: 0.12,
    yaw: 0.17,
    pitch: 0.08,
    angle: 0,
    offset: 0,
    ...extra,
  }
}

function clear() {
  rush = null
  items = []
  notes = []
  trail = []
  sparks.clear()
  boom = null
  pointer = null
  ai = null
}

function home() {
  clear()
  state = 'home'
  roomSet(0)
  items = [item(0)]
  score = personal = 0
  lives = 3
  ui()
}

let demoStart = 0

function start() {
  clear()
  demoStart = clock
  state = 'play'
  round++
  score = personal = streak = record = wave = total = 0
  lives = 3
  bestCut = 0
  stars = 0
  bag = []
  next = clock + 2.09
  lastAction = clock
  roomSet(1 === round ? 0 : nextRoom())
  items = [
    item(0, {
      born: clock,
      group: 1,
      index: 0,
      drift: 0,
      duration: 3.44 / 1.18,
      first: !0,
    }),
  ]
  sound.play('rise')
  ui()
  layout()
}

function show(id) {
  clear()
  state = 'show'
  exhibit = id
  items = [item(id)]
  ui()
  layout()
}

function cabinet() {
  ;['cabinet', 'show'].includes(state) || (viewerFrom = state)
  clear()
  state = 'cabinet'
  ui()
}

function node(tag, cls, ...children) {
  const el = document.createElement(tag)
  cls && (el.className = cls)
  el.append(...children)
  return el
}

function openSheet(cls, ...children) {
  $('modal').replaceChildren(node('div', 'sheet ' + cls, ...children))
  $('modal').hidden = !1
}

function btn(id, text, hot = !1) {
  const button = node('button', hot ? 'hot' : '', text)
  button.dataset.act = id
  return button
}

function productCard({ id, name }) {
  const marks = save.marks[id] || 0
  const thumb = node('span', 'thumb')
  thumb.style.backgroundPosition = (id % 5) * 25 + '% ' + (100 * Math.floor(id / 5)) / 6 + '%'
  const stamp = node('em', '', translate(3 === marks ? 'power' : marks ? 'shell' : 'cut'))
  const card = node('button', marks ? 'earned' : '', thumb, name, stamp)
  card.dataset.id = id
  return card
}

function hud() {
  $('total').textContent = score
  $('time').textContent = '♥'.repeat(lives) + '♡'.repeat(3 - lives)
}

function ui() {
  const playing = 'play' === state,
    view = 'show' === state,
    title = 'home' === state,
    m = $('modal')
  main.dataset.screen = state
  m.hidden = !0
  m.replaceChildren()
  $('brand').hidden = !title
  $('meter').hidden = !playing
  $('pause').hidden = !playing || !human
  $('sound').hidden = !human
  $('speakerWaves').setAttribute('d', muted ? 'M16 10l5 5m0-5-5 5' : 'M16 9q3 3 0 6m3-9q6 6 0 12')
  $('caption').textContent = title
    ? translate('homeTip')
    : view
      ? catalog[exhibit].name + ' · ' + catalog[exhibit].inside
      : ''
  const nav = $('nav')
  nav.replaceChildren()
  title
    ? nav.append(
        btn('cab', translate('cabinet')),
        btn('start', translate('start'), !0),
        btn('help', translate('help')),
      )
    : view &&
      nav.append(
        btn('cab', translate('back')),
        btn('cut', translate('cut'), !0),
        btn('rotate', translate(items[0]?.spin ? 'stopSpin' : 'spin')),
        btn('next', translate('next')),
      )
  const paused = 'pause' === state
  if (paused || 'help' === state) {
    const paragraph = (...keys) => node('p', '', keys.map((key) => translate(key)).join(' '))
    openSheet(
      'how',
      node(
        'div',
        'instructions',
        node('small', '', 'GADGET SLICE'),
        node('h2', '', translate(paused ? 'paused' : 'learn')),
        paragraph('cross', 'danger'),
        paragraph('combo', 'bridge', 'rushTip'),
        paragraph('controls', 'desktop'),
        node('p', '', node('small', '', translate('credit'))),
      ),
      node(
        'div',
        'actions',
        node(
          'div',
          'pairs',
          btn('motion', translate('motion') + (save.calm ? ' ✓' : '')),
          btn(paused ? 'restart' : 'home', translate(paused ? 'restart' : 'back')),
        ),
        btn(paused ? 'resume' : 'start', translate(paused ? 'resume' : 'start'), !0),
      ),
    )
  } else if ('end' === state) {
    const share =
      score !== personal
        ? translate('myShare', {
            points: personal,
          }) + ' · '
        : ''
    openSheet(
      '',
      node('small', '', translate(reason)),
      node('div', 'num', String(score)),
      node('div', 'stars', '★'.repeat(stars) + '☆'.repeat(3 - stars)),
      node(
        'p',
        '',
        share +
          translate('stats', {
            best: save.best,
            count: record,
          }),
        document.createElement('br'),
        translate('opened', {
          count: Object.keys(save.marks).length,
        }),
      ),
      btn('start', translate('again'), !0),
      node('div', 'pairs', btn('cab', translate('cabinet')), btn('best', translate('view'))),
    )
  } else {
    'cabinet' === state &&
      openSheet(
        'cabinet',
        node(
          'div',
          'pairs',
          node('h2', '', translate('cabinet')),
          node('b', '', Object.keys(save.marks).length + ' / 30'),
        ),
        node('p', '', translate('inspect')),
        node('div', 'grid', ...products.map(productCard)),
        btn('return', translate('back'), !0),
      )
  }
  hud()
  audio()
}

function resume() {
  state = 'play'
  pointer = null
  lastAction = clock
  pausedByPage = !1
  ui()
}

function pause() {
  if ('play' === state && human) {
    pointer = null
    state = 'pause'
    ui()
  }
}

function act(id) {
  switch (id) {
    case 'start':
    case 'restart':
      start()
      break

    case 'help':
      state = 'help'
      ui()
      break

    case 'home':
      home()
      break

    case 'cab':
      cabinet()
      break

    case 'return':
      if ('end' === viewerFrom) {
        state = 'end'
        ui()
      } else {
        home()
      }
      break

    case 'best':
      viewerFrom = 'end'
      show(bestCut)
      demoCut()
      break

    case 'next':
      show((exhibit + 1) % 30)
      break

    case 'rotate':
      items[0].spin = !items[0].spin
      $('nav').querySelector('[data-act=rotate]').textContent = items[0].spin
        ? translate('stopSpin')
        : translate('spin')
      break

    case 'cut':
      show(exhibit)
      demoCut()
      break

    case 'motion':
      save.calm = !save.calm
      persist()
      ui()
      break

    case 'resume':
      resume()
  }
}

main.addEventListener('click', (e) => {
  if (!human) {
    return
  }
  const b = e.target.closest('button')
  if (b) {
    sound.unlock()
    if ('sound' === b.id) {
      muted = save.quiet = !muted
      persist()
      ui()
    } else {
      'pause' === b.id ? pause() : void 0 !== b.dataset.id ? show(+b.dataset.id) : act(b.dataset.act)
    }
  }
})

function take(large) {
  let i = bag.findIndex((id) => catalog[id].large === large)
  if (-1 === i) {
    const pool = products.filter((p) => p.large === large).map((p) => p.id)
    for (let j = pool.length - 1; j > 0; j--) {
      let n = Math.floor(Math.random() * (j + 1))
      ;[pool[n], pool[j]] = [pool[j], pool[n]]
    }
    pool.sort((a, b) => Number(!!save.marks[a]) - Number(!!save.marks[b]))
    bag.push(...pool)
    i = bag.findIndex((id) => catalog[id].large === large)
  }
  return bag.splice(i, 1)[0]
}

function launchRush() {
  const beat = rush.beat++
  const duration = 1.5 - 0.09 * beat
  rush.launched = clock
  for (let j = 0; j < 3; j++) {
    items.push(
      item(take(!1), {
        born: clock,
        group: 3,
        index: j,
        drift: 0.1 * (j - 1),
        duration,
        tilt: Math.random() - 0.5,
        high: rushHeights[beat],
      }),
    )
  }
  sound.play('rush', beat)
  next = clock + (rush.beat === rushHeights.length ? duration + 0.2 : 1.08 - 0.1 * beat)
}

function spawn() {
  if (rush) {
    if (!rush.beat && items.some((o) => !o.cut)) {
      return
    }
    if (rush.beat < rushHeights.length) {
      return launchRush()
    }
    rush = null
  }
  wave++
  const danger = wave % 3 === 0 || (wave > 3 && wave % 3 === 1 && Math.random() < 0.25),
    three = wave % 4 === 0 && !danger,
    count = three ? 3 : danger || wave % 4 === 2 ? 2 : 1,
    bombLane = danger ? Math.floor(2 * Math.random()) : -1,
    tier = Math.min(1, wave / 34),
    large = 1 === count && wave % 2 === 1 && 1 !== wave
  const duration = large ? (3.03 - 0.79 * tier) / 1.18 : 2.53 - 0.79 * tier
  for (let j = 0; j < count; j++) {
    const id = j === bombLane ? 30 + Math.floor(4 * Math.random()) : take(large)
    items.push(
      item(id, {
        born: clock,
        group: count,
        index: j,
        drift: (Math.random() - 0.5) * (1 === count ? 0.48 : 0.09),
        duration,
        tilt: Math.random() - 0.5,
        high: three ? 0.35 + 0.052 * j : 0.335 + 0.085 * Math.random(),
      }),
    )
  }
  sound.play(danger ? 'alarm' : 'rise', wave % 16)
  next = clock + duration * (1 === count ? 0.839 : 0.93)
}

function layout() {
  for (const o of items) {
    const p = catalog[o.id]
    if (null == o.born) {
      const wide = w > h
      o.x = w * (wide ? 0.29 : 0.5)
      o.y = h * (wide ? 0.51 : 'show' === state ? 0.456 : 0.538)
      o.span = wide
        ? Math.min(0.46 * w, 0.65 * h)
        : Math.min(('show' === state ? 0.71 : 0.612) * unit, ('show' === state ? 0.526 : 0.405) * h)
      if (!o.cut && !o.spin) {
        o.roll = 0.175
        o.yaw = 0.203 + 0.122 * Math.sin(1.48 * clock)
        o.pitch = 0.042
      }
      continue
    }
    const u = clamp((clock - o.born) / o.duration)
    o.span = unit * (3 === o.group ? 0.26 : 2 === o.group ? 0.365 : p.large ? 0.61 : 0.503)
    if (o.cut) {
      const v = Math.max(0, o.age - (o.focus ? 1.07 : 0.29))
      o.x = 0.5 * w + unit * o.fx
      o.y = h * o.fy + v * v * h * 1.92
      save.calm || (o.roll = o.original + 0.65 * v)
    } else {
      o.x =
        w / 2 + unit * ((o.index - 0.5 * (o.group - 1)) * (3 === o.group ? 0.315 : 0.472) + o.drift * (u - 0.5))
      let top = (o.high || 0.39) * h,
        edge = h + 0.65 * o.span
      o.y = p.large
        ? 0.64 * -o.span + (edge + 0.64 * o.span) * (0.66 * u + 0.34 * u * u)
        : edge - 4 * u * (1 - u) * (edge - top)
      o.roll = (o.first ? 0.181 : 0.65 * (o.tilt || 0)) + (save.calm ? 0 : 0.61 * (u - 0.5))
      o.yaw = 0.16 + 0.16 * Math.cos(5 * u)
      o.pitch = 0.076 * Math.sin(6 * u)
    }
  }
}

function light(o) {
  const p = catalog[o.id],
    k = o.span / p.size,
    c = Math.cos(o.roll),
    s = Math.sin(o.roll)
  return {
    x: o.x + (p.x * c - p.y * s) * k,
    y: o.y - (p.x * s + p.y * c) * k,
  }
}

function bridge(o) {
  const d = o.span * (o.offset / catalog[o.id].size + 0.138)
  return {
    x: o.x - Math.sin(o.angle) * d,
    y: o.y - Math.cos(o.angle) * d,
  }
}

function hint(x, y, text, color = '#ffeb90', stroke) {
  notes.push({
    x,
    y,
    text,
    color,
    stroke,
    time: clock,
  })
}

function award(n) {
  score += n
  if (human) {
    personal += n
    save.best = Math.max(save.best, personal)
  }
  hud()
}

function finish(text, source) {
  if ('play' === state) {
    reason = text
    rush = null
    state = 'ending'
    audio()
    endTime = clock + (source ? 1.16 : 0.79)
    pointer = null
    ai = null
    if (source) {
      source.gone = !0
      boom = {
        x: source.x / w,
        y: source.y / h,
        at: clock,
      }
      sound.play('boom')
    }
    if (human) {
      persist()
      stars = Number(personal >= 10) + Number(personal >= 40) + Number(personal >= 100)
    }
  }
}

function tick(dt) {
  if ('ending' !== state) {
    'show' === state && items[0].spin && (items[0].yaw += 1.28 * dt)
    'play' === state && clock >= next && spawn()
    for (let o of items) {
      if (o.cut) {
        o.age += dt
        null != o.burst && (o.burst += dt)
        'play' === state && (o.age > (o.focus ? 1.94 : 1.07) || o.burst > 0.705) && (o.gone = !0)
      } else if ('play' === state && clock - o.born > o.duration) {
        o.gone = !0
        if (!catalog[o.id].bomb) {
          lives--
          streak = 0
          sound.play('miss')
          hud()
          hint(o.x, 0.76 * h, () => translate('miss'), '#ffac8f')
          if (!lives) {
            finish('noLives')
            break
          }
        }
      }
    }
    items = items.filter((o) => !o.gone)
    layout()
    'play' !== state || human || autoplay()
  } else if (clock >= endTime) {
    if (!human) {
      start()
      return
    }
    clear()
    state = 'end'
    ui()
  }
}

function distance(a, b, c) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const u = clamp(((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1))
  return Math.hypot(a.x + dx * u - c.x, a.y + dy * u - c.y)
}

function collision(a, b, o) {
  const p = catalog[o.id],
    c = Math.cos(o.roll),
    s = Math.sin(o.roll),
    k = p.size / o.span
  const local = (q) => ({
    x: ((q.x - o.x) * c - (q.y - o.y) * s) * k,
    y: ((o.x - q.x) * s + (o.y - q.y) * c) * k,
  })
  let A = local(a),
    B = local(b),
    start = 0,
    end = 1
  if (p.bomb) {
    const dx = B.x - A.x,
      dy = B.y - A.y,
      y = A.y - p.centerY,
      len = dx * dx + dy * dy,
      dot = A.x * dx + y * dy,
      margin = A.x * A.x + y * y - p.radius * p.radius,
      disc = dot * dot - len * margin
    if (margin <= 0) {
      return 0
    }
    if (!len || dot >= 0 || disc < 0) {
      return null
    }
    const entry = (-dot - Math.sqrt(disc)) / len
    return entry <= 1 ? entry : null
  }
  for (let [dim, r] of [
    ['x', 0.454 * p.w],
    ['y', 0.451 * p.h],
  ]) {
    let d = B[dim] - A[dim]
    if (Math.abs(d) < 1e-6) {
      if (Math.abs(A[dim]) > r) {
        return null
      }
      continue
    }
    let x = (-r - A[dim]) / d,
      y = (r - A[dim]) / d
    start = Math.max(start, Math.min(x, y))
    end = Math.min(end, Math.max(x, y))
  }
  if (start >= end) {
    return null
  }
  const mid = {
    x: A.x + (B.x - A.x) * (start + end) * 0.5,
    y: A.y + (B.y - A.y) * (start + end) * 0.5,
  }
  return (19 === o.id &&
    distance(A, B, {
      x: 0,
      y: 0,
    }) >
      0.48 * p.w) ||
    (5 === o.id &&
      Math.abs(mid.x) < 0.55 &&
      mid.y < 0.81 &&
      Math.max(Math.abs(A.x), Math.abs(B.x)) < 0.57 &&
      Math.max(A.y, B.y) < 0.82)
    ? null
    : start
}

function cut(o, a, b, stroke, forced = !1) {
  if (catalog[o.id].bomb) {
    finish('exploded', o)
    return
  }
  const angle = Math.atan2(a.y - b.y, b.x - a.x),
    p = catalog[o.id],
    dx = Math.cos(angle),
    dy = Math.sin(angle)
  const distanceToCenter = (o.x - a.x) * dy + (o.y - a.y) * dx
  const focus =
    forced ||
    (!items.some((v) => v.focus && null == v.burst && v.age < 1.06) &&
      (distance(a, b, light(o)) < Math.max(17, 0.106 * o.span) || o.first))
  const off = clamp((distanceToCenter * p.size) / o.span, -0.38 * Math.min(p.w, p.h), 0.38 * Math.min(p.w, p.h))
  Object.assign(o, {
    angle,
    offset: off,
    age: 0,
    original: o.roll,
    cut: !0,
    focus,
    spin: !1,
    fx: (o.x - 0.5 * w) / unit,
    fy: clamp(o.y / h, 0.24, 0.76),
    hero: 0 === o.id && Math.abs(off) < 0.15 && Math.abs(angle - 0.39) < 0.13,
  })
  sparks.launch(o.x - dy * distanceToCenter, o.y - dx * distanceToCenter, o.span, angle, !1, save.calm)
  sound.play('cut', o.id)
  if ('play' !== state) {
    return
  }
  stroke.n++
  streak++
  total++
  if (human && total % 50 === 0) {
    rush = {
      milestone: total,
      beat: 0,
    }
    next = clock + 0.55
  }
  record = Math.max(record, stroke.n)
  const extra = 3 === stroke.n ? 3 : stroke.n > 3 ? 1 : 0
  award(1 + extra)
  if (human) {
    stroke.n >= record && (bestCut = o.id)
    save.marks[o.id] = 1 | (save.marks[o.id] || 0)
    persist()
  }
  if (extra) {
    notes = notes.filter((n) => n.stroke !== stroke)
    hint(
      w / 2,
      h * (rush ? 0.72 : 0.255),
      () =>
        translate('double', {
          count: stroke.n,
        }),
      '#ffeb90',
      stroke,
    )
    sound.play('combo')
  } else {
    o.first || hint(o.x, o.y - 0.41 * o.span, '+1', '#fff8dd', stroke)
  }
}

function breakBridge(o, a, b) {
  const angle = Math.atan2(a.y - b.y, b.x - a.x)
  if (Math.abs(Math.sin(angle - o.angle)) < 0.57) {
    return
  }
  const point = bridge(o)
  if (!(distance(a, b, point) > Math.max(22, 0.153 * o.span))) {
    o.burst = 0
    o.cross = angle
    o.spin = !1
    sparks.launch(point.x, point.y, o.span, angle, !0, save.calm)
    sound.play('bridge', o.id)
    if ('play' === state) {
      hint(o.x, o.y - 0.39 * o.span, () => translate('off'))
      award(10)
      if (human) {
        save.marks[o.id] = 3
        bestCut = o.id
        persist()
      }
    }
  }
}

function slash(a, b, stroke) {
  if (!['show', 'play'].includes(state)) {
    return
  }
  const hits = []
  for (let o of items) {
    if (o.cut) {
      o.stroke === stroke &&
        !o.focus &&
        o.age < 0.23 &&
        distance(a, b, light(o)) < Math.max(17, 0.106 * o.span) &&
        !items.some((v) => v.focus && null == v.burst && v.age < 1.06) &&
        (o.focus = !0)
      o.focus &&
        null == o.burst &&
        o.age >= 0.105 &&
        ('show' === state || o.age <= 1.055) &&
        o.stroke !== stroke &&
        breakBridge(o, a, b)
    } else {
      let t = collision(a, b, o)
      null != t &&
        hits.push({
          o,
          t,
        })
    }
  }
  for (const { o } of hits.sort((a, b) => a.t - b.t)) {
    if (!(o.y < 0 || o.y > h)) {
      o.stroke = stroke
      cut(o, a, b, stroke, 'show' === state)
      if ('ending' === state) {
        break
      }
    }
  }
}

function demoCut() {
  const o = items[0],
    x = o.x,
    y = o.y,
    r = 0.53 * o.span
  cut(
    o,
    {
      x: x - r,
      y: y + 0.416 * r,
    },
    {
      x: x + r,
      y: y - 0.416 * r,
    },
    {
      n: 0,
    },
    !0,
  )
}

const playable = (o) => !o.cut && !catalog[o.id].bomb && o.y > 0.18 * h && o.y < 0.86 * h

function autoSlash(o, bonus = !1) {
  const q = bonus ? bridge(o) : o,
    r = 0.426 * o.span,
    a = bonus ? o.angle + pi / 2 : 0.394
  const p1 = {
      x: q.x - r * Math.cos(a),
      y: q.y + r * Math.sin(a),
    },
    p2 = {
      x: q.x + r * Math.cos(a),
      y: q.y - r * Math.sin(a),
    }
  trail = [
    {
      ...p1,
      t: clock,
    },
    {
      ...p2,
      t: clock,
    },
  ]
  slash(p1, p2, {
    n: 0,
  })
}

function autoplay() {
  if (ai) {
    const { from, to, o, born } = ai,
      f = clamp((clock - born) / 0.22)
    if (!items.includes(o)) {
      ai = null
      return
    }
    ai.point = {
      x: from.x + (to.x - from.x) * f,
      y: from.y + (to.y - from.y) * f,
    }
    trail.push({
      ...ai.point,
      t: clock,
    })
    if (f >= 0.61 && !ai.hit) {
      ai.hit = !0
      slash(from, to, {
        n: 0,
      })
    }
    f >= 1 && (ai = null)
    return
  }
  const o = items.find(
    (v) => playable(v) && (clock - v.born) / v.duration > (catalog[v.id].large ? 0.463 : 0.313),
  )
  if (!o) {
    return
  }
  const q = o,
    r = 0.499 * o.span
  const dx = Math.cos(0.394) * r,
    dy = Math.sin(0.394) * r
  const from = {
      x: q.x - dx,
      y: q.y + dy,
    },
    to = {
      x: q.x + dx,
      y: q.y - dy,
    }
  ai = {
    o,
    from,
    to,
    point: from,
    born: clock,
  }
}

function pos(e) {
  const r = cv.getBoundingClientRect()
  return {
    x: e.clientX - r.left,
    y: e.clientY - r.top,
    t: clock,
  }
}

const edgeInset = 44

function canSlice() {
  return human && active() && ('home' === state || 'show' === state || 'play' === state)
}

function guardSwipe(e) {
  if (!canSlice() || !e.cancelable || 1 !== e.touches.length) {
    return
  }
  const x = e.touches[0].clientX
  ;('touchmove' === e.type || x <= edgeInset || x >= innerWidth - edgeInset) && e.preventDefault()
}

cv.addEventListener('touchstart', guardSwipe, {
  passive: !1,
})

cv.addEventListener('touchmove', guardSwipe, {
  passive: !1,
})

cv.addEventListener(
  'wheel',
  (e) => {
    canSlice() &&
      e.cancelable &&
      !e.ctrlKey &&
      !e.metaKey &&
      Math.abs(e.deltaX) > Math.abs(e.deltaY) &&
      e.preventDefault()
  },
  {
    passive: !1,
  },
)

cv.onpointerdown = (e) => {
  if (!canSlice() || !e.isPrimary) {
    return
  }
  sound.unlock()
  lastAction = clock
  cv.setPointerCapture(e.pointerId)
  const p = pos(e)
  'show' !== state || (null == items[0].burst && !items[0].spin) || show(exhibit)
  pointer = {
    id: e.pointerId,
    first: p,
    last: p,
    stroke: {
      n: 0,
    },
  }
  trail = [p]
}

function drag(e) {
  if (!pointer || e.pointerId !== pointer.id) {
    return
  }
  if (pointer.reanchor) {
    const p = pos(e)
    pointer = {
      id: e.pointerId,
      first: p,
      last: p,
      shifted: !0,
      stroke: {
        n: 0,
      },
    }
    trail = [p]
    return
  }
  const p = pos(e),
    a = pointer.last,
    L = Math.hypot(p.x - a.x, p.y - a.y)
  if (L < 3) {
    return
  }
  if (!pointer.started) {
    if (Math.hypot(p.x - pointer.first.x, p.y - pointer.first.y) < Math.max(11, 0.037 * unit)) {
      return
    }
    pointer.started = !0
    if ('home' === state) {
      const o = items[0]
      if (null != collision(a, p, o)) {
        const keep = pointer
        start()
        pointer = keep
        Object.assign(items[0], {
          x: o.x,
          y: o.y,
          span: o.span,
          roll: o.roll,
          yaw: o.yaw,
        })
      } else {
        pointer.started = !1
      }
    }
  }
  if (!pointer) {
    return
  }
  const dx = (p.x - a.x) / L,
    dy = (p.y - a.y) / L
  ;(clock - a.t > 0.15 || dx * pointer.dx + dy * pointer.dy < 0.38) &&
    (pointer.stroke = {
      n: 0,
    })
  Object.assign(pointer, {
    dx,
    dy,
    last: p,
  })
  trail.push(p)
  slash(a, p, pointer.stroke)
  lastAction = clock
}

cv.onpointermove = drag

cv.onpointerup = (e) => {
  if (pointer && pointer.id === e.pointerId) {
    drag(e)
    if (pointer && !pointer.started && !pointer.shifted && 'home' === state) {
      start()
      let o = items[0]
      o.born = clock - 0.47 * o.duration
      layout()
      autoSlash(o)
    }
    pointer = null
  }
}

cv.onpointercancel = cv.onlostpointercapture = (e) => {
  e.pointerId === pointer?.id && (pointer = null)
}

window.addEventListener('keydown', (e) => {
  if (!human || !active() || e.repeat) {
    return
  }
  if ('Escape' === e.key || 'KeyP' === e.code) {
    'pause' === state ? resume() : pause()
    return
  }
  if ('Space' !== e.code && 'Enter' !== e.code) {
    return
  }
  if ('BUTTON' === document.activeElement?.tagName && 'Enter' === e.key && 'play' !== state) {
    return
  }
  e.preventDefault()
  sound.unlock()
  lastAction = clock
  if ('home' === state || 'end' === state) {
    start()
    return
  }
  if ('pause' === state) {
    resume()
    return
  }
  if (!['show', 'play'].includes(state)) {
    return
  }
  let bonus =
    'Enter' === e.code && items.find((o) => o.focus && null == o.burst && ('show' === state || o.age <= 1.055))
  if (bonus) {
    autoSlash(bonus, !0)
    return
  }
  const point = items.find(playable)
  if (point) {
    let a = {
        x: 0,
        y: point.y,
        t: clock,
      },
      b = {
        x: w,
        y: point.y,
        t: clock,
      }
    trail = [a, b]
    slash(a, b, {
      n: 0,
    })
  }
})

function line(x, y, X, Y, size, color) {
  ctx.strokeStyle = color
  ctx.lineWidth = size
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(X, Y)
  ctx.stroke()
}

function disc(x, y, r, color) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * pi)
  ctx.fillStyle = color
  ctx.fill()
}

const sideHint = () => h < 260 && w > 2.25 * h

function text(x, y, str, color, size, width) {
  ctx.font = '900 ' + size + 'px system-ui'
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 4
  ctx.strokeStyle = '#35221f'
  const pad = Math.min(4, w / 6)
  const limit = width ?? Math.max(8, 2 * Math.min(x, w - x) - pad)
  ctx.strokeText(str, x, y, limit)
  ctx.fillStyle = color
  ctx.fillText(str, x, y, limit)
}

function blast() {
  const { at, x, y } = boom,
    f = clamp((clock - at) / 1.12),
    r = unit * (1 - (1 - f) ** 4)
  ctx.save()
  ctx.translate(x * w, y * h)
  if (!save.calm) {
    ctx.globalAlpha = 0.64 * (1 - f)
    disc(0, 0, 1.51 * r, '#471729')
    ctx.strokeStyle = '#fff6b9'
    ctx.lineWidth = 11 * (1 - f)
    ctx.beginPath()
    ctx.arc(0, 0, 0.716 * r, 0, 2 * pi)
    ctx.stroke()
    for (let j = 0; j < 61; j++) {
      const a = 2.4 * j,
        d = r * (0.25 + (j % 9) * 0.078),
        s = Math.sin(a),
        c = Math.cos(a)
      line(
        c * d,
        s * d,
        c * (d + 0.094 * unit),
        s * (d + 0.094 * unit),
        (j % 5) + 1,
        j % 2 ? '#ffb535' : '#fffce6',
      )
    }
  }
  ctx.globalAlpha = clamp(1.68 - 1.83 * f)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 13; j++) {
      const a = 2.4 * j + 0.48 * i,
        d = r * (0.245 - 0.058 * i),
        size = (0.18 - 0.027 * i + 0.028 * Math.sin(j)) * r
      const px = Math.cos(a) * d,
        py = Math.sin(a) * d - f * f * unit * 0.155
      const lit = ctx.createRadialGradient(px - 0.32 * size, py - 0.38 * size, 0, px, py, Math.max(size, 0.1))
      lit.addColorStop(0, ['#a48c87', '#ffbf56', '#fff9b6', '#fffef4'][i])
      lit.addColorStop(1, ['#4b3242', '#d73020', '#ff8521', '#ffda69'][i])
      disc(px, py, size, lit)
    }
  }
  if (!save.calm) {
    for (let j = 0; j < 29; j++) {
      const a = 2.4 * j,
        d = r * (0.35 + (j % 5) * 0.089)
      ctx.save()
      ctx.translate(d * Math.cos(a), d * Math.sin(a) + unit * (f * f * 0.39 - 0.093))
      ctx.rotate(f * (j % 7) * 1.56)
      const s = unit * (0.009 + (j % 6) * 0.004)
      ctx.fillStyle = ['#fff6bb', '#6e7946', '#f1b121', '#b42c24'][j % 4]
      ctx.fillRect(-s, 0.59 * -s, 2 * s, 1.18 * s)
      ctx.fillStyle = '#fff9'
      ctx.fillRect(-s, 0.59 * -s, 2 * s, 0.23 * s)
      ctx.restore()
    }
  }
  ctx.restore()
  text(w / 2, 0.47 * h, translate('boom'), '#fff6cc', Math.min(55, 0.132 * unit))
}

function overlay(o) {
  let p = catalog[o.id],
    k = o.span
  if (!webgl) {
    const full = o.cut ? opened : sheet
    const img = full.naturalWidth ? full : preview.naturalWidth ? preview : sheet
    if (img.naturalWidth) {
      const small = img === preview
      const tile = img.naturalWidth / (small ? 10 : 5)
      const washer = small && 0 === o.id
      const size = washer ? 5 * tile : tile
      const x = ((o.id % 5) + (small && o.cut ? 5 : 0)) * tile
      const y = (washer ? 7 : Math.floor(o.id / 5)) * tile
      const side = k * (o.cut ? 384 / 265 : 384 / 309)
      ctx.save()
      ctx.translate(o.x, o.y)
      ctx.rotate(0.095 - o.roll)
      null != o.burst && (ctx.globalAlpha = clamp(1 - 1.64 * o.burst))
      ctx.drawImage(img, x, y, size, size, -side / 2, -side / 2, side, side)
      ctx.restore()
    }
  }
  if (p.bomb) {
    const q = light(o),
      size = clamp(0.087 * k, 8, 20),
      phase = save.calm ? 0 : 14 * clock
    ctx.save()
    ctx.translate(q.x, q.y)
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.6 * size)
    halo.addColorStop(0, '#ffeb70')
    halo.addColorStop(0.4, '#ff6600b8')
    halo.addColorStop(1, '#ff460000')
    disc(0, 0, 1.6 * size, halo)
    for (let i = 0; i < 7; i++) {
      const a = (2 * i * pi) / 7 + 0.2,
        r = size * (1.06 + 0.33 * Math.sin(phase + 3 * i)),
        x = Math.cos(a) * r,
        y = Math.sin(a) * r
      line(0, 0, x, y, 0.28 * size, '#ef5207')
      line(0, 0, 0.78 * x, 0.78 * y, 0.15 * size, '#ffe86d')
    }
    disc(0, 0, 0.35 * size, '#fffbe4')
    ctx.restore()
    return
  }
  const pulse = 0.5 + 0.5 * Math.sin(9 * clock)
  if (!o.cut && 'play' === state) {
    const q = light(o)
    disc(q.x, q.y, 13 + 4 * pulse, '#6affdc66')
    disc(q.x, q.y, 10, '#143931')
    disc(q.x, q.y, 8, '#42ffce')
    disc(q.x, q.y, 4.5, 'white')
  }
  if (o.focus && null == o.burst && o.age > 0.215 && (o.age <= 1.055 || 'show' === state)) {
    const q = bridge(o)
    ctx.save()
    ctx.translate(q.x, q.y)
    ctx.rotate(-o.angle)
    disc(0, 0, 21 + 5 * pulse, '#ffbe484d')
    for (let s of [-1, 1]) {
      line(11 * s, -9, 11 * s, 9, 8, '#47220e')
      line(11 * s, -9, 11 * s, 9, 4, '#ffb732')
    }
    line(-11, 0, 11, 0, 6, '#ca6322')
    line(-11, -1, 11, -1, 3, '#fff793')
    ctx.restore()
    ;(o.first || 'show' === state) &&
      text(
        sideHint() ? 0.8 * w : clamp(q.x, 76, w - 76),
        sideHint() ? 0.72 * h : Math.min(h - 7, Math.max(83, q.y - 32)),
        translate('cutHint'),
        '#ffefaa',
        14,
      )
  }
}

function drawRush() {
  const age = clock - rush.launched
  const pulse = save.calm ? 0 : clamp(1 - age / 0.38)
  ctx.save()
  if (pulse) {
    ctx.globalAlpha = 0.8 * pulse
    for (let lane = -1; lane <= 1; lane++) {
      const x = w / 2 + lane * unit * 0.315
      for (let j = -2; j <= 2; j++) {
        const y = h * (0.68 + 0.07 * Math.abs(j) + 0.32 * pulse)
        line(x + j * unit * 0.026, y, x + j * unit * 0.04, y + 0.14 * h, 3, j % 2 ? '#ffab36' : '#fff4b8')
      }
    }
  }
  ctx.globalAlpha = 1
  ctx.translate(sideHint() ? 0.79 * w : w / 2, sideHint() ? 0.66 * h : clamp(0.131 * h, 73, 114))
  const scale = (sideHint() ? 0.76 : Math.min(1.12, unit / 375)) * (1 + 0.08 * pulse)
  ctx.scale(scale, scale)
  line(-86, 0, 86, 0, 38, '#ffedb4')
  line(-86, 0, 86, 0, 34, '#47221c')
  text(
    -62,
    5,
    translate('milestone', {
      n: rush.milestone,
    }),
    '#ffcf62',
    15,
    51,
  )
  text(5, 6, translate('rush'), '#fff8e6', 16, 80)
  for (let i = 0; i < rushHeights.length; i++) {
    const x = 54 + 12 * i
    line(x, 5, x + 4, -5, 7, i < rush.beat ? '#ffb333' : '#886452')
  }
  ctx.restore()
}

function render(dt) {
  ctx.clearRect(0, 0, w, h)
  const visible = items.filter((o) => !o.gone)
  if (webgl) {
    try {
      webgl.draw(visible, w, h, room)
    } catch (e) {
      console.warn('3D unavailable', e.message)
      useSprites()
    }
  }
  for (let o of visible) {
    overlay(o)
  }
  if ('play' === state && clock - lastAction > 3 && human && !pointer) {
    const o = items.find(playable)
    if (o) {
      const q = light(o)
      const reach = Math.min(0.52 * o.span, 0.18 * unit)
      const from = clamp(q.x + (q.x < w / 2 ? reach : -reach), edgeInset, w - edgeInset)
      const to = clamp(2 * q.x - from, Math.min(edgeInset, q.x), Math.max(w - edgeInset, q.x))
      ctx.save()
      ctx.setLineDash([7, 9])
      line(from, q.y - 0.4 * (from - q.x), to, q.y - 0.4 * (to - q.x), 3, '#fffcea')
      ctx.restore()
      text(
        sideHint() ? 0.8 * w : clamp(o.x, 68, w - 68),
        sideHint() ? 0.72 * h : clamp(o.y + 0.57 * o.span, Math.min(98, h - 10), Math.max(h - 28, 90)),
        translate('startHint'),
        '#fffaf2',
        15,
      )
    }
  }
  trail = trail.filter((p) => clock - p.t < 0.171)
  for (let j = 1; j < trail.length; j++) {
    const a = trail[j - 1],
      b = trail[j]
    ctx.globalAlpha = clamp(1 - 6 * (clock - b.t))
    line(a.x, a.y, b.x, b.y, 10, '#f5832466')
    line(a.x, a.y, b.x, b.y, 3, '#fff9eb')
  }
  ctx.globalAlpha = 1
  sparks.draw(ctx, dt)
  if (ai) {
    disc(ai.point.x, ai.point.y, 17, '#fff7')
    disc(ai.point.x, ai.point.y, 10, '#fff')
  }
  notes = notes.filter((n) => clock - n.time < 0.821)
  for (let n of notes) {
    const f = (clock - n.time) / 0.821
    ctx.globalAlpha = clamp(2 - 2 * f)
    const size = clamp(0.069 * unit, 11, 27)
    const y = clamp(n.y - 40 * f, Math.min(87, 0.55 * h), h - 8)
    text(clamp(n.x, 54, w - 54), y, 'function' === typeof n.text ? n.text() : n.text, n.color, size)
  }
  ctx.globalAlpha = 1
  rush?.beat && drawRush()
  boom && blast()
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pointer = null
    if (human && 'play' === state) {
      pause()
      pausedByPage = !0
    }
  } else {
    pausedByPage && 'pause' === state && resume()
  }
  audio()
})

for (const type of ['contextmenu', 'dragstart', 'selectstart', 'gesturestart']) {
  document.addEventListener(type, (e) => e.preventDefault())
}

window.addEventListener('resize', resize)

new ResizeObserver(resize).observe(main)

$('model').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  useSprites()
})

function localize() {
  refreshNames(catalog)
  document.title = localizedTitle()
  $('topLine').textContent = translate('brandTop')
  $('bottomLine').textContent = translate('brandBottom')
  $('brand').querySelector('small').hidden = 'zh-CN' !== document.documentElement.lang
  for (const [id, key] of [
    ['fx', 'canvas'],
    ['pause', 'pause'],
    ['sound', 'sound'],
  ]) {
    $(id).setAttribute('aria-label', translate(key))
  }
  const panel = document.querySelector('.grid, .instructions')
  const top = panel?.scrollTop
  state && ui()
  top && document.querySelector('.grid, .instructions')?.scrollTo(0, top)
  ready && render(0)
}

refreshNames(catalog)

window.localText.onLocaleChange(localize)

messagesReady.then(localize)

roomSet(0)

resize()

home()

layout()

let previous = performance.now(),
  lastBeat = 0,
  slow = 0,
  loading3D = !1

requestAnimationFrame(function loop(now) {
  requestAnimationFrame(loop)
  const dt = clamp(0.001 * (now - previous), 0, 0.24)
  previous = now
  if (active()) {
    if (ready && !loading3D) {
      loading3D = !0
      sound.prime()
      requestAnimationFrame(enable3D)
    }
    if (ready && !['pause', 'cabinet', 'help', 'end'].includes(state)) {
      clock += dt
      tick(dt)
      !human && (score >= 12 || clock - demoStart >= 15) && start()
      render(dt)
      if (webgl && dt > 0.041 && quality > 1 && ++slow > 24) {
        quality = 1
        webgl.size(w, h, Math.min(1, dpr))
      }
    }
    now - lastBeat > 650 && (lastBeat = now)
  }
})

function loadSheets() {
  if (!sheet.src) {
    sheet.src = 'devices.webp'
    opened.src = 'inside.webp'
  }
}

function useSprites() {
  webgl = null
  $('model').hidden = !0
  loadSheets()
}

!(async function prepare() {
  try {
    await Promise.all([preview.decode(), messagesReady])
  } catch {
    loadSheets()
    try {
      await sheet.decode()
    } catch {
      loading3D = !0
      await enable3D()
      if (!webgl) {
        return
      }
    }
  }
  layout()
  render(0)
  ready = !0
})()

async function enable3D() {
  try {
    const canvas = $('model')
    if (
      !canvas.getContext('webgl2', {
        alpha: !0,
        antialias: !0,
        powerPreference: 'high-performance',
      })
    ) {
      return useSprites()
    }
    const { studio } = await import('./studio.js')
    webgl = studio(canvas)
    webgl.size(w, h, Math.min(dpr, quality))
    render(0)
  } catch (e) {
    console.warn('Using local previews', e.message)
    useSprites()
  }
}
