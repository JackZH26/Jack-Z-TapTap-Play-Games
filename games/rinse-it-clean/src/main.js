import * as T from 'three'

import { cars } from './cars'

import { model } from './model'

import { system } from './wash'

import { cabinView } from './cabin'

const interior = cabinView()

import { screen, renderer, scene, camera, effects, draw, size, locationFor } from './view'

import * as sound from './audio'

const $ = (id) => document.getElementById(id),
  el = (s) => document.querySelector(s),
  V = T.Vector3,
  ray = new T.Raycaster()

new V()

ray.firstHitOnly = !0

let orbitOnly = !1

let ai = !1,
  run = !0,
  attempt = 0,
  seq = 0,
  store = {},
  data = {},
  mute = !1,
  lang = 'zh',
  ready = !1

try {
  store = localStorage
  data = JSON.parse(store.wash50 || '{}')
} catch {}

Array.isArray(data.done) || (data.done = [])

const requested = new URLSearchParams(location.search).get('lang')

lang = requested ? (requested.startsWith('zh') ? 'zh' : 'en') : data.lang || 'zh'

mute = !!data.mute

sound.mute(mute)

const tr = (a, b) => (lang === 'en' ? b : a),
  name = (c) => tr(c.name, c.en),
  site = (c) =>
    tr(
      ['庭院', '路边', '车库', '修理厂', '林场'][c.site],
      ['Yard', 'Street', 'Garage', 'Workshop', 'Woods'][c.site],
    )

let car,
  mesh,
  sys,
  pointer,
  prev,
  angle = 0.12,
  pitch = 0.29,
  near = !1,
  aim = {
    x: 0.48,
    y: 0.49,
  },
  soap = !1,
  shoot = !1,
  done = !1,
  progress = 0,
  left = [],
  panel = '',
  tips = 0,
  flash = 0,
  demoTime = 0,
  demoOver = !1,
  elapsed = 0,
  dirty = !1,
  held = new Set(),
  quality = Math.min(1.75, devicePixelRatio),
  autoAim = null,
  mark = 0,
  stroke = 0,
  swaps = 0

let restartFrom = null,
  assisted = !1,
  usedFoam = !1,
  usedWater = !1,
  expo = 0

let pivot = new V(),
  slide = null,
  playTime = 0,
  still = 0,
  priorPct = 0

function start() {
  if (!(ai || done || attempt) && run) {
    attempt = ++seq
    restartFrom = null
  }
}

function end(action) {
  if (attempt) {
    restartFrom = action === 'restart' ? attempt : null
    attempt = 0
  }
}

function save() {
  if (!ai && sys) {
    data.resume = done
      ? {
          id: (car.id % 51) + 1,
        }
      : {
          id: car.id,
          field: sys.pack(),
          assisted,
          usedFoam,
          usedWater,
          angle,
          pitch,
          near,
          soap,
          playTime,
          swaps,
          stroke,
        }
    data.mute = mute
    data.lang = lang
    try {
      store.wash50 = JSON.stringify(data)
      dirty = !1
    } catch {}
  }
}

function hint(t, time = 3) {
  $('hint').textContent = t
  $('hint').hidden = !t
  tips = time
}

function refresh() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
  document.title = tr('不冲干净不舒服', 'Rinse It Clean')
  $('garage').ariaLabel = tr('车库，选择车辆', 'Garage, select a car')
  $('title').textContent = tr('不冲干净不舒服', 'Rinse It Clean')
  $('level').textContent = String(car.id).padStart(2, '0') + ' / 51    ' + site(car) + ' · ' + name(car)
  el('#foam span').textContent = tr('泡沫', 'Foam')
  el('#water span').textContent = tr('水枪', 'Rinse')
  $('foam').classList.toggle('on', soap)
  $('water').classList.toggle('on', !soap)
  $('tools').classList.toggle('foamy', soap)
  $('guns').ariaLabel = tr('切换喷枪', 'Select tool')
  $('stick').ariaLabel = soap
    ? tr('按住喷泡沫，推杆瞄准', 'Hold for foam and steer')
    : tr('按住喷水，推杆瞄准', 'Hold to rinse and steer')
  for (const [k, active] of [
    ['foam', soap],
    ['water', !soap],
    ['orbit', orbitOnly],
    ['zoom', near],
  ]) {
    $(k).setAttribute('aria-pressed', String(active))
  }
  $('zoom').classList.toggle('on', near)
  $('orbit').ariaLabel = tr('自由旋转', 'Orbit')
  $('orbit').classList.toggle('on', orbitOnly)
  $('pause').ariaLabel = tr('暂停', 'Pause')
  $('zoom').ariaLabel = tr('切换远近', 'Zoom')
  $('locate').textContent = tr('找残泥', 'Find dirt')
  $('pct').textContent = progress + '%'
  $('fill').style.width = progress + '%'
  $('tools').hidden = $('ret').hidden = done
  $('result').hidden = !done
  $('ret').classList.toggle('demo', ai)
}

