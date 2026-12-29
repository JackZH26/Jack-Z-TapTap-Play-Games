import { node, panel, receipt, settings } from './terminal.js'

import { store } from './session.js'

import { portAudio } from './sound.js'

import { brand, manifest } from './port42.js'

import {
  goods,
  routes,
  load,
  weight,
  g,
  type,
  fit,
  blocked,
  init,
  step,
  pay,
  clamp,
  wind,
  briefs,
  variants,
  orderKey,
  packing,
  cargoOf,
  quote,
  rate,
  firstDrop,
  stopOptions,
  flightHint,
  trimLabel,
  afterDrop,
  inStop,
  specialty,
  stopAt,
} from './rules.js'

const scene = (function display() {
  const canvas = document.getElementById('world')
  const gl = canvas.getContext('webgl2', {
    alpha: !1,
    antialias: !1,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: !0,
  })
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  const software =
    info &&
    /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    )
  if (gl && !software) {
    return import('./view.js').then((m) => m.view(gl))
  }
  gl && canvas.replaceWith(canvas.cloneNode())
  return import('./layers.js').then((m) =>
    m.view(() => {
      dirty = !0
    }),
  )
})()

brand()

const $ = (id) => document.getElementById(id),
  key = 'liftline.1',
  uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10)

const fresh = (r = 0, week = -1, list = []) => ({
  r,
  week,
  list,
  v: 2,
})

let db = {
  s: fresh(),
  seals: {},
  records: {},
  cash: 0,
  done: 0,
  best: {},
  awards: [],
  mute: !1,
  music: 100,
  effects: 100,
  voice: 100,
  quiet: !1,
  skipTour: !1,
  hideTarget: !1,
}

try {
  const prev = JSON.parse(store?.getItem(key))
  prev?.s && Array.isArray(prev.s.list) && routes[prev.s.r] && Object.assign(db, prev)
} catch {}

delete db.watch

't' in db.s || (db.s.v = 2)

credit(db.s)

let v,
  drag,
  tm,
  frame,
  angleBin,
  prevId,
  s = db.s,
  sel = null,
  paused = !1,
  lastSave = 0,
  dirty = !0,
  active = !1

const flying = () => void 0 !== s.t

function save() {
  db.s = s
  try {
    store?.setItem(key, JSON.stringify(db))
  } catch {
    $('message').textContent = '存储空间不足，进度仅在本页有效'
  }
}

function log() {
  save()
}

let demoInherited = !1

const engine = portAudio()

function apply() {
  document.documentElement.classList.toggle('reduced', db.quiet)
  engine.configure(db)
  db.hideTarget
  mix()
  save()
}

function mix() {
  $('sound').setAttribute('aria-pressed', String(!db.mute))
  engine.mix(s, active && !db.mute && !paused && !document.hidden)
}

function wake() {
  active = !0
  mix()
}

function engage() {
  demoInherited = !1
}

window.addEventListener(
  'pointerdown',
  (e) => {
    active || wake()
    e.target.closest('button:not(.card)') && engine.cue('press')
  },
  {
    capture: !0,
  },
)

window.addEventListener(
  'keydown',
  () => {
    !active && wake()
  },
  {
    capture: !0,
  },
)

$('sound').onclick = () => {
  db.mute = !db.mute
  mix()
  save()
}

function message(str, ms = 2200) {
  ;/超过|无法放置|还需|请装入|先移走/.test(str) && engine.cue('reject')
  clearTimeout(tm)
  $('message').textContent = str
  ms && (tm = setTimeout(() => ($('message').textContent = ''), ms))
}

function modal(title, sub, info, buttons) {
  panel('routes', sub, title, 'Routes', [info], buttons)
}

$('modal').oncancel = (e) => {
  e.preventDefault()
  if (paused) {
    $('modal').close()
    resume()
  } else {
    flying() || $('modal').close()
  }
}

const bonus = () => (s.special ? '特约 · ' : s.week >= 0 ? '周班 · ' : '')

let selectedCell = -1,
  undo = null,
  preview = !1

const reduced = () => db.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches

let opening = 0,
  pan = 0,
  panTime = 0

function frameView(now) {
  opening && (paused || drag) && (opening = now - 1600 * panTime)
  if (opening) {
    const a = (panTime = clamp((now - opening) / 1600, 0, 1))
    pan = 1 - a * a * a * (10 + a * (6 * a - 15))
    if (a >= 1 || flying() || reduced()) {
      opening = 0
      pan = 0
    }
  } else {
    drag || (pan = 0)
  }
  v.draw(s, sel, db.done, now, tour, pan, preview)
  dirty = !1
}

