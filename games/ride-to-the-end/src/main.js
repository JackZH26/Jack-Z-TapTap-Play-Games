import { t as tr, stamps, onLanguage, species, skyName, labelFor } from './i18n.js'
import { read, write } from './journal.js'
import { snapshot as photo, libraryReady } from './memories.js'
import * as T from 'three'
import { bike } from './bike.js'
import { lan } from './lan.js'
import { desert, grade, path, pitch, turn, rand } from './desert.js'
import { catalog, beast } from './fauna.js'
import { smoke, contact } from './fx.js'
import { skies } from './weather.js'
import { relics } from './relics.js'
import * as sound from './sound.js'
const $ = (id) => document.getElementById(id),
  assets = window.files || {}
const url = (file) => assets[file] || './' + file
const { max, min, abs, sin, cos, exp, PI, atan, floor } = Math,
  clamp = T.MathUtils.clamp,
  V = (...v) => new T.Vector3(...v)
const manual = false
function loadCover() {
  const image = $('cover')
  if (image.hasAttribute('src')) return
  image.onload = () => {
    image.style.visibility = 'visible'
  }
  image.src = url('cover.webp')
}
loadCover()
let save = {
  version: 1,
  found: [],
  views: [],
  best: 0,
  chain: 0,
  total: 0,
  stamps: [],
  events: [],
  resume: null,
}
let loaded = read()
if (loaded?.version === 1) Object.assign(save, loaded)
let human = save,
  roundId = save.resume?.roundId || crypto.randomUUID?.() || Date.now().toString(36)
save.stamps ??= []
let renderer = new T.WebGLRenderer({
  canvas: $('game'),
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: manual,
})
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(55, 1, 0.072, 2120),
  sun = new T.DirectionalLight(0xffedcd, 2.35),
  hemi = new T.HemisphereLight(0xffffff, 0xffdfd4, 2)
sun.position.set(-5, 7, 3)
scene.add(sun, hemi)
const world = desert(scene, sun, hemi),
  vehicle = new T.Group(),
  lean = new T.Group(),
  B = bike(),
  smog = smoke(scene)
scene.add(vehicle)
vehicle.add(lean)
lean.add(B.root)
contact(vehicle)
let lamp = new T.Mesh(
  new T.CircleGeometry(0.118, 32),
  new T.MeshBasicMaterial({ color: 0xfff4bc, side: T.DoubleSide }),
)
lamp.position.set(0, 0.96, -0.671)
lean.add(lamp)
let L, props
const music = ['music0.mp3', 'music1.mp3', 'engine0.mp3'].map(url)
let state = 'title',
  score = 0,
  t = 0,
  d = 0,
  v = 0,
  x = 0,
  to = 0,
  target = 19,
  roll = 0,
  last = 0,
  chain = 0,
  enc = 0,
  sky = -1,
  view,
  herd = [],
  course,
  down,
  brake = false,
  gas = 0,
  hintTime = 0,
  zoneTime = 0,
  seen = -1,
  attempt = 1,
  stamp = Date.now(),
  frame = 0,
  km0 = -1,
  keys = {},
  cameraStyle = 0,
  offset = 0
let elapsed = 0,
  departure = false,
  passedAt = -Infinity
let input = matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys',
  preview = false