function stop() {
  centerStick()
  $('ret').classList.remove('firing')
  shoot = !1
  pointer = null
  flash = 0
  held.clear()
  prev = null
  sound.audio(!1, soap, -1, 0.5, !1)
}

function load(id, res) {
  redraw = !0
  foamNote = !1
  stop()
  close()
  done = !1
  orbitOnly = !1
  if (mesh) {
    scene.remove(mesh)
    mesh.geometry.dispose()
    sys.dispose()
  }
  car = cars[id - 1] || cars[0]
  sys = system(car)
  mesh = model(car, sys.material)
  scene.add(mesh)
  sys.measure(mesh)
  interior.setup(car)
  sys.uni.cabin.value = interior.texture
  locationFor(car)
  assisted = res?.assisted || !1
  usedFoam = res?.usedFoam || !1
  usedWater = res?.usedWater || !1
  expo = 0
  angle = res?.angle ?? (id === 1 ? 1.325 : 0.594)
  pitch = res?.pitch ?? (id === 1 ? 0.107 : 0.163)
  near = res?.near ?? !1
  orbitOnly = !1
  soap = !!res?.soap
  sys.restore(res?.field)
  aim = {
    x: 0.5,
    y: frame.center + 0.016,
  }
  playTime = res?.playTime || 0
  swaps = res?.swaps || 0
  stroke = res?.stroke || 0
  progress = 0
  left = sys.remaining()
  elapsed = 0
  still = 0
  priorPct = 0
  demoTime = 0
  demoOver = !1
  slide = null
  autoAim = null
  check(!1)
  refresh()
  relayout()
  frameCam()
  hint(
    ai
      ? ''
      : car.id > 2
        ? tr('深色油泥先喷泡沫，再用清水冲', 'Soak dark stains with foam before rinsing')
        : tr('按住摇杆喷射，推动瞄准', 'Hold stick to spray. Push to aim.'),
    4,
  )
  dirty = !1
}

function frameCam() {
  const ar = Math.max(1, innerWidth) / Math.max(1, innerHeight),
    h = car.Y,
    L = car.L / 2,
    W = car.W / 2
  const cs = Math.abs(Math.cos(angle)),
    sn = Math.abs(Math.sin(angle))
  const dir = new V(Math.sin(angle) * Math.cos(pitch), Math.sin(pitch), Math.cos(angle) * Math.cos(pitch))
  const span = W * cs + L * sn,
    deep = L * cs + W * sn
  let dist = Math.max(
    span / (0.49 * Math.min(ar, 1.8)) + deep * 0.71,
    (h * 0.54 + deep * Math.sin(pitch)) / 0.377 + deep * 0.55,
  )
  ar < 0.8 && (dist = Math.max(dist, deep + W / (ar * 0.475)))
  pivot.set(0, h * 0.49, 0)
  const wide = ar < 0.78 ? 47 : ar < 1.6 ? 42 : 39
  camera.fov = near ? wide * 0.66 : wide
  const gain = 0.531709 / Math.tan((wide * Math.PI) / 360)
  dist = dist * gain - deep * 0.461 * (gain - 1)
  if (!done && !$('hud').hidden) {
    // Fit the lowest projected corner of the rocker panel above the HUD.
    // Allow close-ups to crop the wheels, but keep the door in view on short phones.
    const cos = Math.cos(pitch),
      sin = Math.sin(pitch)
    const depth = deep * 0.935
    const available = Math.max(0.045, 2 * (frame.floor - frame.center - 0.015) * Math.tan((wide * Math.PI) / 360))
    const low = ((h * 0.49 - 0.035) * cos + depth * Math.max(0.0, sin)) / available + depth * cos - 0.49 * h * sin
    const scale = Math.max(dist, low)
    dist = near ? Math.max(dist, scale * 0.91) : scale
  }
  camera.position.copy(pivot).addScaledVector(dir, dist)
  camera.position.y = Math.max(0.295, camera.position.y)
  camera.lookAt(pivot)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  if (autoAim) {
    const v = autoAim.clone().project(camera)
    aim.x = (1 + v.x) / 2
    aim.y = (1 - v.y) / 2
  }
}