function clearSelection() {
  selectedCell = -1
  undo = null
  preview = !1
  sel = null
  v?.highlight(null)
}

function menu() {
  if (flying()) {
    return pause()
  }
  let w = ((Math.floor((Date.now() - Date.UTC(2026, 11, 14)) / 604800000) % 4) + 4) % 4,
    rr = [0, 3, 4, 5][w]
  modal(
    '四十二号太空港',
    'ORBITAL YARD　/　' + db.cash.toLocaleString() + ' CR',
    node(
      'p',
      '',
      '已接通 ' +
        routes.filter((_, i) => (db.done >> i) & 1).length +
        ' / 6　 ·　' +
        (db.awards.join(' · ') || '等待首次交付'),
      node('br'),
      '换班清空配载。三印记为接通、专长、精确锁闭。',
    ),
    [
      ...routes.map(([name], i) => [
        [
          '0' +
            (i + 1) +
            '　' +
            name +
            ' ' +
            [1, 2, 4].map((bit) => ((db.seals[i] || (db.done >> i) & 1) & bit ? '●' : '·')).join(''),
          node('span', '', briefs[i][2] + '　' + (db.records[i] || '—')),
        ],
        0 === i || (db.done >> (i - 1)) & 1 ? () => reset(i) : null,
        'route',
      ]),
      ...(db.done ? [['特约货单　/　逆风与新报价', contracts]] : []),
      [
        '本周特运　' + routes[rr][0] + ' · ' + ['逆风叠装', '客运回摆', '逆流护苗', '强振双送'][w],
        () => reset(rr, w),
      ],
      ['返回甲板', () => {}, 'prime'],
    ],
  )
}

$('route').onclick = menu

function contracts() {
  modal('特约货单', '42 / CHARTER', node('p', '', '反向风场与独立报价 · 重装原单保留条件'), [
    ...routes.map(([name], i) => [
      ['0' + (i + 1) + '　' + name, node('span', '', variants[i] + '　' + (db.records['x' + i] || '—'))],
      (db.done >> i) & 1
        ? () =>
            reset(i, -1, [], {
              special: !0,
            })
        : null,
      'route',
    ]),
    ['返回班次', menu, 'prime'],
  ])
}

function reset(r, week = -1, list = [], options = {}) {
  demoInherited = !1
  keys.clear()
  acc = 0
  clearSelection()
  s = fresh(
    r,
    week,
    list.map(({ x, y, z, rot, id }) => ({
      x,
      y,
      z,
      rot,
      id,
    })),
  )
  s.special = !!options.special
  s.dropId = options.dropId
  paused = !1
  drag = null
  message('')
  log()
  update()
  mix()
}

function resume() {
  previous = performance.now()
  active = !0
  paused = !1
  s.holding = !1
  log()
  mix()
  message('')
}

function restoreTrip() {
  demoInherited = !1
  clearSelection()
  s = db.s
  paused = !1
  acc = 0
  previous = performance.now()
  if (flying()) {
    s.holding = s.catching = !1
    $('stick').value = 100 * s.target
  }
  message('')
  update()
  flying() && ui()
  mix()
}

function pause() {
  if ($('modal').open || !v || arriving) {
    return
  }
  paused = !0
  s.holding = !1
  s.catching = !1
  keys.clear()
  finish()
  log()
  mix()
  const canRestore = demoInherited && null == db.s.ok && db.s.list.length
  settings(
    db,
    s,
    apply,
    resume,
    () => {
      log()
      reset(s.r, s.week, packing(s), s)
    },
    canRestore ? restoreTrip : null,
  )
}

$('pause').onclick = pause

const chosen = () => s.list.find((p) => p.id === sel)