addEventListener(
  'pointerdown',
  (e) => {
    input = e.pointerType === 'mouse' ? 'keys' : 'touch'
  },
  true,
)
const seedOrder = [0, 21, 50, 10, 80, 92, 30, 4, 61, 72, 41, 87, 5, 25, 83]
for (let j = 0; j < 100; j++) {
  let n = (j * 37 + 11) % 100
  if (!seedOrder.includes(n)) seedOrder.push(n)
}
function courseAt(index, where) {
  let rng = rand(index * 2387 + 831),
    id = seedOrder[index % 100],
    a = catalog[id]
  let count =
    index === 0
      ? 1
      : index === 1
        ? 3
        : index === 2
          ? 1
          : index === 3
            ? 4
            : index === 4
              ? 2
              : rng() < 0.41
                ? 1
                : 2 + floor(rng() * min(5, 2 + index / 4))
  return {
    index,
    id,
    where,
    count,
    dir: index % 2 === 0 ? 1 : -1,
    time: null,
    speed: a.speed * (1 + min(0.36, index * 0.009)),
    spacing: 2.32 + rng() * 0.88,
    offset: index < 2 ? 0 : index === 2 ? -2.06 : (rng() - 0.5) * 2.7,
    delay: index > 4 && index % 3 === 0 ? 2 : 0,
  }
}
function clear() {
  for (let o of herd) {
    scene.remove(o.root)
    o.root.traverse((m) => {
      m.geometry?.dispose()
      m.material?.dispose()
    })
  }
  herd = []
}
function encounter(c) {
  clear()
  course = c
  for (let i = 0; i < c.count; i++) {
    let m = beast(c.id, herd[0]),
      scale = m.size * (i === c.count - 1 && i > 0 ? 0.77 : 1)
    m.root.traverse((o) => {
      if (o.isMesh) world.wx.surface(o.material, false, true)
    })
    m.root.scale.setScalar(scale)
    m.root.visible = false
    scene.add(m.root)
    herd.push({
      ...m,
      scale,
      z: c.where + (i % 2) * 1.21,
      at: i * c.spacing + (i && i === c.count - 1 ? c.delay : 0),
      i,
    })
  }
}
function log(type, data = {}) {
  const key = roundId + '-' + attempt + '-' + enc
  save.events.push({
    ...data,
    subject: data.id,
    id: key + '-' + stamp + '-' + frame + '-' + save.events.length + '-' + type,
    version: '1.3',
    mode: 'endless',
    roundId,
    type,
    attempt,
    enc,
    key,
    at: +d.toFixed(2),
    time: +t.toFixed(2),
    ts: Date.now(),
  })
  if (save.events.length > 300) save.events.splice(0, 60)
}
function remember() {
  if (save.checkpoint && score > save.checkpoint.score && d > save.checkpoint.d) delete save.checkpoint
  save.best = max(save.best, score)
  save.chain = max(chain, save.chain)
  save.resume = {
    roundId,
    elapsed,
    departure,
    eventTime: state === 'stop' ? null : course.time,
    eta: course.eta,
    target: state === 'stop' ? 19 : target,
    score: state === 'stop' ? 0 : score,
    d: state === 'stop' ? max(0, course.where - 94) : d,
    v: state === 'stop' ? 17 : v,
    enc,
    where: course.where,
    chain,
    attempt,
    x,
    sky,
  }
  write(save)
}
let hintKey = '',
  hintArgs = {}