function hit(x = aim.x, y = aim.y) {
  ray.setFromCamera(
    {
      x: x * 2 - 1,
      y: 1 - y * 2,
    },
    camera,
  )
  return ray.intersectObject(mesh, !1)[0]
}

function check(win = !0) {
  left = sys.remaining()
  const ratio = left.length / sys.samples.length
  progress = Math.min(99, Math.ceil(103.4 * (1 - ratio)))
  if (win && ratio < 0.044 && sys.samples.length && !ai && !soap) {
    finish()
  } else {
    if (!ai && win) {
      if (soap && !foamNote && progress < priorPct) {
        hint(tr('泡沫也要冲净，换水枪收尾', 'Rinse the foam off to restore progress'), 2.9)
        foamNote = !0
      } else {
        progress === 99 &&
          priorPct < 99 &&
          left.length &&
          hint(tr('还差一点，点进度条找残泥', 'Almost clean. Tap progress to find the last spot.'), 3.2)
      }
    }
    if (progress !== priorPct) {
      priorPct = progress
      still = 0
    }
    $('pct').textContent = progress + '%'
    $('fill').style.width = progress + '%'
  }
}

function find() {
  if (done) {
    return
  }
  stop()
  start()
  let q = left[0]
  if (!q) {
    return
  }
  const from = angle,
    elev = pitch
  near = !1
  refresh()
  const candidates = left
    .map((s) => {
      let score = 0
      for (let j = 0; j < left.length; j += 7) {
        s.p.distanceToSquared(left[j].p) < 0.148 && score++
      }
      return {
        s,
        score,
      }
    })
    .sort((a, b) => b.score - a.score)
  // A roof lip can hide the panel from a nominal side view. Verify the line of sight.
  let choice = null
  for (const { s } of candidates) {
    for (const [offset, lift] of [
      [0, 0],
      [0.39, 0.24],
      [-0.39, 0.24],
      [0, 0.45],
      [0.75, 0.11],
      [-0.75, 0.11],
    ]) {
      angle = s.d.y ? offset : Math.atan2(s.d.x, s.d.z) + offset
      pitch = s.d.y ? 1.47 - lift : lift + 0.024
      autoAim = s.p
      frameCam()
      const target = hit()
      if (
        target &&
        target.point.distanceToSquared(s.p) < 0.032 &&
        aim.x > 0.012 &&
        aim.x < 0.988 &&
        aim.y > 0.03 &&
        aim.y < 0.966
      ) {
        choice = {
          a: from + Math.atan2(Math.sin(angle - from), Math.cos(angle - from)),
          p: pitch,
          target: s.p,
        }
        q = s
        break
      }
    }
    if (choice) {
      break
    }
  }
  angle = from
  pitch = elev
  autoAim = null
  slide = choice
  frameCam()
  hint(
    q.oil ? tr('顽渍建议先喷泡沫', 'Soften this patch with foam') : tr('对准白圈冲洗', 'Rinse inside the ring'),
    2.5,
  )
  assisted = !0
}

function finish() {
  progress = 100
  done = !0
  stop()
  end('win')
  hint('')
  sys.uni.showcase.value = 1
  data.done.includes(car.id) || data.done.push(car.id)
  data.medals ||= {}
  let badges = data.medals[car.id] || 0
  data.medals[car.id] = badges | (assisted ? 0 : 1) | (usedWater && usedFoam ? 2 : 0) | (stroke <= 24 ? 4 : 0)
  near = !1
  autoAim = null
  slide = null
  expo = 1
  data.last = car.id
  data.best ||= {}
  data.best[car.id] = Math.min(data.best[car.id] || 1e6, stroke)
  save()
  sound.tick(920, 0.09, 0.4)
  result()
  refresh()
  relayout()
}

function result() {
  let stamps = [
    !assisted && tr('独立寻污', 'No hints'),
    usedWater && usedFoam && tr('双枪', 'Both tools'),
    stroke <= 24 && tr('少次喷洗', 'Few sprays'),
  ].filter(Boolean)
  $('result').innerHTML =
    '<div class="badges">' +
    (stamps.length ? stamps.join('  ·  ') : tr('下次试试不点找残泥', 'Try without hints next time')) +
    '</div><h2>' +
    tr('焕然一新', 'Spotless') +
    '　' +
    data.done.length +
    ' / 51</h2><button id="compare">' +
    tr('按住看原车', 'Before') +
    '</button> <button id="again">' +
    tr('再洗一次', 'Retry') +
    '</button> <button class="primary" id="next">' +
    (car.id === cars.length ? tr('回车库', 'Garage') : tr('下一辆', 'Next')) +
    '</button>'
  $('compare').onpointerdown = (e) => {
    expo = 0
    e.target.setPointerCapture(e.pointerId)
    sys.uni.showcase.value = -1
  }
  $('compare').onlostpointercapture = () => (sys.uni.showcase.value = 1)
  $('again').onclick = () => load(car.id)
  $('next').onclick = () => (car.id === cars.length ? menu('list') : load(car.id + 1))
}