function update() {
  dirty = !0
  save()
  document.body.classList.toggle('ascending', flying())
  $('dock').hidden = flying()
  $('flight').hidden = !flying()
  $('route').textContent = bonus() + '0' + (s.r + 1) + '　' + routes[s.r][0]
  $('caption').textContent = flying() ? 'ASCENT / 航程' : 'PAYLOAD / 载重'
  $('tag').textContent = flying() ? 'ROLL / 倾角' : 'TRIM / 预计偏载'
  $('tag2').textContent = flying() ? 'HULL / 完好率' : 'CREDITS / 运费'
  $('line').classList.toggle('hasStop', s.r >= 4 && !!s.v)
  $('line').style.setProperty('--stop', (100 * stopAt(s)) / routes[s.r][2] + '%')
  if (flying()) {
    $('inspect').disabled = !0
    $('inspect').setAttribute('aria-pressed', 'false')
    return
  }
  let w = weight(s.list),
    t = load(s.list).bias,
    p = chosen(),
    drop = firstDrop(s)
  drop || (preview = !1)
  $('inspect').disabled = !drop
  $('inspect').setAttribute('aria-pressed', String(preview))
  $('tag').textContent = preview ? 'TRIM / 卸后偏载' : drop ? '点看卸后偏载' : 'TRIM / 预计偏载'
  preview && (t = afterDrop(s, drop.id))
  $('undo').hidden = !undo
  $('drop').hidden = s.r < 4
  $('drop').disabled = stopOptions(s).length < 2
  $('drop').textContent = drop
    ? '首卸 ' +
      (1 === type(drop)
        ? '水罐'
        : stopOptions(s).filter((q) => 0 === type(q)).length > 1
          ? '建材' + (0 === drop.id ? 'Ⅰ' : 'Ⅱ')
          : '建材')
    : 4 === s.r
      ? '需水罐'
      : '水 / 建材'
  $('dock').classList.toggle('relay', s.r >= 4)
  $('metric').textContent = w + ' / 100 t'
  $('line').firstElementChild.style.width = w + '%'
  $('trim').textContent = Math.abs(t) < 0.05 ? '0.0°' : (t > 0 ? '右 ' : '左 ') + Math.abs(t).toFixed(1) + '°'
  $('cash').textContent = s.list.reduce((v, p) => v + quote(s, p.id), 0).toLocaleString() + ' CR'
  $('rotate').disabled = !p || 1 === g(p)[3]
  $('remove').disabled = !p
  $('goal').textContent = '必运 ' + goods[s.r][0] + ' · ≥' + routes[s.r][5] + 't'
  $('tip').textContent = p
    ? g(p)[0] +
      '　' +
      (blocked(s.list, p)
        ? '先移走上层货物'
        : 2 === g(p)[3]
          ? '可转向，拖动可换位'
          : 0 === type(p)
            ? '可在箱上堆叠单格货'
            : '拖动可换位')
    : flightHint(s)
  selectedCell >= 0
    ? ($('tip').textContent = '已选空位 · 点货卡放置')
    : drop
      ? ($('tip').textContent = preview ? '卸后预览 · 点偏载返回' : flightHint(s))
      : p && s.r > 0 && ($('tip').textContent = rate(s, p.id) < 1 ? '配重价 40% · 可换高价货' : flightHint(s))
  let ids = [s.r, ...[0, 1, 2, 3, 4, 5, 6].filter((n) => n !== s.r), 7]
  $('cards').replaceChildren(
    ...ids.map((id) => {
      const [name, kg] = goods[id % 7]
      const image = new Image()
      image.alt = ''
      image.draggable = !1
      image.src = v.photos[id % 7]
      const card = node(
        'button',
        'card',
        node('span', 'unit', node('b', '', manifest[id % 7][0]), name),
        image,
        node('small', '', node('b', '', kg + ' t'), ' ' + quote(s, id)),
      )
      card.dataset.id = id
      card.classList.toggle('low', rate(s, id) < 1)
      card.classList.toggle('offload', drop?.id === id)
      card.classList.toggle(
        'used',
        s.list.some((p) => p.id === id),
      )
      card.classList.toggle('select', id === sel)
      card.classList.toggle('must', id === s.r)
      return card
    }),
  )
}

function remember() {
  undo = {
    list: s.list.slice(),
    dropId: s.dropId,
  }
  selectedCell = -1
  v.highlight(null)
  preview = !1
}

$('undo').onclick = () => {
  if (undo && !flying()) {
    engage()
    s.list = undo.list
    s.dropId = undo.dropId
    clearSelection()
    update()
  }
}

$('inspect').onclick = () => {
  if (!flying() && firstDrop(s)) {
    preview = !preview
    update()
  }
}

$('drop').onclick = () => {
  const possible = stopOptions(s)
  if (flying() || possible.length < 2) {
    return
  }
  const old = firstDrop(s),
    next = possible[(possible.indexOf(old) + 1) % possible.length]
  engage()
  remember()
  s.dropId = next.id
  update()
}

function editCargo(id, replacement) {
  engage()
  remember()
  s.list = s.list.filter((q) => q.id !== id)
  if (replacement) {
    s.list.push(replacement)
    sel = id
    engine.cue('item', g(replacement)[1])
  } else {
    sel = null
    engine.cue('remove')
  }
  s.dropId = firstDrop(s)?.id
  message('')
  update()
}