function showHint() {
  const args = hintArgs.id == null ? hintArgs : { ...hintArgs, who: species(hintArgs.id) }
  $('hint').textContent = hintKey ? tr(hintKey, args) : ''
}
function prompt(key, sec = 2.7, args = {}) {
  hintKey = key
  hintArgs = args
  hintTime = t + sec
  showHint()
}
function launch(fresh = false, retry = false) {
  let data = retry
    ? { d: max(0, course.where - 99), where: course.where, enc, v: 17, chain: 0, sky, elapsed }
    : fresh
      ? null
      : save.resume
  score = data?.score || 0
  d = data?.d || 0
  enc = data?.enc || 0
  x = to = data?.x || 0
  target = data?.target ?? 19
  v = data?.v ?? 9
  chain = data?.chain || 0
  sky = data?.sky ?? -1
  elapsed = data?.elapsed ?? 0
  passedAt = -Infinity
  L.reset()
  departure = !data || (!retry && !!data.departure && elapsed < 2.5)
  if (!retry) {
    world.wx.reset()
    t = elapsed
    view = null
  }
  if (!retry && data) {
    attempt = data.attempt || 1
    if (data.eventTime == null && data.where - d < 39) {
      let rewind = min(d, 72 - (data.where - d))
      d -= rewind
      score = max(0, score - rewind)
    }
  }
  if (retry || fresh) attempt++
  if (fresh) {
    stamp = Date.now()
    roundId = stamp.toString(36)
  }
  encounter(courseAt(enc, data?.where ?? 111))
  if (Number.isFinite(data?.eventTime) && Number.isFinite(data?.eta)) {
    course.time = data.eventTime
    course.eta = data.eta
    // Restore poses without advancing the crossing, scoring or firing callbacks.
    // The very first render already uses their positions for the rider's gaze.
    for (const member of herd) placeAnimal(course, member)
  }
  state = 'ride'
  $('zone').textContent = ''
  seen = -1
  km0 = -1
  roll = 0
  offset = 0
  keys = {}
  down = null
  $('welcome').hidden = true
  $('panel').hidden = true
  $('hud').hidden = false
  if (!manual && !false) sound.init(music).catch(console.warn)
  draw(0)
  if (!manual) last = performance.now()
  log(
    retry ? 'retry' : data ? 'restore' : 'enter',
    retry ? { previous: roundId + '-' + (attempt - 1) + '-' + enc } : {},
  )
  remember()
  prompt(retry ? 'retryHint' : input === 'keys' ? 'keyboard' : 'controls', 3.2)
}
function panelText() {
  const failed = state === 'stop',
    km = (score / 1000).toFixed(2),
    best = (save.best / 1000).toFixed(2)
  $('title').textContent = failed ? tr('stop', { km }) : tr('rest')
  const week = floor(Date.now() / 604800000) % 4
  $('label').textContent = km + ' KM   /   ' + skyName(sky < 0 ? view.i : sky)
  $('summary').textContent = failed
    ? tr('stopNote', { who: species(course.id) })
    : tr('pauseNote', { n: chain, km: best })
  $('recover').hidden = true
  if (!$('recover').hidden)
    $('recover').textContent = tr('checkpoint', { km: (save.checkpoint.d / 1000).toFixed(2) })
  $('album').textContent = [
    tr('journal', { km: best, animals: save.found.length, skies: save.views.length }),
    tr('collection'),
    tr('week', { goal: tr('goal' + week) }),
    tr('badges', { list: save.stamps.map(labelFor).join(' · ') || tr('first') }),
    save.found.map(species).join(' · '),
    save.views.map(skyName).join(' · '),
  ]
    .filter(Boolean)
    .join('\n')
  $('resume').textContent = tr(failed ? 'retry' : 'resume')
}
function panel(failed = false) {
  down = null
  keys = {}
  state = failed ? 'stop' : 'pause'
  if (failed) {
    log('emergency', { name: catalog[course.id].name })
    chain = 0
    sound.note(false)
  } else log('pause')
  if (failed) log('result', { score })
  remember()
  panelText()
  $('panel').hidden = false
  $('hud').hidden = true
  $('album').scrollTop = 0
  overflow()
  $('sky').value = sky
  sound.mix(0, 0, true)
}
function overflow() {
  let o = $('album')
  $('more').hidden = o.scrollHeight - o.clientHeight < 3
}
addEventListener('resize', overflow)
function resume() {
  if (state === 'stop') return launch(false, true)
  if (state !== 'pause') return
  state = 'ride'
  $('hud').hidden = false
  $('panel').hidden = true
  last = performance.now()
  log('resume')
}
function placeAnimal(c, o) {
  const ax = (c.time - c.eta) * c.speed + c.offset - o.at,
    z = o.z - d
  o.x = ax * c.dir
  o.root.visible = abs(ax) < 25 && z > -8
  o.root.position.set(path(o.z) + o.x, grade(o.z) + 0.026, -o.z)
  o.root.rotation.y = c.dir === 1 ? 0 : PI
  o.tick((c.time * c.speed) / o.scale + o.i * 0.412)
  return z
}
function animals(dt) {
  let c = course,
    rem = c.where - d
  if (c.time === null && rem <= max(40, v * 3.18)) {
    c.time = 0
    c.eta = min(4.7, rem / max(9, v))
    log('crossing', { n: c.count, id: c.id })
  }
  if (c.time === null) return
  if (c.time === 0 && c.index === 0) prompt(input === 'keys' ? 'deerKey' : 'deerTouch', 2.12)
  if (c.time === 0 && c.index === 2 && x < -0.95) prompt('fox', 2.05)
  if (c.time === 0 && c.count > 1) prompt('herd', 1.46, { n: c.count })
  c.time += dt
  let passed = true
  for (let o of herd) {
    const z = placeAnimal(c, o)
    if (z > -0.98) passed = false
    if (z < 1.89 && z > -0.91 && abs(o.x - x) < 0.37 + o.scale * 0.91 && v > 1.25) {
      v = 0
      brake = true
      panel(true)
      takePhoto(o)
      return
    }
  }
  if (passed) {
    passedAt = t
    chain++
    let first = !save.found.includes(c.id)
    if (first) save.found.push(c.id)
    prompt((first ? 'new' : 'again') + (c.count > 1 ? 'Herd' : 'Solo'), 2.3, { id: c.id, chain, n: c.count })
    log('passed', { id: c.id, chain })
    sound.note()
    for (let [test, stamp] of [
      [chain >= 1, stamps[0]],
      [c.count >= 3, stamps[1]],
      [view.night > 0.7, stamps[2]],
      [chain >= 10, stamps[3]],
      [score >= 5000, stamps[4]],
      [save.found.length === 100, stamps[5]],
      [save.views.length === 24, stamps[6]],
    ])
      if (test && !save.stamps.includes(stamp)) {
        save.stamps.push(stamp)
        log('stamp', { stamp })
      }
    enc++
    encounter(courseAt(enc, course.where + 159 + 53 * (sin(enc * 13) * 0.5 + 0.5)))
    remember()
  }
}
function tick(dt) {
  if (state !== 'ride') return
  t += dt
  frame++
  let accel = (keys.ArrowUp || keys.w ? 1 : 0) - (keys.ArrowDown || keys.s ? 1 : 0)
  target = clamp(target + dt * accel * 24, 0, 36)
  let steer = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0)
  to = clamp(to + dt * steer * 5, -2.71, 2.71)
  let dv = target - v
  gas = clamp(dv / 6, 0, 1)
  brake = dv < -0.37
  v += clamp(dv, -17.6 * dt, 8.7 * dt)
  d += v * dt
  score += v * dt
  save.total += v * dt
  let dx = clamp((to - x) * 7, -5.6, 5.6)
  x += dx * dt
  let curve = (turn(d + 8) - turn(d - 4)) / 12
  roll += (clamp(0.047 * dx - curve * v * v * 0.042, -0.47, 0.47) - roll) * (1 - exp(-6.2 * dt))
  offset += (dx * 0.019 - offset) * (1 - exp(-8 * dt))
  animals(dt)
  if (state !== 'ride') return
  let mile = floor(d / 1000)
  if (km0 !== mile) {
    if (km0 >= 0) {
      log('mile', { mile })
      remember()
    }
    km0 = mile
  }
  if (v < 0.25 || t >= hintTime) {
    const key = v < 0.25 ? (input === 'keys' ? 'moveKey' : 'moveTouch') : ''
    if (hintKey !== key) {
      hintKey = key
      hintArgs = {}
      showHint()
    }
  }
  if (t >= zoneTime) $('zone').textContent = ''
  $('speed').textContent = Math.round(v * 3.6)
  $('km').textContent = (score / 1000).toFixed(2) + ' KM'
  sound.mix(v, gas, false, undefined, view?.wet || 0)
}
function takePhoto(o) {
  let w = innerWidth,
    h = innerHeight,
    ratio = renderer.getPixelRatio()
  let dir = course.dir,
    old = cameraStyle
  renderer.setPixelRatio(1)
  renderer.setSize(1440, 960, false)
  cam.aspect = 1.5
  cameraStyle = course.count > 1 ? [dir * 0.53, 4.52, 3.42, 1.09, 47] : [dir * 1.37, 4.75, 1.28, 0.98, 36]
  draw(0)
  photo($('game'), score, catalog[course.id].name, skies[view.i][0])
  renderer.setPixelRatio(ratio)
  renderer.setSize(w, h, false)
  cam.aspect = w / h
  cameraStyle = old
}
function draw(dt, skyDt = dt) {
  let wide = cam.aspect > 1.11,
    near = cam.aspect < 0.68
  vehicle.position.set(path(d) + x, grade(d) + 0.019, -d)
  vehicle.rotation.set(pitch(d), turn(d) - offset, 0, 'YXZ')
  lean.rotation.z = -roll
  const approach = course.where - d
  let attention = 0,
    look = 0
  if (course.time !== null && approach > 0 && herd.every((o) => Number.isFinite(o.x))) {
    const closest = herd.reduce((a, b) => (abs(a.x - x) < abs(b.x - x) ? a : b))
    attention =
      (1 - T.MathUtils.smoothstep(approach, 8, 46)) * (1 - T.MathUtils.smoothstep(abs(closest.x - x), 4, 11))
    look = clamp(atan((x - closest.x) / max(6, approach)), -0.22, 0.22) * attention
  }
  L.tick(t, v, roll, true, look, dt, attention, t - passedAt)
  smog(dt, v, gas, lean, B.exhaust, abs(x) > 2.37, view?.night)
  let watch = near ? 1 - T.MathUtils.smoothstep(Math.abs(course.where - d), 5, 36) : 0
  let dist = wide ? 5.87 : 4.9 + 0.76 * watch,
    ht = wide ? 2.38 : 2.39 + 0.32 * watch
  let yaw = turn(d - 2),
    bob = 0.009 * sin(d * 1.8) + 0.006 * cos(d * 0.36)
  let center = V(path(d) + x * 0.81, grade(d), -d)
  cam.fov = (wide ? 50 : near ? 70 + watch * 3 : 61) + v * 0.127
  let back = V(sin(yaw) * dist, ht + dist * -pitch(d) + bob, cos(yaw) * dist)
  let ahead = V(path(d + 18) + x * 0.22, grade(d + 18) + (wide ? 0.36 : -0.26), -d - 18)
  cam.position.copy(center).add(back)
  cam.lookAt(ahead)
  cam.rotateZ(-roll * 0.089)
  if (departure && !cameraStyle) {
    // Start beside the exhaust, always behind the rider. Meet the standard chase
    // pose with zero additional velocity and before the first avoidance decision.
    const u = T.MathUtils.smootherstep(Math.max(t / 2.45, d / 41), 0.025, 1)
    if (u < 1) {
      const lens = wide ? 39 : near ? 59 : 47
      const distance = Math.max(
        wide ? 3.95 : 3.42,
        1.3 / (Math.max(cam.aspect, 0.23) * Math.tan((lens * PI) / 360)),
      )
      const r = T.MathUtils.lerp(distance, dist, u),
        a = yaw + 0.91 * (1 - u)
      const p = vehicle.position.clone().lerp(center, u)
      // Carry the orbit through the orientation blend to keep the rear wheel in frame.
      const chase = cam.quaternion
        .clone()
        .premultiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.83 * (1 - u)))
      cam.position.copy(p).add(V(sin(a) * r, T.MathUtils.lerp(1.17, back.y, u), cos(a) * r))
      cam.lookAt(p.add(V(0, 0.94, 0)))
      cam.quaternion.slerp(chase, u)
      cam.fov = T.MathUtils.lerp(lens, cam.fov, u)
    } else departure = false
  }
  if (cameraStyle) {
    let [theta, r, h, lookY, fov] = cameraStyle,
      a = yaw + theta
    cam.position.copy(vehicle.position).add(V(sin(a) * r, h, cos(a) * r))
    cam.lookAt(
      vehicle.position
        .clone()
        .add(
          V(
            state === 'stop' && course.count > 1 ? -x * 0.31 : 0,
            lookY,
            state === 'stop' ? (course.count > 1 ? -1.24 : -0.77) : 0,
          ),
        ),
    )
    cam.fov = fov
  }
  if (cameraStyle && state === 'stop' && herd.length > 1) {
    // Fit the whole group in the printable area, including the young at the rear.
    let points = [],
      bounds = new T.Box3()
    for (let model of [vehicle, ...herd.map((o) => o.root)]) {
      let box
      if (model === vehicle) {
        box = new T.Box3(
          vehicle.position.clone().add(V(-0.61, 0, -1.15)),
          vehicle.position.clone().add(V(0.61, 1.92, 1.15)),
        )
      } else box = new T.Box3().setFromObject(model)
      for (let i = 0; i < 8; i++)
        points.push(
          V(i & 1 ? box.min.x : box.max.x, i & 2 ? box.min.y : box.max.y, i & 4 ? box.min.z : box.max.z),
        )
      bounds.union(box)
    }
    const focus = bounds.getCenter(V()),
      back = V(0.36 * course.dir, 0.47, 1).normalize()
    cam.position.copy(focus).add(back)
    cam.lookAt(focus)
    cam.updateMatrixWorld()
    let need = 4.35,
      half = Math.tan((cam.fov * Math.PI) / 360)
    for (let point of points) {
      let u = point.sub(focus).applyQuaternion(cam.quaternion.clone().invert())
      need = max(need, u.z + abs(u.x) / (half * cam.aspect * 0.92), u.z + abs(u.y) / (half * 0.78))
    }
    cam.position.copy(focus).addScaledVector(back, need)
  }
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  world.step(d, t, cam)
  props(d, course.where)
  view = world.wx.update(d, sky, t, skyDt, cam, vehicle, turn(d + 9), elapsed)
  B.tick(d, brake, world.wx.U, view)
  // Switching back to automatic during a blend must never stamp the preview.
  if (state === 'ride' && sky < 0 && view.progress === 1 && !save.views.includes(view.i)) {
    save.views.push(view.i)
    log('vista', { id: view.i })
  }
  if (seen !== view.i) {
    seen = view.i
    if (d > 5) {
      $('zone').textContent = skyName(seen)
      zoneTime = t + 2.7
    }
  }
  lamp.visible = view.night > 0.08
  lamp.material.color.setRGB(0.28 + view.night * 1.4, 0.18 + view.night * 1.27, 0.1 + view.night * 0.9)
  renderer.render(scene, cam)
}
function resize() {
  let w = innerWidth,
    h = innerHeight
  if (!w || !h) return
  cam.aspect = w / h
  renderer.setPixelRatio(manual ? 1 : min(devicePixelRatio, 1.75, Math.sqrt(2200000 / (w * h))))
  renderer.setSize(w, h, false)
  down = null
  keys = {}
  if (L && props && state !== 'title') draw(0)
}
function advance(delta) {
  let dt = min(0.1, delta),
    n = max(1, Math.ceil(dt * 90))
  for (let j = 0; j < n && state === 'ride'; j++) {
    // Long stalls during GPU upload and app suspension are not riding time.
    elapsed += (delta > 0.35 ? dt : delta) / n
    tick(dt / n)
  }
  draw(state === 'ride' ? dt : 0)
}
function loop(now) {
  if (state === 'ride') {
    preview = false
    advance(max(0, (now - last) * 0.001))
  } else if (preview && !document.hidden) {
    // Only advance the selected lighting preset. Time, bike, score, animals and input remain frozen.
    draw(0, clamp((now - last) * 0.001, 0, 0.1))
    preview = view.progress < 1
  }
  last = now
  requestAnimationFrame(loop)
}
function move(e) {
  if (!down || down.id !== e.pointerId || state !== 'ride') return
  let dx = e.clientX - down.x,
    dy = e.clientY - down.y
  if (abs(dx) > 4) {
    to = clamp(down.to + (dx / min(260, innerWidth * 0.34)) * 2.9, -2.71, 2.71)
  }
  if (abs(dy) > 6) target = clamp(down.speed - (dy / min(innerHeight * 0.31, 190)) * 24, 0, 36)
}
$('game').onpointerdown = (e) => {
  if (false || state !== 'ride' || down) return
  $('game').setPointerCapture(e.pointerId)
  down = { id: e.pointerId, x: e.clientX, y: e.clientY, to, speed: target }
}
$('game').onpointermove = move
$('game').onpointerup = (e) => {
  move(e)
  if (down?.id === e.pointerId) {
    log('control', { to, target })
    down = null
  }
}
$('game').onlostpointercapture = () => {
  down = null
}
$('game').onpointercancel = () => {
  down = null
}
// Some mobile browsers omit the synthetic click following a fast flick.
// Use an actual press and release in the same button, never a road swipe.
const pauseButton = $('pause')
let pausePress = null
function pauseOnce() {
  if (state === 'ride' && !false) panel()
}
pauseButton.onpointerdown = (e) => {
  if (e.pointerType !== 'touch' || !e.isPrimary) return
  pausePress = { id: e.pointerId, x: e.clientX, y: e.clientY }
}
pauseButton.onpointercancel = () => {
  pausePress = null
}
pauseButton.onpointerup = (e) => {
  if (e.pointerId !== pausePress?.id) return
  const start = pausePress,
    b = pauseButton.getBoundingClientRect()
  pausePress = null
  if (Math.hypot(start.x - e.clientX, start.y - e.clientY) > 13) return
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return
  pauseOnce()
}
pauseButton.onclick = pauseOnce
if (save.muted) {
  sound.toggle()
  $('wave').style.opacity = 0
}
$('sound').onclick = () => {
  save.muted = sound.toggle()
  $('wave').style.opacity = save.muted ? 0 : 1
  remember()
}
$('resume').onclick = resume
$('restart').onclick = () => {
  log('restart')
  delete save.checkpoint
  launch(true)
}
$('recover').onclick = () => {
  if (!save.checkpoint) return
  save.resume = save.checkpoint
  roundId = save.resume.roundId || roundId
  delete save.checkpoint
  launch()
}
const previewGroup = document.createElement('optgroup')
$('sky').add(new Option('', -1))
skies.forEach((_, i) => previewGroup.append(new Option('', i)))
$('sky').append(previewGroup)
let failedToLoad = false
function translate() {
  $('start').textContent = tr(
    failedToLoad ? 'failed' : !L ? 'loading' : human.resume?.d > 1 ? 'resume' : 'start',
  )
  $('sky').options[0].text = tr('auto')
  previewGroup.label = tr('preview')
  skies.forEach((_, i) => ($('sky').options[i + 1].text = skyName(i)))
  if ($('zone').textContent && seen >= 0) $('zone').textContent = skyName(seen)
  showHint()
  if (state === 'pause' || state === 'stop') {
    panelText()
    overflow()
  }
}
onLanguage(translate)
translate()
$('sky').onchange = () => {
  sky = +$('sky').value
  log('select', { sky })
  preview = true
  draw(0)
  panelText()
  remember()
}
$('start').onclick = () => launch()
addEventListener('keydown', (e) => {
  if (['w', 's', 'a', 'd', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key))
    input = 'keys'
  if (!$('lightbox').hidden) {
    if (e.key === 'Escape') $('close').click()
    return
  }
  if (e.target.tagName === 'SELECT' && state !== 'ride' && e.key !== 'Escape') return
  if (!e.repeat && ['Escape', 'p', ' '].includes(e.key)) {
    e.preventDefault()
    if (state === 'title') $('start').click()
    else if (state === 'ride') panel()
    else resume()
  } else if (e.key.toLowerCase() === 'w' && e.shiftKey && !e.repeat) {
    sky = (view.i + 1) % 24
  } else keys[e.key] = true
})
addEventListener('keyup', (e) => delete keys[e.key])
addEventListener('resize', resize)
addEventListener('blur', () => {
  keys = {}
  down = null
})
document.addEventListener('visibilitychange', () => {
  if (!manual && document.hidden) pauseOnce()
})
document.addEventListener('freeze', () => {
  if (!manual) pauseOnce()
})
addEventListener('pagehide', () => {
  if (state === 'ride') {
    log('exit')
    remember()
  }
})
async function start() {
  resize()
  ;[L, props] = await Promise.all([
    lan(url('Lan.vrm')),
    relics(scene, world.wx),
    libraryReady,
    world.wx.ready,
  ])
  L.pose(true)
  lean.add(L.root)
  translate()
  $('start').disabled = false
  requestAnimationFrame(loop)
}
start().catch((e) => {
  failedToLoad = true
  translate()
  console.error(e)
  throw e
})