function close() {
  $('hud').inert = !1
  panel = ''
  $('sheet').hidden = !0
  $('sheet').querySelector('article').innerHTML = ''
  sound.mute(mute)
}

function menu(kind) {
  stop()
  sound.silence()
  $('hud').inert = !0
  panel = kind
  $('sheet').hidden = !1
  let a = el('article')
  a.classList.toggle('collection', kind === 'list')
  const opt = (id, label, cls = '') => '<button class="' + cls + '" id="' + id + '">' + label + '</button>'
  if (kind === 'list') {
    let week = Math.floor((Date.now() + 2592e5) / 604800000) % 4,
      selected = cars.filter((c) => (c.id - 1) % 4 === week)
    const make = (c) => c.name.split(' ')[0],
      label = (c) => (lang === 'en' ? (c.id === 23 ? 'MG' : c.en.split(' ')[0]) : make(c))
    const brands = [...new Map(cars.map((c) => [make(c), label(c)])).entries()].sort((a, b) =>
      a[1].localeCompare(b[1], lang === 'en' ? 'en' : 'zh-CN'),
    )
    const weekScore = selected.filter((c) => data.done.includes(c.id)).length + ' / ' + selected.length
    const options = [
      ['all', tr('所有品牌', 'All brands') + ' · 51'],
      ['weekly', tr('本周精选', 'Weekly') + ' · ' + weekScore],
    ]
    data.done.length < cars.length &&
      options.push(['todo', tr('未洗净', 'To wash') + ' · ' + (cars.length - data.done.length)])
    for (const [key, brand] of brands) {
      options.push([key, brand + ' · ' + cars.filter((c) => make(c) === key).length])
    }
    a.innerHTML =
      '<div class="filters">' +
      opt('back', tr('返回', 'Back')) +
      '<select id="brand" aria-label="' +
      tr('筛选车辆', 'Filter cars') +
      '">' +
      options.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') +
      '</select></div><h2>' +
      tr('车库', 'Garage') +
      '<small>' +
      data.done.length +
      ' / 51 ' +
      tr('已洗净', 'clean') +
      '</small></h2><p>' +
      tr(
        '换车会重置当前进度。集章目标为独立寻污、双枪洗净、24 次内喷完。',
        'Switching resets this wash. Earn seals for no hints, both tools or at most 24 sprays.',
      ) +
      '</p><div id="list">' +
      cars
        .map((c, i) => {
          const clean = data.done.includes(c.id),
            medals = (data.medals?.[c.id] || 0).toString(2).split('1').length - 1
          const tag = clean
            ? tr('已洗净', 'Clean') + ' ' + medals + '/3'
            : selected.includes(c)
              ? tr('本周', 'Weekly')
              : ''
          return (
            '<button data-id="' +
            c.id +
            '"' +
            (c.id === car.id ? ' aria-current="true"' : '') +
            '><i aria-hidden="true" style="background-position:' +
            (i % 6) * 20 +
            '% ' +
            Math.floor(i / 6) * 12.5 +
            '%"></i><span>' +
            name(c) +
            '<small>' +
            String(c.id).padStart(2, '0') +
            ' · ' +
            site(c) +
            (tag ? ' · <b>' + tag + '</b>' : '') +
            '</small></span></button>'
          )
        })
        .join('') +
      '</div>'
    $('brand').onchange = (e) => {
      let val = e.target.value
      el('#list')
        .querySelectorAll('button')
        .forEach((item, i) => {
          const c = cars[i]
          item.hidden = !(
            val === 'all' ||
            (val === 'weekly' && selected.includes(c)) ||
            (val === 'todo' && !data.done.includes(c.id)) ||
            val === make(c)
          )
        })
      a.scrollTop = 0
    }
    el('#list').onclick = (e) => {
      const id = Number(e.target.closest('button')?.dataset.id)
      if (id) {
        if (id === car.id && !done) {
          close()
          return
        }
        end('exit')
        restartFrom = null
        load(id)
        save()
      }
    }
  } else if (kind === 'confirm') {
    a.innerHTML =
      '<h2>' +
      tr('重新清洗这辆车？', 'Restart this wash?') +
      '</h2><p>' +
      tr('当前车身会恢复全部泥污。', 'All dirt will return.') +
      '</p>' +
      opt('back', tr('继续', 'Resume')) +
      opt('sure', tr('重洗', 'Restart'))
    $('sure').onclick = () => {
      end('restart')
      load(car.id)
      save()
    }
  } else {
    a.innerHTML =
      '<h2>' +
      name(car) +
      '</h2><p>' +
      tr(car.dirt + '。' + car.tip + '。', 'Try foam on stubborn stains first.') +
      '</p><p>' +
      tr(
        '点泡沫或水枪只换枪。按住摇杆喷射，轻推细洗，推到底快扫，松手停喷。也可直接按住车身冲洗。拖空地绕车，点进度条找残泥。键盘方向键瞄准，空格喷水，Q / E 绕车，W / S 调高度，F 切枪。',
        'Tap Foam or Rinse to switch. Hold the stick to spray. Push gently for detail or fully to sweep. Release to stop. You can also wash by dragging on the car. Drag outside to orbit. Tap progress to find dirt. Arrows aim, Space sprays, Q/E orbit, W/S tilt, F switches.',
      ) +
      '</p><div class="actions">' +
      opt('back', tr('继续', 'Resume'), 'primary') +
      opt('select', tr('选车', 'Garage')) +
      opt('reset', tr('重洗', 'Restart')) +
      opt('sound', mute ? tr('打开声音', 'Sound on') : tr('关闭声音', 'Sound off')) +
      opt('language', tr('English', '简体中文')) +
      '</div>'
    $('select').onclick = () => menu('list')
    $('reset').onclick = () => menu('confirm')
    $('sound').onclick = () => {
      mute = !mute
      sound.mute(mute)
      mute || sound.unlock()
      save()
      menu('menu')
    }
    $('language').onclick = () => {
      hint('')
      lang = lang === 'zh' ? 'en' : 'zh'
      refresh()
      done && result()
      save()
      menu('menu')
    }
  }
  $('back').onclick = () => {
    close()
  }
  a.scrollTop = 0
  $('back').focus()
}