function place(id, p) {
  if (!p) {
    return message(
      weight(s.list.filter((q) => q.id !== id)) + goods[id % 7][1] > 100
        ? '超过 100 吨，先卸下一件'
        : '此处无法放置，请换个位置',
    )
  }
  editCargo(id, p)
}

function candidate(id, i, rot = 0) {
  const rest = s.list.filter((q) => q.id !== id)
  return i < 0
    ? null
    : fit(rest, {
        id,
        x: i % 4,
        y: Math.floor(i / 4),
        rot,
      })
}

function markCell(x, y) {
  if (v && !flying()) {
    sel = null
    preview = !1
    selectedCell = v.nearest(x, y)
    v.highlight(
      selectedCell < 0
        ? null
        : {
            id: 0,
            x: selectedCell % 4,
            y: Math.floor(selectedCell / 4),
            z: 0,
            rot: 0,
          },
    )
    update()
  }
}

function tapCard(id) {
  if (s.list.some((p) => p.id === id)) {
    selectedCell = -1
    v.highlight(null)
    sel = id
    return update()
  }
  if (selectedCell >= 0) {
    const cell = selectedCell
    return place(
      id,
      candidate(id, cell) ||
        candidate(id, cell, 1) ||
        (cell % 4 ? candidate(id, cell - 1) : null) ||
        (cell > 3 ? candidate(id, cell - 4, 1) : null),
    )
  }
  let options = []
  for (let rot of [0, 1]) {
    for (let i = 0; i < 8; i++) {
      let p = candidate(id, i, rot)
      if (!p) {
        continue
      }
      let a = load([...s.list, p])
      options.push([Math.abs(a.bias) + 0.4 * Math.abs(a.pitch) + 5 * p.z + 0.02 * rot, p])
    }
  }
  place(id, options.sort((a, b) => a[0] - b[0])[0]?.[1])
}

$('cards').onpointerdown = $('world').onpointerdown = function down(e) {
  if (flying() || paused || drag || 0 !== e.button || !v) {
    return
  }
  let card = e.target.closest('.card'),
    id = card ? +card.dataset.id : v.pick(e.clientX, e.clientY)
  if (null == id) {
    return markCell(e.clientX, e.clientY)
  }
  drag = {
    id,
    x: e.clientX,
    y: e.clientY,
    card: !!card,
    ptr: e.pointerId,
  }
}

function targetAt(e) {
  let i = v.nearest(e.clientX, e.clientY),
    old = s.list.find((q) => q.id === drag.id),
    rot = old?.rot || 0
  if (i < 0) {
    return null
  }
  if (2 === goods[drag.id % 7][3]) {
    rot % 2 && i > 3 && (i -= 4)
    rot % 2 || i % 4 !== 3 || i--
  }
  return candidate(drag.id, i, rot)
}

window.addEventListener('pointermove', (e) => {
  if (!drag || drag.ptr !== e.pointerId) {
    return
  }
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) {
    return
  }
  drag.moved = !0
  const f = $('floating')
  if (!f.firstChild) {
    const image = new Image()
    image.src = v.photos[drag.id % 7]
    f.append(image)
  }
  f.style.left = clamp(e.clientX, 36, innerWidth - 36) + 'px'
  f.style.top = (e.clientY < 0.53 * innerHeight ? e.clientY + 82 : e.clientY - 48) + 'px'
  v.highlight(targetAt(e))
  dirty = !0
})

function finish(e) {
  if (!drag || (e && drag.ptr !== e.pointerId)) {
    return
  }
  let d = drag,
    p = e && d.moved ? targetAt(e) : null
  drag = null
  v.highlight(null)
  dirty = !0
  $('floating').replaceChildren()
  if (e && 'pointercancel' !== e.type) {
    if (d.moved) {
      let old = s.list.find((a) => a.id === d.id)
      if (old && blocked(s.list, old)) {
        return message('先移走上层货物')
      }
      place(d.id, p)
    } else {
      tapCard(d.id)
    }
  }
}

window.addEventListener('pointerup', finish)

window.addEventListener('pointercancel', finish)

$('remove').onclick = () => {
  let p = chosen()
  if (!p || blocked(s.list, p)) {
    return message('先移走上层货物')
  }
  editCargo(p.id, null)
}

$('rotate').onclick = () => {
  let p = chosen()
  if (!p) {
    return
  }
  let i = 4 * p.y + p.x,
    r = (p.rot + 1) % 4
  r % 2 && i > 3 && (i -= 4)
  r % 2 || i % 4 !== 3 || i--
  place(p.id, candidate(p.id, i, r) || candidate(p.id, 4 * p.y + p.x, (r + 1) % 4))
}

$('launch').onclick = () => {
  if (!s.list.some((p) => type(p) === s.r)) {
    return message('请装入必运件 · ' + goods[s.r][0])
  }
  if (weight(s.list) < routes[s.r][5]) {
    return message('还需装载 ' + (routes[s.r][5] - weight(s.list)) + ' 吨')
  }
  if (s.r >= 4 && !firstDrop(s)) {
    return message(4 === s.r ? '中转需水罐' : '需水罐或未堆叠的建材箱')
  }
  engage()
  finish()
  clearSelection()
  s = init(s.r, s.list, s.week, s)
  s.alreadyBuilt = !!((db.done >> s.r) & 1)
  acc = 0
  s.attempt = uid()
  sel = null
  angleBin = null
  log(s.list)
  $('stick').value = 0
  update()
  ui()
  mix()
  engine.cue('launch')
  message(
    [
      '往翘起的一侧移动配重',
      '观察蓝色液面 · 回摆前短制动',
      '高轨校准 · 连续 4 秒保持 ±3°',
      '慢移配重 · 保持舒适度 92%',
      '中转卸水 · 护苗到站结算',
      '首卸' + (1 === s.dropId ? '水罐' : '建材') + ' · 末站结算 ±3°',
    ][s.r],
    2700,
  )
}

function trim(n) {
  if (flying() && !paused && null === s.ok) {
    engage()
    s.target = clamp(n, -1, 1)
    $('stick').value = 100 * s.target
  }
}

$('stick').oninput = (e) => trim(e.target.value / 100)

function slide(e) {
  const b = $('stick').getBoundingClientRect()
  trim((2 * (e.clientX - b.left - 27.5)) / (b.width - 55) - 1)
}

$('stick').onpointerdown = (e) => {
  e.preventDefault()
  e.currentTarget.setPointerCapture(e.pointerId)
  slide(e)
}

$('stick').onpointermove = (e) => {
  e.currentTarget.hasPointerCapture(e.pointerId) && slide(e)
}

$('center').onclick = () => trim(0)

$('brake').onpointerdown = (e) => {
  e.target.setPointerCapture(e.pointerId)
  engage()
  s.holding = !0
  log()
}

$('brake').onpointerup = $('brake').onpointercancel = $('brake').onlostpointercapture = () => (s.holding = !1)

$('lock').onclick = () => {
  if (s.clips && s.lock <= 0 && routes[s.r][2] - s.t > 5 && !inStop(s)) {
    engage()
    s.clips--
    s.lock = 4
    engine.cue('clamp')
    log()
  }
}

$('catch').onpointerdown = (e) => {
  if (!$('catch').disabled) {
    e.target.setPointerCapture(e.pointerId)
    engage()
    s.catching = !0
    log()
  }
}

$('catch').onpointerup = $('catch').onpointercancel = $('catch').onlostpointercapture = () => (s.catching = !1)

let keys = new Set()