function zoom() {
  expo = 0
  near = !near
  autoAim = null
  slide = null
  refresh()
  frameCam()
}

$('orbit').onclick = () => {
  if (!pointer && !ai && run) {
    orbitOnly = !orbitOnly
    refresh()
    hint(
      orbitOnly
        ? tr('自由旋转 · 再点一次恢复喷射', 'Orbit mode · Tap again to wash')
        : tr('按住摇杆或车身喷射', 'Hold the stick or car to spray'),
    )
  }
}

$('pause').onclick = () => {
  save()
  menu('menu')
}

$('zoom').onclick = () => {
  pointer || !run || ai || zoom()
}

$('meter').onclick = () => {
  pointer || !run || ai || find()
}

$('garage').onclick = () => menu('list')

function choose(v) {
  if (v !== soap && !pointer && !shoot) {
    start()
    swaps++
    soap = v
    refresh()
    dirty = !0
    sound.tick(621)
  }
}

function fire() {
  $('ret').classList.add('firing')
  flash = 0
  start()
  if (slide) {
    angle = slide.a
    pitch = slide.p
    autoAim = slide.target
    slide = null
    frameCam()
  }
  shoot = !0
  stroke++
  prev = null
  hint('')
  sound.unlock()
}

const clamp = (a, x, y) => Math.max(x, Math.min(y, a))

function orbit(dx, dy) {
  expo = 0
  slide = null
  autoAim = null
  angle -= dx * 5.5
  pitch = clamp(pitch + dy * 3.2, -0.08, 1.48)
  frameCam()
}

// A single, spring-centred stick owns the trigger. The segmented control only selects a fluid.
const trigger = $('stick'),
  knob = el('#stick .knob'),
  tools = $('tools'),
  pad = {
    x: 0,
    y: 0,
  }

function centerStick() {
  pad.x = pad.y = 0
  tools.classList.remove('spraying')
  knob.style.transform = ''
}

function moveStick(e) {
  const { cx, cy, travel } = pointer
  const x = e.clientX - cx,
    y = e.clientY - cy,
    r = Math.hypot(x, y)
  const t = Math.min(r / travel, 1),
    len = Math.max(r, 0.001)
  const velocity = Math.pow(Math.max(0, t - 0.135) / 0.865, 1.62)
  pad.x = (x / len) * velocity
  pad.y = (y / len) * velocity
  knob.style.transform = 'translate(' + (x / len) * t * travel + 'px,' + (y / len) * t * travel + 'px)'
}

function stickTick(dt) {
  if (!pad.x && !pad.y) {
    return
  }
  slide = null
  autoAim = null
  const rate = Math.max(254, Math.min(innerWidth * 0.84, innerHeight * 1.19))
  const x = aim.x + (dt * rate * pad.x) / innerWidth,
    y = aim.y + (dt * rate * pad.y) / innerHeight
  aim.x = clamp(x, 0.018, 0.982)
  aim.y = clamp(y, 0.035, frame.floor - 0.01)
  // Only pan when deliberately pushing past an edge. Holding straight down just washes.
  ;((x < 0.018 && pad.x < -0.42) || (x > 0.982 && pad.x > 0.42)) && orbit(-pad.x * dt * 0.281, 0)
}

function down(e, kind) {
  if (panel || ai || !run || pointer || e.button > 0 || e.isPrimary === !1 || held.has('Space')) {
    return
  }
  const x = e.clientX / innerWidth,
    y = e.clientY / innerHeight
  flash > 0 && stop()
  kind || (kind = orbitOnly || done || !hit(x, y) || e.shiftKey ? 'turn' : 'direct')
  pointer = {
    id: e.pointerId,
    x,
    y,
    kind,
    time: performance.now(),
  }
  e.currentTarget.setPointerCapture(e.pointerId)
  if (!done && kind !== 'turn') {
    orbitOnly = !1
    $('orbit').classList.remove('on')
    $('orbit').setAttribute('aria-pressed', 'false')
    if (kind === 'direct') {
      aim = {
        x,
        y,
      }
      slide = null
      autoAim = null
    } else {
      const r = trigger.getBoundingClientRect()
      pointer.cx = r.x + r.width / 2
      pointer.cy = r.y + r.height / 2
      pointer.travel = r.width * 0.229
      // Contact within the thumb cap starts at rest, even for an off-centre touch.
      const offset = Math.hypot(e.clientX - pointer.cx, e.clientY - pointer.cy)
      if (offset < r.width * 0.22) {
        pointer.cx = e.clientX
        pointer.cy = e.clientY
      }
      moveStick(e)
      tools.classList.add('spraying')
    }
    fire()
  }
}

screen.onpointerdown = (e) => down(e)

trigger.onpointerdown = (e) => {
  trigger.blur()
  e.preventDefault()
  down(e, 'stick')
}

trigger.onclick = (e) => {
  if (e.detail === 0 && !ai && run && !pointer && !panel && !done && !shoot) {
    fire()
    flash = 0.15
  }
}

for (const k of ['foam', 'water']) {
  $(k).onclick = (e) => {
    e.detail !== 0 && $(k).blur()
    done || panel || pointer || shoot || !run || ai || choose(k === 'foam')
  }
}

window.addEventListener('pointermove', (e) => {
  if (!pointer || e.pointerId !== pointer.id) {
    return
  }
  const x = e.clientX / innerWidth,
    y = e.clientY / innerHeight,
    dx = x - pointer.x,
    dy = y - pointer.y
  pointer.x = x
  pointer.y = y
  pointer.kind === 'turn'
    ? orbit(dx, dy)
    : pointer.kind === 'direct'
      ? (aim = {
          x,
          y,
        })
      : moveStick(e)
})

function release(e) {
  if (e.pointerId === pointer?.id) {
    if (pointer.kind === 'direct' && shoot && performance.now() - pointer.time < 145) {
      flash = 0.137
      pointer = null
    } else {
      stop()
      dirty && save()
    }
  }
}

for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  window.addEventListener(k, (e) => (k === 'pointerup' ? release(e) : e.pointerId === pointer?.id && stop()))
}

window.oncontextmenu = (e) => e.preventDefault()