window.addEventListener('keydown', (e) => {
  if ('Escape' === e.code && e.repeat) {
    e.preventDefault()
  } else if (!$('modal').open) {
    if ('Escape' === e.code) {
      e.preventDefault()
      return arriving || tour ? endShot() : pause()
    }
    if (!arriving && !tour) {
      if (flying()) {
        ;['Space', 'KeyE', 'KeyF', 'KeyS', 'KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(e.code) && engage()
        ;['Space', 'KeyA', 'KeyD', 'KeyS', 'KeyF', 'ArrowLeft', 'ArrowRight'].includes(e.code) &&
          e.preventDefault()
        keys.add(e.code)
        'Space' === e.code && (s.holding = !0)
        'KeyE' !== e.code || $('catch').disabled || (s.catching = !0)
        'KeyF' !== e.code || e.repeat || $('lock').click()
        'KeyS' === e.code && trim(0)
      } else {
        'KeyR' === e.code && $('rotate').click()
        'Delete' === e.code && $('remove').click()
      }
    }
  }
})

window.addEventListener('keyup', (e) => {
  keys.delete(e.code)
  'KeyE' === e.code && (s.catching = !1)
  'Space' === e.code && (s.holding = !1)
})

window.addEventListener('blur', () => {
  keys.clear()
  s.holding = !1
  s.catching = !1
  finish()
})

document.addEventListener('visibilitychange', () => {
  document.hidden && v ? (flying() && null === s.ok ? pause() : save()) : v?.resumeArtwork?.()
  mix()
})

window.addEventListener('pagehide', (e) => {
  save()
  e.persisted
})

window.addEventListener('pageshow', (e) => {
  e.persisted && v?.resumeArtwork?.()
})

window.addEventListener('resize', () => {
  dirty = !0
  v && frameView(performance.now())
})

function ui() {
  let progress = clamp(s.t / routes[s.r][2], 0, 1),
    n = wind(s, 2.4),
    all = cargoOf(s),
    loss = all.reduce((n, p) => n + p.loss, 0) / all.length
  let remaining = routes[s.r][2] - s.t,
    approach = remaining <= 5,
    stopping = inStop(s)
  const phase = progress < 0.12 ? 0 : progress < 0.52 ? 1 : approach ? 3 : 2
  for (let i = 0; i < 4; i++) {
    $('timeline').children[i].className = i === phase ? 'current' : i < phase ? 'complete' : ''
  }
  $('area').textContent = approach
    ? '接驳区 · ≤ ' + (5 === s.r ? 3 : 5) + '°'
    : progress > 0.52
      ? '高轨 · 缆振'
      : progress > 0.32
        ? '平流层'
        : progress > 0.12
          ? '雷暴云带'
          : '发射塔'
  $('forecast').textContent =
    '2.4 秒后 ' + (Math.abs(n) < 0.55 ? '平稳' : (n > 0 ? '右倾 ' : '左倾 ') + Math.abs(n).toFixed(0) + '°')
  $('metric').textContent = (s.ok ? 100 : Math.floor(100 * progress)) + '%'
  $('trim').textContent =
    (s.angle > 0.02 ? '右 ' : s.angle < -0.02 ? '左 ' : '') + Math.abs(s.angle).toFixed(1) + '°'
  $('cash').textContent = (100 - loss).toFixed(1) + '%'
  $('line').firstElementChild.style.width = (s.ok ? 100 : 100 * progress) + '%'
  $('needle').style.left = clamp(50 + 2.5 * s.angle, 0, 100) + '%'
  $('instruction').textContent =
    s.danger > 0.4
      ? '超限！反向配重'
      : Math.abs(s.angle) < 2
        ? '配重稳定'
        : s.angle > 0
          ? '向左移配重'
          : '向右移配重'
  $('damage').textContent =
    s.lock > 0
      ? '固定中 ' + s.lock.toFixed(1) + 's'
      : '主货完好 ' + (100 - s.list.find((p) => type(p) === s.r).loss).toFixed(0) + '%'
  $('brake').textContent = '制动 ' + s.brake.toFixed(1) + 's'
  $('brake').classList.toggle('active', s.holding && s.brake > 0)
  const band = $('level').parentElement
  const a = load(s.list),
    projected =
      a.bias +
      wind(s, 1.1) * a.factor * (s.holding && s.brake > 0 ? 0.45 : 1) +
      s.target * (18 - Math.abs(a.pitch)) +
      (a.water ? s.swing : 0)
  $('prediction').style.left = clamp(50 + 2.5 * projected, 0, 100) + '%'
  $('prediction').hidden = approach || stopping
  if (s.v && 1 === s.r) {
    $('liquid').hidden = !1
    $('liquid').style.transform = 'rotate(' + clamp(5 * s.swing, -22, 22) + 'deg)'
    $('damage').textContent = '回摆 ' + s.swing.toFixed(1) + '°'
  } else {
    $('liquid').hidden = !0
  }
  s.v &&
    2 === s.r &&
    progress >= 0.52 &&
    !approach &&
    ($('damage').textContent =
      s.steadyBest >= 4 ? '稳像合格' : '稳像 ' + Math.min(4, s.steady).toFixed(1) + ' / 4s')
  s.v && 4 === s.r && s.dropped && !approach && ($('area').textContent = '已卸水 · 护苗')
  if (s.v && 3 === s.r) {
    $('damage').textContent = '舒适 ' + Math.floor(s.comfort) + '%'
    n * wind(s) < 0 && Math.abs(n) > 2 && !approach && ($('area').textContent = '反风 · 缓移')
  }
  null != s.dropId &&
    !s.dropped &&
    stopAt(s) - s.t <= 5 &&
    !stopping &&
    ($('forecast').textContent = '即将中转 · 卸' + (1 === s.dropId ? '水罐' : '建材'))
  if (stopping) {
    $('area').textContent = '中转环 · ' + (s.dropped ? '已交件' : '吊运中')
    $('forecast').textContent =
      '卸后' + trimLabel(afterDrop(s, s.dropId)) + ' · ' + weight(s.list.filter((p) => p.id !== s.dropId)) + 't'
    $('instruction').textContent = '预置配重 · ' + (3 - s.stop).toFixed(1) + 's'
    $('damage').textContent = '出站' + (n >= 0 ? '右推' : '左推') + Math.abs(n).toFixed(0) + '°'
  }
  $('brake').disabled = stopping
  band.parentElement.style.setProperty('--band', approach ? (5 === s.r ? '7.5%' : '12.5%') : '12%')
  $('standby').hidden = approach
  $('standby').textContent = remaining < 8 ? '待命 ' + Math.max(0, Math.ceil(remaining - 5)) : '接驳'
  $('catch').hidden = $('catch').disabled = !approach
  $('catch').classList.toggle('prime', approach)
  $('catch').textContent = s.catching ? '接驳 ' + Math.round(100 * s.aligned) + '%' : '按住接驳'
  if (remaining < 9) {
    $('forecast').textContent = approach
      ? '接驳倒计时 ' + Math.max(0, Math.floor(10 * remaining) / 10).toFixed(1) + 's'
      : '即将接驳 · 保持白针居中'
    approach &&
      Math.abs(s.angle) <= (5 === s.r ? 3 : 5) &&
      ($('instruction').textContent = '已对齐，按住接驳 1 秒')
  }
  $('lock').textContent = '夹紧 × ' + s.clips
  $('lock').disabled = !s.clips || s.lock > 0 || stopping || approach
}

function credit(job) {
  if (!0 !== job.ok || job.paid) {
    return
  }
  const p = pay(job),
    record = orderKey(job),
    before = db.done
  job.firstVisit = job.week < 0 && !job.special && !((before >> job.r) & 1)
  if (job.v) {
    db.records[record] = Math.max(p, db.records[record] || 0)
    job.marks = 1 | (specialty(job) ? 2 : 0) | (job.fine >= 0.75 ? 4 : 0)
    db.seals[record] = (db.seals[record] || 0) | job.marks
  }
  db.cash += p
  job.week < 0 && !job.special && (db.done |= 1 << job.r)
  db.best[record] = Math.max(p, db.best[record] || 0)
  for (let [title, test] of [
    ['首航', !0],
    ['满载', 100 === weight(cargoOf(job))],
    ['无损', cargoOf(job).every((a) => a.loss < 0.1)],
    ['建港', 63 === db.done],
  ]) {
    test && !db.awards.includes(title) && db.awards.push(title)
  }
  job.completedPort = 63 !== before && 63 === db.done
  job.paid = !0
}

function settle() {
  let id = s.attempt
  mix()
  s.ok || engine.cue('fail')
  function retry() {
    prevId = id
    reset(s.r, s.week, packing(s), s)
    log()
  }
  let r = s.r,
    final = s.completedPort
  let next = s.week >= 0 ? 0 : s.special ? r : (r + 1) % 6
  let title = s.ok
    ? s.special
      ? '特约 · ' + variants[r]
      : s.week >= 0
        ? '周班交付'
        : final
          ? '四十二号太空港竣工'
          : routes[r][0] + (s.firstVisit ? '已接通' : '交付完成')
    : '运输中止'
  receipt(
    s,
    db,
    title,
    s.ok
      ? [
          ['下一班　' + routes[next][0], () => reset(next), 'prime'],
          ['环绕观景', () => showPort(!0)],
          [
            '回看交付',
            () => {
              showPort(!1)
              engine.cue('replay')
            },
          ],
          ['重装原单', retry],
        ]
      : [
          ['重装原单', retry, 'prime'],
          ['清空甲板', () => reset(r, s.week, [], s)],
        ],
  )
}

let orbitDrag,
  arriving = 0,
  previous = 0,
  acc = 0,
  tour = null

let duration = 5800

function showPort(orbit, now = performance.now()) {
  keys.clear()
  s.holding = s.catching = !1
  skipPressed = !1
  tour = orbit
    ? {
        yaw: 0,
        tilt: 0,
        zoom: 1,
      }
    : null
  duration = !1 !== s.firstVisit || s.arrival ? 5800 : 2400
  arriving = orbit ? 0 : now
  s.fastShot = !1
  s.arrival = orbit ? 1 : 0
  reduced() && (duration = 1400)
  document.querySelector('header').hidden = !0
  $('flight').hidden = !0
  $('sequence').hidden = !1
  $('orbitTools').hidden = !orbit
  $('skip').textContent = orbit ? '返回' : '跳过'
  $('chapter').textContent = orbit ? 'PORT 42　/　ORBIT' : 'PORT 42　/　TRANSFER'
  $('location').textContent = orbit ? (v.flat ? '拖动查看' : '拖动环视') : '接驳锁闭 · 转运中'
  dirty = !0
  message('')
  mix()
}

function endShot() {
  if (tour || arriving) {
    arriving && s.arrival < 1 && engine.cue('skip')
    orbitDrag = null
    tour = null
    arriving = 0
    s.arrival = 1
    dirty = !0
    document.querySelector('header').hidden = !1
    $('sequence').hidden = !0
    settle()
  }
}

let skipPressed = !1

$('skip').onpointerdown = () => (skipPressed = !0)

$('skip').onpointercancel = () => (skipPressed = !1)

$('skip').onclick = (e) => {
  ;(skipPressed || 0 === e.detail) && endShot()
  skipPressed = !1
}

function zoom(factor) {
  if (tour) {
    tour.zoom = clamp(tour.zoom * factor, 0.34, 1.25)
    dirty = !0
  }
}

$('near').onclick = () => zoom(0.8)

$('far').onclick = () => zoom(1.25)

$('world').addEventListener('wheel', (e) => {
  tour && zoom(Math.exp(0.001 * e.deltaY))
})

$('world').addEventListener('pointerdown', (e) => {
  if (tour) {
    e.currentTarget.setPointerCapture(e.pointerId)
    orbitDrag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      angle: tour.yaw,
      pitch: tour.tilt,
    }
  }
})