window.addEventListener('keydown', (e) => {
  if (ai || !run) {
    return
  }
  let k = e.code || e.key
  if (panel) {
    if (k === 'Tab') {
      const all = [...el('article').querySelectorAll('button:not([hidden]),select')]
      e.preventDefault()
      all[(all.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus()
      return
    }
    if (document.activeElement?.tagName === 'SELECT' && k !== 'Escape') {
      return
    }
    let buttons = [...el('article').querySelectorAll('button:not([hidden])')],
      i = buttons.indexOf(document.activeElement)
    if (k === 'Escape' || k === 'KeyP') {
      close()
    } else if (k.startsWith('Arrow')) {
      e.preventDefault()
      buttons[(i + (k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 1) + buttons.length) % buttons.length].focus()
    } else if (['Enter', 'Space'].includes(k)) {
      e.preventDefault()
      e.repeat || document.activeElement.click()
    }
    return
  }
  if (
    k !== 'Tab' &&
    (!['Space', 'Enter'].includes(k) ||
      !document.activeElement.matches('button:focus-visible') ||
      document.activeElement === $('back'))
  ) {
    e.preventDefault()
    if (!e.repeat) {
      ;(k !== 'KeyP' && k !== 'Escape') || menu('menu')
      if (done) {
        ;(k !== 'Enter' && k !== 'Space') || $('next').click()
        k === 'KeyZ' && $('again').click()
        if (k === 'KeyX') {
          expo = 0
          sys.uni.showcase.value = -1
        }
        k.startsWith('Arrow') &&
          orbit(
            k === 'ArrowLeft' ? 0.053 : k === 'ArrowRight' ? -0.053 : 0,
            k === 'ArrowUp' ? 0.072 : k === 'ArrowDown' ? -0.072 : 0,
          )
      } else {
        ;(k !== 'KeyF' && k !== 'KeyZ') || choose(!soap)
        k === 'KeyX' && zoom()
        k === 'Enter' && find()
        k !== 'Space' || pointer || shoot || fire()
        held.add(k)
      }
    }
  }
})

window.onkeyup = (e) => {
  done && e.code === 'KeyX' && (sys.uni.showcase.value = 1)
  held.delete(e.code)
  e.code !== 'Space' || pointer || stop()
}

let lastW = 0,
  lastH = 0,
  redraw = !0,
  foamNote = !1

const frame = {
  center: 0.5,
  floor: 0.95,
}

function relayout() {
  const h = Math.max(1, innerHeight),
    w = Math.max(1, innerWidth)
  const prevCenter = frame.center
  if (done || tools.hidden || $('hud').hidden) {
    frame.center = 0.5
    frame.floor = 0.97
  } else {
    const top = el('header').getBoundingClientRect().bottom
    const lower = tools.getBoundingClientRect().top
    frame.floor = clamp(lower / h, 0.395, 0.96)
    const tall = w < h,
      head = Math.min(h * 0.29, top)
    frame.center = clamp(
      (head + lower) / (2 * h) + (tall ? 0.048 : 0.008),
      0.255,
      Math.min(frame.floor * (tall ? 0.72 : 0.646), tall ? 0.481 : 0.44),
    )
  }
  autoAim || (aim.y = clamp(aim.y + frame.center - prevCenter, 0.04, 0.94))
  camera.setViewOffset(w, h, 0, (0.5 - frame.center) * h, w, h)
  redraw = !0
}

function resize() {
  redraw = !0
  stop()
  lastW = innerWidth
  lastH = innerHeight
  if (!(lastW < 3 || lastH < 3)) {
    size(lastW, lastH, quality)
    interior.resize(lastW, lastH)
    relayout()
    car && frameCam()
  }
}

window.onresize = resize

function freeze() {
  stop()
  done && (sys.uni.showcase.value = 1)
  sound.silence()
  dirty && save()
}

window.onblur = freeze

window.onpagehide = freeze

document.onvisibilitychange = () => {
  document.hidden && freeze()
}

screen.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  freeze()
})

screen.addEventListener('webglcontextrestored', () => {
  sys.uni.field.value.needsUpdate = !0
  locationFor(car)
  resize()
})

setInterval(() => {
  dirty && save()
}, 950)

let before = performance.now(),
  slow = 0

function renderFrame(now, dt, h, on) {
  $('ret').style.left = aim.x * 100 + '%'
  $('ret').style.top = aim.y * 100 + '%'
  effects(aim.x, aim.y, on, soap, h?.point, dt, done, h?.face.normal)
  sys.uni.sky.value = scene.userData.sky
  sys.uni.hasSky.value = scene.environment ? 1 : 0
  interior.render(renderer, camera)
  draw(on || done, now)
  redraw = !1
  ready || (ready = !0)
}

// The community player waits for a visible frame before granting run.
// Draw a still here without advancing demo time, sounds, saves or the wash.
function standby(now) {
  if (!(
    !car ||
    !scene.environment ||
    document.hidden ||
    innerWidth < 3 ||
    innerHeight < 3 ||
    renderer.getContext().isContextLost()
  )) {
    ;(innerWidth === lastW && innerHeight === lastH) || resize()
    if (!ready || redraw || sys.uni.sky.value !== scene.userData.sky) {
      frameCam()
      renderFrame(now, 0, hit(), !1)
    }
  }
}