$('world').addEventListener('pointermove', (e) => {
  if (tour && orbitDrag?.id === e.pointerId) {
    tour.yaw = orbitDrag.angle + (5 * (orbitDrag.x - e.clientX)) / innerWidth
    tour.tilt = clamp(orbitDrag.pitch + (2.4 * (e.clientY - orbitDrag.y)) / innerHeight, -0.48, 0.77)
    dirty = !0
  }
})

$('world').onlostpointercapture = () => (orbitDrag = null)

function tick(now) {
  let dt = Math.min(0.2, (now - previous) / 1000)
  previous = now
  if (document.hidden) {
    frame = requestAnimationFrame(tick)
  } else {
    if (arriving) {
      const last = s.arrival
      s.arrival = clamp((now - arriving) / duration, 0, 1)
      last < 0.54 && s.arrival >= 0.54 && ($('location').textContent = routes[s.r][0] + ' · 交付完成')
      if (last < 0.78 && s.arrival >= 0.78) {
        $('chapter').textContent = 'ORBITAL YARD　/　42'
        $('location').textContent = '四十二号太空港'
      }
      dirty = !0
      s.arrival >= 1 && endShot()
    }
    if (flying() && null === s.ok && !paused) {
      let sign =
        Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'))
      sign && trim(s.target + sign * dt * 1.17)
      acc += dt
      const wasStop = inStop(s),
        wasDropped = s.dropped
      while (acc >= 1 / 60) {
        step(s, 1 / 60)
        acc -= 1 / 60
      }
      if (wasStop !== inStop(s) || s.dropped !== wasDropped) {
        engine.cue(s.dropped !== wasDropped ? 'remove' : inStop(s) ? 'clamp' : 'press')
        s.holding = !1
        keys.delete('Space')
        save()
      }
      dirty = !0
      ui()
      if (now - lastSave > 520) {
        lastSave = now
        mix()
        let bin = Math.round(4 * s.target)
        if (bin !== angleBin) {
          log((s.target, s.angle))
          angleBin = bin
        } else {
          save()
        }
      }
      if (null !== s.ok && !demoInherited) {
        credit(s)
        save()
      }
      if (s.ok) {
        showPort(!1, now)
        engine.cue('dock')
        if (db.skipTour) {
          s.fastShot = !0
          endShot()
        }
      } else {
        !1 === s.ok && settle()
      }
    }
    paused || engine.update(s)
    ;(dirty || opening || (pan && !drag)) && frameView(now)
    frame = requestAnimationFrame(tick)
  }
}

const boot = $('boot')

function reveal() {
  boot.classList.add('live')
  setTimeout(() => boot.remove(), 190)
}

scene
  .then((result) => {
    v = result
    apply()
    log()
    update()
    if (flying()) {
      $('stick').value = 100 * clamp(s.target, -1, 1)
      ui()
      if (null !== s.ok) {
        if (s.ok) {
          s.arrival = 1
          $('flight').hidden = !0
        }
        settle()
      } else {
        pause()
      }
    }
    previous = performance.now()
    flying() || reduced() || (opening = previous)
    tick(previous)
    const wait =
      db.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : Math.max(0, 540 - performance.now())
    wait ? setTimeout(reveal, wait) : reveal()
  })
  .catch((e) => {
    console.error(e)
    boot.textContent = '无法连接锚港 · ' + e.message
  })