function loop(now) {
  requestAnimationFrame(loop)
  const delta = now - before,
    dt = Math.min(0.07, delta * 0.001)
  before = now
  if (document.hidden || innerWidth < 3 || innerHeight < 3 || !scene.environment) {
    return
  }
  if (!run || panel) {
    standby(now)
    return
  }
  ;(innerWidth === lastW && innerHeight === lastH) || resize()
  elapsed += dt
  sys.tick(dt)
  delta > 32 ? slow++ : (slow = Math.max(0, slow - 1))
  if (slow > 14 && quality > 0.76) {
    quality = Math.max(0.75, quality * 0.8)
    size(innerWidth, innerHeight, quality)
    slow = 0
  }
  if (ai) {
    demoTime += dt
    shoot = demoTime < 6.4
    demoOver = demoTime > 6.68
    aim.x = 0.568 + Math.sin(demoTime * 2.4) * 0.157
    aim.y = frame.center + 0.004 + 0.032 * Math.sin(demoTime * 2.64)
    tools.classList.toggle('spraying', shoot)
    knob.style.transform = shoot
      ? 'translate(' + Math.cos(demoTime * 2.4) * 16 + 'px,' + Math.cos(demoTime * 2.64) * 6 + 'px)'
      : ''
    angle = 1.338 + Math.sin(demoTime * 0.8) * 0.164
  } else {
    attempt && (playTime += dt)
    if (done && expo > 0) {
      const target = car.id === 1 ? 1.284 : 0.841
      angle += Math.atan2(Math.sin(target - angle), Math.cos(target - angle)) * (1 - Math.exp(5 * -dt))
      pitch += (0.18 - pitch) * (1 - Math.exp(5 * -dt))
      expo -= dt * 0.86
    }
    still += dt
    tips > 0 && (tips -= dt) <= 0 && hint('')
    if (still > 8 && progress > 0 && !done) {
      hint(tr('点进度条定位残泥', 'Tap progress to locate dirt'))
      still = 0
    }
    const key = (k) => (held.has(k) ? 1 : 0)
    if (held.size && !done) {
      const ax = key('ArrowRight') - key('ArrowLeft'),
        ay = key('ArrowDown') - key('ArrowUp')
      if (ax || ay) {
        autoAim = null
        slide = null
        aim.x = clamp(aim.x + ax * dt * 0.56, 0.02, 0.98)
        aim.y = clamp(aim.y + ay * dt * 0.53, 0.03, 0.97)
      }
      const dx = key('KeyQ') - key('KeyE'),
        dy = key('KeyW') - key('KeyS')
      ;(dx || dy) && orbit(dx * dt * 0.376, dy * dt * 0.422)
    }
    pointer?.kind === 'stick' && stickTick(dt)
    if (slide) {
      let k = 1 - Math.exp(20 * -dt)
      angle += (slide.a - angle) * k
      pitch += (slide.p - pitch) * k
      if (Math.abs(slide.a - angle) + Math.abs(slide.p - pitch) < 0.018) {
        autoAim = slide.target
        slide = null
      }
    }
  }
  frameCam()
  let h = hit(),
    mat = -1
  if (shoot && h && !done && !slide) {
    mat = mesh.geometry.attributes.finish.getX(h.face.a)
    let count = 0
    if (prev && prev.distanceTo(h.point) < 1.11) {
      let n = Math.min(9, Math.ceil(prev.distanceTo(h.point) / 0.121))
      for (let i = 1; i < n; i++) {
        sys.spray(prev.clone().lerp(h.point, i / n), soap, Math.min(dt, 0.028), near)
      }
    }
    count = sys.spray(h.point, soap, dt, near)
    prev = h.point
    count > 38 && !soap && (mat = 8)
    if (!ai) {
      dirty = !0
      soap ? (usedFoam = !0) : (usedWater = !0)
    }
    check()
    if (!ai && !done && count > 0 && now - mark > 1700 && !soap && sys.hard(h.point.x, h.point.y, h.point.z)) {
      hint(tr('顽渍  ·  先用泡沫枪软化', 'Stubborn dirt · Try foam'), 1.4)
      mark = now
    }
  } else {
    prev = null
  }
  ;(shoot || ai) && sound.audio(shoot, soap, mat, aim.x, car.site === 2 || car.site === 3)
  renderFrame(now, dt, h, shoot)
  flash > 0 && (flash -= dt) <= 0 && stop()
}

resize()

load(ai ? 1 : data.resume?.id || 1, ai ? null : data.resume)

requestAnimationFrame(loop)
